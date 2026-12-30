// ============================================
// AUTH-SERVICE.JS - v6
// - sessionStorage como cache local (segurança)
// - KV do Worker como fonte da verdade da sessão
// - Compat: perfil (string) + perfis[] (array)
// - WORKER_URL preservado do original
// ============================================

// Toda chamada às APIs (*.alefe-gomes-72f.workers.dev) leva o sid da sessão.
// Se a API responder 401 (sid venceu ou ainda não existe), abre outra sessão com o Firebase e tenta 1 vez de novo.
// As rotas /sessions/ ficam de fora da nova tentativa: registerActiveSession já trata as falhas delas.
(() => {
    const fetchOriginal = window.fetch.bind(window);
    const ehApi = url => /^https:\/\/[^/]+\.alefe-gomes-72f\.workers\.dev\//.test(url);
    const comSid = (opcoes, sid) => {
        if (!sid) return opcoes;
        const headers = new Headers(opcoes.headers || {});
        headers.set('Authorization', 'Bearer ' + sid);
        return { ...opcoes, headers };
    };
    window.fetch = async (entrada, opcoes = {}) => {
        if (entrada instanceof URL) entrada = entrada.href;
        if (typeof entrada !== 'string' || !ehApi(entrada) || new Headers(opcoes.headers || {}).has('Authorization'))
            return fetchOriginal(entrada, opcoes);
        const r = await fetchOriginal(entrada, comSid(opcoes, sessionStorage.getItem('sicgm_sid')));
        if (r.status !== 401 || entrada.includes('/api/sessions/') || typeof authService === 'undefined'
            || !(await authService.novaSessaoFirebase())) return r;
        return fetchOriginal(entrada, comSid(opcoes, sessionStorage.getItem('sicgm_sid')));
    };
})();

class AuthService {
    constructor() {
        this.auth = null;
        this.currentUser = null;
        this.usersCache = new Map();
        this.ready = false;

        this.WORKER_URL = 'https://polished-salad-1dbe.alefe-gomes-72f.workers.dev/api';

        this.SESSION_DURATION = 30 * 60 * 1000;
        this.RENEW_THRESHOLD = 5 * 60 * 1000;

        this.KEY_TOKEN = 'auth_token';
        this.KEY_EXPIRY = 'session_expiry';
        this.KEY_LAST_EMAIL = 'auth_last_email';
        this.KEY_SID = 'sicgm_sid'; // sessão do servidor (o fetch do topo do arquivo usa)

        this._logoutInProgress = false;
        this._initPromise = this._init();
    }

    async _init() {
        const start = Date.now();
        while (!window.__FIREBASE_INITIALIZED__) {
            if (Date.now() - start > 8000) {
                console.error('❌ Timeout esperando Firebase.');
                return false;
            }
            await new Promise(r => setTimeout(r, 50));
        }
        if (typeof firebase === 'undefined' || !firebase.apps.length) return false;

        this.auth = firebase.auth();
        this.ready = true;
        this.auth.onAuthStateChanged(user => {
            this.currentUser = user;
            if (user) console.log('🔥 Firebase ativo:', user.email);
        });
        console.log('✅ AuthService pronto.');
        return true;
    }

    async waitForInit() { await this._initPromise; return this.ready; }

    // ============================================
    // sessionStorage (cache)
    // ============================================
    _saveLocal(payload) {
        try {
            sessionStorage.setItem(this.KEY_TOKEN, btoa(JSON.stringify(payload)));
            sessionStorage.setItem(this.KEY_EXPIRY, String(payload.exp));
            if (payload.email) {
                try { localStorage.setItem(this.KEY_LAST_EMAIL, payload.email); } catch (_) {}
            }
            return true;
        } catch (e) {
            console.error('❌ _saveLocal:', e);
            return false;
        }
    }

    _readLocal() {
        try {
            const t = sessionStorage.getItem(this.KEY_TOKEN);
            if (!t) return null;
            const parsed = JSON.parse(atob(t));
            if (!parsed || typeof parsed !== 'object') return null;
            return parsed;
        } catch (e) {
            this._clearLocal();
            return null;
        }
    }

    _clearLocal() {
        try { sessionStorage.removeItem(this.KEY_TOKEN); } catch (_) {}
        try { sessionStorage.removeItem(this.KEY_EXPIRY); } catch (_) {}
        this._setSid(null);
    }

    _sid() { try { return sessionStorage.getItem(this.KEY_SID); } catch (_) { return null; } }
    _setSid(sid) {
        try { sid ? sessionStorage.setItem(this.KEY_SID, sid) : (sessionStorage.removeItem(this.KEY_SID), sessionStorage.removeItem('sicgm_sid_renovado_em')); } catch (_) {}
    }

    // Aba recém-aberta: espera o Firebase restaurar o usuário (até 2,5 s) antes de pedir o token
    async _tokenFirebase() {
        try {
            await this.waitForInit();
            if (!this.auth) return null;
            if (!this.auth.currentUser) await new Promise(ok => {
                const fim = setTimeout(ok, 2500);
                const parar = this.auth.onAuthStateChanged(u => { if (u) { clearTimeout(fim); ok(); } });
                setTimeout(() => { try { parar(); } catch (_) {} }, 2600);
            });
            return this.auth.currentUser ? await this.auth.currentUser.getIdToken() : null;
        } catch (_) { return null; }
    }

    // Várias chamadas com 401 ao mesmo tempo abrem uma sessão só
    novaSessaoFirebase() {
        if (!this._novaSessao) {
            this._novaSessao = (async () => {
                this._setSid(null);
                const idToken = await this._tokenFirebase();
                return !!idToken && await this.registerActiveSession(this.getUserData() || {}, idToken) && !!this._sid();
            })().finally(() => { this._novaSessao = null; });
        }
        return this._novaSessao;
    }

    // ============================================
    // LOGIN
    // ============================================
    async login(email, senha) {
        await this.waitForInit();
        try {
            this.showLoading(true);
            const cred = await this.auth.signInWithEmailAndPassword(email, senha);
            this.currentUser = cred.user;
            const idToken = await cred.user.getIdToken();

            const userData = await this.fetchUserData(email, idToken);
            if (!userData) throw new Error('Dados do usuário não encontrados');
            if (userData.ativo === false) {
                await this.auth.signOut();
                throw new Error('Conta desativada. Entre em contato com o administrador.');
            }

            // Validação especial: TECNICA requer DCMD
            const perfis = Array.isArray(userData.perfis) ? userData.perfis : [];
            const temTecnica = perfis.some(p => p.perfil === 'TECNICA');
            const temTecnicaDcmd = perfis.some(p => p.perfil === 'TECNICA' && (p.departamentos || []).includes('DCMD'));
            if (temTecnica && !temTecnicaDcmd) {
                await this.auth.signOut();
                throw new Error('Perfil TÉCNICA requer o departamento DCMD. Contate a Gestão.');
            }

            await this.registerActiveSession(userData, idToken);
            this.createSession(userData);
            return { success: true, user: userData };
        } catch (error) {
            console.error('❌ Login:', error);
            return { success: false, error: this.handleError(error) };
        } finally {
            this.showLoading(false);
        }
    }

    createSession(userData) {
        const perfis = Array.isArray(userData.perfis) && userData.perfis.length > 0
            ? userData.perfis
            : (userData.perfil
                ? [{ perfil: userData.perfil, departamentos: ['DCMD','DMPC','DECP','DEOP'] }]
                : []);

        const payload = {
            email: userData.email,
            nome: userData.nome,
            matricula: userData.matricula,
            perfil: userData.perfil || perfis[0]?.perfil || 'VISUALIZACAO',
            perfis,
            departamentos: userData.departamentos || [],
            exp: Date.now() + this.SESSION_DURATION
        };
        return this._saveLocal(payload);
    }

    renewSession() {
        const p = this._readLocal();
        if (!p) return false;
        return this._saveLocal({ ...p, exp: Date.now() + this.SESSION_DURATION });
    }

    // ============================================
    // RESTAURAR A PARTIR DO KV
    // ============================================
    async restoreSessionFromKV() {
        let email = null;
        if (this.auth && this.auth.currentUser && this.auth.currentUser.email) {
            email = this.auth.currentUser.email;
        } else {
            try {
                const lastEmail = localStorage.getItem(this.KEY_LAST_EMAIL);
                if (lastEmail) email = lastEmail;
            } catch (_) {}
        }
        if (!email) return false;

        try {
            // Aba nova: o login do Firebase prova quem é; o servidor devolve um sid para esta aba
            const idToken = await this._tokenFirebase();
            const r = await fetch(`${this.WORKER_URL}/sessions/check`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', ...(idToken ? { Authorization: 'Bearer ' + idToken } : {}) },
                body: JSON.stringify({ email })
            });
            if (!r.ok) return false;

            const data = await r.json();
            if (data.sid) this._setSid(data.sid);
            if (!data.active || !data.sessao) {
                if (this.auth && this.auth.currentUser) {
                    try { await this.auth.signOut(); } catch (_) {}
                }
                return false;
            }

            const s = data.sessao;
            const perfis = s.perfis || (s.perfil ? [{ perfil: s.perfil, departamentos: [] }] : []);
            const payload = {
                email: s.email || email,
                nome: s.nome,
                matricula: s.matricula,
                perfil: s.perfil || perfis[0]?.perfil || 'VISUALIZACAO',
                perfis,
                departamentos: s.departamentos || [],
                exp: Date.now() + this.SESSION_DURATION
            };
            this._saveLocal(payload);
            await this.registerActiveSession(payload);
            console.log('✅ Sessão restaurada do KV.');
            return true;
        } catch (e) {
            console.warn('⚠️ restoreSessionFromKV:', e);
            return false;
        }
    }

    // ============================================
    // SESSÃO
    // ============================================
    isLoggedIn() {
        try {
            const p = this._readLocal();
            if (!p) return false;
            if (!p.exp) return this.renewSession();
            if (p.exp < Date.now()) {
                if (this.auth && this.auth.currentUser) return this.renewSession();
                return false;
            }
            if (p.exp - Date.now() < this.RENEW_THRESHOLD) this.renewSession();
            return true;
        } catch (e) {
            return false;
        }
    }

    getUserData() {
        try {
            if (!this.isLoggedIn()) return null;
            const p = this._readLocal();
            if (!p) return null;
            // ESTORNADOR virou ALMOXARIFE: cadastros antigos continuam valendo
            const atual = v => (v === 'ESTORNADOR' ? 'ALMOXARIFE' : v);
            const perfis = (p.perfis || (p.perfil ? [{ perfil: p.perfil, departamentos: [] }] : [])).map(x => ({ ...x, perfil: atual(x.perfil) }));
            return {
                email: p.email || '',
                nome: p.nome || '',
                matricula: p.matricula || '',
                perfil: atual(p.perfil) || perfis[0]?.perfil || 'VISUALIZACAO',
                perfis,
                departamentos: p.departamentos || [],
                exp: p.exp || 0
            };
        } catch (e) {
            return null;
        }
    }

    clearSession() { this._clearLocal(); }

    // ============================================
    // HELPERS NOVOS (perfis/departamentos)
    // ============================================
    getPerfis() {
        const u = this.getUserData();
        return u?.perfis || [];
    }

    getDepartamentos() {
        const u = this.getUserData();
        return u?.departamentos || [];
    }

    temPerfil(perfilId) {
        return this.getPerfis().some(p => p.perfil === perfilId);
    }

    temPerfilEm(perfilId, deptoId) {
        return this.getPerfis().some(p => p.perfil === perfilId && (p.departamentos || []).includes(deptoId));
    }

    temDepartamento(deptoId) {
        return this.getDepartamentos().includes(deptoId);
    }

    ehGestao() { return this.temPerfil('GESTAO'); }

    ehVisualizacao() {
        const perfis = this.getPerfis();
        return perfis.length === 1 && perfis[0].perfil === 'VISUALIZACAO';
    }

    podeAcessar(modulo) {
        const perfis = this.getPerfis();
        if (perfis.length === 0) return false;
        return perfis.some(p => {
            const m = window.MATRIZ_ACESSO_SICGM?.[modulo];
            return m && m[p.perfil];
        });
    }

    podeEditar(modulo) {
        const perfis = this.getPerfis();
        if (perfis.length === 0) return false;
        return perfis.some(p => {
            const m = window.MATRIZ_ACESSO_SICGM?.[modulo];
            return m && m[p.perfil] === 'edita';
        });
    }

    // ============================================
    // LOGOUT
    // ============================================
    async logout() {
        this._logoutInProgress = true;
        try {
            const p = this._readLocal();
            let emailToRemove = null;
            if (p && p.email) emailToRemove = p.email;
            else {
                try { emailToRemove = localStorage.getItem(this.KEY_LAST_EMAIL); } catch (_) {}
            }
            if (emailToRemove) {
                try {
                    await fetch(`${this.WORKER_URL}/sessions/remove`, { // leva o sid pelo fetch do topo
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ email: emailToRemove })
                    });
                } catch (e) { console.warn('⚠️ Erro KV remove:', e); }
            }
            this._clearLocal();
            try {
                try { localStorage.removeItem(this.KEY_LAST_EMAIL); } catch (_) {}
                if (this.auth) await this.auth.signOut();
            } catch (_) {}
            return true;
        } catch (error) {
            console.error('❌ logout:', error);
            this._clearLocal();
            return false;
        } finally {
            this._logoutInProgress = false;
        }
    }

    // ============================================
    // WORKER
    // ============================================
    async fetchUserData(email, idToken) {
        if (this.usersCache.has(email)) return this.usersCache.get(email);
        const r = await fetch(`${this.WORKER_URL}/users`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...(idToken ? { Authorization: 'Bearer ' + idToken } : {}) },
            body: JSON.stringify({ email })
        });
        if (!r.ok) {
            if (r.status === 403) {
                const d = await r.json().catch(() => ({}));
                if (d.revogado) throw new Error('Conta desativada');
            }
            throw new Error('Erro ao buscar dados');
        }
        const data = await r.json();
        this.usersCache.set(email, data);
        return data;
    }

    async emailExists(email) {
        try { return !!(await this.fetchUserData(email)); } catch { return false; }
    }

    // Com sid: renova. Sem sid (ou sid vencido): registra; com token do Firebase o servidor devolve um sid novo.
    // O corpo antigo continua indo junto para funcionar com o worker antigo durante a troca.
    async registerActiveSession(userData, idToken) {
        try {
            if (this._sid() && !idToken) {
                // home e iframes dividem o sessionStorage: uma renovação a cada 4 min basta para todos
                if (Date.now() - Number(sessionStorage.getItem('sicgm_sid_renovado_em') || 0) < 4 * 60 * 1000) return true;
                const ren = await fetch(`${this.WORKER_URL}/sessions/renew`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: userData.email })
                });
                if (ren.ok) sessionStorage.setItem('sicgm_sid_renovado_em', String(Date.now()));
                if (ren.status !== 401 && ren.status !== 404) return ren.ok;
                this._setSid(null);
            }
            if (!idToken) idToken = await this._tokenFirebase();
            const perfis = Array.isArray(userData.perfis) && userData.perfis.length > 0
                ? userData.perfis
                : (userData.perfil ? [{ perfil: userData.perfil, departamentos: [] }] : []);

            const r = await fetch(`${this.WORKER_URL}/sessions/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: userData.email,
                    nome: userData.nome,
                    matricula: userData.matricula,
                    perfil: userData.perfil || perfis[0]?.perfil,
                    perfis,
                    exp: Date.now() + this.SESSION_DURATION,
                    ...(idToken ? { idToken } : {})
                })
            });
            const d = await r.json().catch(() => ({}));
            if (d.sid) { this._setSid(d.sid); sessionStorage.setItem('sicgm_sid_renovado_em', String(Date.now())); }
            return r.ok;
        } catch { return false; }
    }

    // ============================================
    // ADMIN (mantém nomes originais)
    // ============================================
    async resetPassword() {
        return { success: false, error: 'ℹ️ A senha é gerada automaticamente a partir da matrícula.' };
    }

    async listUsers() {
        const u = this.getUserData(); if (!u) throw new Error('Não autenticado');
        const r = await fetch(`${this.WORKER_URL}/usuarios`, {
            headers: { 'Content-Type': 'application/json', 'X-User-Email': u.email }
        });
        if (!r.ok) {
            const d = await r.json().catch(() => ({}));
            throw new Error(d.error || 'Erro');
        }
        return r.json();
    }

    async criarUsuario(payload) {
        const u = this.getUserData(); if (!u) throw new Error('Não autenticado');
        const r = await fetch(`${this.WORKER_URL}/usuarios`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-User-Email': u.email },
            body: JSON.stringify(payload)
        });
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || 'Erro ao criar');
        return d;
    }

    async atualizarUsuario(email, payload) {
        const u = this.getUserData(); if (!u) throw new Error('Não autenticado');
        const r = await fetch(`${this.WORKER_URL}/usuarios/${encodeURIComponent(email)}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'X-User-Email': u.email },
            body: JSON.stringify(payload)
        });
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || 'Erro ao atualizar');
        return d;
    }

    // Nomes originais (compat admin.js antigo)
    async revokeUser(email) {
        const u = this.getUserData(); if (!u) throw new Error('Não autenticado');
        const r = await fetch(`${this.WORKER_URL}/users/revoke`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-User-Email': u.email },
            body: JSON.stringify({ email })
        });
        if (!r.ok) { const d = await r.json().catch(()=>({})); throw new Error(d.error || 'Erro'); }
        return r.json();
    }

    async reactivateUser(email) {
        const u = this.getUserData(); if (!u) throw new Error('Não autenticado');
        const r = await fetch(`${this.WORKER_URL}/users/reactivate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-User-Email': u.email },
            body: JSON.stringify({ email })
        });
        if (!r.ok) { const d = await r.json().catch(()=>({})); throw new Error(d.error || 'Erro'); }
        return r.json();
    }

    async getActiveSessions() {
        const u = this.getUserData(); if (!u) throw new Error('Não autenticado');
        const r = await fetch(`${this.WORKER_URL}/sessions/active`, {
            headers: { 'Content-Type': 'application/json', 'X-User-Email': u.email }
        });
        if (!r.ok) throw new Error('Erro');
        return r.json();
    }

    // ============================================
    // ERROS / LOADING
    // ============================================
    handleError(error) {
        const map = {
            'auth/user-not-found': '❌ Usuário não encontrado. Verifique seu e-mail.',
            'auth/wrong-password': '❌ Matrícula inválida. Verifique e tente novamente.',
            'auth/too-many-requests': '⚠️ Muitas tentativas. Tente em alguns minutos.',
            'auth/invalid-email': '❌ E-mail inválido.',
            'auth/user-disabled': '❌ Conta desativada.',
            'auth/network-request-failed': '⚠️ Erro de rede. Confira a internet do celular e tente de novo.',
            'auth/invalid-credential': '❌ E-mail ou matrícula incorretos. Confira os dois e tente de novo.',
        };
        if (error.message === 'Conta desativada') {
            return '❌ Conta desativada. Entre em contato com o administrador.';
        }
        if (error.message && error.message.includes('TÉCNICA')) return `❌ ${error.message}`;
        return map[error.code] || `❌ Erro: ${error.code || error.message}`;
    }

    showLoading(show) {
        const btn = document.getElementById('btnLogin');
        if (btn) { btn.disabled = show; btn.textContent = show ? '⏳ Entrando...' : 'Entrar'; }
    }
}

const authService = new AuthService();
window.authService = authService;
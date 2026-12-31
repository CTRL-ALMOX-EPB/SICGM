// ============================================================
// SITA v2 — JS CONSOLIDADO (arquivo único)
// Auto-detecção via <body data-page="...">
// Páginas: index | esteira | despacho | documento | separacao | pendencias | relatorios
// ============================================================

// ============================================================
// 1. CONFIGURAÇÃO GLOBAL
// ============================================================
// Aberto pelo Live Server, o SITA fala com o servidor de teste (SICGM-WORKERS/testes/local.mjs), nunca com a produção.
const SITA_LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);

window.SITA_CONFIG = {
    API_URL: SITA_LOCAL ? 'http://localhost:8787' : 'https://sicgm-sita.alefe-gomes-72f.workers.dev',

    ETAPAS: {
        1: { nome: 'Programação',       cor: '#3d8bfd', tag: 'PROGRAMADO'   },
        2: { nome: 'Lista de Separação', cor: '#ff9800', tag: 'PROGRAMADO'   },
        3: { nome: 'Em Separação',      cor: '#5f9e5f', tag: 'EM_SEPARACAO' },
        4: { nome: 'Conferência',       cor: '#f0ad4e', tag: 'EM_CONFERENCIA' },
        5: { nome: 'Expedido',          cor: '#7d5bbe', tag: 'EXPEDIDO'     },
        6: { nome: 'Em Devolução',      cor: '#d97b9b', tag: 'EM_DEVOLUCAO' }
    },

    CORES: {
        separado:    '#1e7e34',
        foraProg:    '#dc3545',
        arquivado:   '#6b7a8f'
    },

    SUBETAPAS: {
        2: [
            { codigo: 'ET2_COMPARAR_ORCAMENTO', label: 'Comparar com orçamento original' }
        ],
        3: [
            { codigo: 'ET3_DEVOLVER_LISTA_SISTEMA', label: 'Devolver lista de separação' }
        ],
        5: [
            { codigo: 'ET5_ADITIVO_CAMPO', label: 'Aditivo de campo (opcional)' }
        ],
        6: [
            { codigo: 'ET6_DEVOLUCAO_SISTEMICA',  label: 'Devolução sistêmica (DMA)' }
        ]
    }
};

// ============================================================
// 2. AUTH
// ============================================================
window.SitaAuth = {
    usuario() {
        if (SITA_LOCAL) {
            const perfil = localStorage.getItem('sitaPerfilTeste') || 'GESTAO';
            return { nome: `TESTE ${perfil}`, matricula: { SEPARADOR: '111', ALMOXARIFE: '222', CONFERENTE: '333', TECNICA: '444', GESTAO: '555' }[perfil] || '999', perfil };
        }
        try {
            if (typeof authService !== 'undefined' && authService?.getUserData) {
                return authService.getUserData();
            }
        } catch (_) {}
        return null;
    },
    headers() {
        const u = this.usuario();
        return {
            'Content-Type': 'application/json',
            'X-User-Email': u?.matricula || u?.nome || 'desconhecido',
            'X-User-Perfil': u?.perfil || 'desconhecido'
        };
    },
    nome() { return this.usuario()?.nome || 'Usuário'; },
    matricula() { return this.usuario()?.matricula || '---'; },
    perfil() { return this.usuario()?.perfil || '---'; }
};

// ============================================================
// 3. API
// ============================================================
// Toda gravação avisa as outras telas do SITA abertas, que recarregam suas listas.
const SITA_CANAL = window.BroadcastChannel ? new BroadcastChannel('sita') : null;

window.SitaAPI = {
    async _fetch(path, opcoes = {}) {
        const url = `${SITA_CONFIG.API_URL}${path}`;
        let headers = { 'Content-Type': 'application/json' };
        try { headers = { ...headers, ...SitaAuth.headers() }; } catch (_) {}
        const res = await fetch(url, { ...opcoes, headers: { ...headers, ...(opcoes.headers || {}) } });
        if (!res.ok) {
            const err = await res.json().catch(() => ({ error: res.statusText }));
            throw new Error(err.error || `HTTP ${res.status}`);
        }
        if (opcoes.method && opcoes.method !== 'GET') SITA_CANAL?.postMessage(1);
        return res.json();
    },

    listar:           (params = {}) => SitaAPI._fetch('/api/documentos?' + new URLSearchParams(params)),
    listarArquivados: (params = {}) => SitaAPI._fetch('/api/documentos/arquivados?' + new URLSearchParams(params)),
    buscar:           (numero)      => SitaAPI._fetch(`/api/documentos/${numero}`),
    criar:            (body)        => SitaAPI._fetch('/api/documentos', { method: 'POST', body: JSON.stringify(body) }),
    atualizar:        (numero, body)=> SitaAPI._fetch(`/api/documentos/${numero}`, { method: 'PUT', body: JSON.stringify(body) }),
    arquivar:         (numero)      => SitaAPI._fetch(`/api/documentos/${numero}`, { method: 'DELETE' }),
    restaurar:        (numero, motivo) => SitaAPI._fetch(`/api/documentos/${numero}/restaurar`, { method: 'POST', body: JSON.stringify({ motivo }) }),

    avancar:          (numero)      => SitaAPI._fetch(`/api/documentos/${numero}/avancar`, { method: 'POST' }),
    voltar:           (numero, motivo) => SitaAPI._fetch(`/api/documentos/${numero}/voltar`, { method: 'POST', body: JSON.stringify({ motivo }) }),
    concluir:         (numero, assinada) => SitaAPI._fetch(`/api/documentos/${numero}/concluir`, { method: 'POST', body: JSON.stringify(assinada) }),
    conferencia:      (numero, tipo, acao, body) => SitaAPI._fetch(`/api/documentos/${numero}/conferencias/${tipo.toLowerCase()}/${acao}`, { method: 'POST', body: JSON.stringify(body || {}) }),
    conferenciaFoto:  (numero, tipo, alvo, blob) => SitaAPI._fetch(`/api/documentos/${numero}/conferencias/${tipo.toLowerCase()}/foto?${new URLSearchParams(alvo)}`, { method: 'POST', body: blob, headers: { 'Content-Type': blob.type } }),
    devolucao:        (numero, parte, acao, body) => SitaAPI._fetch(`/api/documentos/${numero}/${parte}/${acao}`, { method: 'POST', body: JSON.stringify(body || {}) }),
    devolucaoFoto:    (numero, alvo, blob) => SitaAPI._fetch(`/api/documentos/${numero}/devolucao/foto?${new URLSearchParams(alvo)}`, { method: 'POST', body: blob, headers: { 'Content-Type': blob.type } }),
    solicitarExclusao: (numero, body) => SitaAPI._fetch(`/api/documentos/${numero}/exclusoes`, { method: 'POST', body: JSON.stringify(body) }),
    decidirExclusao:  (id, decisao, motivo) => SitaAPI._fetch(`/api/exclusoes/${id}/${decisao}`, { method: 'POST', body: JSON.stringify({ motivo }) }),
    salvarCaminhoes:  (numero, caminhoes) => SitaAPI._fetch(`/api/documentos/${numero}/caminhoes`, { method: 'PUT', body: JSON.stringify({ caminhoes }) }),
    reabrirConferencia: (numero, motivo) => SitaAPI._fetch(`/api/documentos/${numero}/reabrir-conferencia`, { method: 'POST', body: JSON.stringify({ motivo }) }),

    concluirSubetapa: (numero, codigo, obs, extra) => SitaAPI._fetch(`/api/documentos/${numero}/subetapas/${codigo}/concluir`, { method: 'POST', body: JSON.stringify({ observacao: obs, ...extra }) }),
    reabrirSubetapa:  (numero, codigo)      => SitaAPI._fetch(`/api/documentos/${numero}/subetapas/${codigo}/reabrir`, { method: 'POST' }),
    ignorarSubetapa:  (numero, codigo)      => SitaAPI._fetch(`/api/documentos/${numero}/subetapas/${codigo}/ignorar`, { method: 'POST' }),

    listarItens:     (numero)        => SitaAPI._fetch(`/api/documentos/${numero}/itens`),
    criarItem:       (numero, body)  => SitaAPI._fetch(`/api/documentos/${numero}/itens`, { method: 'POST', body: JSON.stringify(body) }),
    atualizarItem:   (numero, id, body) => SitaAPI._fetch(`/api/documentos/${numero}/itens/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    removerItem:     (numero, id)    => SitaAPI._fetch(`/api/documentos/${numero}/itens/${id}`, { method: 'DELETE' }),
    criarItensBulk:  (numero, itens) => SitaAPI._fetch(`/api/documentos/${numero}/itens/bulk`, { method: 'POST', body: JSON.stringify({ itens }) }),
    salvarTudoBulk:  (numero, cabecalho, itens, itens_removidos) => SitaAPI._fetch(`/api/documentos/${numero}/itens/bulk`, {
        method: 'PUT',
        body: JSON.stringify({ cabecalho, itens, itens_removidos })
    }),

    listarSistemicos: (numero)       => SitaAPI._fetch(`/api/documentos/${numero}/sistemicos`),
    criarSistemico:   (numero, body) => SitaAPI._fetch(`/api/documentos/${numero}/sistemicos`, { method: 'POST', body: JSON.stringify(body) }),

    validarSeparacao: (numero, body) => SitaAPI._fetch(`/api/documentos/${numero}/validar-separacao`, { method: 'POST', body: JSON.stringify(body || {}) }),
    checarSeparacao:  (numero, comFoto) => SitaAPI._fetch(`/api/documentos/${numero}/checar-separacao?foto=${comFoto ? 1 : 0}`),
    atualizarTombamento: (numero, id, body) => SitaAPI._fetch(`/api/documentos/${numero}/tombamentos/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    criarTombamento:  (numero, body) => SitaAPI._fetch(`/api/documentos/${numero}/tombamentos`, { method: 'POST', body: JSON.stringify(body) }),
    removerTombamento: (numero, id)  => SitaAPI._fetch(`/api/documentos/${numero}/tombamentos/${id}`, { method: 'DELETE' }),
    enviarFoto:       (numero, id, blob) => SitaAPI._fetch(`/api/documentos/${numero}/tombamentos/${id}/foto`, { method: 'PUT', body: blob, headers: { 'Content-Type': blob.type } }),

    listarEventos: (numero) => SitaAPI._fetch(`/api/documentos/${numero}/eventos`),
    criarSolicitacao: (numero, body) => SitaAPI._fetch(`/api/documentos/${numero}/solicitacoes`, { method: 'POST', body: JSON.stringify(body) }),
    decidirSolicitacao: (id, decisao, motivo) => SitaAPI._fetch(`/api/solicitacoes/${id}/${decisao}`, { method: 'POST', body: JSON.stringify({ motivo }) }),

    listarTratativas: (numero)              => SitaAPI._fetch(`/api/documentos/${numero}/tratativas`),
    criarTratativa:   (numero, item_id, observacao) => SitaAPI._fetch(`/api/documentos/${numero}/tratativas`, { method: 'POST', body: JSON.stringify({ item_id, observacao }) }),

    listarPendencias: (params = {})  => SitaAPI._fetch('/api/pendencias?' + new URLSearchParams(params)),
    resolverPendencia: (id, resolucao) => SitaAPI._fetch(`/api/pendencias/${id}/resolver`, { method: 'POST', body: JSON.stringify({ resolucao }) }),

    listarDespacho: (inicio, fim) => SitaAPI._fetch(`/api/despacho?inicio=${inicio}&fim=${fim}`),
    separadores:    () => SitaAPI._fetch('/api/separadores'),
    despachar:      (numero, separador) => SitaAPI._fetch(`/api/despacho/${numero}`, { method: 'POST', body: JSON.stringify({ separador }) }),

    listarSeparacao: () => SitaAPI._fetch('/api/separacao'),
    retirarSeparacao: (numero, motivo) => SitaAPI._fetch(`/api/documentos/${numero}/retirar-separacao`, { method: 'POST', body: JSON.stringify({ motivo }) }),
    semMaterial: (numero, sem_material) => SitaAPI._fetch(`/api/documentos/${numero}/sem-material`, { method: 'POST', body: JSON.stringify({ sem_material }) }),
    reprogramar: (numero, data_programacao, motivo) => SitaAPI._fetch(`/api/documentos/${numero}/reprogramar`, { method: 'POST', body: JSON.stringify({ data_programacao, motivo }) }),
    pedirCancelamento: (numero, motivo) => SitaAPI._fetch(`/api/documentos/${numero}/cancelamento`, { method: 'POST', body: JSON.stringify({ motivo }) }),
    decidirCancelamento: (id, decisao, motivo) => SitaAPI._fetch(`/api/cancelamentos/${id}/${decisao}`, { method: 'POST', body: JSON.stringify({ motivo }) }),
    descricaoMateriais: codigos => SitaAPI._fetch(`/api/materiais/descricao?codigos=${encodeURIComponent(codigos.join(','))}`),
    adicionarAditivoCampo: (numero, body) => SitaAPI._fetch(`/api/separacao/${numero}/aditivo-campo`, { method: 'POST', body: JSON.stringify(body) }),

    esteira:    (data)          => SitaAPI._fetch(`/api/esteira?data=${data}`),
    calendario: (inicio, fim)   => SitaAPI._fetch(`/api/calendario?inicio=${inicio}&fim=${fim}`),

    importarLote: (linhas) => SitaAPI._fetch('/api/programacao/importar-lote', { method: 'POST', body: JSON.stringify({ linhas }) }),
    buscaProgramacao: (q)  => SitaAPI._fetch(`/api/programacao/busca?q=${encodeURIComponent(q)}`),

    async posicaoEstoque() {
        const url = `${SITA_CONFIG.API_URL}/api/proxy/posicao-estoque`;
        const res = await fetch(url);
        const txt = await res.text();
        if (!res.ok) {
            let errMsg = res.statusText;
            try { errMsg = JSON.parse(txt).error || errMsg; } catch (_) {}
            throw new Error(`HTTP ${res.status}: ${errMsg}`);
        }
        const t = (txt || '').trim();
        if (t.startsWith('{') && t.includes('"error"')) {
            let errMsg = 'erro desconhecido';
            try { errMsg = JSON.parse(t).error || errMsg; } catch (_) {}
            throw new Error(`Worker erro: ${errMsg}`);
        }
        return txt;
    },
    movimentosSiago: () => fetch(`${SITA_CONFIG.API_URL}/api/proxy/movimentos-siago`).then(r => r.text()),
    aditivosRepApv:  () => fetch(`${SITA_CONFIG.API_URL}/api/proxy/aditivos-rep-apv`).then(r => r.text())
};

// ============================================================
// 4. HELPERS
// ============================================================
window.SitaHelpers = {
    iso(d) {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${dd}`;
    },
    br(d) { return d.toLocaleDateString('pt-BR'); },
    inicioSemana(d) {
        const dt = new Date(d);
        const dia = dt.getDay();
        dt.setDate(dt.getDate() - dia);
        dt.setHours(0, 0, 0, 0);
        return dt;
    },
    toast(msg, tipo = 'info') {
        let el = document.getElementById('sitaToast');
        if (!el) {
            el = document.createElement('div');
            el.id = 'sitaToast';
            el.className = 'sita-toast';
            document.body.appendChild(el);
        }
        el.textContent = msg;
        el.className = `sita-toast ativo ${tipo}`;
        clearTimeout(el._t);
        el._t = setTimeout(() => { el.className = 'sita-toast'; }, 3500);
    },
    badgeStatus(st) {
        const map = {
            'OK':        { cls: 'badge-ok',     label: '✓ OK' },
            'EXCEDE':    { cls: 'badge-excede', label: '⚠ Excede' },
            'FORA':      { cls: 'badge-fora',   label: '➕ Aditivo' },
            'FALTA':     { cls: 'badge-falta',  label: '❌ Falta' },
            'ADITIVADO': { cls: 'badge-adit',   label: '➕ Aditivo' }
        };
        const b = map[st] || { cls: 'badge-pend', label: '—' };
        return `<span class="badge-status ${b.cls}">${b.label}</span>`;
    },
    _dias(de, ate) { return Math.round((Date.parse(ate + 'T00:00:00Z') - Date.parse(de + 'T00:00:00Z')) / 86400000); },
    _hoje() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; },
    // programada com menos de 10 dias de antecedência (só aparece nos relatórios)
    foraDeFluxo(dataISO) { if (!dataISO) return false; const d = this._dias(this._hoje(), dataISO); return d >= 0 && d < 10; },
    // fora de programação: programada (criada ou reprogramada) com 5 dias ou menos; nível 1 a 5 = esses dias. Mesma regra do Worker.
    nivelForaProg(doc) {
        const desde = doc.programada_em || (doc.criado_em && new Date(doc.criado_em).toLocaleDateString('en-CA', { timeZone: 'America/Fortaleza' }));
        if (!desde || !doc.data_programacao || doc.tag === 'CANCELADA' || doc.sem_material) return 0;
        const d = this._dias(desde, doc.data_programacao);
        return d > 5 ? 0 : Math.max(d, 1);
    },
    // atraso de MGM: faltam 10 dias ou menos e não há lista de separação; não muda a cor
    atrasoMgm(doc) {
        return !!doc.data_programacao && doc.status !== 'ARQUIVADO' && doc.tag !== 'CANCELADA' && !doc.sem_material && doc.total_itens === 0
            && this._dias(this._hoje(), doc.data_programacao) <= 10;
    },
    semSeparador(doc) { return !!this.nivelForaProg(doc) && doc.status !== 'ARQUIVADO' && doc.etapa_atual <= 3 && !doc.separador; },
    marcas(doc) {
        return (doc.sem_material ? '<span class="marca-sem-mat">SEM MATERIAL</span>' : '')
            + (this.atrasoMgm(doc) ? '<span class="marca-atraso">MGM</span>' : '')
            + (this.semSeparador(doc) ? '<span class="marca-sem-sep">SEM SEPARADOR</span>' : '');
    },

    esc(v) { return String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); },
    // clicar numa descrição (campo .input-descricao ou célula .celula-descricao) abre o texto inteiro
    popupDescricao(el) {
        const texto = (el.value ?? el.textContent ?? '').trim();
        let pop = document.getElementById('sitaPopupDesc');
        if (!pop) { pop = document.createElement('div'); pop.id = 'sitaPopupDesc'; pop.className = 'e2-popup-desc'; document.body.appendChild(pop); }
        if (!texto) return (pop.style.display = 'none');
        const r = el.getBoundingClientRect();
        pop.textContent = texto;
        pop.style.display = 'block';
        pop.style.left = Math.max(8, Math.min(r.left, window.innerWidth - pop.offsetWidth - 8)) + 'px';
        pop.style.top = (r.bottom + window.scrollY + 6) + 'px';
    },

    // datas e horas sempre no fuso da Paraíba, não importa o fuso do aparelho
    dataHora(v) { return v ? new Date(v).toLocaleString('pt-BR', { timeZone: 'America/Fortaleza' }) : '—'; },
    dataBR(isoData) { return isoData ? String(isoData).slice(0, 10).split('-').reverse().join('/') : '—'; },
    // Nome e cor de uma obra na esteira. "Separado" = etapa 3 com a lista já devolvida.
    visual(doc) {
        const e = SITA_CONFIG.ETAPAS[doc.etapa_atual] || { nome: '—', cor: SITA_CONFIG.CORES.arquivado };
        const nome = doc.etapa_atual === 3 && doc.tag === 'SEPARADO' ? 'Separado'
            : doc.etapa_atual === 6 && doc.tag === 'PENDENTE_APLICADO' ? 'Pendente aplicado' : e.nome;
        let cor = nome === 'Separado' ? SITA_CONFIG.CORES.separado : e.cor;
        if (doc.status === 'ARQUIVADO' || doc.sem_material) cor = SITA_CONFIG.CORES.arquivado; // cancelada e sem material: cinza
        else if (SitaHelpers.nivelForaProg(doc)) cor = SITA_CONFIG.CORES.foraProg;
        return { nome, cor };
    },
    podeDespachar() { return ['GESTAO', 'BACKOFFICE', 'ALMOXARIFE'].includes(String(SitaAuth.perfil()).toUpperCase()); },
    aguardando(doc) { return doc.etapa_atual === 3 && doc.tag === 'AGUARDANDO_VALIDACAO' && doc.status !== 'ARQUIVADO'; },

    // ===== CAMINHÕES =====
    CAMINHOES: [
        'QSL5769', 'QSI1C24', 'QSI3509', 'QSJ0117', 'OGG8C91', 'QFL8I77',
        'QSJ0107', 'OGG7A51', 'OGF9697', 'QSH2J24', 'QSH8D03', 'QSK0J55',
        'OGG6J91', 'OGG8E41', 'QSH8C33', 'SRZ4B03', 'SRI9A86', 'OGG6J51',
        'SRZ4B04', 'QSM5B57', 'PHN5141', 'OGG6J61', 'QSH2H84', 'QSI3489',
        'UBA4A89', 'QSH1C14', 'PHL7111', 'JCW2F63', 'TEC1J04', 'TEC1I37',
        'QSH8C53', 'QSH2I34', 'JCY5E11', 'OGG8D21', 'QSM5B07', 'QFS4924',
        'QSL5H37', 'TEC1I64', 'QSH9E63', 'QSK6D58', 'OGG8D61', 'QSJ1B45',
        'QSH8C83', 'OGG7A41', 'QFL8177', 'OGG7A31', 'SSB2A97', 'SSB2A95',
        'TEC1I53', 'QSH1C24', 'OGG7A21', 'QSK6358'
    ],

    parseCaminhoesCSV(csv) {
        if (!csv) return [];
        return String(csv).split(',').map(s => s.trim()).filter(Boolean);
    },

    formatarCaminhoesCSV(csv) {
        const arr = this.parseCaminhoesCSV(csv);
        return arr.length === 0 ? '' : arr.join(', ');
    }
};

// ============================================================
// 5. ENCARREGADOS UNIFICADOS
// ============================================================
window.ENCARREGADOS_SITA = [
    { equipe: 'CRL 01', nome: 'ERITON MARCELO GONCALVES DA SILVA', matricula: '170829' },
    { equipe: 'CRL 02', nome: 'ANTONIO MIGUEL DA SILVA', matricula: '170427' },
    { equipe: 'CRL 03', nome: 'MEYDSON MENDONCA DA SILVA', matricula: '170855' },
    { equipe: 'CRL 04', nome: 'ROBERTO PEREIRA VILLAR', matricula: '171392' },
    { equipe: 'CRL 05', nome: 'ALCIDES HENRIQUE DE ARAUJO', matricula: '171220' },
    { equipe: 'CRL 06', nome: 'BRENO MIGUEL DOS SANTOS', matricula: '171049' },
    { equipe: 'CRL 07', nome: 'ERIVANIO ANANIAS DA SILVA', matricula: '170267' },
    { equipe: 'CRL 08', nome: 'FRANCINALDO JOSE DO NASCIMENTO', matricula: '11010' },
    { equipe: 'CRL 09', nome: 'TANCREDO AURELIANO DOS SANTOS', matricula: '171391' },
    { equipe: 'CRL 10', nome: 'ROBSON KLEBER GABRIEL DOS SANTOS', matricula: '171149' },
    { equipe: 'CRL 11', nome: 'EDILSON LEONCIO ALVES', matricula: '171254' },
    { equipe: 'CRL 12', nome: 'LUCIANO MIGUEL BARBOSA', matricula: '170459' },
    { equipe: 'CRL 13', nome: 'PAULO SERGIO DO NASCIMENTO', matricula: '170868' },
    { equipe: 'CRL 14', nome: 'DAMIAO GOMES DOS SANTOS', matricula: '170265' },
    { equipe: 'CRL 15', nome: 'JOSE VALENTIM SANTOS', matricula: '170685' },
    { equipe: 'CRL 16', nome: 'REGINALDO JOSE DE OLIVEIRA JUNIOR', matricula: '171349' },
    { equipe: 'CRL 17', nome: 'EDNALDO DOS SANTOS SILVA JUNIOR', matricula: '170612' },
    { equipe: 'CRL 18', nome: 'DEMILSON BRAZ DOS SANTOS', matricula: '12660' },
    { equipe: 'CRL 19', nome: 'JOSE FLAVIO JUVENAL BARBOSA', matricula: '171280' },
    { equipe: 'CRL 81', nome: 'MARCOS MANOEL DA SILVA', matricula: '171286' },
    { equipe: 'CRL 82', nome: 'NELSON FIRMINO DE MELO', matricula: '171335' },
    { equipe: 'CRL 83', nome: 'JOSE EMERSON RODRIGUES GONCALVES', matricula: '170982' },
    { equipe: 'CRL 84', nome: 'RIUSTON BENTO DA SILVA', matricula: '170139' },
    { equipe: 'CRL 85', nome: 'DESMOBILIZADA', matricula: '' },
    { equipe: 'CRL 86', nome: 'ANDERSON LUCAS DE ARAUJO', matricula: '170936' },
    { equipe: 'LDLM ITA 03', nome: 'JOSE JAILSON MONTEIRO DO NASCIMENTO', matricula: '170871' },
    { equipe: 'LDLM JPS 01', nome: 'DANILO DE ALBUQUERQUE LEITE', matricula: '170309' },
    { equipe: 'LDLM JPS 02', nome: 'GIORGETHOM CORREIA PAULINO', matricula: '170386' },
    { equipe: 'LDLM JPS 05', nome: 'GENESIS BARBOSA DO NASCIMENTO', matricula: '170848' },
    { equipe: 'LDLM JPS 06', nome: 'PAULO ALVES DE MASSENA', matricula: '170742' },
    { equipe: 'LDLM MMG 04', nome: 'TRAJANO DE PAULA NETO', matricula: '170844' },
    { equipe: 'LV 01', nome: 'GUTEMBERG DA SILVA FERREIRA', matricula: '16841' },
    { equipe: 'LV 02', nome: 'MANOEL COSTA DA SILVA', matricula: '16870' },
    { equipe: 'LV 03', nome: 'ANTONIO OLIVEIRA NETO', matricula: '170216' },
    { equipe: 'LV 04', nome: 'LINDOMAR DE MELO SANTOS', matricula: '16871' },
    { equipe: 'LV 05', nome: 'ANTONIO DIAS PACHECO JUNIOR', matricula: '170749' },
    { equipe: 'LV 06', nome: 'SEVERINO RAMOS PEREIRA DA SILVA', matricula: '170864' },
    { equipe: 'LV 87', nome: 'LEANDRO DE MELO ROCHA', matricula: '170333' },
    { equipe: 'LV 88', nome: 'JUNIOR CESAR DE ARAUJO', matricula: '171080' },
    { equipe: 'PD 02', nome: 'WAGNER SOARES NUNES', matricula: '170186' },
    { equipe: 'PD 03', nome: 'ANTONIO MARCOS TAVARES DA SILVA', matricula: '170004' },
    { equipe: 'PD 04', nome: 'JOSE MACIEL DA SILVA', matricula: '170194' },
    { equipe: 'PD 05', nome: 'JOAO MARCOS DA SILVA SA', matricula: '170190' },
    { equipe: 'PD 06', nome: 'ALEXANDRE LUIZ RIBEIRO', matricula: '170006' },
    { equipe: 'PD 07 LT', nome: 'JOSENILDO LEITE PESSOA JUNIOR', matricula: '170188' },
    { equipe: 'PD 08', nome: 'SILVANO GONCALO DE FARIAS', matricula: '170008' },
    { equipe: 'DESMOBILIZADA', nome: 'ROMARIO FERREIRA DO NASCIMENTO', matricula: '171302' },
    { equipe: 'DESMOBILIZADA', nome: 'WALISSON LIRA DE LIMA', matricula: '171198' },
    { equipe: 'DESMOBILIZADA', nome: 'JOSE MAYKE SOUZA DOS SANTOS', matricula: '016819' }
];

window.SitaHelpers.getDadosEncarregado = function(nomeOuMatricula) {
    if (!nomeOuMatricula) return null;
    const s = String(nomeOuMatricula).trim().toUpperCase();
    return ENCARREGADOS_SITA.find(e =>
        e.nome.toUpperCase() === s || e.matricula === s
    ) || null;
};

window.SitaHelpers.gerarOptionsEncarregados = function(valorSelecionado = '') {
    const sel = String(valorSelecionado || '').trim().toUpperCase();
    let html = '<option value="">Selecione...</option>';
    // nome antigo, digitado à mão: mantém como opção para não apagar ao salvar
    if (sel && !ENCARREGADOS_SITA.some(e => e.nome.toUpperCase() === sel)) {
        const v = SitaHelpers.esc(valorSelecionado);
        html += `<option value="${v}" selected>${v} (fora da lista)</option>`;
    }
    ENCARREGADOS_SITA.forEach(e => {
        const selected = (e.nome.toUpperCase() === sel) ? ' selected' : '';
        const mat = e.matricula ? ` · Mat: ${e.matricula}` : '';
        html += `<option value="${e.nome}" data-equipe="${e.equipe}" data-matricula="${e.matricula}"${selected}>${e.equipe} — ${e.nome}${mat}</option>`;
    });
    return html;
};

// ============================================================
// 6. NAVEGAÇÃO
// ============================================================
window.abrirSubSita = function(pagina, titulo, tabId) {
    const link = `sita/${pagina}`;
    const tab = tabId || `sita-${pagina.replace('.html','').replace(/[\/?=&]/g,'-')}`;

    if (window.parent !== window) {
        window.parent.postMessage({ type: 'SICGM_ABRIR_ABA', link, titulo: titulo || 'SITA', tabId: tab }, '*');
    } else {
        window.location.href = pagina;
    }
};

window.abrirDocumentoSita = function(numero) {
    const pagina = `documento.html?numero=${numero}`;
    const titulo = `SITA · Doc #${String(numero).padStart(4, '0')}`;
    const tabId = `sita-doc-${numero}`;

    if (window.parent !== window) {
        window.parent.postMessage({ type: 'SICGM_ABRIR_ABA', link: `sita/${pagina}`, titulo, tabId }, '*');
    } else {
        window.location.href = pagina;
    }
};

// ============================================================
// 7. MÓDULO: INDEX
// ============================================================
window.SitaIndex = {
    visaoAtual: 'semanal',
    dataRef: new Date(),

    init() {
        this.renderLegenda();
        // quem só visualiza a programação não cria nem importa obras
        if (!SITA_LOCAL && !window.authService?.podeEditar('programacao')) document.querySelector('.page-header .header-right')?.remove();
        this.render();
    },

    renderLegenda() {
        const cont = document.getElementById('sitaLegenda');
        if (!cont) return;
        cont.innerHTML = Object.entries(SITA_CONFIG.ETAPAS).map(([n, e]) =>
            `<span class="legenda-item"><span class="legenda-cor" style="background:${e.cor}"></span>${e.nome}</span>`
        ).join('') + `
            <span class="legenda-item"><span class="legenda-cor" style="background:${SITA_CONFIG.CORES.separado}"></span>Separado</span>
            <span class="legenda-item">⚠ Fora de programação sem lista (N1 a N5 = dias da entrega)</span>
            <span class="legenda-item"><span class="legenda-cor" style="background:${SITA_CONFIG.CORES.foraProg}"></span>Fora de programação</span>
            <span class="legenda-item"><span class="marca-sem-mat">SEM MATERIAL</span>Obra sem material</span>
            <span class="legenda-item"><span class="marca-atraso">MGM</span>Atraso de MGM</span>
            <span class="legenda-item"><span class="marca-sem-sep">SEM SEPARADOR</span>Fora de programação sem separador</span>
            <span class="legenda-item"><span class="legenda-cor" style="background:${SITA_CONFIG.CORES.arquivado}"></span>Arquivado</span>
        `;
    },

    mudarVisao(v) {
        this.visaoAtual = v;
        document.querySelectorAll('.view-btn').forEach(b => b.classList.toggle('active', b.dataset.view === v));
        this.render();
    },

    navegar(dir) {
        if (this.visaoAtual === 'semanal') this.dataRef.setDate(this.dataRef.getDate() + dir * 7);
        else this.dataRef.setMonth(this.dataRef.getMonth() + dir);
        this.render();
    },

    irHoje() { this.dataRef = new Date(); this.render(); },

    ocultarArq() { return document.getElementById('sitaOcultarArq')?.checked || false; },

    async render() {
        if (this.visaoAtual === 'semanal') await this.renderSemanal();
        else await this.renderMensal();
    },

    async renderSemanal() {
        const iso = SitaHelpers.iso, br = SitaHelpers.br;
        const ini = SitaHelpers.inicioSemana(this.dataRef);
        const fim = new Date(ini); fim.setDate(fim.getDate() + 6);
        document.getElementById('sitaPeriodo').textContent = `${br(ini)} — ${br(fim)}`;
        const json = await SitaAPI.calendario(iso(ini), iso(fim));
        const porDia = json.por_dia || {};
        const hojeISO = iso(new Date());
        const filtroArq = this.ocultarArq();

        const cont = document.getElementById('sitaCalendario');
        let html = '<div class="cal-grid-semanal">';
        for (let i = 0; i < 7; i++) {
            const dia = new Date(ini); dia.setDate(dia.getDate() + i);
            const isoDia = iso(dia);
            const dados = porDia[isoDia] || { total: 0, docs: [] };
            const docs = (dados.docs || []).filter(d => !filtroArq || d.status !== 'ARQUIVADO');
            const isHoje = isoDia === hojeISO;
            html += `
                <div class="cal-day ${isHoje ? 'hoje' : ''}">
                    <div class="cal-day-header">
                        <div>
                            <div class="cal-day-name">${dia.toLocaleDateString('pt-BR',{weekday:'short'})}</div>
                            <div class="cal-day-num">${String(dia.getDate()).padStart(2,'0')}</div>
                        </div>
                        <div class="cal-day-count">${docs.length}</div>
                    </div>
                    <div class="cal-day-body">${docs.map(this.pillHTML).join('')}</div>
                </div>
            `;
        }
        html += '</div>';
        cont.innerHTML = html;
    },

    pillHTML(doc) {
        const v = SitaHelpers.visual(doc);
        const nivel = SitaHelpers.nivelForaProg(doc), semLista = nivel && doc.status !== 'ARQUIVADO' && doc.total_itens === 0;
        const rapido = SitaHelpers.podeDespachar() && doc.etapa_atual === 2 && doc.status !== 'ARQUIVADO' && doc.total_itens > 0;
        return `<div class="pill ${semLista ? 'pill-sem-lista' : ''}" style="background:${v.cor}"
            title="${v.nome}${SitaHelpers.atrasoMgm(doc) ? ' · atraso de MGM' : ''}${SitaHelpers.semSeparador(doc) ? ' · sem separador' : ''}${doc.sem_material ? ' · obra sem material' : ''}${nivel ? ` · fora de programação nível ${nivel}` : ''}${semLista ? ' · sem lista de separação' : ''}"
            onclick="event.stopPropagation(); ${rapido ? `SitaRapido.abrir(event, ${doc.numero})` : `abrirDocumentoSita(${doc.numero})`}">
            <span>${semLista ? '⚠ ' : ''}${SitaHelpers.aguardando(doc) ? '🔔 ' : ''}${SitaHelpers.esc(doc.obra)}</span>${SitaHelpers.marcas(doc)}
        </div>`;
    },

    async renderMensal() {
        const iso = SitaHelpers.iso, inicioSemana = SitaHelpers.inicioSemana;
        const ini = new Date(this.dataRef.getFullYear(), this.dataRef.getMonth(), 1);
        const fim = new Date(this.dataRef.getFullYear(), this.dataRef.getMonth()+1, 0);
        document.getElementById('sitaPeriodo').textContent = ini.toLocaleDateString('pt-BR', { month:'long', year:'numeric' });
        const inicioGrid = inicioSemana(ini);
        const fimGrid = new Date(inicioGrid); fimGrid.setDate(fimGrid.getDate() + 41);
        const json = await SitaAPI.calendario(iso(inicioGrid), iso(fimGrid));
        const porDia = json.por_dia || {};
        const hojeISO = iso(new Date());

        const cont = document.getElementById('sitaCalendario');
        let html = '<div class="cal-grid-mensal">';
        ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'].forEach(d => html += `<div class="cal-mes-dow">${d}</div>`);
        for (let i = 0; i < 42; i++) {
            const dia = new Date(inicioGrid); dia.setDate(dia.getDate() + i);
            const isoDia = iso(dia);
            const dados = porDia[isoDia] || { docs: [] };
            const fora = dia.getMonth() !== ini.getMonth();
            const isHoje = isoDia === hojeISO;
            const docs = (dados.docs || []).filter(d => !this.ocultarArq() || d.status !== 'ARQUIVADO');
            html += `<div class="cal-mes-dia ${fora ? 'fora' : ''} ${isHoje ? 'hoje' : ''}" onclick="SitaIndex.verDia('${isoDia}')">
                <div class="cal-mes-num">${dia.getDate()}</div>
                <div class="cal-mes-obras">${docs.map(this.pillHTML).join('')}</div>
            </div>`;
        }
        html += '</div>';
        cont.innerHTML = html;
    },

    verDia(isoDia) {
        this.dataRef = new Date(isoDia + 'T00:00:00');
        this.mudarVisao('semanal');
    },

    async buscar(termo) {
        const box = document.getElementById('sitaBuscaResultados');
        if (!termo || termo.length < 2) { box.classList.remove('ativo'); return; }
        try {
            const json = await SitaAPI.buscaProgramacao(termo);
            const arr = json.data || [];
            if (arr.length === 0) { box.classList.remove('ativo'); return; }
            box.innerHTML = arr.map(d => `
                <div class="busca-item" onclick="abrirDocumentoSita(${d.numero})">
                    <strong>${d.obra}</strong> · #${String(d.numero).padStart(4,'0')} · ${d.data_programacao} · ${d.tag === 'CANCELADA' ? '🚫 CANCELADA' : d.status === 'ARQUIVADO' ? '✅ ARQUIVADO' : 'etapa ' + d.etapa_atual}
                </div>
            `).join('');
            box.classList.add('ativo');
        } catch (e) { console.error(e); }
    },

    abrirNovaObra() {
        document.getElementById('novaObraNumero').value = '';
        document.getElementById('novaObraData').value = SitaHelpers.iso(new Date());
        document.getElementById('novaObraEncarregado').innerHTML = SitaHelpers.gerarOptionsEncarregados();
        document.getElementById('novaObraMatricula').value = '';
        document.getElementById('novaObraEquipe').value = '';
        document.getElementById('novaObraObs').value = '';
        document.getElementById('modalNovaObra').classList.add('ativo');
    },

    fecharNovaObra() { document.getElementById('modalNovaObra').classList.remove('ativo'); },

    aoMudarEncarregado() {
        const sel = document.getElementById('novaObraEncarregado');
        const dados = SitaHelpers.getDadosEncarregado(sel.value);
        document.getElementById('novaObraMatricula').value = dados?.matricula || '';
        document.getElementById('novaObraEquipe').value = dados?.equipe || '';
    },

    aoMudarData() {
        const data = document.getElementById('novaObraData').value;
        const dias = data ? SitaHelpers._dias(SitaHelpers._hoje(), data) : 99;
        const aviso = document.getElementById('novaObraAviso');
        aviso.style.display = dias <= 5 ? 'block' : 'none';
        aviso.textContent = dias <= 5 ? '🚨 Com 5 dias ou menos, a obra entra como FORA DE PROGRAMAÇÃO (nível 1 a 5).' : '';
    },

    async salvarNovaObra() {
        const obra = document.getElementById('novaObraNumero').value.trim();
        const data = document.getElementById('novaObraData').value;
        const encarregadoSel = document.getElementById('novaObraEncarregado').value;
        if (!obra || !data) return SitaHelpers.toast('Preencha obra e data', 'erro');

        const dados = SitaHelpers.getDadosEncarregado(encarregadoSel);
        const isUrgente = SitaHelpers.foraDeFluxo(data);

        try {
            await SitaAPI.criar({
                obra,
                data_programacao: data,
                encarregado: dados?.nome || encarregadoSel || '',
                matricula_encarregado: dados?.matricula || '',
                equipe_encarregado: dados?.equipe || '',
                obs_inicial: document.getElementById('novaObraObs').value.trim(),
                is_urgente: isUrgente ? 1 : 0
            });
            SitaHelpers.toast('Obra criada!', 'sucesso');
            this.fecharNovaObra();
            this.render();
        } catch (e) { SitaHelpers.toast(e.message, 'erro'); }
    },

    abrirImportarLote() {
        document.getElementById('loteTexto').value = '';
        document.getElementById('loteResultado').innerHTML = '';
        document.getElementById('modalImportarLote').classList.add('ativo');
    },

    fecharImportarLote() { document.getElementById('modalImportarLote').classList.remove('ativo'); },

    async processarImportarLote() {
        const texto = document.getElementById('loteTexto').value.trim();
        if (!texto) return SitaHelpers.toast('Cole os dados primeiro', 'erro');

        const linhas = texto.split('\n').filter(l => l.trim() !== '');
        const parsed = [];

        for (const linha of linhas) {
            const partes = linha.split('\t');
            if (partes.length < 2) continue;
            const obra = partes[0]?.trim();
            const dataBr = partes[1]?.trim();
            const obs = partes[2]?.trim() || '';
            if (!obra || !dataBr) continue;

            const dp = dataBr.split('/');
            if (dp.length !== 3) continue;
            const iso = `${dp[2]}-${dp[1].padStart(2,'0')}-${dp[0].padStart(2,'0')}`;
            parsed.push({ obra, data_programacao: iso, obs });
        }

        if (parsed.length === 0) return SitaHelpers.toast('Nenhuma linha válida', 'erro');

        try {
            const resp = await SitaAPI.importarLote(parsed);
            const res = document.getElementById('loteResultado');
            res.innerHTML = `
                <div class="lote-resumo">
                    <div><strong>✅ Criados:</strong> ${resp.criados}</div>
                    ${resp.erros && resp.erros.length > 0 ? `<div class="lote-erros"><strong>⚠️ Erros:</strong><ul>${resp.erros.map(e => `<li>${e.linha.obra || '?'}: ${e.motivo}</li>`).join('')}</ul></div>` : ''}
                </div>
            `;
            this.render();
        } catch (e) { SitaHelpers.toast(e.message, 'erro'); }
    }
};

// Menu da obra com lista pronta: ver detalhes ou despachar direto para um separador.
window.SitaRapido = {
    fechar() { document.getElementById('sitaRapido')?.remove(); },
    async abrir(ev, numero) {
        this.fechar();
        const m = document.createElement('div');
        m.id = 'sitaRapido';
        m.className = 'sita-rapido';
        m.style.left = `${Math.min(ev.pageX, window.scrollX + window.innerWidth - 260)}px`;
        m.style.top = `${ev.pageY}px`;
        m.innerHTML = `<button type="button">📄 Ver detalhes</button><div class="sita-rapido-titulo">Despacho rápido</div><div>⏳ Carregando...</div>`;
        m.querySelector('button').onclick = () => { this.fechar(); abrirDocumentoSita(numero); };
        document.body.appendChild(m);
        setTimeout(() => document.addEventListener('click', function fora(e) {
            if (!m.contains(e.target)) { m.remove(); document.removeEventListener('click', fora); }
        }));
        const lista = m.lastElementChild;
        try {
            const seps = (await SitaAPI.separadores()).data || [];
            lista.innerHTML = seps.length ? '' : 'Nenhum separador no DCMD.';
            seps.forEach(s => {
                const b = document.createElement('button');
                b.type = 'button';
                b.textContent = `👷 ${s.nome} (${s.carga} em separação)`;
                b.onclick = async () => {
                    b.disabled = true;
                    try {
                        await SitaAPI.despachar(numero, s.matricula);
                        this.fechar();
                        SitaHelpers.toast(`Obra despachada para ${s.nome}`, 'sucesso');
                        SitaIndex.render();
                    } catch (e) { b.disabled = false; alert(e.message); }
                };
                lista.appendChild(b);
            });
        } catch (e) { lista.textContent = e.message; }
    }
};

// ============================================================
// 8. MÓDULO: ESTEIRA
// ============================================================
window.SitaEsteira = {
    init() {
        document.getElementById('diaInput').value = SitaHelpers.iso(new Date());
        this.render();
    },
    mudarDia(n) {
        const d = new Date(document.getElementById('diaInput').value + 'T00:00:00');
        d.setDate(d.getDate() + n);
        document.getElementById('diaInput').value = SitaHelpers.iso(d);
        this.render();
    },
    ocultarArq() { return document.getElementById('esteiraOcultarArq')?.checked || false; },
    async render() {
        const data = document.getElementById('diaInput').value;
        const json = await SitaAPI.esteira(data);
        const por = json.por_etapa || {};
        const filtro = this.ocultarArq();

        const todos = Object.values(por).flat().filter(d => !filtro || d.status !== 'ARQUIVADO');
        document.getElementById('esteiraTotal').textContent = `${todos.length} documentos`;

        const E = SITA_CONFIG.ETAPAS;
        const colunas = [E[1], E[2], E[3], { nome: 'Separado', cor: SITA_CONFIG.CORES.separado }, E[4], E[5], E[6]];
        document.getElementById('esteira').innerHTML = colunas.map(c => {
            const docs = todos.filter(d => SitaHelpers.visual(d).nome === c.nome);
            return `
                <div class="esteira-col">
                    <div class="esteira-col-header" style="background:${c.cor}">
                        <span>${c.nome}</span>
                        <span>${docs.length}</span>
                    </div>
                    <div class="esteira-col-body">
                        ${docs.length === 0 ? '<div class="esteira-empty">—</div>' : docs.map(this.cardHTML).join('')}
                    </div>
                </div>
            `;
        }).join('');
    },
    cardHTML(doc) {
        const arquivado = doc.status === 'ARQUIVADO';
        const cor = SitaHelpers.visual(doc).cor;
        const subs = (doc.subetapas || []).filter(s => (SITA_CONFIG.SUBETAPAS[s.etapa] || []).some(x => x.codigo === s.codigo));
        const subsHTML = subs.length > 0 ? `
            <div class="esteira-card-subs">
                ${subs.map(s => {
                    const def = (SITA_CONFIG.SUBETAPAS[s.etapa] || []).find(x => x.codigo === s.codigo);
                    const label = def ? def.label : s.codigo;
                    const icon = s.concluida ? '✓' : (s.ignorada ? '⏭' : '○');
                    const cls = s.concluida ? 'ok' : (s.ignorada ? 'ign' : 'pend');
                    return `<div class="esteira-card-sub-item ${cls}">${icon} ${label}</div>`;
                }).join('')}
            </div>
        ` : '';
        return `
            <div class="esteira-card ${arquivado ? 'esteira-card-arq' : ''}" style="border-left-color:${cor}" onclick="abrirDocumentoSita(${doc.numero})">
                <div class="esteira-card-num">${doc.obra}${SitaHelpers.marcas(doc)}</div>
                <div class="esteira-card-sub">#${String(doc.numero).padStart(4,'0')} · ${doc.data_programacao}</div>
                ${SitaHelpers.aguardando(doc) ? '<div class="aviso-validar">🔔 Aguardando validação</div>' : ''}
                ${subsHTML}
            </div>
        `;
    }
};

// ============================================================
// 9. MÓDULO: DESPACHO
// ============================================================
window.SitaDespacho = {
    obraArrastada: null,
    dataRef: new Date(),

    init() { this.render(); },
    navegar(dir) { this.dataRef.setDate(this.dataRef.getDate() + dir * 7); this.render(); },
    irHoje() { this.dataRef = new Date(); this.render(); },

    async render() {
        const ini = SitaHelpers.inicioSemana(this.dataRef);
        const fim = new Date(ini); fim.setDate(fim.getDate() + 6);
        document.getElementById('despachoPeriodo').textContent = `${SitaHelpers.br(ini)} — ${SitaHelpers.br(fim)}`;
        const lista = document.getElementById('despachoLista');
        const seps = document.getElementById('despachoListaSeparadores');

        let docs = [], erro = '';
        try { docs = (await SitaAPI.listarDespacho(SitaHelpers.iso(ini), SitaHelpers.iso(fim))).data || []; }
        catch (e) { erro = e.message; }
        try {
            const separadores = (await SitaAPI.separadores()).data || [];
            seps.innerHTML = separadores.length ? separadores.map(s => `
                <div class="sep-item" data-matricula="${SitaHelpers.esc(s.matricula)}">
                    <div>
                        <span class="nome">👷 ${SitaHelpers.esc(s.nome)}</span>
                        <span class="mat">Mat: ${SitaHelpers.esc(s.matricula)} · ${s.carga} em separação</span>
                    </div>
                </div>
            `).join('') : '<div class="empty-state">Nenhum separador ou almoxarife no DCMD.</div>';
        } catch (e) { seps.innerHTML = `<div class="empty-state">❌ ${SitaHelpers.esc(e.message)}</div>`; }

        document.getElementById('despachoTotal').textContent = `${docs.length} aguardando despacho`;
        let dia = '';
        lista.innerHTML = erro ? `<div class="empty-state">❌ ${SitaHelpers.esc(erro)}</div>`
            : docs.length === 0 ? '<div class="empty-state">📭 Nenhuma obra aguardando despacho nesta semana.</div>'
            : docs.map(d => {
                const titulo = d.data_programacao !== dia ? `<div class="despacho-dia">${SitaHelpers.dataBR(dia = d.data_programacao)}</div>` : '';
                return `${titulo}
                <div class="despacho-card ${d.total_itens ? '' : 'sem-lista'}" draggable="${d.total_itens ? 'true' : 'false'}" data-numero="${d.numero}">
                    <div>
                        <div class="num">#${String(d.numero).padStart(4,'0')}</div>
                        <div class="obra">Obra ${SitaHelpers.esc(d.obra)}${SitaHelpers.marcas(d)}</div>
                    </div>
                    <span class="obra">${d.total_itens ? `${d.total_itens} itens` : '⚠ sem lista'}</span>
                    <button type="button" class="btn-limpar-filtros" onclick="abrirDocumentoSita(${d.numero})">Abrir</button>
                </div>`;
            }).join('');

        lista.querySelectorAll('.despacho-card').forEach(card => {
            card.addEventListener('dragstart', e => {
                this.obraArrastada = parseInt(e.currentTarget.dataset.numero);
                e.currentTarget.classList.add('dragging');
            });
            card.addEventListener('dragend', e => e.currentTarget.classList.remove('dragging'));
        });
        seps.querySelectorAll('.sep-item').forEach(el => {
            el.addEventListener('dragover', e => { e.preventDefault(); el.classList.add('drag-over'); });
            el.addEventListener('dragleave', () => el.classList.remove('drag-over'));
            el.addEventListener('drop', async e => {
                e.preventDefault();
                el.classList.remove('drag-over');
                if (!this.obraArrastada) return;
                try {
                    await SitaAPI.despachar(this.obraArrastada, el.dataset.matricula);
                    this.obraArrastada = null;
                    this.render();
                } catch (err) { alert(err.message); }
            });
        });
    }
};

// ============================================================
// 10. MÓDULO: SEPARAÇÃO
// ============================================================
// Solicitação adicional: usada na separação (Técnica) e na conferência (Conferente).
window.SitaSolicitacao = {
    pode(perfil) { return [perfil, 'GESTAO'].includes(SitaAuth.perfil()); },
    podeSolicitar() { return ['TECNICA', 'BACKOFFICE', 'GESTAO'].includes(SitaAuth.perfil()); },

    // Pendentes pedem decisão; recusadas ficam visíveis com o motivo (as aprovadas já estão na lista).
    html(doc) {
        const esc = SitaHelpers.esc, backoffice = SitaHelpers.podeDespachar();
        return (doc.solicitacoes || []).filter(s => s.status !== 'APROVADA').map(s => {
            const pendente = s.status === 'PENDENTE';
            return `<div class="sp-aviso alerta">
                <div>${pendente ? '⏳ Solicitação adicional aguardando aprovação' : '✖ Solicitação adicional recusada'}</div>
                <ul>${JSON.parse(s.itens_json).map(i => `<li>${esc(i.quantidade)} ${esc(i.unidade)} · ${esc(i.codigo)} · ${esc(i.descricao)}</li>`).join('')}</ul>
                <div>Motivo: ${esc(s.motivo)} — ${esc(s.criado_por)}</div>
                ${pendente ? '' : `<div>Recusa: ${esc(s.motivo_recusa)}</div>`}
                ${pendente && backoffice ? `<div class="sp-botoes">
                    <button type="button" class="sp-btn perigo" data-acao="recusar" data-sol="${s.id}">Recusar</button>
                    <button type="button" class="sp-btn principal" data-acao="aprovar" data-sol="${s.id}">✅ Aprovar</button>
                </div>` : ''}
            </div>`;
        }).join('');
    },

    pedir(numero, depois) {
        const m = document.createElement('div');
        const linha = '<div class="sp-qtd sol-linha"><label>Código<input inputmode="numeric" class="sol-cod"></label>' + SitaMateriais.campoDescricao() + '<label>Quantidade<input type="number" inputmode="decimal" step="any" min="0" class="sol-qtd"></label></div>';
        m.className = 'assin-overlay';
        m.innerHTML = `<div class="assin-caixa" role="dialog" aria-modal="true" aria-label="Solicitação adicional">
            <h3>➕ Solicitação adicional</h3>
            <div class="sol-linhas">${linha}</div>
            <button type="button" class="sp-btn sol-mais">➕ Outro item</button>
            <label>Motivo<input class="sol-motivo" maxlength="200"></label>
            <div class="assin-erro" role="alert"></div>
            <div class="assin-botoes"><button type="button" class="sp-btn sol-cancelar">Cancelar</button><button type="button" class="sp-btn principal sol-enviar">Enviar para aprovação</button></div>
        </div>`;
        document.body.appendChild(m);
        m.querySelectorAll('.sol-linha').forEach(l => SitaMateriais.ligar(l, l.querySelector('.sol-cod')));
        m.querySelector('.mat-desc').focus();
        m.querySelector('.sol-mais').onclick = () => { m.querySelector('.sol-linhas').insertAdjacentHTML('beforeend', linha); const l = m.querySelector('.sol-linhas').lastElementChild; SitaMateriais.ligar(l, l.querySelector('.sol-cod')); l.querySelector('.mat-desc').focus(); };
        m.querySelector('.sol-cancelar').onclick = () => m.remove();
        const enviar = m.querySelector('.sol-enviar');
        enviar.onclick = async () => {
            const itens = [...m.querySelectorAll('.sol-linha')]
                .map(l => ({ codigo: l.querySelector('.sol-cod').value.trim(), quantidade: parseFloat(l.querySelector('.sol-qtd').value) }))
                .filter(i => i.codigo || i.quantidade);
            enviar.disabled = true;
            try {
                await SitaAPI.criarSolicitacao(numero, { itens, motivo: m.querySelector('.sol-motivo').value });
                m.remove();
                SitaHelpers.toast('Solicitação enviada ao backoffice.', 'sucesso');
                await depois();
            } catch (e) { m.querySelector('.assin-erro').textContent = e.message; enviar.disabled = false; }
        };
    },

    // botões da solicitação e da comparação nos detalhes da obra
    ligar(container, numero, depois) {
        container.querySelectorAll('[data-acao="solicitar"]').forEach(b => { b.onclick = () => this.pedir(numero, depois); });
        container.querySelectorAll('[data-acao="comparar"]').forEach(b => { b.onclick = () => this.comparar(numero, b, depois); });
        container.querySelectorAll('[data-sol]').forEach(b => { b.onclick = () => this.decidir(b.dataset.sol, b.dataset.acao, depois); });
    },

    async comparar(numero, botao, depois) {
        botao.disabled = true;
        botao.textContent = '⏳ Comparando...';
        try {
            const { resumo: r, pendentes = [] } = await SitaAPI._fetch(`/api/documentos/${numero}/comparar-orcamento`, { method: 'POST' });
            await depois();
            SitaHelpers.toast(`📊 Comparado: ${r.ok} OK, ${r.excede} excedem, ${r.fora} fora do previsto`, 'sucesso');
            const situacao = { OK: 'DENTRO do previsto', EXCEDE: 'ACIMA do previsto', FORA: 'NÃO estava previsto' };
            if (pendentes.length) alert('Aguardando aprovação:\n\n' + pendentes.map(p =>
                `${p.codigo} ${p.descricao}\nprevisto ${p.previsto} · já na lista ${p.naLista} · pedido ${p.pedido} → ${situacao[p.status]}`).join('\n\n'));
        } catch (e) { alert(e.message); botao.disabled = false; botao.textContent = '📊 Comparar com Orçamento'; }
    },

    async decidir(id, decisao, depois) {
        let motivo;
        if (decisao === 'recusar') { motivo = prompt('Motivo da recusa:'); if (!motivo) return; }
        else if (!confirm('Aprovar? Os itens entram na lista e a obra volta para separação.')) return;
        try { await SitaAPI.decidirSolicitacao(id, decisao, motivo); }
        catch (e) { alert(e.message); }
        await depois();
    }
};

// Item lançado errado: depois do despacho só sai com aprovação da gestão.
window.SitaExclusao = {
    montar(container, doc) {
        const esc = SitaHelpers.esc, gestao = SitaAuth.perfil() === 'GESTAO';
        const fixa = doc.status !== 'ARQUIVADO' && ((doc.etapa_atual === 3 && doc.tag === 'SEPARADO') || doc.etapa_atual === 5);
        const podePedir = fixa && ['TECNICA', 'BACKOFFICE', 'ALMOXARIFE', 'GESTAO'].includes(SitaAuth.perfil());
        const pedidos = (doc.exclusoes || []).filter(x => x.status !== 'APROVADA').map(x => {
            const it = JSON.parse(x.item_json), pendente = x.status === 'PENDENTE';
            return `<div class="sp-aviso alerta">${pendente ? '⏳ Exclusão aguardando a gestão' : '✖ Exclusão recusada'}: ${esc(it.codigo)} · ${esc(it.descricao)}<br>
                Motivo: ${esc(x.motivo)} — ${esc(x.criado_por)}${pendente ? '' : `<br>Recusa: ${esc(x.motivo_recusa)}`}
                ${pendente && gestao ? `<div class="sp-botoes"><button type="button" class="sp-btn" data-excl="recusar" data-id="${x.id}">Recusar</button>
                ${fixa ? `<button type="button" class="sp-btn perigo" data-excl="aprovar" data-id="${x.id}">🗑 Aprovar exclusão</button>` : '<span class="sp-dica">Só aprova com a obra separada ou expedida.</span>'}</div>` : ''}</div>`;
        }).join('');
        container.insertAdjacentHTML('beforeend', pedidos + (podePedir ? '<button type="button" class="btn-limpar-filtros" data-excl="pedir">🗑 Solicitar exclusão de item</button>' : ''));
        container.querySelectorAll('[data-excl]').forEach(b => {
            b.onclick = () => b.dataset.excl === 'pedir' ? this.pedir(doc) : this.decidir(b.dataset.id, b.dataset.excl);
        });
    },

    pedir(doc) {
        const esc = SitaHelpers.esc, m = document.createElement('div');
        m.className = 'assin-overlay';
        m.innerHTML = `<div class="assin-caixa" role="dialog" aria-modal="true" aria-label="Solicitar exclusão">
            <h3>🗑 Solicitar exclusão de item</h3>
            <label>Item<select style="width:100%">${(doc.itens || []).map(i => `<option value="${i.id}">${esc(i.codigo)} · ${esc(i.descricao)}</option>`).join('')}</select></label>
            <label>Por que foi incluído errado?<input maxlength="200"></label>
            <div class="assin-erro" role="alert"></div>
            <div class="assin-botoes"><button type="button" class="sp-btn">Cancelar</button><button type="button" class="sp-btn principal">Enviar para a gestão</button></div>
        </div>`;
        document.body.appendChild(m);
        const [cancelar, enviar] = m.querySelectorAll('button');
        cancelar.onclick = () => m.remove();
        enviar.onclick = async () => {
            enviar.disabled = true;
            try {
                await SitaAPI.solicitarExclusao(doc.numero, { item_id: Number(m.querySelector('select').value), motivo: m.querySelector('input').value });
                m.remove();
                await SitaDocumento.render();
            } catch (e) { m.querySelector('.assin-erro').textContent = e.message; enviar.disabled = false; }
        };
    },

    async decidir(id, decisao) {
        let motivo;
        if (decisao === 'recusar') { motivo = prompt('Motivo da recusa:'); if (!motivo) return; }
        else if (!confirm('Excluir este item da obra? O registro fica guardado.')) return;
        try { await SitaAPI.decidirExclusao(id, decisao, motivo); }
        catch (e) { alert(e.message); }
        await SitaDocumento.render();
    }
};

window.SitaSeparacao = {
    docAtual: null,
    docs: [],
    async init() { this.carregarLista(); },

    aSeparar(d) { return (d.itens || []).filter(i => (i.qtd_programada || 0) + (i.qtd_aditivo_saida || 0) > 0); },

    // Layout do formulário MGM em xlsx, só a lista (assinaturas são no sistema). O cabeçalho repete em todas as páginas.
    imprimir(alvo) {
        const d = typeof alvo === 'object' ? alvo : this.docs.find(x => x.numero === alvo);
        if (!d) return;
        const esc = SitaHelpers.esc, itens = d.itens.filter(i => this.aSeparar({ itens: [i] }).length || Number(i.qtd_aditivo_campo) > 0);
        const devolucao = d.etapa_atual >= 6;
        const w = window.open('', '_blank');
        if (!w) { alert('Libere os pop-ups para gerar o PDF.'); return; }
        const data = v => (v ? SitaHelpers.dataBR(v) : '');
        // versionamento: cada impressão leva data e hora; obra fora de programação leva a tag no topo
        const impressoEm = SitaHelpers.dataHora(new Date()), nivelFora = SitaHelpers.nivelForaProg(d);
        const logo = new URL('../assets/img/logo-control.png', location.href).href;
        const colunas = devolucao
            ? [['ITEM', 4], ['CÓDIGO', 8], ['DESCRIÇÃO', 30], ['UNIDADE DE MEDIDA', 7], ['ADITIVO (SAÍDA)', 8], ['QTD. RMA', 8], ['QTD. SEPARADA', 9], ['ADIT. CAMPO', 7], ['DEVOLVIDA', 7], ['APLICADA', 6], ['NÃO DEVOLV.', 6]]
            : [['ITEM', 5], ['CÓDIGO', 9], ['DESCRIÇÃO', 44], ['UNIDADE DE MEDIDA', 10], ['ADITIVO (SAÍDA)', 10], ['QTD. RMA', 10], ['QTD. SEPARADA', 12]];
        const extra = colunas.length - 7;
        // linhas em branco no fim para anotar à mão
        const linhas = Array.from({ length: Math.max(itens.length + 3, 36) }, (_, n) => {
            const i = itens[n] || {};
            // item fora do orçamento é aditivo: a quantidade sai em ADITIVO (SAÍDA), não em RMA
            const fora = i.status_item === 'FORA';
            const aditivo = (Number(i.qtd_aditivo_saida) || 0) + (fora ? Number(i.qtd_programada) || 0 : 0);
            const rma = fora ? 0 : i.qtd_programada;
            const tombs = (d.tombamentos || []).filter(t => t.item_id === i.id).map(t => `<div class="tb">${t.tipo === 'BOBINA' ? 'BOBINA' : 'TOMB.'} ${esc(t.tombamento)}${
                t.numero_serie ? ` · SÉRIE ${esc(t.numero_serie)}` : ''}${t.tipo === 'BOBINA' ? ` (${t.quantidade} ${esc(i.unidade)})` : ''}</div>`).join('');
            return `<tr><td>${n + 1}</td><td>${esc(i.codigo)}</td><td class="e">${esc(i.descricao)}${tombs}</td><td>${esc(i.unidade)}</td>
                <td>${aditivo || ''}</td><td>${rma || ''}</td><td>${i.qtd_separada || ''}</td>${devolucao && i.id ? `<td>${i.qtd_aditivo_campo || ''}</td><td>${i.qtd_devolvida || ''}</td><td>${i.qtd_aplicada || ''}</td><td>${Etapa6.naoDevolvido(i) || ''}</td>` : devolucao ? '<td></td><td></td><td></td><td></td>' : ''}</tr>`;
        }).join('');
        w.document.write(`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>MGM - Obra ${esc(d.obra)} (${data(d.data_programacao).replace(/\//g, '.')})</title><style>
            @page { size: A4; margin: 4mm; }
            * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            body { font: 8pt Arial, sans-serif; color: #000; margin: 0; }
            table { width: 100%; border-collapse: collapse; table-layout: fixed; }
            th, td { border: 1px solid #000; padding: 1px 3px; text-align: center; vertical-align: middle; overflow-wrap: anywhere; }
            td.e { text-align: left; font-size: 7pt; }
            .tb { font-weight: bold; }
            tbody td { height: 4.8mm; }
            tr { break-inside: avoid; }
            .cab td { height: 5.4mm; text-align: left; border: 1px solid #000; }
            .cab td.c { text-align: center; }
            .cab b { font-size: 7pt; white-space: nowrap; }
            .cab .titulo { font-size: 13pt; font-weight: bold; text-align: center; height: 7mm; position: relative; }
            .cab img { position: absolute; left: 4px; top: 2px; height: 6mm; }
            .cab .fora { background: #c62828; color: #fff; font-weight: bold; font-size: 11pt; text-align: center; height: 6mm; }
            .cab .impresso { font-size: 7pt; text-align: right; height: 4mm; }
            .cab .obra { font-size: 14pt; font-weight: bold; text-align: center; }
            .assinaturas { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4mm; margin-top: 4mm; text-align: center; font-size: 7pt; break-inside: avoid; }
            .ass { display: block; width: 100%; height: 14mm; object-fit: contain; border-bottom: 1px solid #000; margin-bottom: 1mm; }
            table.aditivos { margin-top: 4mm; break-inside: avoid; }
            table.aditivos td { font-size: 7pt; height: auto; padding: 2px 3px; }
            .col th { background: #0070c0; color: #fff; font-size: 6pt; height: 6mm; padding: 0; overflow-wrap: normal; }
        </style></head><body>
            <table>
                <colgroup>${colunas.map(([, l]) => `<col style="width:${l}%">`).join('')}</colgroup>
                <thead class="cab">
                    ${nivelFora ? `<tr><td colspan="${7 + extra}" class="fora">⚠ FORA DE PROGRAMAÇÃO · NÍVEL ${nivelFora}</td></tr>` : ''}
                    <tr><td colspan="${7 + extra}" class="impresso">Impresso em ${impressoEm}</td></tr>
                    <tr><td colspan="4" class="titulo"><img src="${logo}" alt="Control">MOVIMENTAÇÃO GERAL DE MATERIAIS (MGM)</td>
                        <td colspan="2"><b>PROGRAMAÇÃO:</b></td><td class="c" colspan="${1 + extra}"><b>${data(d.data_programacao)}</b></td></tr>
                    <tr><td colspan="2"><b>SEPARADOR:</b></td><td>${esc(d.separador_nome)}</td><td colspan="2" class="c"><b>Nº OBRA</b></td>
                        <td colspan="${2 + extra}"><b>CHECAGEM</b></td></tr>
                    <tr><td colspan="2"><b>MATRÍCULA:</b></td><td>${esc(d.separador)}</td><td colspan="2" rowspan="2" class="obra">${esc(d.obra)}</td>
                        <td colspan="${2 + extra}" rowspan="2"></td></tr>
                    <tr><td colspan="2"><b>DATA SEP.:</b></td><td>${d.data_separacao ? SitaHelpers.dataHora(d.data_separacao) : ''}</td></tr>
                    <tr><td colspan="2"><b>ENCARREGADO:</b></td><td>${esc(d.encarregado)}${d.equipe_encarregado ? ` (${esc(d.equipe_encarregado)})` : ''}</td>
                        <td colspan="2"><b>MATRÍCULA:</b></td><td colspan="${2 + extra}">${esc(d.matricula_encarregado)}</td></tr>
                    ${d.obs_inicial ? `<tr><td colspan="${7 + extra}"><b>OBS:</b> ${esc(d.obs_inicial)}</td></tr>` : ''}
                    <tr class="col">${colunas.map(([nome]) => `<th>${nome}</th>`).join('')}</tr>
                </thead>
                <tbody>${linhas}</tbody>
            </table>
            <div class="assinaturas">${[['SEPARACAO', 'SEPARADOR'], ['ALMOXARIFADO', 'ALMOXARIFE'], ['PITSTOP', 'CONFERENTE (PITSTOP)'], ...(devolucao ? [['DEVOLUCAO_ALMOXARIFE', 'DEVOLUÇÃO · ALMOXARIFE'], ['DEVOLUCAO_CONFERENTE', 'DEVOLUÇÃO · CONFERENTE'], ['APLICADO_ALMOXARIFE', 'APLICADO · ALMOXARIFE'], ['APLICADO_ENCARREGADO', 'APLICADO · ENCARREGADO']] : [])].map(([tipo, rotulo]) => {
                const a = SitaAssinatura.vigente(d, tipo);
                return `<div>${a ? `<img class="ass" src="${esc(a.imagem)}" alt="">` : '<span class="ass"></span>'}<b>${rotulo}</b><br>${a ? `${esc(a.nome)} · ${esc(a.matricula)}<br>${SitaHelpers.dataHora(a.registrado_em)}` : '&nbsp;'}</div>`;
            }).join('')}</div>
            ${(d.aditivos_campo || []).length ? `<table class="aditivos"><thead><tr class="col"><th colspan="5">ADITIVOS DE CAMPO</th></tr><tr class="col"><th>CÓDIGO</th><th>DESCRIÇÃO</th><th>QTD.</th><th>ENTREGUE POR</th><th>RECEBIDO POR</th></tr></thead><tbody>${SitaAssinatura.lotes(d).map(l => l.map((x, n) => `<tr>
                <td>${esc(x.codigo)}</td><td class="e">${esc(x.descricao)}</td><td>${x.quantidade} ${esc(x.unidade)}</td>${n ? '' : `
                <td rowspan="${l.length}"><img class="ass" src="${esc(x.entregue_assinatura)}" alt="">${esc(x.entregue_nome)}</td><td rowspan="${l.length}"><img class="ass" src="${esc(x.recebido_assinatura)}" alt="">${esc(x.recebido_nome)}</td>`}</tr>`).join('')).join('')}</tbody></table>` : ''}
        </body></html>`);
        w.document.close();
        w.focus();
        const faltando = [...(w.document.images || [])].filter(i => !i.complete);
        Promise.all(faltando.map(i => new Promise(ok => { i.onload = i.onerror = ok; }))).then(() => w.print());
    },

    async carregarLista() {
        const cont = document.getElementById('sepLista');
        cont.innerHTML = '<div class="empty-state">⏳ Carregando...</div>';
        try {
            const json = await SitaAPI.listarSeparacao();
            const docs = this.docs = json.data || [];
            if (docs.length === 0) {
                cont.innerHTML = '<div class="empty-state">📭 Nenhuma lista atribuída a você no momento.</div>';
                return;
            }
            // gestão vê o painel de todos: agrupado por separador
            const gestao = SitaHelpers.podeDespachar() || SitaAuth.perfil() === 'TECNICA'; // veem todos
            const quem = d => d.separador_nome || d.separador || '—';
            const subtitulo = document.querySelector('.page-header small');
            if (gestao && subtitulo) subtitulo.textContent = 'todos os separadores';
            if (gestao) docs.sort((a, b) => quem(a).localeCompare(quem(b)));
            const hint = document.getElementById('sepHint');
            const aValidar = SitaHelpers.podeDespachar() ? docs.filter(d => SitaHelpers.aguardando(d)) : [];
            const comPedido = SitaHelpers.podeDespachar() ? [...docs.filter(d => d.solicitacoes_pendentes), ...(json.pedidos_conferencia || [])] : [];
            hint.style.display = aValidar.length || comPedido.length ? 'block' : 'none';
            const semFoto = d => (d.tombamentos || []).filter(t => !t.foto_key).length;
            hint.textContent = [
                aValidar.length && `🔔 Aguardando sua validação: ${aValidar.map(d => `obra ${d.obra}${semFoto(d) ? ` (📷 ${semFoto(d)} sem foto)` : ''}`).join(', ')}`,
                comPedido.length && `➕ Solicitação adicional para aprovar: ${comPedido.map(d => `obra ${d.obra}`).join(', ')}`
            ].filter(Boolean).join(' · ');
            // fotos que ficaram pendentes: cada um vê as suas; o backoffice vê todas
            SitaAPI._fetch('/api/relatorios/fotos-pendentes').then(r => {
                const minhas = r.data.filter(p => SitaHelpers.podeDespachar() || String(p.separador).toUpperCase() === String(SitaAuth.matricula()).toUpperCase());
                if (!minhas.length) return;
                hint.style.display = 'block';
                minhas.forEach(p => {
                    const b = document.createElement('button');
                    b.type = 'button'; b.className = 'sp-btn';
                    b.textContent = `📷 Obra ${p.obra}: ${p.faltam} foto(s) pendente(s) há ${p.horas}h`;
                    b.onclick = () => abrirDocumentoSita(p.numero);
                    hint.append(' ', b);
                });
            }).catch(() => {});
            // pedido feito na conferência não tem cartão aqui: abre o documento
            (json.pedidos_conferencia || []).forEach(p => {
                const b = document.createElement('button');
                b.type = 'button';
                b.className = 'sp-btn';
                b.textContent = `Abrir obra ${p.obra} (conferência)`;
                b.onclick = () => abrirDocumentoSita(p.numero);
                hint.append(' ', b);
            });
            let grupo = null;
            cont.innerHTML = docs.map(d => {
                let titulo = '';
                if (gestao && quem(d) !== grupo) {
                    grupo = quem(d);
                    titulo = `<h2 class="sep-grupo">👷 ${SitaHelpers.esc(grupo)} · ${docs.filter(x => quem(x) === grupo).length} obra(s)</h2>`;
                }
                const itens = d.itens || [];
                const separados = itens.filter(i => (i.qtd_separada || 0) > 0).length;
                const pct = itens.length > 0 ? Math.round((separados / itens.length) * 100) : 0;
                const estado = d.tag === 'SEPARADO' ? 'separado' : SitaHelpers.aguardando(d) ? 'aguardando' : 'separando';
                const situacao = d.tag === 'SEPARADO' ? '✅ SEPARADO' : SitaHelpers.aguardando(d) ? '🔔 AGUARDANDO VALIDAÇÃO' : '⏳ EM SEPARAÇÃO';
                return titulo + `
                    <div class="sep-card sep-${estado}" onclick="SitaSeparacao.abrirDrawer(${d.numero})">
                        <div class="sep-card-top">
                            <div>
                                <div class="sep-card-num">#${String(d.numero).padStart(4,'0')}</div>
                                <div class="sep-card-obra">Obra ${SitaHelpers.esc(d.obra)}</div>
                            </div>
                            <span class="sep-card-tag">${situacao}</span>
                        </div>
                        <div class="sep-card-meta">
                            <span>📅 Saída: ${SitaHelpers.dataBR(d.data_programacao)}</span>
                            <span>📦 ${this.aSeparar(d).length} itens para separar</span>
                            ${(d.tombamentos || []).some(t => !t.foto_key) ? `<span class="aviso-validar">📷 ${d.tombamentos.filter(t => !t.foto_key).length} sem foto</span>` : ''}
                            <span>👷 ${SitaHelpers.esc(d.separador_nome || d.separador || '—')}</span>
                            ${d.solicitacoes_pendentes ? '<span class="aviso-validar">➕ solicitação pendente</span>' : ''}
                        </div>
                        <div class="sep-card-progress">
                            <div class="sep-card-progress-fill" style="width:${pct}%"></div>
                        </div>
                        <div style="font-size:.75rem;color:var(--texto-secundario)">${separados} / ${itens.length} separados (${pct}%)</div>
                        <button type="button" class="btn-filtrar" onclick="event.stopPropagation(); SitaSeparacao.imprimir(${d.numero})">🖨️ Imprimir / PDF</button>
                    </div>
                `;
            }).join('');
        } catch (e) {
            cont.innerHTML = `<div class="empty-state" style="color:var(--cor-erro)">❌ ${e.message}</div>`;
        }
    },

    // ===== Tela de preenchimento: tudo fica em rascunho na tela até "Salvar" =====
    rascunho: null,

    async abrirDrawer(numero) {
        let doc;
        try { doc = await SitaAPI.buscar(numero); }
        catch (e) { alert(e.message); return; }
        const marcadas = this.docAtual?.numero === numero ? this.rascunho.bobinas : new Set();
        this.docAtual = doc;

        const separada = doc.tag === 'SEPARADO', aguardando = SitaHelpers.aguardando(doc), backoffice = SitaHelpers.podeDespachar();
        this.editavel = !separada && (!aguardando || backoffice) && SitaAuth.perfil() !== 'TECNICA';
        (doc.tombamentos || []).forEach(t => marcadas.add(t.item_id));
        this.rascunho = {
            bobinas: marcadas, chave: 0, sujos: new Set(),
            itens: Object.fromEntries((doc.itens || []).map(i => [i.id, { sep: Number(i.qtd_separada) || 0, falta: Number(i.qtd_falta) || 0 }])),
            slots: (doc.tombamentos || []).map(t => ({ chave: `t${t.id}`, id: t.id, item_id: t.item_id, tombamento: t.tombamento,
                numero_serie: t.numero_serie, quantidade: t.tipo === 'BOBINA' ? t.quantidade || '' : '', temFoto: !!t.foto_key }))
        };
        this.desenhar();
    },

    desenhar() {
        const doc = this.docAtual, esc = SitaHelpers.esc, itens = this.aSeparar(doc);
        const separada = doc.tag === 'SEPARADO', aguardando = SitaHelpers.aguardando(doc), backoffice = SitaHelpers.podeDespachar();
        const drawer = document.getElementById('sepDrawer'), inner = document.getElementById('sepDrawerInner');
        drawer.style.display = 'block';

        const aviso = separada ? ['ok', '✅ Separação validada.']
            : aguardando ? ['alerta', backoffice ? '🔔 Devolvida pelo separador. Confira com a lista impressa, complete o que faltar e valide.' : '🔔 Lista devolvida. Aguardando o backoffice.']
            : null;

        inner.innerHTML = `
            <header class="sp-topo sep-${separada ? 'separado' : aguardando ? 'aguardando' : 'separando'}">
                <div>
                    <div class="sp-selo">${separada ? '✅ SEPARADO' : aguardando ? '🔔 AGUARDANDO VALIDAÇÃO' : '⏳ EM SEPARAÇÃO'}</div>
                    <div class="sp-titulo">Obra ${esc(doc.obra)}</div>
                    <div class="sp-sub">#${String(doc.numero).padStart(4,'0')} · saída ${SitaHelpers.dataBR(doc.data_programacao)} · ${esc(doc.separador_nome || doc.separador || '—')}</div>
                </div>
                <button type="button" class="sep-drawer-close" data-acao="fechar" aria-label="Fechar">✕</button>
            </header>
            <div class="sp-progresso"><div class="sp-barra"><div id="spBarra"></div></div><span id="spContagem"></span></div>
            <div class="sp-ferramentas">
                <label class="sp-filtro"><input type="checkbox" data-acao="so-pendentes"> Mostrar só pendentes</label>
                <button type="button" class="btn-limpar-filtros" data-acao="imprimir">🖨️ Imprimir</button>
                <button type="button" class="btn-limpar-filtros" data-acao="detalhes">📄 Detalhes</button>
                ${this.editavel ? '<button type="button" class="btn-limpar-filtros" data-acao="tudo">✓ Separei tudo</button>' : ''}
                ${SitaSolicitacao.podeSolicitar() ? '<button type="button" class="btn-limpar-filtros" data-acao="solicitar">➕ Solicitação adicional</button>' : ''}
            </div>
            ${aviso ? `<div class="sp-aviso ${aviso[0]}">${aviso[1]}</div>` : ''}
            <input type="search" class="sp-busca" data-busca placeholder="🔍 Buscar material (código ou descrição)" autocomplete="off">
            ${SitaSolicitacao.html(doc)}
            ${SitaAssinatura.html(doc, 'SEPARACAO')}
            <div class="sp-itens">${itens.map((it, n) => this.cartao(it, n)).join('')}</div>
            <footer class="sp-rodape">
                <span id="spEstado" role="status"></span>
                <div class="sp-botoes">
                    ${this.editavel ? `<button type="button" class="sp-btn" data-acao="salvar">💾 Salvar</button>` : ''}
                    ${this.editavel && !aguardando && !backoffice ? `<button type="button" class="sp-btn principal" data-acao="devolver">↩️ Devolver como separada</button>` : ''}
                    ${(aguardando || separada) && backoffice ? `<button type="button" class="sp-btn" data-acao="reabrir">✏️ Devolver ao separador</button>` : ''}
                    ${!separada && backoffice ? `<button type="button" class="sp-btn principal" data-acao="validar">✅ Validar separação</button>` : ''}
                </div>
            </footer>`;

        itens.forEach(it => this.atualizarCartao(it.id, true));
        this.atualizarResumo();
        inner.oninput = e => this.aoDigitar(e);
        inner.onchange = e => this.aoMudar(e);
        inner.onclick = e => this.aoClicar(e);
    },

    async decidir(id, decisao) {
        if (this.sujo() && !(await this.salvar())) return;
        await SitaSolicitacao.decidir(id, decisao, () => this.abrirDrawer(this.docAtual.numero));
    },

    cartao(it, n) {
        const esc = SitaHelpers.esc, r = this.rascunho.itens[it.id], trava = this.editavel ? '' : 'disabled';
        const pedido = (Number(it.qtd_programada) || 0) + (Number(it.qtd_aditivo_saida) || 0);
        const campo = (nome, rotulo, valor) => `<label>${rotulo}<input type="number" inputmode="decimal" step="any" min="0" placeholder="0" data-campo="${nome}" value="${valor || ''}" ${trava}></label>`;
        return `<article class="sp-item" data-item="${it.id}">
            <div class="sp-item-topo">
                <div><div class="sp-desc">${esc(it.descricao)}</div><div class="sp-cod">${n + 1} · código ${esc(it.codigo)}${Number(it.qtd_aditivo_saida) ? ` · inclui ${it.qtd_aditivo_saida} de aditivo` : ''}</div></div>
                <div class="sp-pedido"><strong>${pedido}</strong><span>${esc(it.unidade)}</span></div>
            </div>
            <div class="sp-qtd">
                ${campo('sep', 'Separado', r.sep)}
                ${campo('falta', 'Faltou', r.falta)}
                ${this.editavel ? '<button type="button" class="sp-btn faltou" data-acao="faltou" hidden></button>' : ''}
                <span class="sp-chip"></span>
            </div>
            ${it.tipo_tombamento === 'BOBINA' ? `<label class="sp-filtro"><input type="checkbox" data-acao="bobina" ${this.rascunho.bobinas.has(it.id) ? 'checked' : ''} ${trava}> Saiu bobina inteira (tem tombamento)</label>` : ''}
            ${it.tipo_tombamento ? `<div class="sp-slots"></div>` : ''}
        </article>`;
    },

    // Um campo de tombamento por unidade separada; na bobina, quantas forem informadas.
    ajustarSlots(it) {
        const d = this.rascunho, tipo = it.tipo_tombamento;
        const vazio = s => !s.id && !s.foto && !s.tombamento && !s.numero_serie && !s.quantidade;
        const meus = () => d.slots.filter(s => s.item_id === it.id && !s.removido);
        const alvo = !this.editavel ? 0 : tipo === 'BOBINA' ? (d.bobinas.has(it.id) ? 1 : 0) : Math.min(Math.floor(d.itens[it.id].sep), 200);
        while (meus().length < alvo) d.slots.push({ chave: `n${++d.chave}`, item_id: it.id, tombamento: '', numero_serie: '', quantidade: '' });
        // quantidade diminuiu: some só o que ainda está em branco
        if (tipo !== 'BOBINA') for (const s of meus().reverse()) if (meus().length > alvo && vazio(s)) d.slots.splice(d.slots.indexOf(s), 1);
        return tipo === 'BOBINA' && !d.bobinas.has(it.id) ? [] : meus();
    },

    slotsHTML(it) {
        const esc = SitaHelpers.esc, bobina = it.tipo_tombamento === 'BOBINA', trava = this.editavel ? '' : 'disabled';
        const meus = this.ajustarSlots(it);
        const campo = (s, nome, rotulo, tipo = 'text') => `<label>${rotulo}<input type="${tipo}" ${tipo === 'number' ? 'step="any" min="0"' : 'maxlength="40" autocapitalize="characters"'} data-slot="${s.chave}" data-nome="${nome}" value="${esc(s[nome])}" ${trava}></label>`;
        return meus.map((s, n) => `<div class="sp-slot">
            <div class="sp-slot-titulo">🏷️ ${SitaTombamentos.ROTULO[it.tipo_tombamento]} ${n + 1}</div>
            ${campo(s, 'tombamento', 'Tombamento')}
            ${bobina ? campo(s, 'quantidade', `Quantidade (${esc(it.unidade)})`, 'number') : campo(s, 'numero_serie', 'Nº de série')}
            <div class="sp-foto">
                ${s.url ? `<img src="${s.url}" alt="Foto a enviar">` : ''}
                <span class="sp-foto-estado ${s.foto || s.temFoto ? 'ok' : ''}">${s.foto ? '📷 foto pronta para salvar' : s.temFoto ? '📷 foto salva' : '📷 sem foto'}</span>
                ${s.temFoto && !s.foto ? `<button type="button" class="sp-btn" data-ver="${s.id}">Ver</button>` : ''}
                ${this.editavel ? `<label class="sp-btn">📷 Tirar foto<input type="file" accept="image/*" capture="environment" data-foto="${s.chave}" hidden></label><label class="sp-btn">🖼️ Galeria<input type="file" accept="image/*" data-foto="${s.chave}" hidden></label>
                <button type="button" class="sp-btn perigo" data-remover="${s.chave}">Remover</button>` : ''}
            </div>
        </div>`).join('')
            + (bobina && this.editavel && meus.length ? `<button type="button" class="sp-btn" data-acao="mais-bobina">➕ Outra bobina</button>` : '')
            + (!bobina && !meus.length && this.editavel ? '<p class="sp-dica">Informe o separado para abrir os campos de tombamento.</p>' : '');
    },

    atualizarCartao(itemId, comSlots) {
        const cartao = document.querySelector(`.sp-item[data-item="${itemId}"]`);
        const it = this.docAtual.itens.find(i => i.id === itemId);
        if (!cartao || !it) return;
        const r = this.rascunho.itens[itemId];
        const resta = +((Number(it.qtd_programada) || 0) + (Number(it.qtd_aditivo_saida) || 0) - r.sep - r.falta).toFixed(3);
        if (comSlots && it.tipo_tombamento) cartao.querySelector('.sp-slots').innerHTML = this.slotsHTML(it);
        const estado = resta > 0 ? ['pendente', 'Pendente'] : r.falta > 0 ? ['falta', 'Com falta'] : ['ok', 'Separado'];
        cartao.dataset.estado = estado[0];
        cartao.querySelector('.sp-chip').textContent = estado[1];
        const faltou = cartao.querySelector('.faltou');
        if (faltou) { faltou.hidden = !(resta > 0 && r.sep > 0); faltou.textContent = `Marcar falta de ${resta}`; }
    },

    sujo() { return !!this.rascunho && (this.rascunho.sujos.size > 0 || this.rascunho.slots.some(s => s.sujo || s.removido)); },

    atualizarResumo() {
        const cartoes = [...document.querySelectorAll('.sp-item')];
        const feitos = cartoes.filter(c => c.dataset.estado !== 'pendente').length;
        document.getElementById('spBarra').style.width = `${cartoes.length ? (feitos / cartoes.length) * 100 : 0}%`;
        document.getElementById('spContagem').textContent = `${feitos} de ${cartoes.length} itens`;
        const estado = document.getElementById('spEstado');
        estado.textContent = !this.editavel ? '' : this.sujo() ? '● Alterações não salvas' : '✓ Tudo salvo';
        estado.className = this.sujo() ? 'sujo' : '';
    },

    definir(itemId, campo, valor) {
        const r = this.rascunho.itens[itemId];
        r[campo] = Math.max(0, valor || 0);
        this.rascunho.sujos.add(itemId);
        const input = document.querySelector(`.sp-item[data-item="${itemId}"] [data-campo="${campo}"]`);
        if (input && document.activeElement !== input) input.value = r[campo] || '';
    },

    aoDigitar(e) {
        const el = e.target, cartao = el.closest('.sp-item');
        if (el.dataset.campo) {
            this.definir(+cartao.dataset.item, el.dataset.campo, parseFloat(el.value));
            this.atualizarCartao(+cartao.dataset.item, false);
        } else if (el.dataset.slot) {
            const s = this.rascunho.slots.find(x => x.chave === el.dataset.slot);
            s[el.dataset.nome] = el.value;
            s.sujo = true;
        } else return;
        this.atualizarResumo();
    },

    async aoMudar(e) {
        const el = e.target, cartao = el.closest('.sp-item');
        if (el.dataset.campo === 'sep') this.atualizarCartao(+cartao.dataset.item, true); // abre os campos de tombamento
        else if (el.dataset.acao === 'so-pendentes') document.querySelector('.sp-itens').classList.toggle('so-pendentes', el.checked);
        else if (el.dataset.acao === 'bobina') {
            const id = +cartao.dataset.item;
            if (!el.checked && this.rascunho.slots.some(s => s.item_id === id && !s.removido && (s.id || s.tombamento || s.foto))) {
                el.checked = true;
                alert('Remova os tombamentos deste item antes de desmarcar.');
                return;
            }
            this.rascunho.bobinas[el.checked ? 'add' : 'delete'](id);
            if (!el.checked) this.rascunho.slots = this.rascunho.slots.filter(s => s.item_id !== id || s.id);
            this.atualizarCartao(id, true);
        } else if (el.dataset.foto && el.files[0]) {
            const s = this.rascunho.slots.find(x => x.chave === el.dataset.foto);
            try {
                s.foto = await SitaTombamentos.comprimir(el.files[0]);
                if (s.url) URL.revokeObjectURL(s.url);
                s.url = URL.createObjectURL(s.foto);
                s.sujo = true;
            } catch (_) { alert('Não consegui ler essa imagem. Use JPG ou PNG.'); }
            this.atualizarCartao(s.item_id, true);
        } else return;
        this.atualizarResumo();
    },

    aoClicar(e) {
        const el = e.target.closest('[data-acao], [data-remover], [data-ver]');
        if (!el || el.matches('input')) return;
        if (el.dataset.ver) return SitaTombamentos.verFoto(this.docAtual.numero, el.dataset.ver);
        const cartao = el.closest('.sp-item'), id = cartao && +cartao.dataset.item;
        const acao = el.dataset.acao;
        if (el.dataset.remover) {
            const s = this.rascunho.slots.find(x => x.chave === el.dataset.remover);
            if ((s.id || s.tombamento || s.foto) && !confirm('Remover este tombamento?')) return;
            if (s.id) s.removido = true; else this.rascunho.slots.splice(this.rascunho.slots.indexOf(s), 1);
            this.atualizarCartao(id, true);
        } else if (acao === 'tudo') {
            // completa só o que falta responder; faltas já informadas ficam como estão
            for (const it of this.aSeparar(this.docAtual)) {
                const r = this.rascunho.itens[it.id];
                const separar = +((Number(it.qtd_programada) || 0) + (Number(it.qtd_aditivo_saida) || 0) - r.falta).toFixed(3);
                if (separar <= r.sep) continue;
                this.definir(it.id, 'sep', separar);
                this.atualizarCartao(it.id, true);
            }
        } else if (acao === 'faltou') {
            const it = this.docAtual.itens.find(i => i.id === id), r = this.rascunho.itens[id];
            const pedido = (Number(it.qtd_programada) || 0) + (Number(it.qtd_aditivo_saida) || 0);
            this.definir(id, 'falta', +(pedido - r.sep).toFixed(3));
            this.atualizarCartao(id, true);
        } else if (acao === 'mais-bobina') {
            this.rascunho.slots.push({ chave: `n${++this.rascunho.chave}`, item_id: id, tombamento: '', numero_serie: '', quantidade: '' });
            this.atualizarCartao(id, true);
        } else if (acao === 'fechar') return this.fecharDrawer();
        else if (acao === 'detalhes') return abrirDocumentoSita(this.docAtual.numero);
        else if (acao === 'imprimir') {
            if (this.sujo()) return alert('Salve antes de imprimir, para o papel sair com o que está na tela.');
            return this.imprimir(this.docAtual);
        } else if (acao === 'salvar') return this.salvar();
        else if (acao === 'solicitar') return SitaSolicitacao.pedir(this.docAtual.numero, () => this.sujo() || this.abrirDrawer(this.docAtual.numero));
        else if (acao === 'aprovar' || acao === 'recusar') return this.decidir(el.dataset.sol, acao);
        else if (acao === 'devolver') return this.devolverLista();
        else if (acao === 'validar') return this.validar();
        else if (acao === 'reabrir') return this.reabrir();
        else return;
        this.atualizarResumo();
    },

    // Grava tudo que está no rascunho. O que falhar continua na tela para tentar de novo.
    async salvar() {
        if (this.salvando) return false;
        this.salvando = true;
        const d = this.rascunho, numero = this.docAtual.numero, erros = [], avisos = [];
        const tentar = async (itemId, acao) => {
            try { await acao(); }
            catch (e) { erros.push({ item_id: itemId, codigo: this.docAtual.itens.find(i => i.id === itemId)?.codigo, msg: e.message }); }
        };
        document.getElementById('spEstado').textContent = '⏳ Salvando...';
        for (const s of d.slots.filter(s => s.removido)) await tentar(s.item_id, async () => {
            await SitaAPI.removerTombamento(numero, s.id);
            d.slots.splice(d.slots.indexOf(s), 1);
        });
        for (const id of [...d.sujos]) await tentar(id, async () => {
            await SitaAPI.atualizarItem(numero, id, { qtd_separada: d.itens[id].sep, qtd_falta: d.itens[id].falta });
            d.sujos.delete(id);
        });
        for (const s of d.slots.filter(s => s.sujo && !s.removido)) await tentar(s.item_id, async () => {
            const corpo = { item_id: s.item_id, tombamento: s.tombamento, numero_serie: s.numero_serie, quantidade: s.quantidade };
            let r;
            if (s.id) r = await SitaAPI.atualizarTombamento(numero, s.id, corpo);
            else if (s.tombamento || s.numero_serie || s.quantidade || s.foto) s.id = (r = await SitaAPI.criarTombamento(numero, corpo)).id;
            if (r?.aviso) avisos.push(r.aviso);
            if (s.foto) { await SitaAPI.enviarFoto(numero, s.id, s.foto); s.foto = null; s.temFoto = true; }
            s.sujo = false;
        });
        this.salvando = false;
        if (erros.length) { this.atualizarResumo(); this.popup('Parte não foi salva', erros); return false; }
        await this.abrirDrawer(numero);
        SitaHelpers.toast('Salvo!', 'sucesso');
        if (avisos.length) alert(avisos.join('\n'));
        return true;
    },

    popup(titulo, lista) {
        const esc = SitaHelpers.esc, m = document.createElement('div');
        m.className = 'assin-overlay';
        m.innerHTML = `<div class="assin-caixa" role="alertdialog" aria-modal="true" aria-label="${esc(titulo)}">
            <h3>⚠️ ${esc(titulo)}</h3>
            <ul class="sp-pendencias">${lista.map(p => `<li><strong>${esc(p.descricao || `Código ${p.codigo}`)}</strong><span>${esc(p.msg)}</span></li>`).join('')}</ul>
            <div class="assin-botoes"><button type="button" class="btn-filtrar">Voltar e preencher</button></div>
        </div>`;
        document.body.appendChild(m);
        const botao = m.querySelector('button');
        botao.focus();
        botao.onclick = () => {
            m.remove();
            document.querySelectorAll('.sp-item').forEach(c => c.classList.toggle('erro', lista.some(p => p.item_id === +c.dataset.item)));
            document.querySelector('.sp-item.erro')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        };
    },

    // Salva e pergunta ao servidor o que falta. Só segue se não faltar nada.
    async conferir(comFoto) {
        if (this.sujo() && !(await this.salvar())) return false;
        const lista = (await SitaAPI.checarSeparacao(this.docAtual.numero, comFoto)).data;
        for (const id of this.rascunho.bobinas) {
            const it = this.docAtual.itens.find(i => i.id === id);
            if (it && !(this.docAtual.tombamentos || []).some(t => t.item_id === id))
                lista.push({ item_id: id, descricao: it.descricao, msg: 'marcado como bobina inteira, mas sem tombamento: preencha ou desmarque' });
        }
        if (lista.length) this.popup('Falta preencher', lista);
        return !lista.length;
    },

    async devolverLista() {
        try { if (!(await this.conferir(false))) return; }
        catch (e) { alert(e.message); return; }
        const numero = this.docAtual.numero;
        SitaAssinatura.abrir({
            titulo: `Devolver obra ${this.docAtual.obra} como separada`,
            nome: this.docAtual.separador_nome || '',
            salvar: async (nome, assinatura) => {
                await SitaAPI.concluirSubetapa(numero, 'ET3_DEVOLVER_LISTA_SISTEMA', undefined, { nome, assinatura });
                await this.abrirDrawer(numero);
            }
        });
    },

    async validar() {
        try {
            if (!(await this.conferir(false))) return; // tombamento e cadastro são obrigatórios; a foto pode ficar pendente
            const semFoto = (this.docAtual.tombamentos || []).filter(t => !t.foto_key).length;
            if (semFoto && !confirm(`${semFoto} tombamento(s) sem foto. Validar mesmo assim?\nFica como pendência: aviso de hora em hora e, depois de 24h, também para a gestão.`)) return;
            if (!confirm('Confirma que a separação confere com a lista impressa?')) return;
            const numero = this.docAtual.numero, extra = semFoto ? { sem_foto: true } : {};
            if (this.docAtual.tag === 'EM_SEPARACAO') {
                // ninguém devolveu a lista assinada (ex.: separação feita no papel): assina agora e valida em seguida
                return SitaAssinatura.abrir({
                    titulo: `Assinar a separação da obra ${this.docAtual.obra}`,
                    nome: this.docAtual.separador_nome || SitaAuth.nome(),
                    botao: '✅ Assinar e validar',
                    alternativa: {
                        rotulo: '🔗 Separador ausente: validar e gerar link',
                        fazer: async () => {
                            const r = await SitaAPI.validarSeparacao(numero, { assinatura_pendente: true, ...extra });
                            await this.abrirDrawer(numero);
                            SitaAssinatura.mostrarLink(r.token, 'o separador', this.docAtual.separador_nome);
                        }
                    },
                    salvar: async (nome, assinatura) => {
                        await SitaAPI.concluirSubetapa(numero, 'ET3_DEVOLVER_LISTA_SISTEMA', undefined, { nome, assinatura });
                        await SitaAPI.validarSeparacao(numero, extra);
                        await this.abrirDrawer(numero);
                    }
                });
            }
            await SitaAPI.validarSeparacao(numero, extra);
            await this.abrirDrawer(numero);
        } catch (e) { alert(e.message); }
    },

    async reabrir() {
        if (this.sujo() && !(await this.salvar())) return;
        try { await SitaAPI.reabrirSubetapa(this.docAtual.numero, 'ET3_DEVOLVER_LISTA_SISTEMA'); await this.abrirDrawer(this.docAtual.numero); }
        catch (e) { alert(e.message); }
    },

    fecharDrawer() {
        if (this.sujo() && !confirm('Há alterações não salvas. Fechar mesmo assim?')) return;
        document.getElementById('sepDrawer').style.display = 'none';
        this.docAtual = this.rascunho = null;
        this.carregarLista();
    }
};

window.addEventListener('beforeunload', e => { if (window.SitaSeparacao.sujo()) e.preventDefault(); });

// ============================================================
// 11. MÓDULO: PENDÊNCIAS
// ============================================================
window.SitaPendencias = {
    debounceTimer: null,
    init() { this.carregar(); },
    carregarDebounced() {
        clearTimeout(this.debounceTimer);
        this.debounceTimer = setTimeout(() => this.carregar(), 400);
    },
    limpar() {
        document.getElementById('penObra').value = '';
        document.getElementById('penDataIni').value = '';
        document.getElementById('penDataFim').value = '';
        document.getElementById('penBusca').value = '';
        document.getElementById('penStatus').value = 'ABERTA';
        this.carregar();
    },

    async carregar() {
        const params = new URLSearchParams();
        params.set('status', document.getElementById('penStatus').value);
        const obra = document.getElementById('penObra').value.trim();
        const dataIni = document.getElementById('penDataIni').value;
        const dataFim = document.getElementById('penDataFim').value;
        const busca = document.getElementById('penBusca').value.trim();
        if (obra) params.set('obra', obra);
        if (dataIni) params.set('data_inicio', dataIni);
        if (dataFim) params.set('data_fim', dataFim);
        if (busca) params.set('busca', busca);

        const cont = document.getElementById('penLista');
        cont.innerHTML = '<div class="empty-state">⏳ Carregando...</div>';

        try {
            const json = await SitaAPI._fetch(`/api/pendencias?${params.toString()}`);
            const lista = json.data || [];
            document.getElementById('penInfo').textContent = `${lista.length} pendência(s)`;

            if (lista.length === 0) {
                cont.innerHTML = '<div class="empty-state">📭 Nenhuma pendência encontrada.</div>';
                return;
            }

            cont.innerHTML = lista.map(t => {
                const resolvida = t.status === 'RESOLVIDA';
                return `
                    <div class="pen-card ${resolvida ? 'resolvida' : 'aberta'}">
                        <div class="pen-card-header">
                            <div>
                                <div class="pen-card-title">${t.codigo} · ${t.descricao || ''}</div>
                                <div class="pen-card-obra">Obra ${t.doc_obra} · Doc #${String(t.doc_numero).padStart(4, '0')} · ${t.doc_data}</div>
                            </div>
                            <div class="pen-card-badges">
                                <span class="pen-badge qtd">Não devolvido: ${t.qtd_nao_devolvida} ${t.unidade || ''}</span>
                                <span class="pen-badge ${resolvida ? 'resolvida' : 'aberta'}">${resolvida ? '🟢 Resolvida' : '🔴 Aberta'}</span>
                            </div>
                        </div>
                        <div class="pen-card-body">
                            <div class="full">
                                <div class="pen-card-label">Observação</div>
                                <div class="pen-card-value">${(t.observacao || '—').replace(/</g, '&lt;')}</div>
                            </div>
                            <div>
                                <div class="pen-card-label">Criada por</div>
                                <div class="pen-card-value">${t.criado_por} · ${SitaHelpers.dataHora(t.criado_em)}</div>
                            </div>
                            ${resolvida ? `
                                <div>
                                    <div class="pen-card-label">Resolvida por</div>
                                    <div class="pen-card-value">${t.resolvido_por} · ${SitaHelpers.dataHora(t.resolvido_em)}</div>
                                </div>
                            ` : ''}
                        </div>
                        ${resolvida ? `
                            <div class="pen-card-resolucao">
                                <strong>Resolução:</strong> ${(t.resolucao || '').replace(/</g, '&lt;')}
                            </div>
                        ` : `
                            <div class="pen-card-actions">
                                <button class="btn-filtrar" onclick="SitaPendencias.abrirResolver(${t.id})">✅ Marcar como resolvida</button>
                                <button class="btn-limpar-filtros" onclick="abrirDocumentoSita(${t.doc_numero})">📋 Abrir documento</button>
                            </div>
                        `}
                    </div>
                `;
            }).join('');
        } catch (e) {
            cont.innerHTML = `<div class="empty-state" style="color:var(--cor-erro)">❌ ${e.message}</div>`;
        }
    },

    abrirResolver(id) {
        const antigo = document.getElementById('penModalResolver');
        if (antigo) antigo.remove();
        const modal = document.createElement('div');
        modal.id = 'penModalResolver';
        modal.className = 'modal-overlay ativo';
        modal.innerHTML = `
            <div class="modal-box">
                <div class="modal-head">
                    <h3>✅ Resolver pendência</h3>
                    <button class="btn-fechar" onclick="document.getElementById('penModalResolver').remove()">✕</button>
                </div>
                <div class="modal-body">
                    <label>Como foi resolvida? *</label>
                    <textarea id="penResolucao" rows="3" placeholder="Ex: Material devolvido em 20/03 / baixa aplicada / sinistro registrado"></textarea>
                </div>
                <div class="modal-foot">
                    <button class="btn-limpar-filtros" onclick="document.getElementById('penModalResolver').remove()">Cancelar</button>
                    <button class="btn-filtrar" onclick="SitaPendencias.resolver(${id})">💾 Resolver</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        setTimeout(() => document.getElementById('penResolucao')?.focus(), 100);
    },

    async resolver(id) {
        const resolucao = document.getElementById('penResolucao')?.value.trim();
        if (!resolucao) { alert('Digite o texto da resolução'); return; }
        try {
            await SitaAPI.resolverPendencia(id, resolucao);
            document.getElementById('penModalResolver')?.remove();
            this.carregar();
        } catch (e) { alert(e.message); }
    }
};

// ============================================================
// 12. MÓDULO: DOCUMENTO
// ============================================================
window.SitaDocumento = {
    numeroDoc: null,
    docAtual: null,

    async init() {
        const params = new URLSearchParams(location.search);
        this.numeroDoc = parseInt(params.get('numero'));
        if (!this.numeroDoc) { alert('Número ausente'); abrirSubSita('index.html', 'SITA'); return; }
        await this.render();
    },

    async render() {
        try { this.docAtual = await SitaAPI.buscar(this.numeroDoc); }
        catch (e) { alert(e.message); return; }

        const arquivado = this.docAtual.status === 'ARQUIVADO';
        const perfilUser = (SitaAuth.perfil && SitaAuth.perfil() || '').toUpperCase();

        document.getElementById('docNumero').textContent = `#${String(this.docAtual.numero).padStart(4,'0')}`;

        const cancelada = arquivado && this.docAtual.tag === 'CANCELADA';
        const banner = document.getElementById('docBannerArq');
        if (cancelada) {
            banner.style.display = 'block';
            banner.innerHTML = `<div class="banner-arq-content banner-cancelada">
                <div><strong>🚫 Obra cancelada</strong> em ${SitaHelpers.dataHora(this.docAtual.atualizado_em)} — somente consulta.</div>
                <div class="banner-arq-actions">${perfilUser === 'GESTAO' ? '<button class="btn-warning" onclick="SitaDocumento.restaurarDocumento()">🔄 Reativar obra</button>' : ''}</div></div>`;
        } else if (arquivado) {
            const dt = SitaHelpers.dataHora(this.docAtual.atualizado_em);
            banner.style.display = 'block';
            banner.innerHTML = `
                <div class="banner-arq-content">
                    <div><strong>✅ Documento arquivado</strong> em ${dt} — somente consulta.</div>
                    <div class="banner-arq-actions">
                        <button class="btn-limpar-filtros" onclick="SitaDocumento.abrirModalEtapas()">📋 Ver etapas concluídas</button>
                        ${SitaHelpers.podeDespachar() ? `<button class="btn-warning" onclick="SitaDocumento.restaurarDocumento()">🔄 Restaurar</button>` : ''}
                    </div>
                </div>
            `;
        } else {
            banner.style.display = 'none';
        }

        const etapa = SitaHelpers.visual(this.docAtual);

        document.getElementById('docHeader').innerHTML = `
            <div class="doc-header-obra">
                <span class="doc-obra-num">${this.docAtual.obra} ${SitaHelpers.nivelForaProg(this.docAtual) ? `🚨 N${SitaHelpers.nivelForaProg(this.docAtual)}` : ''} ${cancelada ? '🚫' : arquivado ? '✅' : ''}${this.docAtual.sem_material ? '<span class="marca-sem-mat">SEM MATERIAL</span>' : ''}</span>
                <span class="doc-etapa-tag" style="background:${etapa.cor}">
                    ${cancelada ? 'Cancelada' : arquivado ? 'Arquivado' : etapa.nome}
                </span>
            </div>
            <div class="doc-header-meta">
                <span>📅 ${this.docAtual.data_programacao}</span>
                <span>👤 ${this.docAtual.encarregado || '—'}</span>
                <span>👷 ${SitaHelpers.esc(this.docAtual.separador_nome || this.docAtual.separador || '—')}</span>
            </div>
        `;

        let stepper = '';
        for (let n = 1; n <= 6; n++) {
            const e = SITA_CONFIG.ETAPAS[n];
            const cls = n === this.docAtual.etapa_atual ? 'ativo' : (n < this.docAtual.etapa_atual ? 'completo' : '');
            const style = n === this.docAtual.etapa_atual ? `style="background:${arquivado ? SITA_CONFIG.CORES.arquivado : e.cor}"` : '';
            stepper += `<div class="step ${cls}" ${style}>${e.nome}</div>`;
        }
        document.getElementById('docStepper').innerHTML = stepper;

        // fora do #tab-etapa para continuar visível em qualquer etapa
        let assin = document.getElementById('docAssinatura');
        if (!assin) {
            assin = document.createElement('div');
            assin.id = 'docAssinatura';
            document.getElementById('docStepper').after(assin);
        }
        const comTomb = (this.docAtual.itens || []).filter(i => (this.docAtual.tombamentos || []).some(t => t.item_id === i.id));
        assin.innerHTML = `<details class="doc-registro" open><summary>✍️ Assinaturas</summary>${SitaAssinatura.painel(this.docAtual)}</details>
            ${comTomb.length ? `<details class="doc-registro" open><summary>🏷️ Materiais tombados desta obra (${(this.docAtual.tombamentos || []).length})</summary>
                <div class="tomb-lista">${comTomb.map(i => `<div class="tomb-item"><div class="tomb-desc"><strong>${SitaHelpers.esc(i.codigo)}</strong> ${SitaHelpers.esc(i.descricao)}</div>${SitaTombamentos.html(this.docAtual, i)}</div>`).join('')}</div></details>` : ''}
            <div class="doc-acoes">${this.docAtual.etapa_atual >= 3 ? `<button type="button" class="btn-limpar-filtros" onclick="SitaSeparacao.imprimir(SitaDocumento.docAtual)">🖨️ Imprimir MGM (com tombamentos e assinaturas)</button>` : ''}</div>`;
        assin.querySelectorAll('[data-ver]').forEach(b => b.onclick = () => SitaTombamentos.verFoto(this.docAtual.numero, b.dataset.ver));
        assin.querySelectorAll('[data-ver-ad]').forEach(b => b.onclick = () => SitaTombamentos.abrirImagem(`/api/aditivos-campo/${b.dataset.verAd}/foto`));

        SitaExclusao.montar(assin.querySelector('.doc-acoes'), this.docAtual);
        SitaCancelamento.montar(assin.querySelector('.doc-acoes'), this.docAtual);

        // depois da expedição a conferência fica numa aba própria, só para consulta
        const temConf = this.docAtual.etapa_atual !== 4 && (this.docAtual.conferencias || []).length > 0;
        if (temConf && !document.getElementById('tab-conferencia')) {
            document.querySelector('.doc-tabs').insertAdjacentHTML('beforeend', `<button class="tab-btn" data-tab="conferencia" onclick="SitaDocumento.mudarAba('conferencia')">🔍 Conferência</button>`);
            document.getElementById('tab-timeline').insertAdjacentHTML('afterend', '<div id="tab-conferencia" class="tab-panel"></div>');
        }
        await this.renderEtapa();
        if (temConf) await Etapa4.render(document.getElementById('tab-conferencia'), this.docAtual);
        this.renderTimeline();
    },

    async renderEtapa() {
        const cont = document.getElementById('tab-etapa');
        const etapa = this.docAtual.etapa_atual;
        const arquivado = this.docAtual.status === 'ARQUIVADO';

        if (etapa === 1) {
            cont.innerHTML = `
                <h3 class="etapa-titulo">Etapa 1 — Programação</h3>
                <div class="etapa-form">
                    <div><label>Obra</label><input type="text" id="e1Obra" value="${this.docAtual.obra}" ${arquivado ? 'disabled' : ''}></div>
                    <div><label>Data</label><input type="date" id="e1Data" value="${this.docAtual.data_programacao}" ${arquivado ? 'disabled' : ''}></div>
                    <div><label>Encarregado</label><select id="e1Enc" ${arquivado ? 'disabled' : ''}>${SitaHelpers.gerarOptionsEncarregados(this.docAtual.encarregado || '')}</select></div>
                </div>
                <div><label>Observação</label><textarea id="e1Obs" rows="3" style="width:100%" ${arquivado ? 'disabled' : ''}>${this.docAtual.obs_inicial || ''}</textarea></div>
                ${!arquivado ? `<div class="etapa-footer">
                    <button class="btn-filtrar" onclick="SitaDocumento.salvarEtapa1()">💾 Salvar</button>
                    <button class="btn-filtrar btn-success" onclick="SitaDocumento.avancar()">➡️ Avançar para Lista de Separação</button>
                </div>` : ''}
            `;
        } else if (etapa === 2) await Etapa2.render(cont, this.docAtual);
        else if (etapa === 3) await Etapa3.render(cont, this.docAtual);
        else if (etapa === 4) await Etapa4.render(cont, this.docAtual);
        else if (etapa === 5) await Etapa5.render(cont, this.docAtual);
        else if (etapa === 6) await Etapa6.render(cont, this.docAtual);
    },

    async salvarEtapa1() {
        try {
            const enc = document.getElementById('e1Enc').value;
            const dados = SitaHelpers.getDadosEncarregado(enc);
            const mudou = enc !== (this.docAtual.encarregado || '');
            await SitaAPI.atualizar(this.numeroDoc, {
                obra: document.getElementById('e1Obra').value.trim(),
                data_programacao: document.getElementById('e1Data').value,
                encarregado: enc,
                ...(mudou ? { matricula_encarregado: dados?.matricula || '', equipe_encarregado: dados?.equipe || '' } : {}),
                obs_inicial: document.getElementById('e1Obs').value.trim()
            });
            alert('Salvo!');
            this.render();
        } catch (e) { alert(e.message); }
    },

    async avancar() {
        try { await SitaAPI.avancar(this.numeroDoc); this.render(); }
        catch (e) { alert(e.message); }
    },

    async restaurarDocumento() {
        const motivo = prompt('Motivo da restauração (obrigatório para auditoria):');
        if (!motivo || !motivo.trim()) return;
        try {
            await SitaAPI.restaurar(this.numeroDoc, motivo.trim());
            alert('✅ Documento restaurado.');
            this.render();
        } catch (e) { alert('❌ ' + e.message); }
    },

    renderTimeline() {
        SitaDossie.montar(document.getElementById('tab-timeline'), this.docAtual);
    },

    abrirModalEtapas() {
        const ev = this.docAtual.eventos || [];
        const porEtapa = {};
        ev.forEach(e => { (porEtapa[e.etapa || 0] ||= []).push(e); });
        let html = '<div class="e6-etapas-lista">';
        for (let n = 1; n <= 6; n++) {
            const e = SITA_CONFIG.ETAPAS[n];
            const eventos = porEtapa[n] || [];
            const concluiu = eventos.some(x => x.tipo === 'AVANCO_ETAPA' || x.tipo === 'CONFERENCIA_CONFIRMADA' || x.tipo === 'DOCUMENTO_CONCLUIDO');
            html += `
                <div class="e6-etapa-item ${concluiu ? 'ok' : ''}">
                    <div class="e6-etapa-head">
                        <span class="e6-etapa-nome">${n}. ${e.nome}</span>
                        <span class="e6-etapa-badge">${concluiu ? '✓ Concluída' : '○ Pendente'}</span>
                    </div>
                    ${eventos.length > 0 ? `
                        <div class="e6-etapa-eventos">
                            ${eventos.slice(0, 5).map(evt => `
                                <div class="e6-etapa-evt">
                                    <span class="e6-etapa-evt-tipo">${evt.tipo}</span>
                                    <span class="e6-etapa-evt-user">${evt.usuario}</span>
                                    <span class="e6-etapa-evt-data">${SitaHelpers.dataHora(evt.criado_em)}</span>
                                </div>
                            `).join('')}
                            ${eventos.length > 5 ? `<div class="e6-etapa-evt text-muted">+ ${eventos.length - 5} evento(s)</div>` : ''}
                        </div>
                    ` : '<div class="e6-etapa-vazia">Sem eventos registrados</div>'}
                </div>
            `;
        }
        html += '</div>';
        document.getElementById('modalEtapasBody').innerHTML = html;
        document.getElementById('modalEtapas').classList.add('ativo');
    },

    fecharModalEtapas() { document.getElementById('modalEtapas').classList.remove('ativo'); },

    mudarAba(tab) {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
        document.querySelectorAll('.tab-panel').forEach(p => p.classList.toggle('active', p.id === `tab-${tab}`));
    }
};

// ============================================================
// 13. ETAPA 2 — LISTA DE SEPARAÇÃO
// ============================================================
window.Etapa2 = {
    doc: null,
    itens: [],
    itensRemovidos: [],
    materiaisMap: null,
    sujo: false,
    popupEl: null,

    async render(container, docAtual) {
        this.doc = docAtual;
        this.itens = (docAtual.itens || []).map(x => ({ ...x }));
        this.itensRemovidos = [];
        this.sujo = false;

        const caminhaoFormatado = SitaHelpers.formatarCaminhoesCSV(docAtual.caminhao);

        container.innerHTML = `
            <h3 class="etapa-titulo">Etapa 2 — Lista de Separação</h3>

            <div class="mgm-cabecalho">
                <div class="mgm-cab-row">
                    <div class="mgm-cab-col">
                        <label>👤 Separador</label>
                        <input type="text" id="e2Separador" value="${SitaHelpers.esc(docAtual.separador_nome || docAtual.separador || '')}" readonly placeholder="Definido pelo despacho">
                    </div>
                    <div class="mgm-cab-col">
                        <label>📅 Data de Separação</label>
                        <input type="text" id="e2DataSeparacao" value="${docAtual.data_separacao ? SitaHelpers.dataHora(docAtual.data_separacao) : ''}" readonly placeholder="Preenchida no despacho">
                    </div>
                    <div class="mgm-cab-col">
                        <label>🚚 Caminhão</label>
                        <input type="text" id="e2Caminhao" value="${caminhaoFormatado}" readonly placeholder="Definido na conferência">
                    </div>
                </div>
                <div class="mgm-cab-row">
                    <div class="mgm-cab-col">
                        <label>👔 Encarregado</label>
                        <select id="e2Encarregado" onchange="Etapa2.aoMudarEncarregado()">
                            ${SitaHelpers.gerarOptionsEncarregados(docAtual.encarregado || '')}
                        </select>
                    </div>
                    <div class="mgm-cab-col">
                        <label>🆔 Matrícula</label>
                        <input type="text" id="e2Matricula" value="${docAtual.matricula_encarregado || ''}" readonly placeholder="Matrícula">
                    </div>
                    <div class="mgm-cab-col">
                        <label>👥 Equipe</label>
                        <input type="text" id="e2Equipe" value="${docAtual.equipe_encarregado || ''}" readonly placeholder="Equipe">
                    </div>
                </div>
                <div class="mgm-cab-row full">
                    <div class="mgm-cab-col">
                        <label>📝 Observação</label>
                        <textarea id="e2Observacao" rows="2" placeholder="Ex: Conferido por: João">${docAtual.obs_inicial || ''}</textarea>
                    </div>
                </div>
            </div>

            <div class="e2-actions">
                <input type="file" id="e2FileExcel" accept=".xlsx,.xls,.csv" style="display:none" onchange="Etapa2.importarExcel(event)">
                <button class="btn-filtrar" onclick="document.getElementById('e2FileExcel').click()">📥 Importar Excel</button>
                <button class="btn-limpar-filtros" onclick="Etapa2.adicionarLinha()">➕ Adicionar Item</button>
                <button class="btn-limpar-filtros" onclick="Etapa2.compararOrcamento(this)">📊 Comparar com Orçamento</button>
                <span class="e2-info" id="e2Info">${this.itens.length} item(ns)</span>
                <span class="e2-sujo-badge" id="e2SujoBadge" style="display:none">⚠ alterações não salvas</span>
            </div>

            <div class="e2-aviso" id="e2Aviso"></div>

            <div class="bulk-actions-container" id="e2BulkActions"></div>

            <div class="tabela-wrapper">
                <div class="table-responsive">
                    <table class="relatorio-tabela e2-tabela-itens">
                        <thead>
                            <tr>
                                <th style="width:40px">#</th>
                                <th style="width:80px">Código</th>
                                <th>Descrição</th>
                                <th style="width:55px">UN</th>
                                <th style="width:75px">QTD</th>
                                <th style="width:85px">Aditivo Saída</th>
                                <th style="width:85px">Aditivo Campo</th>
                                <th style="width:80px">Separada</th>
                                <th style="width:80px">Aplicada</th>
                                <th style="width:75px">DMA</th>
                                <th style="width:75px">Falta</th>
                                <th style="width:45px"></th>
                            </tr>
                        </thead>
                        <tbody id="e2Body"></tbody>
                    </table>
                </div>
            </div>

            <div class="e2-subetapas" id="e2Subetapas"></div>

            <div class="e2-salvar-bar">
                <span class="e2-salvar-info" id="e2SalvarInfo"></span>
                <button class="btn-filtrar btn-success" onclick="Etapa2.salvarLista()" id="e2BtnSalvar" disabled>
                    💾 Salvar Lista
                </button>
            </div>
        `;

        this.renderItens();
        this.renderSubetapas();
        this.renderBulkActions();
        this.configurarCabecalho();
        this.inicializarPopup();
        this.atualizarBotaoSalvar();

        await this.carregarCodigosValidos();

        window.removeEventListener('beforeunload', this._beforeUnloadHandler);
        window.addEventListener('beforeunload', this._beforeUnloadHandler = (e) => {
            if (this.sujo) { e.preventDefault(); e.returnValue = ''; }
        });
    },

    configurarCabecalho() {
        const campos = ['e2DataSeparacao', 'e2Observacao'];
        campos.forEach(id => {
            const el = document.getElementById(id);
            if (!el) return;
            el.addEventListener('input', () => this.marcarSujo());
        });
    },

    aoMudarEncarregado() {
        const sel = document.getElementById('e2Encarregado');
        const dados = SitaHelpers.getDadosEncarregado(sel.value);
        document.getElementById('e2Matricula').value = dados?.matricula || '';
        document.getElementById('e2Equipe').value = dados?.equipe || '';
        this.marcarSujo();
    },

    marcarSujo() {
        this.sujo = true;
        const badge = document.getElementById('e2SujoBadge');
        if (badge) badge.style.display = 'inline';
        this.atualizarBotaoSalvar();
    },

    limparSujo() {
        this.sujo = false;
        const badge = document.getElementById('e2SujoBadge');
        if (badge) badge.style.display = 'none';
        this.atualizarBotaoSalvar();
    },

    atualizarBotaoSalvar() {
        const btn = document.getElementById('e2BtnSalvar');
        if (btn) btn.disabled = !this.sujo;
        const info = document.getElementById('e2SalvarInfo');
        if (info) info.textContent = this.sujo ? '⚠ Você tem alterações não salvas' : '';
    },

    renderItens() {
        const tbody = document.getElementById('e2Body');
        const arr = this.itens || [];
        if (arr.length === 0) {
            tbody.innerHTML = `<tr><td colspan="12" class="text-center text-muted" style="padding:1.5rem">Nenhum item. Importe um Excel ou adicione manualmente.</td></tr>`;
            document.getElementById('e2Info').textContent = '0 itens';
            return;
        }
        tbody.innerHTML = arr.map((it, idx) => `
            <tr data-id="${it.id || ''}" data-idx="${idx}" class="${it.status_item === 'FORA' ? 'item-aditivo' : (it.status_item === 'EXCEDE' ? 'item-excede' : '')}">
                <td class="text-center text-muted" title="${it.status_item === 'FORA' ? 'Aditivo ao orçamento' : (it.status_item === 'EXCEDE' ? 'Excede o previsto' : '')}">${idx + 1}${it.status_item === 'FORA' ? ' ➕' : (it.status_item === 'EXCEDE' ? ' ⚠' : '')}</td>
                <td><input type="text" class="input-tabela" value="${it.codigo || ''}" oninput="Etapa2.aoDigitarCodigo(this, ${idx})" onblur="Etapa2.aoSairCodigo(this, ${idx})"></td>
                <td><input type="text" class="input-tabela input-descricao" value="${(it.descricao || '').replace(/"/g, '&quot;')}" readonly></td>
                <td><input type="text" class="input-tabela input-unidade text-center" value="${it.unidade || ''}" readonly></td>
                <td><input type="number" class="input-tabela num" value="${it.qtd_programada || 0}" step="any" min="0" oninput="Etapa2.aoEditarCampo(${idx}, 'qtd_programada', parseFloat(this.value)||0)"></td>
                <td><input type="number" class="input-tabela num" value="${it.qtd_aditivo_saida || 0}" step="any" min="0" oninput="Etapa2.aoEditarCampo(${idx}, 'qtd_aditivo_saida', parseFloat(this.value)||0)"></td>
                <td><input type="number" class="input-tabela num" value="${it.qtd_aditivo_campo || 0}" step="any" min="0" oninput="Etapa2.aoEditarCampo(${idx}, 'qtd_aditivo_campo', parseFloat(this.value)||0)"></td>
                <td><input type="number" class="input-tabela num" value="${it.qtd_separada || ''}" step="any" min="0" oninput="Etapa2.aoEditarCampo(${idx}, 'qtd_separada', parseFloat(this.value)||0)"></td>
                <td><input type="number" class="input-tabela num" value="${it.qtd_aplicada || ''}" step="any" min="0" oninput="Etapa2.aoEditarCampo(${idx}, 'qtd_aplicada', parseFloat(this.value)||0)"></td>
                <td><input type="number" class="input-tabela num" value="${it.qtd_devolvida || ''}" step="any" min="0" oninput="Etapa2.aoEditarCampo(${idx}, 'qtd_devolvida', parseFloat(this.value)||0)"></td>
                <td><input type="number" class="input-tabela num" value="${it.qtd_falta || ''}" step="any" min="0" oninput="Etapa2.aoEditarCampo(${idx}, 'qtd_falta', parseFloat(this.value)||0)"></td>
                <td><button class="btn-remove-item" onclick="Etapa2.removerItemPorIdx(${idx})" title="Remover">🗑</button></td>
            </tr>
        `).join('');
        document.getElementById('e2Info').textContent = `${arr.length} item(ns)`;
        this.configurarNavegacaoTeclado();
        this.configurarPasteEmMassa();
    },

    // ===== VALIDAÇÃO DE DUPLICADOS =====
    codigoDuplicado(codigo, idxIgnorar) {
        if (!codigo) return false;
        const cod = String(codigo).trim().toUpperCase();
        return this.itens.some((it, i) => i !== idxIgnorar && String(it.codigo || '').trim().toUpperCase() === cod);
    },

    marcarDuplicado(input, duplicado) {
        if (duplicado) {
            input.classList.add('input-erro');
            input.style.borderColor = '#ef4444';
            input.style.backgroundColor = '#fef2f2';
            input.title = '⚠️ Código duplicado nesta lista';
        } else {
            input.classList.remove('input-erro');
            input.style.borderColor = '';
            input.style.backgroundColor = '';
            input.title = '';
        }
    },

    // ===== MATERIAIS =====
    async carregarCodigosValidos() {
        if (this.materiaisMap && this.materiaisMap.size > 0) return;
        try {
            const texto = await SitaAPI.posicaoEstoque();
            if (!texto || !texto.trim()) { this.materiaisMap = new Map(); return; }

            const t = texto.trim();
            if (t.startsWith('{') && t.includes('"error"')) {
                console.warn('⚠️ Worker retornou erro na posição de estoque:', t);
                this.materiaisMap = new Map();
                return;
            }

            const linhas = t.split(/\r?\n/);
            const map = new Map();

            let separador = '\t';
            if (!linhas[0].includes('\t')) {
                if (linhas[0].includes(';')) separador = ';';
                else if (linhas[0].includes(',')) separador = ',';
            }

            let idxCodigo = 0, idxDescricao = 2, idxUnidade = 3;
            const cab = linhas[0].split(separador).map(c => c.trim().toLowerCase());
            const findByCandidates = (cands, fallback) => {
                for (const cand of cands) {
                    const i = cab.findIndex(h => h === cand || h.includes(cand));
                    if (i !== -1) return i;
                }
                return fallback;
            };
            if (cab.length > 1) {
                idxCodigo = findByCandidates(['codmat', 'codigo', 'cod_material'], 0);
                idxDescricao = findByCandidates(['dscmat', 'descricao', 'desc'], 2);
                idxUnidade = findByCandidates(['codund_mda_mat', 'und_medida', 'unidade', 'und'], 3);
                console.log(`📋 Colunas detectadas: cod=${idxCodigo}, desc=${idxDescricao}, und=${idxUnidade}`);
            }

            const normalizarUnidade = (v) => String(v || '').trim().toUpperCase() || 'UN';

            let linhasLidas = 0;
            for (let i = 0; i < linhas.length; i++) {
                const linha = linhas[i];
                if (!linha || !linha.trim()) continue;
                if (i === 0) continue;

                const partes = linha.split(separador);
                const codBruto = (partes[idxCodigo] || '').trim();
                const codLimpo = codBruto.replace(/[^0-9]/g, '');
                if (!codLimpo) continue;

                let descricao = (partes[idxDescricao] || '').trim();
                let unidade = normalizarUnidade(partes[idxUnidade]);

                if (!unidade || unidade === 'UN') {
                    const ehUnidade = (s) => {
                        const v = String(s || '').trim();
                        return v.length >= 1 && v.length <= 5 && /^[A-Z]+$/.test(v.toUpperCase());
                    };
                    for (const idx of [idxUnidade, idxUnidade - 1, idxUnidade + 1, idxDescricao + 1, idxDescricao + 2]) {
                        if (idx >= 0 && idx < partes.length && ehUnidade(partes[idx])) {
                            unidade = normalizarUnidade(partes[idx]);
                            break;
                        }
                    }
                }

                map.set(codLimpo, {
                    descricao,
                    unidade,
                    codreg: (partes[idxCodigo + 1] || '').trim()
                });
                linhasLidas++;
            }

            this.materiaisMap = map;
            console.log(`✅ ${map.size} materiais carregados de ${linhasLidas} linhas. 90547?`, map.has('90547'));
        } catch (e) {
            console.warn('⚠️ Posição de estoque indisponível:', e.message);
            this.materiaisMap = new Map();
        }
    },

    aoDigitarCodigo(input, idx) {
        input.classList.remove('input-erro', 'input-ok');
    },

    async aoSairCodigo(input, idx) {
        const cod = String(input.value || '').trim().replace(/[^0-9]/g, '');
        input.value = cod;
        const it = this.itens[idx];
        if (!it) return;
        it.codigo = cod;

        if (!cod) {
            it.descricao = '';
            it.unidade = '';
            const row = input.closest('tr');
            const descInput = row.querySelector('.input-descricao');
            const undInput = row.querySelector('.input-unidade');
            if (descInput) descInput.value = '';
            if (undInput) undInput.value = '';
            this.marcarDuplicado(input, false);
            this.marcarSujo();
            return;
        }

        if (!this.materiaisMap || this.materiaisMap.size === 0) await this.carregarCodigosValidos();

        // Verifica duplicado PRIMEIRO
        const duplicado = this.codigoDuplicado(cod, idx);

        const mat = this.materiaisMap?.get(cod);
        if (!mat) {
            input.classList.add('input-erro');
            SitaHelpers.toast(`❌ Código ${cod} não existe na posição de estoque`, 'erro');
            return;
        }

        it.descricao = mat.descricao || '';
        it.unidade = mat.unidade || 'UN';
        const row = input.closest('tr');
        const descInput = row.querySelector('.input-descricao');
        const undInput = row.querySelector('.input-unidade');
        if (descInput) descInput.value = it.descricao;
        if (undInput) undInput.value = it.unidade;

        if (duplicado) {
            this.marcarDuplicado(input, true);
            SitaHelpers.toast(`⚠️ Código ${cod} já está na lista (duplicado)`, 'aviso');
        } else {
            this.marcarDuplicado(input, false);
            input.classList.add('input-ok');
            setTimeout(() => input.classList.remove('input-ok'), 800);
        }
        this.marcarSujo();
    },

    aoEditarCampo(idx, campo, valor) {
        const it = this.itens[idx];
        if (!it) return;
        it[campo] = valor;
        this.marcarSujo();
    },

    adicionarLinha() { this.adicionarLinhaSemRerender(); },

    adicionarLinhaSemRerender() {
        const novo = {
            id: null,
            codigo: '', descricao: '', unidade: '',
            qtd_programada: 0, qtd_aditivo_saida: 0, qtd_aditivo_campo: 0,
            qtd_separada: 0, qtd_falta: 0, qtd_expedida: 0, qtd_aplicada: 0, qtd_devolvida: 0,
            status_item: 'OK'
        };
        this.itens.push(novo);
        const idx = this.itens.length - 1;

        const tbody = document.getElementById('e2Body');
        if (tbody.querySelector('td[colspan]')) tbody.innerHTML = '';

        const tr = document.createElement('tr');
        tr.dataset.idx = idx;
        tr.innerHTML = `
            <td class="text-center text-muted">${idx + 1}</td>
            <td><input type="text" class="input-tabela" value="" oninput="Etapa2.aoDigitarCodigo(this, ${idx})" onblur="Etapa2.aoSairCodigo(this, ${idx})"></td>
            <td><input type="text" class="input-tabela input-descricao" value="" readonly></td>
            <td><input type="text" class="input-tabela input-unidade text-center" value="" readonly></td>
            <td><input type="number" class="input-tabela num" value="0" step="any" min="0" oninput="Etapa2.aoEditarCampo(${idx}, 'qtd_programada', parseFloat(this.value)||0)"></td>
            <td><input type="number" class="input-tabela num" value="0" step="any" min="0" oninput="Etapa2.aoEditarCampo(${idx}, 'qtd_aditivo_saida', parseFloat(this.value)||0)"></td>
            <td><input type="number" class="input-tabela num" value="0" step="any" min="0" oninput="Etapa2.aoEditarCampo(${idx}, 'qtd_aditivo_campo', parseFloat(this.value)||0)"></td>
            <td><input type="number" class="input-tabela num" value="0" step="any" min="0" oninput="Etapa2.aoEditarCampo(${idx}, 'qtd_separada', parseFloat(this.value)||0)"></td>
            <td><input type="number" class="input-tabela num" value="0" step="any" min="0" oninput="Etapa2.aoEditarCampo(${idx}, 'qtd_aplicada', parseFloat(this.value)||0)"></td>
            <td><input type="number" class="input-tabela num" value="0" step="any" min="0" oninput="Etapa2.aoEditarCampo(${idx}, 'qtd_devolvida', parseFloat(this.value)||0)"></td>
            <td><input type="number" class="input-tabela num" value="0" step="any" min="0" oninput="Etapa2.aoEditarCampo(${idx}, 'qtd_falta', parseFloat(this.value)||0)"></td>
            <td><button class="btn-remove-item" onclick="Etapa2.removerItemPorIdx(${idx})" title="Remover">🗑</button></td>
        `;
        tbody.appendChild(tr);

        setTimeout(() => {
            const inp = tr.querySelector('.input-tabela');
            if (inp) inp.focus();
        }, 30);

        document.getElementById('e2Info').textContent = `${this.itens.length} item(ns)`;
        this.configurarNavegacaoTeclado();
        this.configurarPasteEmMassa();
        this.marcarSujo();
    },

    removerItemPorIdx(idx) {
        const it = this.itens[idx];
        if (!it) return;
        if (!confirm(`Remover item "${it.codigo || '(sem código)'}"?`)) return;
        if (it.id) this.itensRemovidos.push(it.id);
        this.itens.splice(idx, 1);
        this.renderItens();
        this.marcarSujo();
    },

    configurarNavegacaoTeclado() {
        const tbody = document.getElementById('e2Body');
        if (!tbody) return;
        tbody.querySelectorAll('input, select').forEach(el => {
            el.removeEventListener('keydown', Etapa2._handleTeclado);
            el.addEventListener('keydown', Etapa2._handleTeclado);
        });
    },

    _handleTeclado(e) {
        const key = e.key;
        const target = e.target;
        if (!target || target.readOnly || target.disabled) return;
        if (target.tagName !== 'INPUT' && target.tagName !== 'SELECT') return;

        if (key === 'Enter') {
            e.preventDefault();
            const row = target.closest('tr');
            const nextRow = row.nextElementSibling;
            if (nextRow) {
                const cellIdx = Array.from(row.children).indexOf(target.closest('td'));
                const nextInput = nextRow.children[cellIdx]?.querySelector('input, select');
                if (nextInput) { nextInput.focus(); nextInput.select?.(); return; }
            }
            Etapa2.adicionarLinhaSemRerender();
            return;
        }

        if (key === 'ArrowLeft' || key === 'ArrowRight') {
            if (target.tagName === 'INPUT') {
                try {
                    const start = target.selectionStart, end = target.selectionEnd, len = (target.value || '').length;
                    if (key === 'ArrowLeft' && start > 0) return;
                    if (key === 'ArrowRight' && end < len) return;
                } catch (_) {}
            }
            e.preventDefault();
            const row = target.closest('tr');
            const editaveis = Array.from(row.querySelectorAll('input:not([readonly]):not([disabled]), select:not([disabled])'));
            const idx = editaveis.indexOf(target);
            if (idx === -1) return;
            const next = editaveis[idx + (key === 'ArrowRight' ? 1 : -1)];
            if (next) { next.focus(); next.select?.(); }
            return;
        }

        if (key === 'ArrowUp' || key === 'ArrowDown') {
            e.preventDefault();
            const row = target.closest('tr');
            const cellIdx = Array.from(row.children).indexOf(target.closest('td'));
            const targetRow = key === 'ArrowUp' ? row.previousElementSibling : row.nextElementSibling;
            if (targetRow) {
                const nextInput = targetRow.children[cellIdx]?.querySelector('input, select');
                if (nextInput) { nextInput.focus(); nextInput.select?.(); }
            }
            return;
        }
    },

    configurarPasteEmMassa() {
        const tbody = document.getElementById('e2Body');
        if (!tbody) return;
        tbody.querySelectorAll('input').forEach(inp => {
            if (inp._pasteOk) return;
            inp._pasteOk = true;
            inp.addEventListener('paste', Etapa2._handlePasteMassa);
        });
    },

    _handlePasteMassa(e) {
        const target = e.target;
        if (!target || target.readOnly) return;
        const dados = e.clipboardData || window.clipboardData;
        if (!dados) return;
        const texto = dados.getData('text/plain');
        if (!texto || texto.trim() === '') return;
        const linhas = texto.split('\n').filter(l => l.trim() !== '');
        if (linhas.length <= 1) return;
        e.preventDefault();
        Etapa2._aplicarPaste(linhas, target);
    },

    _aplicarPaste(linhas, elementoAlvo) {
        const rowAlvo = elementoAlvo.closest('tr');
        const colIdx = Array.from(rowAlvo.children).indexOf(elementoAlvo.closest('td'));
        const mapColToField = { 1:'codigo', 4:'qtd_programada', 5:'qtd_aditivo_saida', 6:'qtd_aditivo_campo', 7:'qtd_separada', 8:'qtd_aplicada', 9:'qtd_devolvida', 10:'qtd_falta' };
        const campo = mapColToField[colIdx];
        if (!campo) { alert('Cole em uma coluna editável'); return; }

        let idxRow = Array.from(document.querySelectorAll('#e2Body tr')).indexOf(rowAlvo);
        if (elementoAlvo.value.trim() !== '') idxRow++;

        let duplicados = [];
        for (let i = 0; i < linhas.length; i++) {
            const valor = linhas[i].trim();
            if (!valor) continue;
            while (idxRow + i >= this.itens.length) {
                this.itens.push({
                    id: null, codigo: '', descricao: '', unidade: '',
                    qtd_programada: 0, qtd_aditivo_saida: 0, qtd_aditivo_campo: 0,
                    qtd_separada: 0, qtd_falta: 0, qtd_expedida: 0, qtd_aplicada: 0, qtd_devolvida: 0,
                    status_item: 'OK'
                });
            }
            const it = this.itens[idxRow + i];
            if (campo === 'codigo') {
                const cod = valor.replace(/[^0-9]/g, '');
                if (this.codigoDuplicado(cod, idxRow + i)) duplicados.push(cod);
                it.codigo = cod;
                const mat = this.materiaisMap?.get(it.codigo);
                if (mat) { it.descricao = mat.descricao; it.unidade = mat.unidade; }
            } else {
                const num = parseFloat(valor.replace(',', '.').replace(/[^\d.-]/g, ''));
                it[campo] = isNaN(num) ? 0 : num;
            }
        }
        this.renderItens();
        this.marcarSujo();

        if (duplicados.length > 0) {
            SitaHelpers.toast(`⚠️ ${duplicados.length} código(s) duplicado(s) colado(s): ${duplicados.join(', ')}`, 'aviso');
        } else {
            SitaHelpers.toast(`✅ ${linhas.length} valor(es) colados`, 'sucesso');
        }
    },

    inicializarPopup() {
        let popup = document.getElementById('e2PopupDesc');
        if (!popup) {
            popup = document.createElement('div');
            popup.id = 'e2PopupDesc';
            popup.className = 'e2-popup-desc';
            document.body.appendChild(popup);
        }
        this.popupEl = popup;
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.input-tabela') && !e.target.closest('.e2-popup-desc')) this.fecharPopup();
        });
    },

    mostrarPopup(input) {
        const descricao = input.value.trim();
        if (!descricao) return;
        const rect = input.getBoundingClientRect();
        const popup = this.popupEl;
        popup.textContent = descricao;
        popup.style.left = Math.min(rect.left, window.innerWidth - 420) + 'px';
        popup.style.top = (rect.bottom + window.scrollY + 6) + 'px';
        popup.style.display = 'block';
    },

    fecharPopup() { if (this.popupEl) this.popupEl.style.display = 'none'; },

    renderBulkActions() {
        const cont = document.getElementById('e2BulkActions');
        if (!cont) return;
        if (this.doc.etapa_atual !== 2) { cont.innerHTML = ''; return; }
        cont.innerHTML = `
            <span class="bulk-title">⚡ Ações em Massa</span>
            <div class="bulk-row"><label>QTD:</label><input type="number" id="e2BulkQtd" step="any" min="0" placeholder="0"><button class="btn-filtrar btn-sm" onclick="Etapa2.aplicarBulk('qtd_programada', 'e2BulkQtd')">Aplicar</button></div>
            <div class="bulk-row"><label>Separada:</label><input type="number" id="e2BulkSeparada" step="any" min="0" placeholder="0"><button class="btn-filtrar btn-sm" onclick="Etapa2.aplicarBulk('qtd_separada', 'e2BulkSeparada')">Aplicar</button></div>
            <div class="bulk-row"><label>Aplicada:</label><input type="number" id="e2BulkAplicada" step="any" min="0" placeholder="0"><button class="btn-filtrar btn-sm" onclick="Etapa2.aplicarBulk('qtd_aplicada', 'e2BulkAplicada')">Aplicar</button></div>
            <button class="btn-limpar-filtros btn-sm" onclick="Etapa2.limparQtds()">🧹 Limpar Qtds</button>
        `;
    },

    aplicarBulk(campo, inputId) {
        const val = parseFloat(document.getElementById(inputId)?.value);
        if (isNaN(val)) { alert('Digite um valor'); return; }
        if (!confirm(`Aplicar ${val} em todos os itens?`)) return;
        this.itens.forEach(it => { it[campo] = val; });
        this.renderItens();
        this.marcarSujo();
    },

    limparQtds() {
        if (!confirm('Limpar todas as quantidades?')) return;
        this.itens.forEach(it => {
            it.qtd_programada = 0; it.qtd_separada = 0; it.qtd_aplicada = 0; it.qtd_devolvida = 0; it.qtd_falta = 0;
        });
        this.renderItens();
        this.marcarSujo();
    },

    async importarExcel(event) {
        const file = event.target.files && event.target.files[0];
        event.target.value = '';
        if (!file) return;
        if (typeof XLSX === 'undefined') { alert('❌ Biblioteca de Excel não carregada.'); return; }
        try {
            const arrayBuffer = await file.arrayBuffer();
            const workbook = XLSX.read(arrayBuffer, { type: 'array', cellDates: false });
            let sheetName = workbook.SheetNames.find(n => {
                const norm = n.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
                return norm.includes('MGM') || norm.includes('FORM');
            }) || workbook.SheetNames[0];
            const sheet = workbook.Sheets[sheetName];
            const raw = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '', raw: false });
            if (!raw || raw.length < 3) { alert('❌ Planilha vazia.'); return; }

            const norm = (v) => String(v || '').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Z0-9]/g, '');
            const cabecalho = this.extrairCabecalho(raw, norm);
            if (cabecalho.encarregado) {
                const sel = document.getElementById('e2Encarregado');
                const enc = ENCARREGADOS_SITA.find(e => e.nome.toUpperCase().includes(cabecalho.encarregado.toUpperCase()));
                if (enc) { sel.value = enc.nome; this.aoMudarEncarregado(); }
            }
            this.marcarSujo();

            let headerRow = -1, headerNorm = [];
            for (let i = 0; i < Math.min(raw.length, 20); i++) {
                const rn = (raw[i] || []).map(c => norm(c));
                if (rn.some(h => h === 'CODIGO' || h.startsWith('CODIGO'))) { headerRow = i; headerNorm = rn; break; }
            }
            if (headerRow === -1) { alert('❌ Cabeçalho (CÓDIGO) não encontrado.'); return; }

            const findCol = (preds) => { for (const p of preds) { const i = headerNorm.findIndex(h => p(h)); if (i !== -1) return i; } return -1; };
            const col = {
                codigo: findCol([h => h === 'CODIGO', h => h.startsWith('CODIGO')]),
                descricao: findCol([h => h.startsWith('DESCRI')]),
                unidade: findCol([h => h === 'UNIDADE', h => h.startsWith('UNIDADE'), h => h === 'UND', h => h === 'UN']),
                rma: findCol([h => h.includes('RMA')]),
                separada: findCol([h => h.includes('SEPARADA')]),
                aplicada: findCol([h => h.includes('APLICADA')]),
                aditivoSaida: findCol([h => h.includes('ADITIVO') && (h.includes('SAIDA') || h.includes('SA'))]),
                aditivoCampo: findCol([h => h.includes('ADITIVO') && h.includes('CAMPO')]),
                dma: findCol([h => h.includes('DMA') && !h.includes('SUCATA')]),
                pendente: findCol([h => h.includes('PENDENTE')])
            };
            if (col.codigo === -1) col.codigo = 1;

            const parseNum = (v) => { if (v === undefined || v === null || v === '') return 0; if (typeof v === 'number') return v; const n = parseFloat(String(v).replace(',', '.').replace(/[^\d.-]/g, '')); return isNaN(n) ? 0 : n; };

            let adicionados = 0;
            let duplicados = [];
            for (let i = headerRow + 1; i < raw.length; i++) {
                const row = raw[i] || [];
                const codRaw = String(row[col.codigo] || '').trim();
                if (!codRaw || norm(codRaw) === 'CODIGO') continue;
                const cod = codRaw.replace(/[^0-9]/g, '');
                if (!cod) continue;
                if (this.codigoDuplicado(cod, -1)) duplicados.push(cod);
                this.itens.push({
                    id: null,
                    codigo: cod,
                    descricao: col.descricao !== -1 ? String(row[col.descricao] || '').trim() : '',
                    unidade: col.unidade !== -1 ? String(row[col.unidade] || '').trim() : '',
                    qtd_programada: col.rma !== -1 ? parseNum(row[col.rma]) : 0,
                    qtd_separada: col.separada !== -1 ? parseNum(row[col.separada]) : 0,
                    qtd_aplicada: col.aplicada !== -1 ? parseNum(row[col.aplicada]) : 0,
                    qtd_aditivo_saida: col.aditivoSaida !== -1 ? parseNum(row[col.aditivoSaida]) : 0,
                    qtd_aditivo_campo: col.aditivoCampo !== -1 ? parseNum(row[col.aditivoCampo]) : 0,
                    qtd_devolvida: col.dma !== -1 ? parseNum(row[col.dma]) : 0,
                    qtd_falta: col.pendente !== -1 ? parseNum(row[col.pendente]) : 0,
                    status_item: 'OK'
                });
                adicionados++;
            }
            this.renderItens();
            this.marcarSujo();

            let msg = `✅ ${adicionados} itens importados. Clique em "Salvar Lista" para persistir.`;
            if (duplicados.length > 0) msg += `\n⚠️ ${duplicados.length} duplicado(s): ${duplicados.join(', ')}`;
            alert(msg);
        } catch (e) { console.error(e); alert('❌ Erro ao importar: ' + e.message); }
    },

    extrairCabecalho(raw, norm) {
        const res = {};
        const isRotulo = (v) => /SEPARADOR|ENCARREGADO|CAMINHAO|PROGRAMACAO|OBRA|MATRICULA|CONFERIDO|EXPEDICAO|OBS/.test(norm(v));
        const isCabecalho = (v) => /^(ITEM|CODIGO|DESCRICAO|UNIDADE|ADITIVO|QTDRMA|QTDSEPARADA|QTDAPLICADA|QTDDMA|QTDPENDENTE)/.test(norm(v));
        for (let i = 0; i < Math.min(raw.length, 5); i++) {
            const row = raw[i] || [];
            for (let c = 0; c < row.length; c++) {
                const cel = String(row[c] || '').trim();
                const celN = norm(cel);
                if (celN.includes('ENCARREGADO') && !res.encarregado) res.encarregado = this._proxValor(row, c, isRotulo, isCabecalho);
                if (celN.includes('CAMINHAO') && !res.caminhao) res.caminhao = this._proxValor(row, c, isRotulo, isCabecalho);
                if (celN.includes('NROBRA') || celN.includes('NUMOBRA')) {
                    const v = this._proxValor(row, c, isRotulo, isCabecalho);
                    if (v && /^\d+$/.test(v)) res.obra = v;
                }
            }
        }
        return res;
    },

    _proxValor(row, colIdx, isRotulo, isCabecalho) {
        for (let d = 1; d <= 3; d++) {
            const v = String(row[colIdx + d] || '').trim();
            if (v && !isRotulo(v) && !isCabecalho(v)) return v;
        }
        return '';
    },

    async compararOrcamento(btn) {
        if (this.itens.length === 0) { alert('Adicione itens antes de comparar.'); return; }
        if (this.sujo) {
            if (!confirm('Você tem alterações não salvas. Deseja salvar antes de comparar?')) return;
            await this.salvarLista();
        }
        const rotulo = btn.textContent;
        btn.disabled = true;
        btn.textContent = '⏳ Comparando...';
        try {
            const resp = await SitaAPI._fetch(`/api/documentos/${this.doc.numero}/comparar-orcamento`, { method: 'POST' });
            await this.recarregar();
            this.renderAvisoComparacao(resp.resumo);
            const r = resp.resumo;
            SitaHelpers.toast(`📊 Comparado: ${r.ok} OK, ${r.excede} excedem, ${r.fora} aditivo(s)`, 'sucesso');
        } catch (e) { alert(e.message); }
        finally { btn.disabled = false; btn.textContent = rotulo; }
    },

    renderAvisoComparacao(r) {
        const av = document.getElementById('e2Aviso');
        if (!av) return;
        av.innerHTML = `
            <div class="e2-resumo">
                <strong>📊 Comparação com orçamento:</strong>
                <span class="badge-status badge-ok">✓ ${r.ok} OK</span>
                <span class="badge-status badge-excede">⚠ ${r.excede} excedem</span>
                <span class="badge-status badge-fora">➕ ${r.fora} aditivo(s)</span>
            </div>
        `;
    },

    renderSubetapas() {
        const cont = document.getElementById('e2Subetapas');
        if (!cont) return;
        const subs = (this.doc.subetapas || []).filter(s => s.etapa === 2 && (SITA_CONFIG.SUBETAPAS[2] || []).some(x => x.codigo === s.codigo));
        if (subs.length === 0) { cont.innerHTML = ''; return; }
        cont.innerHTML = `
            <h4 class="subtitulo">⚙️ Subetapas</h4>
            ${subs.map(s => {
                const def = (SITA_CONFIG.SUBETAPAS[2] || []).find(x => x.codigo === s.codigo);
                const label = def?.label || s.codigo;
                return `
                    <div class="subetapa ${s.concluida ? 'ok' : ''}">
                        <input type="checkbox" ${s.concluida ? 'checked' : ''} disabled title="Marcada automaticamente ao comparar com o orçamento">
                        <span class="subetapa-label">${label}</span>
                        ${s.concluida ? `<span class="subetapa-meta">✓ ${s.concluida_por}</span>` : ''}
                    </div>
                `;
            }).join('')}
        `;
    },

    async toggleSubetapa(codigo, marcar) {
        try {
            if (marcar) await SitaAPI.concluirSubetapa(this.doc.numero, codigo);
            else await SitaAPI.reabrirSubetapa(this.doc.numero, codigo);
            await this.recarregar();
        } catch (e) { alert(e.message); }
    },

    async salvarLista() {
        if (!this.sujo) return;

        const codigosVistos = new Set();
        const duplicados = [];
        for (const it of this.itens) {
            const cod = String(it.codigo || '').trim();
            if (!cod) continue;
            if (codigosVistos.has(cod)) duplicados.push(cod);
            codigosVistos.add(cod);
        }
        if (duplicados.length > 0) {
            const continuar = confirm(`⚠️ Existem códigos DUPLICADOS na lista:\n\n${duplicados.join(', ')}\n\nDeseja salvar mesmo assim?`);
            if (!continuar) return;
        }

        const cabecalho = {
            obra: this.doc.obra,
            data_programacao: this.doc.data_programacao,
            obs_inicial: document.getElementById('e2Observacao')?.value.trim() || '',
            encarregado: document.getElementById('e2Encarregado')?.value || '',
            matricula_encarregado: document.getElementById('e2Matricula')?.value || '',
            equipe_encarregado: document.getElementById('e2Equipe')?.value || ''
        };

        const itensParaEnviar = this.itens.map(it => ({
            id: it.id || null,
            codigo: it.codigo || '',
            descricao: it.descricao || '',
            unidade: it.unidade || '',
            qtd_programada: parseFloat(it.qtd_programada) || 0,
            qtd_aditivo_saida: parseFloat(it.qtd_aditivo_saida) || 0,
            qtd_aditivo_campo: parseFloat(it.qtd_aditivo_campo) || 0,
            qtd_separada: parseFloat(it.qtd_separada) || 0,
            qtd_falta: parseFloat(it.qtd_falta) || 0,
            qtd_expedida: parseFloat(it.qtd_expedida) || 0,
            qtd_aplicada: parseFloat(it.qtd_aplicada) || 0,
            qtd_devolvida: parseFloat(it.qtd_devolvida) || 0,
            status_item: it.status_item || 'OK',
            observacao: it.observacao || ''
        }));

        try {
            const btn = document.getElementById('e2BtnSalvar');
            if (btn) { btn.disabled = true; btn.textContent = '⏳ Salvando...'; }

            const resp = await SitaAPI.salvarTudoBulk(this.doc.numero, cabecalho, itensParaEnviar, this.itensRemovidos);

            SitaHelpers.toast(`✅ Lista salva! ${resp.atualizados || 0} atualizados, ${resp.criados || 0} criados, ${resp.removidos || 0} removidos.`, 'sucesso');

            await this.recarregar();
            this.limparSujo();
        } catch (e) {
            alert('❌ Erro ao salvar: ' + e.message);
        } finally {
            const btn = document.getElementById('e2BtnSalvar');
            if (btn) { btn.disabled = !this.sujo; btn.textContent = '💾 Salvar Lista'; }
        }
    },

    async recarregar() {
        const doc = await SitaAPI.buscar(this.doc.numero);
        this.doc = doc;
        this.itens = (doc.itens || []).map(x => ({ ...x }));
        this.itensRemovidos = [];
        this.renderItens();
        this.renderSubetapas();
        this.renderBulkActions();
    }
};

// ============================================================
// 14. ETAPA 3 — SEPARADO
// ============================================================
window.Etapa3 = {
    doc: null, itens: [], nomeUsuario: '',

    async render(container, docAtual) {
        this.doc = docAtual;
        this.itens = docAtual.itens || [];
        this.nomeUsuario = SitaAuth.nome();

        const tag = docAtual.tag || 'EM_SEPARACAO';
        const tagLabel = tag === 'SEPARADO' ? '✓ SEPARADO' : tag === 'AGUARDANDO_VALIDACAO' ? '🔔 AGUARDANDO VALIDAÇÃO DO BACKOFFICE' : '⏳ EM SEPARAÇÃO';
        const tagCls = tag === 'SEPARADO' ? 'tag-separado' : 'tag-em-separacao';

        const subs = (docAtual.subetapas || []).filter(s => s.etapa === 3 && s.codigo === 'ET3_DEVOLVER_LISTA_SISTEMA');
        const pendentes = subs.filter(s => !s.concluida && !s.ignorada);
        const podeAvancar = pendentes.length === 0;

        const caminhaoFormatado = SitaHelpers.formatarCaminhoesCSV(docAtual.caminhao);

        container.innerHTML = `
            <div class="e3-tag-wrap">
                <span class="e3-tag ${tagCls}">${tagLabel}</span>
                ${docAtual.separador ? `<span class="e3-sep">👷 Separador: <strong>${SitaHelpers.esc(docAtual.separador_nome || docAtual.separador)}</strong></span>` : ''}
                ${caminhaoFormatado ? `<span class="e3-sep">🚚 <strong>${caminhaoFormatado}</strong></span>` : '<span class="e3-sep">🚚 <em style="color:var(--texto-suave)">Caminhão definido na conferência</em></span>'}
            </div>

            <h3 class="etapa-titulo">Etapa 3 — ${tag === 'SEPARADO' ? 'Separado' : 'Em Separação'}</h3>

            ${SitaSolicitacao.html(docAtual)}
            <div class="sp-ferramentas">
                ${SitaSolicitacao.podeSolicitar() ? '<button type="button" class="sp-btn" data-acao="solicitar">➕ Solicitação adicional</button>' : ''}
                <button type="button" class="sp-btn" data-acao="comparar">📊 Comparar com Orçamento</button>
            </div>

            <div class="tabela-wrapper">
                <div class="table-responsive">
                    <table class="relatorio-tabela">
                        <thead>
                            <tr>
                                <th style="width:36px">#</th>
                                <th style="width:110px">Código</th>
                                <th>Descrição</th>
                                <th style="width:50px">UN</th>
                                <th style="width:80px">QTD Base</th>
                                <th style="width:80px">Aditivo Saída</th>
                                <th style="width:90px">Separada</th>
                                <th style="width:90px">Falta</th>
                                <th style="width:100px">Status</th>
                            </tr>
                        </thead>
                        <tbody id="e3Body"></tbody>
                    </table>
                </div>
            </div>

            <div class="e3-subetapas" id="e3Subetapas"></div>
            ${tag !== 'SEPARADO' && SitaHelpers.podeDespachar() ? `<button type="button" class="btn-filtrar" onclick="abrirSubSita('separacao.html', 'SITA · Separação')">📦 Preencher / validar na tela de Separação</button>` : ''}

            <div class="e3-footer">
                <button class="btn-filtrar btn-success" ${podeAvancar ? '' : 'disabled'} onclick="Etapa3.avancar()">➡️ Avançar para Conferência</button>
                ${!podeAvancar ? `<span class="e3-footer-hint">Conclua as subetapas obrigatórias.</span>` : ''}
            </div>
        `;

        this.renderItens();
        this.renderSubetapas();
        SitaSolicitacao.ligar(container, docAtual.numero, () => SitaDocumento.render());
    },

    renderItens() {
        const tbody = document.getElementById('e3Body');
        const arr = this.itens || [];
        if (arr.length === 0) {
            tbody.innerHTML = `<tr><td colspan="9" class="text-center text-muted" style="padding:1.5rem">Nenhum item.</td></tr>`;
            return;
        }
        tbody.innerHTML = arr.map((it, idx) => `
            <tr data-id="${it.id}">
                <td class="text-center text-muted">${idx + 1}</td>
                <td>${SitaHelpers.esc(it.codigo)}</td>
                <td>${SitaHelpers.esc(it.descricao)}</td>
                <td class="text-center">${SitaHelpers.esc(it.unidade)}</td>
                <td>${Number(it.qtd_programada) || 0}</td>
                <td>${Number(it.qtd_aditivo_saida) || 0}</td>
                <td>${Number(it.qtd_separada) || 0}</td>
                <td>${Number(it.qtd_falta) || 0}</td>
                <td>${SitaHelpers.badgeStatus(it.status_item)}</td>
            </tr>
        `).join('');
    },

    renderSubetapas() {
        const cont = document.getElementById('e3Subetapas');
        if (!cont) return;
        const subs = (this.doc.subetapas || []).filter(s => s.etapa === 3 && s.codigo === 'ET3_DEVOLVER_LISTA_SISTEMA');
        if (subs.length === 0) { cont.innerHTML = ''; return; }

        cont.innerHTML = `
            <h4 class="subtitulo">⚙️ Subetapas</h4>
            ${subs.map(s => `
                <div class="subetapa ${s.concluida ? 'ok' : ''} restrita">
                    <input type="checkbox" ${s.concluida ? 'checked' : ''} disabled>
                    <span class="subetapa-label">↩️ Separação devolvida e validada pelo backoffice — obrigatória</span>
                    ${s.concluida ? `<span class="subetapa-meta">✓ ${s.concluida_por}</span>` : '<span class="subetapa-restrita">🔒 Valide na tela de Separação</span>'}
                </div>
            `).join('')}
        `;
    },

    async avancar() {
        const subs = (this.doc.subetapas || []).filter(s => s.etapa === 3 && s.codigo === 'ET3_DEVOLVER_LISTA_SISTEMA');
        const pendentes = subs.filter(s => !s.concluida && !s.ignorada);
        if (pendentes.length > 0) { alert('Conclua as subetapas obrigatórias antes de avançar.'); return; }
        try { await SitaAPI.avancar(this.doc.numero); location.reload(); }
        catch (e) { alert(e.message); }
    },

    async recarregar() {
        const doc = await SitaAPI.buscar(this.doc.numero);
        this.doc = doc;
        this.itens = doc.itens || [];
        const cont = document.getElementById('tab-etapa');
        await this.render(cont, doc);
    }
};

document.addEventListener('click', e => {
    const alvo = e.target.closest('.input-descricao, .celula-descricao');
    if (alvo) return SitaHelpers.popupDescricao(alvo);
    const pop = document.getElementById('sitaPopupDesc');
    if (pop) pop.style.display = 'none';
});

// ============================================================
// 15. ETAPA 4 — CONFERÊNCIA (almoxarifado com fotos → pitstop, que expede)
// Também mostra, só para leitura, a conferência de obras já expedidas.
// ============================================================
window.Etapa4 = {
    doc: null, container: null, sel: new Set(),
    TIPOS: {
        ALMOXARIFADO: { titulo: '1️⃣ Almoxarifado', perfil: 'ALMOXARIFE' },
        PITSTOP: { titulo: '2️⃣ Pitstop', perfil: 'CONFERENTE' }
    },

    async render(container, docAtual) {
        this.doc = docAtual;
        this.container = container;
        this.caminhoesSelecionados = SitaHelpers.parseCaminhoesCSV(docAtual.caminhao);
        const esc = SitaHelpers.esc, naEtapa = docAtual.etapa_atual === 4 && docAtual.status !== 'ARQUIVADO';
        const almox = this.conf('ALMOXARIFADO'), pitstop = this.conf('PITSTOP');
        // os itens aparecem na parte que está sendo feita agora
        this.atual = almox?.status === 'CONCLUIDA' ? 'PITSTOP' : 'ALMOXARIFADO';
        const conf = this.conf(this.atual);
        this.editavel = naEtapa && conf?.status === 'EM_ANDAMENTO'
            && (SitaAuth.perfil() === 'GESTAO' || (SitaAuth.perfil() === this.TIPOS[this.atual].perfil && conf.matricula === String(SitaAuth.matricula())));
        const ids = new Set((docAtual.itens || []).map(i => i.id));
        this.sel = new Set([...this.sel].filter(id => this.editavel && ids.has(id)));

        container.innerHTML = `
            <h3 class="etapa-titulo">${naEtapa ? 'Etapa 4 — Conferência' : 'Conferência'}</h3>
            ${naEtapa ? `${SitaSolicitacao.html(docAtual)}
            <div class="sp-ferramentas">
                ${['BACKOFFICE', 'GESTAO'].includes(SitaAuth.perfil()) ? '<button type="button" class="sp-btn" data-acao="solicitar">➕ Solicitação adicional</button>' : ''}
                <button type="button" class="sp-btn" data-acao="comparar">📊 Comparar com Orçamento</button>
                <button type="button" class="sp-btn" data-conf="imprimir">🖨️ Imprimir ficha</button>
                ${(almox || pitstop) && SitaAuth.perfil() === 'GESTAO' ? '<button type="button" class="sp-btn perigo" data-conf="reabrir">🔄 Reabrir conferência</button>' : ''}
            </div>` : ''}
            ${this.secao('ALMOXARIFADO', almox, naEtapa)}
            ${this.secao('PITSTOP', pitstop, naEtapa)}
            ${this.errosHTML()}
        `;
        container.onclick = e => this.aoClicar(e);
        container.onchange = e => this.aoMudar(e);
        if (naEtapa) SitaSolicitacao.ligar(container, docAtual.numero, () => SitaDocumento.render());
    },

    // conferência que vale agora (as canceladas ficam só no histórico)
    conf(tipo) { return (this.doc.conferencias || []).find(c => c.tipo === tipo && c.status !== 'CANCELADA'); },

    secao(tipo, conf, naEtapa) {
        const esc = SitaHelpers.esc, t = this.TIPOS[tipo], meu = this.atual === tipo;
        const liberado = tipo === 'ALMOXARIFADO' || this.conf('ALMOXARIFADO')?.status === 'CONCLUIDA';
        const quando = v => SitaHelpers.dataHora(v);
        const situacao = !conf ? (liberado ? ['alerta', '⏳ Aguardando conferência'] : ['alerta', '🔒 Libera depois do almoxarifado'])
            : conf.status === 'CONCLUIDA' ? ['ok', `✅ Conferido por ${esc(conf.nome || conf.matricula)} · ${quando(conf.concluida_em)}`]
            : ['alerta', `🔍 Em conferência com ${esc(conf.nome || conf.matricula)} desde ${quando(conf.iniciada_em)}`];
        const podeIniciar = naEtapa && !conf && liberado && SitaSolicitacao.pode(t.perfil);
        return `<section class="conf-secao">
            <h4 class="subtitulo">${t.titulo}</h4>
            <div class="sp-aviso ${situacao[0]}">${situacao[1]}</div>
            ${SitaAssinatura.html(this.doc, tipo)}
            ${podeIniciar ? `<button type="button" class="sp-btn principal" data-conf="iniciar">▶️ Iniciar conferência</button>` : ''}
            ${meu && tipo === 'PITSTOP' && this.editavel ? this.caminhoesHTML() : ''}
            ${meu ? this.itensHTML(tipo) : ''}
        </section>`;
    },

    caminhoesHTML() {
        return `<div class="sp-ferramentas"><button type="button" class="sp-btn" data-conf="caminhoes">🚚 Selecionar caminhões</button>
            ${this.caminhoesSelecionados.length ? this.caminhoesSelecionados.map(p => `<span class="e4-chip">🚚 ${p}</span>`).join('') : '<span class="sp-dica">Nenhum caminhão selecionado.</span>'}</div>`;
    },

    // mesma regra do servidor: conferido = tudo que precisa de foto/marcação para a quantidade atual
    conferido(it, tipo) {
        const sep = Number(it.qtd_separada) || 0, igual = q => Math.abs((Number(q) || 0) - sep) < 0.001;
        const marcas = (this.doc.conferencia_itens || []).filter(m => m.item_id === it.id && m.tipo === tipo);
        const porUnidade = it.tipo_tombamento === 'TRANSFORMADOR' || it.tipo_tombamento === 'MEDIDOR';
        if (porUnidade && (this.doc.tombamentos || []).filter(t => t.item_id === it.id).length !== sep) return false;
        if (tipo === 'PITSTOP') return sep === 0 || marcas.some(m => m.status !== 'CANCELADA' && igual(m.quantidade));
        const tombs = (this.doc.tombamentos || []).filter(t => t.item_id === it.id);
        if (tombs.some(t => !this.fotoTomb(t))) return false;
        if (porUnidade) return true;
        return sep === 0 || marcas.some(m => m.foto_id && igual(m.quantidade));
    },
    // item que já tem a foto da quantidade atual não recebe outra (a de tombamento pode ter várias)
    temFoto(it) {
        const sep = Number(it.qtd_separada) || 0;
        return (this.doc.conferencia_itens || []).some(m => m.tipo === 'ALMOXARIFADO' && m.item_id === it.id && m.foto_id && Math.abs((Number(m.quantidade) || 0) - sep) < 0.001);
    },
    selecionavel(it) { return this.atual !== 'ALMOXARIFADO' || !this.temFoto(it); },
    fotoTomb(t) { return (this.doc.conferencia_fotos || []).filter(f => f.tombamento_id === t.id && f.tombamento === t.tombamento).pop(); },

    itensHTML(tipo) {
        const itens = this.doc.itens || [], conf = this.conf(tipo);
        if (!itens.length) return '<p class="sp-dica">Nenhum item.</p>';
        const feitos = itens.filter(i => this.conferido(i, tipo)).length;
        const almox = tipo === 'ALMOXARIFADO';
        const barra = this.editavel ? `<div class="sp-ferramentas conf-barra">
            <label class="sp-filtro"><input type="checkbox" data-conf="todos" ${this.sel.size === itens.length ? 'checked' : ''}> Selecionar todos</label>
            ${almox ? '' : '<button type="button" class="sp-btn" data-conf="conferir">✓ Conferido</button><button type="button" class="sp-btn" data-conf="incluir">➕ Incluir material</button>'}
            <label class="sp-btn">📷 Tirar foto<input type="file" accept="image/*" capture="environment" data-foto="itens" hidden></label><label class="sp-btn">🖼️ Galeria<input type="file" accept="image/*" data-foto="itens" hidden></label>
        </div>` : '';
        return `<p class="sp-dica">${conf ? `${feitos} de ${itens.length} itens conferidos` : `${itens.length} itens`}</p>${barra}<input type="search" class="sp-busca" data-busca placeholder="🔍 Buscar material (código ou descrição)" autocomplete="off">
            <div class="sp-itens">${itens.map((it, n) => this.cartao(it, n, tipo)).join('')}</div>
            ${this.editavel ? `<button type="button" class="sp-btn principal conf-concluir" data-conf="concluir">${almox ? '✅ Finalizar e assinar' : '🚚 Conferir, assinar e expedir'}</button>` : ''}`;
    },

    cartao(it, n, tipo) {
        const esc = SitaHelpers.esc, sep = Number(it.qtd_separada) || 0, pedido = (Number(it.qtd_programada) || 0) + (Number(it.qtd_aditivo_saida) || 0);
        const ok = !!this.conf(tipo) && this.conferido(it, tipo);
        // fotos do item, incluindo as de conferências canceladas (são registro do que foi visto)
        const fotos = [...new Set((this.doc.conferencia_itens || []).filter(m => m.item_id === it.id && m.foto_id).map(m => m.foto_id))];
        const porUnidade = it.tipo_tombamento === 'TRANSFORMADOR' || it.tipo_tombamento === 'MEDIDOR';
        const tombs = (this.doc.tombamentos || []).filter(t => t.item_id === it.id);
        const almox = tipo === 'ALMOXARIFADO', podeTomb = this.editavel;
        return `<article class="sp-item" data-item="${it.id}" data-estado="${ok ? (sep < pedido ? 'falta' : 'ok') : 'pendente'}">
            <div class="sp-item-topo">
                <label class="sp-filtro">${this.editavel && this.selecionavel(it) ? `<input type="checkbox" data-sel="${it.id}" ${this.sel.has(it.id) ? 'checked' : ''}>` : ''}
                    <span><span class="sp-desc">${esc(it.descricao)}</span><br><span class="sp-cod">${n + 1} · código ${esc(it.codigo)} · pedido ${pedido}</span></span></label>
                <div class="sp-pedido"><strong>${sep}</strong><span>separado ${esc(it.unidade)}</span></div>
            </div>
            <div class="sp-foto">
                ${fotos.map((id, i) => `<button type="button" class="sp-btn" data-ver="${id}">🖼️ Foto ${i + 1}</button>`).join('')}
                ${this.editavel ? `<button type="button" class="sp-btn" data-conf="ajuste" data-id="${it.id}">✏️ ${almox ? 'Apontar erro' : 'Quantidade'}</button>` : ''}
                ${this.editavel && !almox ? `<button type="button" class="sp-btn perigo" data-conf="excluir" data-id="${it.id}">🗑 Excluir</button>` : ''}
                <span class="sp-chip">${ok ? '✓ Conferido' : sep === 0 ? 'Em falta' : 'Pendente'}</span>
            </div>
            ${tombs.map(t => {
                const foto = this.fotoTomb(t);
                return `<div class="sp-slot"><div class="sp-slot-titulo">🏷️ ${esc(t.tombamento || '(sem número)')}${t.numero_serie ? ` · série ${esc(t.numero_serie)}` : ''}</div>
                    <div class="sp-foto">
                        <span class="sp-foto-estado ${foto ? 'ok' : ''}">${foto ? '📷 conferido' : almox ? '📷 falta a foto da conferência' : ''}</span>
                        ${t.foto_key ? `<button type="button" class="sp-btn" data-ver-sep="${t.id}">Foto da separação</button>` : ''}
                        ${foto ? `<button type="button" class="sp-btn" data-ver="${foto.id}">Foto da conferência</button>` : ''}
                        ${podeTomb ? `${almox ? `<label class="sp-btn">📷 Tirar foto<input type="file" accept="image/*" capture="environment" data-foto="${t.id}" hidden></label><label class="sp-btn">🖼️ Galeria<input type="file" accept="image/*" data-foto="${t.id}" hidden></label>` : ''}
                        <button type="button" class="sp-btn" data-conf="tomb-editar" data-id="${t.id}">✏️ Corrigir</button>
                        <button type="button" class="sp-btn perigo" data-conf="tomb-remover" data-id="${t.id}">Remover</button>` : ''}
                    </div></div>`;
            }).join('')}
            ${podeTomb && (porUnidade ? tombs.length < sep : it.tipo_tombamento === 'BOBINA') ? `<button type="button" class="sp-btn" data-conf="tomb-novo" data-id="${it.id}">➕ Tombamento</button>` : ''}
        </article>`;
    },

    errosHTML() {
        const esc = SitaHelpers.esc, erros = this.doc.erros_separacao || [];
        if (!erros.length) return '';
        return `<h4 class="subtitulo">⚠️ Erros de separação (${erros.length})</h4>${erros.map(x => `<div class="sp-aviso alerta">
            ${esc(x.codigo)} ${esc(x.descricao)} — informado ${x.qtd_informada}, encontrado ${x.qtd_encontrada}, ficou ${x.qtd_final} ${esc(x.unidade)}<br>
            Separador ${esc(x.separador || '—')} · apontado por ${esc(x.conferente_matricula)} (${esc(x.etapa_conferencia)}) · ${esc(x.observacao)}</div>`).join('')}`;
    },

    async aoMudar(e) {
        const el = e.target;
        if (el.dataset.sel) {
            this.sel[el.checked ? 'add' : 'delete'](+el.dataset.sel);
        } else if (el.dataset.conf === 'todos') {
            this.sel = new Set(el.checked ? this.doc.itens.filter(i => this.selecionavel(i)).map(i => i.id) : []);
            this.container.querySelectorAll('[data-sel]').forEach(c => { c.checked = el.checked; });
        } else if (el.dataset.foto && el.files[0]) {
            const alvo = el.dataset.foto === 'itens' ? { itens: [...this.sel].join(',') } : { tombamento: el.dataset.foto };
            const arquivo = el.files[0];
            el.value = '';
            if (alvo.itens === '') return alert('Selecione antes os itens que aparecem na foto.');
            let blob;
            try { blob = await SitaTombamentos.comprimir(arquivo); }
            catch (_) { return alert('Não consegui ler essa imagem. Use JPG ou PNG.'); }
            SitaHelpers.toast('⏳ Enviando foto...');
            await this.fazer(async () => {
                await SitaAPI.conferenciaFoto(this.doc.numero, this.atual, alvo, blob);
                if (alvo.itens) this.sel.clear();
                SitaHelpers.toast('Foto registrada.', 'sucesso');
            });
        }
    },

    // toda ação termina recarregando: a tela mostra o que ficou gravado
    async fazer(acao) {
        try { await acao(); } catch (e) { alert(e.message); }
        await this.recarregar();
    },

    aoClicar(e) {
        const el = e.target.closest('[data-conf], [data-ver], [data-ver-sep]');
        if (!el || el.matches('input')) return;
        const numero = this.doc.numero, id = +el.dataset.id;
        if (el.dataset.ver) return SitaTombamentos.abrirImagem(`/api/conferencias/fotos/${el.dataset.ver}`);
        if (el.dataset.verSep) return SitaTombamentos.verFoto(numero, el.dataset.verSep);
        const acao = el.dataset.conf;
        if (acao === 'imprimir') return SitaSeparacao.imprimir(this.doc);
        if (acao === 'caminhoes') return this.abrirModalCaminhoes();
        if (acao === 'iniciar') return this.fazer(() => SitaAPI.conferencia(numero, this.atual, 'iniciar'));
        if (acao === 'conferir') {
            if (!this.sel.size) return alert('Selecione os itens conferidos.');
            return this.fazer(async () => { await SitaAPI.conferencia(numero, this.atual, 'conferir', { itens: [...this.sel] }); this.sel.clear(); });
        }
        if (acao === 'ajuste') return this.ajustar(id);
        if (acao === 'incluir') return this.incluir();
        if (acao === 'excluir') {
            const it = this.doc.itens.find(i => i.id === id);
            const motivo = prompt(`Excluir ${it.codigo} ${it.descricao}?\n\nMotivo (fica registrado):`)?.trim();
            return motivo && this.fazer(() => SitaAPI.conferencia(numero, 'PITSTOP', 'excluir', { item_id: id, motivo }));
        }
        if (acao === 'reabrir') {
            const motivo = prompt('Motivo da reabertura (fica registrado):')?.trim();
            return motivo && this.fazer(() => SitaAPI.reabrirConferencia(numero, motivo));
        }
        if (acao === 'concluir') return this.concluir();
        const tomb = (this.doc.tombamentos || []).find(t => t.id === id);
        if (acao === 'tomb-remover') return confirm(`Remover o tombamento ${tomb.tombamento}?`) && this.fazer(() => SitaAPI.removerTombamento(numero, id));
        if (acao === 'tomb-editar' || acao === 'tomb-novo') {
            const item = this.doc.itens.find(i => i.id === (tomb ? tomb.item_id : id));
            const tombamento = prompt('Tombamento:', tomb?.tombamento || '')?.trim();
            if (!tombamento) return;
            const bobina = item.tipo_tombamento === 'BOBINA';
            const outro = prompt(bobina ? 'Quantidade na bobina:' : 'Número de série:', (bobina ? tomb?.quantidade : tomb?.numero_serie) || '')?.trim();
            if (!outro) return;
            const corpo = { item_id: item.id, tombamento, numero_serie: bobina ? '' : outro, quantidade: bobina ? Number(outro.replace(',', '.')) : 1 };
            return this.fazer(() => tomb ? SitaAPI.atualizarTombamento(numero, id, corpo) : SitaAPI.criarTombamento(numero, corpo));
        }
    },

    // caixa com campos; "enviar" devolve os valores e o erro do servidor aparece nela mesma
    formulario(titulo, corpo, enviar) {
        const m = document.createElement('div');
        m.className = 'assin-overlay';
        m.innerHTML = `<div class="assin-caixa" role="dialog" aria-modal="true" aria-label="${titulo}">
            <h3>${titulo}</h3>${corpo}
            <div class="assin-erro" role="alert"></div>
            <div class="assin-botoes"><button type="button" class="sp-btn" data-c="cancelar">Cancelar</button><button type="button" class="sp-btn principal" data-c="salvar">Salvar</button></div>
        </div>`;
        document.body.appendChild(m);
        const q = c => m.querySelector(`[data-c="${c}"]`);
        q('cancelar').onclick = () => m.remove();
        q('salvar').onclick = async () => {
            q('salvar').disabled = true;
            try {
                await enviar(c => q(c).value);
                m.remove();
                await this.recarregar();
            } catch (e) { m.querySelector('.assin-erro').textContent = e.message; q('salvar').disabled = false; }
        };
    },

    ajustar(itemId) {
        const esc = SitaHelpers.esc, it = this.doc.itens.find(i => i.id === itemId), sep = Number(it.qtd_separada) || 0;
        const almox = this.atual === 'ALMOXARIFADO';
        const numero = (rotulo, campo) => `<label>${rotulo}<input type="number" inputmode="decimal" step="any" min="0" data-c="${campo}" value="${sep}"></label>`;
        this.formulario(`✏️ ${esc(it.codigo)} · ${esc(it.descricao)}`, almox
            ? `<p class="sp-dica">O separador informou <strong>${sep} ${esc(it.unidade)}</strong>. Fica registrado como erro de separação.</p>
               ${numero('Quanto foi encontrado', 'encontrado')}${numero('Quantidade correta, já separada fisicamente', 'quantidade')}
               <label>O que aconteceu<input maxlength="200" data-c="obs"></label>`
            : `<p class="sp-dica">Programado: ${Number(it.qtd_programada) || 0} ${esc(it.unidade)}. O que passar disso sai como aditivo de saída.</p>
               ${numero('Quantidade que vai para a obra', 'quantidade')}<label>Observação (opcional)<input maxlength="200" data-c="obs"></label>`,
            valor => SitaAPI.conferencia(this.doc.numero, this.atual, 'ajuste', { item_id: itemId, quantidade: valor('quantidade'),
                encontrado: almox ? valor('encontrado') : undefined, observacao: valor('obs') }));
    },

    incluir() {
        this.formulario('➕ Incluir material (aditivo de saída)', `
            <label>Código<input inputmode="numeric" data-c="codigo"></label>
            ${SitaMateriais.campoDescricao()}
            <label>Quantidade<input type="number" inputmode="decimal" step="any" min="0" data-c="quantidade"></label>
            <label>Observação (opcional)<input maxlength="200" data-c="obs"></label>`,
            valor => SitaAPI.conferencia(this.doc.numero, 'PITSTOP', 'incluir', { codigo: valor('codigo').trim(), quantidade: Number(valor('quantidade')), motivo: valor('obs') }));
        const m = document.body.lastElementChild;
        SitaMateriais.ligar(m, m.querySelector('[data-c="codigo"]'));
        m.querySelector('.mat-desc').focus();
    },

    concluir() {
        const tipo = this.atual, faltam = this.doc.itens.filter(i => !this.conferido(i, tipo));
        if (faltam.length) return SitaSeparacao.popup('Falta conferir', faltam.map(i => ({ item_id: i.id, descricao: i.descricao, msg: tipo === 'ALMOXARIFADO' ? 'falta foto' : 'não conferido' })));
        if (tipo === 'PITSTOP' && !this.caminhoesSelecionados.length) return alert('Selecione ao menos 1 caminhão.');
        SitaAssinatura.abrir({
            titulo: `${tipo === 'PITSTOP' ? 'Expedir' : 'Concluir conferência da'} obra ${this.doc.obra}`,
            nome: SitaAuth.nome(),
            botao: tipo === 'PITSTOP' ? '🚚 Assinar e expedir' : '✅ Assinar e finalizar',
            salvar: async (nome, assinatura) => {
                await SitaAPI.conferencia(this.doc.numero, tipo, 'concluir', { nome, assinatura });
                await SitaDocumento.render();
            }
        });
    },

    // ===== MODAL DE CAMINHÕES =====
    abrirModalCaminhoes() {
        const antigo = document.getElementById('e4ModalCaminhoes');
        if (antigo) antigo.remove();

        const selecionados = new Set(this.caminhoesSelecionados);
        const lista = SitaHelpers.CAMINHOES;

        const modal = document.createElement('div');
        modal.id = 'e4ModalCaminhoes';
        modal.className = 'modal-overlay ativo';
        modal.innerHTML = `
            <div class="modal-box e4-modal-caminhoes">
                <div class="modal-head">
                    <h3>🚚 Selecionar Caminhões (${selecionados.size} selecionado(s))</h3>
                    <button class="btn-fechar" onclick="Etapa4.fecharModalCaminhoes()">✕</button>
                </div>
                <div class="modal-body">
                    <div class="e4-cam-busca">
                        <input type="text" id="e4CamBusca" placeholder="🔍 Filtrar placa..." oninput="Etapa4.filtrarCaminhoes(this.value)">
                    </div>
                    <div class="e4-cam-grid" id="e4CamGrid">
                        ${lista.map(p => `
                            <label class="e4-cam-item ${selecionados.has(p) ? 'selecionado' : ''}" data-placa="${p}">
                                <input type="checkbox" value="${p}" ${selecionados.has(p) ? 'checked' : ''} onchange="Etapa4.toggleCaminhao('${p}', this.checked)">
                                <span>${p}</span>
                            </label>
                        `).join('')}
                    </div>
                    <div class="e4-cam-resumo" id="e4CamResumo">
                        ${selecionados.size > 0
                            ? `Selecionados: <strong>${Array.from(selecionados).join(', ')}</strong>`
                            : 'Nenhum caminhão selecionado'}
                    </div>
                </div>
                <div class="modal-foot">
                    <button class="btn-limpar-filtros" onclick="Etapa4.fecharModalCaminhoes()">Cancelar</button>
                    <button class="btn-limpar-filtros" onclick="Etapa4.limparSelecaoCaminhoes()">🧹 Limpar</button>
                    <button class="btn-filtrar" onclick="Etapa4.aplicarCaminhoes()">💾 Aplicar Seleção</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        this._selecaoTemp = new Set(selecionados);
        setTimeout(() => document.getElementById('e4CamBusca')?.focus(), 100);
    },

    filtrarCaminhoes(termo) {
        const t = (termo || '').toUpperCase().trim();
        document.querySelectorAll('#e4CamGrid .e4-cam-item').forEach(el => {
            const placa = el.dataset.placa || '';
            el.style.display = (!t || placa.toUpperCase().includes(t)) ? '' : 'none';
        });
    },

    toggleCaminhao(placa, marcado) {
        if (!this._selecaoTemp) this._selecaoTemp = new Set();
        const el = document.querySelector(`#e4CamGrid .e4-cam-item[data-placa="${placa}"]`);
        if (marcado) {
            this._selecaoTemp.add(placa);
            if (el) el.classList.add('selecionado');
        } else {
            this._selecaoTemp.delete(placa);
            if (el) el.classList.remove('selecionado');
        }
        const resumo = document.getElementById('e4CamResumo');
        if (resumo) {
            resumo.innerHTML = this._selecaoTemp.size > 0
                ? `Selecionados: <strong>${Array.from(this._selecaoTemp).join(', ')}</strong>`
                : 'Nenhum caminhão selecionado';
        }
        const titulo = document.querySelector('#e4ModalCaminhoes .modal-head h3');
        if (titulo) titulo.textContent = `🚚 Selecionar Caminhões (${this._selecaoTemp.size} selecionado(s))`;
    },

    limparSelecaoCaminhoes() {
        this._selecaoTemp = new Set();
        document.querySelectorAll('#e4CamGrid .e4-cam-item').forEach(el => {
            el.classList.remove('selecionado');
            const cb = el.querySelector('input[type=checkbox]');
            if (cb) cb.checked = false;
        });
        const resumo = document.getElementById('e4CamResumo');
        if (resumo) resumo.textContent = 'Nenhum caminhão selecionado';
        const titulo = document.querySelector('#e4ModalCaminhoes .modal-head h3');
        if (titulo) titulo.textContent = `🚚 Selecionar Caminhões (0 selecionado(s))`;
    },

    async aplicarCaminhoes() {
        const arr = Array.from(this._selecaoTemp || []);
        if (arr.length === 0) {
            SitaHelpers.toast('Selecione ao menos 1 caminhão', 'aviso');
            return;
        }
        try {
            await SitaAPI.salvarCaminhoes(this.doc.numero, arr);
            this.fecharModalCaminhoes();
            await this.recarregar();
            SitaHelpers.toast(`✅ ${arr.length} caminhão(ões) salvo(s)`, 'sucesso');
        } catch (e) {
            alert('❌ ' + e.message);
        }
    },

    fecharModalCaminhoes() {
        document.getElementById('e4ModalCaminhoes')?.remove();
        this._selecaoTemp = null;
    },

    async recarregar() {
        const doc = await SitaAPI.buscar(this.doc.numero);
        SitaDocumento.docAtual = doc;
        SitaDocumento.renderTimeline();
        await this.render(this.container, doc);
    }
};

// ============================================================
// 16. ETAPA 5 — EXPEDIDO
// ============================================================
window.Etapa5 = {
    doc: null, itens: [],

    async render(container, docAtual) {
        this.doc = docAtual;
        this.itens = docAtual.itens || [];

        const caminhaoFormatado = SitaHelpers.formatarCaminhoesCSV(docAtual.caminhao);

        container.innerHTML = `
            <div class="e3-tag-wrap">
                <span class="e3-tag tag-expedido">🚚 EXPEDIDO</span>
                ${docAtual.separador ? `<span class="e3-sep">👷 Separador: <strong>${SitaHelpers.esc(docAtual.separador_nome || docAtual.separador)}</strong></span>` : ''}
            </div>

            <h3 class="etapa-titulo">Etapa 5 — Expedido</h3>
            <div class="sp-ferramentas"><button type="button" class="sp-btn" data-acao="comparar">📊 Comparar com Orçamento</button></div>

            <div class="mgm-cabecalho">
                <div class="mgm-cab-row">
                    <div class="mgm-cab-col">
                        <label>🚚 Caminhão</label>
                        <input type="text" id="e5Caminhao" value="${caminhaoFormatado}" readonly placeholder="Definido na conferência">
                    </div>
                    <div class="mgm-cab-col">
                        <label>📅 Data de Expedição</label>
                        <input type="text" id="e5DataExpedicao" value="${SitaHelpers.dataBR(docAtual.data_expedicao)}" readonly title="Preenchida pelo sistema quando o pitstop expede">
                    </div>
                </div>
            </div>

            <div class="tabela-wrapper">
                <div class="table-responsive">
                    <table class="relatorio-tabela">
                        <thead>
                            <tr>
                                <th style="width:36px">#</th>
                                <th style="width:110px">Código</th>
                                <th>Descrição</th>
                                <th style="width:50px">UN</th>
                                <th style="width:80px">QTD Base</th>
                                <th style="width:80px">Aditivo Saída</th>
                                <th style="width:80px">Aditivo Campo</th>
                                <th style="width:90px">Separada</th>
                                <th style="width:100px">Status</th>
                            </tr>
                        </thead>
                        <tbody id="e5Body"></tbody>
                    </table>
                </div>
            </div>

            <div class="e3-subetapas" id="e5Subetapas"></div>

            <div class="e3-footer">
                ${['ALMOXARIFE', 'GESTAO'].includes(String(SitaAuth.perfil()).toUpperCase())
                    ? '<button class="btn-filtrar btn-success" onclick="Etapa5.avancar()">↩️ Enviar para devolução</button>'
                    : '<span class="e3-footer-hint">Só o almoxarife envia a obra para devolução.</span>'}
            </div>
        `;

        this.renderItens();
        this.renderSubetapas();
        this.configurarCabecalho();
        SitaSolicitacao.ligar(container, docAtual.numero, () => SitaDocumento.render());
    },

    configurarCabecalho() {
        const el = document.getElementById('e5DataExpedicao');
        if (!el) return;
        el.addEventListener('change', async () => {
            try { await SitaAPI.atualizar(this.doc.numero, { data_expedicao: el.value }); }
            catch (e) { alert('Erro ao salvar: ' + e.message); }
        });
    },

    renderItens() {
        const tbody = document.getElementById('e5Body');
        const arr = this.itens || [];
        if (arr.length === 0) {
            tbody.innerHTML = `<tr><td colspan="9" class="text-center text-muted" style="padding:1.5rem">Nenhum item.</td></tr>`;
            return;
        }
        tbody.innerHTML = arr.map((it, idx) => `
            <tr>
                <td class="text-center text-muted">${idx + 1}</td>
                <td><input type="text" class="input-tabela" value="${it.codigo || ''}" readonly></td>
                <td class="celula-descricao" title="Clique para ver a descrição inteira">${SitaHelpers.esc(it.descricao)}</td>
                <td class="text-center"><strong>${SitaHelpers.esc(it.unidade) || '—'}</strong></td>
                <td><input type="number" class="input-tabela num" value="${it.qtd_programada || 0}" readonly></td>
                <td><input type="number" class="input-tabela num" value="${it.qtd_aditivo_saida || 0}" readonly></td>
                <td><input type="number" class="input-tabela num" value="${it.qtd_aditivo_campo || 0}" readonly></td>
                <td><input type="number" class="input-tabela num" value="${it.qtd_separada || 0}" readonly></td>
                <td>${SitaHelpers.badgeStatus(it.status_item)}</td>
            </tr>
        `).join('');
    },

    renderSubetapas() {
        const cont = document.getElementById('e5Subetapas');
        if (!cont) return;
        const subs = (this.doc.subetapas || []).filter(s => s.etapa === 5);
        if (subs.length === 0) { cont.innerHTML = ''; return; }

        const ehBackoffice = SitaHelpers.podeDespachar();

        cont.innerHTML = `
            <h4 class="subtitulo">⚙️ Subetapas</h4>
            ${subs.map(s => {
                const ignorada = s.ignorada === 1;
                const bloqueada = !ehBackoffice;
                return `
                    <div class="subetapa ${s.concluida ? 'ok' : ''} ${ignorada ? 'ignorada' : ''} ${bloqueada ? 'restrita' : ''}">
                        <input type="checkbox" ${s.concluida ? 'checked' : ''} ${bloqueada ? 'disabled' : ''}
                            onchange="Etapa5.toggleSubetapa('${s.codigo}', this.checked)">
                        <span class="subetapa-label">➕ Aditivo de campo (opcional)</span>
                        ${ignorada ? `<span class="subetapa-meta">⏭ Ignorada</span>` : ''}
                        ${s.concluida ? `<span class="subetapa-meta">✓ ${s.concluida_por}</span>` : ''}
                        ${bloqueada && !s.concluida ? `<span class="subetapa-restrita">🔒 Só backoffice</span>` : ''}
                        ${!ignorada && ehBackoffice ? `<button class="subetapa-btn" onclick="Etapa5.abrirModalAditivo()">Adicionar Aditivo</button>` : ''}
                        ${!s.concluida && !ignorada && ehBackoffice ? `<button class="subetapa-btn btn-ignorar" onclick="Etapa5.ignorar()">Não se aplica</button>` : ''}
                        ${ignorada ? `<button class="subetapa-btn btn-desfazer" onclick="Etapa5.reabrir('${s.codigo}')">Desfazer</button>` : ''}
                    </div>
                `;
            }).join('')}
        `;
    },

    async toggleSubetapa(codigo, marcar) {
        try {
            if (marcar) await SitaAPI.concluirSubetapa(this.doc.numero, codigo);
            else await SitaAPI.reabrirSubetapa(this.doc.numero, codigo);
            await this.recarregar();
        } catch (e) { alert(e.message); await this.recarregar(); }
    },

    async ignorar() {
        try { await SitaAPI.ignorarSubetapa(this.doc.numero, 'ET5_ADITIVO_CAMPO'); await this.recarregar(); }
        catch (e) { alert(e.message); }
    },

    async reabrir(codigo) {
        try { await SitaAPI.reabrirSubetapa(this.doc.numero, codigo); await this.recarregar(); }
        catch (e) { alert(e.message); }
    },

    abrirModalAditivo() {
        document.getElementById('e5ModalAditivo')?.remove();
        const modal = document.createElement('div');
        modal.id = 'e5ModalAditivo';
        modal.className = 'modal-overlay ativo';
        modal.innerHTML = `
            <div class="modal-box">
                <div class="modal-head">
                    <h3>➕ Aditivo de Campo</h3>
                    <button class="btn-fechar" onclick="document.getElementById('e5ModalAditivo').remove()">✕</button>
                </div>
                <div class="modal-body">
                    <div id="e5AditLinhas"></div>
                    <button type="button" class="sp-btn" onclick="Etapa5.aditivoLinha()">➕ Outro item</button>
                    <label>Foto do material separado *</label>
                    <label class="sp-dica">📷 Tirar foto agora<input type="file" id="e5AditFoto" accept="image/*" capture="environment"></label>
                    <label class="sp-dica">🖼️ Ou escolher da galeria<input type="file" id="e5AditFotoGaleria" accept="image/*"></label>
                    <p class="sp-dica">A foto vale para todos os itens do aditivo.</p>
                    <label>Observação</label>
                    <textarea id="e5AditObs" rows="2" placeholder="Opcional"></textarea>
                    <p class="sp-dica">Em seguida assinam quem entregou e quem recebeu o material.</p>
                </div>
                <div class="modal-foot">
                    <button class="btn-limpar-filtros" onclick="document.getElementById('e5ModalAditivo').remove()">Cancelar</button>
                    <button class="btn-filtrar" onclick="Etapa5.salvarAditivo()">✍️ Assinar e adicionar</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        this.aditivoLinha();
    },

    // uma linha por item: ao digitar o código aparece a descrição e a unidade
    aditivoLinha() {
        const lista = document.getElementById('e5AditLinhas');
        lista.insertAdjacentHTML('beforeend', `<div class="ad-linha"><div class="sp-qtd">
            <label>Código<input inputmode="numeric" class="ad-cod" placeholder="Ex: 90395"></label>
            ${SitaMateriais.campoDescricao()}
            <label>Quantidade<input type="number" inputmode="decimal" step="any" min="0" class="ad-qtd"></label>
            <button type="button" class="sp-btn perigo ad-tirar" title="Tirar este item">✕</button></div>
            <div class="ad-desc sp-dica"></div></div>`);
        const linha = lista.lastElementChild, cod = linha.querySelector('.ad-cod'), desc = linha.querySelector('.ad-desc');
        linha.querySelector('.ad-tirar').onclick = () => { if (lista.children.length > 1) linha.remove(); };
        cod.onchange = async () => {
            const c = cod.value.trim();
            desc.textContent = ''; desc.dataset.ok = '';
            if (!c) return;
            const noDoc = (this.doc.itens || []).find(i => String(i.codigo).trim() === c);
            if (noDoc) { desc.textContent = `${noDoc.descricao} · ${noDoc.unidade} (já na obra: soma)`; desc.dataset.ok = '1'; return; }
            desc.textContent = '⏳ Buscando...';
            try {
                const m = (await SitaAPI.descricaoMateriais([c])).data[c];
                desc.textContent = m ? `${m.descricao} · ${m.unidade}` : '❌ Código não encontrado no estoque';
                desc.dataset.ok = m ? '1' : '';
            } catch (e) { desc.textContent = '❌ ' + e.message; }
        };
        SitaMateriais.ligar(linha, cod);
        linha.querySelector('.mat-desc').focus();
    },

    async salvarAditivo() {
        const linhas = [...document.querySelectorAll('#e5AditLinhas .ad-linha')];
        const itens = linhas.map(l => ({ codigo: l.querySelector('.ad-cod').value.trim(), quantidade: parseFloat(l.querySelector('.ad-qtd').value), ok: l.querySelector('.ad-desc').dataset.ok === '1' }))
            .filter(i => i.codigo || i.quantidade);
        const observacao = document.getElementById('e5AditObs')?.value.trim();
        const arquivo = document.getElementById('e5AditFoto')?.files[0] || document.getElementById('e5AditFotoGaleria')?.files[0];
        if (!itens.length) { alert('Inclua ao menos um item.'); return; }
        if (itens.some(i => !i.codigo || !(i.quantidade > 0))) { alert('Cada item precisa de código e quantidade maior que zero.'); return; }
        if (itens.some(i => !i.ok)) { alert('Há código sem descrição (não encontrado ou ainda buscando). Confira os códigos.'); return; }
        if (!arquivo) { alert('Anexe a foto do material separado.'); return; }
        let foto;
        try {
            const blob = await SitaTombamentos.comprimir(arquivo);
            foto = await new Promise((ok, erro) => { const l = new FileReader(); l.onload = () => ok(l.result); l.onerror = erro; l.readAsDataURL(blob); });
        } catch (_) { alert('Não consegui ler essa imagem. Use JPG ou PNG.'); return; }
        const lote = itens.map(({ codigo, quantidade }) => ({ codigo, quantidade }));
        let entrega;
        SitaAssinatura.abrir({
            titulo: `Aditivo de campo (${lote.length} item(ns)): assinatura de quem ENTREGOU`,
            nome: SitaAuth.nome(),
            botao: 'Próximo: quem recebeu ➡️',
            salvar: async (nome, assinatura) => {
                entrega = { nome, assinatura };
                SitaAssinatura.abrir({
                    titulo: `Aditivo de campo (${lote.length} item(ns)): assinatura de quem RECEBEU`,
                    nome: '',
                    botao: '✅ Assinar e registrar',
                    salvar: async (nomeR, assinaturaR) => {
                        await SitaAPI.adicionarAditivoCampo(this.doc.numero, { itens: lote, observacao, foto, entrega, recebimento: { nome: nomeR, assinatura: assinaturaR } });
                        document.getElementById('e5ModalAditivo')?.remove();
                        await SitaDocumento.render();
                        alert(`✅ Aditivo de campo registrado (${lote.length} item(ns))`);
                    }
                });
            }
        });
    },

    async avancar() {
        try { await SitaAPI.avancar(this.doc.numero); location.reload(); }
        catch (e) { alert(e.message); }
    },

    async recarregar() {
        const doc = await SitaAPI.buscar(this.doc.numero);
        this.doc = doc;
        this.itens = doc.itens || [];
        const cont = document.getElementById('tab-etapa');
        await this.render(cont, doc);
    }
};

// ============================================================
// 17. ETAPA 6 — EM DEVOLUÇÃO
// 1) contagem física (almoxarife, com foto; assinam almoxarife e conferente)
// 2) aplicado em campo (o encarregado dita e assina na tela do almoxarife)
// O que não voltou e não foi aplicado vira "não devolvido" sozinho.
// ============================================================
window.Etapa6 = {
    doc: null, container: null, sel: new Set(),
    PARTES: {
        DEVOLUCAO: { rota: 'devolucao', titulo: '1️⃣ Contagem física (devolvido)', campo: 'qtd_devolvida', rotulo: 'devolvido', terceiro: 'conferente' },
        APLICADO: { rota: 'aplicado', titulo: '2️⃣ Aplicado em campo', campo: 'qtd_aplicada', rotulo: 'aplicado', terceiro: 'encarregado' }
    },

    conf(tipo) { return (this.doc.conferencias || []).find(c => c.tipo === tipo && c.status !== 'CANCELADA'); },
    expedido: it => (Number(it.qtd_separada) || 0) + (Number(it.qtd_aditivo_campo) || 0),
    naoDevolvido(it) { return Math.max(0, +(this.expedido(it) - (Number(it.qtd_devolvida) || 0) - (Number(it.qtd_aplicada) || 0)).toFixed(3)); },

    async render(container, docAtual) {
        this.doc = docAtual;
        this.container = container;
        const esc = SitaHelpers.esc, arquivado = docAtual.status === 'ARQUIVADO';
        const fisica = this.conf('DEVOLUCAO'), aplic = this.conf('APLICADO');
        this.atual = fisica?.status === 'CONCLUIDA' ? 'APLICADO' : 'DEVOLUCAO';
        const conf = this.conf(this.atual), perfil = String(SitaAuth.perfil()).toUpperCase();
        const ehAlmox = perfil === 'ALMOXARIFE' || perfil === 'GESTAO';
        this.editavel = !arquivado && conf?.status === 'EM_ANDAMENTO' && (perfil === 'GESTAO' || String(conf.matricula) === String(SitaAuth.matricula()));
        const ids = new Set((docAtual.itens || []).map(i => i.id));
        this.sel = new Set([...this.sel].filter(id => this.editavel && ids.has(id)));
        const fim = aplic?.status === 'CONCLUIDA';
        const [tagLabel, tagCls] = arquivado ? [docAtual.tag === 'CANCELADA' ? '🚫 CANCELADA' : '✅ ARQUIVADO', 'tag-arquivado'] : fim ? ['✅ DEVOLVIDO', 'tag-devolvido'] : fisica?.status === 'CONCLUIDA' ? ['⏳ PENDENTE APLICADO', 'tag-em-separacao'] : ['↩️ EM DEVOLUÇÃO', 'tag-devolvido'];
        const caminhao = SitaHelpers.formatarCaminhoesCSV(docAtual.caminhao);
        const comAplicado = this.doc.itens.filter(i => this.expedido(i) > 0);

        container.innerHTML = `
            <div class="e3-tag-wrap">
                <span class="e3-tag ${tagCls}">${tagLabel}</span>
                ${docAtual.data_devolucao_fisica ? `<span class="e3-sep">📅 Devolução física em <strong>${SitaHelpers.dataBR(docAtual.data_devolucao_fisica)}</strong></span>` : ''}
                ${caminhao ? `<span class="e3-sep">🚚 <strong>${caminhao}</strong></span>` : ''}
            </div>
            <h3 class="etapa-titulo">Etapa 6 — Em devolução</h3>
            ${arquivado ? `<div class="e4-confirmado-box"><div class="e4-confirmado-title">✅ Documento arquivado</div><div class="e4-confirmado-info">Todas as etapas foram concluídas. Este documento está apenas para consulta.</div></div>` : ''}
            ${this.secao('DEVOLUCAO', fisica, arquivado, ehAlmox)}
            ${this.secao('APLICADO', aplic, arquivado, ehAlmox)}
            ${comAplicado.length ? this.resumo(comAplicado) : ''}
            <div class="e3-subetapas" id="e6Subetapas"></div>
            ${this.rodape(fim, arquivado)}`;
        this.renderSubetapas();
        container.onclick = e => this.aoClicar(e);
        container.onchange = e => this.aoMudar(e);
    },

    secao(tipo, conf, arquivado, ehAlmox) {
        const esc = SitaHelpers.esc, p = this.PARTES[tipo], meu = this.atual === tipo;
        const liberado = tipo === 'DEVOLUCAO' || this.conf('DEVOLUCAO')?.status === 'CONCLUIDA';
        const quando = v => SitaHelpers.dataHora(v);
        const situacao = !conf ? (liberado ? ['alerta', '⏳ Aguardando início'] : ['alerta', '🔒 Libera depois da contagem física'])
            : conf.status === 'CONCLUIDA' ? ['ok', `✅ Concluído por ${esc(conf.nome || conf.matricula)} · ${quando(conf.concluida_em)}`]
            : ['alerta', `✍️ Em andamento com ${esc(conf.nome || conf.matricula)} desde ${quando(conf.iniciada_em)}`];
        const podeIniciar = !arquivado && !conf && liberado && ehAlmox && this.doc.etapa_atual === 6;
        return `<section class="conf-secao">
            <h4 class="subtitulo">${p.titulo}</h4>
            <div class="sp-aviso ${situacao[0]}">${situacao[1]}</div>
            ${tipo === 'APLICADO' && !liberado ? '' : this.assinaturas(tipo)}
            ${podeIniciar ? `<button type="button" class="sp-btn principal" data-dev="iniciar">▶️ Iniciar ${tipo === 'DEVOLUCAO' ? 'devolução' : 'aplicado'}</button>` : ''}
            ${meu && this.editavel ? this.itensHTML(tipo) : ''}
        </section>`;
    },

    assinaturas(tipo) {
        const a = SitaAssinatura.painelTipos(this.doc, [`${tipo}_ALMOXARIFE`, `${tipo}_${this.PARTES[tipo].terceiro.toUpperCase()}`]);
        return (a ? `<div class="assin-grid">${a}</div>` : '') + (tipo === 'APLICADO' ? SitaAssinatura.linkPendente(this.doc, 'ENCARREGADO') : '');
    },

    itensHTML(tipo) {
        const esc = SitaHelpers.esc, p = this.PARTES[tipo], conf = this.conf(tipo);
        const itens = this.doc.itens.filter(i => this.expedido(i) > 0);
        if (!itens.length) return '<p class="sp-dica">Nenhum item expedido.</p>';
        const registrado = it => (this.doc.conferencia_itens || []).some(m => m.conferencia_id === conf.id && m.item_id === it.id);
        const foto = tipo === 'DEVOLUCAO';
        return `<div class="sp-ferramentas conf-barra">
                ${foto ? `<label class="sp-filtro"><input type="checkbox" data-dev="todos"> Selecionar todos</label>` : ''}
                <button type="button" class="sp-btn" data-dev="zerar">0 nos vazios</button>
                <button type="button" class="sp-btn" data-dev="salvar">💾 Salvar quantidades</button>
                ${foto ? `<label class="sp-btn">📷 Tirar foto<input type="file" accept="image/*" capture="environment" data-dev-foto hidden></label><label class="sp-btn">🖼️ Galeria<input type="file" accept="image/*" data-dev-foto hidden></label>` : ''}
            </div>
            <input type="search" class="sp-busca" data-busca placeholder="🔍 Buscar material (código ou descrição)" autocomplete="off">
            <p class="sp-dica">${tipo === 'DEVOLUCAO' ? 'Anote o que está fisicamente no almoxarife. Quem tem quantidade devolvida precisa de foto.' : 'Lance o que o encarregado disser, mesmo que passe do expedido: a auditoria confere depois. O que sobrar vira não devolvido.'}</p>
            <div class="sp-itens">${itens.map((it, n) => {
                const exp = this.expedido(it), dev = Number(it.qtd_devolvida) || 0;
                const porUnidade = it.tipo_tombamento === 'TRANSFORMADOR' || it.tipo_tombamento === 'MEDIDOR';
                const tombs = foto ? (this.doc.tombamentos || []).filter(t => t.item_id === it.id) : [];
                const fotoTomb = t => (this.doc.conferencia_fotos || []).filter(f => f.conferencia_id === conf.id && f.tombamento_id === t.id).pop();
                const comFoto = tombs.filter(fotoTomb).length;
                const fotoItem = (this.doc.conferencia_itens || []).some(m => m.conferencia_id === conf.id && m.item_id === it.id && m.foto_id && Math.abs(m.quantidade - dev) < 0.001);
                const ok = registrado(it) && (!foto || !(dev > 0) || (porUnidade ? comFoto === dev : fotoItem && (it.tipo_tombamento !== 'BOBINA' || !tombs.length || comFoto > 0)));
                const fotos = [...new Set((this.doc.conferencia_itens || []).filter(m => m.item_id === it.id && m.foto_id && m.conferencia_id === conf.id).map(m => m.foto_id))];
                return `<article class="sp-item" data-item="${it.id}" data-estado="${ok ? 'ok' : 'pendente'}">
                    <div class="sp-item-topo">
                        <label class="sp-filtro">${foto && !porUnidade && !fotoItem ? `<input type="checkbox" data-sel="${it.id}" ${this.sel.has(it.id) ? 'checked' : ''}>` : ''}
                            <span><span class="sp-desc">${esc(it.descricao)}</span><br><span class="sp-cod">${n + 1} · código ${esc(it.codigo)} · expedido ${exp} ${esc(it.unidade)}${tipo === 'APLICADO' ? ` · devolvido ${Number(it.qtd_devolvida) || 0}` : ''}</span></span></label>
                        <div class="sp-pedido"><input type="number" inputmode="decimal" step="any" min="0"${foto ? ` max="${exp}"` : ''} data-q="${it.id}" aria-label="Quantidade ${p.rotulo}"
                            value="${registrado(it) ? Number(it[p.campo]) || 0 : ''}" placeholder="0"><span>${p.rotulo}${foto ? ` (máx. ${exp})` : ''}</span></div>
                    </div>
                    <div class="sp-foto">
                        ${fotos.map((id, i) => `<button type="button" class="sp-btn" data-ver="${id}">🖼️ Foto ${i + 1}</button>`).join('')}
                        <span class="sp-chip">${ok ? '✓ Registrado' : 'Pendente'}</span>
                    </div>
                    ${dev > 0 ? tombs.map(t => { const f = fotoTomb(t); return `<div class="sp-slot"><div class="sp-slot-titulo">🏷️ ${esc(t.tombamento)}${t.numero_serie ? ` · série ${esc(t.numero_serie)}` : ''}</div>
                        <div class="sp-foto"><span class="sp-foto-estado ${f ? 'ok' : ''}">${f ? '📷 devolvido' : '📷 falta a foto deste tombamento devolvido'}</span>
                        ${f ? `<button type="button" class="sp-btn" data-ver="${f.id}">Ver foto</button>` : ''}
                        <label class="sp-btn">📷 Tirar foto<input type="file" accept="image/*" capture="environment" data-dev-tomb="${t.id}" hidden></label><label class="sp-btn">🖼️ Galeria<input type="file" accept="image/*" data-dev-tomb="${t.id}" hidden></label></div></div>`; }).join('') : ''}
                </article>`;
            }).join('')}</div>
            <button type="button" class="sp-btn principal conf-concluir" data-dev="concluir">✍️ Finalizar e assinar</button>`;
    },

    // o que cada item teve; não devolvido = expedido − devolvido − aplicado
    resumo(itens) {
        const esc = SitaHelpers.esc, fisica = this.conf('DEVOLUCAO')?.status === 'CONCLUIDA', aplic = this.conf('APLICADO')?.status === 'CONCLUIDA';
        return `<h4 class="subtitulo">📋 Resumo por item</h4><div class="tabela-wrapper"><div class="table-responsive"><table class="relatorio-tabela">
            <thead><tr><th>Código</th><th>Descrição</th><th>UN</th><th>Expedido</th><th>Devolvido</th><th>Aplicado</th><th>Não devolvido</th></tr></thead>
            <tbody>${itens.map(it => { const nao = this.naoDevolvido(it); return `<tr><td>${esc(it.codigo)}</td><td>${esc(it.descricao)}</td><td>${esc(it.unidade)}</td><td>${this.expedido(it)}</td>
                <td>${fisica ? Number(it.qtd_devolvida) || 0 : '—'}</td><td>${aplic ? Number(it.qtd_aplicada) || 0 : '—'}</td>
                <td>${aplic ? `<span class="e6-nao-dev ${nao > 0 ? 'alerta' : 'zero'}">${nao}</span>` : '—'}</td></tr>`; }).join('')}</tbody></table></div></div>`;
    },

    rodape(fim, arquivado) {
        if (arquivado) return '<div class="e3-footer"><span class="text-success text-bold">✅ Documento arquivado</span></div>';
        const dma = (this.doc.subetapas || []).find(s => s.codigo === 'ET6_DEVOLUCAO_SISTEMICA')?.concluida;
        const pode = fim && dma && SitaHelpers.podeDespachar();
        return `<div class="e3-footer">
            ${fim ? '<button type="button" class="sp-btn" data-dev="comparar">📊 Comparar aplicado com orçamento</button>' : ''}
            <button class="btn-filtrar btn-success" ${pode ? '' : 'disabled'} data-dev="arquivar">📁 Concluir Documento (Arquivar)</button>
            ${pode ? '' : `<span class="e3-footer-hint">${!fim ? 'Conclua a devolução e o aplicado.' : !dma ? 'Registre o DMA.' : 'Apenas backoffice, almoxarife ou gestão arquivam.'}</span>`}
        </div>`;
    },

    renderSubetapas() {
        const cont = document.getElementById('e6Subetapas');
        const s = (this.doc.subetapas || []).find(x => x.codigo === 'ET6_DEVOLUCAO_SISTEMICA');
        if (!cont || !s) return;
        const arquivado = this.doc.status === 'ARQUIVADO', pode = SitaHelpers.podeDespachar() && !arquivado;
        cont.innerHTML = `<h4 class="subtitulo">⚙️ Subetapa</h4>
            <div class="subetapa ${s.concluida ? 'ok' : ''} ${pode ? '' : 'restrita'}">
                <input type="checkbox" ${s.concluida ? 'checked' : ''} ${pode ? '' : 'disabled'} onchange="Etapa6.toggleSubetapa('${s.codigo}', this.checked)">
                <span class="subetapa-label">🧾 Devolução sistêmica (DMA)</span>
                ${s.concluida ? `<span class="subetapa-meta">✓ ${SitaHelpers.esc(s.concluida_por)}</span>` : ''}
                ${!s.concluida && pode ? `<button class="subetapa-btn" onclick="Etapa6.abrirModalDMA()">Registrar DMA</button>` : ''}
                ${!pode && !s.concluida && !arquivado ? '<span class="subetapa-restrita">🔒 Só backoffice</span>' : ''}
            </div>`;
    },

    // quantidades digitadas na tela, de todos os itens
    quantidades() {
        return [...this.container.querySelectorAll('[data-q]')].filter(i => i.value !== '').map(i => ({ item_id: +i.dataset.q, quantidade: Number(i.value) }));
    },
    async salvarQuantidades() {
        const itens = this.quantidades();
        if (itens.length) await SitaAPI.devolucao(this.doc.numero, this.PARTES[this.atual].rota, 'quantidades', { itens });
    },

    async fazer(acao) {
        try { await acao(); } catch (e) { alert(e.message); }
        await this.recarregar();
    },

    async aoMudar(e) {
        const el = e.target;
        if (el.dataset.sel) this.sel[el.checked ? 'add' : 'delete'](+el.dataset.sel);
        else if (el.dataset.dev === 'todos') {
            this.container.querySelectorAll('[data-sel]').forEach(c => { c.checked = el.checked; el.checked ? this.sel.add(+c.dataset.sel) : this.sel.delete(+c.dataset.sel); });
        } else if (('devFoto' in el.dataset || el.dataset.devTomb) && el.files[0]) {
            const arquivo = el.files[0], alvo = el.dataset.devTomb ? { tombamento: el.dataset.devTomb } : { itens: [...this.sel].join(',') };
            el.value = '';
            if (!el.dataset.devTomb && !this.sel.size) return alert('Selecione antes os itens que aparecem na foto.');
            let blob;
            try { blob = await SitaTombamentos.comprimir(arquivo); }
            catch (_) { return alert('Não consegui ler essa imagem. Use JPG ou PNG.'); }
            SitaHelpers.toast('⏳ Enviando foto...');
            await this.fazer(async () => {
                await this.salvarQuantidades(); // a foto vale para a quantidade que está na tela
                await SitaAPI.devolucaoFoto(this.doc.numero, alvo, blob);
                this.sel.clear();
                SitaHelpers.toast('Foto registrada.', 'sucesso');
            });
        }
    },

    aoClicar(e) {
        const el = e.target.closest('[data-dev], [data-ver]');
        if (!el || el.matches('input')) return;
        const numero = this.doc.numero, rota = this.PARTES[this.atual].rota;
        if (el.dataset.ver) return SitaTombamentos.abrirImagem(`/api/conferencias/fotos/${el.dataset.ver}`);
        const acao = el.dataset.dev;
        if (acao === 'iniciar') return this.fazer(() => SitaAPI.devolucao(numero, rota, 'iniciar'));
        if (acao === 'zerar') {
            this.container.querySelectorAll('[data-q]').forEach(i => { if (i.value === '') i.value = 0; });
            return;
        }
        if (acao === 'salvar') return this.fazer(async () => { await this.salvarQuantidades(); SitaHelpers.toast('Quantidades salvas.', 'sucesso'); });
        if (acao === 'concluir') return this.concluir();
        if (acao === 'comparar') return this.comparar();
        if (acao === 'arquivar') return this.arquivar();
    },

    // duas assinaturas na mesma tela: almoxarife e, em seguida, conferente (contagem) ou encarregado (aplicado)
    async concluir() {
        try { await this.salvarQuantidades(); } catch (e) { return alert(e.message); }
        const tipo = this.atual, p = this.PARTES[tipo], numero = this.doc.numero;
        const terceiro = p.terceiro === 'conferente' ? 'CONFERENTE' : 'ENCARREGADO';
        SitaAssinatura.abrir({
            titulo: `${tipo === 'DEVOLUCAO' ? 'Devolução' : 'Aplicado'} da obra ${this.doc.obra}: assinatura do ALMOXARIFE`,
            nome: SitaAuth.nome(),
            botao: `Próximo: ${terceiro.toLowerCase()} ➡️`,
            salvar: async (nome, assinatura) => {
                const almoxarife = { nome, assinatura };
                SitaAssinatura.abrir({
                    titulo: `${tipo === 'DEVOLUCAO' ? 'Devolução' : 'Aplicado'} da obra ${this.doc.obra}: assinatura do ${terceiro}`,
                    nome: tipo === 'APLICADO' ? this.doc.encarregado || '' : '',
                    botao: '✅ Assinar e finalizar',
                    alternativa: tipo === 'APLICADO' ? {
                        rotulo: '🔗 Encarregado ausente: finalizar e gerar link',
                        fazer: async () => {
                            const r = await SitaAPI.devolucao(numero, p.rota, 'concluir', { almoxarife, encarregado_depois: true });
                            await SitaDocumento.render();
                            SitaAssinatura.mostrarLink(r.token, 'o encarregado', this.doc?.encarregado);
                        }
                    } : null,
                    salvar: async (nomeT, assinaturaT) => {
                        await SitaAPI.devolucao(numero, p.rota, 'concluir', { almoxarife, [p.terceiro]: { nome: nomeT, assinatura: assinaturaT } });
                        await SitaDocumento.render();
                    }
                });
            }
        });
    },

    // mesma comparação da lista, trocando o previsto pelo aplicado em campo
    async comparar() {
        try {
            const r = await SitaAPI._fetch(`/api/documentos/${this.doc.numero}/comparar-orcamento`, { method: 'POST', body: JSON.stringify({ base: 'APLICADO' }) });
            const nome = { OK: '✅ ok', EXCEDE: '⚠️ acima', FORA: '🚫 fora do previsto' };
            const cont = (campo) => ['OK', 'EXCEDE', 'FORA'].map(k => `${r.itens.filter(i => i[campo] === k).length} ${nome[k].slice(2)}`).join(', ');
            const linhas = r.itens.filter(i => i.status !== 'OK' || i.status_previsto !== 'OK').map(i =>
                `${i.codigo} ${i.descricao}\n   previsto ${i.previsto} · saiu ${i.expedido} (${nome[i.status_previsto]}) · aplicado ${i.aplicado} (${nome[i.status]})`);
            alert(`Visão pelo PREVISTO (o que saiu): ${cont('status_previsto')}\nVisão pelo APLICADO em campo: ${cont('status')}\n\n` + linhas.join('\n'));
        } catch (e) { alert(e.message); }
    },

    async arquivar() {
        if (!confirm('Concluir e arquivar esta obra?')) return;
        try { await SitaAPI.concluir(this.doc.numero, {}); location.reload(); }
        catch (e) { alert(e.message); }
    },

    async toggleSubetapa(codigo, marcar) {
        try {
            if (marcar) await SitaAPI.concluirSubetapa(this.doc.numero, codigo);
            else await SitaAPI.reabrirSubetapa(this.doc.numero, codigo);
        } catch (e) { alert(e.message); }
        await this.recarregar();
    },

    abrirModalDMA() {
        document.getElementById('e6ModalDMA')?.remove();
        const modal = document.createElement('div');
        modal.id = 'e6ModalDMA';
        modal.className = 'modal-overlay ativo';
        modal.innerHTML = `
            <div class="modal-box">
                <div class="modal-head">
                    <h3>🧾 Registrar DMA (Devolução Sistêmica)</h3>
                    <button class="btn-fechar" onclick="document.getElementById('e6ModalDMA').remove()">✕</button>
                </div>
                <div class="modal-body">
                    <label>Nº do Documento DMA *</label>
                    <input type="text" id="e6DmaNum" placeholder="Ex: 2601509345">
                    <label>Observação</label>
                    <textarea id="e6DmaObs" rows="2" placeholder="Opcional"></textarea>
                    <p class="sp-dica">A data é a do sistema (fuso de João Pessoa).</p>
                </div>
                <div class="modal-foot">
                    <button class="btn-limpar-filtros" onclick="document.getElementById('e6ModalDMA').remove()">Cancelar</button>
                    <button class="btn-filtrar" onclick="Etapa6.salvarDMA()">💾 Registrar</button>
                </div>
            </div>`;
        document.body.appendChild(modal);
        setTimeout(() => document.getElementById('e6DmaNum')?.focus(), 100);
    },

    async salvarDMA() {
        const numero = document.getElementById('e6DmaNum')?.value.trim();
        const obs = document.getElementById('e6DmaObs')?.value.trim();
        if (!numero) { alert('Informe o nº do documento'); return; }
        try {
            await SitaAPI.criarSistemico(this.doc.numero, { tipo: 'DMA', subtipo: null, numero_documento: numero, observacao: obs });
            document.getElementById('e6ModalDMA')?.remove();
            await this.recarregar();
        } catch (e) { alert(e.message); }
    },

    async recarregar() {
        const doc = await SitaAPI.buscar(this.doc.numero);
        SitaDocumento.docAtual = doc;
        SitaDocumento.renderTimeline();
        await this.render(this.container, doc);
    }
};

document.addEventListener('click', e => {
    const alvo = e.target.closest('.input-descricao, .celula-descricao');
    if (alvo) return SitaHelpers.popupDescricao(alvo);
    const pop = document.getElementById('sitaPopupDesc');
    if (pop) pop.style.display = 'none';
});

// Pedido de cancelamento da obra (qualquer etapa) e decisão da gestão.
window.SitaCancelamento = {
    PODEM_PEDIR: ['GESTAO', 'BACKOFFICE', 'TECNICA', 'ALMOXARIFE'],

    montar(container, doc) {
        if (doc.status === 'ARQUIVADO') return;
        const esc = SitaHelpers.esc, perfil = SitaAuth.perfil(), gestao = perfil === 'GESTAO';
        const pedido = (doc.cancelamentos || []).find(c => c.status === 'PENDENTE');
        const caixa = pedido ? `<div class="sp-aviso alerta">⏳ <strong>Cancelamento aguardando a gestão</strong> (pedido na etapa ${pedido.etapa} por ${esc(pedido.criado_por)})<br>Motivo: ${esc(pedido.motivo)}
            ${gestao ? `<div class="sp-botoes"><button type="button" class="sp-btn" data-canc="recusar" data-id="${pedido.id}">Recusar</button>
                <button type="button" class="sp-btn perigo" data-canc="aprovar" data-id="${pedido.id}">🚫 Aprovar cancelamento</button></div>` : ''}</div>` : '';
        const botao = !pedido && this.PODEM_PEDIR.includes(perfil) ? '<button type="button" class="btn-limpar-filtros perigo" data-canc="pedir">🚫 Cancelar obra</button>' : '';
        const reprog = ['GESTAO', 'BACKOFFICE', 'TECNICA'].includes(perfil) && doc.etapa_atual < 5 ? '<button type="button" class="btn-limpar-filtros" data-canc="reprogramar">📅 Reprogramar obra</button>' : '';
        const retirar = SitaHelpers.podeDespachar() && (doc.etapa_atual === 3 || doc.etapa_atual === 4) ? '<button type="button" class="btn-limpar-filtros perigo" data-canc="retirarSeparacao">↩️ Retirar separação</button>' : '';
        const semMat = !['GESTAO', 'BACKOFFICE', 'TECNICA'].includes(perfil) ? ''
            : doc.sem_material ? '<button type="button" class="btn-limpar-filtros" data-canc="semMaterial">📦 Obra terá material</button>'
            : doc.etapa_atual <= 2 && !(doc.itens || []).length ? '<button type="button" class="btn-limpar-filtros" data-canc="semMaterial">🚫 Obra sem material</button>' : '';
        container.insertAdjacentHTML('beforeend', caixa + reprog + semMat + retirar + botao);
        container.querySelectorAll('[data-canc]').forEach(b => { b.onclick = () => this[b.dataset.canc](b.dataset.id, doc); });
    },

    async semMaterial(_, doc) {
        if (!confirm(doc.sem_material ? 'Retirar o indicador "sem material" desta obra?' : 'Marcar esta obra como sem material?')) return;
        try { await SitaAPI.semMaterial(doc.numero, !doc.sem_material); await SitaDocumento.render(); }
        catch (e) { alert(e.message); }
    },

    retirarSeparacao(_, doc) {
        const m = document.createElement('div');
        m.className = 'assin-overlay';
        m.innerHTML = `<div class="assin-caixa" role="dialog" aria-modal="true" aria-label="Retirar separação">
            <h3>↩️ Retirar a separação da obra ${SitaHelpers.esc(doc.obra)}</h3>
            <p class="sp-dica">Use quando o material foi recolhido. A obra volta para a <strong>Lista de Separação</strong>: a lista de itens fica; saem o separador, as quantidades separadas, os tombamentos e as conferências. As assinaturas ficam no histórico como anuladas.</p>
            <label>Motivo *<textarea rows="3" maxlength="400" placeholder="Ex.: obra reprogramada para março, material recolhido"></textarea></label>
            <div class="assin-erro" role="alert"></div>
            <div class="assin-botoes"><button type="button" class="sp-btn">Voltar</button><button type="button" class="sp-btn perigo">Retirar separação</button></div>
        </div>`;
        document.body.appendChild(m);
        const [voltar, enviar] = m.querySelectorAll('button');
        voltar.onclick = () => m.remove();
        enviar.onclick = async () => {
            enviar.disabled = true;
            try { await SitaAPI.retirarSeparacao(doc.numero, m.querySelector('textarea').value); m.remove(); await SitaDocumento.render(); }
            catch (e) { m.querySelector('.assin-erro').textContent = e.message; enviar.disabled = false; }
        };
        m.querySelector('textarea').focus();
    },

    reprogramar(_, doc) {
        const m = document.createElement('div');
        m.className = 'assin-overlay';
        m.innerHTML = `<div class="assin-caixa" role="dialog" aria-modal="true" aria-label="Reprogramar obra">
            <h3>📅 Reprogramar a obra ${SitaHelpers.esc(doc.obra)}</h3>
            <p class="sp-dica">Data atual: <strong>${SitaHelpers.esc(doc.data_programacao)}</strong>. A lista de separação e o histórico são mantidos; a mudança fica registrada.</p>
            <label>Nova data *<input type="date" value="${SitaHelpers.esc(doc.data_programacao)}"></label>
            <label>Motivo *<textarea rows="3" maxlength="400"></textarea></label>
            <div class="assin-erro" role="alert"></div>
            <div class="assin-botoes"><button type="button" class="sp-btn">Voltar</button><button type="button" class="sp-btn">Reprogramar</button></div>
        </div>`;
        document.body.appendChild(m);
        const [voltar, enviar] = m.querySelectorAll('button');
        voltar.onclick = () => m.remove();
        enviar.onclick = async () => {
            enviar.disabled = true;
            try {
                await SitaAPI.reprogramar(doc.numero, m.querySelector('input').value, m.querySelector('textarea').value);
                m.remove();
                await SitaDocumento.render();
            } catch (e) { m.querySelector('.assin-erro').textContent = e.message; enviar.disabled = false; }
        };
    },

    pedir(_, doc) {
        const m = document.createElement('div');
        m.className = 'assin-overlay';
        m.innerHTML = `<div class="assin-caixa" role="dialog" aria-modal="true" aria-label="Cancelar obra">
            <h3>🚫 Cancelar a obra ${SitaHelpers.esc(doc.obra)}</h3>
            <p class="sp-dica">O pedido vai para a aprovação da gestão. Enquanto isso a obra segue normal. Aprovado, ela fica <strong>cancelada</strong> e só para consulta.</p>
            <label>Motivo do cancelamento *<textarea rows="3" maxlength="400"></textarea></label>
            <div class="assin-erro" role="alert"></div>
            <div class="assin-botoes"><button type="button" class="sp-btn">Voltar</button><button type="button" class="sp-btn perigo">Enviar para a gestão</button></div>
        </div>`;
        document.body.appendChild(m);
        const [voltar, enviar] = m.querySelectorAll('button');
        voltar.onclick = () => m.remove();
        enviar.onclick = async () => {
            enviar.disabled = true;
            try {
                await SitaAPI.pedirCancelamento(doc.numero, m.querySelector('textarea').value);
                m.remove();
                await SitaDocumento.render();
            } catch (e) { m.querySelector('.assin-erro').textContent = e.message; enviar.disabled = false; }
        };
        m.querySelector('textarea').focus();
    },

    async aprovar(id) {
        if (!confirm('Cancelar esta obra? Ela sai da esteira e fica só para consulta.')) return;
        try { await SitaAPI.decidirCancelamento(id, 'aprovar'); } catch (e) { alert(e.message); }
        await SitaDocumento.render();
    },

    async recusar(id) {
        const motivo = prompt('Motivo da recusa:')?.trim();
        if (!motivo) return;
        try { await SitaAPI.decidirCancelamento(id, 'recusar', motivo); } catch (e) { alert(e.message); }
        await SitaDocumento.render();
    }
};

// Dossiê da obra: tudo o que aconteceu, por etapa, com quem fez, o perfil e o que mudou.
window.SitaDossie = {
    filtro: 0, antigosPrimeiro: false,
    PERFIS: { GESTAO: 'Gestão', BACKOFFICE: 'BackOffice', TECNICA: 'Técnica', SEPARADOR: 'Separador', ALMOXARIFE: 'Almoxarife', ESTORNADOR: 'Almoxarife', CONFERENTE: 'Conferente', VISUALIZACAO: 'Visualização' },
    SUBETAPAS: { ET2_COMPARAR_ORCAMENTO: 'Comparar com orçamento', ET3_DEVOLVER_LISTA_SISTEMA: 'Devolver lista de separação', ET5_ADITIVO_CAMPO: 'Aditivo de campo', ET6_DEVOLUCAO_SISTEMICA: 'Devolução sistêmica (DMA)' },
    TIPOS: {
        CRIACAO: ['🆕', 'Obra criada'], ATUALIZACAO: ['✏️', 'Dados da obra alterados'], ARQUIVAMENTO_MANUAL: ['📁', 'Obra arquivada'], RESTAURACAO: ['🔄', 'Obra reativada'],
        AVANCO_ETAPA: ['➡️', 'Obra avançou de etapa'], RETROCESSO_ETAPA: ['⬅️', 'Obra voltou de etapa'], DESPACHO: ['📦', 'Despachada para separação'],
        LISTA_SALVA: ['📝', 'Lista de separação salva'], ITENS_BULK: ['📥', 'Itens importados'], ITEM_ADICIONADO: ['➕', 'Item adicionado'], ITEM_ALTERADO: ['✏️', 'Item alterado'], ITEM_REMOVIDO: ['🗑', 'Item removido'], TROCA_MATERIAL: ['🔁', 'Troca de material (DE → PARA)'],
        COMPARACAO_ORCAMENTO: ['📊', 'Comparada com o orçamento'], LISTA_DEVOLVIDA: ['✍️', 'Lista devolvida pelo separador (assinada)'], SEPARACAO_VALIDADA: ['✅', 'Separação validada'],
        SUBETAPA_CONCLUIDA: ['☑️', 'Subetapa concluída'], SUBETAPA_REABERTA: ['↩️', 'Subetapa reaberta'], SUBETAPA_IGNORADA: ['⏭', 'Subetapa dispensada'],
        SOLICITACAO_ADICIONAL: ['🙋', 'Solicitação adicional'], SOLICITACAO_APROVADA: ['👍', 'Solicitação adicional aprovada'], SOLICITACAO_RECUSADA: ['👎', 'Solicitação adicional recusada'],
        TOMBAMENTO_REGISTRADO: ['🏷️', 'Tombamento registrado'], TOMBAMENTO_ALTERADO: ['🏷️', 'Tombamento alterado'], TOMBAMENTO_REMOVIDO: ['🏷️', 'Tombamento removido'], TOMBAMENTO_FOTO: ['📷', 'Foto do tombamento'],
        CONFERENCIA_INICIADA: ['🔍', 'Conferência iniciada'], CONFERENCIA_FOTO: ['📷', 'Foto na conferência'], CONFERENCIA_ITENS: ['✓', 'Itens conferidos'], CONFERENCIA_CONFIRMADA: ['✍️', 'Conferência concluída e assinada'],
        CONFERENCIA_REABERTA: ['🔄', 'Conferência reaberta'], ERRO_SEPARACAO: ['⚠️', 'Erro de separação apontado'], ADITIVO_PITSTOP: ['➕', 'Aditivo de saída (pitstop)'], EXCLUSAO_PITSTOP: ['🗑', 'Item excluído pelo pitstop'],
        CAMINHOES_SELECIONADOS: ['🚚', 'Caminhões selecionados'], ADITIVO_CAMPO_REGISTRADO: ['➕', 'Aditivo de campo'],
        EXCLUSAO_SOLICITADA: ['🗑', 'Exclusão de item solicitada'], EXCLUSAO_APROVADA: ['✅', 'Exclusão de item aprovada'], EXCLUSAO_RECUSADA: ['✖', 'Exclusão de item recusada'],
        DEVOLUCAO_INICIADA: ['↩️', 'Devolução iniciada'], DEVOLUCAO_QUANTIDADES: ['🔢', 'Quantidades lançadas'], DEVOLUCAO_FOTO: ['📷', 'Foto na devolução'],
        DEVOLUCAO_FISICA_CONCLUIDA: ['✍️', 'Contagem física concluída e assinada'], APLICADO_CONCLUIDO: ['✍️', 'Aplicado em campo concluído e assinado'],
        DOCUMENTO_SISTEMICO: ['🧾', 'Documento no sistema (DMA)'], DMA: ['🧾', 'Documento no sistema (DMA)'], DOCUMENTO_CONCLUIDO: ['📁', 'Obra concluída e arquivada'],
        TRATATIVA_CRIADA: ['📌', 'Tratativa criada'], TRATATIVA_ATUALIZADA: ['📌', 'Tratativa atualizada'], TRATATIVA_RESOLVIDA: ['✅', 'Tratativa resolvida'],
        CANCELAMENTO_SOLICITADO: ['🚫', 'Cancelamento solicitado'], CANCELAMENTO_APROVADO: ['🚫', 'Obra cancelada'], CANCELAMENTO_RECUSADO: ['↩️', 'Cancelamento recusado'], REPROGRAMACAO: ['📅', 'Obra reprogramada'], SEPARACAO_RETIRADA: ['↩️', 'Separação retirada'], ASSINATURA_POSTERIOR: ['✍️', 'Assinatura por link'],
        PATRIMONIO_PARA_GESTAO: ['🏷️', 'Patrimônio enviado para a gestão avaliar'], PATRIMONIO_ERRO: ['⚠️', 'Falha ao atualizar contagem/medidor/busca-trafo']
    },

    nomeEtapa(n) { return SITA_CONFIG.ETAPAS[n]?.nome || 'Geral'; },
    valor(v) { return v == null || v === '' ? '—' : SitaHelpers.esc(v); },
    mud(ms) { return (ms || []).map(m => `<li><b>${SitaHelpers.esc(m.campo)}</b>: ${this.valor(m.de)} → <b>${this.valor(m.para)}</b></li>`).join(''); },
    lista(arr, f) { return (arr || []).map(i => `<li>${f(i)}</li>`).join(''); },

    // { texto, itens } do que aconteceu, a partir do tipo e dos detalhes gravados
    descrever(e, d) {
        const esc = SitaHelpers.esc, v = x => this.valor(x), item = i => `<b>${esc(i.codigo)}</b> ${esc(i.descricao || '')}`;
        const E = n => `${n} — ${this.nomeEtapa(n)}`;
        switch (e.tipo) {
            case 'SEM_MATERIAL': return { texto: 'Obra marcada como <b>sem material</b>.' };
            case 'COM_MATERIAL': return { texto: 'Indicador de obra sem material retirado.' };
            case 'CRIACAO': return { texto: `Obra <b>${esc(d.obra)}</b> programada para ${SitaHelpers.dataBR(d.data)}.` };
            case 'ATUALIZACAO': return { texto: 'Foram alterados:', itens: this.mud(d.mudancas) };
            case 'AVANCO_ETAPA': return { texto: `Etapa <b>${E(d.de)}</b> → <b>${E(d.para)}</b>.` };
            case 'RETROCESSO_ETAPA': return { texto: `Voltou de <b>${E(d.de)}</b> para <b>${E(d.para)}</b>. Motivo: ${v(d.motivo)}` };
            case 'DESPACHO': return { texto: `Despachada para o separador <b>${esc(d.nome || d.separador)}</b> (matrícula ${esc(d.separador)}).` };
            case 'LISTA_SALVA': {
                const itens = (d.cabecalho || []).length ? `<li><b>Cabeçalho</b><ul>${this.mud(d.cabecalho)}</ul></li>` : '';
                return { texto: `Lista salva: ${d.criados || 0} item(ns) novo(s), ${d.atualizados || 0} atualizado(s), ${d.removidos || 0} removido(s).`,
                    itens: itens
                        + this.lista(d.itens_criados, i => `➕ ${item(i)} · ${v(i.qtd)} ${esc(i.unidade || '')}`)
                        + this.lista(d.itens_removidos, i => `🗑 ${item(i)}`)
                        + this.lista(d.alterados, i => `✏️ ${item(i)}<ul>${this.mud(i.mudancas)}</ul>`) };
            }
            case 'ITENS_BULK': return { texto: `${d.adicionados} item(ns) importado(s) para a lista.` };
            case 'ITEM_ADICIONADO': return { texto: `${item(d)} · ${v(d.qtd)} ${esc(d.unidade || '')}` };
            case 'ITEM_ALTERADO': return { texto: item(d), itens: this.mud(d.mudancas) };
            case 'TROCA_MATERIAL': return { texto: `<b>DE</b> ${item(d.de)}<br><b>PARA</b> ${item(d.para)}<br>Quantidade trocada: <b>${v(d.quantidade)}</b> ${esc(d.unidade || '')}${d.motivo ? ` · Motivo: ${esc(d.motivo)}` : ''}. A obra voltou para o separador.` };
            case 'ITEM_REMOVIDO': return { texto: d.codigo ? item(d) : 'Item removido da lista.' };
            case 'COMPARACAO_ORCAMENTO': return { texto: `Resultado: ${d.ok} dentro do previsto, ${d.excede} acima, ${d.fora} fora do previsto (de ${d.total}).` };
            case 'LISTA_DEVOLVIDA': return { texto: `Assinada por <b>${esc(d.assinada_por)}</b>.` };
            case 'SEPARACAO_VALIDADA': return { texto: d.devolvida_no_sistema ? 'Validada pelo backoffice (com a lista devolvida pelo separador).' : 'Validada pelo backoffice.' };
            case 'SUBETAPA_CONCLUIDA': case 'SUBETAPA_REABERTA': case 'SUBETAPA_IGNORADA': return { texto: `<b>${esc(this.SUBETAPAS[d.codigo] || d.codigo)}</b>` };
            case 'SOLICITACAO_ADICIONAL': case 'SOLICITACAO_APROVADA': case 'SOLICITACAO_RECUSADA':
                return { texto: `Motivo: ${v(d.motivo)}`, itens: this.lista(d.itens, i => `+${i.quantidade} ${esc(i.unidade)} de ${item(i)}`) };
            case 'TOMBAMENTO_REGISTRADO': case 'TOMBAMENTO_ALTERADO': case 'TOMBAMENTO_REMOVIDO': case 'TOMBAMENTO_FOTO':
                return { texto: `${esc(d.tipo || '')} <b>${esc(d.tombamento)}</b>${d.serie ? ` · série ${esc(d.serie)}` : ''}${d.codigo ? ` · item ${esc(d.codigo)}` : ''}` };
            case 'CONFERENCIA_INICIADA': return { texto: `Conferência <b>${d.tipo === 'PITSTOP' ? 'do pitstop' : 'do almoxarifado'}</b> iniciada (travada na matrícula ${esc(d.matricula)}).` };
            case 'CONFERENCIA_FOTO': return { texto: `${d.tombamento ? `Tombamento <b>${esc(d.tombamento)}</b>` : `Itens: ${(d.itens || []).map(esc).join(', ')}`}` };
            case 'CONFERENCIA_ITENS': return { texto: `Itens conferidos: ${(d.itens || []).map(esc).join(', ')}` };
            case 'CONFERENCIA_CONFIRMADA': return { texto: `Conferência <b>${d.tipo === 'PITSTOP' ? 'do pitstop' : 'do almoxarifado'}</b> concluída. Assinada por <b>${esc(d.assinada_por)}</b>.` };
            case 'CONFERENCIA_REABERTA': return { texto: `Motivo: ${v(d.motivo)}` };
            case 'ERRO_SEPARACAO': return { texto: `${item(d)}: o separador informou <b>${v(d.informado)}</b>, foi encontrado <b>${v(d.encontrado)}</b>, ficou <b>${v(d.final)}</b>.`, itens: `<li>${v(d.observacao)}</li>` };
            case 'ADITIVO_PITSTOP': return { texto: `${item(d)}: de <b>${v(d.informado)}</b> para <b>${v(d.final)}</b> — aditivo de saída <b>${v(d.aditivo)}</b>.${d.observacao ? ` ${esc(d.observacao)}` : ''}` };
            case 'EXCLUSAO_PITSTOP': case 'EXCLUSAO_SOLICITADA': case 'EXCLUSAO_APROVADA': case 'EXCLUSAO_RECUSADA': return { texto: `${item(d)}. Motivo: ${v(d.motivo)}` };
            case 'CAMINHOES_SELECIONADOS': return { texto: `Caminhões: ${(d.caminhoes || []).map(esc).join(', ')}` };
            case 'ADITIVO_CAMPO_REGISTRADO': {
                const itens = d.itens || [{ codigo: d.codigo, qtd: d.qtd, acao: d.acao }];
                return { texto: `Entregue por <b>${esc(d.entregue_por)}</b>, recebido por <b>${esc(d.recebido_por)}</b>.${d.observacao ? ` Obs.: ${esc(d.observacao)}` : ''}`,
                    itens: this.lista(itens, i => `<b>${esc(i.codigo)}</b> · +${v(i.qtd)} ${i.acao === 'SOMADO' ? '(somado a item existente)' : '(item novo)'}`) };
            }
            case 'DEVOLUCAO_INICIADA': return { texto: d.tipo === 'APLICADO' ? 'Lançamento do aplicado iniciado.' : 'Contagem física iniciada.' };
            case 'DEVOLUCAO_QUANTIDADES': return { texto: d.tipo === 'APLICADO' ? 'Aplicado informado:' : 'Devolvido informado:', itens: this.lista(d.itens, i => `${item(i)}: ${v(i.de)} → <b>${v(i.para)}</b> ${esc(i.unidade || '')}`) };
            case 'DEVOLUCAO_FOTO': return { texto: d.tombamento ? `Tombamento <b>${esc(d.tombamento)}</b> devolvido.` : `Itens: ${(d.itens || []).map(esc).join(', ')}` };
            case 'DEVOLUCAO_FISICA_CONCLUIDA': return { texto: `Assinaram: almoxarife <b>${esc(d.almoxarife)}</b> e conferente <b>${esc(d.conferente)}</b>.` };
            case 'APLICADO_CONCLUIDO': return { texto: `Assinaram: almoxarife <b>${esc(d.almoxarife)}</b> e encarregado <b>${esc(d.encarregado)}</b>. O que não voltou virou "não devolvido".` };
            case 'DOCUMENTO_SISTEMICO': case 'DMA': return { texto: `${esc(d.tipo || 'DMA')} nº <b>${esc(d.numero_documento)}</b>${d.observacao ? ` · ${esc(d.observacao)}` : ''}` };
            case 'DOCUMENTO_CONCLUIDO': return { texto: `Arquivada com ${d.tratativas || 0} tratativa(s) aberta(s).` };
            case 'TRATATIVA_CRIADA': case 'TRATATIVA_ATUALIZADA': return { texto: `${v(d.obs)}${d.naoDev != null ? ` (não devolvido: ${d.naoDev})` : ''}` };
            case 'TRATATIVA_RESOLVIDA': return { texto: `Resolução: ${v(d.resolucao)}` };
            case 'CANCELAMENTO_SOLICITADO': return { texto: `Motivo: ${v(d.motivo)}` };
            case 'CANCELAMENTO_APROVADO': return { texto: `Motivo: ${v(d.motivo)}${d.pedido_por ? ` (pedido de ${esc(d.pedido_por)})` : ''}` };
            case 'CANCELAMENTO_RECUSADO': return { texto: `Pedido: ${v(d.motivo)}. Recusa: ${v(d.motivo_recusa)}` };
            case 'ASSINATURA_POSTERIOR': return { texto: `${esc(d.nome)} assinou pelo link (${d.tipo === 'SEPARADOR' ? 'separador' : 'encarregado'}).` };
            case 'SEPARACAO_RETIRADA': return { texto: `Voltou da etapa <b>${esc(d.de)}</b> para a Lista de Separação. Motivo: ${v(d.motivo)}` };
            case 'REPROGRAMACAO': return { texto: `De <b>${esc(d.de)}</b> para <b>${esc(d.para)}</b>. Motivo: ${v(d.motivo)}${d.origem === 'base' ? ' (automático, pela base de programação)' : ''}` };
            case 'RESTAURACAO': return { texto: `${d.era_cancelada ? 'Obra cancelada reativada. ' : ''}Motivo: ${v(d.motivo)}` };
            default: return { texto: Object.entries(d).filter(([k]) => !k.startsWith('_')).map(([k, x]) => `${esc(k)}: ${v(typeof x === 'object' ? JSON.stringify(x) : x)}`).join(' · ') };
        }
    },

    render(doc) {
        const esc = SitaHelpers.esc, todos = doc.eventos || [];
        let lista = todos.filter(e => !this.filtro || e.etapa === this.filtro);
        if (this.antigosPrimeiro) lista = [...lista].reverse();
        const chip = (n, rotulo, cor) => `<button type="button" class="dossie-chip ${this.filtro === n ? 'ativo' : ''}" data-etapa="${n}" style="--cor:${cor}">${rotulo} <span>${n ? todos.filter(e => e.etapa === n).length : todos.length}</span></button>`;
        const cartao = e => {
            let d = {}; try { d = JSON.parse(e.detalhes_json || '{}'); } catch (_) {}
            const [icone, titulo] = this.TIPOS[e.tipo] || ['•', e.tipo.replace(/_/g, ' ').toLowerCase()];
            const info = this.descrever(e, d), cor = SITA_CONFIG.ETAPAS[e.etapa]?.cor || '#94a3b8';
            const perfil = this.PERFIS[String(e.perfil).toUpperCase()] || e.perfil;
            return `<article class="dossie-evento" style="--cor:${cor}">
                <div class="dossie-topo"><span class="dossie-icone">${icone}</span><strong>${esc(titulo)}</strong>
                    <span class="dossie-etapa" style="background:${cor}">${e.etapa ? `Etapa ${e.etapa} · ${esc(this.nomeEtapa(e.etapa))}` : 'Geral'}</span></div>
                <div class="dossie-texto">${info.texto || ''}</div>
                ${info.itens ? `<ul class="dossie-itens">${info.itens}</ul>` : ''}
                <div class="dossie-quem">👤 <b>${esc(e.nome || e.usuario)}</b> · ${esc(perfil)}${e.matricula ? ` · matrícula ${esc(e.matricula)}` : ''} · 🕓 ${SitaHelpers.dataHora(e.criado_em)}</div>
            </article>`;
        };
        return `<h3 class="etapa-titulo">📚 Dossiê da obra (${todos.length} registro(s))</h3>
            <p class="sp-dica">Tudo o que foi feito nesta obra, na ordem em que aconteceu: quem fez, com qual perfil, o que mudou e em que etapa.</p>
            <div class="dossie-filtros">${chip(0, 'Todas', '#475569')}${Object.entries(SITA_CONFIG.ETAPAS).map(([n, et]) => chip(+n, et.nome, et.cor)).join('')}</div>
            <div class="sp-ferramentas"><button type="button" class="sp-btn" data-dossie="ordem">${this.antigosPrimeiro ? '⬇️ Mostrar os mais recentes primeiro' : '⬆️ Mostrar os mais antigos primeiro'}</button></div>
            <div class="dossie">${lista.map(cartao).join('') || '<p class="sp-dica">Nenhum registro nesta etapa.</p>'}</div>`;
    },

    montar(container, doc) {
        container.innerHTML = this.render(doc);
        container.onclick = ev => {
            const chip = ev.target.closest('[data-etapa]'), ordem = ev.target.closest('[data-dossie]');
            if (chip) this.filtro = +chip.dataset.etapa;
            else if (ordem) this.antigosPrimeiro = !this.antigosPrimeiro;
            else return;
            this.montar(container, doc);
        };
    }
};

// ============================================================
// 18. INICIALIZAÇÃO
// ============================================================
(function initSita() {
    document.addEventListener('DOMContentLoaded', () => {
        const page = document.body.dataset.page;
        if (!page) return;
        const map = {
            'index':       () => SitaIndex.init(),
            'esteira':     () => SitaEsteira.init(),
            'despacho':    () => SitaDespacho.init(),
            'documento':   () => SitaDocumento.init(),
            'separacao':   () => SitaSeparacao.init(),
            'pendencias':  () => SitaPendencias.init(),
            'relatorios':  () => SitaRelatorios.init()
        };
        const header = document.querySelector('.page-header');
        if (header) {
            const nav = document.createElement('nav');
            nav.className = 'sita-nav-telas';
            nav.setAttribute('aria-label', 'Telas do SITA');
            // [página, ícone, nome, módulo de acesso (mesmo do menu da home)]
            [['index', '📅', 'Programação', 'programacao'], ['esteira', '🚦', 'Esteira', 'sita'], ['despacho', '📤', 'Despacho', 'despacho'], ['separacao', '📦', 'Separação', 'sita'], ['relatorios', '📈', 'Relatórios', 'pendencias']]
                .filter(([, , , modulo]) => SITA_LOCAL || window.authService?.podeAcessar(modulo))
                .forEach(([p, icone, nome]) => {
                    const a = document.createElement('a');
                    a.href = `${p}.html`;
                    a.textContent = `${icone} ${nome}`;
                    if (p === page) a.setAttribute('aria-current', 'page');
                    a.onclick = (e) => { e.preventDefault(); if (p !== page) abrirSubSita(`${p}.html`, `SITA · ${nome}`); };
                    nav.appendChild(a);
                });
            header.insertAdjacentElement('afterend', nav);
        }
        if (SITA_LOCAL) {
            const faixa = document.createElement('label');
            faixa.className = 'sita-teste';
            faixa.innerHTML = `MODO TESTE LOCAL — entrar como <select>${['GESTAO', 'BACKOFFICE', 'TECNICA', 'SEPARADOR', 'ALMOXARIFE', 'CONFERENTE'].map(p => `<option>${p}</option>`).join('')}</select>`;
            const sel = faixa.querySelector('select');
            sel.value = SitaAuth.perfil();
            sel.onchange = () => { localStorage.setItem('sitaPerfilTeste', sel.value); location.reload(); };
            document.body.prepend(faixa);
        }
        // o documento não recarrega sozinho, para não perder digitação em andamento
        const atualizar = { index: () => SitaIndex.render(), esteira: () => SitaEsteira.render(), despacho: () => SitaDespacho.render(),
            separacao: () => SitaSeparacao.carregarLista(), pendencias: () => SitaPendencias.carregar() }[page];
        if (SITA_CANAL && atualizar) SITA_CANAL.onmessage = () => atualizar();

        if (map[page]) {
            try { map[page](); }
            catch (e) { console.error(`❌ SITA init (${page}):`, e); }
        }
    });
})();
// ============================================================
// TOMBAMENTOS (transformador, medidor e bobina) + foto
// ============================================================
window.SitaTombamentos = {
    ROTULO: { TRANSFORMADOR: 'Transformador', MEDIDOR: 'Medidor', BOBINA: 'Bobina inteira' },

    html(doc, item) {
        const esc = SitaHelpers.esc;
        return `<div class="tomb-bloco">${(doc.tombamentos || []).filter(t => t.item_id === item.id).map(t => `<span class="tomb">
            🏷️ <strong>${esc(t.tombamento || '(sem número)')}</strong>${t.numero_serie ? ` · série ${esc(t.numero_serie)}` : ''}${t.tipo === 'BOBINA' ? ` · ${t.quantidade} ${esc(item.unidade)}` : ''}
            ${t.foto_key ? `<button type="button" data-ver="${t.id}">🖼️ Ver foto</button>` : doc.foto_pendente_desde ? `<label class="sp-btn">📷 Anexar foto pendente<input type="file" accept="image/*" data-pendente="${doc.numero}|${t.id}" hidden></label>` : '<span class="aviso-validar">📷 sem foto</span>'}
        </span>`).join('')}</div>`;
    },

    // reduz a foto do celular (vários MB) para JPG de até 1600 px antes de enviar
    async comprimir(arquivo) {
        const img = await createImageBitmap(arquivo);
        const escala = Math.min(1, 1600 / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = img.width * escala;
        c.height = img.height * escala;
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        return new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.8));
    },

    // a foto só sai pela API (bucket privado), por isso não é um <img src>
    verFoto(numero, id) { return this.abrirImagem(`/api/documentos/${numero}/tombamentos/${id}/foto`); },

    async abrirImagem(caminho) {
        const aba = window.open('', '_blank');
        const r = await fetch(SITA_CONFIG.API_URL + caminho, { headers: SitaAuth.headers() });
        if (!r.ok || !aba) { aba?.close(); alert(aba ? 'Não foi possível abrir a foto.' : 'Libere os pop-ups para ver a foto.'); return; }
        aba.location = URL.createObjectURL(await r.blob());
    }
};

// ============================================================
// ASSINATURA (mesmo modal da S.A. emergencial; gravada no próprio SITA)
// Expedição e devolução reutilizam: basta outro "tipo".
// ============================================================
window.SitaAssinatura = {
    vigente(doc, tipo) {
        const parte = tipo.split('_')[0]; // DEVOLUCAO_ALMOXARIFE vale pela conferência DEVOLUCAO
        if (doc.conferencias && ['ALMOXARIFADO', 'PITSTOP', 'DEVOLUCAO', 'APLICADO'].includes(parte) && !doc.conferencias.some(c => c.tipo === parte && c.status === 'CONCLUIDA')) return null;
        return (doc.assinaturas || []).filter(x => x.tipo === tipo).pop() || null;
    },

    // todas as assinaturas da obra: etapas e aditivos de campo (entregou / recebeu)
    painel(doc) {
        const esc = SitaHelpers.esc;
        const cartao = (rotulo, a) => a
            ? `<figure class="assin-card"><img src="${esc(a.imagem)}" alt="Assinatura de ${esc(a.nome)}"><figcaption><strong>${rotulo}</strong>${esc(a.nome)}${a.matricula ? ` · ${esc(a.matricula)}` : ''}<br>${SitaHelpers.dataHora(a.registrado_em)}</figcaption></figure>`
            : `<div class="assin-card vazio"><strong>${rotulo}</strong><em>pendente</em>${rotulo === 'Separador' ? this.linkPendente(doc, 'SEPARADOR') : rotulo === 'Aplicado · encarregado' ? this.linkPendente(doc, 'ENCARREGADO') : ''}</div>`;
        const etapas = [['SEPARACAO', 'Separador'], ['ALMOXARIFADO', 'Almoxarifado'], ['PITSTOP', 'Pitstop'], ['DEVOLUCAO_ALMOXARIFE', 'Devolução · almoxarife'], ['DEVOLUCAO_CONFERENTE', 'Devolução · conferente'], ['APLICADO_ALMOXARIFE', 'Aplicado · almoxarife'], ['APLICADO_ENCARREGADO', 'Aplicado · encarregado']]
            .map(([tipo, rotulo]) => cartao(rotulo, this.vigente(doc, tipo))).join('');
        const aditivos = this.lotes(doc).map(l => { const x = l[0]; return `<div class="assin-aditivo">
            <div class="assin-aditivo-topo"><span><strong>➕ Aditivo de campo</strong> · ${l.length} item(ns)</span>
                <button type="button" class="sp-btn" data-ver-ad="${x.id}">🖼️ Foto do separado</button></div>
            <ul class="assin-aditivo-itens">${l.map(i => `<li>${esc(i.codigo)} ${esc(i.descricao)} · <strong>${i.quantidade} ${esc(i.unidade)}</strong></li>`).join('')}</ul>
            ${x.observacao ? `<p class="sp-dica">${esc(x.observacao)}</p>` : ''}
            <div class="assin-grid">${cartao('Entregou', { imagem: x.entregue_assinatura, nome: x.entregue_nome, registrado_em: x.criado_em })}${cartao('Recebeu', { imagem: x.recebido_assinatura, nome: x.recebido_nome, registrado_em: x.criado_em })}</div></div>`; }).join('');
        return `<div class="assin-grid">${etapas}</div>${aditivos}`;
    },

    // aditivos de campo lançados juntos (mesma foto e mesmas assinaturas) formam um lote
    lotes(doc) {
        const m = new Map();
        (doc.aditivos_campo || []).forEach(x => { if (!m.has(x.foto_key)) m.set(x.foto_key, []); m.get(x.foto_key).push(x); });
        return [...m.values()];
    },

    // só os cartões já assinados, para mostrar dentro da própria etapa
    painelTipos(doc, tipos) {
        const esc = SitaHelpers.esc;
        return tipos.map(t => this.vigente(doc, t)).filter(Boolean).map(a => `<figure class="assin-card"><img src="${esc(a.imagem)}" alt="Assinatura de ${esc(a.nome)}"><figcaption><strong>${esc(a.nome)}</strong>${a.matricula ? esc(a.matricula) + '<br>' : ''}${SitaHelpers.dataHora(a.registrado_em)}</figcaption></figure>`).join('');
    },

    // link de assinatura posterior ainda aberto (o token só vem para backoffice/gestão)
    linkPendente(doc, tipoLink) {
        const l = (doc.links_assinatura || []).filter(x => x.tipo === tipoLink && x.status === 'PENDENTE').pop();
        if (!l) return '';
        const quem = tipoLink === 'SEPARADOR' ? 'do separador' : 'do encarregado';
        return `<div class="sp-aviso alerta">⏳ Assinatura ${quem} pendente${l.token ? ` <button type="button" class="sp-btn" data-link-ass="${SitaHelpers.esc(l.token)}" data-quem="${quem}">🔗 Ver / copiar link</button>` : ''}</div>`;
    },

    urlLink(token) { return new URL(`assinar.html?t=${token}`, location.href).href; },

    mostrarLink(token, quem, nome) {
        const url = this.urlLink(token), esc = SitaHelpers.esc;
        const m = document.createElement('div');
        m.className = 'assin-overlay';
        m.innerHTML = `<div class="assin-caixa" role="dialog" aria-modal="true" aria-label="Link de assinatura">
            <h3>🔗 Link para ${esc(quem)} assinar${nome ? `: ${esc(nome)}` : ''}</h3>
            <p class="sp-dica">${quem === 'o separador' ? 'O separador precisa entrar no SICGM com o próprio usuário para assinar; outro usuário não consegue.' : 'O encarregado abre o link no celular e assina, sem login.'} O link vale uma vez e fica guardado na obra.</p>
            <input type="text" readonly value="${esc(url)}" onclick="this.select()">
            <div class="assin-botoes"><button type="button" class="btn-limpar-filtros">Fechar</button>
                <a class="btn-limpar-filtros" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('Assinatura da obra: ' + url)}">WhatsApp</a>
                <button type="button" class="btn-filtrar">📋 Copiar</button></div></div>`;
        document.body.appendChild(m);
        const [fechar, copiar] = m.querySelectorAll('button');
        fechar.onclick = () => m.remove();
        copiar.onclick = async () => { try { await navigator.clipboard.writeText(url); copiar.textContent = '✅ Copiado'; } catch (_) { m.querySelector('input').select(); } };
    },

    html(doc, tipo) {
        const a = this.vigente(doc, tipo);
        if (!a) return tipo === 'SEPARACAO' ? this.linkPendente(doc, 'SEPARADOR') : '';
        return `<figure class="assin-salva"><img src="${SitaHelpers.esc(a.imagem)}" alt="Assinatura de ${SitaHelpers.esc(a.nome)}">
            <figcaption>✍️ ${SitaHelpers.esc(a.nome)} · ${SitaHelpers.dataHora(a.registrado_em)}</figcaption></figure>`;
    },

    abrir({ titulo, nome, salvar, botao: rotulo = '✅ Assinar e devolver', alternativa = null }) {
        if (!window.SignaturePad) { alert('Biblioteca de assinatura não carregada. Recarregue a página.'); return; }
        const modal = document.createElement('div');
        modal.className = 'assin-overlay';
        modal.innerHTML = `
            <div class="assin-caixa" role="dialog" aria-modal="true">
                <h3></h3>
                <label>Nome de quem assina <input type="text" maxlength="120"></label>
                <canvas aria-label="Área de assinatura"></canvas>
                <p class="assin-erro" role="alert"></p>
                <div class="assin-botoes">
                    <button type="button" class="btn-limpar-filtros" data-acao="limpar">Limpar</button>
                    <button type="button" class="btn-limpar-filtros" data-acao="cancelar">Cancelar</button>
                    ${alternativa ? `<button type="button" class="btn-limpar-filtros" data-acao="alt">${SitaHelpers.esc(alternativa.rotulo)}</button>` : ''}
                    <button type="button" class="btn-filtrar" data-acao="ok">${rotulo}</button>
                </div>
            </div>`;
        document.body.appendChild(modal);
        const [canvas, campo, erro] = ['canvas', 'input', '.assin-erro'].map(s => modal.querySelector(s));
        modal.querySelector('h3').textContent = titulo;
        campo.value = nome;

        const pad = new SignaturePad(canvas, { penColor: '#1a237e', minWidth: 1, maxWidth: 2.5 });
        let largura = 0;
        const ajustar = () => {
            if (canvas.offsetWidth === largura) return; // só a largura: no celular a altura muda ao rolar
            const tracos = pad.toData(); // girar o celular não apaga o que já foi assinado
            largura = canvas.offsetWidth;
            const escala = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = largura * escala;
            canvas.height = canvas.offsetHeight * escala;
            canvas.getContext('2d').scale(escala, escala);
            pad.clear();
            pad.fromData(tracos);
        };
        ajustar();
        window.addEventListener('resize', ajustar);
        const fechar = () => { window.removeEventListener('resize', ajustar); pad.off(); modal.remove(); };

        modal.addEventListener('click', async e => {
            const botao = e.target.closest('[data-acao]');
            if (!botao) return;
            if (botao.dataset.acao === 'limpar') pad.clear();
            else if (botao.dataset.acao === 'cancelar') fechar();
            else if (botao.dataset.acao === 'alt') {
                botao.disabled = true;
                try { await alternativa.fazer(); fechar(); }
                catch (err) { erro.textContent = err.message; botao.disabled = false; }
            } else {
                const quem = campo.value.trim();
                if (!quem || pad.isEmpty()) { erro.textContent = 'Informe o nome e assine no quadro.'; return; }
                botao.disabled = true;
                try { await salvar(quem, pad.toDataURL('image/png')); fechar(); }
                catch (err) { erro.textContent = err.message; botao.disabled = false; }
            }
        });
    }
};

// Busca de material (código ou descrição) nas telas de separação, conferência e devolução: esconde os cartões que não batem.
document.addEventListener('input', e => {
    const campo = e.target.closest?.('input[data-busca]');
    if (!campo) return;
    const norm = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const termos = norm(campo.value).split(/\s+/).filter(Boolean);
    let bloco = campo.parentElement;
    while (bloco && !bloco.querySelector('.sp-itens')) bloco = bloco.parentElement;
    bloco?.querySelectorAll('.sp-item').forEach(c => { const t = norm(c.querySelector('.sp-item-topo')?.textContent || c.textContent); c.hidden = !termos.every(x => t.includes(x)); });
});

// Copiar/ver o link de assinatura pendente (botão desenhado em várias telas)
document.addEventListener('click', e => {
    const b = e.target.closest?.('[data-link-ass]');
    if (b) SitaAssinatura.mostrarLink(b.dataset.linkAss, b.dataset.quem === 'do separador' ? 'o separador' : 'o encarregado');
});

// Teclado no PC (separação, conferência, devolução e aplicado): Enter e setas ↑/↓ andam entre os materiais na mesma coluna;
// ←/→ andam entre os campos do mesmo material. Na busca, Enter/↓ vai para o primeiro material que sobrou.
document.addEventListener('keydown', e => {
    const alvo = e.target;
    if (!alvo?.matches?.('input') || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    const busca = alvo.matches('[data-busca]');
    const cartao = alvo.closest('.sp-item');
    if (!busca && !cartao) return;
    if (!['Enter', 'ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key) || (e.shiftKey && e.key === 'Enter')) return;
    const bloco = busca ? alvo.parentElement : cartao.closest('.sp-itens');
    const area = busca ? (() => { let b = alvo.parentElement; while (b && !b.querySelector('.sp-itens')) b = b.parentElement; return b; })() : bloco;
    if (!area) return;
    const campos = [...area.querySelectorAll('.sp-item input:not([type=checkbox]):not([type=file]):not([type=hidden]):not(:disabled)')].filter(i => i.offsetParent !== null);
    const coluna = i => i.dataset.campo || (i.dataset.q !== undefined ? 'q' : i.dataset.slot !== undefined ? 'slot' : 'outro');
    const ir = i => { if (!i) return; e.preventDefault(); i.focus(); i.select?.(); i.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
    if (busca) { if (e.key === 'Enter' || e.key === 'ArrowDown') ir(campos.find(i => coluna(i) !== 'slot') || campos[0]); return; }
    const vertical = e.key === 'Enter' || e.key === 'ArrowDown' || e.key === 'ArrowUp';
    if (vertical) {
        const mesma = campos.filter(i => coluna(i) === coluna(alvo)), pos = mesma.indexOf(alvo);
        ir(mesma[pos + (e.key === 'ArrowUp' ? -1 : 1)]);
    } else {
        const doCartao = campos.filter(i => i.closest('.sp-item') === cartao), pos = doCartao.indexOf(alvo);
        ir(doCartao[pos + (e.key === 'ArrowLeft' ? -1 : 1)]);
    }
});

// Foto que ficou pendente na separação: envia assim que o arquivo é escolhido (vale em qualquer tela que mostre o tombamento).
document.addEventListener('change', async e => {
    const el = e.target.closest?.('input[data-pendente]');
    if (!el || !el.files[0]) return;
    const [numero, id] = el.dataset.pendente.split('|'), rotulo = el.parentElement;
    try {
        await SitaAPI.enviarFoto(numero, id, await SitaTombamentos.comprimir(el.files[0]));
        rotulo.replaceWith('✅ foto enviada');
    } catch (err) { alert(err.message); }
});

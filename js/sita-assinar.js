// Assinatura posterior da obra por link (sita/assinar.html?t=TOKEN).
// Encarregado: sem login. Separador: precisa entrar no SICGM e o Worker confere se o login é o do separador da obra.
(() => {
    const API = ['localhost', '127.0.0.1'].includes(location.hostname) ? 'http://localhost:8787' : 'https://sicgm-sita.alefe-gomes-72f.workers.dev';
    const token = new URLSearchParams(location.search).get('t') || '';
    const raiz = document.getElementById('assPagina');
    const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const dataBR = d => String(d || '').slice(0, 10).split('-').reverse().join('/');
    const msg = (tipo, texto) => { raiz.innerHTML = `<div class="ass-cartao"><div class="ass-msg ${tipo}">${texto}</div></div>`; };

    async function entrar() {
        await authService.waitForInit();
        if (authService.auth) await new Promise(r => { const un = authService.auth.onAuthStateChanged(() => { un(); r(); }); setTimeout(r, 2500); });
        let u = authService.getUserData();
        if (!u && await authService.restoreSessionFromKV()) u = authService.getUserData();
        if (!u) { sessionStorage.setItem('sicgm_voltar', location.href); location.href = '../login.html'; return null; }
        return u;
    }

    async function iniciar() {
        if (!/^[a-f0-9]{32,64}$/.test(token)) return msg('erro', 'Link inválido.');
        let info;
        try {
            const r = await fetch(`${API}/api/publico/assinatura/${token}`);
            info = await r.json();
            if (!r.ok) return msg('erro', esc(info.error || 'Link inválido.'));
        } catch (_) { return msg('erro', 'Não foi possível abrir o link. Verifique a internet e tente de novo.'); }
        if (info.status === 'ASSINADO') return msg('ok', `✅ Esta obra (${esc(info.obra)}) já foi assinada${info.assinado_nome ? ` por ${esc(info.assinado_nome)}` : ''}.`);
        if (info.status === 'CANCELADO') return msg('erro', 'Este link foi cancelado. Peça um novo ao backoffice.');

        let usuario = null;
        if (info.exige_login) { usuario = await entrar(); if (!usuario) return; }
        const separador = info.tipo === 'SEPARADOR';
        raiz.innerHTML = `<div class="ass-cartao"><h1>${separador ? '📦 Assinatura do separador' : '👷 Assinatura do encarregado'}</h1>
            <p>Obra <strong>${esc(info.obra)}</strong> · programada para ${dataBR(info.data_programacao)}</p>
            ${separador ? `<div class="ass-msg info">Separador da obra: <strong>${esc(info.nome_esperado)}</strong>${usuario ? `. Você entrou como <strong>${esc(usuario.nome || usuario.matricula)}</strong>.` : ''}</div>` : ''}
            <table class="ass-itens"><thead><tr><th>Código</th><th>Material</th><th class="n">${separador ? 'Separado' : 'Aplicado'}</th></tr></thead>
            <tbody>${info.itens.map(i => `<tr><td>${esc(i.codigo)}</td><td>${esc(i.descricao)}</td><td class="n">${separador ? i.qtd_separada : i.qtd_aplicada} ${esc(i.unidade)}</td></tr>`).join('')}</tbody></table></div>
            <div class="ass-cartao"><label>Nome de quem assina<input type="text" id="assNome" maxlength="120" value="${esc((separador ? usuario?.nome : info.nome_esperado) || '')}"></label>
            <canvas id="assCanvas" aria-label="Área de assinatura"></canvas>
            <div class="ass-msg erro" id="assErro" role="alert" hidden></div>
            <div class="ass-botoes"><button type="button" id="assLimpar">Limpar</button><button type="button" class="principal" id="assEnviar">✅ Assinar</button></div></div>`;
        const canvas = document.getElementById('assCanvas'), erro = document.getElementById('assErro');
        const pad = new SignaturePad(canvas, { penColor: '#1a237e', minWidth: 1, maxWidth: 2.5 });
        const ajustar = () => { const esc2 = Math.min(window.devicePixelRatio || 1, 2); canvas.width = canvas.offsetWidth * esc2; canvas.height = canvas.offsetHeight * esc2; canvas.getContext('2d').scale(esc2, esc2); pad.clear(); };
        ajustar();
        document.getElementById('assLimpar').onclick = () => pad.clear();
        document.getElementById('assEnviar').onclick = async ev => {
            const nome = document.getElementById('assNome').value.trim();
            erro.hidden = true;
            if (!nome || pad.isEmpty()) { erro.textContent = 'Informe o nome e assine no quadro.'; erro.hidden = false; return; }
            ev.target.disabled = true;
            try {
                const r = await fetch(`${API}/api/publico/assinatura/${token}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nome, assinatura: pad.toDataURL('image/png') }) });
                const d = await r.json().catch(() => ({}));
                if (!r.ok) throw new Error(d.error || `Erro ${r.status}`);
                msg('ok', `✅ Assinatura registrada na obra ${esc(info.obra)}. Obrigado!`);
            } catch (e) { erro.textContent = e.message; erro.hidden = false; ev.target.disabled = false; }
        };
    }
    iniciar();
})();

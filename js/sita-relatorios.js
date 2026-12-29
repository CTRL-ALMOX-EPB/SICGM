// ============================================================
// SITA · RELATÓRIOS — 7 abas, cada uma carregada só na primeira vez que é aberta
// (depende do sita.js: SitaAPI, SitaAuth, SitaHelpers, SitaTombamentos, SitaPendencias)
// ============================================================
window.SitaRelatorios = (() => {
    const H = () => SitaHelpers, esc = s => SitaHelpers.esc(s), $ = id => document.getElementById(id);
    const brl = v => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    const fmt = n => (Math.round(Number(n || 0) * 100) / 100).toLocaleString('pt-BR');
    const dataBR = iso => iso ? `${String(iso).slice(8, 10)}/${String(iso).slice(5, 7)}/${String(iso).slice(0, 4)}` : '—';
    const erroHtml = e => `<div class="empty-state" style="color:var(--cor-erro)">❌ ${esc(e.message)}</div>`;
    const get = p => SitaAPI._fetch(p);
    const podeTrocar = () => ['TECNICA', 'GESTAO'].includes(SitaAuth.perfil());
    const link = (num, texto) => `<a href="#" onclick="abrirDocumentoSita(${num}); return false;" class="rel-link">${esc(texto)}</a>`;

    const ABAS = {
        etapas:     { icone: '📊', nome: 'Obras por etapa',       abrir: () => etapas() },
        trocas:     { icone: '🔁', nome: 'Troca de materiais',     abrir: () => trocas() },
        separadores:{ icone: '🏆', nome: 'Ranking de separadores', abrir: () => separadores() },
        previsao:   { icone: '📦', nome: 'Previsão de materiais',  abrir: () => SitaRelPrevisao.montar() },
        fotos:      { icone: '📷', nome: 'Fotos da conferência',   abrir: () => fotos() },
        devolucoes: { icone: '↩️', nome: 'Pendências de devolução', abrir: () => devolucoes() },
        tratativas: { icone: '⚠️', nome: 'Tratativas (não devolvidos)', abrir: () => tratativas() }
    };
    let atual = null;
    const abertas = new Set();

    function mudar(aba, recarregar) {
        if (!ABAS[aba]) aba = 'etapas';
        atual = aba;
        history.replaceState(null, '', '#' + aba);
        document.querySelectorAll('.rel-aba').forEach(b => b.classList.toggle('ativa', b.dataset.aba === aba));
        document.querySelectorAll('.rel-painel').forEach(p => p.classList.toggle('ativo', p.id === 'tab-' + aba));
        if (recarregar || !abertas.has(aba)) { abertas.add(aba); Promise.resolve(ABAS[aba].abrir()).catch(e => { const c = $('rel-' + aba); if (c) c.innerHTML = erroHtml(e); }); }
    }

    // ---------- 1. obras por etapa ----------
    async function etapas() {
        const c = $('rel-etapas'); c.innerHTML = '<div class="empty-state">⏳ Carregando...</div>';
        const q = (await get('/api/relatorios/obras-por-etapa')).data, E = SITA_CONFIG.ETAPAS;
        const cartoes = [
            ['programacao', 'Obra Programada', E[1].cor, '📅'], ['lista', 'Lista de Separação', E[2].cor, '📝'], ['em_separacao', 'Em Separação', E[3].cor, '⛏️'],
            ['separado', 'Obra Separada', SITA_CONFIG.CORES.separado, '✅'], ['conferencia', 'Em Conferência', E[4].cor, '🔎'], ['expedido', 'Expedida', E[5].cor, '🚚'],
            ['devolucao_dma', 'Devolução (DMA)', E[6].cor, '↩️'], ['devolucao_aplicado', 'Devolução (aplicado)', '#b8587a', '🧾'],
            ['fora_programacao', 'Fora da Programação', SITA_CONFIG.CORES.foraProg, '🚨'], ['fora_fluxo', 'Fora de Fluxo (< 10 dias)', '#7b5ea7', '⚡'],
            ['concluidas', 'Concluídas', '#4a5568', '🏁'], ['canceladas', 'Obra Cancelada', SITA_CONFIG.CORES.arquivado, '🚫']
        ];
        const dm = iso => iso ? `${String(iso).slice(8, 10)}/${String(iso).slice(5, 7)}` : '—';
        const cartao = ([k, nome, cor, ic]) => {
            const l = (q.listas || {})[k] || [];
            return `<div class="rel-cartao" style="--c:${cor}"><div class="rel-cartao-topo"><span class="rel-cartao-n">${q[k] || 0}</span><span class="rel-cartao-icone">${ic}</span></div>
                <div class="rel-cartao-nome">${nome}</div>
                <div class="rel-cartao-lista">${l.length ? l.map(o => `<a href="#" onclick="abrirDocumentoSita(${o.numero}); return false;" title="Obra ${esc(o.obra)}"><span>${esc(o.obra)}${o.nivel ? ` · nível ${o.nivel}` : ''}</span><small>${dm(o.data)}</small></a>`).join('') : '<div class="rel-cartao-vazio">Nenhuma obra</div>'}</div></div>`;
        };
        c.innerHTML = `<div class="rel-cartoes">${cartoes.map(cartao).join('')}</div>
            <p class="rel-nota">Fora da programação e fora de fluxo também aparecem na etapa em que a obra está (não somam no total). A data é a da programação da obra.</p>
            <div class="rel-total"><span>Total de obras</span><b>${q.total}</b></div>`;
    }

    // ---------- 2. troca de materiais ----------
    async function trocas() {
        const c = $('rel-trocas'); c.innerHTML = '<div class="empty-state">⏳ Carregando...</div>';
        const r = await get('/api/relatorios/trocas'), k = r.kpis;
        const kpi = (i, v, t, cor) => `<div class="rel-kpi" style="border-color:${cor}"><div class="rel-kpi-icone">${i}</div><div class="rel-kpi-valor" style="color:${cor}">${v}</div><div class="rel-kpi-rotulo">${t}</div></div>`;
        const pend = r.pendentes.map(p => `<tr>
            <td data-l="Obra">${link(p.numero, p.obra)}</td><td data-l="Programada">${dataBR(p.data_programacao)}</td>
            <td data-l="Separador">${esc(p.separador_nome || p.separador || '—')}</td>
            <td data-l="Item"><span><b>${esc(p.codigo)}</b> <span class="celula-descricao">${esc(p.descricao || '')}</span></span></td>
            <td data-l="Pedido" class="rel-n">${fmt((p.qtd_programada || 0) + (p.qtd_aditivo_saida || 0))}</td><td data-l="Separado" class="rel-n">${fmt(p.qtd_separada)}</td>
            <td data-l="Falta" class="rel-n"><span><b style="color:var(--cor-erro)">${fmt(p.qtd_falta)}</b> ${esc(p.unidade || '')}</span></td>
            <td data-l="">${p.pode_trocar && podeTrocar() ? `<button class="btn-filtrar" data-trocar="${p.numero}|${p.item_id}|${esc(p.codigo)}|${esc(p.descricao || '')}|${p.qtd_falta}">🔁 Sugerir troca</button>` : (p.pode_trocar ? '' : '<small>fora da separação</small>')}</td></tr>`).join('');
        const hist = r.trocas.map(t => `<tr><td data-l="Obra">${link(t.numero, t.obra)}</td><td data-l="Quando">${H().dataHora(t.criado_em)}</td>
            <td data-l="DE"><span><b>${esc(t.codigo_original)}</b> ${esc(t.descricao_original || '')}</span></td><td data-l="PARA"><span><b>${esc(t.codigo_novo)}</b> ${esc(t.descricao_novo || '')}</span></td>
            <td data-l="Qtd" class="rel-n"><span>${fmt(t.quantidade)} ${esc(t.unidade_novo || '')}</span></td><td data-l="Por"><span>${esc(t.por_nome || '—')}<br><small>mat. ${esc(t.matricula || t.criado_por)}</small></span></td><td data-l="Motivo">${esc(t.motivo || '—')}</td></tr>`).join('');
        c.innerHTML = `<div class="rel-kpis">${kpi('⚠️', k.obras_com_falta, 'Obras com faltas', '#ED8936')}${kpi('🔁', k.obras_com_substituicao, 'Obras com itens substituídos', '#3d8bfd')}
            ${kpi('📦', k.itens_substituidos, 'Itens substituídos', '#28a745')}${kpi('⏳', k.faltas_pendentes, 'Faltas aguardando troca', '#E53E3E')}</div>
            <div class="rel-card"><h3>Faltas apontadas pelo separador</h3>
            ${pend ? `<div class="rel-tabela-wrap"><table class="rel-tabela"><thead><tr><th>Obra</th><th>Programada</th><th>Separador</th><th>Item</th><th>Pedido</th><th>Separado</th><th>Falta</th><th></th></tr></thead><tbody>${pend}</tbody></table></div>` : '<p class="rel-vazio">Nenhuma falta pendente. 🎉</p>'}
            <p class="rel-nota">A troca só pode ser feita com a obra em separação (antes da conferência do almoxarifado). Ao trocar, a obra volta para o separador, que recebe um aviso.</p></div>
            <div class="rel-card"><h3>Trocas realizadas <small>(DE → PARA)</small></h3>${hist ? `<div class="rel-tabela-wrap"><table class="rel-tabela"><thead><tr><th>Obra</th><th>Quando</th><th>DE</th><th>PARA</th><th>Qtd</th><th>Por</th><th>Motivo</th></tr></thead><tbody>${hist}</tbody></table></div>` : '<p class="rel-vazio">Nenhuma troca feita ainda.</p>'}</div>`;
        c.querySelectorAll('[data-trocar]').forEach(b => b.onclick = () => modalTroca(...b.dataset.trocar.split('|')));
    }

    function modalTroca(numero, itemId, codigo, descricao, falta) {
        $('relModalTroca')?.remove();
        const m = document.createElement('div');
        m.id = 'relModalTroca'; m.className = 'modal-overlay ativo';
        m.innerHTML = `<div class="modal-box"><div class="modal-head"><h3>🔁 Sugerir troca de material</h3><button class="btn-fechar" id="rtX">✕</button></div>
            <div class="modal-body"><p><b>DE:</b> <b>${esc(codigo)}</b> ${esc(descricao)}<br>Falta: <b>${esc(falta)}</b> — esta quantidade passa a ser pedida no código PARA.</p>
            <label>PARA — código do material substituto *</label><input type="text" id="rtCod" inputmode="numeric" placeholder="Ex.: 90341">
            <div id="rtDesc" class="rel-nota">&nbsp;</div>
            <label>Motivo / observação</label><textarea id="rtMotivo" rows="2" placeholder="Ex.: sem saldo do 90340; 90341 atende"></textarea></div>
            <div class="modal-foot"><button class="btn-limpar-filtros" id="rtCancel">Cancelar</button><button class="btn-filtrar" id="rtOk">✅ Trocar e devolver ao separador</button></div></div>`;
        document.body.appendChild(m);
        const fechar = () => m.remove();
        $('rtX').onclick = $('rtCancel').onclick = fechar;
        $('rtCod').onblur = async () => {
            const cod = $('rtCod').value.trim(); if (!cod) return;
            const msg = $('rtDesc'); // pode já ter sido fechado pelo botão que tirou o foco do campo
            try { const d = (await get(`/api/materiais/descricao?codigos=${encodeURIComponent(cod)}`)).data[cod]; if (msg) msg.innerHTML = d ? `✅ ${esc(d.descricao)} (${esc(d.unidade)})` : '❌ Código não encontrado no estoque.'; }
            catch (e) { if (msg) msg.textContent = e.message; }
        };
        $('rtOk').onclick = async () => {
            try {
                await SitaAPI._fetch(`/api/documentos/${numero}/itens/${itemId}/trocar`, { method: 'POST', body: JSON.stringify({ codigo_novo: $('rtCod').value.trim(), motivo: $('rtMotivo').value.trim() }) });
                fechar(); abertas.delete('trocas'); mudar('trocas', true);
            } catch (e) { alert(e.message); }
        };
        setTimeout(() => $('rtCod').focus(), 50);
    }

    // ---------- 3. ranking de separadores ----------
    const rank = { mes: SitaHelpers.iso(new Date()).slice(0, 7) };
    async function separadores() {
        const c = $('rel-separadores');
        if (!$('rsMes')) c.innerHTML = `<div class="sita-toolbar"><div class="sita-nav"><button id="rsAnt">◀</button><span id="rsMes">...</span><button id="rsProx">▶</button><button id="rsHoje">Mês atual</button></div></div><div id="rsCorpo"></div>`;
        const mover = n => { const [a, m] = rank.mes.split('-').map(Number), d = new Date(a, m - 1 + n, 1); rank.mes = SitaHelpers.iso(d).slice(0, 7); separadores(); };
        $('rsAnt').onclick = () => mover(-1); $('rsProx').onclick = () => mover(1);
        $('rsHoje').onclick = () => { rank.mes = SitaHelpers.iso(new Date()).slice(0, 7); separadores(); };
        $('rsMes').textContent = new Date(rank.mes + '-15T12:00:00').toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
        const corpo = $('rsCorpo'); corpo.innerHTML = '<div class="empty-state">⏳ Carregando...</div>';
        const r = await get(`/api/relatorios/separadores?mes=${rank.mes}`);
        const max = Math.max(1, ...r.data.map(x => x.valor)), medalha = ['🥇', '🥈', '🥉'];
        corpo.innerHTML = r.data.length ? `<div class="rel-card">${r.data.map((s, i) => `<details class="rel-rank"><summary>
            <span class="rel-pos">${medalha[i] || (i + 1) + 'º'}</span><span class="rel-rank-nome">${esc(s.nome)}<small>${s.obras} obra(s) · ${s.itens} item(ns)</small></span>
            <span class="rel-barra"><b style="width:${s.valor / max * 100}%;background:var(--cor-primaria)"></b></span><span class="rel-rank-valor">${brl(s.valor)}</span></summary>
            <table class="rel-tabela"><thead><tr><th>Obra</th><th>Data</th><th>Itens</th><th>Valor</th></tr></thead><tbody>${s.detalhe.map(d => `<tr><td>${link(d.numero, d.obra)}</td><td>${dataBR(d.data)}</td><td class="rel-n">${d.itens}</td><td class="rel-n">${brl(d.valor)}</td></tr>`).join('')}</tbody></table></details>`).join('')}
            <p class="rel-nota">${esc(r.regra)} Valor = quantidade separada × último custo da posição de estoque.</p></div>` : '<div class="empty-state">Nenhuma obra separada neste mês.</div>';
    }

    // ---------- 5. fotos ----------
    const foto = { ref: new Date() };
    async function fotos() {
        const c = $('rel-fotos');
        if (!$('rfPeriodo')) c.innerHTML = `<div class="sita-toolbar"><div class="sita-nav"><button id="rfAnt">◀</button><span id="rfPeriodo">...</span><button id="rfProx">▶</button><button id="rfHoje">Hoje</button></div></div><div id="rfCal" class="sita-calendario"></div>`;
        $('rfAnt').onclick = () => { foto.ref.setMonth(foto.ref.getMonth() - 1); fotos(); };
        $('rfProx').onclick = () => { foto.ref.setMonth(foto.ref.getMonth() + 1); fotos(); };
        $('rfHoje').onclick = () => { foto.ref = new Date(); fotos(); };
        const ini = new Date(foto.ref.getFullYear(), foto.ref.getMonth(), 1), grid = H().inicioSemana(ini), fim = new Date(grid); fim.setDate(fim.getDate() + 41);
        $('rfPeriodo').textContent = ini.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
        const por = {}; (await get(`/api/relatorios/fotos?inicio=${H().iso(grid)}&fim=${H().iso(fim)}`)).data.forEach(d => (por[d.data_programacao] ||= []).push(d));
        let html = '<div class="cal-grid-mensal">' + ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(d => `<div class="cal-mes-dow">${d}</div>`).join('');
        for (let i = 0; i < 42; i++) {
            const d = new Date(grid); d.setDate(d.getDate() + i); const iso = H().iso(d);
            html += `<div class="cal-mes-dia ${d.getMonth() !== ini.getMonth() ? 'fora' : ''} ${iso === H().iso(new Date()) ? 'hoje' : ''}"><div class="cal-mes-num">${d.getDate()}</div><div class="cal-mes-obras">${(por[iso] || []).map(o =>
                `<div class="pill" style="background:${H().visual(o).cor}" onclick="SitaRelatorios.verFotos(${o.numero})" title="${esc(o.obra)}"><span>📷 ${o.fotos} · ${esc(o.obra)}</span></div>`).join('')}</div></div>`;
        }
        $('rfCal').innerHTML = html + '</div>';
    }

    async function verFotos(numero) {
        $('relModalFotos')?.remove();
        const m = document.createElement('div');
        m.id = 'relModalFotos'; m.className = 'modal-overlay ativo';
        m.innerHTML = `<div class="modal-box rel-fotos-box"><div class="modal-head"><h3>📷 Fotos da obra</h3><button class="btn-fechar">✕</button></div><div class="modal-body" id="rfCorpo"><div class="empty-state">⏳ Carregando...</div></div></div>`;
        document.body.appendChild(m);
        m.querySelector('.btn-fechar').onclick = () => m.remove();
        try {
            const r = await get(`/api/relatorios/fotos/${numero}`);
            m.querySelector('h3').innerHTML = `📷 Obra ${esc(r.obra.obra)} <small>· #${String(r.obra.numero).padStart(4, '0')} · programada ${dataBR(r.obra.data_programacao)}</small>`;
            $('rfCorpo').innerHTML = r.fotos.length ? `<div class="rel-fotos-grid">${r.fotos.map((f, i) => `<figure class="rel-foto"><button type="button" data-i="${i}" class="rel-foto-img">⏳</button>
                <figcaption><b>${esc(f.origem)}</b>${f.tombamento ? `<br>🏷️ ${esc(f.tombamento)}` : ''}<br><small>${esc(f.por || '')} · ${H().dataHora(f.em)}</small>
                <ul>${(f.itens || []).map(x => `<li>${esc(x.codigo)} · ${esc(x.descricao || '')} — <b>${fmt(x.quantidade)}</b> ${esc(x.unidade || '')}</li>`).join('')}</ul></figcaption></figure>`).join('')}</div>` : '<p class="rel-vazio">Esta obra não tem fotos.</p>';
            r.fotos.forEach(async (f, i) => {
                const b = $('rfCorpo').querySelector(`[data-i="${i}"]`);
                try {
                    const resp = await fetch(SITA_CONFIG.API_URL + f.url, { headers: SitaAuth.headers() });
                    if (!resp.ok) throw new Error();
                    b.innerHTML = `<img src="${URL.createObjectURL(await resp.blob())}" alt="">`;
                    b.onclick = () => SitaTombamentos.abrirImagem(f.url);
                } catch (_) { b.textContent = 'sem imagem'; }
            });
        } catch (e) { $('rfCorpo').innerHTML = erroHtml(e); }
    }

    // ---------- 6. pendências de devolução ----------
    async function devolucoes() {
        const c = $('rel-devolucoes'); c.innerHTML = '<div class="empty-state">⏳ Carregando...</div>';
        const r = await get('/api/relatorios/devolucoes');
        const linha = o => `<tr><td data-l="Obra">${link(o.numero, o.obra)}</td><td data-l="Programada">${dataBR(o.data_programacao)}</td><td data-l="Encarregado">${esc(o.encarregado)}</td>
            <td data-l="Na etapa desde">${dataBR(String(o.desde).slice(0, 10))}</td><td data-l="Dias" class="rel-n"><b class="${o.dias > 7 ? 'rel-alerta' : ''}">${o.dias}</b></td><td data-l="Itens" class="rel-n">${o.itens}</td></tr>`;
        const cab = '<thead><tr><th>Obra</th><th>Programada</th><th>Encarregado</th><th>Na etapa desde</th><th>Dias</th><th>Itens</th></tr></thead>';
        c.innerHTML = `<div class="rel-kpis"><div class="rel-kpi" style="border-color:#d97b9b"><div class="rel-kpi-icone">🧾</div><div class="rel-kpi-valor" style="color:#d97b9b">${r.dma.length}</div><div class="rel-kpi-rotulo">Pendentes de devolução (DMA)</div></div>
            <div class="rel-kpi" style="border-color:#b8587a"><div class="rel-kpi-icone">🛠️</div><div class="rel-kpi-valor" style="color:#b8587a">${r.aplicado.reduce((s, a) => s + a.obras.length, 0)}</div><div class="rel-kpi-rotulo">Pendentes de aplicado</div></div></div>
            <div class="rel-card"><h3>Devolução (DMA) — contagem física / documento no sistema</h3>${r.dma.length ? `<div class="rel-tabela-wrap"><table class="rel-tabela">${cab}<tbody>${r.dma.map(linha).join('')}</tbody></table></div>` : '<p class="rel-vazio">Nada pendente. 🎉</p>'}</div>
            <div class="rel-card"><h3>Aplicado — por encarregado</h3>${r.aplicado.length ? r.aplicado.map(a => `<details class="rel-rank" open><summary><span class="rel-rank-nome">👷 ${esc(a.encarregado)}<small>${esc(a.equipe || '')}${a.matricula ? ' · mat. ' + esc(a.matricula) : ''}</small></span><span class="rel-rank-valor">${a.obras.length} obra(s)</span></summary>
                <div class="rel-tabela-wrap"><table class="rel-tabela">${cab}<tbody>${a.obras.map(linha).join('')}</tbody></table></div></details>`).join('') : '<p class="rel-vazio">Nada pendente. 🎉</p>'}</div>`;
    }

    // ---------- 6b. tratativas: valor não devolvido por encarregado, com a data da não devolução ----------
    const trat = { visao: 'enc', status: 'ABERTA', pronto: false };
    async function tratativas() {
        if (!trat.pronto) {
            trat.pronto = true;
            document.querySelectorAll('[data-tr]').forEach(b => b.onclick = () => { trat.visao = b.dataset.tr; tratativas(); });
        }
        document.querySelectorAll('[data-tr]').forEach(b => b.classList.toggle('ativa', b.dataset.tr === trat.visao));
        $('trEnc').style.display = trat.visao === 'enc' ? '' : 'none';
        $('rel-tratativas').style.display = trat.visao === 'lista' ? '' : 'none';
        if (trat.visao === 'lista') return SitaPendencias.carregar();
        const c = $('trEnc'); c.innerHTML = '<div class="empty-state">⏳ Carregando...</div>';
        const r = await get(`/api/relatorios/nao-devolvidos?status=${trat.status}`);
        const max = Math.max(1, ...r.data.map(g => g.valor));
        c.innerHTML = `<div class="pen-toolbar"><div class="pen-filter"><label>Status:</label><select id="trStatus"><option value="ABERTA">🔴 Abertas</option><option value="RESOLVIDA">🟢 Resolvidas</option><option value="TODAS">Todas</option></select></div>
            <div class="rel-kpi" style="border-color:var(--cor-erro);min-width:220px"><div class="rel-kpi-valor" style="color:var(--cor-erro)">${brl(r.total_valor)}</div><div class="rel-kpi-rotulo">Total não devolvido</div></div></div>
            <div class="rel-card">${r.data.length ? r.data.map(g => `<details class="rel-rank"><summary><span class="rel-pos">👷</span><span class="rel-rank-nome">${esc(g.encarregado)}<small>${g.obras} obra(s) · ${g.linhas.length} item(ns)${g.matricula ? ' · mat. ' + esc(g.matricula) : ''}</small></span>
                <span class="rel-barra"><b style="width:${g.valor / max * 100}%;background:var(--cor-erro)"></b></span><span class="rel-rank-valor">${brl(g.valor)}</span></summary>
                <div class="rel-tabela-wrap"><table class="rel-tabela"><thead><tr><th>Data da não devolução</th><th>Obra</th><th>Item</th><th>Qtd</th><th>Valor unit.</th><th>Valor</th><th>Situação</th></tr></thead><tbody>${g.linhas.map(l => `<tr>
                <td data-l="Data">${H().dataHora(l.data)}</td><td data-l="Obra">${link(l.numero, l.obra)}</td><td data-l="Item"><span><b>${esc(l.codigo)}</b> ${esc(l.descricao || '')}</span></td>
                <td data-l="Qtd" class="rel-n">${fmt(l.qtd)} ${esc(l.unidade || '')}</td><td data-l="Valor unit." class="rel-n">${l.sem_preco ? '<small>sem preço no estoque</small>' : brl(l.valor_unit)}</td>
                <td data-l="Valor" class="rel-n"><b>${brl(l.valor)}</b></td><td data-l="Situação">${l.status === 'RESOLVIDA' ? '🟢 Resolvida' : '🔴 Aberta'}</td></tr>`).join('')}</tbody></table></div></details>`).join('')
                : '<p class="rel-vazio">Nenhum item não devolvido. 🎉</p>'}
            <p class="rel-nota">Valor = quantidade não devolvida × último custo da posição de estoque. A data é a de quando a obra fechou a devolução e o item ficou sem devolver.</p></div>`;
        $('trStatus').value = trat.status;
        $('trStatus').onchange = e => { trat.status = e.target.value; tratativas(); };
    }

    function init() {
        const nav = $('relAbas');
        nav.innerHTML = Object.entries(ABAS).map(([k, a]) => `<button class="rel-aba" data-aba="${k}">${a.icone} ${a.nome}</button>`).join('');
        nav.onclick = e => { const b = e.target.closest('.rel-aba'); if (b) mudar(b.dataset.aba); };
        mudar(location.hash.slice(1) || 'etapas');
        SITA_CANAL && (SITA_CANAL.onmessage = () => { if (['etapas', 'trocas', 'devolucoes'].includes(atual)) mudar(atual, true); });
    }
    return { init, verFotos, mudar };
})();

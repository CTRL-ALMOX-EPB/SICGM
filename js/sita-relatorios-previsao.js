// ============================================
// SITA · RELATÓRIOS · PREVISÃO DE MATERIAIS (mesma lógica do dashboard, agora com 15 dias e exportação para Excel)
// Obras programadas nos próximos 15 dias × estoque (posição 1050) + materiais em trânsito (emdt_sicec).
// O estoque é consumido na ordem cronológica das obras; a 1ª obra que não é atendida mostra onde o material acaba.
// ============================================
(function () {
    'use strict';

    const API = window.API_URL || 'https://hidden-truth-f37f.alefe-gomes-72f.workers.dev/api';
    const URLS = {
        programacao: `${API}/proxy/programacao-siago`,
        materiais:   `${API}/proxy/material-obra-siago`,     // material_obra_siago.txt (rota nova no worker)
        transito:    `${API}/proxy/emdt-sicec`,           // rota nova no worker da Correção de Obras
        estoque:     'https://sicgm-sita.alefe-gomes-72f.workers.dev/api/proxy/posicao-estoque'
    };
    const DIAS_JANELA = 15;
    const REGIONAL_ESTOQUE = '1050';
    const ROTULO = { OK: 'Atendida', TRANSITO: 'Depende do trânsito', FALTA: 'Falta material', SEM: 'Sem materiais' };

    let obras = [];          // resultado da simulação
    let faltas = [];         // materiais críticos
    let filtroStatus = null; // OK | TRANSITO | FALTA | null
    let avisos = [];
    let janelaAtual = null;

    // ---------- helpers ----------
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const $ = id => document.getElementById(id);
    const num = v => {
        let s = String(v ?? '').trim().replace(/\s/g, '');
        if (!s) return 0;
        if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
        const n = parseFloat(s);
        return isNaN(n) ? 0 : n;
    };
    const fmtQtd = n => (Math.round(n * 100) / 100).toLocaleString('pt-BR');
    const obraKey = o => { const l = String(o || '').replace(/\D/g, ''); return l ? l.padStart(10, '0') : ''; };
    const obraFmt = o => o.length === 10 ? `${o.slice(0, 3)}-${o.slice(3, 5)}-${o.slice(5)}` : o;
    const codKey = c => String(c || '').replace(/\D/g, '');
    const isoDe = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const dataBR = iso => iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : '-';
    function parseData(str) { // dd/mm/aaaa [hh:mm] → { iso, hora }
        const m = String(str || '').match(/^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}:\d{2}))?/);
        return m ? { iso: `${m[3]}-${m[2]}-${m[1]}`, hora: m[4] || '' } : { iso: '', hora: '' };
    }

    // TSV com campos entre aspas (a observação da programação tem quebras de linha dentro de aspas)
    function lerTsv(texto) {
        const linhas = []; let linha = [], campo = '', aspas = false, i = 0;
        const n = texto.length;
        while (i < n) {
            const ch = texto[i];
            if (aspas) {
                if (ch === '"') {
                    if (texto[i + 1] === '"') { campo += '"'; i += 2; continue; }
                    aspas = false;
                } else campo += ch;
            } else if (ch === '"' && campo === '') aspas = true;
            else if (ch === '\t') { linha.push(campo); campo = ''; }
            else if (ch === '\n' || ch === '\r') {
                if (ch === '\r' && texto[i + 1] === '\n') i++;
                linha.push(campo); campo = '';
                if (linha.length > 1 || linha[0] !== '') linhas.push(linha);
                linha = [];
            } else campo += ch;
            i++;
        }
        if (campo !== '' || linha.length) { linha.push(campo); linhas.push(linha); }
        return linhas;
    }
    function tabela(texto) { // → array de objetos {coluna: valor}
        const l = lerTsv(texto);
        if (l.length < 2) return [];
        const cab = l[0].map(h => h.trim().toLowerCase());
        return l.slice(1).map(c => { const o = {}; cab.forEach((h, k) => { o[h] = (c[k] ?? '').trim(); }); return o; });
    }

    async function baixar(url) {
        const r = await fetch(url);
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const t = await r.text();
        if (t.trim().startsWith('{"error"')) throw new Error(JSON.parse(t).error);
        return t;
    }

    // ---------- carga ----------
    async function carregar() {
        avisos = [];
        const nomes = ['programacao', 'materiais', 'estoque', 'transito'];
        const res = await Promise.allSettled(nomes.map(n => baixar(URLS[n])));
        const txt = {};
        res.forEach((r, k) => {
            if (r.status === 'fulfilled') txt[nomes[k]] = r.value;
            else if (nomes[k] === 'transito') avisos.push('Materiais em trânsito indisponíveis (emdt_sicec.txt): a análise considera só o estoque.');
            else throw new Error(`${nomes[k]}: ${r.reason.message}`);
        });
        return txt;
    }

    // ---------- montagem dos dados ----------
    function janela() {
        const ini = new Date(); ini.setHours(0, 0, 0, 0);
        const fim = new Date(ini); fim.setDate(fim.getDate() + DIAS_JANELA - 1);
        return { ini: isoDe(ini), fim: isoDe(fim) };
    }

    function obrasDaJanela(texto, { ini, fim }) {
        const mapa = new Map();
        tabela(texto).forEach(r => {
            const { iso, hora } = parseData(r.dth_programacao_inicial);
            if (!iso || iso < ini || iso > fim) return;
            if (/CANCELAD/i.test(r.dsc_situacao_programacao_obra) || r.cod_situacao_programacao_obra === '7') return;
            const obra = obraKey(r.num_obra);
            if (!obra) return;
            const etapa = {
                iso, hora, etapa: r.etapa, total: r.total_etapas, descricao: r.dsc_etapa,
                obs: r.dsc_observacao_empreiteira, incluida: parseData(r.dth_inclusao).iso,
                situacao: r.dsc_situacao_programacao_obra, status: r.dsc_status
            };
            const o = mapa.get(obra) || { obra, status: r.dsc_status, cliente: r.cliente, tipo: r.dsc_tipo_obra, local: r.localidade_obra, etapas: [] };
            o.etapas.push(etapa);
            mapa.set(obra, o);
        });
        const lista = [...mapa.values()];
        lista.forEach(o => o.etapas.sort((a, b) => (a.iso + a.hora).localeCompare(b.iso + b.hora)));
        lista.sort((a, b) => (a.etapas[0].iso + a.etapas[0].hora + a.obra).localeCompare(b.etapas[0].iso + b.etapas[0].hora + b.obra));
        return lista;
    }

    function materiaisPorObra(texto) {
        const mapa = new Map(); // obra → Map(cod → item)
        tabela(texto).forEach(r => {
            const obra = obraKey(r.num_obra), cod = codKey(r.cod_material);
            if (!obra || !cod) return;
            const itens = mapa.get(obra) || new Map();
            const it = itens.get(cod) || { cod, descricao: r.descricao, un: r.und_medida, prev: 0, real: 0 };
            it.prev += num(r.qtdprevista);
            it.real += num(r.qtdrealizada);
            itens.set(cod, it);
            mapa.set(obra, itens);
        });
        return mapa;
    }

    function estoqueDe(texto) {
        const m = new Map();
        tabela(texto).forEach(r => {
            const cod = codKey(r.codmat);
            if (cod) m.set(cod, (m.get(cod) || 0) + num(r.saldo_oper));
        });
        return m;
    }

    function transitoDe(texto) { // cod → [{ iso, qtd }] ordenado por chegada
        const m = new Map();
        if (!texto) return m;
        tabela(texto).forEach(r => {
            if (r.codreg_mov && r.codreg_mov !== REGIONAL_ESTOQUE) return;
            const qtd = num(r.qtdpend), cod = codKey(r.codmat_mov);
            if (!cod || qtd <= 0) return;
            const iso = parseData(r.datpvs_etg).iso || parseData(r.datncs_etg).iso || '';
            (m.get(cod) || m.set(cod, []).get(cod)).push({ iso, qtd, usada: 0 });
        });
        m.forEach(l => l.sort((a, b) => a.iso.localeCompare(b.iso)));
        return m;
    }

    // consome o estoque e depois o trânsito já chegado até a data da obra
    function simular(lista, matObra, estoque, transito) {
        const restante = new Map(estoque);
        const critico = new Map(); // cod → resumo do material em falta/trânsito
        lista.forEach(o => {
            const dataObra = o.etapas[0].iso;
            const itens = matObra.get(o.obra);
            o.itens = [];
            if (itens) itens.forEach(it => {
                const util = Math.max(it.prev - it.real, 0);
                const tr = transito.get(it.cod) || [];
                let falta = 0, doTransito = 0, doEstoque = 0;
                if (util > 0) {
                    const rest = restante.get(it.cod) || 0;
                    doEstoque = Math.min(util, rest);
                    restante.set(it.cod, rest - doEstoque);
                    let precisa = util - doEstoque;
                    for (const t of tr) {
                        if (precisa <= 0) break;
                        if (t.iso && t.iso > dataObra) continue; // ainda não chegou na data desta obra
                        const q = Math.min(precisa, t.qtd - t.usada);
                        t.usada += q; doTransito += q; precisa -= q;
                    }
                    falta = precisa;
                }
                const situacao = util <= 0 ? 'OK' : falta > 0 ? 'FALTA' : doTransito > 0 ? 'TRANSITO' : 'OK';
                const emTransito = tr.reduce((s, t) => s + t.qtd, 0);
                o.itens.push({
                    ...it, util, doEstoque, doTransito, falta, situacao, emTransito, estoqueTotal: estoque.get(it.cod) || 0,
                    naoOrcado: it.prev === 0 && it.real > 0, excedido: it.prev > 0 && it.real > it.prev,
                    chegada: (tr.find(t => t.iso) || {}).iso || ''
                });
                if (situacao !== 'OK') {
                    const c = critico.get(it.cod) || { cod: it.cod, descricao: it.descricao, un: it.un, estoque: estoque.get(it.cod) || 0, transito: emTransito, chegada: '', demanda: 0, falta: 0, primeira: null, obras: 0 };
                    c.demanda += util; c.falta += falta; c.obras++;
                    c.chegada = (tr.find(t => t.iso) || {}).iso || '';
                    if (!c.primeira) c.primeira = { obra: o.obra, iso: dataObra, situacao };
                    if (situacao === 'FALTA' && c.primeira.situacao !== 'FALTA') c.primeira = { obra: o.obra, iso: dataObra, situacao };
                    critico.set(it.cod, c);
                }
            });
            o.itens.sort((a, b) => ({ FALTA: 0, TRANSITO: 1, OK: 2 }[a.situacao] - { FALTA: 0, TRANSITO: 1, OK: 2 }[b.situacao]) || a.cod.localeCompare(b.cod));
            o.situacao = !o.itens.length ? 'SEM' : o.itens.some(i => i.situacao === 'FALTA') ? 'FALTA' : o.itens.some(i => i.situacao === 'TRANSITO') ? 'TRANSITO' : 'OK';
        });
        return [...critico.values()].sort((a, b) => (a.primeira.iso + a.primeira.obra).localeCompare(b.primeira.iso + b.primeira.obra));
    }

    // ---------- tela ----------
    function filtradas() {
        const fo = $('pmFiltroObra').value.replace(/\D/g, ''), fm = $('pmFiltroMaterial').value.trim().toLowerCase();
        return obras.filter(o =>
            (!filtroStatus || o.situacao === filtroStatus) &&
            (!fo || o.obra.includes(fo)) &&
            (!fm || o.itens.some(i => i.cod.includes(fm) || (i.descricao || '').toLowerCase().includes(fm))));
    }

    function badge(sit) { return `<span class="pm-badge pm-${sit.toLowerCase()}">${ROTULO[sit]}</span>`; }

    function linhaItem(i) {
        const tags = [
            i.naoOrcado ? '<span class="pm-tag pm-tag-warn">Não orçado</span>' : '',
            i.excedido ? '<span class="pm-tag pm-tag-warn">Aditivado/excedido</span>' : '',
            ''
        ].join(' ');
        return `<tr class="pm-linha-${i.situacao.toLowerCase()}">
            <td data-l="Código">${esc(i.cod)}</td>
            <td data-l="Material">${esc(i.descricao)} ${tags}</td>
            <td data-l="Un.">${esc(i.un)}</td>
            <td data-l="Previsto" class="pm-n">${fmtQtd(i.prev)}</td>
            <td data-l="Já usado" class="pm-n">${fmtQtd(i.real)}</td>
            <td data-l="A utilizar" class="pm-n"><b>${fmtQtd(i.util)}</b></td>
            <td data-l="Estoque" class="pm-n">${fmtQtd(i.estoqueTotal)}</td>
            <td data-l="Em trânsito" class="pm-n">${i.emTransito > 0 ? `🚚 ${fmtQtd(i.emTransito)}${i.chegada ? `<br><small>chega ${dataBR(i.chegada).slice(0, 5)}</small>` : ''}` : '-'}</td>
            <td data-l="Falta" class="pm-n">${i.falta > 0 ? `<b class="pm-vermelho">${fmtQtd(i.falta)}</b>` : '-'}</td>
            <td data-l="Situação">${badge(i.situacao)}</td></tr>`;
    }

    function tabelaItens(o) {
        return o.itens.length ? `<div class="pm-tabela-wrap"><table class="pm-tabela"><thead><tr>
                <th>Código</th><th>Material</th><th>Un.</th><th>Previsto</th><th>Já usado</th><th>A utilizar</th><th>Estoque</th><th>Em trânsito</th><th>Falta</th><th>Situação</th>
            </tr></thead><tbody>${o.itens.map(linhaItem).join('')}</tbody></table></div>`
            : '<p class="pm-vazio">Esta obra não tem materiais na base de materiais por obra.</p>';
    }

    // Cartão da obra dentro do dia do calendário: etapa, status e observação em destaque
    function cartaoDia(o, e, idx) {
        const falta = o.itens.filter(i => i.situacao === 'FALTA').length, trans = o.itens.filter(i => i.situacao === 'TRANSITO').length;
        return `<button type="button" class="pm-card pm-borda-${o.situacao.toLowerCase()}" data-obra="${o.obra}" data-i="${idx}">
            <div class="pm-card-topo"><b>${obraFmt(o.obra)}</b><span class="pm-hora">${esc(e.hora)}</span></div>
            <div class="pm-etapa">${esc(e.descricao || 'Etapa ' + e.etapa)}${e.total ? ` <small>(${esc(e.etapa)}/${esc(e.total)})</small>` : ''}</div>
            ${e.status ? `<div class="pm-status">${esc(e.status)}</div>` : ''}
            ${e.obs ? `<div class="pm-card-obs">${esc(e.obs)}</div>` : ''}
            <div class="pm-card-rodape">${badge(o.situacao)}<span>${o.itens.length ? `${falta ? `<b class="pm-vermelho">${falta} em falta</b>` : trans ? `${trans} no trânsito` : `${o.itens.length} materiais`}` : ''}</span></div>
        </button>`;
    }

    function abrirModal(o, e) {
        $('pmModalCorpo').innerHTML = `
            <div class="pm-modal-topo">
                <div><div class="pm-modal-obra">${obraFmt(o.obra)}</div>
                <div class="pm-modal-data">📅 ${dataBR(e.iso)} ${esc(e.hora)}${e.incluida ? ` · programada em ${dataBR(e.incluida)}` : ''}</div></div>
                ${badge(o.situacao)}
            </div>
            <div class="pm-bloco"><span class="pm-rotulo">Etapa</span><div class="pm-etapa pm-etapa-grande">${esc(e.descricao || 'Etapa ' + e.etapa)}${e.total ? ` <small>(${esc(e.etapa)}/${esc(e.total)})</small>` : ''}</div></div>
            <div class="pm-bloco"><span class="pm-rotulo">Status da obra</span><div class="pm-status pm-status-grande">${esc(e.status || '-')}</div></div>
            <div class="pm-bloco"><span class="pm-rotulo">Observação da empreiteira</span><div class="pm-obs">${e.obs ? esc(e.obs) : '<i>Sem observação.</i>'}</div></div>
            ${o.etapas.length > 1 ? `<div class="pm-bloco"><span class="pm-rotulo">Outras etapas na janela</span>${o.etapas.filter(x => x !== e).map(x => `<div class="pm-outra">${dataBR(x.iso)} ${esc(x.hora)} · ${esc(x.descricao || 'Etapa ' + x.etapa)}</div>`).join('')}</div>` : ''}
            <div class="pm-bloco"><span class="pm-rotulo">Materiais da obra</span>${tabelaItens(o)}</div>`;
        $('pmModal').classList.add('aberto');
    }

    function fecharModal() { $('pmModal').classList.remove('aberto'); }

    function calendario(lista) {
        const hoje = janelaAtual.ini, dias = [];
        for (let k = 0; k < DIAS_JANELA; k++) { const d = new Date(hoje + 'T12:00:00'); d.setDate(d.getDate() + k); dias.push(isoDe(d)); }
        return dias.map(iso => {
            const d = new Date(iso + 'T12:00:00');
            const cartoes = [];
            lista.forEach(o => o.etapas.forEach((e, idx) => { if (e.iso === iso) cartoes.push({ o, e, idx }); }));
            cartoes.sort((a, b) => a.e.hora.localeCompare(b.e.hora) || a.o.obra.localeCompare(b.o.obra));
            const faltas = cartoes.filter(c => c.o.situacao === 'FALTA').length;
            return `<div class="pm-dia ${iso === hoje ? 'hoje' : ''} ${[0, 6].includes(d.getDay()) ? 'fimsemana' : ''}">
                <div class="pm-dia-topo">
                    <div><div class="pm-dia-nome">${d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')}</div>
                    <div class="pm-dia-num">${dataBR(iso).slice(0, 5)}</div></div>
                    <div class="pm-dia-cont">${cartoes.length} obra(s)${faltas ? `<br><b class="pm-vermelho">${faltas} c/ falta</b>` : ''}</div>
                </div>
                <div class="pm-dia-corpo">${cartoes.map(c => cartaoDia(c.o, c.e, c.idx)).join('') || '<div class="pm-dia-vazio">Sem obras</div>'}</div></div>`;
        }).join('');
    }

    function desenhar() {
        const lista = filtradas();
        const conta = k => obras.filter(o => o.situacao === k).length;
        const kpi = (icone, valor, rotulo, filtro, cor) => `<div class="rel-kpi ${filtro && filtroStatus === filtro ? 'active' : ''}" data-filtro="${filtro || ''}" style="${cor ? `border-color:${cor};` : ''}${filtro ? 'cursor:pointer;' : 'cursor:default;'}">
            <div class="rel-kpi-icone">${icone}</div><div class="rel-kpi-valor" ${cor ? `style="color:${cor}"` : ''}>${valor}</div><div class="rel-kpi-rotulo">${rotulo}</div></div>`;
        $('pmKpis').innerHTML =
            kpi('🏗️', obras.length, 'Obras nos 15 dias', '') +
            kpi('✅', conta('OK'), 'Atendidas', 'OK', '#48BB78') +
            kpi('🚚', conta('TRANSITO'), 'Dependem do trânsito', 'TRANSITO', '#ED8936') +
            kpi('❌', conta('FALTA'), 'Com falta', 'FALTA', '#E53E3E');
        $('pmTotal').textContent = `${lista.length} obra(s)`;
        $('pmObras').innerHTML = calendario(lista);

        $('pmFaltas').innerHTML = faltas.length ? `<table class="pm-tabela"><thead><tr>
            <th>Código</th><th>Material</th><th>Estoque</th><th>Trânsito</th><th>Demanda (15 dias)</th><th>Falta</th><th>Acaba em</th><th>Obras afetadas</th></tr></thead><tbody>${
            faltas.map(f => `<tr class="pm-linha-${f.falta > 0 ? 'falta' : 'transito'}">
                <td data-l="Código">${esc(f.cod)}</td><td data-l="Material">${esc(f.descricao)}</td>
                <td data-l="Estoque" class="pm-n">${fmtQtd(f.estoque)}</td>
                <td data-l="Trânsito" class="pm-n">${f.transito > 0 ? `🚚 ${fmtQtd(f.transito)}${f.chegada ? ' · ' + dataBR(f.chegada).slice(0, 5) : ''}` : '-'}</td>
                <td data-l="Demanda" class="pm-n">${fmtQtd(f.demanda)}</td>
                <td data-l="Falta" class="pm-n">${f.falta > 0 ? `<b class="pm-vermelho">${fmtQtd(f.falta)}</b>` : badge('TRANSITO')}</td>
                <td data-l="Acaba em">${obraFmt(f.primeira.obra)} · ${dataBR(f.primeira.iso).slice(0, 5)}</td>
                <td data-l="Obras" class="pm-n">${f.obras}</td></tr>`).join('')}</tbody></table>`
            : '<p class="pm-vazio">Nenhum material em falta para as obras dos próximos 15 dias. 🎉</p>';

        const av = $('pmAviso');
        av.style.display = avisos.length ? 'block' : 'none';
        av.innerHTML = avisos.map(esc).join('<br>');
    }

    // ---------- Excel: calendário, materiais e obras afetadas ----------
    function exportar() {
        if (typeof XLSX === 'undefined') return alert('Biblioteca de Excel não carregou. Verifique a internet e tente de novo.');
        const dia = iso => new Date(iso + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long' });
        const calendarioRows = [];
        obras.forEach(o => o.etapas.forEach(e => calendarioRows.push({
            'Data': dataBR(e.iso), 'Dia': dia(e.iso), 'Hora': e.hora, 'Obra': obraFmt(o.obra), 'Etapa': e.descricao || `Etapa ${e.etapa}`,
            'Status da obra': e.status || '', 'Situação dos materiais': ROTULO[o.situacao], 'Itens em falta': o.itens.filter(i => i.situacao === 'FALTA').length,
            'Itens no trânsito': o.itens.filter(i => i.situacao === 'TRANSITO').length, 'Observação da empreiteira': e.obs || '', _k: e.iso + e.hora })));
        calendarioRows.sort((a, b) => a._k.localeCompare(b._k)).forEach(r => delete r._k);
        const materiaisRows = faltas.map(f => ({
            'Código': f.cod, 'Material': f.descricao, 'Un.': f.un, 'Estoque': f.estoque, 'Em trânsito': f.transito, 'Chegada do trânsito': f.chegada ? dataBR(f.chegada) : '',
            'Demanda (15 dias)': f.demanda, 'Falta': f.falta, 'Situação': f.falta > 0 ? 'Falta material' : 'Depende do trânsito',
            'Acaba na obra': obraFmt(f.primeira.obra), 'Data da obra': dataBR(f.primeira.iso), 'Obras afetadas': f.obras }));
        const afetadasRows = [];
        obras.filter(o => o.situacao === 'FALTA' || o.situacao === 'TRANSITO').forEach(o => {
            const e = o.etapas[0], crit = o.itens.filter(i => i.situacao !== 'OK');
            afetadasRows.push({ 'Obra': obraFmt(o.obra), 'Data da programação': dataBR(e.iso), 'Hora': e.hora, 'Etapa': e.descricao || '', 'Situação': ROTULO[o.situacao],
                'Materiais críticos': crit.length, 'Detalhe': crit.map(i => `${i.cod} ${i.descricao} (${i.situacao === 'FALTA' ? 'falta ' + fmtQtd(i.falta) : 'trânsito'} ${i.un})`).join(' | ') });
        });
        const wb = XLSX.utils.book_new();
        [['Calendário', calendarioRows], ['Materiais', materiaisRows], ['Obras afetadas', afetadasRows]].forEach(([nome, linhas]) => {
            const ws = XLSX.utils.json_to_sheet(linhas.length ? linhas : [{ 'Sem registros': '' }]);
            ws['!cols'] = Object.keys(linhas[0] || { x: 1 }).map(k => ({ wch: Math.min(60, Math.max(k.length + 2, ...linhas.map(r => String(r[k] ?? '').length + 2))) }));
            XLSX.utils.book_append_sheet(wb, ws, nome);
        });
        XLSX.writeFile(wb, `previsao-de-materiais-${janelaAtual.ini}-a-${janelaAtual.fim}.xlsx`);
    }

    async function iniciar() {
        $('pmFaltas').innerHTML = '';
        $('pmObras').innerHTML = '<div class="empty-state">⏳ Carregando...</div>';
        const j = janelaAtual = janela();
        $('pmJanela').textContent = `${dataBR(j.ini)} → ${dataBR(j.fim)}`;
        const txt = await carregar();
        obras = obrasDaJanela(txt.programacao, j);
        faltas = simular(obras, materiaisPorObra(txt.materiais), estoqueDe(txt.estoque), transitoDe(txt.transito));
        desenhar();
    }

    let montado = false;
    window.SitaRelPrevisao = {
        async montar() {
            const erro = e => { console.error(e); $('pmObras').innerHTML = `<div class="empty-state" style="color:var(--cor-erro)">⚠️ ${esc(e.message)}</div>`; };
            if (!montado) {
                montado = true;
                $('pmKpis').addEventListener('click', e => {
                    const k = e.target.closest('.rel-kpi');
                    if (!k || !k.dataset.filtro) return;
                    filtroStatus = filtroStatus === k.dataset.filtro ? null : k.dataset.filtro;
                    desenhar();
                });
                $('pmObras').addEventListener('click', e => {
                    const c = e.target.closest('.pm-card');
                    if (!c) return;
                    const o = obras.find(x => x.obra === c.dataset.obra);
                    if (o) abrirModal(o, o.etapas[+c.dataset.i]);
                });
                $('pmModal').addEventListener('click', e => { if (e.target.id === 'pmModal' || e.target.closest('.pm-modal-fechar')) fecharModal(); });
                document.addEventListener('keydown', e => { if (e.key === 'Escape') fecharModal(); });
                ['pmFiltroObra', 'pmFiltroMaterial'].forEach(id => $(id).addEventListener('input', desenhar));
                $('pmLimpar').addEventListener('click', () => { $('pmFiltroObra').value = ''; $('pmFiltroMaterial').value = ''; filtroStatus = null; desenhar(); });
                $('pmRecarregar').addEventListener('click', () => iniciar().catch(erro));
                $('pmExportar').addEventListener('click', exportar);
            }
            try { await iniciar(); } catch (e) { erro(e); }
        }
    };
})();

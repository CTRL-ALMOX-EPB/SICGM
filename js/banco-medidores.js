(function () {
// Banco de Medidores — lista/cadastro via worker hidden-truth (D1 "controles", tabela banco_medidores).
// Situação e código vêm do arquivo MEDIDORES no R2; se o medidor não estiver lá, a API devolve "não encontrado no banco".
const API = 'https://hidden-truth-f37f.alefe-gomes-72f.workers.dev/api/banco-medidores';
const STATUS = ['ESTOQUE - PRATELEIRA', 'SEPARADO PARA ATENDER OBRA', 'TRAMITES REALIZADOS'];
const CLASSE_STATUS = { [STATUS[0]]: 'badge-estoque', [STATUS[1]]: 'badge-separado', [STATUS[2]]: 'badge-tramites' };

let dados = [];
let editando = null; // índice em `dados` em edição (null = novo)
let salvando = false;
const $ = id => document.getElementById(id);
const norm = s => String(s || '').trim().toUpperCase();
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const isoParaBR = d => (d || '').replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$3/$2/$1');

// dadosSessao vem do controles-dcmd.js (mesmo padrão das outras abas)
const cabecalhos = () => ({ 'Content-Type': 'application/json', 'X-User-Email': dadosSessao?.matricula || 'desconhecido', 'X-User-Perfil': dadosSessao?.perfil || 'desconhecido' });

async function chamar(url, opcoes) {
    const resp = await fetch(url, { ...opcoes, headers: cabecalhos() });
    const corpo = await resp.json().catch(() => ({}));
    if (!resp.ok) throw new Error(corpo.error || `Erro ${resp.status}`);
    return corpo;
}

async function carregar() {
    $('bm-contador').textContent = 'Carregando...';
    try {
        dados = (await chamar(API)).dados;
        renderizar();
    } catch (e) {
        $('bm-contador').textContent = '';
        $('bm-corpo').innerHTML = `<tr><td colspan="10" class="vazio">❌ Erro ao carregar: ${esc(e.message)}</td></tr>`;
    }
}

function filtrados() {
    const f = { m: norm($('bm-f-medidor').value), c: norm($('bm-f-codigo').value), o: norm($('bm-f-obra').value), p: $('bm-f-prog').value.trim(), s: $('bm-f-status').value };
    return dados.filter(r => (!f.m || norm(r.medidor).includes(f.m)) && (!f.c || norm(r.codigo).includes(f.c))
        && (!f.o || norm(r.obra).includes(f.o)) && (!f.p || isoParaBR(r.data_programacao).includes(f.p)) && (!f.s || r.status === f.s));
}

function renderizar() {
    const lista = filtrados();
    $('bm-contador').textContent = `${lista.length} de ${dados.length} medidores`;
    $('bm-corpo').innerHTML = lista.length ? lista.map(r => {
        const i = dados.indexOf(r);
        return `<tr><td><b>${esc(r.medidor)}</b></td><td>${esc(r.situacao)}</td><td>${esc(r.codigo)}</td>
            <td>${esc(r.lacre1)}<br>${esc(r.lacre2)}</td><td>${esc(r.caixa)}</td>
            <td><span class="badge ${CLASSE_STATUS[r.status]}">${esc(r.status)}</span></td>
            <td>${esc(r.obra)}</td><td>${esc(isoParaBR(r.data_programacao))}</td><td>${esc(r.observacao)}</td>
            <td><button class="bm-acao" title="Editar" onclick="BM.abrirModal(${i})">✏️</button>
                <button class="bm-acao" title="Excluir" onclick="BM.excluir(${i})">🗑️</button></td></tr>`;
    }).join('') : '<tr><td colspan="10" class="vazio">Nenhum medidor encontrado</td></tr>';
}

function limparFiltros() {
    ['bm-f-medidor', 'bm-f-codigo', 'bm-f-obra', 'bm-f-prog', 'bm-f-status'].forEach(id => $(id).value = '');
    renderizar();
}

function abrirModal(i) {
    editando = i === undefined ? null : i;
    const r = editando === null ? { status: STATUS[0] } : dados[i];
    $('bm-titulo').textContent = editando === null ? 'Novo medidor' : 'Editar medidor';
    $('bm-medidor').value = r.medidor || ''; $('bm-medidor').readOnly = editando !== null; // chave única não muda
    $('bm-lacre1').value = r.lacre1 || ''; $('bm-lacre2').value = r.lacre2 || '';
    $('bm-caixa').value = r.caixa || ''; $('bm-status').value = r.status;
    $('bm-obra').value = r.obra || ''; $('bm-prog').value = isoParaBR(r.data_programacao); $('bm-obs').value = r.observacao || '';
    $('bm-erro').textContent = '';
    $('bm-modal').hidden = false;
}
const fecharModal = () => { $('bm-modal').hidden = true; };

async function salvar(ev) {
    ev.preventDefault();
    if (salvando) return;
    const corpo = { medidor: $('bm-medidor').value, lacre1: $('bm-lacre1').value, lacre2: $('bm-lacre2').value, caixa: $('bm-caixa').value,
        status: $('bm-status').value, obra: $('bm-obra').value, data_programacao: $('bm-prog').value, observacao: $('bm-obs').value };
    if (corpo.data_programacao && !/^\d{2}\/\d{2}\/\d{4}$/.test(corpo.data_programacao.trim())) { $('bm-erro').textContent = 'Programação: use DD/MM/AAAA.'; return; }
    salvando = true; $('bm-erro').textContent = '';
    try {
        await chamar(editando === null ? API : `${API}/${dados[editando].id}`, { method: editando === null ? 'POST' : 'PUT', body: JSON.stringify(corpo) });
        fecharModal(); await carregar();
    } catch (e) {
        $('bm-erro').textContent = e.message;
    } finally { salvando = false; }
}

async function excluir(i) {
    if (!confirm(`Excluir o medidor ${dados[i].medidor}?`)) return;
    try { await chamar(`${API}/${dados[i].id}`, { method: 'DELETE' }); await carregar(); }
    catch (e) { alert('Erro ao excluir: ' + e.message); }
}

function exportarExcel() {
    const linhas = filtrados().map(r => ({ 'MEDIDOR': r.medidor, 'SITUAÇÃO': r.situacao, 'CÓDIGO': r.codigo, 'LACRES': r.lacre1 + ' / ' + r.lacre2,
        'CAIXA': r.caixa, 'STATUS': r.status, 'OBRA': r.obra, 'PROGRAMAÇÃO DA OBRA': isoParaBR(r.data_programacao), 'OBSERVAÇÃO': r.observacao }));
    const ws = XLSX.utils.json_to_sheet(linhas);
    ws['!cols'] = [16, 22, 22, 30, 10, 30, 16, 20, 30].map(wch => ({ wch }));
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Medidores');
    XLSX.writeFile(wb, `banco-medidores-${new Date().toISOString().slice(0, 10)}.xlsx`);
}

STATUS.forEach(s => { $('bm-f-status').add(new Option(s, s)); $('bm-status').add(new Option(s, s)); });
window.BM = { renderizar: carregar, filtrar: renderizar, limparFiltros, abrirModal, fecharModal, salvar, excluir, exportarExcel };
})();


// ============================================
// CONTROLES DCMD - FORMULÁRIO UNIFICADO
// Inclui MGM Online + Importação Excel
// v9 — base unificada de encarregados + blindagem de loading
// ============================================

console.log('🚀 Iniciando Controles DCMD - Formulário... (v9)');

const API_URL = 'https://hidden-truth-f37f.alefe-gomes-72f.workers.dev/api';
const R2_URL = 'https://pub-b5fbd1ddaff14047bf16aef93e8886dd.r2.dev';

// ============================================
// BASE UNIFICADA DE ENCARREGADOS
// equipe | nome | matricula
// ============================================

const ENCARREGADOS = [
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

// Mapa de valores legados (variações antigas) → nome canônico da base
const MAPA_ENCARREGADO_LEGADO = {
    'LUCIANO': 'LUCIANO MIGUEL BARBOSA',
    'VALENTIM': 'JOSE VALENTIM SANTOS',
    'VALETIM': 'JOSE VALENTIM SANTOS',
    'ANTONIO': 'ANTONIO MIGUEL DA SILVA',
    'ANTONIO.': 'ANTONIO MIGUEL DA SILVA',
    'ANTONIO D.': 'ANTONIO DIAS PACHECO JUNIOR',
    'EDILSON': 'EDILSON LEONCIO ALVES',
    'E. MARCELO': 'ERITON MARCELO GONCALVES DA SILVA',
    'MARCELO': 'ERITON MARCELO GONCALVES DA SILVA',
    'MARCELO (ERITON)': 'ERITON MARCELO GONCALVES DA SILVA',
    'ERITON': 'ERITON MARCELO GONCALVES DA SILVA',
    'MEYDSON': 'MEYDSON MENDONCA DA SILVA',
    'RIUSTON': 'RIUSTON BENTO DA SILVA',
    'ROBSON': 'ROBSON KLEBER GABRIEL DOS SANTOS',
    'ANDERSON': 'ANDERSON LUCAS DE ARAUJO',
    'MARCOS': 'MARCOS MANOEL DA SILVA',
    'LEANDRO': 'LEANDRO DE MELO ROCHA',
    'FRANCINALDO(DEDÉ)': 'FRANCINALDO JOSE DO NASCIMENTO',
    'FRANCINALDO (DEDÉ)': 'FRANCINALDO JOSE DO NASCIMENTO',
    'FRANCINALDO': 'FRANCINALDO JOSE DO NASCIMENTO',
    'DEDÉ': 'FRANCINALDO JOSE DO NASCIMENTO',
    'DEDE': 'FRANCINALDO JOSE DO NASCIMENTO',
    'MANOEL C.': 'MANOEL COSTA DA SILVA',
    'ERIVANIO': 'ERIVANIO ANANIAS DA SILVA',
    'PAULÃO': 'PAULO SERGIO DO NASCIMENTO',
    'PAULAO': 'PAULO SERGIO DO NASCIMENTO',
    'JUNIOR C.': 'JUNIOR CESAR DE ARAUJO',
    'JUNIOR LV': 'JUNIOR CESAR DE ARAUJO',
    'JÚNIOR': 'JUNIOR CESAR DE ARAUJO',
    'JUNIOR': 'JUNIOR CESAR DE ARAUJO',
    'DAMIÃO(MIMA)': 'DAMIAO GOMES DOS SANTOS',
    'DAMIÃO': 'DAMIAO GOMES DOS SANTOS',
    'DAMIAO': 'DAMIAO GOMES DOS SANTOS',
    'BRENO M.': 'BRENO MIGUEL DOS SANTOS',
    'BRENO': 'BRENO MIGUEL DOS SANTOS',
    'ALCIDES': 'ALCIDES HENRIQUE DE ARAUJO',
    'DEMILSON(PIM)': 'DEMILSON BRAZ DOS SANTOS',
    'DEMILSON': 'DEMILSON BRAZ DOS SANTOS',
    'SEVERINO': 'SEVERINO RAMOS PEREIRA DA SILVA',
    'LINDOMAR': 'LINDOMAR DE MELO SANTOS',
    'ROMARIO': 'ROMARIO FERREIRA DO NASCIMENTO',
    'ROMÁRIO': 'ROMARIO FERREIRA DO NASCIMENTO',
    'WALISSON': 'WALISSON LIRA DE LIMA',
    'MAYKE': 'JOSE MAYKE SOUZA DOS SANTOS',
    'JOSÉ JORDAN': '',
    'JOSE JORDAN': '',
    'CARLOS': '',
    'ISMAEL JÚNIO': '',
    'ISMAEL JUNIO': ''
};

function normalizarEncarregadoLegado(valor) {
    if (!valor) return '';
    const s = String(valor).trim();
    const exato = ENCARREGADOS.find(e => e.nome.toUpperCase() === s.toUpperCase());
    if (exato) return exato.nome;
    const chave = s.toUpperCase();
    if (Object.prototype.hasOwnProperty.call(MAPA_ENCARREGADO_LEGADO, chave)) {
        const legado = MAPA_ENCARREGADO_LEGADO[chave];
        if (legado === '') return '';
        const enc = ENCARREGADOS.find(e => e.nome.toUpperCase() === legado.toUpperCase());
        if (enc) return enc.nome;
        return legado;
    }
    return s;
}

function getDadosEncarregado(nomeOuMatricula) {
    if (!nomeOuMatricula) return null;
    const s = String(nomeOuMatricula).trim().toUpperCase();
    return ENCARREGADOS.find(e =>
        e.nome.toUpperCase() === s || e.matricula === s
    ) || null;
}

function gerarOptionsEncarregados(valorSelecionado = '') {
    const nomeCanonico = normalizarEncarregadoLegado(valorSelecionado);
    const sel = String(nomeCanonico || '').trim().toUpperCase();
    let html = '<option value="">Selecione...</option>';
    ENCARREGADOS.forEach(e => {
        const selected = (e.nome.toUpperCase() === sel) ? ' selected' : '';
        const mat = e.matricula ? ` · Mat: ${e.matricula}` : '';
        html += `<option value="${e.nome}" data-equipe="${e.equipe}" data-matricula="${e.matricula}"${selected}>${e.equipe} — ${e.nome}${mat}</option>`;
    });
    return html;
}

function preencherSelectEncarregados(select, valorSelecionado = '') {
    if (!select) return;
    select.innerHTML = gerarOptionsEncarregados(valorSelecionado);
}

function espelharEncarregado(selectId, matId, eqId) {
    const sel = document.getElementById(selectId);
    const mat = document.getElementById(matId);
    const eq = document.getElementById(eqId);
    if (!sel || !mat || !eq) return;
    const sync = () => {
        const dados = getDadosEncarregado(sel.value);
        mat.value = dados?.matricula || '';
        eq.value = dados?.equipe || '';
    };
    sel.removeEventListener('change', sync);
    sel.addEventListener('change', sync);
    sync();
}

function configurarEspelhamentoEncarregados() {
    espelharEncarregado('formEncarregado', 'formEncarregadoMatricula', 'formEncarregadoEquipe');
    espelharEncarregado('formEncarregadoMGM', 'formEncarregadoMGMMatricula', 'formEncarregadoMGMEquipe');
}

window.ENCARREGADOS = ENCARREGADOS;
window.MAPA_ENCARREGADO_LEGADO = MAPA_ENCARREGADO_LEGADO;
window.gerarOptionsEncarregados = gerarOptionsEncarregados;
window.preencherSelectEncarregados = preencherSelectEncarregados;
window.getDadosEncarregado = getDadosEncarregado;
window.normalizarEncarregadoLegado = normalizarEncarregadoLegado;
window.configurarEspelhamentoEncarregados = configurarEspelhamentoEncarregados;

// ============================================
// BASE UNIFICADA DE SEPARADORES
// nome | matricula | cargo   (valor gravado = nome completo)
// ============================================

const SEPARADORES = [
    { nome: 'ARLINDO RODRIGUES DE ARAUJO', matricula: '170419', cargo: 'ALMOXARIFE' },
    { nome: 'CARLOS ALEXANDRE DOS SANTOS', matricula: '171342', cargo: 'AUXILIAR DE ALMOXARIFADO' },
    { nome: 'ERICK VINICIUS DE MELO LIMA', matricula: '171223', cargo: 'AUXILIAR DE ALMOXARIFADO' },
    { nome: 'GILZARTE ALVES BATISTA', matricula: '171269', cargo: 'ASSISTENTE DE ALMOXARIFADO' },
    { nome: 'JEFFERSON DE OLIVEIRA RODRIGUES', matricula: '170686', cargo: 'ALMOXARIFE' },
    { nome: 'JOHN ENDERSON VIEIRA DE ALBUQUERQUE', matricula: '171164', cargo: 'AUXILIAR DE ALMOXARIFADO' },
    { nome: 'JOSE TRAJANO DA SILVA', matricula: '171350', cargo: 'AUXILIAR DE ALMOXARIFADO' },
    { nome: 'MARCOS DA SILVA SANTOS', matricula: '170890', cargo: 'ASSISTENTE DE ALMOXARIFADO' },
    { nome: 'MATHEUS LIMA MACHADO', matricula: '171208', cargo: 'AUXILIAR DE ALMOXARIFADO' },
    { nome: 'MIKAEL PEREIRA DA SILVA', matricula: '171398', cargo: 'AUXILIAR DE ALMOXARIFADO' },
    { nome: 'VALMIR RODRIGUES DA COSTA', matricula: '170943', cargo: 'AUXILIAR DE ALMOXARIFADO' },
    { nome: 'VALMIR SEVERINO DE LIMA SANTOS', matricula: '170342', cargo: 'ASSISTENTE DE ALMOXARIFADO' },
    { nome: 'WANDER MARQUES DO NASCIMENTO', matricula: '171374', cargo: 'AUXILIAR DE ALMOXARIFADO' }
];

// Valores que não são pessoas, mas já eram usados nos controles
const SEPARADORES_ESPECIAIS = ['NÃO PREENCHIDO', 'NÃO SEPARADA'];

// Valores legados (nomes curtos antigos) → nome canônico da base
const MAPA_SEPARADOR_LEGADO = {
    'ARLINDO': 'ARLINDO RODRIGUES DE ARAUJO',
    'CARLOS A.': 'CARLOS ALEXANDRE DOS SANTOS',
    'ERICK V.': 'ERICK VINICIUS DE MELO LIMA',
    'GILZARTE': 'GILZARTE ALVES BATISTA',
    'JEFFERSON': 'JEFFERSON DE OLIVEIRA RODRIGUES',
    'JOHN': 'JOHN ENDERSON VIEIRA DE ALBUQUERQUE',
    'TRAJANO': 'JOSE TRAJANO DA SILVA',
    'MARCOS': 'MARCOS DA SILVA SANTOS',
    'MATHEUS': 'MATHEUS LIMA MACHADO',
    'VALMIR R.': 'VALMIR RODRIGUES DA COSTA',
    'VALMIR S.': 'VALMIR SEVERINO DE LIMA SANTOS'
};

function normalizarSeparadorLegado(valor) {
    const s = String(valor || '').trim();
    if (!s) return '';
    const chave = s.toUpperCase();
    const exato = SEPARADORES.find(x => x.nome === chave);
    return exato ? exato.nome : (MAPA_SEPARADOR_LEGADO[chave] || s);
}

function getDadosSeparador(nomeOuMatricula) {
    const s = String(nomeOuMatricula || '').trim().toUpperCase();
    return s ? SEPARADORES.find(x => x.nome === s || x.matricula === s) || null : null;
}

// Só a base (e os 2 valores especiais): nome antigo sem correspondência fica em branco
function gerarOptionsSeparadores(valorSelecionado = '') {
    const sel = normalizarSeparadorLegado(valorSelecionado).toUpperCase();
    let html = '<option value="">Selecione...</option>';
    SEPARADORES.forEach(x => {
        html += `<option value="${x.nome}" data-matricula="${x.matricula}" data-cargo="${x.cargo}"${x.nome === sel ? ' selected' : ''}>${x.nome} · Mat: ${x.matricula}</option>`;
    });
    SEPARADORES_ESPECIAIS.forEach(v => { html += `<option value="${v}"${v === sel ? ' selected' : ''}>${v}</option>`; });
    return html;
}

function preencherSelectSeparadores(select, valorSelecionado = '') {
    if (select) select.innerHTML = gerarOptionsSeparadores(valorSelecionado);
}

window.SEPARADORES = SEPARADORES;
window.gerarOptionsSeparadores = gerarOptionsSeparadores;
window.preencherSelectSeparadores = preencherSelectSeparadores;
window.getDadosSeparador = getDadosSeparador;
window.normalizarSeparadorLegado = normalizarSeparadorLegado;

// ============================================
// MAPEAMENTO DOS TIPOS
// ============================================

const TIPOS = {
    'pendencia': {
        label: 'Pendência de Baixa',
        icon: '📌',
        endpoint: '/pendencia-baixa',
        tabela: 'pendencia_baixa',
        temItens: true
    },
    'aditivo': {
        label: 'Aditivo Sistêmico',
        icon: '📝',
        endpoint: '/aditivo-sistemico',
        tabela: 'aditivo_sistemico',
        temItens: true
    },
    'aditivo-fisico': {
        label: 'Aditivo Físico',
        icon: '🔧',
        endpoint: '/aditivo-fisico',
        tabela: 'aditivo_fisico',
        temItens: true
    },
    'farol': {
        label: 'Farol de Obras',
        icon: '🚦',
        endpoint: '/farol-obras',
        tabela: 'farol_obras',
        temItens: false
    },
    'devolucao': {
        label: 'Pendências de Devolução',
        icon: '📦',
        endpoint: '/pendencia-devolucao',
        tabela: 'pendencia_devolucao',
        temItens: false
    },
    'movimento': {
        label: 'Controle de Movimentações',
        icon: '📄',
        endpoint: '/movimento',
        tabela: 'movimento',
        temItens: false
    },
    'mgm': {
        label: 'MGM Online',
        icon: '📋',
        endpoint: '/mgm-online',
        tabela: 'mgm_online',
        temItens: true
    }
};

// ============================================
// VARIÁVEIS GLOBAIS
// ============================================

let perfilUsuario = 'OPERACIONAL';
let dadosSessao = null;
let controleAtual = null;
let tipoAtual = 'pendencia';
let materiaisCache = {};
let popupElement = null;
let overlayElement = null;
let linhasDocumentosMultiplos = [];
let tipoMgmSelecionado = 'UNICO';

// ============================================
// HELPERS DE LOADING (BLINDADOS)
// ============================================

function mostrarLoadingFormulario(texto) {
    const overlay = document.getElementById('loadingFormulario');
    const sub = document.getElementById('loadingSub');
    if (overlay) {
        overlay.classList.remove('hidden');
        overlay.style.display = 'flex';
    }
    if (sub && texto) sub.textContent = texto;
}

function esconderLoadingFormulario() {
    try {
        const overlay = document.getElementById('loadingFormulario');
        const form = document.getElementById('controleForm');
        
        if (overlay) {
            overlay.classList.add('hidden');
            setTimeout(() => {
                if (overlay.parentNode) overlay.style.display = 'none';
            }, 350);
        }
        
        if (form) {
            form.classList.add('pronto');
        }
    } catch (e) {
        console.warn('⚠️ Erro ao esconder loading:', e);
        // Fallback bruto: força esconder mesmo se der erro acima
        const overlay = document.getElementById('loadingFormulario');
        if (overlay) overlay.style.display = 'none';
    }
}

function mostrarErroLoadingFormulario(mensagem) {
    try {
        const overlay = document.getElementById('loadingFormulario');
        if (!overlay) return;
        
        const sub = document.getElementById('loadingSub');
        if (sub) sub.textContent = mensagem || 'Erro ao carregar';
        
        // Adiciona botão de recarregar
        const div = overlay.querySelector('.loading-erro') || document.createElement('div');
        div.className = 'loading-erro';
        div.style.cssText = 'margin-top:20px;display:flex;gap:10px;flex-wrap:wrap;justify-content:center;';
        div.innerHTML = `
            <button type="button" onclick="location.reload()" style="background:#4299E1;color:white;border:none;padding:10px 20px;border-radius:8px;cursor:pointer;font-weight:600;font-size:14px;">🔄 Recarregar</button>
            <button type="button" onclick="voltarParaPainel()" style="background:#E2E8F0;color:#4A5568;border:none;padding:10px 20px;border-radius:8px;cursor:pointer;font-weight:600;font-size:14px;">⬅ Voltar</button>
        `;
        if (!div.parentNode) overlay.appendChild(div);
    } catch (e) {
        console.warn('⚠️ Erro ao mostrar erro no loading:', e);
    }
}

// ============================================
// HELPERS DE NAVEGAÇÃO EM ABAS
// ============================================

function solicitarNovaAbaSeDisponivel(url, titulo) {
    if (typeof window.solicitarNovaAba === 'function') {
        window.solicitarNovaAba(url, titulo, url);
    } else {
        window.location.href = url;
    }
}

// ============================================
// UTILIDADES
// ============================================


function mostrarToast(mensagem, tipo = 'info') {
    const toastExistente = document.querySelector('.toast-notificacao');
    if (toastExistente) toastExistente.remove();
    
    const toast = document.createElement('div');
    toast.className = `toast-notificacao toast-${tipo}`;
    toast.innerHTML = mensagem;
    
    Object.assign(toast.style, {
        position: 'fixed',
        top: '20px',
        right: '20px',
        padding: '15px 25px',
        borderRadius: '8px',
        fontSize: '14px',
        fontWeight: '500',
        zIndex: '9999',
        maxWidth: '400px',
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)',
        transform: 'translateX(120%)',
        transition: 'transform 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        border: '1px solid rgba(255,255,255,0.2)',
        backdropFilter: 'blur(10px)'
    });
    
    const cores = {
        sucesso: { background: 'linear-gradient(135deg, #48bb78, #38a169)', color: '#ffffff' },
        erro: { background: 'linear-gradient(135deg, #fc8181, #e53e3e)', color: '#ffffff' },
        info: { background: 'linear-gradient(135deg, #63b3ed, #4299e1)', color: '#ffffff' },
        aviso: { background: 'linear-gradient(135deg, #f6ad55, #ed8936)', color: '#ffffff' }
    };
    
    const cor = cores[tipo] || cores.info;
    toast.style.background = cor.background;
    toast.style.color = cor.color;
    
    document.body.appendChild(toast);
    toast.offsetHeight;
    toast.style.transform = 'translateX(0)';
    
    setTimeout(() => {
        toast.style.transform = 'translateX(120%)';
        setTimeout(() => { if (toast.parentNode) toast.remove(); }, 400);
    }, 4000);
}

function carregarDadosUsuario() {
    if (typeof authService === 'undefined' || !authService) {
        console.error('❌ authService não disponível');
        CONFIG.irParaLogin();
        return null;
    }
    if (!authService.isLoggedIn()) {
        console.error('❌ Usuário não logado');
        CONFIG.irParaLogin();
        return null;
    }
    const user = authService.getUserData();
    if (!user) {
        console.error('❌ Dados do usuário não encontrados');
        CONFIG.irParaLogin();
        return null;
    }
    
    dadosSessao = {
        nome: user.nome,
        matricula: user.matricula,
        perfil: user.perfil,
        timestamp: Date.now()
    };
    perfilUsuario = user.perfil || 'OPERACIONAL';
    
    const userNameEl = document.getElementById('userName');
    const userRoleEl = document.getElementById('userRole');
    const userMatriculaEl = document.getElementById('userMatricula');
    const userAvatarEl = document.getElementById('userAvatar');
    
    if (userNameEl) userNameEl.textContent = user.nome || 'Usuário';
    if (userRoleEl) userRoleEl.textContent = user.perfil || 'OPERACIONAL';
    if (userMatriculaEl) userMatriculaEl.textContent = `Matrícula: ${user.matricula || '---'}`;
    if (userAvatarEl) userAvatarEl.textContent = (user.nome || 'U')[0].toUpperCase();
    
    console.log(`✅ Usuário autenticado: ${user.nome} (${user.perfil})`);
    return dadosSessao;
}

// ============================================
// CARREGAR MATERIAIS
// ============================================

async function carregarMateriais() {
    try {
        console.log(`🔄 Carregando materiais do R2 para depósito 1050...`);
        
        const response = await fetch(`${R2_URL}/posicacao-de-estoque/posicao-de-estoque-1050.txt`);
        
        if (!response.ok) {
            console.warn(`⚠️ Posição de estoque não encontrada`);
            return;
        }
        
        const texto = await response.text();
        const linhas = texto.trim().split('\n');
        
        materiaisCache = {};
        
        for (let i = 1; i < linhas.length; i++) {
            const linha = linhas[i].trim();
            if (!linha) continue;
            
            const partes = linha.split('\t');
            
            if (partes.length >= 6) {
                const codigo = partes[0].trim();
                const codreg = partes[1]?.trim() || '';
                const descricao = partes[2]?.trim() || '';
                const unidade = partes[3]?.trim() || 'UN';
                
                if (codigo && descricao) {
                    materiaisCache[codigo] = {
                        codigo,
                        codreg,
                        descricao,
                        unidade,
                        vlrult_cot: parseFloat(partes[4]?.trim().replace(',', '.') || '0') || 0,
                        saldo_oper: parseFloat(partes[5]?.trim().replace(',', '.') || '0') || 0
                    };
                }
            }
        }
        
        console.log(`✅ ${Object.keys(materiaisCache).length} materiais carregados do R2`);
        
    } catch (error) {
        console.error('❌ Erro ao carregar materiais:', error);
    }
}

function buscarMaterialArquivo(codigo) {
    codigo = String(codigo).trim();
    if (!codigo) return null;
    
    const codigoUpper = codigo.toUpperCase();
    
    for (const key of Object.keys(materiaisCache)) {
        if (key.toUpperCase() === codigoUpper) {
            return { ...materiaisCache[key], codigo: key };
        }
    }
    return null;
}

// ============================================
// NAVEGAÇÃO — voltar para painel NA ABA ATUAL
// ============================================

function voltarParaPainel() {
    const params = new URLSearchParams(window.location.search);
    const tipo = params.get('tipo') || 'pendencia';
    const url = `index.html?tipo=${tipo}`;
    navegarNaAbaAtual(url, 'Controles');
}

window.voltarParaPainel = voltarParaPainel;


function controlarBotoesNavegacao() {
    const btnTopo = document.getElementById('btnTopo');
    const btnFim = document.getElementById('btnFim');
    if (!btnTopo || !btnFim) return;
    
    const scrollY = window.scrollY;
    const alturaTotal = document.body.scrollHeight;
    const alturaVisivel = window.innerHeight;
    
    btnTopo.classList.toggle('visivel', scrollY > 200);
    btnFim.classList.toggle('visivel', scrollY + alturaVisivel < alturaTotal - 100);
}

function isCampoEditavel(elemento) {
    if (!elemento) return false;
    return elemento.offsetParent !== null && !elemento.disabled && !elemento.readOnly;
}

function getElementosEditaveis(container) {
    const elementos = container.querySelectorAll('input:not([readonly]):not([disabled]), select:not([disabled]), textarea:not([readonly]):not([disabled])');
    return Array.from(elementos).filter(el => el.offsetParent !== null);
}

function getNomeUsuarioLogado() {
    return dadosSessao?.nome || 'Usuário';
}

function getMatriculaUsuarioLogado() {
    return dadosSessao?.matricula || '---';
}

function formatarNumero(valor) {
    if (valor === undefined || valor === null || valor === '') return '';
    if (typeof valor === 'number' && !isNaN(valor)) return valor;
    let s = String(valor).trim().replace(',', '.').replace(/[^0-9.-]/g, '');
    const n = parseFloat(s);
    return isNaN(n) ? valor : n;
}

function formatarData(valor) {
    if (!valor) return '';
    
    const data = new Date(valor);
    if (!isNaN(data.getTime())) {
        return data.toISOString().split('T')[0];
    }
    
    const p1 = valor.split('/');
    if (p1.length === 3) {
        const dia = p1[0].padStart(2, '0');
        const mes = p1[1].padStart(2, '0');
        const ano = p1[2];
        if (ano.length === 4) return `${ano}-${mes}-${dia}`;
    }
    
    const p2 = valor.split('-');
    if (p2.length === 3) {
        const dia = p2[0].padStart(2, '0');
        const mes = p2[1].padStart(2, '0');
        const ano = p2[2];
        if (ano.length === 4) return `${ano}-${mes}-${dia}`;
    }
    
    return valor;
}

// ============================================
// NORMALIZA DATA DO EXCEL
// ============================================
function normalizarDataExcel(valor) {
    if (!valor) return '';
    
    if (valor instanceof Date && !isNaN(valor)) {
        const y = valor.getFullYear();
        const m = String(valor.getMonth() + 1).padStart(2, '0');
        const d = String(valor.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }
    
    const s = String(valor).trim();
    if (!s) return '';
    
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.substring(0, 10);
    
    const d = new Date(s);
    if (!isNaN(d.getTime()) && d.getFullYear() >= 2000 && d.getFullYear() <= 2099) {
        const y = d.getFullYear();
        const mo = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        return `${y}-${mo}-${dd}`;
    }
    
    const m1 = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})/);
    if (m1) {
        let a = parseInt(m1[1], 10);
        let b = parseInt(m1[2], 10);
        let c = m1[3];
        if (c.length === 2) c = '20' + c;
        
        if (a > 12) {
            return `${c}-${String(b).padStart(2, '0')}-${String(a).padStart(2, '0')}`;
        } else if (b > 12) {
            return `${c}-${String(a).padStart(2, '0')}-${String(b).padStart(2, '0')}`;
        } else {
            return `${c}-${String(b).padStart(2, '0')}-${String(a).padStart(2, '0')}`;
        }
    }
    
    const n = parseFloat(s);
    if (!isNaN(n) && n > 0 && n < 100000) {
        const epoch = new Date(1899, 11, 30);
        const dNum = new Date(epoch.getTime() + n * 86400000);
        const y = dNum.getFullYear();
        const mo = String(dNum.getMonth() + 1).padStart(2, '0');
        const dd = String(dNum.getDate()).padStart(2, '0');
        return `${y}-${mo}-${dd}`;
    }
    
    return '';
}

function parseNumeroExcel(valor) {
    if (valor === undefined || valor === null || valor === '') return 0;
    if (typeof valor === 'number') return Number.isFinite(valor) ? valor : 0;

    let s = String(valor).trim().replace(/\s/g, '').replace(/[^\d,.-]/g, '');
    if (!s) return 0;

    // Aceita padrão brasileiro (1.234,56) e internacional (1,234.56).
    if (s.includes(',') && s.includes('.')) {
        if (s.lastIndexOf(',') > s.lastIndexOf('.')) {
            s = s.replace(/\./g, '').replace(',', '.');
        } else {
            s = s.replace(/,/g, '');
        }
    } else if (s.includes(',')) {
        s = s.replace(',', '.');
    }

    const n = Number(s);
    return Number.isFinite(n) ? n : 0;
}

function normalizarCabecalho(txt) {
    if (!txt) return '';
    return String(txt)
        .toUpperCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/<[^>]+>/g, '')
        .replace(/[\s\n\t\r]+/g, '')
        .replace(/[.\-\/()_:]/g, '')
        .trim();
}

// ============================================
// VALIDAÇÃO DE DUPLICADOS
// ============================================

function verificarCodigoDuplicado(codigo, linhaAtual) {
    if (!codigo || codigo.trim() === '') return false;
    if (tipoAtual === 'aditivo') return false;
    
    const codigoUpper = codigo.trim().toUpperCase();
    const todasLinhas = document.querySelectorAll('#itemsBody tr');
    let duplicado = false;
    
    todasLinhas.forEach(linha => {
        if (linha === linhaAtual) return;
        const codigoInput = linha.querySelector('.item-codigo');
        if (!codigoInput) return;
        if (codigoInput.value.trim().toUpperCase() === codigoUpper) {
            duplicado = true;
        }
    });
    
    return duplicado;
}

function marcarCampoDuplicado(input, isDuplicado) {
    const isAditivoSistemico = tipoAtual === 'aditivo';
    
    if (isDuplicado && !isAditivoSistemico) {
        input.style.borderColor = '#FC8181';
        input.style.backgroundColor = '#FFF5F5';
        input.style.boxShadow = '0 0 0 3px rgba(252, 129, 129, 0.2)';
        input.title = `⚠️ Código duplicado!`;
        
        let aviso = input.parentNode.querySelector('.duplicado-aviso');
        if (!aviso) {
            aviso = document.createElement('span');
            aviso.className = 'duplicado-aviso';
            aviso.textContent = '⚠️';
            aviso.style.cssText = `position:absolute;right:4px;top:50%;transform:translateY(-50%);font-size:14px;color:#FC8181;`;
            input.parentNode.style.position = 'relative';
            input.parentNode.appendChild(aviso);
        }
    } else if (isDuplicado && isAditivoSistemico) {
        input.style.borderColor = '#F6AD55';
        input.style.backgroundColor = '#FFFAF0';
        input.style.boxShadow = '0 0 0 3px rgba(246, 173, 85, 0.15)';
        input.title = `ℹ️ Código duplicado (permitido)`;
        
        let aviso = input.parentNode.querySelector('.duplicado-aviso');
        if (!aviso) {
            aviso = document.createElement('span');
            aviso.className = 'duplicado-aviso';
            aviso.textContent = 'ℹ️';
            aviso.style.cssText = `position:absolute;right:4px;top:50%;transform:translateY(-50%);font-size:14px;color:#F6AD55;`;
            input.parentNode.style.position = 'relative';
            input.parentNode.appendChild(aviso);
        }
    } else {
        input.style.borderColor = '';
        input.style.backgroundColor = '';
        input.style.boxShadow = '';
        input.title = '';
        const aviso = input.parentNode.querySelector('.duplicado-aviso');
        if (aviso) aviso.remove();
    }
}

function verificarECorrigirDuplicados() {
    const codigosMap = new Map();
    const linhas = document.querySelectorAll('#itemsBody tr');
    let temDuplicado = false;
    
    linhas.forEach(linha => {
        const codigoInput = linha.querySelector('.item-codigo');
        if (!codigoInput) return;
        const codigo = codigoInput.value.trim().toUpperCase();
        if (codigo === '') { marcarCampoDuplicado(codigoInput, false); return; }
        if (!codigosMap.has(codigo)) codigosMap.set(codigo, []);
        codigosMap.get(codigo).push(codigoInput);
    });
    
    codigosMap.forEach((inputs) => {
        if (inputs.length > 1) {
            temDuplicado = true;
            inputs.forEach(input => marcarCampoDuplicado(input, true));
        } else {
            inputs.forEach(input => marcarCampoDuplicado(input, false));
        }
    });
    
    return temDuplicado;
}

function validarDuplicadosAntesDeSalvar() {
    if (tipoAtual === 'aditivo') {
        verificarECorrigirDuplicados();
        return false;
    }
    
    const codigosMap = new Map();
    const linhas = document.querySelectorAll('#itemsBody tr');
    let duplicadoEncontrado = false;
    let duplicadosLista = [];
    
    linhas.forEach(linha => {
        const codigoInput = linha.querySelector('.item-codigo');
        if (!codigoInput) return;
        const codigo = codigoInput.value.trim().toUpperCase();
        if (codigo === '') return;
        if (!codigosMap.has(codigo)) codigosMap.set(codigo, []);
        codigosMap.get(codigo).push(codigoInput);
    });
    
    codigosMap.forEach((inputs, codigo) => {
        if (inputs.length > 1) {
            duplicadoEncontrado = true;
            duplicadosLista.push(codigo);
            inputs.forEach(input => marcarCampoDuplicado(input, true));
        } else {
            inputs.forEach(input => marcarCampoDuplicado(input, false));
        }
    });
    
    if (duplicadoEncontrado) {
        mostrarToast(`⚠️ Códigos duplicados: ${duplicadosLista.join(', ')}`, 'erro');
    }
    
    return duplicadoEncontrado;
}

function validarDuplicadosNoPaste(linhas, elementoAlvo) {
    const codigosExistentes = [];
    const linhasExistentes = document.querySelectorAll('#itemsBody tr');
    
    linhasExistentes.forEach(linha => {
        const codigoInput = linha.querySelector('.item-codigo');
        if (codigoInput) {
            const codigo = codigoInput.value.trim().toUpperCase();
            if (codigo) codigosExistentes.push(codigo);
        }
    });
    
    const duplicados = [];
    const novosCodigos = [];
    
    linhas.forEach(linha => {
        const codigo = linha.trim().toUpperCase();
        if (!codigo) return;
        if (codigosExistentes.includes(codigo) || novosCodigos.includes(codigo)) {
            if (!duplicados.includes(codigo)) duplicados.push(codigo);
        } else {
            novosCodigos.push(codigo);
        }
    });
    
    if (duplicados.length > 0) {
        setTimeout(() => verificarECorrigirDuplicados(), 100);
    }
    
    return duplicados;
}

function configurarValidacaoDuplicados() {
    const codigosInputs = document.querySelectorAll('.item-codigo');
    codigosInputs.forEach(input => {
        input.removeEventListener('blur', handleValidacaoDuplicado);
        input.removeEventListener('input', handleValidacaoDuplicadoInput);
        input.addEventListener('blur', handleValidacaoDuplicado);
        input.addEventListener('input', handleValidacaoDuplicadoInput);
    });
}

function handleValidacaoDuplicado(e) {
    verificarECorrigirDuplicados();
}

function handleValidacaoDuplicadoInput(e) {
    verificarECorrigirDuplicados();
}

// ============================================
// BUSCAR MATERIAL
// ============================================

async function buscarMaterial(input) {
    const codigo = input.value.trim();
    if (!codigo) {
        mostrarToast('⚠️ Digite um código', 'aviso');
        return;
    }
    
    const row = input.closest('tr');
    const descInput = row.querySelector('.item-descricao');
    const undInput = row.querySelector('.item-unidade');
    
    input.value = codigo.toUpperCase();
    
    const isAditivoSistemico = tipoAtual === 'aditivo';
    const material = buscarMaterialArquivo(input.value);
    
    if (!material) {
        mostrarToast('⚠️ Código não encontrado', 'aviso');
        if (descInput) descInput.value = '';
        if (undInput) undInput.value = '';
        marcarCampoDuplicado(input, false);
        verificarECorrigirDuplicados();
        return;
    }
    
    if (descInput) descInput.value = material.descricao || '';
    if (undInput) undInput.value = material.unidade || 'UN';
    
    const isDuplicado = verificarCodigoDuplicado(input.value, row);
    
    if (isDuplicado && !isAditivoSistemico) {
        verificarECorrigirDuplicados();
        mostrarToast(`⚠️ Código "${input.value}" já adicionado neste controle!`, 'aviso');
        return;
    }
    
    if (isDuplicado && isAditivoSistemico) {
        verificarECorrigirDuplicados();
        mostrarToast(`ℹ️ Código "${input.value}" duplicado (permitido)`, 'info');
        return;
    }
    
    marcarCampoDuplicado(input, false);
    verificarECorrigirDuplicados();
    mostrarToast(`✅ ${material.descricao}`, 'sucesso');
}

window.buscarMaterial = buscarMaterial;

// ============================================
// NAVEGAÇÃO POR TECLADO EM SELECTS
// ============================================

function configurarNavegacaoSelectPorNumero() {
    const selects = document.querySelectorAll('#itemsBody select:not([disabled])');
    selects.forEach(select => {
        if (select._navNumeroConfigurado) return;
        select._navNumeroConfigurado = true;
        select.removeEventListener('keydown', handleSelectNumeroTeclado);
        select.addEventListener('keydown', handleSelectNumeroTeclado);
    });
}

function handleSelectNumeroTeclado(e) {
    const select = e.target;
    if (select.tagName !== 'SELECT' || select.disabled) return;
    const key = e.key;
    
    if (/^[1-9]$/.test(key)) {
        e.preventDefault();
        e.stopPropagation();
        const numero = parseInt(key);
        const options = Array.from(select.options);
        const targetIndex = numero - 1;
        
        if (targetIndex < options.length) {
            select.selectedIndex = targetIndex;
            select.dispatchEvent(new Event('change', { bubbles: true }));
            select.style.borderColor = '#48BB78';
            setTimeout(() => { select.style.borderColor = ''; }, 300);
        }
    }
}

function atualizarNavegacaoSelects() {
    setTimeout(() => configurarNavegacaoSelectPorNumero(), 100);

    // [FIX MGM] Chamado após adicionar/remover/colar linhas, então é o ponto
    // mais confiável para manter o contador "📋 Itens da MGM (N itens)" vivo.
    atualizarContadorItensMGM();
}

// ============================================
// MÚLTIPLOS DOCUMENTOS
// ============================================

function toggleTipoMgm() {
    const radios = document.querySelectorAll('input[name="tipoMgm"]');
    let selecionado = 'UNICO';
    radios.forEach(r => { if (r.checked) selecionado = r.value; });
    tipoMgmSelecionado = selecionado;
    
    const campoDataUnica = document.getElementById('campoDataUnica');
    const secaoDocumentosMultiplos = document.getElementById('secaoDocumentosMultiplos');
    const campoDataProgramacao = document.getElementById('campoDataProgramacao');
    const formDataUnica = document.getElementById('formDataUnica');
    
    if (selecionado === 'UNICO') {
        if (campoDataUnica) campoDataUnica.style.display = 'block';
        if (secaoDocumentosMultiplos) secaoDocumentosMultiplos.style.display = 'none';
        if (campoDataProgramacao) campoDataProgramacao.style.display = 'none';
        linhasDocumentosMultiplos = [];
        const container = document.getElementById('containerDocumentosMultiplos');
        if (container) container.innerHTML = '';
        if (formDataUnica) formDataUnica.disabled = false;
    } else {
        if (campoDataUnica) campoDataUnica.style.display = 'none';
        if (secaoDocumentosMultiplos) secaoDocumentosMultiplos.style.display = 'block';
        if (campoDataProgramacao) campoDataProgramacao.style.display = 'none';
        if (formDataUnica) formDataUnica.disabled = true;
        
        const container = document.getElementById('containerDocumentosMultiplos');
        const linhasExistentes = container ? container.querySelectorAll('.linha-documento-multiplo') : [];
        if (linhasExistentes.length === 0) adicionarLinhaDocumentoMultiplo();
        
        setTimeout(() => {
            configurarNavegacaoDocumentosMultiplos();
            configurarPasteDocumentosMultiplos();
        }, 100);
    }
}

window.toggleTipoMgm = toggleTipoMgm;

function adicionarLinhaDocumentoMultiplo(codigo = '', data = '') {
    const container = document.getElementById('containerDocumentosMultiplos');
    if (!container) return;
    
    const id = Date.now() + Math.random();
    linhasDocumentosMultiplos.push({ id, codigo, data });
    
    const div = document.createElement('div');
    div.className = 'linha-documento-multiplo';
    div.dataset.id = id;
    div.innerHTML = `
        <input type="text" class="input-doc-codigo" placeholder="Ex: 2601509345" value="${codigo}" data-id="${id}">
        <input type="date" class="input-doc-data" value="${data}" data-id="${id}">
        <button type="button" class="btn-remover-doc" onclick="removerLinhaDocumentoMultiplo(${id})" title="Remover linha">✕</button>
    `;
    container.appendChild(div);
    
    setTimeout(() => {
        configurarNavegacaoDocumentosMultiplos();
        configurarPasteDocumentosMultiplos();
        const primeiroInput = div.querySelector('.input-doc-codigo');
        if (primeiroInput && !codigo) setTimeout(() => primeiroInput.focus(), 100);
    }, 50);
}

window.adicionarLinhaDocumentoMultiplo = adicionarLinhaDocumentoMultiplo;

function removerLinhaDocumentoMultiplo(id) {
    if (linhasDocumentosMultiplos.length <= 1) {
        mostrarToast('⚠️ É necessário ter pelo menos um documento', 'aviso');
        return;
    }
    linhasDocumentosMultiplos = linhasDocumentosMultiplos.filter(l => l.id !== id);
    const container = document.getElementById('containerDocumentosMultiplos');
    if (container) {
        const div = container.querySelector(`.linha-documento-multiplo[data-id="${id}"]`);
        if (div) div.remove();
    }
    setTimeout(() => {
        configurarNavegacaoDocumentosMultiplos();
        configurarPasteDocumentosMultiplos();
    }, 50);
}

window.removerLinhaDocumentoMultiplo = removerLinhaDocumentoMultiplo;

function obterDocumentosMultiplos() {
    const linhas = document.querySelectorAll('#containerDocumentosMultiplos .linha-documento-multiplo');
    const documentos = [];
    linhas.forEach(linha => {
        const codigoInput = linha.querySelector('.input-doc-codigo');
        const dataInput = linha.querySelector('.input-doc-data');
        const codigo = codigoInput ? codigoInput.value.trim() : '';
        const data = dataInput ? dataInput.value.trim() : '';
        if (codigo && data) documentos.push({ codigo, data });
    });
    return documentos;
}

window.obterDocumentosMultiplos = obterDocumentosMultiplos;

function configurarNavegacaoDocumentosMultiplos() {
    const inputs = document.querySelectorAll('#containerDocumentosMultiplos input:not([readonly]):not([disabled])');
    inputs.forEach(input => {
        input.removeEventListener('keydown', handleDocumentoTecladoGlobal);
        input.addEventListener('keydown', handleDocumentoTecladoGlobal);
    });
}

function handleDocumentoTecladoGlobal(e) {
    const target = e.target;
    const key = e.key;
    const container = document.getElementById('containerDocumentosMultiplos');
    if (!container || !container.contains(target)) return;
    
    if (key === 'Enter') {
        const isCodigo = target.classList.contains('input-doc-codigo');
        const isData = target.classList.contains('input-doc-data');
        const row = target.closest('.linha-documento-multiplo');
        if (!row) return;
        const rows = container.querySelectorAll('.linha-documento-multiplo');
        const currentIndex = Array.from(rows).indexOf(row);
        
        e.preventDefault();
        e.stopPropagation();
        
        if (isCodigo) {
            const dataInput = row.querySelector('.input-doc-data');
            if (dataInput) { dataInput.focus(); dataInput.select(); return; }
        }
        
        if (isData) {
            const nextRow = rows[currentIndex + 1];
            if (nextRow) {
                const nextCodigo = nextRow.querySelector('.input-doc-codigo');
                if (nextCodigo) { nextCodigo.focus(); nextCodigo.select(); return; }
            } else {
                const cod = row.querySelector('.input-doc-codigo')?.value || '';
                const dat = row.querySelector('.input-doc-data')?.value || '';
                if (cod && dat) {
                    adicionarLinhaDocumentoMultiplo();
                    setTimeout(() => {
                        const novasRows = container.querySelectorAll('.linha-documento-multiplo');
                        const ultima = novasRows[novasRows.length - 1];
                        const novoCodigo = ultima?.querySelector('.input-doc-codigo');
                        if (novoCodigo) { novoCodigo.focus(); novoCodigo.select(); }
                    }, 100);
                }
            }
        }
    }
}

function configurarPasteDocumentosMultiplos() {
    const codigos = document.querySelectorAll('.input-doc-codigo');
    codigos.forEach(el => {
        if (el._pasteConfigurado) return;
        el._pasteConfigurado = true;
        el.removeEventListener('paste', handleDocumentoPasteGlobal);
        el.addEventListener('paste', handleDocumentoPasteGlobal);
    });
}

function handleDocumentoPasteGlobal(e) {
    const target = e.target;
    if (!target.classList.contains('input-doc-codigo')) return;
    const dados = e.clipboardData || window.clipboardData;
    if (!dados) return;
    const texto = dados.getData('text/plain');
    if (!texto || texto.trim() === '') return;
    const linhas = texto.split('\n').filter(line => line.trim() !== '');
    if (linhas.length <= 1) return;
    e.preventDefault();
    e.stopPropagation();
    processarPasteDocumentosMultiplos(linhas, target);
}

function processarPasteDocumentosMultiplos(linhas, elementoAlvo) {
    const container = document.getElementById('containerDocumentosMultiplos');
    if (!container) return;
    const rowAtual = elementoAlvo.closest('.linha-documento-multiplo');
    const rows = container.querySelectorAll('.linha-documento-multiplo');
    const currentIndex = Array.from(rows).indexOf(rowAtual);
    const cod = rowAtual.querySelector('.input-doc-codigo')?.value || '';
    const dat = rowAtual.querySelector('.input-doc-data')?.value || '';
    const linhaVazia = !cod && !dat;
    const startIndex = linhaVazia ? currentIndex : currentIndex + 1;
    
    if (!linhaVazia) {
        adicionarLinhaDocumentoMultiplo();
        setTimeout(() => processarPasteDocumentosLinhas(linhas, startIndex), 50);
    } else {
        processarPasteDocumentosLinhas(linhas, startIndex);
    }
}

function processarPasteDocumentosLinhas(linhas, startIndex) {
    const container = document.getElementById('containerDocumentosMultiplos');
    let rows = container.querySelectorAll('.linha-documento-multiplo');
    let index = startIndex;
    let processadas = 0;
    const dataAtual = new Date().toISOString().split('T')[0];
    
    for (let i = 0; i < linhas.length; i++) {
        let valor = linhas[i].trim();
        if (!valor) continue;
        let codigo = valor;
        let data = '';
        if (valor.includes('\t')) {
            const partes = valor.split('\t');
            codigo = partes[0].trim();
            data = partes[1]?.trim() || '';
        }
        let dataConvertida = data ? normalizarDataExcel(data) : dataAtual;
        if (!dataConvertida) dataConvertida = dataAtual;
        
        rows = container.querySelectorAll('.linha-documento-multiplo');
        if (index >= rows.length) {
            const id = Date.now() + Math.random() + i;
            linhasDocumentosMultiplos.push({ id, codigo, data: dataConvertida });
            const div = document.createElement('div');
            div.className = 'linha-documento-multiplo';
            div.dataset.id = id;
            div.innerHTML = `
                <input type="text" class="input-doc-codigo" placeholder="Ex: 2601509345" value="${codigo}" data-id="${id}">
                <input type="date" class="input-doc-data" value="${dataConvertida}" data-id="${id}">
                <button type="button" class="btn-remover-doc" onclick="removerLinhaDocumentoMultiplo(${id})" title="Remover linha">✕</button>
            `;
            container.appendChild(div);
        } else {
            const row = rows[index];
            const c = row.querySelector('.input-doc-codigo');
            const d = row.querySelector('.input-doc-data');
            if (c) c.value = codigo;
            if (d) d.value = dataConvertida;
        }
        processadas++;
        index++;
    }
    
    setTimeout(() => {
        configurarNavegacaoDocumentosMultiplos();
        configurarPasteDocumentosMultiplos();
    }, 100);
    
    mostrarToast(`✅ ${processadas} documentos colados!`, 'sucesso');
}

// ============================================
// POP-UP DE DESCRIÇÃO
// ============================================

function inicializarPopup() {
    popupElement = document.getElementById('descricao-popup');
    overlayElement = document.getElementById('popup-overlay');
}

function mostrarPopup(input) {
    if (!popupElement || !overlayElement) inicializarPopup();
    if (!popupElement || !overlayElement) return;
    
    const row = input.closest('tr');
    if (!row) return;
    const codigoInput = row.querySelector('.item-codigo');
    const descInput = row.querySelector('.item-descricao');
    const undInput = row.querySelector('.item-unidade');
    if (!codigoInput || !descInput) return;
    
    const codigo = codigoInput.value.trim();
    const descricao = descInput.value.trim();
    const unidade = undInput ? undInput.value.trim() : '-';
    if (!codigo || !descricao) { fecharPopup(); return; }
    
    popupElement.innerHTML = `
        <span class="popup-titulo">📦 ${codigo}</span>
        <span class="popup-texto">${descricao}</span>
        ${unidade && unidade !== '-' ? `<span class="popup-codigo">UND: ${unidade}</span>` : ''}
    `;
    
    const rect = input.getBoundingClientRect();
    const popupWidth = Math.min(400, window.innerWidth - 40);
    const popupHeight = popupElement.offsetHeight || 100;
    let top = rect.bottom + 10;
    let left = rect.left + (rect.width / 2);
    
    if (top + popupHeight > window.innerHeight - 20) {
        top = rect.top - popupHeight - 10;
        popupElement.classList.add('popup-bottom');
    } else {
        popupElement.classList.remove('popup-bottom');
    }
    if (left - popupWidth / 2 < 10) left = 10 + popupWidth / 2;
    else if (left + popupWidth / 2 > window.innerWidth - 10) left = window.innerWidth - 10 - popupWidth / 2;
    
    popupElement.style.left = left + 'px';
    popupElement.style.top = top + 'px';
    popupElement.style.maxWidth = popupWidth + 'px';
    popupElement.classList.add('show');
    overlayElement.classList.add('active');
}

function fecharPopup() {
    if (popupElement) popupElement.classList.remove('show');
    if (overlayElement) overlayElement.classList.remove('active');
}

function configurarPopupDescricao() {
    const descricoes = document.querySelectorAll('.item-descricao');
    descricoes.forEach(function(descInput) {
        if (descInput._popupConfigurado) return;
        descInput._popupConfigurado = true;
        descInput.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            if (popupElement && popupElement.classList.contains('show')) { fecharPopup(); return; }
            mostrarPopup(this);
        });
    });
    document.addEventListener('click', function(e) {
        const descInput = e.target.closest('.item-descricao');
        const popup = e.target.closest('.descricao-popup');
        if (!descInput && !popup && popupElement && popupElement.classList.contains('show')) fecharPopup();
    });
}

// ============================================
// NAVEGAÇÃO POR TECLADO
// ============================================

function configurarNavegacaoTeclado() {
    const elementos = document.querySelectorAll('#controleForm input:not([readonly]):not([disabled]), #controleForm select:not([disabled]), #controleForm textarea:not([readonly]):not([disabled])');
    elementos.forEach(function(el) {
        el.removeEventListener('keydown', handleTeclado);
        el.addEventListener('keydown', handleTeclado);
    });
}

function handleTeclado(e) {
    const key = e.key;
    const target = e.target;
    if (!isCampoEditavel(target)) return;
    const isInTable = target.closest('table');
    const isSelect = target.tagName === 'SELECT';
    const isNumberInput = target.tagName === 'INPUT' && target.type === 'number';

    if (isSelect && /^[1-9]$/.test(key)) {
        e.preventDefault();
        e.stopPropagation();
        const numero = parseInt(key);
        const options = Array.from(target.options);
        const targetIndex = numero - 1;
        if (targetIndex < options.length) {
            target.selectedIndex = targetIndex;
            target.dispatchEvent(new Event('change', { bubbles: true }));
        }
        return;
    }

    if (isInTable && (key === 'ArrowLeft' || key === 'ArrowRight')) {
        if (!isNumberInput) {
            try {
                const start = target.selectionStart;
                const end = target.selectionEnd;
                const len = (target.value || '').length;
                if (key === 'ArrowLeft' && start > 0) return;
                if (key === 'ArrowRight' && end < len) return;
            } catch (_) {}
        }
        e.preventDefault();
        e.stopPropagation();
        navegarHorizontalTabela(target, key === 'ArrowRight' ? 1 : -1);
        return;
    }

    if (key === 'Enter') {
        if (target.tagName === 'TEXTAREA' && e.shiftKey) return;
        e.preventDefault();
        if (isInTable) {
            const proximo = navegarParaProximoCampoAbaixo(target);
            if (!proximo) {
                adicionarLinhaItem();
                setTimeout(() => {
                    const novas = document.querySelectorAll('#itemsBody tr');
                    const ultima = novas[novas.length - 1];
                    const primeiro = ultima?.querySelector('.item-codigo');
                    if (primeiro && isCampoEditavel(primeiro)) { primeiro.focus(); primeiro.select(); }
                }, 50);
            }
            return;
        }
        navegarVerticalFormulario(target, 1);
        return;
    }

    if (key === 'ArrowDown' || key === 'ArrowUp') {
        if (isSelect) return;
        e.preventDefault();
        const dir = key === 'ArrowDown' ? 1 : -1;
        if (isInTable) navegarVerticalTabela(target, dir);
        else navegarVerticalFormulario(target, dir);
        return;
    }
}

function navegarParaProximoCampoAbaixo(element) {
    const row = element.closest('tr');
    const table = element.closest('table');
    if (!row || !table) return null;
    const rows = Array.from(table.querySelectorAll('tbody tr'));
    const idx = rows.indexOf(row);
    if (idx === -1 || idx === rows.length - 1) return null;
    const cells = Array.from(row.querySelectorAll('td'));
    let targetCellIdx = -1;
    cells.forEach((cell, i) => {
        if (cell.querySelector('input, select, textarea') === element ||
            Array.from(cell.querySelectorAll('input, select, textarea')).includes(element)) {
            targetCellIdx = i;
        }
    });
    if (targetCellIdx === -1) return null;
    const nextRow = rows[idx + 1];
    const nextCells = nextRow.querySelectorAll('td');
    if (targetCellIdx >= nextCells.length) return null;
    const target = nextCells[targetCellIdx].querySelector('input:not([readonly]):not([disabled]), select:not([disabled]), textarea:not([readonly]):not([disabled])');
    if (target && isCampoEditavel(target)) { target.focus(); if (target.type === 'text') target.select(); return target; }
    return null;
}

function navegarVerticalFormulario(element, direcao) {
    const visiveis = getElementosEditaveis(document.getElementById('controleForm'));
    const idx = visiveis.indexOf(element);
    if (idx === -1) return;
    const rect = element.getBoundingClientRect();
    const y = rect.top + rect.height / 2;
    let melhor = null, dist = Infinity;
    for (let i = 0; i < visiveis.length; i++) {
        if (i === idx) continue;
        const r = visiveis[i].getBoundingClientRect();
        const cy = r.top + r.height / 2;
        if (direcao === 1 && cy <= y + 5) continue;
        if (direcao === -1 && cy >= y - 5) continue;
        const d = Math.abs(cy - y) * 2 + Math.abs(r.left - rect.left) * 0.5;
        if (d < dist) { dist = d; melhor = visiveis[i]; }
    }
    if (melhor) { melhor.focus(); if (melhor.type === 'text') melhor.select(); }
}

function navegarVerticalTabela(element, direcao) {
    const row = element.closest('tr');
    const table = element.closest('table');
    if (!row || !table) return;
    const rows = Array.from(table.querySelectorAll('tbody tr'));
    const idx = rows.indexOf(row);
    if (idx === -1) return;
    const targetIdx = idx + direcao;
    if (targetIdx < 0 || targetIdx >= rows.length) return;
    const targetRow = rows[targetIdx];
    const cells = Array.from(row.querySelectorAll('td'));
    let cellIdx = -1;
    cells.forEach((cell, i) => {
        if (Array.from(cell.querySelectorAll('input, select, textarea')).includes(element)) cellIdx = i;
    });
    if (cellIdx === -1) {
        const first = targetRow.querySelector('input:not([readonly]):not([disabled]), select:not([disabled]), textarea:not([readonly]):not([disabled])');
        if (first && isCampoEditavel(first)) first.focus();
        return;
    }
    const targetCells = targetRow.querySelectorAll('td');
    if (cellIdx >= targetCells.length) return;
    const target = targetCells[cellIdx].querySelector('input:not([readonly]):not([disabled]), select:not([disabled]), textarea:not([readonly]):not([disabled])');
    if (target && isCampoEditavel(target)) { target.focus(); if (target.type === 'text') target.select(); }
}

function navegarHorizontalTabela(element, direcao) {
    const row = element.closest('tr');
    if (!row) return;
    const celulasEditaveis = [];
    const cells = Array.from(row.querySelectorAll('td'));
    cells.forEach((cell) => {
        const inputs = cell.querySelectorAll('input:not([readonly]):not([disabled]), select:not([disabled]), textarea:not([readonly]):not([disabled])');
        inputs.forEach(inp => {
            if (isCampoEditavel(inp)) celulasEditaveis.push(inp);
        });
    });
    let currentIndex = celulasEditaveis.indexOf(element);
    if (currentIndex === -1) return;
    const targetIndex = currentIndex + direcao;
    if (targetIndex < 0 || targetIndex >= celulasEditaveis.length) return;
    const next = celulasEditaveis[targetIndex];
    if (next && isCampoEditavel(next)) {
        next.focus();
        if (next.tagName === 'INPUT' && (next.type === 'text' || next.type === 'number')) {
            try { next.select(); } catch (_) {}
        }
    }
}

// ============================================
// BULK PASTE
// ============================================

function configurarPasteEmMassa() {
    const campos = document.querySelectorAll('#itemsBody input:not([readonly]):not([disabled]), #itemsBody select:not([disabled])');
    campos.forEach(campo => {
        if (campo.classList.contains('item-descricao') || campo.classList.contains('item-unidade')) return;
        if (campo.classList.contains('item-colaborador-item')) return;
        if (campo._pasteConfigurado) return;
        campo._pasteConfigurado = true;
        campo.removeEventListener('paste', handlePasteEmMassa);
        campo.addEventListener('paste', handlePasteEmMassa);
    });
}

function handlePasteEmMassa(e) {
    const target = e.target;
    if (!isCampoEditavel(target)) return;
    if (target.classList.contains('item-descricao') || target.classList.contains('item-unidade')) return;
    if (target.classList.contains('item-colaborador-item')) return;
    const dados = e.clipboardData || window.clipboardData;
    if (!dados) return;
    const texto = dados.getData('text/plain');
    if (!texto || texto.trim() === '') return;
    const linhas = texto.split('\n').filter(line => line.trim() !== '');
    if (linhas.length <= 1) return;
    e.preventDefault();
    processarPasteEmMassa(linhas, target);
}

// Na MGM, QTD (Base) e QTD RMA são a mesma informação.
// O único campo persistido no D1 para esse valor é qtd_rma.
function sincronizarQtdRmaMGM(campoOrigem) {
    if (tipoAtual !== 'mgm' || !campoOrigem) return;

    const linha = campoOrigem.closest('tr');
    if (!linha) return;

    const campoBase = linha.querySelector('.item-quantidade');
    const campoRma = linha.querySelector('.item-rma');
    if (!campoBase || !campoRma) return;

    const valor = campoOrigem.value;
    if (campoBase !== campoOrigem) campoBase.value = valor;
    if (campoRma !== campoOrigem) campoRma.value = valor;
}

function configurarSincronizacaoQtdRmaMGM() {
    const tbody = document.getElementById('itemsBody');
    if (!tbody || tbody._sincronizacaoQtdRmaMGMConfigurada) return;

    const handler = (e) => {
        const campo = e.target;
        if (!campo || !campo.classList) return;
        if (campo.classList.contains('item-quantidade') || campo.classList.contains('item-rma')) {
            sincronizarQtdRmaMGM(campo);
        }
    };

    // input cobre digitação; change cobre colagem e alterações via scripts.
    tbody.addEventListener('input', handler);
    tbody.addEventListener('change', handler);
    tbody._sincronizacaoQtdRmaMGMConfigurada = true;
}

function processarPasteEmMassa(linhas, elementoAlvo) {
    const isCodigoColumn = elementoAlvo.classList.contains('item-codigo');
    const isAditivoSistemico = tipoAtual === 'aditivo';
    const isMGM = tipoAtual === 'mgm';
    
    if (isCodigoColumn && !isAditivoSistemico) {
        const duplicados = validarDuplicadosNoPaste(linhas, elementoAlvo);
        if (duplicados.length > 0) {
            mostrarToast(`⚠️ Códigos duplicados: ${duplicados.join(', ')}`, 'erro');
            return;
        }
    }
    
    const classesAlvo = Array.from(elementoAlvo.classList);
    let classeAlvo = '';
    const mapeamento = {
        'item-codigo': 'codigo',
        'item-quantidade': isMGM ? 'qtd_rma' : 'quantidade',
        'item-motivo': 'motivo',
        'item-observacao-item': 'observacao_item',
        'item-baixado': 'baixado',
        'item-data-baixa': 'data_baixa',
        'item-status-aditivo': 'status_aditivo',
        'item-num-doc': 'numero_documento',
        'item-usuario': 'usuario',
        'item-observacao': 'observacao',
        'item-aplicado': 'aplicado',
        'item-colaborador': 'colaborador_solicitante',
        'item-encarregado': 'encarregado_obra',
        'item-aditivo-saida': 'qtd_aditivo_saida',
        'item-aditivo-campo': 'qtd_aditivo_campo',
        'item-rma': 'qtd_rma',
        'item-separada': 'qtd_separada',
        'item-aplicada-mgm': 'qtd_aplicada',
        'item-dma': 'qtd_dma',
        'item-pendente': 'qtd_pendente'
    };
    for (const c of classesAlvo) { if (mapeamento[c]) { classeAlvo = c; break; } }
    if (!classeAlvo) return;
    
    const linhaAtual = elementoAlvo.closest('tr');
    const tbody = document.getElementById('itemsBody');
    const todas = tbody.querySelectorAll('tr');
    const codigoAtual = linhaAtual.querySelector('.item-codigo')?.value.trim() || '';
    const descAtual = linhaAtual.querySelector('.item-descricao')?.value.trim() || '';
    const qtdAtual = linhaAtual.querySelector('.item-quantidade')?.value.trim() || '';
    const linhaVazia = codigoAtual === '' && descAtual === '' && qtdAtual === '';
    
    let idxAtual = Array.from(todas).indexOf(linhaAtual);
    if (idxAtual === -1) idxAtual = todas.length - 1;
    let primeiroIdx = idxAtual;
    
    if (!linhaVazia) {
        const campoAtual = linhaAtual.querySelector(`.${classeAlvo}`);
        const valorAtual = campoAtual ? campoAtual.value.trim() : '';
        if (valorAtual === '' && codigoAtual !== '') primeiroIdx = idxAtual;
        else { primeiroIdx = idxAtual + 1; adicionarLinhaItem(); }
    }
    
    let linhaIdx = primeiroIdx;
    for (let i = 0; i < linhas.length; i++) {
        const valor = linhas[i].trim();
        if (valor === '') continue;
        const linhasAtuais = tbody.querySelectorAll('tr');
        if (linhaIdx >= linhasAtuais.length) adicionarLinhaItem();
        const linha = tbody.querySelectorAll('tr')[linhaIdx];
        if (!linha) continue;
        const campo = linha.querySelector(`.${classeAlvo}`);
        if (campo && isCampoEditavel(campo)) {
            if (campo.tagName === 'SELECT') {
                const opcoes = Array.from(campo.options).map(o => o.value);
                if (opcoes.includes(valor)) campo.value = valor;
                else {
                    const byText = Array.from(campo.options).find(o => o.text.trim().toUpperCase() === valor.toUpperCase());
                    if (byText) campo.value = byText.value;
                }
            } else if (campo.type === 'number') {
                const num = parseFloat(valor.replace(',', '.').replace(/[^0-9.-]/g, ''));
                campo.value = isNaN(num) ? valor : num;
            } else if (campo.type === 'date') {
                campo.value = formatarData(valor);
            } else {
                campo.value = valor;
            }
            campo.dispatchEvent(new Event('change', { bubbles: true }));
            if (classeAlvo === 'item-codigo') buscarMaterial(campo);
        }
        linhaIdx++;
    }
    
    setTimeout(configurarNavegacaoTeclado, 100);
    setTimeout(configurarPopupDescricao, 100);
    setTimeout(configurarPasteEmMassa, 100);
    setTimeout(adicionarBotoesAcoesMassa, 100);
    setTimeout(configurarValidacaoDuplicados, 150);
    setTimeout(verificarECorrigirDuplicados, 200);
    setTimeout(atualizarNavegacaoSelects, 150);
    setTimeout(() => { elementoAlvo.focus(); if (elementoAlvo.type === 'text') elementoAlvo.select(); }, 200);
    
    mostrarToast(`✅ ${linhas.length} valores aplicados`, 'sucesso');
}

// ============================================
// AÇÕES EM MASSA
// ============================================

function criarSeparadorPequeno() {
    const sep = document.createElement('span');
    sep.style.cssText = `width:1px;height:26px;background:#CBD5E0;display:inline-block;margin:0 2px;`;
    return sep;
}

function criarBotaoMassa(texto, cor, acao) {
    const btn = document.createElement('button');
    btn.textContent = texto;
    btn.className = 'btn-bulk-action';
    btn.type = 'button';
    btn.style.cssText = `background:${cor};color:white;border:none;padding:5px 12px;border-radius:6px;cursor:pointer;font-weight:600;font-size:0.8em;transition:all 0.3s ease;white-space:nowrap;`;
    btn.onmouseover = function() { this.style.transform = 'translateY(-1px)'; this.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)'; };
    btn.onmouseout = function() { this.style.transform = 'translateY(0)'; this.style.boxShadow = 'none'; };
    btn.onclick = function(e) { e.preventDefault(); e.stopPropagation(); acao(e); };
    return btn;
}

function criarCampoMassa(label, classe, tipo, placeholder, acao) {
    const container = document.createElement('div');
    container.style.cssText = `display:flex;align-items:center;gap:4px;`;
    
    const lbl = document.createElement('label');
    lbl.textContent = label;
    lbl.style.cssText = `font-size:0.75em;font-weight:600;color:#4A5568;white-space:nowrap;`;
    container.appendChild(lbl);
    
    const input = document.createElement('input');
    input.type = tipo;
    input.placeholder = placeholder;
    input.className = 'bulk-input';
    input.style.cssText = `padding:4px 10px;border:2px solid #E2E8F0;border-radius:6px;font-size:0.8em;width:110px;background:white;height:30px;box-sizing:border-box;`;
    if (tipo === 'number') { input.step = 'any'; input.inputMode = 'decimal'; }
    input.onfocus = function() { this.style.borderColor = '#4299E1'; };
    input.onblur = function() { this.style.borderColor = '#E2E8F0'; };
    
    const btn = document.createElement('button');
    btn.textContent = 'Aplicar';
    btn.type = 'button';
    btn.style.cssText = `background:#4299E1;color:white;border:none;padding:4px 10px;border-radius:6px;cursor:pointer;font-weight:600;font-size:0.75em;height:30px;`;
    btn.onclick = function(e) {
        e.preventDefault(); e.stopPropagation();
        let valor = input.value.trim();
        if (valor !== '') {
            if (tipo === 'number') valor = valor.replace(',', '.');
            acao(valor);
            input.value = '';
        } else mostrarToast('⚠️ Digite um valor', 'aviso');
    };
    input.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); btn.click(); }
    });
    
    container.appendChild(input);
    container.appendChild(btn);
    return container;
}

function criarSelectMassa(label, classe, opcoes, acao, labels) {
    const container = document.createElement('div');
    container.style.cssText = `display:flex;align-items:center;gap:4px;`;
    
    const lbl = document.createElement('label');
    lbl.textContent = label;
    lbl.style.cssText = `font-size:0.75em;font-weight:600;color:#4A5568;white-space:nowrap;`;
    container.appendChild(lbl);
    
    const select = document.createElement('select');
    select.className = 'bulk-select';
    select.style.cssText = `padding:2px 8px;border:2px solid #E2E8F0;border-radius:6px;font-size:0.8em;min-width:100px;background:white;height:30px;box-sizing:border-box;`;
    opcoes.forEach(o => {
        const opt = document.createElement('option');
        opt.value = o;
        opt.textContent = labels && labels[o] ? labels[o] : (o || '(vazio)');
        select.appendChild(opt);
    });
    
    const btn = document.createElement('button');
    btn.textContent = 'Aplicar';
    btn.type = 'button';
    btn.style.cssText = `background:#4299E1;color:white;border:none;padding:4px 10px;border-radius:6px;cursor:pointer;font-weight:600;font-size:0.75em;height:30px;`;
    btn.onclick = function(e) {
        e.preventDefault(); e.stopPropagation();
        acao(select.value);
        mostrarToast(`✅ Aplicado "${select.options[select.selectedIndex].text}"`, 'sucesso');
    };
    
    container.appendChild(select);
    container.appendChild(btn);
    return container;
}

function criarSelectMassaEncarregados() {
    const container = document.createElement('div');
    container.style.cssText = `display:flex;align-items:center;gap:4px;`;

    const lbl = document.createElement('label');
    lbl.textContent = '👤 Encarregado:';
    lbl.style.cssText = `font-size:0.75em;font-weight:600;color:#4A5568;white-space:nowrap;`;
    container.appendChild(lbl);

    const select = document.createElement('select');
    select.className = 'bulk-select-encarregado';
    select.style.cssText = `padding:2px 8px;border:2px solid #E2E8F0;border-radius:6px;font-size:0.8em;min-width:220px;background:white;height:30px;box-sizing:border-box;max-width:100%;`;
    select.innerHTML = gerarOptionsEncarregados();
    container.appendChild(select);

    const btn = document.createElement('button');
    btn.textContent = 'Aplicar';
    btn.type = 'button';
    btn.style.cssText = `background:#4299E1;color:white;border:none;padding:4px 10px;border-radius:6px;cursor:pointer;font-weight:600;font-size:0.75em;height:30px;`;
    btn.onclick = function(e) {
        e.preventDefault(); e.stopPropagation();
        if (!select.value) { mostrarToast('⚠️ Selecione um encarregado', 'aviso'); return; }
        const elementos = document.querySelectorAll('.item-encarregado');
        let cont = 0;
        elementos.forEach(el => {
            if (isCampoEditavel(el)) {
                el.value = select.value;
                el.dispatchEvent(new Event('change', { bubbles: true }));
                cont++;
            }
        });
        if (cont > 0) mostrarToast(`✅ Encarregado aplicado a ${cont} item(ns)`, 'sucesso');
        else mostrarToast('⚠️ Nenhum campo editável', 'aviso');
    };
    container.appendChild(btn);

    return container;
}

function aplicarEmMassa(classe, valor) {
    const elementos = document.querySelectorAll(`.${classe}`);
    let cont = 0;
    elementos.forEach(el => {
        if (isCampoEditavel(el)) {
            if (el.type === 'number') {
                const num = parseFloat(valor.replace(',', '.').replace(/[^0-9.-]/g, ''));
                el.value = isNaN(num) ? (valor !== '' ? parseFloat(valor) : '') : num;
            } else if (el.type === 'date') {
                el.value = formatarData(valor);
            } else {
                el.value = valor;
            }
            el.dispatchEvent(new Event('change', { bubbles: true }));
            cont++;
        }
    });
    if (cont > 0) mostrarToast(`✅ ${cont} campos atualizados`, 'sucesso');
    else mostrarToast('⚠️ Nenhum campo editável', 'aviso');
}

function aplicarEmMassaSelect(classe, valor) {
    const elementos = document.querySelectorAll(`.${classe}`);
    let cont = 0;
    elementos.forEach(el => {
        if (isCampoEditavel(el)) {
            el.value = valor;
            el.dispatchEvent(new Event('change', { bubbles: true }));
            cont++;
        }
    });
    if (cont > 0) mostrarToast(`✅ ${cont} campos atualizados`, 'sucesso');
    else mostrarToast('⚠️ Nenhum campo editável', 'aviso');
}

function adicionarBotoesAcoesMassa() {
    let container = document.getElementById('bulkActionsContainer');
    if (container) container.remove();
    
    const secaoItens = document.getElementById('secaoItens');
    if (!secaoItens) return;
    
    const tipoInfo = TIPOS[tipoAtual];
    if (!tipoInfo || !tipoInfo.temItens) return;
    if (controleAtual?.status === 'FINALIZADO') return;
    
    const isPendencia = tipoAtual === 'pendencia';
    const isAditivo = tipoAtual === 'aditivo';
    const isAditivoFisico = tipoAtual === 'aditivo-fisico';
    const isMGM = tipoAtual === 'mgm';
    
    container = document.createElement('div');
    container.id = 'bulkActionsContainer';
    container.className = 'bulk-actions-container';
    container.style.cssText = `
        background: linear-gradient(135deg, #F7FAFC 0%, #EDF2F7 100%);
        border: 1px solid #E2E8F0; border-radius: 12px;
        padding: 16px 24px; margin: 15px 0 20px 0;
        display: flex; flex-wrap: wrap; align-items: center;
        gap: 8px 16px; box-shadow: 0 2px 4px rgba(0,0,0,0.04);
    `;
    
    const titulo = document.createElement('span');
    titulo.style.cssText = `font-weight:700;color:#2D3748;font-size:0.85em;display:flex;align-items:center;gap:6px;`;
    titulo.innerHTML = '⚡ Ações em Massa';
    container.appendChild(titulo);
    container.appendChild(criarSeparadorPequeno());
    
    if (isPendencia) {
        container.appendChild(criarBotaoMassa('✅ Baixar Todos', '#48BB78', e => aplicarEmMassaSelect('item-baixado', 'SIM')));
        container.appendChild(criarBotaoMassa('⬜ Desbaixar', '#ED8936', e => aplicarEmMassaSelect('item-baixado', 'NÃO')));
        container.appendChild(criarSeparadorPequeno());
        container.appendChild(criarCampoMassa('📝 Motivo:', 'item-motivo', 'text', 'Motivo...', v => aplicarEmMassa('item-motivo', v)));
        container.appendChild(criarSeparadorPequeno());
        container.appendChild(criarCampoMassa('📅 Data Baixa:', 'item-data-baixa', 'date', 'Data...', v => aplicarEmMassa('item-data-baixa', v)));
    }
    
    if (isAditivo) {
        container.appendChild(criarSelectMassa('📊 Status:', 'item-status-aditivo', ['ANALISE','APROVADO','REPROVADO','S/ SOLICITAÇÃO'], v => aplicarEmMassaSelect('item-status-aditivo', v), {'ANALISE':'📊 Análise','APROVADO':'✅ Aprovado','REPROVADO':'❌ Reprovado','S/ SOLICITAÇÃO':'📋 Sem Solic.'}));
        container.appendChild(criarSeparadorPequeno());
        container.appendChild(criarCampoMassa('📄 Nº Doc:', 'item-num-doc', 'text', 'Nº...', v => aplicarEmMassa('item-num-doc', v)));
        container.appendChild(criarSeparadorPequeno());
        container.appendChild(criarCampoMassa('📝 Obs:', 'item-observacao', 'text', 'Obs...', v => aplicarEmMassa('item-observacao', v)));
    }
    
    if (isAditivoFisico) {
        container.appendChild(criarSelectMassa('🔧 Aplicado:', 'item-aplicado', ['PENDENTE','NÃO','SIM','PARCIAL'], v => aplicarEmMassaSelect('item-aplicado', v)));
        container.appendChild(criarSeparadorPequeno());
        container.appendChild(criarSelectMassa('👤 Solicitante:', 'item-colaborador', ['','MATEUS SANTANA','SALES JUNIOR','VALENTIM','SIVANILDO','ERICK VEGA','JOSÉ JORDAN','ALCIDES','FRANCINALDO (DEDÉ)','ROMARIO','BRENO','MAYKE','MARIO J.','MEYDSON','WALISSON'], v => aplicarEmMassaSelect('item-colaborador', v)));
        container.appendChild(criarSeparadorPequeno());
        container.appendChild(criarSelectMassaEncarregados());
    }
    
    if (isMGM) {
        container.appendChild(criarCampoMassa('RMA:', 'item-rma', 'number', '0', v => aplicarEmMassa('item-rma', v)));
        container.appendChild(criarSeparadorPequeno());
        container.appendChild(criarCampoMassa('Separada:', 'item-separada', 'number', '0', v => aplicarEmMassa('item-separada', v)));
        container.appendChild(criarSeparadorPequeno());
        container.appendChild(criarCampoMassa('Aplicada:', 'item-aplicada-mgm', 'number', '0', v => aplicarEmMassa('item-aplicada-mgm', v)));
    }
    
    container.appendChild(criarSeparadorPequeno());
    const btnLimpar = document.createElement('button');
    btnLimpar.textContent = '🧹 Limpar Qtds';
    btnLimpar.type = 'button';
    btnLimpar.style.cssText = `background:#FC8181;color:white;border:none;padding:6px 14px;border-radius:6px;cursor:pointer;font-weight:600;font-size:0.8em;`;
    btnLimpar.onclick = function(e) {
        e.preventDefault(); e.stopPropagation();
        if (confirm('⚠️ Limpar todas as quantidades?')) {
            aplicarEmMassa('item-quantidade', '');
            mostrarToast('🧹 Quantidades limpas!', 'sucesso');
        }
    };
    container.appendChild(btnLimpar);
    
    const table = document.querySelector('.table-responsive');
    if (table) table.parentNode.insertBefore(container, table);
    
    setTimeout(atualizarNavegacaoSelects, 150);
}

// ============================================
// ADICIONAR LINHA DE ITEM
// ============================================

function adicionarLinhaItem() {
    const tbody = document.getElementById('itemsBody');
    if (!tbody) return;
    
    const isAditivo = tipoAtual === 'aditivo';
    const isAditivoFisico = tipoAtual === 'aditivo-fisico';
    const isPendencia = tipoAtual === 'pendencia';
    const isMGM = tipoAtual === 'mgm';
    const nomeUsuario = getNomeUsuarioLogado();
    
    const tr = document.createElement('tr');
    
    let html = `
        <td><input type="text" class="item-codigo" onchange="buscarMaterial(this)" placeholder="Código"></td>
        <td><input type="text" class="item-descricao input-descricao" readonly placeholder="Descrição"></td>
        <td><input type="text" class="item-unidade" readonly placeholder="Unid."></td>
        <td><input type="number" class="item-quantidade" placeholder="Qtd." min="0" step="any"></td>
    `;
    
    if (isMGM) {
        html += `
            <td class="col-mgm"><input type="number" class="item-aditivo-saida" placeholder="0" min="0" step="any"></td>
            <td class="col-mgm"><input type="number" class="item-aditivo-campo" placeholder="0" min="0" step="any"></td>
            <td class="col-mgm"><input type="number" class="item-rma" placeholder="0" min="0" step="any"></td>
            <td class="col-mgm"><input type="number" class="item-separada" placeholder="0" min="0" step="any"></td>
            <td class="col-mgm"><input type="number" class="item-aplicada-mgm" placeholder="0" min="0" step="any"></td>
            <td class="col-mgm"><input type="number" class="item-dma" placeholder="0" min="0" step="any"></td>
            <td class="col-mgm"><input type="number" class="item-pendente" placeholder="0" min="0" step="any"></td>
        `;
    }
    
    if (isPendencia) {
        html += `
            <td class="col-data-baixa"><input type="date" class="item-data-baixa"></td>
            <td class="col-baixado">
                <select class="item-baixado">
                    <option value="NÃO">NÃO</option>
                    <option value="SIM">SIM</option>
                </select>
            </td>
            <td class="col-motivo"><input type="text" class="item-motivo" placeholder="Motivo"></td>
            <td class="col-colaborador-item">
                <input type="text" class="item-colaborador-item" value="${nomeUsuario}" readonly style="background-color:#f7fafc;color:#4A5568;cursor:default;">
            </td>
            <td class="col-observacao-item"><input type="text" class="item-observacao-item" placeholder="Observação"></td>
        `;
    }
    
    if (isAditivo) {
        html += `
            <td class="col-status-aditivo">
                <select class="item-status-aditivo">
                    <option value="ANALISE">📊 Análise</option>
                    <option value="APROVADO">✅ Aprovado</option>
                    <option value="REPROVADO">❌ Reprovado</option>
                    <option value="S/ SOLICITAÇÃO">📋 Sem Solicitação</option>
                </select>
            </td>
            <td class="col-num-doc"><input type="text" class="item-num-doc" placeholder="Nº Documento"></td>
            <td class="col-usuario"><input type="text" class="item-usuario" placeholder="Usuário" value="${nomeUsuario}"></td>
            <td class="col-observacao"><input type="text" class="item-observacao" placeholder="Observação"></td>
        `;
    }
    
    if (isAditivoFisico) {
        html += `
            <td class="col-aplicado">
                <select class="item-aplicado">
                    <option value="PENDENTE" selected>PENDENTE</option>
                    <option value="NÃO">NÃO</option>
                    <option value="SIM">SIM</option>
                    <option value="PARCIAL">PARCIAL</option>
                </select>
            </td>
            <td class="col-colaborador">
                <select class="item-colaborador">
                    <option value="">Selecione...</option>
                    <option value="MATEUS SANTANA">MATEUS SANTANA</option>
                    <option value="SALES JUNIOR">SALES JUNIOR</option>
                    <option value="VALENTIM">VALENTIM</option>
                    <option value="SIVANILDO">SIVANILDO</option>
                    <option value="ERICK VEGA">ERICK VEGA</option>
                    <option value="JOSÉ JORDAN">JOSÉ JORDAN</option>
                    <option value="ALCIDES">ALCIDES</option>
                    <option value="FRANCINALDO (DEDÉ)">FRANCINALDO (DEDÉ)</option>
                    <option value="ROMARIO">ROMARIO</option>
                    <option value="BRENO">BRENO</option>
                    <option value="MAYKE">MAYKE</option>
                    <option value="MARIO J.">MARIO J.</option>
                    <option value="MEYDSON">MEYDSON</option>
                    <option value="WALISSON">WALISSON</option>
                </select>
            </td>
            <td class="col-encarregado">
                <select class="item-encarregado" onchange="atualizarBadgeEncarregado(this)">
                    ${gerarOptionsEncarregados()}
                </select>
            </td>
        `;
    }
    
    html += `
        <td><button type="button" class="remove-item" onclick="removerItem(this)" title="Remover item">✕</button></td>
    `;
    
    tr.innerHTML = html;
    tbody.appendChild(tr);
    
    const primeiroInput = tr.querySelector('.item-codigo');
    if (primeiroInput) setTimeout(() => primeiroInput.focus(), 100);
    
    setTimeout(configurarNavegacaoTeclado, 50);
    setTimeout(configurarPopupDescricao, 100);
    setTimeout(configurarPasteEmMassa, 100);
    setTimeout(adicionarBotoesAcoesMassa, 100);
    setTimeout(configurarValidacaoDuplicados, 150);
    setTimeout(atualizarNavegacaoSelects, 150);

    // [FIX MGM] Nova linha entra vazia; o contador só conta linhas com código.
    atualizarContadorItensMGM();
}

window.adicionarLinhaItem = adicionarLinhaItem;

function atualizarBadgeEncarregado(select) {
    if (!select) return;
    const dados = getDadosEncarregado(select.value);
    const td = select.closest('td');
    if (!td) return;
    let badge = td.querySelector('.encarregado-badge');
    if (!badge) {
        badge = document.createElement('div');
        badge.className = 'encarregado-badge';
        badge.style.cssText = 'font-size:0.65em;color:#718096;margin-top:2px;line-height:1.1;display:block;text-align:center;';
        td.appendChild(badge);
    }
    badge.textContent = dados?.matricula ? `Mat: ${dados.matricula}` : '';
    select.title = dados ? `${dados.equipe} · ${dados.nome} · Mat: ${dados.matricula || '---'}` : '';
}

window.atualizarBadgeEncarregado = atualizarBadgeEncarregado;

// ============================================
// REMOVER ITEM
// ============================================

function removerItem(btn) {
    const tbody = document.getElementById('itemsBody');
    if (!tbody) return;
    if (tbody.children.length <= 1) {
        mostrarToast('⚠️ Deve haver pelo menos um item', 'aviso');
        return;
    }
    const row = btn.closest('tr');
    if (row) row.remove();
    
    setTimeout(configurarNavegacaoTeclado, 50);
    setTimeout(configurarPasteEmMassa, 50);
    setTimeout(adicionarBotoesAcoesMassa, 50);
    setTimeout(configurarValidacaoDuplicados, 100);
    setTimeout(verificarECorrigirDuplicados, 150);
    setTimeout(atualizarNavegacaoSelects, 150);

    // [FIX MGM] Atualiza o contador do título após remover a linha.
    atualizarContadorItensMGM();
}

window.removerItem = removerItem;

// ============================================
// CARREGAR ITENS NO FORMULÁRIO
// ============================================

function carregarItens(itens) {
    const tbody = document.getElementById('itemsBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    
    if (!itens || itens.length === 0) {
        adicionarLinhaItem();
        return;
    }
    
    const isAditivo = tipoAtual === 'aditivo';
    const isAditivoFisico = tipoAtual === 'aditivo-fisico';
    const isPendencia = tipoAtual === 'pendencia';
    const isMGM = tipoAtual === 'mgm';
    const isFinalizado = controleAtual?.status === 'FINALIZADO';
    const nomeUsuario = getNomeUsuarioLogado();
    
    itens.forEach(item => {
        const tr = document.createElement('tr');

        // Na MGM, QTD (Base) é representada exclusivamente por qtd_rma.
        // Nos demais controles, continua sendo utilizado item.quantidade.
        const qtdBase = isMGM ? (item.qtd_rma || '') : (item.quantidade ?? '');

        let html = `
            <td><input type="text" class="item-codigo" onchange="buscarMaterial(this)" value="${item.codigo || ''}" placeholder="Código" ${isFinalizado ? 'disabled' : ''}></td>
            <td><input type="text" class="item-descricao input-descricao" readonly value="${(item.descricao || '').replace(/"/g, '&quot;')}" placeholder="Descrição"></td>
            <td><input type="text" class="item-unidade" readonly value="${item.unidade || ''}" placeholder="Unid."></td>
            <td><input type="number" class="item-quantidade" placeholder="Qtd." min="0" step="any" value="${qtdBase}" ${isFinalizado ? 'disabled' : ''}></td>
        `;
        
        if (isMGM) {
            html += `
                <td class="col-mgm"><input type="number" class="item-aditivo-saida" placeholder="0" min="0" step="any" value="${item.qtd_aditivo_saida || ''}" ${isFinalizado ? 'disabled' : ''}></td>
                <td class="col-mgm"><input type="number" class="item-aditivo-campo" placeholder="0" min="0" step="any" value="${item.qtd_aditivo_campo || ''}" ${isFinalizado ? 'disabled' : ''}></td>
                <td class="col-mgm"><input type="number" class="item-rma" placeholder="0" min="0" step="any" value="${item.qtd_rma || ''}" ${isFinalizado ? 'disabled' : ''}></td>
                <td class="col-mgm"><input type="number" class="item-separada" placeholder="0" min="0" step="any" value="${item.qtd_separada || ''}" ${isFinalizado ? 'disabled' : ''}></td>
                <td class="col-mgm"><input type="number" class="item-aplicada-mgm" placeholder="0" min="0" step="any" value="${item.qtd_aplicada || ''}" ${isFinalizado ? 'disabled' : ''}></td>
                <td class="col-mgm"><input type="number" class="item-dma" placeholder="0" min="0" step="any" value="${item.qtd_dma || ''}" ${isFinalizado ? 'disabled' : ''}></td>
                <td class="col-mgm"><input type="number" class="item-pendente" placeholder="0" min="0" step="any" value="${item.qtd_pendente || ''}" ${isFinalizado ? 'disabled' : ''}></td>
            `;
        }
        
        if (isPendencia) {
            const colaboradorValue = item.colaborador || nomeUsuario;
            html += `
                <td class="col-data-baixa"><input type="date" class="item-data-baixa" value="${item.data_baixa || ''}" ${isFinalizado ? 'disabled' : ''}></td>
                <td class="col-baixado">
                    <select class="item-baixado" ${isFinalizado ? 'disabled' : ''}>
                        <option value="NÃO" ${item.baixado === 'NÃO' ? 'selected' : ''}>NÃO</option>
                        <option value="SIM" ${item.baixado === 'SIM' ? 'selected' : ''}>SIM</option>
                    </select>
                </td>
                <td class="col-motivo"><input type="text" class="item-motivo" value="${item.motivo || ''}" placeholder="Motivo" ${isFinalizado ? 'disabled' : ''}></td>
                <td class="col-colaborador-item"><input type="text" class="item-colaborador-item" value="${colaboradorValue}" readonly style="background-color:#f7fafc;color:#4A5568;cursor:default;"></td>
                <td class="col-observacao-item"><input type="text" class="item-observacao-item" value="${item.observacao_item || ''}" placeholder="Observação" ${isFinalizado ? 'disabled' : ''}></td>
            `;
        }
        
        if (isAditivo) {
            const statusValue = item.status_aditivo || 'ANALISE';
            const usuarioItem = item.usuario || nomeUsuario;
            html += `
                <td class="col-status-aditivo">
                    <select class="item-status-aditivo" ${isFinalizado ? 'disabled' : ''}>
                        <option value="ANALISE" ${statusValue === 'ANALISE' ? 'selected' : ''}>📊 Análise</option>
                        <option value="APROVADO" ${statusValue === 'APROVADO' ? 'selected' : ''}>✅ Aprovado</option>
                        <option value="REPROVADO" ${statusValue === 'REPROVADO' ? 'selected' : ''}>❌ Reprovado</option>
                        <option value="S/ SOLICITAÇÃO" ${statusValue === 'S/ SOLICITAÇÃO' ? 'selected' : ''}>📋 Sem Solicitação</option>
                    </select>
                </td>
                <td class="col-num-doc"><input type="text" class="item-num-doc" value="${item.numero_documento || ''}" placeholder="Nº Documento" ${isFinalizado ? 'disabled' : ''}></td>
                <td class="col-usuario"><input type="text" class="item-usuario" value="${usuarioItem}" placeholder="Usuário" ${isFinalizado ? 'disabled' : ''}></td>
                <td class="col-observacao"><input type="text" class="item-observacao" value="${item.observacao || ''}" placeholder="Observação" ${isFinalizado ? 'disabled' : ''}></td>
            `;
        }
        
        if (isAditivoFisico) {
            const encarregadoNormalizado = normalizarEncarregadoLegado(item.encarregado_obra || '');
            const dadosEnc = getDadosEncarregado(encarregadoNormalizado);
            html += `
                <td class="col-aplicado">
                    <select class="item-aplicado" ${isFinalizado ? 'disabled' : ''}>
                        <option value="PENDENTE" ${item.aplicado === 'PENDENTE' ? 'selected' : ''}>PENDENTE</option>
                        <option value="NÃO" ${item.aplicado === 'NÃO' ? 'selected' : ''}>NÃO</option>
                        <option value="SIM" ${item.aplicado === 'SIM' ? 'selected' : ''}>SIM</option>
                        <option value="PARCIAL" ${item.aplicado === 'PARCIAL' ? 'selected' : ''}>PARCIAL</option>
                    </select>
                </td>
                <td class="col-colaborador">
                    <select class="item-colaborador" ${isFinalizado ? 'disabled' : ''}>
                        <option value="">Selecione...</option>
                        <option value="MATEUS SANTANA" ${item.colaborador_solicitante === 'MATEUS SANTANA' ? 'selected' : ''}>MATEUS SANTANA</option>
                        <option value="SALES JUNIOR" ${item.colaborador_solicitante === 'SALES JUNIOR' ? 'selected' : ''}>SALES JUNIOR</option>
                        <option value="VALENTIM" ${item.colaborador_solicitante === 'VALENTIM' ? 'selected' : ''}>VALENTIM</option>
                        <option value="SIVANILDO" ${item.colaborador_solicitante === 'SIVANILDO' ? 'selected' : ''}>SIVANILDO</option>
                        <option value="ERICK VEGA" ${item.colaborador_solicitante === 'ERICK VEGA' ? 'selected' : ''}>ERICK VEGA</option>
                        <option value="JOSÉ JORDAN" ${item.colaborador_solicitante === 'JOSÉ JORDAN' ? 'selected' : ''}>JOSÉ JORDAN</option>
                        <option value="ALCIDES" ${item.colaborador_solicitante === 'ALCIDES' ? 'selected' : ''}>ALCIDES</option>
                        <option value="FRANCINALDO (DEDÉ)" ${item.colaborador_solicitante === 'FRANCINALDO (DEDÉ)' ? 'selected' : ''}>FRANCINALDO (DEDÉ)</option>
                        <option value="ROMARIO" ${item.colaborador_solicitante === 'ROMARIO' ? 'selected' : ''}>ROMARIO</option>
                        <option value="BRENO" ${item.colaborador_solicitante === 'BRENO' ? 'selected' : ''}>BRENO</option>
                        <option value="MAYKE" ${item.colaborador_solicitante === 'MAYKE' ? 'selected' : ''}>MAYKE</option>
                        <option value="MARIO J." ${item.colaborador_solicitante === 'MARIO J.' ? 'selected' : ''}>MARIO J.</option>
                        <option value="MEYDSON" ${item.colaborador_solicitante === 'MEYDSON' ? 'selected' : ''}>MEYDSON</option>
                        <option value="WALISSON" ${item.colaborador_solicitante === 'WALISSON' ? 'selected' : ''}>WALISSON</option>
                    </select>
                </td>
                <td class="col-encarregado">
                    <select class="item-encarregado" ${isFinalizado ? 'disabled' : ''} onchange="atualizarBadgeEncarregado(this)" title="${dadosEnc ? `${dadosEnc.equipe} · ${dadosEnc.nome} · Mat: ${dadosEnc.matricula || '---'}` : ''}">
                        ${gerarOptionsEncarregados(encarregadoNormalizado)}
                    </select>
                </td>
            `;
        }
        
        html += `
            <td><button type="button" class="remove-item" onclick="removerItem(this)" ${isFinalizado ? 'disabled style="opacity:0.5;cursor:not-allowed;"' : ''} title="Remover item">✕</button></td>
        `;
        
        tr.innerHTML = html;
        tbody.appendChild(tr);
    });
    
    setTimeout(configurarNavegacaoTeclado, 50);
    setTimeout(configurarPopupDescricao, 100);
    setTimeout(configurarPasteEmMassa, 100);
    setTimeout(adicionarBotoesAcoesMassa, 100);
    setTimeout(configurarValidacaoDuplicados, 150);
    setTimeout(verificarECorrigirDuplicados, 200);
    setTimeout(atualizarNavegacaoSelects, 150);
    
    document.querySelectorAll('.item-encarregado').forEach(sel => atualizarBadgeEncarregado(sel));

    // [FIX MGM] Atualiza o contador do título após renderizar os itens.
    atualizarContadorItensMGM();
}

// ============================================
// GET ITENS DO FORMULÁRIO
// ============================================

function getItensFormulario() {
    const items = [];
    const rows = document.querySelectorAll('#itemsBody tr');
    const isAditivo = tipoAtual === 'aditivo';
    const isAditivoFisico = tipoAtual === 'aditivo-fisico';
    const isPendencia = tipoAtual === 'pendencia';
    const isMGM = tipoAtual === 'mgm';
    
    rows.forEach(row => {
        const codigoInput = row.querySelector('.item-codigo');
        const descricaoInput = row.querySelector('.item-descricao');
        const unidadeInput = row.querySelector('.item-unidade');
        const quantidadeInput = row.querySelector('.item-quantidade');
        
        if (!codigoInput || !quantidadeInput) return;
        
        const codigo = codigoInput.value.trim();
        const descricao = descricaoInput ? descricaoInput.value.trim() : '';
        const unidade = unidadeInput ? unidadeInput.value.trim() : '';
        const quantidadeCampoBase = parseFloat(quantidadeInput.value) || 0;
        
        if (codigo && (quantidadeCampoBase > 0 || isMGM)) {
            // A MGM persiste a quantidade-base no campo qtd_rma; não envia
            // uma propriedade `quantidade` separada para o Worker.
            const item = { codigo, descricao, unidade, item: items.length + 1 };
            if (!isMGM) item.quantidade = quantidadeCampoBase;
            
            if (isAditivo) {
                const statusSelect = row.querySelector('.item-status-aditivo');
                const numDoc = row.querySelector('.item-num-doc');
                const usuario = row.querySelector('.item-usuario');
                const observacao = row.querySelector('.item-observacao');
                item.status_aditivo = statusSelect ? statusSelect.value : 'ANALISE';
                item.numero_documento = numDoc?.value || '';
                item.usuario = usuario?.value || '';
                item.observacao = observacao?.value || '';
            }
            
            if (isAditivoFisico) {
                const aplicado = row.querySelector('.item-aplicado');
                const colaborador = row.querySelector('.item-colaborador');
                const encarregado = row.querySelector('.item-encarregado');
                item.aplicado = aplicado?.value || 'PENDENTE';
                item.colaborador_solicitante = colaborador?.value || '';
                const encNome = encarregado?.value || '';
                const encDados = getDadosEncarregado(encNome);
                item.encarregado_obra = encDados?.nome || encNome;
                item.matricula_encarregado = encDados?.matricula || '';
                item.equipe_encarregado = encDados?.equipe || '';
                const formTipoAditivoFisico = document.getElementById('formTipoAditivoFisico');
                const formDataExecucao = document.getElementById('formDataExecucao');
                item.tipo = formTipoAditivoFisico?.value || 'SAÍDA';
                item.data_execucao = formDataExecucao?.value || '';
            }
            
            if (isPendencia) {
                const dataBaixa = row.querySelector('.item-data-baixa');
                const baixado = row.querySelector('.item-baixado');
                const motivo = row.querySelector('.item-motivo');
                const colaboradorItem = row.querySelector('.item-colaborador-item');
                const observacaoItem = row.querySelector('.item-observacao-item');
                item.data_baixa = dataBaixa?.value || '';
                item.baixado = baixado?.value || 'NÃO';
                item.motivo = motivo?.value || '';
                item.colaborador = colaboradorItem?.value || '';
                item.observacao_item = observacaoItem?.value || '';
            }
            
            if (isMGM) {
                const aditivoSaida = row.querySelector('.item-aditivo-saida');
                const aditivoCampo = row.querySelector('.item-aditivo-campo');
                const rma = row.querySelector('.item-rma');
                const separada = row.querySelector('.item-separada');
                const aplicadaMGM = row.querySelector('.item-aplicada-mgm');
                const dma = row.querySelector('.item-dma');
                const pendente = row.querySelector('.item-pendente');

                // qtd_rma é a fonte única da QTD da MGM. Usa o campo RMA
                // como prioritário e o campo Base apenas como fallback.
                const valorQtdRma = (rma && rma.value !== '')
                    ? rma.value
                    : quantidadeInput.value;
                item.qtd_rma = parseFloat(valorQtdRma) || 0;

                item.qtd_aditivo_saida = parseFloat(aditivoSaida?.value) || 0;
                item.qtd_aditivo_campo = parseFloat(aditivoCampo?.value) || 0;
                item.qtd_separada = parseFloat(separada?.value) || 0;
                item.qtd_aplicada = parseFloat(aplicadaMGM?.value) || 0;
                item.qtd_dma = parseFloat(dma?.value) || 0;
                item.qtd_pendente = parseFloat(pendente?.value) || 0;
            }
            
            items.push(item);
        }
    });
    
    return items;
}

// ============================================
// CARREGAR CONTROLE NO FORMULÁRIO (BLINDADO)
// ============================================

async function carregarControleFormulario() {
    try {
        const params = new URLSearchParams(window.location.search);
        const numero = params.get('numero');
        const tipo = params.get('tipo') || 'pendencia';
        
        tipoAtual = tipo;
        configurarSincronizacaoQtdRmaMGM();
        
        if (!numero) {
            mostrarToast('⚠️ Controle não encontrado', 'erro');
            window.location.href = 'index.html';
            return;
        }
        
        console.log(`📋 Carregando controle #${numero} (${tipoAtual})`);
        
        // Fallback de tipo: se tipo não existir em TIPOS, usa pendencia com aviso
        let tipoInfo = TIPOS[tipoAtual];
        if (!tipoInfo) {
            console.warn(`⚠️ Tipo inválido: "${tipoAtual}". Usando "pendencia" como fallback.`);
            tipoAtual = 'pendencia';
            tipoInfo = TIPOS['pendencia'];
        }
        
        const tituloEl = document.getElementById('formTitulo');
        if (tituloEl) tituloEl.textContent = `${tipoInfo.icon} ${tipoInfo.label}`;
        
        const isAditivo = tipoAtual === 'aditivo';
        const isAditivoFisico = tipoAtual === 'aditivo-fisico';
        const isFarol = tipoAtual === 'farol';
        const isDevolucao = tipoAtual === 'devolucao';
        const isPendencia = tipoAtual === 'pendencia';
        const isMovimento = tipoAtual === 'movimento';
        const isMGM = tipoAtual === 'mgm';
        const temItens = tipoInfo.temItens;
        
        const camposMGM = document.getElementById('camposMGM');
        if (camposMGM) camposMGM.style.display = isMGM ? '' : 'none';
        
        const camposAditivoFisico = document.getElementById('camposAditivoFisico');
        if (camposAditivoFisico) camposAditivoFisico.style.display = isAditivoFisico ? '' : 'none';
        
        const camposFarol = document.getElementById('camposFarol');
        if (camposFarol) camposFarol.style.display = isFarol ? '' : 'none';
        
        const camposDevolucao = document.getElementById('camposDevolucao');
        if (camposDevolucao) camposDevolucao.style.display = isDevolucao ? '' : 'none';
        
        const camposMovimento = document.getElementById('camposMovimento');
        if (camposMovimento) camposMovimento.style.display = isMovimento ? '' : 'none';
        
        const campoObservacaoGeral = document.getElementById('campoObservacaoGeral');
        if (campoObservacaoGeral) campoObservacaoGeral.style.display = isFarol ? '' : 'none';
        
        const campoDataProgramacao = document.getElementById('campoDataProgramacao');
        if (campoDataProgramacao) campoDataProgramacao.style.display = isMovimento ? 'none' : '';
        
        const btnImportarExcelContainer = document.getElementById('btnImportarExcelContainer');
        if (btnImportarExcelContainer) btnImportarExcelContainer.style.display = isMGM ? '' : 'none';
        
        const secaoItens = document.getElementById('secaoItens');
        if (secaoItens) secaoItens.style.display = temItens ? '' : 'none';
        
        const tituloItens = document.getElementById('tituloItens');
        if (tituloItens) {
            if (isAditivoFisico) tituloItens.textContent = '🔧 Itens do Aditivo Físico';
            else if (isAditivo) tituloItens.textContent = '📝 Itens do Aditivo Sistêmico';
            else if (isPendencia) tituloItens.textContent = '📦 Itens Pendentes';
            else if (isMGM) tituloItens.textContent = '📋 Itens da MGM';
            else tituloItens.textContent = '📦 Itens';
        }
        
        document.querySelectorAll('.col-mgm').forEach(el => { if (el) el.style.display = isMGM ? '' : 'none'; });
        document.querySelectorAll('.col-status-aditivo').forEach(el => { if (el) el.style.display = isAditivo ? '' : 'none'; });
        document.querySelectorAll('.col-num-doc').forEach(el => { if (el) el.style.display = isAditivo ? '' : 'none'; });
        document.querySelectorAll('.col-usuario').forEach(el => { if (el) el.style.display = isAditivo ? '' : 'none'; });
        document.querySelectorAll('.col-observacao').forEach(el => { if (el) el.style.display = isAditivo ? '' : 'none'; });
        document.querySelectorAll('.col-aplicado').forEach(el => { if (el) el.style.display = isAditivoFisico ? '' : 'none'; });
        document.querySelectorAll('.col-colaborador').forEach(el => { if (el) el.style.display = isAditivoFisico ? '' : 'none'; });
        document.querySelectorAll('.col-encarregado').forEach(el => { if (el) el.style.display = isAditivoFisico ? '' : 'none'; });
        document.querySelectorAll('.col-data-baixa').forEach(el => { if (el) el.style.display = isPendencia ? '' : 'none'; });
        document.querySelectorAll('.col-baixado').forEach(el => { if (el) el.style.display = isPendencia ? '' : 'none'; });
        document.querySelectorAll('.col-motivo').forEach(el => { if (el) el.style.display = isPendencia ? '' : 'none'; });
        document.querySelectorAll('.col-colaborador-item').forEach(el => { if (el) el.style.display = isPendencia ? '' : 'none'; });
        document.querySelectorAll('.col-observacao-item').forEach(el => { if (el) el.style.display = isPendencia ? '' : 'none'; });
        
        const thQuantidade = document.getElementById('thQuantidade');
        if (thQuantidade) thQuantidade.textContent = isMGM ? 'QTD (Base)' : 'QTD';
        
        const thStatus = document.getElementById('thStatusAditivo');
        const thNumDoc = document.getElementById('thNumDoc');
        const thUsuario = document.getElementById('thUsuario');
        const thObservacao = document.getElementById('thObservacao');
        const thAditivoSaida = document.getElementById('thAditivoSaida');
        const thAditivoCampo = document.getElementById('thAditivoCampo');
        const thRma = document.getElementById('thRma');
        const thSeparada = document.getElementById('thSeparada');
        const thAplicada = document.getElementById('thAplicada');
        const thDma = document.getElementById('thDma');
        const thPendente = document.getElementById('thPendente');
        const thAplicado = document.getElementById('thAplicado');
        const thColaborador = document.getElementById('thColaborador');
        const thEncarregado = document.getElementById('thEncarregado');
        const thDataBaixa = document.getElementById('thDataBaixa');
        const thBaixado = document.getElementById('thBaixado');
        const thMotivo = document.getElementById('thMotivo');
        const thColaboradorItem = document.getElementById('thColaboradorItem');
        const thObservacaoItem = document.getElementById('thObservacaoItem');
        
        if (thStatus) thStatus.style.display = isAditivo ? '' : 'none';
        if (thNumDoc) thNumDoc.style.display = isAditivo ? '' : 'none';
        if (thUsuario) thUsuario.style.display = isAditivo ? '' : 'none';
        if (thObservacao) thObservacao.style.display = isAditivo ? '' : 'none';
        if (thAditivoSaida) thAditivoSaida.style.display = isMGM ? '' : 'none';
        if (thAditivoCampo) thAditivoCampo.style.display = isMGM ? '' : 'none';
        if (thRma) thRma.style.display = isMGM ? '' : 'none';
        if (thSeparada) thSeparada.style.display = isMGM ? '' : 'none';
        if (thAplicada) thAplicada.style.display = isMGM ? '' : 'none';
        if (thDma) thDma.style.display = isMGM ? '' : 'none';
        if (thPendente) thPendente.style.display = isMGM ? '' : 'none';
        if (thAplicado) thAplicado.style.display = isAditivoFisico ? '' : 'none';
        if (thColaborador) thColaborador.style.display = isAditivoFisico ? '' : 'none';
        if (thEncarregado) thEncarregado.style.display = isAditivoFisico ? '' : 'none';
        if (thDataBaixa) thDataBaixa.style.display = isPendencia ? '' : 'none';
        if (thBaixado) thBaixado.style.display = isPendencia ? '' : 'none';
        if (thMotivo) thMotivo.style.display = isPendencia ? '' : 'none';
        if (thColaboradorItem) thColaboradorItem.style.display = isPendencia ? '' : 'none';
        if (thObservacaoItem) thObservacaoItem.style.display = isPendencia ? '' : 'none';
        
        const formTipo = document.getElementById('formTipo');
        if (formTipo) formTipo.value = tipoInfo.label;
        
        // Pré-preenche os selects unificados de encarregados (sempre)
        try {
            preencherSelectEncarregados(document.getElementById('formEncarregado'));
            preencherSelectEncarregados(document.getElementById('formEncarregadoMGM'));
            configurarEspelhamentoEncarregados();
            preencherSelectSeparadores(document.getElementById('formSeparador'));
            preencherSelectSeparadores(document.getElementById('formSeparadorMGM'));
        } catch (e) {
            console.warn('⚠️ Erro ao pré-preencher encarregados:', e);
        }
        
        mostrarLoadingFormulario(`Buscando controle #${String(numero).padStart(4, '0')}...`);
        
        const url = `${API_URL}${tipoInfo.endpoint}/${numero}`;
        console.log(`🌐 Buscando: ${url}`);
        
        const response = await fetch(url);
        if (!response.ok) throw new Error('Controle não encontrado');
        
        const data = await response.json();
        controleAtual = data;
        
        console.log('📋 Controle carregado:', data);
        
        mostrarLoadingFormulario('Preenchendo dados...');
        
        const controleNumero = document.getElementById('controleNumero');
        const controleStatus = document.getElementById('controleStatus');
        
        if (controleNumero) controleNumero.textContent = `#${String(data.numero).padStart(4, '0')}`;
        if (controleStatus) {
            controleStatus.textContent = data.status === 'FINALIZADO' ? '✅ FINALIZADO' : '⏳ PENDENTE';
            controleStatus.style.color = data.status === 'FINALIZADO' ? '#48BB78' : '#ED8936';
        }
        
        const formObra = document.getElementById('formObra');
        const formDataProgramacao = document.getElementById('formDataProgramacao');
        
        if (formObra) formObra.value = data.obra || '';
        if (formDataProgramacao && !isMovimento) {
            formDataProgramacao.value = data.data_programacao || '';
        }
        
        if (isAditivoFisico) {
            const formTipoAditivoFisico = document.getElementById('formTipoAditivoFisico');
            const formDataExecucao = document.getElementById('formDataExecucao');
            if (formTipoAditivoFisico) formTipoAditivoFisico.value = data.tipo || 'SAÍDA';
            if (formDataExecucao) {
                let dataExecucao = '';
                if (data.itens && data.itens.length > 0 && data.itens[0].data_execucao) {
                    dataExecucao = data.itens[0].data_execucao;
                }
                formDataExecucao.value = dataExecucao.split(' ')[0] || '';
            }
        }
        
        if (isFarol) {
            const formSetor = document.getElementById('formSetor');
            const formDataRecebimento = document.getElementById('formDataRecebimento');
            const formSeparador = document.getElementById('formSeparador');
            const formDataSeparacaoFarol = document.getElementById('formDataSeparacaoFarol');
            const formObraTeveSaida = document.getElementById('formObraTeveSaida');
            const formDataSaida = document.getElementById('formDataSaida');
            const formAditivo = document.getElementById('formAditivo');
            const formObraProgramada = document.getElementById('formObraProgramada');
            const formDevolvida = document.getElementById('formDevolvida');
            const formCancelada = document.getElementById('formCancelada');
            const formObservacaoGeral = document.getElementById('formObservacaoGeral');
            
            if (formSetor) formSetor.value = data.setor || '';
            if (formDataRecebimento) formDataRecebimento.value = data.data_recebimento || '';
            preencherSelectSeparadores(formSeparador, data.separador);
            if (formDataSeparacaoFarol) formDataSeparacaoFarol.value = data.data_separacao || '';
            if (formObraTeveSaida) formObraTeveSaida.value = data.obra_teve_saida || 'NÃO';
            if (formDataSaida) formDataSaida.value = data.data_saida || '';
            if (formAditivo) formAditivo.value = data.aditivo || 'NÃO';
            if (formObraProgramada) formObraProgramada.value = data.obra_programada || 'NÃO';
            if (formDevolvida) formDevolvida.value = data.devolvida || 'NÃO';
            if (formCancelada) formCancelada.value = data.cancelada || 'NÃO';
            if (formObservacaoGeral) formObservacaoGeral.value = data.observacao || '';
        }
        
        if (isDevolucao) {
            const formDataDescarga = document.getElementById('formDataDescarga');
            const formEncarregado = document.getElementById('formEncarregado');
            const formEncarregadoMatricula = document.getElementById('formEncarregadoMatricula');
            const formEncarregadoEquipe = document.getElementById('formEncarregadoEquipe');
            const formDataDevolucaoFisica = document.getElementById('formDataDevolucaoFisica');
            const formMotivoPendencia = document.getElementById('formMotivoPendencia');
            const formSolucaoPendencia = document.getElementById('formSolucaoPendencia');
            const formPendenciaPor = document.getElementById('formPendenciaPor');
            const formObservacaoDevolucao = document.getElementById('formObservacaoDevolucao');
            
            if (formDataDescarga) formDataDescarga.value = data.data_descarga || '';
            if (formEncarregado) {
                const normalizado = normalizarEncarregadoLegado(data.encarregado || '');
                formEncarregado.value = normalizado;
                const dadosEnc = getDadosEncarregado(normalizado);
                if (formEncarregadoMatricula) formEncarregadoMatricula.value = data.matricula_encarregado || dadosEnc?.matricula || '';
                if (formEncarregadoEquipe) formEncarregadoEquipe.value = data.equipe_encarregado || dadosEnc?.equipe || '';
            }
            if (formDataDevolucaoFisica) formDataDevolucaoFisica.value = data.data_devolucao_fisica || '';
            if (formMotivoPendencia) formMotivoPendencia.value = data.motivo_pendencia || '';
            if (formSolucaoPendencia) formSolucaoPendencia.value = data.solucao_pendencia || '';
            if (formPendenciaPor) formPendenciaPor.value = data.pendencia_por || '';
            if (formObservacaoDevolucao) formObservacaoDevolucao.value = data.observacao || '';
        }
        
        if (isMGM) {
            const formSeparadorMGM = document.getElementById('formSeparadorMGM');
            const formDataSeparacaoMGM = document.getElementById('formDataSeparacaoMGM');
            const formEncarregadoMGM = document.getElementById('formEncarregadoMGM');
            const formEncarregadoMGMMatricula = document.getElementById('formEncarregadoMGMMatricula');
            const formEncarregadoMGMEquipe = document.getElementById('formEncarregadoMGMEquipe');
            const formCaminhao = document.getElementById('formCaminhao');
            const formObservacaoMGM = document.getElementById('formObservacaoMGM');
            
            preencherSelectSeparadores(formSeparadorMGM, data.separador);
            if (formDataSeparacaoMGM) formDataSeparacaoMGM.value = data.data_separacao || '';
            if (formEncarregadoMGM) {
                const normalizado = normalizarEncarregadoLegado(data.encarregado || '');
                formEncarregadoMGM.value = normalizado;
                const dadosEnc = getDadosEncarregado(normalizado);
                if (formEncarregadoMGMMatricula) formEncarregadoMGMMatricula.value = data.matricula_encarregado || dadosEnc?.matricula || '';
                if (formEncarregadoMGMEquipe) formEncarregadoMGMEquipe.value = data.equipe_encarregado || dadosEnc?.equipe || '';
            }
            if (formCaminhao) formCaminhao.value = data.caminhao || '';
            if (formObservacaoMGM) formObservacaoMGM.value = data.observacao || '';
        }
        
        if (isMovimento) {
            const formTipoMovimento = document.getElementById('formTipoMovimento');
            const formCodMovimentacao = document.getElementById('formCodMovimentacao');
            const formDataUnica = document.getElementById('formDataUnica');
            
            if (formTipoMovimento) formTipoMovimento.value = data.tipo_movimento || 'RMA';
            
            const tipoMgm = data.tipo_mgm || 'UNICO';
            const radios = document.querySelectorAll('input[name="tipoMgm"]');
            radios.forEach(r => { r.checked = r.value === tipoMgm; });
            
            const container = document.getElementById('containerDocumentosMultiplos');
            if (container) container.innerHTML = '';
            linhasDocumentosMultiplos = [];
            
            if (tipoMgm === 'MULTIPLO') {
                let documentos = [];
                const documentosSet = new Set();
                
                if (data.documentos && Array.isArray(data.documentos) && data.documentos.length > 0) {
                    data.documentos.forEach(doc => {
                        const chave = `${doc.cod_movimentacao || doc.codigo || ''}|${doc.data_programacao || doc.data || ''}`;
                        if (!documentosSet.has(chave)) {
                            documentosSet.add(chave);
                            documentos.push({
                                cod_movimentacao: doc.cod_movimentacao || doc.codigo || '',
                                data_programacao: doc.data_programacao || doc.data || ''
                            });
                        }
                    });
                } else if (data._linhas && Array.isArray(data._linhas) && data._linhas.length > 0) {
                    data._linhas.forEach(doc => {
                        const chave = `${doc.cod_movimentacao || doc.codigo || ''}|${doc.data_programacao || doc.data || ''}`;
                        if (!documentosSet.has(chave)) {
                            documentosSet.add(chave);
                            documentos.push({
                                cod_movimentacao: doc.cod_movimentacao || doc.codigo || '',
                                data_programacao: doc.data_programacao || doc.data || ''
                            });
                        }
                    });
                }
                
                if (documentos.length > 0) {
                    documentos.forEach(doc => {
                        const codigo = doc.cod_movimentacao || '';
                        const dataDoc = doc.data_programacao || '';
                        if (codigo || dataDoc) {
                            const id = Date.now() + Math.random();
                            linhasDocumentosMultiplos.push({ id, codigo, data: dataDoc });
                            const div = document.createElement('div');
                            div.className = 'linha-documento-multiplo';
                            div.dataset.id = id;
                            div.innerHTML = `
                                <input type="text" class="input-doc-codigo" placeholder="Ex: 2601509345" value="${codigo}" data-id="${id}">
                                <input type="date" class="input-doc-data" value="${dataDoc}" data-id="${id}">
                                <button type="button" class="btn-remover-doc" onclick="removerLinhaDocumentoMultiplo(${id})" title="Remover linha">✕</button>
                            `;
                            container.appendChild(div);
                        }
                    });
                }
                
                if (linhasDocumentosMultiplos.length === 0) adicionarLinhaDocumentoMultiplo();
                
                const secao = document.getElementById('secaoDocumentosMultiplos');
                if (secao) secao.style.display = 'block';
                const campoDataUnica = document.getElementById('campoDataUnica');
                if (campoDataUnica) campoDataUnica.style.display = 'none';
                if (formCodMovimentacao) formCodMovimentacao.value = '';
                if (formDataUnica) formDataUnica.value = '';
            } else {
                if (formCodMovimentacao) formCodMovimentacao.value = data.cod_movimentacao || '';
                if (formDataUnica) formDataUnica.value = data.data_programacao || '';
                const secao = document.getElementById('secaoDocumentosMultiplos');
                if (secao) secao.style.display = 'none';
                const campoDataUnica = document.getElementById('campoDataUnica');
                if (campoDataUnica) campoDataUnica.style.display = 'block';
            }
            
            toggleTipoMgm();
        }
        
        if (data.status === 'FINALIZADO') {
            document.querySelectorAll('#controleForm input, #controleForm select, #controleForm textarea').forEach(el => { if (el) el.disabled = true; });
            const addItemBtn = document.querySelector('.add-item-btn');
            if (addItemBtn) addItemBtn.style.display = 'none';
            document.querySelectorAll('.remove-item').forEach(el => { if (el) el.style.display = 'none'; });
            const btnSalvar = document.querySelector('.btn-salvar');
            const btnFinalizar = document.querySelector('.btn-finalizar');
            if (btnSalvar) btnSalvar.style.display = 'none';
            if (btnFinalizar) btnFinalizar.style.display = 'none';
        }
        
        mostrarLoadingFormulario('Carregando itens...');
        
        if (temItens) {
            carregarItens(data.itens || []);
        } else {
            const tbody = document.getElementById('itemsBody');
            if (tbody) tbody.innerHTML = '';
        }
        
        configurarPopupDescricao();
        configurarNavegacaoTeclado();
        configurarPasteEmMassa();
        adicionarBotoesAcoesMassa();
        setTimeout(configurarValidacaoDuplicados, 200);
        setTimeout(verificarECorrigirDuplicados, 250);
        
        setTimeout(() => {
            if (!isMovimento) focarCampoObra();
            setTimeout(() => {
                configurarNavegacaoDocumentosMultiplos();
                configurarPasteDocumentosMultiplos();
            }, 300);
        }, 200);
        
    } catch (error) {
        console.error('❌ Erro ao carregar controle:', error);
        mostrarToast('❌ Erro ao carregar controle', 'erro');
        mostrarErroLoadingFormulario('Erro ao carregar: ' + error.message);
    } finally {
        // SEMPRE esconde o loading, sucesso ou erro
        setTimeout(() => esconderLoadingFormulario(), 200);
    }
}

// ============================================
// FOCAR NO CAMPO OBRA
// ============================================

function focarCampoObra() {
    const params = new URLSearchParams(window.location.search);
    const focarObra = params.get('focarObra') === 'true';
    
    if (!focarObra) {
        const isNovo = !controleAtual || Object.keys(controleAtual).length === 0 ||
                       (controleAtual.obra === '' && (!controleAtual.itens || controleAtual.itens.length === 0));
        if (!isNovo) return;
    }
    
    const tentarFocar = function(tentativa = 0) {
        const campoObra = document.getElementById('formObra');
        if (campoObra && isCampoEditavel(campoObra)) {
            campoObra.focus();
            campoObra.select();
            console.log('✅ Campo "Nº Obra" focado');
            const url = new URL(window.location);
            url.searchParams.delete('focarObra');
            window.history.replaceState({}, '', url);
            return true;
        }
        if (tentativa < 10) {
            setTimeout(() => tentarFocar(tentativa + 1), 100);
            return false;
        }
        return false;
    };
    
    setTimeout(() => tentarFocar(), 200);
}

// ============================================
// [FIX 2026-11-24] INTEGRIDADE DE ITENS — MGM ONLINE
// ============================================
// PROBLEMA RELATADO:
//   "Preencho N itens na MGM, salvo/finalizo e o painel mostra menos itens
//    (às vezes menos da metade)."
//
// CAUSAS ENCONTRADAS (revisão do form + worker):
//   1) finalizarControle() NÃO salvava o formulário antes de chamar
//      POST /mgm-online/{numero}/finalizar. O worker só muda o status; os
//      itens exibidos no painel eram os da ÚLTIMA gravação, não os da tela.
//   2) O worker substitui os itens com soft delete + INSERT em loop, sem
//      transação. Se algo falhasse no meio, já tinha apagado os antigos e
//      podia gravar menos itens — e o front não conferia nada.
//   3) Na MGM, QTD (Base) e QTD RMA usam a coluna existente `qtd_rma`.
//      A coluna `quantidade` não existe e não deve ser utilizada nessa tabela.
//
// O QUE ESTE BLOCO FAZ:
//   - conferirItensPersistidos(): relê o controle e compara a quantidade
//     REALMENTE gravada com a quantidade ENVIADA (fonte da verdade);
//   - atualizarContadorItensMGM(): mostra "📋 Itens da MGM (N itens)" no
//     título, para o operador comparar tela x painel antes de finalizar;
//   - mgmDebug(): logs padronizados "[MGM-FIX]" para rastrear cada etapa.
//
// COMO DEPURAR SE ALGO FALHAR:
//   Abra o DevTools (F12) → Console e filtre por "[MGM-FIX]". Cada gravação
//   mostra enviados/gravados; divergência cancela a finalização e aparece
//   no toast. A mensagem de erro indica exatamente o ponto (salvar,
//   conferir, finalizar).
// ============================================

// Log padronizado do fluxo de integridade da MGM.
function mgmDebug(etapa, dados) {
    try {
        console.log(`[MGM-FIX] ${etapa}`, dados === undefined ? '' : dados);
    } catch (_) { /* console indisponível: nunca deve quebrar o fluxo */ }
}

// Relê o controle no servidor e devolve quantos itens ficaram gravados.
// Retorno: { ok: boolean, gravado: number|null, erro?: string }
async function conferirItensPersistidos(endpoint, numero, esperado) {
    const url = `${API_URL}${endpoint}/${numero}?t=${Date.now()}`; // cache-buster
    mgmDebug('Conferindo itens no servidor', { url, esperado });

    try {
        const resp = await fetch(url, { cache: 'no-store' });
        if (!resp.ok) {
            mgmDebug('Falha ao reler controle', { status: resp.status });
            return { ok: false, gravado: null, erro: `HTTP ${resp.status}` };
        }

        const dados = await resp.json();
        if (!dados || !Array.isArray(dados.itens)) {
            mgmDebug('Resposta sem lista de itens', dados);
            return { ok: false, gravado: null, erro: 'Resposta sem lista de itens' };
        }

        const gravado = dados.itens.length;
        const resultado = { ok: gravado === esperado, gravado };

        mgmDebug('Resultado da conferência', {
            esperado,
            gravado,
            diferenca: gravado - esperado,
            ok: resultado.ok
        });

        return resultado;
    } catch (e) {
        mgmDebug('Erro ao conferir itens', { erro: e.message });
        return { ok: false, gravado: null, erro: e.message };
    }
}

// Mostra no título da seção quantos itens válidos existem na tela.
// "Itens válidos" = linhas com código preenchido (as mesmas que serão salvas).
function atualizarContadorItensMGM() {
    if (tipoAtual !== 'mgm') return;

    const titulo = document.getElementById('tituloItens');
    if (!titulo) return;

    const total = getItensFormulario().length;
    titulo.textContent = `📋 Itens da MGM (${total} ${total === 1 ? 'item' : 'itens'})`;
}

// ============================================
// SALVAR CONTROLE
// ============================================

async function _salvarControleInterno() {
    if (!controleAtual) {
        mostrarToast('⚠️ Nenhum controle carregado', 'erro');
        return;
    }
    
    if (controleAtual.status === 'FINALIZADO') {
        mostrarToast('⚠️ Este controle já foi finalizado', 'aviso');
        return;
    }
    
    const tipoInfo = TIPOS[tipoAtual];
    const isFarol = tipoAtual === 'farol';
    const isDevolucao = tipoAtual === 'devolucao';
    const isAditivoFisico = tipoAtual === 'aditivo-fisico';
    const isMovimento = tipoAtual === 'movimento';
    const isMGM = tipoAtual === 'mgm';
    const temItens = tipoInfo.temItens;
    
    const formObra = document.getElementById('formObra');
    const formDataProgramacao = document.getElementById('formDataProgramacao');
    const formDataUnica = document.getElementById('formDataUnica');
    
    let formTipoMovimento = null;
    let formCodMovimentacao = null;
    
    if (isMovimento) {
        formTipoMovimento = document.getElementById('formTipoMovimento');
        formCodMovimentacao = document.getElementById('formCodMovimentacao');
    }
    
    const obra = formObra ? formObra.value.trim() : '';
    if (!obra) {
        mostrarToast('⚠️ Preencha o número da obra', 'aviso');
        return;
    }
    
    let data_programacao = '';
    
    if (isMovimento) {
        const numeroControle = controleAtual.numero;
        const radios = document.querySelectorAll('input[name="tipoMgm"]');
        let tipoMgm = 'UNICO';
        radios.forEach(r => { if (r.checked) tipoMgm = r.value; });
        
        if (tipoMgm === 'UNICO') {
            const codMovimentacao = formCodMovimentacao ? formCodMovimentacao.value.trim() : '';
            data_programacao = formDataUnica ? formDataUnica.value : '';
            if (!codMovimentacao) { mostrarToast('⚠️ Preencha o código da movimentação', 'aviso'); return; }
            if (!data_programacao) { mostrarToast('⚠️ Preencha a data de programação', 'aviso'); return; }
            
            const dadosUnico = {
                obra, data_programacao,
                tipo_movimento: formTipoMovimento ? formTipoMovimento.value : 'RMA',
                cod_movimentacao: codMovimentacao,
                tipo_mgm: 'UNICO',
                criado_por: dadosSessao.matricula || 'Sistema'
            };
            
            try {
                const respLinhas = await fetch(`${API_URL}/movimento-linhas`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        numero: numeroControle,
                        linhas: [{ codigo: codMovimentacao, data: data_programacao }],
                        tipo_mgm: 'UNICO'
                    })
                });
                if (!respLinhas.ok) {
                    const e = await respLinhas.json();
                    throw new Error(e.error || 'Erro');
                }
                await fetch(`${API_URL}${tipoInfo.endpoint}/${numeroControle}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(dadosUnico)
                });
                mostrarToast('✅ Salvo!', 'sucesso');
                await carregarControleFormulario();
            } catch (e) {
                console.error(e);
                mostrarToast('❌ ' + e.message, 'erro');
            }
            return;
        } else {
            const documentosValidos = obterDocumentosMultiplos();
            if (documentosValidos.length === 0) { mostrarToast('⚠️ Adicione ao menos 1 doc', 'aviso'); return; }
            
            const dadosPrincipal = {
                obra,
                data_programacao: documentosValidos[0].data || '',
                tipo_movimento: formTipoMovimento ? formTipoMovimento.value : 'RMA',
                cod_movimentacao: documentosValidos[0].codigo || '',
                tipo_mgm: 'MULTIPLO',
                criado_por: dadosSessao.matricula || 'Sistema'
            };
            
            try {
                await fetch(`${API_URL}${tipoInfo.endpoint}/${numeroControle}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(dadosPrincipal)
                });
                const r = await fetch(`${API_URL}/movimento-linhas`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ numero: numeroControle, linhas: documentosValidos, tipo_mgm: 'MULTIPLO' })
                });
                if (!r.ok) { const e = await r.json(); throw new Error(e.error || 'Erro'); }
                const res = await r.json();
                mostrarToast(`✅ ${res.adicionadas || 0} adic, ${res.removidas || 0} remov`, 'sucesso');
                await carregarControleFormulario();
            } catch (e) {
                console.error(e);
                mostrarToast('❌ ' + e.message, 'erro');
            }
            return;
        }
    }
    
    data_programacao = formDataProgramacao ? formDataProgramacao.value : '';
    if (!data_programacao) {
        mostrarToast('⚠️ Preencha a data de programação', 'aviso');
        if (formDataProgramacao) {
            formDataProgramacao.style.borderColor = '#FC8181';
            formDataProgramacao.style.backgroundColor = '#FFF5F5';
            setTimeout(() => {
                formDataProgramacao.style.borderColor = '';
                formDataProgramacao.style.backgroundColor = '';
            }, 3000);
        }
        return;
    }
    
    if (temItens) {
        const temDuplicado = validarDuplicadosAntesDeSalvar();
        if (temDuplicado) {
            const tabela = document.querySelector('.table-responsive');
            if (tabela) tabela.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }
    }
    
    let itens = [];
    if (temItens) {
        itens = getItensFormulario();
        if (itens.length === 0) { mostrarToast('⚠️ Adicione ao menos 1 item', 'aviso'); return; }
    }
    
    const data = { obra, data_programacao, criado_por: dadosSessao.matricula || 'Sistema' };
    if (temItens) data.itens = itens;
    
    if (isAditivoFisico) {
        const formTipoAditivoFisico = document.getElementById('formTipoAditivoFisico');
        const formDataExecucao = document.getElementById('formDataExecucao');
        data.tipo = formTipoAditivoFisico?.value || 'SAÍDA';
        data.data_execucao = formDataExecucao?.value || '';
    }
    
    if (isFarol) {
        const formSetor = document.getElementById('formSetor');
        const formDataRecebimento = document.getElementById('formDataRecebimento');
        const formSeparador = document.getElementById('formSeparador');
        const formDataSeparacaoFarol = document.getElementById('formDataSeparacaoFarol');
        const formObraTeveSaida = document.getElementById('formObraTeveSaida');
        const formDataSaida = document.getElementById('formDataSaida');
        const formAditivo = document.getElementById('formAditivo');
        const formObraProgramada = document.getElementById('formObraProgramada');
        const formDevolvida = document.getElementById('formDevolvida');
        const formCancelada = document.getElementById('formCancelada');
        const formObservacaoGeral = document.getElementById('formObservacaoGeral');
        data.setor = formSetor?.value || '';
        data.data_recebimento = formDataRecebimento?.value || '';
        data.separador = formSeparador?.value || '';
        data.data_separacao = formDataSeparacaoFarol?.value || '';
        data.obra_teve_saida = formObraTeveSaida?.value || 'NÃO';
        data.data_saida = formDataSaida?.value || '';
        data.aditivo = formAditivo?.value || 'NÃO';
        data.obra_programada = formObraProgramada?.value || 'NÃO';
        data.devolvida = formDevolvida?.value || 'NÃO';
        data.cancelada = formCancelada?.value || 'NÃO';
        data.observacao = formObservacaoGeral?.value || '';
    }
    
    if (isDevolucao) {
        const formDataDescarga = document.getElementById('formDataDescarga');
        const formEncarregado = document.getElementById('formEncarregado');
        const formDataDevolucaoFisica = document.getElementById('formDataDevolucaoFisica');
        const formMotivoPendencia = document.getElementById('formMotivoPendencia');
        const formSolucaoPendencia = document.getElementById('formSolucaoPendencia');
        const formPendenciaPor = document.getElementById('formPendenciaPor');
        const formObservacaoDevolucao = document.getElementById('formObservacaoDevolucao');
        data.data_descarga = formDataDescarga?.value || '';
        
        const encNome = formEncarregado?.value || '';
        const encDados = getDadosEncarregado(encNome);
        data.encarregado = encDados?.nome || encNome;
        data.matricula_encarregado = encDados?.matricula || '';
        data.equipe_encarregado = encDados?.equipe || '';
        
        data.data_devolucao_fisica = formDataDevolucaoFisica?.value || '';
        data.motivo_pendencia = formMotivoPendencia?.value || '';
        data.solucao_pendencia = formSolucaoPendencia?.value || '';
        data.pendencia_por = formPendenciaPor?.value || '';
        data.observacao = formObservacaoDevolucao?.value || '';
    }
    
    if (isMGM) {
        const formSeparadorMGM = document.getElementById('formSeparadorMGM');
        const formDataSeparacaoMGM = document.getElementById('formDataSeparacaoMGM');
        const formEncarregadoMGM = document.getElementById('formEncarregadoMGM');
        const formCaminhao = document.getElementById('formCaminhao');
        const formObservacaoMGM = document.getElementById('formObservacaoMGM');
        data.separador = formSeparadorMGM?.value || '';
        data.data_separacao = formDataSeparacaoMGM?.value || '';
        
        const encNome = formEncarregadoMGM?.value || '';
        const encDados = getDadosEncarregado(encNome);
        data.encarregado = encDados?.nome || encNome;
        data.matricula_encarregado = encDados?.matricula || '';
        data.equipe_encarregado = encDados?.equipe || '';
        
        data.caminhao = formCaminhao?.value || '';
        data.observacao = formObservacaoMGM?.value || '';
    }
    
    const url = `${API_URL}${tipoInfo.endpoint}/${controleAtual.numero}`;
    
    const totalEnviado = temItens ? itens.length : 0;

    // [FIX] Log de diagnóstico: mostra exatamente o que será enviado.
    mgmDebug('salvarControle: enviando', {
        endpoint: tipoInfo.endpoint,
        numero: controleAtual.numero,
        totalEnviado,
        temItens
    });

    try {
        mostrarToast('⏳ Salvando...', 'info');
        const response = await fetch(url, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                // [FIX] Identifica quem salvou (o worker gravava "desconhecido").
                'X-User-Email': dadosSessao?.matricula || 'desconhecido',
                'X-User-Perfil': dadosSessao?.perfil || 'desconhecido'
            },
            body: JSON.stringify(data)
        });
        if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            throw new Error(error.error || 'Erro ao salvar');
        }

        // [FIX] Fonte da verdade: o que o SERVIDOR gravou, não o que a tela mostra.
        // Se o worker gravar menos itens do que enviamos (ex.: falha parcial no
        // soft delete + insert), cancelamos o fluxo em vez de seguir em silêncio.
        if (temItens) {
            const conferencia = await conferirItensPersistidos(
                tipoInfo.endpoint,
                controleAtual.numero,
                totalEnviado
            );

            if (!conferencia.ok) {
                const detalhe = conferencia.gravado === null
                    ? `não foi possível reler o controle (${conferencia.erro || 'sem detalhe'})`
                    : `${conferencia.gravado} gravado(s)`;

                console.error('[MGM-FIX] Salvamento incompleto', {
                    enviados: totalEnviado,
                    gravados: conferencia.gravado,
                    erro: conferencia.erro
                });

                mostrarToast(
                    `❌ Salvamento incompleto: ${totalEnviado} enviados, ${detalhe}. ` +
                    `NÃO finalize — salve novamente. (detalhes no console: [MGM-FIX])`,
                    'erro'
                );

                // Mantém a tabela na tela (sem recarregar) para o usuário conferir/reenviar.
                return false;
            }

            mostrarToast(`✅ Salvo com sucesso! (${totalEnviado} itens conferidos)`, 'sucesso');
        } else {
            mostrarToast('✅ Salvo com sucesso!', 'sucesso');
        }

        await carregarControleFormulario();
        return true;
    } catch (error) {
        console.error('❌ Erro ao salvar:', error);
        mostrarToast('❌ ' + error.message, 'erro');
        return false;
    }
}

// [FIX] Trava contra duplo clique / duplo Enter.
// Duas requisições PUT concorrentes intercalam o soft delete + INSERT do worker
// e podem duplicar ou perder itens. Enquanto uma gravação acontece, a segunda
// é ignorada e retorna false (a finalização também é cancelada).
let salvandoControle = false;

async function salvarControle() {
    if (salvandoControle) {
        console.warn('[MGM-FIX] salvarControle ignorado: já existe um salvamento em andamento.');
        return false;
    }

    salvandoControle = true;
    try {
        return await _salvarControleInterno();
    } finally {
        salvandoControle = false;
    }
}

window.salvarControle = salvarControle;

// ============================================
// FINALIZAR CONTROLE
// ============================================

async function _finalizarControleInterno() {
    if (!controleAtual) {
        mostrarToast('⚠️ Nenhum controle carregado', 'erro');
        return;
    }
    if (controleAtual.status === 'FINALIZADO') {
        mostrarToast('⚠️ Já finalizado', 'aviso');
        return;
    }
    
    const isMovimento = tipoAtual === 'movimento';
    const numeroControle = controleAtual.numero;
    
    let isMultiplo = false;
    if (isMovimento) {
        const radios = document.querySelectorAll('input[name="tipoMgm"]');
        radios.forEach(r => { if (r.checked && r.value === 'MULTIPLO') isMultiplo = true; });
        if (!isMultiplo && controleAtual.tipo_mgm === 'MULTIPLO') isMultiplo = true;
    }
    
    if (isMovimento && isMultiplo) {
        const tipoInfo = TIPOS[tipoAtual];
        try {
            mostrarToast('⏳ Buscando linhas...', 'info');
            const resp = await fetch(`${API_URL}${tipoInfo.endpoint}?numero=${numeroControle}`);
            if (!resp.ok) throw new Error('Erro ao buscar linhas');
            const data = await resp.json();
            
            let linhas = [];
            if (Array.isArray(data)) linhas = data;
            else if (data.data && Array.isArray(data.data)) linhas = data.data;
            else if (data._linhas && Array.isArray(data._linhas)) linhas = data._linhas;
            else if (data.documentos && Array.isArray(data.documentos)) linhas = data.documentos;
            else if (data.id) linhas = [data];
            
            if (linhas.length === 0) { mostrarToast('⚠️ Nenhuma linha encontrada', 'aviso'); return; }
            if (!confirm(`⚠️ Finalizar ${linhas.length} linhas do movimento #${String(numeroControle).padStart(4, '0')}?`)) return;
            
            let sucessos = 0, erros = 0;
            for (const l of linhas) {
                try {
                    const r = await fetch(`${API_URL}${tipoInfo.endpoint}/${numeroControle}/finalizar`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' }
                    });
                    if (!r.ok) throw new Error('Erro');
                    sucessos++;
                } catch (e) { erros++; }
            }
            
            if (erros === 0) {
                mostrarToast(`✅ ${sucessos} finalizadas!`, 'sucesso');
                setTimeout(() => window.location.reload(), 1500); // fica no formulário, já como finalizado
            } else {
                mostrarToast(`⚠️ ${sucessos} ok, ${erros} falhas`, 'erro');
            }
        } catch (error) {
            console.error('❌ Erro:', error);
            mostrarToast('❌ ' + error.message, 'erro');
        }
        return;
    }
    
    // ============================================
    // [FIX 2026-11-24] SALVAR ANTES DE FINALIZAR
    // ============================================
    // Este é o ponto central da correção. Antes, a finalização só fazia
    // POST /finalizar: o worker apenas trocava o status e o painel passava a
    // mostrar o último conjunto salvo — que podia ter poucos itens (ou zero)
    // em relação ao que estava na tela. Agora:
    //   1) contamos os itens da tela;
    //   2) salvamos (mesmo PUT do botão Salvar) e conferimos no servidor;
    //   3) só então finalizamos;
    //   4) conferimos de novo após finalizar (se o worker alterar itens, avisa).
    const temItens = TIPOS[tipoAtual]?.temItens;
    let totalNaTela = 0;

    if (temItens) {
        totalNaTela = getItensFormulario().length;
        if (totalNaTela === 0) {
            mostrarToast('⚠️ Adicione ao menos 1 item antes de finalizar', 'aviso');
            return;
        }
    }

    mgmDebug('finalizarControle: início', {
        tipo: tipoAtual,
        numero: controleAtual.numero,
        temItens,
        totalNaTela
    });

    const mensagemConfirmacao =
        `⚠️ Finalizar o controle #${String(controleAtual.numero).padStart(4, '0')}?` +
        (temItens
            ? `\n\n📦 ${totalNaTela} ${totalNaTela === 1 ? 'item será salvo' : 'itens serão salvos'} antes de finalizar.`
            : '') +
        '\n\nApós finalizar, o controle não poderá mais ser editado.';

    if (!confirm(mensagemConfirmacao)) {
        mgmDebug('finalizarControle: cancelado pelo usuário', { totalNaTela });
        return;
    }

    const tipoInfo = TIPOS[tipoAtual];
    try {
        // PASSO 1 — salvar o estado atual da tela
        if (temItens) {
            mostrarToast('⏳ Salvando itens antes de finalizar...', 'info');
            mgmDebug('finalizarControle: salvando antes de finalizar', { totalNaTela });

            const salvou = await salvarControle();
            if (salvou !== true) {
                console.error('[MGM-FIX] Finalização cancelada: salvamento não confirmado.');
                mostrarToast(
                    '❌ Finalização cancelada: os itens não foram salvos por completo. ' +
                    'Revise a tabela e salve novamente. (console: [MGM-FIX])',
                    'erro'
                );
                return;
            }

            // PASSO 2 — conferir a contagem já persistida (proteção extra)
            const conferencia = await conferirItensPersistidos(
                tipoInfo.endpoint,
                controleAtual.numero,
                totalNaTela
            );

            if (!conferencia.ok) {
                console.error('[MGM-FIX] Divergência antes de finalizar', {
                    tela: totalNaTela,
                    servidor: conferencia.gravado,
                    erro: conferencia.erro
                });
                mostrarToast(
                    `❌ Finalização cancelada: ${totalNaTela} item(ns) na tela, ` +
                    `${conferencia.gravado ?? '?'} no servidor. (console: [MGM-FIX])`,
                    'erro'
                );
                return;
            }

            mgmDebug('finalizarControle: contagem conferida, finalizando', {
                totalNaTela,
                gravado: conferencia.gravado
            });
        }

        // PASSO 3 — finalizar
        mostrarToast('⏳ Finalizando...', 'info');
        const resp = await fetch(`${API_URL}${tipoInfo.endpoint}/${controleAtual.numero}/finalizar`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-User-Email': dadosSessao?.matricula || 'desconhecido',
                'X-User-Perfil': dadosSessao?.perfil || 'desconhecido'
            }
        });
        if (!resp.ok) {
            const e = await resp.json().catch(() => ({}));
            throw new Error(e.error || 'Erro ao finalizar');
        }

        // PASSO 4 — conferir a contagem DEPOIS de finalizar.
        // O worker de hoje não mexe em itens no /finalizar, mas se isso mudar
        // (ou se houver concorrência), o operador é avisado na hora.
        let avisoContagem = '';
        if (temItens) {
            const depois = await conferirItensPersistidos(
                tipoInfo.endpoint,
                controleAtual.numero,
                totalNaTela
            );

            if (!depois.ok) {
                avisoContagem =
                    `⚠️ ATENÇÃO: antes de finalizar havia ${totalNaTela} item(ns), ` +
                    `mas o servidor agora registra ${depois.gravado ?? '?'}.`;

                console.error('[MGM-FIX] Contagem mudou após finalizar', {
                    antes: totalNaTela,
                    depois: depois.gravado,
                    erro: depois.erro
                });

                alert(`${avisoContagem}\n\nAnote o número do controle e comunique o suporte imediatamente.`);
            } else {
                mgmDebug('finalizarControle: contagem pós-finalização OK', {
                    totalNaTela,
                    gravado: depois.gravado
                });
            }
        }

        mostrarToast(
            avisoContagem ? '⚠️ Finalizado com divergência de itens' : '✅ Finalizado!',
            avisoContagem ? 'aviso' : 'sucesso'
        );
        setTimeout(() => window.location.reload(), avisoContagem ? 5000 : 1500); // fica no formulário, já como finalizado
    } catch (error) {
        console.error('❌ Erro ao finalizar:', error);
        mostrarToast('❌ ' + error.message, 'erro');
    }
}

// [FIX] Trava contra duplo clique em Finalizar (evita dois POST /finalizar
// e dois fluxos de salvamento sobrepostos).
let finalizandoControle = false;

async function finalizarControle() {
    if (finalizandoControle) {
        console.warn('[MGM-FIX] finalizarControle ignorado: já existe uma finalização em andamento.');
        return;
    }

    finalizandoControle = true;
    try {
        return await _finalizarControleInterno();
    } finally {
        finalizandoControle = false;
    }
}

window.finalizarControle = finalizarControle;

// ============================================
// IMPORTAÇÃO DE EXCEL
// ============================================

async function handleArquivoExcel(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    
    if (tipoAtual !== 'mgm') {
        mostrarToast('⚠️ Importação disponível apenas para MGM Online', 'aviso');
        return;
    }
    
    if (typeof XLSX === 'undefined') {
        mostrarToast('❌ Biblioteca de Excel não carregada. Recarregue a página.', 'erro');
        return;
    }
    
    try {
        mostrarToast('⏳ Lendo arquivo Excel...', 'info');
        console.log('📂 Iniciando leitura do arquivo:', file.name);
        
        const arrayBuffer = await file.arrayBuffer();
        const workbook = XLSX.read(arrayBuffer, { type: 'array', cellDates: false, cellNF: false });
        
        console.log('📚 Abas disponíveis:', workbook.SheetNames);
        
        let sheetName = workbook.SheetNames.find(n => 
            normalizarCabecalho(n).includes('FORMUL') && normalizarCabecalho(n).includes('MGM')
        );
        if (!sheetName) {
            sheetName = workbook.SheetNames.find(n => normalizarCabecalho(n).includes('MGM'));
        }
        if (!sheetName) sheetName = workbook.SheetNames[0];
        
        console.log(`📄 Aba selecionada: "${sheetName}"`);
        const sheet = workbook.Sheets[sheetName];
        
        const raw = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '', raw: false });
        console.log(`📊 Total de linhas na aba: ${raw.length}`);
        
        if (!raw || raw.length < 5) {
            mostrarToast('❌ Arquivo vazio ou inválido', 'erro');
            return;
        }
        
        const cabecalho = {
            obra: '', data_programacao: '', separador: '', data_separacao: '', encarregado: '', caminhao: ''
        };
        
        const valorCelula = (row, col) => {
            if (!row || col < 0 || col >= row.length) return '';
            const v = row[col];
            if (v === undefined || v === null) return '';
            return String(v).trim();
        };
        
        const extrairValor = (raw, linha, col, rotulo) => {
            const isRotulo = (val) => {
                const norm = normalizarCabecalho(val);
                return /SEPARADOR|ENCARREGADO|CAMINHAO|PROGRAMACAO|OBRA|MATRICULA|DATASEP|CHECAGEM|CONFERIDO|EXPEDICAO/.test(norm);
            };
            
            const isCabecalhoTabela = (val) => {
                const norm = normalizarCabecalho(val);
                return /^ITEM$/.test(norm) || /^CODIGO$/.test(norm) || /^DESCRICAO$/.test(norm) ||
                       /^UNIDADE/.test(norm) || /^ADITIVO/.test(norm) || /^QTDRMA$/.test(norm) ||
                       /^QTDSEPARADA$/.test(norm) || /^QTDAPLICADA$/.test(norm) || /^QTDDMA$/.test(norm) ||
                       /^QTDPENDENTE$/.test(norm);
            };
            
            const aoLado = valorCelula(raw[linha], col + 1);
            if (aoLado && !isRotulo(aoLado) && !isCabecalhoTabela(aoLado) && normalizarCabecalho(aoLado) !== '') {
                return aoLado;
            }
            
            const duasDireita = valorCelula(raw[linha], col + 2);
            if (duasDireita && !isRotulo(duasDireita) && !isCabecalhoTabela(duasDireita) && normalizarCabecalho(duasDireita) !== '') {
                return duasDireita;
            }
            
            const abaixo = valorCelula(raw[linha + 1], col);
            if (abaixo && !isRotulo(abaixo) && !isCabecalhoTabela(abaixo) && normalizarCabecalho(abaixo) !== '') {
                return abaixo;
            }
            
            const doisAbaixo = valorCelula(raw[linha + 2], col);
            if (doisAbaixo && !isRotulo(doisAbaixo) && !isCabecalhoTabela(doisAbaixo) && normalizarCabecalho(doisAbaixo) !== '') {
                return doisAbaixo;
            }
            
            return '';
        };
        
        const MAPA_CABECALHO = [
            { rotulo: 'PROGRAMAÇÃO', campo: 'data_programacao', linha: 0, col: 7, isData: true },
            { rotulo: 'SEPARADOR', campo: 'separador', linha: 1, col: 0, isData: false },
            { rotulo: 'Nº OBRA', campo: 'obra', linha: 1, col: 3, isData: false },
            { rotulo: 'ENCARREGADO', campo: 'encarregado', linha: 1, col: 5, isData: false },
            { rotulo: 'DATA SEP.', campo: 'data_separacao', linha: 3, col: 0, isData: true },
            { rotulo: 'CAMINHÃO', campo: 'caminhao', linha: 3, col: 5, isData: false }
        ];
        
        for (const item of MAPA_CABECALHO) {
            const celulaOriginal = valorCelula(raw[item.linha], item.col);
            const celulaNorm = normalizarCabecalho(celulaOriginal);
            const rotuloNorm = normalizarCabecalho(item.rotulo);
            
            let usarPosicao = celulaNorm.includes(rotuloNorm.replace(/[^A-Z]/g, '').substring(0, 5)) ||
                              celulaNorm.includes(rotuloNorm.substring(0, 5));
            
            if (!usarPosicao) {
                for (let l = 0; l < Math.min(4, raw.length); l++) {
                    const row = raw[l] || [];
                    for (let c = 0; c < row.length; c++) {
                        const cellNorm = normalizarCabecalho(valorCelula(row, c));
                        if (cellNorm.includes(rotuloNorm.replace(/[^A-Z]/g, '').substring(0, 5))) {
                            item.linha = l;
                            item.col = c;
                            usarPosicao = true;
                            break;
                        }
                    }
                    if (usarPosicao) break;
                }
            }
            
            if (!usarPosicao) continue;
            
            const valor = extrairValor(raw, item.linha, item.col, item.rotulo);
            if (valor) {
                if (item.isData) {
                    cabecalho[item.campo] = normalizarDataExcel(valor);
                } else {
                    cabecalho[item.campo] = valor;
                }
            }
        }
        
        if (!cabecalho.obra) {
            for (let i = 0; i < Math.min(4, raw.length); i++) {
                const row = raw[i] || [];
                for (let c = 0; c < row.length; c++) {
                    const cell = valorCelula(row, c);
                    if (/^\d{8,12}$/.test(cell)) {
                        cabecalho.obra = cell;
                        break;
                    }
                }
                if (cabecalho.obra) break;
            }
        }
        
        let headerRowIdx = -1;
        let headerRowNorm = [];
        
        for (let i = 0; i < Math.min(raw.length, 20); i++) {
            const row = raw[i] || [];
            const rowNorm = row.map(c => normalizarCabecalho(String(c || '')));
            if (rowNorm.some(h => h === 'CODIGO' || h.startsWith('CODIGO'))) {
                headerRowIdx = i;
                headerRowNorm = rowNorm;
                break;
            }
        }
        
        if (headerRowIdx === -1) {
            mostrarToast('❌ Não encontrei o cabeçalho da tabela (CÓDIGO)', 'erro');
            return;
        }
        
        function findCol(preds) {
            for (const p of preds) {
                const idx = headerRowNorm.findIndex(h => p(h));
                if (idx !== -1) return idx;
            }
            return -1;
        }
        
        const colIdx = {
            item: findCol([h => h === 'ITEM', h => h.startsWith('ITEM')]),
            codigo: findCol([h => h === 'CODIGO', h => h.startsWith('CODIGO')]),
            descricao: findCol([h => h.startsWith('DESCRI'), h => h.includes('DESCRI')]),
            unidade: findCol([h => h === 'UNIDADE', h => h.startsWith('UNIDADE'), h => h === 'UND', h => h === 'UN']),
            aditivo_saida: findCol([h => h.includes('ADITIVO') && (h.includes('SAIDA') || h.includes('SA')), h => h.includes('ADITIVO') && h.includes('S')]),
            aditivo_campo: findCol([h => h.includes('ADITIVO') && h.includes('CAMPO')]),
            rma: findCol([h => h.includes('RMA')]),
            separada: findCol([h => h.includes('SEPARADA')]),
            aplicada: findCol([h => h.includes('APLICADA')]),
            dma: findCol([h => h.includes('DMA') && !h.includes('SUCATA')]),
            pendente: findCol([h => h.includes('PENDENTE')])
        };
        
        if (colIdx.codigo === -1) {
            colIdx.codigo = 1;
        }
        
        const itens = [];
        
        for (let i = headerRowIdx + 1; i < raw.length; i++) {
            const row = raw[i] || [];
            const codigoRaw = String(row[colIdx.codigo] || '').trim();
            if (!codigoRaw) continue;
            if (normalizarCabecalho(codigoRaw) === 'CODIGO') continue;
            
            const codigoLimpo = codigoRaw.replace(/[^0-9]/g, '');
            if (codigoLimpo.length === 0) continue;
            
            const item = {
                item: parseInt(row[colIdx.item]) || (itens.length + 1),
                codigo: codigoLimpo,
                descricao: colIdx.descricao !== -1 ? String(row[colIdx.descricao] || '').trim() : '',
                unidade: colIdx.unidade !== -1 ? String(row[colIdx.unidade] || '').trim() : '',
                qtd_aditivo_saida: colIdx.aditivo_saida !== -1 ? parseNumeroExcel(row[colIdx.aditivo_saida]) : 0,
                qtd_aditivo_campo: colIdx.aditivo_campo !== -1 ? parseNumeroExcel(row[colIdx.aditivo_campo]) : 0,
                qtd_rma: colIdx.rma !== -1 ? parseNumeroExcel(row[colIdx.rma]) : 0,
                qtd_separada: colIdx.separada !== -1 ? parseNumeroExcel(row[colIdx.separada]) : 0,
                qtd_aplicada: colIdx.aplicada !== -1 ? parseNumeroExcel(row[colIdx.aplicada]) : 0,
                qtd_dma: colIdx.dma !== -1 ? parseNumeroExcel(row[colIdx.dma]) : 0,
                qtd_pendente: colIdx.pendente !== -1 ? parseNumeroExcel(row[colIdx.pendente]) : 0
            };
            
            itens.push(item);
        }
        
        if (itens.length === 0) {
            mostrarToast('⚠️ Nenhum item válido no Excel', 'aviso');
            return;
        }
        
        const setSe = (id, val) => {
            const el = document.getElementById(id);
            if (!el || val === undefined || val === null || val === '') return;
            
            if (el.type === 'date') {
                if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
                    try { el.value = val; } catch (e) {}
                }
                return;
            }
            
            el.value = val;
        };
        
        setSe('formObra', cabecalho.obra);
        setSe('formDataProgramacao', cabecalho.data_programacao);
        if (cabecalho.separador) preencherSelectSeparadores(document.getElementById('formSeparadorMGM'), cabecalho.separador);
        setSe('formDataSeparacaoMGM', cabecalho.data_separacao);
        if (cabecalho.encarregado) {
            const formEncarregadoMGM = document.getElementById('formEncarregadoMGM');
            if (formEncarregadoMGM) {
                const normalizado = normalizarEncarregadoLegado(cabecalho.encarregado);
                formEncarregadoMGM.value = normalizado;
                formEncarregadoMGM.dispatchEvent(new Event('change', { bubbles: true }));
            }
        }
        setSe('formCaminhao', cabecalho.caminhao);
        
        const tbody = document.getElementById('itemsBody');
        tbody.innerHTML = '';
        
        itens.forEach(item => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><input type="text" class="item-codigo" onchange="buscarMaterial(this)" value="${item.codigo}" placeholder="Código"></td>
                <td><input type="text" class="item-descricao input-descricao" readonly value="${(item.descricao || '').replace(/"/g, '&quot;')}" placeholder="Descrição"></td>
                <td><input type="text" class="item-unidade" readonly value="${item.unidade}" placeholder="Unid."></td>
                <td><input type="number" class="item-quantidade" placeholder="Qtd." min="0" step="any" value="${item.qtd_rma || ''}"></td>
                <td class="col-mgm"><input type="number" class="item-aditivo-saida" placeholder="0" min="0" step="any" value="${item.qtd_aditivo_saida || ''}"></td>
                <td class="col-mgm"><input type="number" class="item-aditivo-campo" placeholder="0" min="0" step="any" value="${item.qtd_aditivo_campo || ''}"></td>
                <td class="col-mgm"><input type="number" class="item-rma" placeholder="0" min="0" step="any" value="${item.qtd_rma || ''}"></td>
                <td class="col-mgm"><input type="number" class="item-separada" placeholder="0" min="0" step="any" value="${item.qtd_separada || ''}"></td>
                <td class="col-mgm"><input type="number" class="item-aplicada-mgm" placeholder="0" min="0" step="any" value="${item.qtd_aplicada || ''}"></td>
                <td class="col-mgm"><input type="number" class="item-dma" placeholder="0" min="0" step="any" value="${item.qtd_dma || ''}"></td>
                <td class="col-mgm"><input type="number" class="item-pendente" placeholder="0" min="0" step="any" value="${item.qtd_pendente || ''}"></td>
                <td><button type="button" class="remove-item" onclick="removerItem(this)">✕</button></td>
            `;
            tbody.appendChild(tr);
        });
        
        setTimeout(() => {
            configurarNavegacaoTeclado();
            configurarPopupDescricao();
            configurarPasteEmMassa();
            configurarValidacaoDuplicados();
            verificarECorrigirDuplicados();
            adicionarBotoesAcoesMassa();

            // [FIX MGM] Importação substitui a tabela inteira; atualiza o contador.
            atualizarContadorItensMGM();
            mgmDebug('handleArquivoExcel: itens importados', { total: itens.length });
        }, 300);
        
        mostrarToast(`✅ ${itens.length} itens importados! Revise e clique em Salvar.`, 'sucesso');
        event.target.value = '';
        
    } catch (error) {
        console.error('❌ Erro ao importar Excel:', error);
        mostrarToast(`❌ Erro: ${error.message}`, 'erro');
    }
}

window.handleArquivoExcel = handleArquivoExcel;

// ============================================
// INICIALIZAÇÃO (BLINDADA)
// ============================================

document.addEventListener('DOMContentLoaded', async function() {
    console.log('🚀 Inicializando Controles DCMD - Formulário (v9)...');
    
    // Fallback: se o init falhar, esconde o loading e mostra erro
    try {
        const sessao = carregarDadosUsuario();
        if (!sessao) return;
        
        // Pré-preenche selects de encarregados ANTES de carregar o controle
        try {
            preencherSelectEncarregados(document.getElementById('formEncarregado'));
            preencherSelectEncarregados(document.getElementById('formEncarregadoMGM'));
            configurarEspelhamentoEncarregados();
            preencherSelectSeparadores(document.getElementById('formSeparador'));
            preencherSelectSeparadores(document.getElementById('formSeparadorMGM'));
        } catch (e) {
            console.warn('⚠️ Erro ao pré-preencher encarregados (não bloqueante):', e);
        }
        
        await carregarMateriais();
        await carregarControleFormulario();
        
        window.addEventListener('scroll', controlarBotoesNavegacao);
        window.addEventListener('resize', controlarBotoesNavegacao);
        
        setTimeout(controlarBotoesNavegacao, 500);
        setTimeout(configurarNavegacaoTeclado, 300);
        setTimeout(configurarPasteEmMassa, 300);
        setTimeout(adicionarBotoesAcoesMassa, 300);
        setTimeout(configurarValidacaoDuplicados, 400);
        setTimeout(verificarECorrigirDuplicados, 450);
        setTimeout(configurarNavegacaoSelectPorNumero, 300);
        setTimeout(() => {
            configurarNavegacaoDocumentosMultiplos();
            configurarPasteDocumentosMultiplos();
        }, 500);
        
        console.log('✅ Inicialização concluída!');
    } catch (error) {
        console.error('❌ Erro crítico na inicialização:', error);
        esconderLoadingFormulario();
        mostrarErroLoadingFormulario('Erro ao inicializar: ' + error.message);
    } finally {
        // Safety net: se por algum motivo o carregarControleFormulario
        // não tiver escondido o loading, esconde à força em 3s
        setTimeout(() => {
            const overlay = document.getElementById('loadingFormulario');
            if (overlay && !overlay.classList.contains('hidden')) {
                console.warn('⚠️ Safety net: escondendo loading forçadamente');
                esconderLoadingFormulario();
            }
        }, 3000);
    }
});

// ============================================
// EXPORTS GLOBAIS
// ============================================

window.voltarParaPainel = voltarParaPainel;
window.buscarMaterial = buscarMaterial;
window.adicionarLinhaItem = adicionarLinhaItem;
window.removerItem = removerItem;
window.salvarControle = salvarControle;
window.finalizarControle = finalizarControle;
window.mostrarPopup = mostrarPopup;
window.fecharPopup = fecharPopup;
window.configurarPopupDescricao = configurarPopupDescricao;
window.configurarNavegacaoTeclado = configurarNavegacaoTeclado;
window.configurarPasteEmMassa = configurarPasteEmMassa;
window.adicionarBotoesAcoesMassa = adicionarBotoesAcoesMassa;
window.aplicarEmMassa = aplicarEmMassa;
window.aplicarEmMassaSelect = aplicarEmMassaSelect;
window.isCampoEditavel = isCampoEditavel;
window.getElementosEditaveis = getElementosEditaveis;
window.formatarNumero = formatarNumero;
window.getNomeUsuarioLogado = getNomeUsuarioLogado;
window.getMatriculaUsuarioLogado = getMatriculaUsuarioLogado;
window.verificarCodigoDuplicado = verificarCodigoDuplicado;
window.marcarCampoDuplicado = marcarCampoDuplicado;
window.verificarECorrigirDuplicados = verificarECorrigirDuplicados;
window.validarDuplicadosAntesDeSalvar = validarDuplicadosAntesDeSalvar;
window.configurarValidacaoDuplicados = configurarValidacaoDuplicados;
window.validarDuplicadosNoPaste = validarDuplicadosNoPaste;
window.focarCampoObra = focarCampoObra;
window.configurarNavegacaoSelectPorNumero = configurarNavegacaoSelectPorNumero;
window.atualizarNavegacaoSelects = atualizarNavegacaoSelects;
window.toggleTipoMgm = toggleTipoMgm;
window.adicionarLinhaDocumentoMultiplo = adicionarLinhaDocumentoMultiplo;
window.removerLinhaDocumentoMultiplo = removerLinhaDocumentoMultiplo;
window.configurarNavegacaoDocumentosMultiplos = configurarNavegacaoDocumentosMultiplos;
window.configurarPasteDocumentosMultiplos = configurarPasteDocumentosMultiplos;
window.obterDocumentosMultiplos = obterDocumentosMultiplos;
window.handleArquivoExcel = handleArquivoExcel;
window.mostrarLoadingFormulario = mostrarLoadingFormulario;
window.esconderLoadingFormulario = esconderLoadingFormulario;
window.mostrarErroLoadingFormulario = mostrarErroLoadingFormulario;
window.atualizarBadgeEncarregado = atualizarBadgeEncarregado;

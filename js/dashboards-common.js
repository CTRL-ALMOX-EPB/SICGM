// ============================================
// DASHBOARDS - FUNÇÕES COMPARTILHADAS
// ============================================

if (typeof API_URL === 'undefined') {
    var API_URL = 'https://hidden-truth-f37f.alefe-gomes-72f.workers.dev/api';
}

console.log('🚀 dashboards-common.js carregado!');
console.log(`📡 API_URL: ${API_URL}`);

// ============================================
// HELPERS DE NAVEGAÇÃO EM ABAS
// ============================================

function navegarParaAba(url, titulo) {
    let urlAbs = url;
    try { urlAbs = new URL(url, window.location.href).href; } catch (_) {}

    if (typeof window.solicitarNovaAba === 'function') {
        window.solicitarNovaAba(urlAbs, titulo || urlAbs, urlAbs);
    } else {
        window.location.href = urlAbs;
    }
}

function voltarNaAbaAtual(url, titulo) {
    let urlAbs = url;
    try { urlAbs = new URL(url, window.location.href).href; } catch (_) {}

    if (typeof window.navegarNaAbaAtual === 'function') {
        window.navegarNaAbaAtual(urlAbs, titulo || urlAbs);
    } else {
        window.location.href = urlAbs;
    }
}

// ============================================
// UTILIDADES
// ============================================

function mostrarToast(mensagem, tipo = 'info') {
    const toastExistente = document.querySelector('.toast-dashboard');
    if (toastExistente) toastExistente.remove();
    
    const toast = document.createElement('div');
    toast.className = `toast-dashboard ${tipo}`;
    toast.textContent = mensagem;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.3s';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

function formatarData(dataString) {
    if (!dataString) return '-';
    
    const s = String(dataString).trim();
    
    const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return `${m[3]}.${m[2]}.${m[1]}`;
    
    const m2 = s.match(/^(\d{2})\.(\d{2})\.(\d{4})/);
    if (m2) return `${m2[1]}.${m2[2]}.${m2[3]}`;
    
    const m3 = s.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
    if (m3) return `${m3[1]}.${m3[2]}.${m3[3]}`;
    
    return s.substring(0, 10);
}

// ============================================
// 🔥 GET SESSÃO
// ============================================

function getSessao() {
    console.log('🔍 Verificando autenticação...');
    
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

    console.log(`✅ Sessão válida: ${user.nome} (${user.perfil})`);
    return {
        nome: user.nome,
        matricula: user.matricula,
        perfil: user.perfil,
        timestamp: Date.now()
    };
}


// ============================================
// BUSCA DE DADOS
// ============================================

async function buscarTodosRegistros(endpoint) {
    console.log(`📡 Buscando todos registros de: ${endpoint}`);
    try {
        let todos = [];
        let pagina = 1;
        let totalPaginas = 1;
        
        do {
            console.log(`📄 Buscando página ${pagina}...`);
            const url = `${API_URL}${endpoint}?page=${pagina}&limit=100`;
            console.log(`🌐 URL: ${url}`);
            
            const response = await fetch(url);
            console.log(`📊 Status da resposta: ${response.status}`);
            
            if (!response.ok) {
                const errorText = await response.text();
                console.error(`❌ Erro na resposta: ${errorText}`);
                throw new Error(`Erro ao buscar dados: ${response.status} - ${errorText}`);
            }
            
            const data = await response.json();
            console.log(`📦 Dados recebidos:`, data);
            
            const registros = data.data || [];
            console.log(`📋 ${registros.length} registros na página ${pagina}`);
            todos = todos.concat(registros);
            
            totalPaginas = data.pagination?.totalPages || 1;
            console.log(`📊 Total de páginas: ${totalPaginas}`);
            pagina++;
            
        } while (pagina <= totalPaginas);
        
        console.log(`✅ Total de registros carregados: ${todos.length}`);
        return todos;
    } catch (error) {
        console.error('❌ Erro ao buscar registros:', error);
        mostrarToast(`❌ Erro ao carregar dados: ${error.message}`, 'error');
        return [];
    }
}

async function buscarRegistroComItens(endpoint, numero) {
    console.log(`📡 Buscando registro #${numero} de: ${endpoint}`);
    try {
        const url = `${API_URL}${endpoint}/${numero}`;
        console.log(`🌐 URL: ${url}`);
        
        const response = await fetch(url);
        console.log(`📊 Status da resposta: ${response.status}`);
        
        if (!response.ok) {
            const errorText = await response.text();
            console.error(`❌ Erro na resposta: ${errorText}`);
            return null;
        }
        
        const data = await response.json();
        console.log(`✅ Registro #${numero} carregado com ${data.itens?.length || 0} itens`);
        return data;
    } catch (error) {
        console.error(`❌ Erro ao buscar registro #${numero}:`, error);
        return null;
    }
}

// ============================================
// AGRUPAMENTO DE ITENS
// ============================================

function agruparItensPorCodigo(controles) {
    console.log(`📦 Agrupando itens de ${controles.length} controles...`);
    const grupos = {};
    let totalItens = 0;
    
    controles.forEach(controle => {
        const itens = controle.itens || [];
        totalItens += itens.length;
        
        itens.forEach(item => {
            const codigo = item.codigo || 'SEM_CODIGO';
            const descricao = item.descricao || 'Sem descrição';
            const quantidade = parseFloat(item.quantidade) || 0;
            const unidade = item.unidade || 'UN';
            
            if (!grupos[codigo]) {
                grupos[codigo] = {
                    codigo: codigo,
                    descricao: descricao,
                    unidade: unidade,
                    total: 0,
                    obras: [],
                    saidas: [],
                    itens: [],
                    statusCount: { ANALISE: 0, APROVADO: 0, REPROVADO: 0, 'S/ SOLICITAÇÃO': 0 }
                };
            }
            
            if (!grupos[codigo].descricao || grupos[codigo].descricao === 'Sem descrição') {
                grupos[codigo].descricao = descricao;
            }
            
            grupos[codigo].total += quantidade;
            
            const obra = controle.obra || 'SEM OBRA';
            const isSaida = obra.toUpperCase().includes('SAÍDA') || obra.toUpperCase().includes('SAIDA');
            const status = item.status_aditivo || 'ANALISE';
            
            if (grupos[codigo].statusCount[status] !== undefined) {
                grupos[codigo].statusCount[status] += quantidade;
            }
            
            const itemData = {
                obra: obra,
                quantidade: quantidade,
                status: status,
                data: controle.data_programacao || '',
                numero: controle.numero,
                ...item
            };
            
            if (isSaida) {
                grupos[codigo].saidas.push(itemData);
            } else {
                grupos[codigo].obras.push(itemData);
            }
            
            grupos[codigo].itens.push(itemData);
        });
    });
    
    const resultado = Object.values(grupos).sort((a, b) => b.total - a.total);
    console.log(`✅ ${resultado.length} grupos de itens criados a partir de ${totalItens} itens`);
    return resultado;
}

// ============================================
// FILTROS
// ============================================

function filtrarPorPeriodo(dados, dataInicio, dataFim) {
    if (!dataInicio && !dataFim) return dados;
    
    const inicio = dataInicio ? new Date(dataInicio) : null;
    const fim = dataFim ? new Date(dataFim) : null;
    
    return dados.filter(item => {
        const dataItem = new Date(item.data_programacao);
        if (inicio && dataItem < inicio) return false;
        if (fim && dataItem > fim) return false;
        return true;
    });
}

// ============================================
// EXPORTAR
// ============================================

window.API_URL = API_URL;
window.mostrarToast = mostrarToast;
window.formatarData = formatarData;
window.getSessao = getSessao;
window.buscarTodosRegistros = buscarTodosRegistros;
window.buscarRegistroComItens = buscarRegistroComItens;
window.agruparItensPorCodigo = agruparItensPorCodigo;
window.filtrarPorPeriodo = filtrarPorPeriodo;
window.navegarParaAba = navegarParaAba;
window.voltarNaAbaAtual = voltarNaAbaAtual;

console.log('✅ dashboards-common.js inicializado!');

// ============================================
// FILTRO POR MÊS E FORMATAÇÃO (iguais nos 4 dashboards de controle)
// Usam dadosCompletos, mesSelecionado e aplicarFiltros() de cada tela
// ============================================

function criarMeses() {
    const container = document.getElementById('mesesContainer');
    if (!container) return;
    
    const mesesSet = new Set();
    dadosCompletos.forEach(item => {
        const mes = getMesAno(item.data_programacao);
        if (mes) mesesSet.add(mes);
    });
    
    const meses = Array.from(mesesSet).sort();
    
    if (meses.length === 0) {
        container.innerHTML = `<span style="font-size: 12px; color: #A0AEC0;">Nenhum mês disponível</span>`;
        return;
    }
    
    let html = `
        <button class="btn-mes active" data-mes="todos" onclick="filtrarPorMes('todos')" style="padding: 4px 12px; border: 2px solid #E2E8F0; border-radius: 6px; background: #ED8936; color: white; font-size: 11px; font-weight: 600; cursor: pointer; transition: all 0.2s; border-color: #ED8936;">
            📅 Todos
        </button>
    `;
    
    meses.forEach(mes => {
        const label = formatarMesAno(mes);
        html += `
            <button class="btn-mes" data-mes="${mes}" onclick="filtrarPorMes('${mes}')" style="padding: 4px 12px; border: 2px solid #E2E8F0; border-radius: 6px; background: #F7FAFC; color: #4A5568; font-size: 11px; font-weight: 600; cursor: pointer; transition: all 0.2s;">
                📅 ${label}
            </button>
        `;
    });
    
    container.innerHTML = html;
    container.style.display = 'flex';
    container.style.gap = '8px';
    container.style.flexWrap = 'wrap';
    container.style.padding = '10px 0';
    container.style.marginBottom = '15px';
}

function filtrarPorMes(mes) {
    mesSelecionado = mes === 'todos' ? null : mes;
    
    document.querySelectorAll('.btn-mes').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.mes === mes);
        if (btn.dataset.mes === mes) {
            btn.style.background = '#ED8936';
            btn.style.color = 'white';
            btn.style.borderColor = '#ED8936';
        } else {
            btn.style.background = '#F7FAFC';
            btn.style.color = '#4A5568';
            btn.style.borderColor = '#E2E8F0';
        }
    });
    
    aplicarFiltros();
}

function getMesAno(dataString) {
    if (!dataString) return null;
    try {
        const data = new Date(dataString);
        return `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}`;
    } catch {
        return null;
    }
}

function formatarObraParaExibicao(obra) {
    if (!obra) return '';
    let limpo = obra.trim().replace(/[^0-9]/g, '');
    if (limpo.length !== 10) return obra;
    return limpo.substring(0, 3) + '-' + 
           limpo.substring(3, 5) + '-' + 
           limpo.substring(5, 10);
}

function formatarMesAno(mesAno) {
    if (!mesAno) return '';
    const [ano, mes] = mesAno.split('-');
    const meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    return `${meses[parseInt(mes) - 1]} ${ano}`;
}

function formatarValor(valor) {
    if (!valor || valor === 0) return 'R$ 0,00';
    return 'R$ ' + valor.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

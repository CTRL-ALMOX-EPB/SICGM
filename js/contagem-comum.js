// ============================================
// Contagem — núcleo comum (config, estado, depósitos, carregamento, abas, filtro, envio e pop-up). Carregado por todas as páginas de contagem antes dos arquivos de cada contagem.
// (dividido de contagem-diaria.js; as funções são globais para os onclick do HTML)
// ============================================

// ============================================
// CONFIGURAÇÃO
// ============================================

const API_URL_CONTAGEM = 'https://noisy-snow-0359.alefe-gomes-72f.workers.dev';

const API_URL_BUSCA_TRAFO = 'https://busca-trafo-worker.alefe-gomes-72f.workers.dev';

// URL do Cloudflare R2
const R2_URL = 'https://pub-b5fbd1ddaff14047bf16aef93e8886dd.r2.dev';

// ============================================
// CATEGORIAS DE MATERIAIS
// ============================================
    
const CATEGORIAS = {
    'concretos': {
        nome: 'Concretos',
        icone: '🏗️',
        tipo: 'predefinido',
        tipo_material: 'concreto',
        codigos: [
            '90405', '91073', '90662', '90400', '91074',
            '22817', '37745', '90570', '629476', '91020',
            '91021', '91022', '91019', '91023', '91024',
            '90186', '90187', '90193', '90194', '91044',
            '90195', '91045', '90196', '90668', '90197',
            '90667', '91046', '90198', '90665', '90199',
            '90200', '90671', '90201', '91047', '90202',
            '90669', '90203', '90670', '645570', '90206',
            '90204', '90673', '90205', '645572', '626201',
            '690288', '670162', '690842', '645573'
        ]
    },
    'bobinas_externas': {
        nome: 'Bobinas Externas',
        icone: '🧵',
        tipo: 'manual',
        tipo_material: 'bobina_externa',
        codigos: [],
        validacao: 'cabo_cordoalha'
    },
    'bobinas_internas': {
        nome: 'Bobinas Internas',
        icone: '🧶',
        tipo: 'manual',
        tipo_material: 'bobina_interna',
        codigos: [],
        validacao: 'cabo_cordoalha'
    },
    'trafos': {
        nome: 'Trafos',
        icone: '⚡',
        tipo: 'manual',
        tipo_material: 'trafo',
        codigos: [],
        validacao: 'transf'
    },
    'lacos': {
        nome: 'Laços',
        icone: '🔄',
        tipo: 'predefinido',
        tipo_material: 'laco',
        codigos: [
            '212', '2953', '4566', '22282', '90330',
            '90687', '90688', '90689', '90694', '90695',
            '90696', '90698', '90699', '90737', '90741',
            '90742', '90745', '90746', '90756', '90757', '90761'
        ]
    },
    'alcas': {
        nome: 'Alças',
        icone: '🔄',
        tipo: 'predefinido',
        tipo_material: 'alca',
        codigos: [
            '90303', '90308', '90310', '90311', '90323',
            '90324', '90557', '90565', '90566', '90683',
            '90685', '90707', '90713', '90715', '90724',
            '90726', '90727'
        ]
    },
    'parafusos': {
        nome: 'Parafusos',
        icone: '🔄',
        tipo: 'predefinido',
        tipo_material: 'parafuso',
        codigos: [
            '90364', '90365', '90366', '90367', '90373',
            '90375', '90376', '90377', '90378', '90379',
            '90380', '90381', '90382', '90383', '90384',
            '90385', '90386'
        ]
    },
    'cabos': {
        nome: 'Cabos',
        icone: '🔄',
        tipo: 'predefinido',
        tipo_material: 'cabo',
        codigos: [
            '42', '90262', '90263', '90272', '90274',
            '90283', '90285', '90287', '90288', '90391',
            '90392', '90624', '90703', '90779', '90836',
            '91095', '91377', '91381', '92113', '604909'
        ]
    },
    'miscelaneas1': {
        nome: 'Miscelâneas 1',
        icone: '📦',
        tipo: 'predefinido',
        tipo_material: 'miscelanea1',
        codigos: [
            '1856', '10246', '10247', '10251', '32295',
            '90110', '90111', '90229', '90244', '90247',
            '90251', '90252', '90253', '90254', '90275',
            '90277', '90280', '90387', '90388', '90404',
            '90409', '90411', '90440', '90444', '90445',
            '90448', '90524', '90568', '90572', '90575',
            '90576', '90582', '90619'
        ]
    },
    'miscelaneas2': {
        nome: 'Miscelâneas 2',
        icone: '📦',
        tipo: 'predefinido',
        tipo_material: 'miscelanea2',
        codigos: [
            '10064', '30204', '35795', '62119', '90213',
            '90215', '90389', '90399', '90442', '90458',
            '90462', '90463', '90514', '90516', '90518',
            '90522', '90545', '90548', '90561', '90584',
            '90839', '90862', '90887', '90888', '91003',
            '92161', '92325'
        ]
    },
    'medidores': {
        nome: 'Medidores',
        icone: '📏',
        tipo: 'predefinido',
        tipo_material: 'medidor',
        codigos: [
            '3225', '42780', '42821', '42825', '42826', '42829', '42840'
        ]
    },
    'miscelaneas': {
        nome: 'Miscelâneas (Antigo)',
        icone: '📦',
        tipo: 'predefinido',
        tipo_material: 'miscelanea',
        codigos: [
            '90395', '90013', '90306', '90307', '90701',
            '90487', '90551', '90547', '90479', '90480',
            '90481', '90341', '90342', '90343', '90501',
            '91119', '90522', '90423', '90208', '90451',
            '90450', '90449',
            '90210', '90497', '90498', '90499', '90500',
            '90641', '90643', '90645', '90510', '90639',
            '90640', '90567', '90488', '90414', '90415'
        ],
        validacao: null
    },
    'especificos': {
        nome: 'Específicos',
        icone: '🎯',
        tipo: 'predefinido',
        tipo_material: 'especifico',
        codigos: [
            '690916', '690917', '690001', '690403', 
            '690312', '616033', '617640', '618660','602826'
        ],
        validacao: null
    }
};

// ============================================
// CONFIGURAÇÕES DE CORES E ÓLEOS
// ============================================

const CORES = ['AZUL', 'VERDE', 'CINZA'];

const OLEOS = ['VEGETAL', 'MINERAL'];

// ============================================
// VARIÁVEIS GLOBAIS
// ============================================

let materiaisBanco = [];

let materiaisPorCategoria = {};

let materiaisManuais = [];

let bobinasExternasManuais = [];

let bobinasInternasManuais = [];

let categoriaAtiva = null;

let codigosExistentesDB = new Set();

let cacheQuantidades = {};

let dadosCarregados = false;

let todosRegistrosDB = [];

let registrosCarregados = false;

let itemsRegistrados = new Set();

let enviandoDados = false;

let baixaPendente = null;

let depositoAtual = '1050';

let posicaoEstoque = {};

// ============================================
// FUNÇÃO PARA BUSCAR O PRÓXIMO TOMBAMENTO DE BOBINA
// ============================================

async function buscarProximoTombamentoBobina(tipo) {
    const tipoMaterial = tipo === 'interna' ? 'bobina_interna' : 'bobina_externa';
    try {
        console.log(`🔍 Buscando maior tombamento para ${tipoMaterial} no depósito ${depositoAtual}...`);

        const response = await fetch(`${API_URL_CONTAGEM}/api/buscar-tombamentos-bobina`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                deposito: depositoAtual,
                tipo_material: tipoMaterial
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error(`❌ Erro ao buscar tombamentos: ${response.status} - ${errorText}`);
            return null;
        }

        const resultado = await response.json();

        if (!resultado.success || !resultado.dados || resultado.dados.length === 0) {
            console.log(`📭 Nenhum tombamento encontrado para ${tipoMaterial}.`);
            return 1;
        }

        let maiorNumero = 0;
        resultado.dados.forEach(item => {
            if (item.tombamento) {
                const numero = parseInt(item.tombamento.replace(/\D/g, ''));
                if (!isNaN(numero) && numero > maiorNumero) {
                    maiorNumero = numero;
                }
            }
        });

        console.log(`✅ Maior tombamento encontrado para ${tipoMaterial}: ${maiorNumero}`);
        return maiorNumero + 1;

    } catch (error) {
        console.error(`❌ Erro ao buscar próximo tombamento para ${tipoMaterial}:`, error);
        return null;
    }
}

// ============================================
// FUNÇÕES DE DEPÓSITO
// ============================================

function ativarDeposito(deposito) {
    if (deposito === depositoAtual) return;
    
    depositoAtual = deposito;
    
    cacheQuantidades = {};
    
    document.querySelectorAll('.tab-deposito-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.deposito === deposito) {
            btn.classList.add('active');
        }
    });
    
    recarregarContagemPorDeposito(deposito);
}

function recarregarContagemPorDeposito(deposito) {
    const config = DEPOSITOS_CONFIG[deposito];
    if (!config) return;
    
    console.log(`🔄 Recarregando contagem para depósito: ${deposito} - ${config.nome}`);
    
    const temDiaria = config.contagens.diaria;
    const temSemanal = config.contagens.semanal;
    const temRotativa = config.contagens.rotativa;
    
    const tabDiaria = document.getElementById('tab-principal-diaria');
    const tabSemanal = document.getElementById('tab-principal-semanal');
    const tabRotativas = document.getElementById('tab-principal-rotativas');
    
    if (tabDiaria) tabDiaria.style.display = temDiaria ? 'block' : 'none';
    if (tabSemanal) tabSemanal.style.display = temSemanal ? 'block' : 'none';
    if (tabRotativas) tabRotativas.style.display = temRotativa ? 'block' : 'none';
    
    document.querySelectorAll('.tab-principal-btn').forEach(btn => {
        const tipo = btn.dataset.tipo;
        if (tipo === 'diaria' && temDiaria) {
            btn.style.display = 'flex';
        } else if (tipo === 'semanal' && temSemanal) {
            btn.style.display = 'flex';
        } else if (tipo === 'rotativas' && temRotativa) {
            btn.style.display = 'flex';
        } else {
            btn.style.display = 'none';
        }
    });
    
    criarAbasPorDeposito(deposito);
    
    if (window.CONTAGEM_TIPO) {
        ativarTipoContagem(window.CONTAGEM_TIPO); // página de uma contagem só (diaria, semanal ou rotativas)
    } else if (temDiaria) {
        ativarTipoContagem('diaria');
    } else if (temSemanal) {
        ativarTipoContagem('semanal');
    } else if (temRotativa) {
        ativarTipoContagem('rotativas');
    }
}

function criarAbasPorDeposito(deposito) {
    const config = DEPOSITOS_CONFIG[deposito];
    if (!config) return;
    
    const loading = document.getElementById('loading-materiais');
    
    let subdivisoes = {};
    
    if (deposito === '1050') {
        subdivisoes = {
            'diaria': {
                nome: 'Contagem Diária',
                icone: '📋',
                categorias: ['concretos', 'trafos', 'bobinas_externas', 'especificos', 'medidores']
            },
            'semanal': {
                nome: 'Contagem Semanal',
                icone: '📅',
                categorias: ['miscelaneas', 'bobinas_internas']
            },
            'rotativas': {
                nome: 'Contagens Rotativas',
                icone: '🔄',
                categorias: ['lacos', 'alcas', 'parafusos', 'cabos', 'miscelaneas1', 'miscelaneas2']
            }
        };
    } else if (deposito === '1855') {
        subdivisoes = {
            'diaria': {
                nome: 'Contagem Diária',
                icone: '📋',
                categorias: ['trafos_1855']
            },
            'semanal': {
                nome: 'Contagem Semanal',
                icone: '📅',
                categorias: ['semanal_1855']
            }
        };
    } else if (deposito === '1854') {
        subdivisoes = {
            'semanal': {
                nome: 'Contagem Semanal',
                icone: '📅',
                categorias: ['semanal_1854']
            }
        };
    } else if (deposito === '1853') {
        subdivisoes = {
            'semanal': {
                nome: 'Contagem Semanal',
                icone: '📅',
                categorias: ['semanal_1853']
            }
        };
    }
    
    // página de uma contagem só (CONTAGEM_TIPO) monta apenas a sua subdivisão
    for (const [subId, subConfig] of Object.entries(subdivisoes).filter(([id]) => !window.CONTAGEM_TIPO || id === window.CONTAGEM_TIPO)) {
        const tabsNav = document.getElementById(`tabs-nav-${subId}`);
        const tabsContent = document.getElementById(`tabs-content-${subId}`);
        
        if (!tabsNav || !tabsContent) continue;
        
        let htmlNav = '';
        let htmlContent = '';
        let primeiraCategoria = null;
        
        for (const chave of subConfig.categorias) {
            if (chave === 'trafos_1855') {
                const trafos1855 = carregarTrafosPorDepositoComManuais('1855');
                
                if (!primeiraCategoria) primeiraCategoria = chave;
                
                htmlNav += `
                        <button type="button" class="tab-btn active" data-categoria="${chave}" data-subdivisao="${subId}" onclick="ativarAbaSubdivisao('${subId}', '${chave}')">
                            <span class="tab-icone">⚡</span>
                            Trafos 1855
                            <span class="tab-contador">${trafos1855.length}</span>
                        </button>
                    `;
                
                htmlContent += `
                        <div class="tab-content active" id="tab-${subId}-${chave}">
                            ${renderizarTrafos(trafos1855, '1855')}
                        </div>
                    `;
            }
            else if (chave.startsWith('semanal_')) {
                const depositoId = chave.replace('semanal_', '');
                const itens = DEPOSITOS_CONFIG[depositoId]?.itens_semanal || [];
                const categoriaNome = `Semanal ${depositoId}`;
                
                if (!primeiraCategoria) primeiraCategoria = chave;
                
                htmlNav += `
                        <button type="button" class="tab-btn active" data-categoria="${chave}" data-subdivisao="${subId}" onclick="ativarAbaSubdivisao('${subId}', '${chave}')">
                            <span class="tab-icone">📅</span>
                            ${categoriaNome}
                            <span class="tab-contador">${itens.length}</span>
                        </button>
                    `;
                
                htmlContent += `
                        <div class="tab-content active" id="tab-${subId}-${chave}">
                            ${renderizarListaPersonalizada(itens, 'semanal_' + depositoId, depositoId)}
                        </div>
                    `;
            }
            else {
                const categoria = CATEGORIAS[chave];
                if (!categoria) continue;
                
                let materiais = [];
                if (chave === 'trafos') {
                    materiais = carregarTrafosPorDepositoComManuais('1050');
                } else if (chave === 'bobinas_externas') {
                    materiais = carregarBobinasExternasPorDepositoComManuais('1050');
                } else if (chave === 'bobinas_internas') {
                    materiais = carregarBobinasInternasPorDepositoComManuais('1050');
                } else {
                    materiais = materiaisPorCategoria[chave] || [];
                }
                
                if (!primeiraCategoria) primeiraCategoria = chave;
                
                let contador = materiais.length;
                
                htmlNav += `
                        <button type="button" class="tab-btn active" data-categoria="${chave}" data-subdivisao="${subId}" onclick="ativarAbaSubdivisao('${subId}', '${chave}')">
                            <span class="tab-icone">${categoria.icone}</span>
                            ${categoria.nome}
                            <span class="tab-contador">${contador}</span>
                        </button>
                    `;
                
                htmlContent += `
                        <div class="tab-content active" id="tab-${subId}-${chave}">
                            ${chave === 'trafos' ? renderizarTrafos(materiais, '1050') : 
                              chave === 'bobinas_externas' ? renderizarBobinasExternas(materiais) :
                              chave === 'bobinas_internas' ? renderizarBobinasInternas(materiais) :
                              chave === 'concretos' ? renderizarConcretos(materiais, chave) :
                              chave === 'miscelaneas' ? renderizarMiscelaneas(materiais) :
                              chave === 'especificos' ? renderizarEspecificos(materiais) :
                              chave === 'medidores' ? renderizarMedidores(materiais) :
                              renderizarCategoriaRotativa(materiais, chave)}
                        </div>
                    `;
            }
        }
        
        tabsNav.innerHTML = htmlNav;
        tabsContent.innerHTML = htmlContent;
        
        if (primeiraCategoria) {
            tabsNav.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
            tabsContent.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
            
            const primeiroBtn = tabsNav.querySelector('.tab-btn');
            const primeiroContent = tabsContent.querySelector('.tab-content');
            if (primeiroBtn) primeiroBtn.classList.add('active');
            if (primeiroContent) primeiroContent.classList.add('active');
        }
    }
    
    if (loading) loading.style.display = 'none';
    
    // 🔧 FILTRO: reaplica o filtro após redesenhar as abas
    setTimeout(aplicarFiltro, 300);
}

// ============================================
// RENDERIZAR LISTA PERSONALIZADA
// ============================================

function renderizarListaPersonalizada(itens, categoriaId, depositoId) {
    if (!itens || itens.length === 0) {
        return `<div style="text-align: center; padding: 30px; color: #A0AEC0;">
                <p style="font-size: 2em;">📭</p>
                <p>Nenhum item configurado para este depósito</p>
            </div>`;
    }
    
    const tipoMaterial = 'miscelanea';
    let html = '';
    
    itens.forEach((codigo, index) => {
        let material = buscarDadosCodigo(codigo);
        
        if (!material) {
            material = posicaoEstoque[codigo];
        }
        
        if (!material) {
            material = {
                codigo: codigo,
                descricao: 'Código não encontrado',
                und: 'UN'
            };
        }
        
        const descricao = material.descricao || 'Código não encontrado';
        const und = material.und || 'UN';
        const idUnico = `${categoriaId}-${index}`;
        
        html += `
                <div class="material-item miscelanea-item" 
                     data-codigo="${codigo}" 
                     data-categoria="${categoriaId}" 
                     data-tipo="${tipoMaterial}" 
                     data-index="${index}" 
                     data-tombamento=""
                     data-deposito="${depositoId}"
                     data-ja-registrado="false">
                    <div class="material-row">
                        <div class="material-field">
                            <label>Código</label>
                            <input type="text" value="${codigo}" readonly class="input-readonly">
                        </div>
                        <div class="material-field">
                            <label>Descrição</label>
                            <input type="text" value="${descricao}" class="input-descricao" readonly>
                        </div>
                        <div class="material-field">
                            <label>UND</label>
                            <input type="text" value="${und}" readonly class="input-readonly">
                        </div>
                        <div class="material-field">
                            <label for="qtd-${idUnico}">QTD *</label>
                            <input type="number" id="qtd-${idUnico}" step="0.01" min="0" placeholder="0.00" 
                                class="input-qtd" 
                                onchange="calcularDiferenca('${idUnico}', '${codigo}')"
                                onkeyup="if(this.value === '' || this.value === null) { document.getElementById('diferenca-${idUnico}').style.display = 'none'; }"
                                onblur="if(this.value === '' || this.value === null) { document.getElementById('diferenca-${idUnico}').style.display = 'none'; }">
                        </div>
                        <div class="material-field">
                            <label>Últ. Cont.</label>
                            <input type="text" id="qtd-anterior-${idUnico}" readonly 
                                class="input-readonly input-qtd-anterior" value="Carregando...">
                        </div>
                    </div>
                    <div id="diferenca-${idUnico}" class="diferenca-indicador" style="display: none;"></div>
                    <div class="justificativa-row">
                        <div class="material-field justificativa-field">
                            <label for="justificativa-${idUnico}">Justificativa (opcional)</label>
                            <input type="text" id="justificativa-${idUnico}" placeholder="Justificativa (opcional)..." 
                                class="input-justificativa">
                        </div>
                    </div>
                </div>
            `;
    });
    
    setTimeout(() => {
        itens.forEach((codigo, index) => {
            buscarQuantidadeAnterior(codigo, `${categoriaId}-${index}`, null, 'miscelanea');
        });
    }, 100);
    
    return html;
}

// ============================================
// FUNÇÃO PARA TRAVAR ITEM APÓS REGISTRO
// ============================================

function travarItemAposRegistro(itemElement, tipoMaterial) {
    if (!itemElement) return;
    
    const categoriasNaoTravadas = ['concreto', 'miscelanea', 'especifico', 'laco', 'alca', 'parafuso', 'cabo', 'miscelanea1', 'miscelanea2', 'medidor', 'bobina_interna'];
    
    if (categoriasNaoTravadas.includes(tipoMaterial)) {
        console.log(`ℹ️ ${tipoMaterial} não é travado após registro (permite múltiplas contagens)`);
        return;
    }
    
    const qtdInput = itemElement.querySelector('.input-qtd');
    if (qtdInput) {
        qtdInput.setAttribute('readonly', 'readonly');
        qtdInput.classList.add('input-locked');
        qtdInput.style.backgroundColor = '#edf2f7';
        qtdInput.style.cursor = 'not-allowed';
    }
    
    const justificativaInput = itemElement.querySelector('.input-justificativa');
    if (justificativaInput) {
        justificativaInput.style.backgroundColor = '#ffffff';
        justificativaInput.style.cursor = 'text';
        justificativaInput.placeholder = 'Digite o Nº da obra para dar baixa...';
    }
    
    const extraInputs = itemElement.querySelectorAll('.input-extra');
    extraInputs.forEach(input => {
        if (!input.classList.contains('input-locked')) {
            input.setAttribute('readonly', 'readonly');
            input.classList.add('input-locked');
            input.style.backgroundColor = '#edf2f7';
            input.style.cursor = 'not-allowed';
        }
    });
    
    const selects = itemElement.querySelectorAll('select');
    selects.forEach(select => {
        select.setAttribute('disabled', 'disabled');
        select.classList.add('input-locked');
        select.style.backgroundColor = '#edf2f7';
        select.style.cursor = 'not-allowed';
    });
    
    const btnBaixa = itemElement.querySelector('.btn-dar-baixa');
    if (btnBaixa) {
        btnBaixa.disabled = true;
        btnBaixa.style.opacity = '0.5';
        btnBaixa.style.cursor = 'not-allowed';
        btnBaixa.textContent = '✅ Baixa realizada';
    }
    
    itemElement.classList.add('item-registrado');
    itemElement.style.borderColor = '#48BB78';
    itemElement.style.borderWidth = '2px';
    itemElement.style.borderStyle = 'solid';
    
    const header = itemElement.querySelector('.material-header');
    if (header && !header.querySelector('.badge-registrado')) {
        const badge = document.createElement('span');
        badge.className = 'badge-registrado';
        badge.innerHTML = '✅ Registrado';
        badge.style.cssText = `
                background: #48BB78;
                color: white;
                padding: 2px 10px;
                border-radius: 12px;
                font-size: 11px;
                font-weight: 600;
                margin-left: 10px;
            `;
        header.appendChild(badge);
    }
    
    const btnRemover = itemElement.querySelector('.btn-remover-trafo-x');
    if (btnRemover) {
        btnRemover.style.display = 'none';
    }
    
    if (qtdInput) {
        itemElement.dataset.qtdAnterior = qtdInput.value || '0';
    }
    
    const id = itemElement.dataset.id || itemElement.dataset.codigo;
    if (id) {
        itemsRegistrados.add(id);
    }
}

// ============================================
// FUNÇÃO PARA ABRIR MODAL DE CONFIRMAÇÃO DE BAIXA
// ============================================

function abrirModalBaixa(tipo, index, tipoMaterial) {
    let seletor = '';
    if (tipoMaterial === 'trafo') {
        seletor = `.trafo-item[data-index="${index}"]`;
    } else if (tipoMaterial === 'bobina_externa') {
        seletor = `.bobina-externa-item[data-index="${index}"]`;
    } else if (tipoMaterial === 'bobina_interna') {
        seletor = `.bobina-interna-item[data-index="${index}"]`;
    } else {
        seletor = `.${tipoMaterial}-item[data-index="${index}"]`;
    }
    
    const item = document.querySelector(seletor);
    
    let idRegistro = null;
    if (item) {
        idRegistro = item.dataset.id || null;
        if (!idRegistro || idRegistro === 'null' || idRegistro === '') {
            idRegistro = item.getAttribute('data-id') || null;
        }
    }
    
    const depositoItem = item ? item.dataset.deposito : depositoAtual;
    
    if (!idRegistro || idRegistro === 'null' || idRegistro === '' || idRegistro === 'undefined') {
        mostrarToast('❌ Este item ainda não foi registrado no banco de dados.', 'erro');
        return;
    }
    
    let codigoInput, descricaoInput, tombamentoInput;
    const prefixo = tipoMaterial === 'bobina_externa' ? 'bobina-externa' : 
                    tipoMaterial === 'bobina_interna' ? 'bobina-interna' : 
                    tipo;
    
    if (tipoMaterial === 'trafo') {
        codigoInput = document.getElementById(`trafo-codigo-${index}`);
        descricaoInput = document.getElementById(`trafo-descricao-${index}`);
        tombamentoInput = document.getElementById(`trafo-tombamento-${index}`);
    } else {
        codigoInput = document.getElementById(`${prefixo}-codigo-${index}`);
        descricaoInput = document.getElementById(`${prefixo}-descricao-${index}`);
        tombamentoInput = document.getElementById(`${prefixo}-tombamento-${index}`);
    }
    
    const codigo = codigoInput ? codigoInput.value : '';
    const descricao = descricaoInput ? descricaoInput.value : '';
    const tombamento = tombamentoInput ? tombamentoInput.value : '';
    
    const modal = document.getElementById('modal-baixa');
    const modalIcon = document.getElementById('modal-icon');
    const modalTitle = document.getElementById('modal-title');
    const modalCodigo = document.getElementById('modal-codigo');
    const modalDescricao = document.getElementById('modal-descricao');
    const modalTombamento = document.getElementById('modal-tombamento');
    const modalTombamentoRow = document.getElementById('modal-tombamento-row');
    const modalInputNObra = document.getElementById('modal-n-obra');
    const modalInputObservacao = document.getElementById('modal-observacao');
    const modalConfirmar = document.getElementById('modal-confirmar');
    const modalCancelar = document.getElementById('modal-cancelar');
    const modalError = document.getElementById('modal-error');
    
    if (!modal) {
        mostrarToast('❌ Modal de baixa não encontrado no HTML.', 'erro');
        return;
    }
    
    if (tipoMaterial === 'trafo') {
        if (modalIcon) modalIcon.textContent = '⚡';
        if (modalTitle) modalTitle.textContent = 'Dar Baixa no Trafo';
    } else if (tipoMaterial === 'bobina_externa' || tipoMaterial === 'bobina_interna') {
        if (modalIcon) modalIcon.textContent = '🧵';
        if (modalTitle) modalTitle.textContent = 'Dar Baixa na Bobina';
    } else {
        if (modalIcon) modalIcon.textContent = '📦';
        if (modalTitle) modalTitle.textContent = 'Dar Baixa no Item';
    }
    
    if (modalCodigo) modalCodigo.textContent = codigo || '-';
    if (modalDescricao) modalDescricao.textContent = descricao || '-';
    
    if (tombamento) {
        if (modalTombamento) modalTombamento.textContent = tombamento;
        if (modalTombamentoRow) modalTombamentoRow.style.display = 'block';
    } else {
        if (modalTombamentoRow) modalTombamentoRow.style.display = 'none';
    }
    
    if (modalInputNObra) modalInputNObra.value = '';
    if (modalInputObservacao) modalInputObservacao.value = '';
    if (modalInputNObra) modalInputNObra.classList.remove('input-error');
    if (modalError) {
        modalError.classList.remove('show');
        modalError.style.display = 'none';
    }
    if (modalConfirmar) {
        modalConfirmar.disabled = false;
        modalConfirmar.textContent = '✅ Confirmar Baixa';
    }
    
    baixaPendente = {
        tipo: tipo,
        index: index,
        tipoMaterial: tipoMaterial,
        id: idRegistro,
        codigo: codigo,
        descricao: descricao,
        observacao: '',
        deposito: depositoItem
    };
    
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    
    setTimeout(() => {
        if (modalInputNObra) modalInputNObra.focus();
    }, 300);
    
    if (modalConfirmar) {
        modalConfirmar.onclick = function() {
            confirmarBaixa();
        };
    }
    
    if (modalCancelar) {
        modalCancelar.onclick = function() {
            fecharModalBaixa();
        };
    }
    
    if (modalInputNObra) {
        modalInputNObra.onkeydown = function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                if (modalInputObservacao) modalInputObservacao.focus();
            }
            if (e.key === 'Escape') {
                fecharModalBaixa();
            }
        };
    }
    
    if (modalInputObservacao) {
        modalInputObservacao.onkeydown = function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                confirmarBaixa();
            }
            if (e.key === 'Escape') {
                fecharModalBaixa();
            }
        };
    }
    
    modal.onclick = function(e) {
        if (e.target === modal) {
            fecharModalBaixa();
        }
    };
}

// ============================================
// FUNÇÃO PARA CONFIRMAR BAIXA
// ============================================

function confirmarBaixa() {
    const modalInputNObra = document.getElementById('modal-n-obra');
    const modalInputObservacao = document.getElementById('modal-observacao');
    const modalError = document.getElementById('modal-error');
    const modalConfirmar = document.getElementById('modal-confirmar');
    
    if (!modalInputNObra) {
        mostrarToast('❌ Campo Nº da Obra não encontrado.', 'erro');
        return;
    }
    
    const nObra = modalInputNObra.value.trim();
    const observacao = modalInputObservacao ? modalInputObservacao.value.trim() : '';
    
    if (!nObra) {
        modalInputNObra.classList.add('input-error');
        if (modalError) {
            modalError.textContent = '⚠️ O Nº da Obra é obrigatório para dar baixa.';
            modalError.classList.add('show');
            modalError.style.display = 'block';
        }
        modalInputNObra.focus();
        return;
    }
    
    if (nObra.length < 2) {
        modalInputNObra.classList.add('input-error');
        if (modalError) {
            modalError.textContent = '⚠️ Digite um Nº de obra válido (mínimo 2 caracteres).';
            modalError.classList.add('show');
            modalError.style.display = 'block';
        }
        modalInputNObra.focus();
        return;
    }
    
    if (modalConfirmar) {
        modalConfirmar.disabled = true;
        modalConfirmar.textContent = '⏳ Processando...';
    }
    
    if (!baixaPendente) {
        mostrarToast('❌ Erro: dados pendentes não encontrados.', 'erro');
        fecharModalBaixa();
        return;
    }
    
    baixaPendente.observacao = observacao;
    executarBaixa(baixaPendente.id, nObra, baixaPendente.tipoMaterial, baixaPendente.tipo, baixaPendente.index);
}

// ============================================
// FUNÇÃO PARA FECHAR MODAL DE BAIXA
// ============================================

function fecharModalBaixa() {
    const modal = document.getElementById('modal-baixa');
    if (modal) modal.classList.remove('active');
    document.body.style.overflow = '';
    
    const modalInputNObra = document.getElementById('modal-n-obra');
    const modalInputObservacao = document.getElementById('modal-observacao');
    const modalError = document.getElementById('modal-error');
    const modalConfirmar = document.getElementById('modal-confirmar');
    
    if (modalInputNObra) {
        modalInputNObra.value = '';
        modalInputNObra.classList.remove('input-error');
    }
    if (modalInputObservacao) modalInputObservacao.value = '';
    if (modalError) {
        modalError.classList.remove('show');
        modalError.style.display = 'none';
    }
    if (modalConfirmar) {
        modalConfirmar.disabled = false;
        modalConfirmar.textContent = '✅ Confirmar Baixa';
    }
    
    baixaPendente = null;
}

// ============================================
// FUNÇÃO PARA INSERIR MOVIMENTAÇÃO NO BUSCA-TRAFO
// ============================================

async function inserirMovimentacaoBuscaTrafo(dados) {
    try {
        console.log('📤 Inserindo movimentação no busca-trafo:', dados);

        const response = await fetch(`${API_URL_BUSCA_TRAFO}/api/inserir-movimentacao`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dados)
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Erro ${response.status}: ${errorText}`);
        }

        const resultado = await response.json();
        return { success: true, data: resultado };
    } catch (error) {
        console.error('❌ Erro ao inserir movimentação:', error);
        return { success: false, error: error.message };
    }
}

// ============================================
// FUNÇÃO PARA VERIFICAR STATUS DO TRAFO NO BUSCA-TRAFO
// ============================================

async function verificarStatusTrafoBusca(codigo, numeroSerie) {
    try {
        const response = await fetch(`${API_URL_BUSCA_TRAFO}/api/ultimo-status`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                codMat: codigo,
                numeroSerie: numeroSerie
            })
        });

        if (!response.ok) {
            throw new Error(`Erro ${response.status}`);
        }

        const resultado = await response.json();
        return resultado;
    } catch (error) {
        console.error('❌ Erro ao verificar status:', error);
        return { success: false, error: error.message };
    }
}

// ============================================
// FUNÇÃO PARA SALVAR TRAFO COM VERIFICAÇÃO DE RETORNO
// ============================================

async function salvarTrafoComVerificacao(material) {
    const resultados = {
        contagem: null,
        buscaTrafo: null,
        tipoMovimentacao: 'cadastro'
    };

    try {
        const response = await fetch(`${API_URL_CONTAGEM}/api/salvar`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(material)
        });

        if (response.ok) {
            resultados.contagem = await response.json();
            console.log('✅ Salvo na contagem:', resultados.contagem);
        } else {
            const errorText = await response.text();
            throw new Error(`Erro ${response.status}: ${errorText}`);
        }
    } catch (error) {
        console.error('❌ Erro ao salvar na contagem:', error);
        resultados.contagem = { success: false, error: error.message };
        return resultados;
    }

    if (material.tipo_material === 'trafo' && material.numero_serie) {
        try {
            const statusResult = await verificarStatusTrafoBusca(
                material.codigo,
                material.numero_serie
            );

            let tipoMovimentacao = 'cadastro';
            let statusFinal = 'Estoque';
            let obraSS = '';
            let observacaoExtra = '';

            if (statusResult.success && statusResult.encontrado) {
                const statusAtual = statusResult.status;
                console.log(`📊 Status atual do trafo ${material.codigo}: ${statusAtual}`);

                if (statusAtual === 'Obra') {
                    tipoMovimentacao = 'retorno';
                    statusFinal = 'Estoque';
                    obraSS = '';
                    observacaoExtra = `Retornou da obra ${statusResult.obra_ss || 'N/A'}`;
                    console.log(`🔄 Trafo ${material.codigo} está RETORNANDO ao estoque`);

                } else if (statusAtual === 'Estoque') {
                    tipoMovimentacao = 'cadastro';
                    statusFinal = 'Estoque';
                    observacaoExtra = 'Novo registro em estoque';
                    console.log(`📦 Trafo ${material.codigo} já está em estoque, novo cadastro`);

                } else {
                    tipoMovimentacao = 'cadastro';
                    statusFinal = 'Estoque';
                    console.log(`❓ Status desconhecido (${statusAtual}), tratando como cadastro`);
                }
            } else {
                tipoMovimentacao = 'cadastro';
                statusFinal = 'Estoque';
                console.log(`🆕 Trafo ${material.codigo} não encontrado, novo CADASTRO`);
            }

            const dadosMovimentacao = {
                codMat: material.codigo,
                descricao: material.descricao || '',
                und: material.und || 'UN',
                fabricante: material.fabricante || '',
                numeroSerie: material.numero_serie,
                tombamento: material.tombamento || '',
                status: statusFinal,
                dtRecebimento: material.data || new Date().toISOString().split('T')[0],
                dtMovimentacao: new Date().toISOString().split('T')[0],
                obraSS: obraSS,
                observacao: material.obs || `QTD: ${material.qtd}` + (observacaoExtra ? ` | ${observacaoExtra}` : ''),
                usuario: material.nome || '',
                tipoMovimentacao: tipoMovimentacao
            };

            console.log(`📤 Inserindo movimentação no busca-trafo como: ${tipoMovimentacao}`);

            const resultado = await inserirMovimentacaoBuscaTrafo(dadosMovimentacao);
            resultados.buscaTrafo = resultado;
            resultados.tipoMovimentacao = tipoMovimentacao;

            if (resultado.success) {
                console.log(`✅ Movimentação ${tipoMovimentacao} inserida no busca-trafo`);
            } else {
                console.error(`❌ Falha ao inserir movimentação:`, resultado.error);
            }

        } catch (error) {
            console.error('❌ Erro ao processar busca-trafo:', error);
            resultados.buscaTrafo = { success: false, error: error.message };
        }
    }

    return resultados;
}

// ============================================
// FUNÇÃO PARA EXECUTAR BAIXA
// ============================================

async function executarBaixa(id, nObra, tipoMaterial, tipo, index) {
    try {
        console.log(`🔴 Executando baixa: ID ${id}, Obra: ${nObra}, Tipo: ${tipoMaterial}`);

        let seletor = '';
        if (tipoMaterial === 'trafo') {
            seletor = `.trafo-item[data-index="${index}"]`;
        } else if (tipoMaterial === 'bobina_externa') {
            seletor = `.bobina-externa-item[data-index="${index}"]`;
        } else if (tipoMaterial === 'bobina_interna') {
            seletor = `.bobina-interna-item[data-index="${index}"]`;
        } else {
            seletor = `.${tipoMaterial}-item[data-index="${index}"]`;
        }
        
        const item = document.querySelector(seletor);
        const codigo = item ? item.dataset.codigo : '';
        const deposito = item ? item.dataset.deposito : depositoAtual;
        
        const prefixo = tipoMaterial === 'bobina_externa' ? 'bobina-externa' : 
                        tipoMaterial === 'bobina_interna' ? 'bobina-interna' : 
                        tipo;
        
        let numeroSerie = '';
        let descricao = '';
        let tombamento = '';
        let und = 'UN';
        
        if (tipoMaterial === 'trafo') {
            numeroSerie = document.getElementById(`${tipo}-serie-${index}`)?.value || '';
            descricao = document.getElementById(`${tipo}-descricao-${index}`)?.value || '';
            tombamento = document.getElementById(`${tipo}-tombamento-${index}`)?.value || '';
            und = document.getElementById(`${tipo}-und-${index}`)?.value || 'UN';
        } else {
            numeroSerie = '';
            descricao = document.getElementById(`${prefixo}-descricao-${index}`)?.value || '';
            tombamento = document.getElementById(`${prefixo}-tombamento-${index}`)?.value || '';
            und = document.getElementById(`${prefixo}-und-${index}`)?.value || 'UN';
        }
        
        const nomeEl = document.getElementById('nome');
        const nome = nomeEl ? nomeEl.value : (window.dadosSessao?.nome || '');

        const obsFinal = `Baixa para obra: ${nObra}` +
            (baixaPendente && baixaPendente.observacao ? ` - ${baixaPendente.observacao}` : '');

        const resultados = {
            contagem: null,
            buscaTrafo: null
        };

        try {
            const response = await fetch(`${API_URL_CONTAGEM}/api/desativar`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: parseInt(id),
                    obs: obsFinal,
                    tipo_material: tipoMaterial,
                    deposito: deposito
                })
            });

            if (response.ok) {
                resultados.contagem = await response.json();
                console.log('✅ Baixa na contagem:', resultados.contagem);
            } else {
                const errorText = await response.text();
                throw new Error(`Erro ${response.status}: ${errorText}`);
            }
        } catch (error) {
            console.error('❌ Erro ao dar baixa na contagem:', error);
            resultados.contagem = { success: false, error: error.message };
            mostrarToast(`❌ Erro ao dar baixa na contagem: ${error.message}`, 'erro');
            return;
        }

        if (tipoMaterial === 'trafo' && codigo && numeroSerie) {
            try {
                const statusResult = await verificarStatusTrafoBusca(codigo, numeroSerie);

                let tipoMovimentacao = 'baixa';
                let statusFinal = 'Obra';
                let observacaoExtra = '';

                if (statusResult.success && statusResult.encontrado) {
                    const statusAtual = statusResult.status;

                    if (statusAtual === 'Obra') {
                        tipoMovimentacao = 'transferencia';
                        observacaoExtra = `Transferência para obra ${nObra}`;
                        console.log(`📤 Trafo ${codigo} já está em obra, transferindo para outra obra`);
                    } else if (statusAtual === 'Estoque') {
                        tipoMovimentacao = 'baixa';
                        observacaoExtra = '';
                        console.log(`🔴 Trafo ${codigo} saindo do estoque para obra`);
                    } else {
                        tipoMovimentacao = 'baixa';
                        observacaoExtra = `Status anterior: ${statusAtual}`;
                        console.log(`❓ Status desconhecido (${statusAtual}), registrando como baixa`);
                    }
                } else {
                    tipoMovimentacao = 'baixa';
                    console.log(`🆕 Trafo ${codigo} não encontrado, criando com BAIXA`);
                }

                const dadosMovimentacao = {
                    codMat: codigo,
                    descricao: descricao || '',
                    und: und || 'UN',
                    fabricante: '',
                    numeroSerie: numeroSerie,
                    tombamento: tombamento || '',
                    status: statusFinal,
                    dtRecebimento: new Date().toISOString().split('T')[0],
                    dtMovimentacao: new Date().toISOString().split('T')[0],
                    obraSS: nObra,
                    observacao: (baixaPendente?.observacao || '') + (observacaoExtra ? ` | ${observacaoExtra}` : ''),
                    usuario: nome,
                    tipoMovimentacao: tipoMovimentacao,
                    deposito: deposito
                };

                resultados.buscaTrafo = await inserirMovimentacaoBuscaTrafo(dadosMovimentacao);
                console.log(`✅ Movimentação ${tipoMovimentacao} inserida no busca-trafo:`, resultados.buscaTrafo);

            } catch (error) {
                console.error('❌ Erro ao inserir baixa no busca-trafo:', error);
                resultados.buscaTrafo = { success: false, error: error.message };
                mostrarToast(`⚠️ Baixa na contagem OK, mas erro no busca-trafo: ${error.message}`, 'aviso');
            }
        }

        if (item) {
            item.dataset.jaRegistrado = 'true';
            item.classList.add('item-registrado', 'item-baixado');
            item.style.borderColor = '#E53E3E';
            item.style.borderWidth = '2px';
            item.style.borderStyle = 'solid';
            item.style.background = '#FFF5F5';

            const header = item.querySelector('.material-header');
            if (header) {
                const oldBadge = header.querySelector('.badge-registrado');
                if (oldBadge) oldBadge.remove();

                const badge = document.createElement('span');
                badge.className = 'badge-registrado baixado';
                badge.innerHTML = '🔴 Baixado';
                badge.style.cssText = `
                        background: #E53E3E;
                        color: white;
                        padding: 2px 10px;
                        border-radius: 12px;
                        font-size: 11px;
                        font-weight: 600;
                        margin-left: 10px;
                    `;
                header.appendChild(badge);
            }

            const qtdInput = item.querySelector('.input-qtd');
            if (qtdInput) {
                qtdInput.value = '0';
                qtdInput.setAttribute('readonly', 'readonly');
                qtdInput.classList.add('input-locked');
                qtdInput.style.backgroundColor = '#edf2f7';
                qtdInput.style.cursor = 'not-allowed';
            }

            const btnBaixa = item.querySelector('.btn-dar-baixa');
            if (btnBaixa) {
                btnBaixa.disabled = true;
                btnBaixa.classList.add('baixado');
                btnBaixa.textContent = '🔴 Baixado';
            }

            const justificativaInput = item.querySelector('.input-justificativa');
            if (justificativaInput) {
                const obsTexto = baixaPendente && baixaPendente.observacao ? ` - ${baixaPendente.observacao}` : '';
                justificativaInput.value = `Baixa para obra: ${nObra}${obsTexto}`;
                justificativaInput.setAttribute('readonly', 'readonly');
                justificativaInput.style.backgroundColor = '#edf2f7';
                justificativaInput.style.cursor = 'not-allowed';
            }

            const btnRemover = item.querySelector('.btn-remover-trafo-x');
            if (btnRemover) {
                btnRemover.style.display = 'none';
            }
        }

        fecharModalBaixa();

        let mensagem = '✅ Baixa realizada com sucesso!';
        if (tipoMaterial === 'bobina_externa' || tipoMaterial === 'bobina_interna') {
            mensagem += ' Bobina baixada com sucesso.';
        }
        mostrarToast(mensagem, 'sucesso');

        cacheQuantidades = {};
        await carregarTodosRegistros();
        await carregarItensManuais();

    } catch (error) {
        console.error('❌ Erro ao executar baixa:', error);
        mostrarToast(`❌ Erro de conexão ao dar baixa: ${error.message}`, 'erro');
        const modalConfirmar = document.getElementById('modal-confirmar');
        if (modalConfirmar) {
            modalConfirmar.disabled = false;
            modalConfirmar.textContent = '✅ Confirmar Baixa';
        }
    }
}

// ============================================
// FUNÇÃO PARA CARREGAR DADOS DO USUÁRIO (com guards)
// ============================================

function carregarDadosUsuarioSessao() {
    try {
        if (typeof authService === 'undefined' || !authService) {
            console.warn('⚠️ authService não disponível, sem dados da sessão.');
            return false;
        }

        if (!authService.isLoggedIn()) {
            console.warn('⚠️ Usuário não logado, sem dados da sessão.');
            return false;
        }

        const user = authService.getUserData();
        if (!user) {
            console.warn('⚠️ Dados do usuário não encontrados, sem dados da sessão.');
            return false;
        }

        // guards: só preenche se o campo existir
        const elNome = document.getElementById('nome');
        const elMatricula = document.getElementById('matricula');
        if (elNome) elNome.value = user.nome || '';
        if (elMatricula) elMatricula.value = user.matricula || '';
        
        console.log('✅ Dados do usuário carregados do authService:', user.nome);
        return true;

    } catch (error) {
        console.error('❌ Erro ao carregar dados da sessão:', error);
        return false;
    }
}

// ============================================
// FUNÇÃO DE VALIDAÇÃO POR CATEGORIA
// ============================================

function validarCodigoPorCategoria(codigo, categoria) {
    const categoriasRotativas = ['lacos', 'alcas', 'parafusos', 'cabos', 'miscelaneas1', 'miscelaneas2'];
    
    if (categoria === 'miscelaneas' || categoria === 'especificos' || categoria === 'medidores' || categoriasRotativas.includes(categoria)) {
        return { valido: true };
    }
    
    const dados = buscarDadosCodigo(codigo);
    
    if (!dados) {
        return {
            valido: false,
            motivo: 'Código não encontrado na base de dados'
        };
    }
    
    const descricao = dados.descricao.toUpperCase();
    const categoriaConfig = CATEGORIAS[categoria];
    
    if (!categoriaConfig || !categoriaConfig.validacao) {
        return { valido: true };
    }
    
    if (categoria === 'bobinas_externas' || categoria === 'bobinas_internas') {
        const palavrasValidas = ['CABO', 'CORDOALHA'];
        const valido = palavrasValidas.some(palavra => descricao.startsWith(palavra));
        
        if (!valido) {
            return {
                valido: false,
                motivo: 'A descrição deve começar com "CABO" ou "CORDOALHA" para esta categoria'
            };
        }
    } else if (categoria === 'trafos') {
        const palavraChave = categoriaConfig.validacao.toUpperCase();
        if (!descricao.includes(palavraChave)) {
            return {
                valido: false,
                motivo: `A descrição deve conter "${palavraChave}" para esta categoria`
            };
        }
    }
    
    return { valido: true };
}

// ============================================
// CARREGAR MATERIAIS DO ARQUIVO
// ============================================

async function carregarMateriais() {
    try {
        const response = await fetch('../data/materiais.txt');
        const texto = await response.text();
        
        const linhas = texto.trim().split('\n');
        materiaisBanco = [];
        
        for (let i = 0; i < linhas.length; i++) {
            const linha = linhas[i].trim();
            if (linha) {
                const partes = linha.split('\t');
                if (partes.length >= 3) {
                    const codigo = partes[0].trim();
                    const descricao = partes[1].trim();
                    const und = partes[2].trim();
                    
                    const jaExiste = materiaisBanco.some(m => m.codigo === codigo);
                    if (!jaExiste) {
                        materiaisBanco.push({ codigo, descricao, und });
                    }
                }
            }
        }
        
        console.log('📦 ' + materiaisBanco.length + ' materiais únicos carregados');
        organizarPorCategoria();
        await carregarTodosRegistros();
        await carregarItensManuais();
        criarAbas();
        dadosCarregados = true;
        
    } catch (error) {
        console.error('Erro ao carregar materiais:', error);
        const el = document.getElementById('loading-materiais');
        if (el) el.innerHTML = '❌ Erro ao carregar materiais. Verifique o arquivo materiais.txt';
    }
}

// ============================================
// CARREGAR TODOS OS REGISTROS DO BANCO
// ============================================

async function carregarTodosRegistros() {
    try {
        console.log('🔄 Carregando registros do banco...');
        const response = await fetch(`${API_URL_CONTAGEM}/api/dados`);
        const resultados = await response.json();
        
        todosRegistrosDB = resultados.filter(r => r.ativo === 1 || r.ativo === true);
        
        console.log('📊 Total de registros no banco:', resultados.length);
        console.log('📊 Registros ativos:', todosRegistrosDB.length);
        
        registrosCarregados = true;
        return todosRegistrosDB;
        
    } catch (error) {
        console.error('❌ Erro ao carregar registros:', error);
        todosRegistrosDB = [];
        registrosCarregados = false;
        return [];
    }
}

// ============================================
// CARREGAR ITENS MANUAIS DO BANCO
// ============================================

async function carregarItensManuais() {
    try {
        if (!registrosCarregados || todosRegistrosDB.length === 0) {
            console.log('🔄 Recarregando registros...');
            await carregarTodosRegistros();
        }
        
        const resultados = todosRegistrosDB;
        
        codigosExistentesDB = new Set();
        const trafosList = [];
        const bobinasExternasList = [];
        const bobinasInternasList = [];
        
        resultados.forEach(item => {
            const isAtivo = item.ativo === 1 || item.ativo === true;
            const tipoMaterial = item.tipo_material || '';
            const deposito = item.deposito || '1050';
            
            if ((tipoMaterial === 'trafo' || (item.numero_serie || item.oleo || item.cor)) && isAtivo) {
                codigosExistentesDB.add(item.codigo);
                
                trafosList.push({
                    codigo: item.codigo,
                    descricao: item.descricao || '',
                    und: item.und || '',
                    numero_serie: item.numero_serie || '',
                    tombamento: item.tombamento || '',
                    oleo: item.oleo || '',
                    cor: item.cor || '',
                    ativo: true,
                    tipo_material: 'trafo',
                    id: item.id,
                    _qtd: item.qtd || '',
                    _n_obra: item.obs || '',
                    _data: item.data || '',
                    _created_at: item.created_at || '',
                    _jaRegistrado: true,
                    deposito: deposito
                });
            }
            else if ((tipoMaterial === 'bobina_externa' || tipoMaterial === 'bobina') && isAtivo) {
                codigosExistentesDB.add(item.codigo);
                
                bobinasExternasList.push({
                    codigo: item.codigo,
                    descricao: item.descricao || '',
                    und: item.und || '',
                    tombamento: item.tombamento || '',
                    ativo: true,
                    tipo_material: 'bobina_externa',
                    id: item.id,
                    numero_serie: null,
                    oleo: null,
                    cor: null,
                    _qtd: item.qtd || '',
                    _n_obra: item.obs || '',
                    _data: item.data || '',
                    _created_at: item.created_at || '',
                    _jaRegistrado: true,
                    deposito: deposito
                });
            }
            else if (tipoMaterial === 'bobina_interna' && isAtivo) {
                codigosExistentesDB.add(item.codigo);
                
                bobinasInternasList.push({
                    codigo: item.codigo,
                    descricao: item.descricao || '',
                    und: item.und || '',
                    tombamento: item.tombamento || '',
                    ativo: true,
                    tipo_material: 'bobina_interna',
                    id: item.id,
                    numero_serie: null,
                    oleo: null,
                    cor: null,
                    _qtd: item.qtd || '',
                    _n_obra: item.obs || '',
                    _data: item.data || '',
                    _created_at: item.created_at || '',
                    _jaRegistrado: true,
                    deposito: deposito
                });
            }
        });
        
        materiaisManuais = trafosList;
        bobinasExternasManuais = bobinasExternasList;
        bobinasInternasManuais = bobinasInternasList;
        
        materiaisPorCategoria['trafos'] = materiaisManuais;
        materiaisPorCategoria['bobinas_externas'] = bobinasExternasManuais;
        materiaisPorCategoria['bobinas_internas'] = bobinasInternasManuais;
        
        console.log('⚡ ' + materiaisManuais.length + ' trafos ativos carregados');
        console.log('🧵 ' + bobinasExternasManuais.length + ' bobinas externas ativas carregadas');
        console.log('🧶 ' + bobinasInternasManuais.length + ' bobinas internas ativas carregadas');
        console.log('📊 Códigos existentes no banco: ' + codigosExistentesDB.size);
        
        // cada página só carrega o código da sua contagem
        if (typeof atualizarContadorTrafos === 'function') atualizarContadorTrafos();
        if (typeof atualizarContadorBobinasExternas === 'function') atualizarContadorBobinasExternas();
        if (typeof atualizarContadorBobinasInternas === 'function') atualizarContadorBobinasInternas();
        
    } catch (error) {
        console.error('❌ Erro ao carregar itens manuais:', error);
        materiaisManuais = [];
        bobinasExternasManuais = [];
        bobinasInternasManuais = [];
        materiaisPorCategoria['trafos'] = [];
        materiaisPorCategoria['bobinas_externas'] = [];
        materiaisPorCategoria['bobinas_internas'] = [];
    }
}

// ============================================
// ORGANIZAR MATERIAIS POR CATEGORIA
// ============================================
    
function organizarPorCategoria() {
    for (const [chave, categoria] of Object.entries(CATEGORIAS)) {
        if (categoria.tipo === 'predefinido' && categoria.codigos && categoria.codigos.length > 0) {
            const materiais = materiaisBanco.filter(material => 
                categoria.codigos.includes(material.codigo)
            );
            materiais.sort((a, b) => a.codigo.localeCompare(b.codigo));
            materiaisPorCategoria[chave] = materiais;
            console.log(`📦 ${categoria.nome}: ${materiais.length} itens encontrados`);
        }
    }
}

// ============================================
// CRIAR SISTEMA DE ABAS
// ============================================

function criarAbas() {
    if (depositoAtual !== '1050') {
        criarAbasPorDeposito(depositoAtual);
        return;
    }
    
    const loading = document.getElementById('loading-materiais');
    
    const subdivisoes = {
        'diaria': {
            nome: 'Contagem Diária',
            icone: '📋',
            categorias: ['concretos', 'trafos', 'bobinas_externas', 'especificos', 'medidores']
        },
        'semanal': {
            nome: 'Contagem Semanal',
            icone: '📅',
            categorias: ['miscelaneas', 'bobinas_internas']
        },
        'rotativas': {
            nome: 'Contagens Rotativas',
            icone: '🔄',
            categorias: ['lacos', 'alcas', 'parafusos', 'cabos', 'miscelaneas1', 'miscelaneas2']
        }
    };
    
    // página de uma contagem só (CONTAGEM_TIPO) monta apenas a sua subdivisão
    for (const [subId, subConfig] of Object.entries(subdivisoes).filter(([id]) => !window.CONTAGEM_TIPO || id === window.CONTAGEM_TIPO)) {
        const tabsNav = document.getElementById(`tabs-nav-${subId}`);
        const tabsContent = document.getElementById(`tabs-content-${subId}`);
        
        if (!tabsNav || !tabsContent) continue;
        
        let htmlNav = '';
        let htmlContent = '';
        let primeiraCategoria = null;
        
        for (const chave of subConfig.categorias) {
            const categoria = CATEGORIAS[chave];
            if (!categoria) continue;
            
            let materiais = [];
            if (chave === 'trafos') {
                materiais = carregarTrafosPorDepositoComManuais('1050');
            } else if (chave === 'bobinas_externas') {
                materiais = carregarBobinasExternasPorDepositoComManuais('1050');
            } else if (chave === 'bobinas_internas') {
                materiais = carregarBobinasInternasPorDepositoComManuais('1050');
            } else {
                materiais = materiaisPorCategoria[chave] || [];
            }
            
            if (!primeiraCategoria) {
                primeiraCategoria = chave;
            }
            
            let contador = materiais.length;
            
            htmlNav += `
                    <button type="button" class="tab-btn" data-categoria="${chave}" data-subdivisao="${subId}" onclick="ativarAbaSubdivisao('${subId}', '${chave}')">
                        <span class="tab-icone">${categoria.icone}</span>
                        ${categoria.nome}
                        <span class="tab-contador">${contador}</span>
                    </button>
                `;
            
            htmlContent += `
                    <div class="tab-content" id="tab-${subId}-${chave}">
                        ${chave === 'trafos' ? renderizarTrafos(materiais, '1050') : 
                          chave === 'bobinas_externas' ? renderizarBobinasExternas(materiais) :
                          chave === 'bobinas_internas' ? renderizarBobinasInternas(materiais) :
                          chave === 'concretos' ? renderizarConcretos(materiais, chave) :
                          chave === 'miscelaneas' ? renderizarMiscelaneas(materiais) :
                          chave === 'especificos' ? renderizarEspecificos(materiais) :
                          chave === 'medidores' ? renderizarMedidores(materiais) :
                          renderizarCategoriaRotativa(materiais, chave)}
                    </div>
                `;
        }
        
        tabsNav.innerHTML = htmlNav;
        tabsContent.innerHTML = htmlContent;
        
        if (primeiraCategoria) {
            ativarAbaSubdivisao(subId, primeiraCategoria);
        }
    }
    
    if (loading) loading.style.display = 'none';
    ativarTipoContagem(window.CONTAGEM_TIPO || 'diaria');
}

// ============================================
// ATIVAR TIPO DE CONTAGEM
// ============================================

function ativarTipoContagem(tipo) {
    document.querySelectorAll('.tab-principal-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.tipo === tipo) {
            btn.classList.add('active');
        }
    });
    
    document.querySelectorAll('.tab-principal-content').forEach(content => {
        content.classList.remove('active');
    });
    
    const contentAtivo = document.getElementById(`tab-principal-${tipo}`);
    if (contentAtivo) {
        contentAtivo.classList.add('active');
        contentAtivo.style.display = 'block';
    }
    
    document.querySelectorAll('.tab-principal-content').forEach(content => {
        if (content.id !== `tab-principal-${tipo}`) {
            content.style.display = 'none';
        }
    });
    
    const tituloMap = {
        'diaria': '📋 Contagem Diária',
        'semanal': '📅 Contagem Semanal',
        'rotativas': '🔄 Contagens Rotativas'
    };
    
    const titleElement = document.querySelector('.title');
    if (titleElement) {
        const config = DEPOSITOS_CONFIG[depositoAtual];
        const depositoNome = config ? config.nome : '';
        titleElement.textContent = `SICGM - ${tituloMap[tipo] || 'Contagem'} - ${depositoNome}`;
    }
    
    setTimeout(() => {
        if (typeof aplicarFiltro === 'function') {
            aplicarFiltro();
        }
    }, 100);
}

// ============================================
// ATIVAR ABA DENTRO DE UMA SUBDIVISÃO
// ============================================

function ativarAbaSubdivisao(subdivisao, categoria) {
    const btnSelector = `.tab-btn[data-subdivisao="${subdivisao}"]`;
    document.querySelectorAll(btnSelector).forEach(btn => btn.classList.remove('active'));
    
    const contentSelector = `#tabs-content-${subdivisao} .tab-content`;
    document.querySelectorAll(contentSelector).forEach(content => content.classList.remove('active'));
    
    const btnAtivo = document.querySelector(`.tab-btn[data-categoria="${categoria}"][data-subdivisao="${subdivisao}"]`);
    const contentAtivo = document.getElementById(`tab-${subdivisao}-${categoria}`);
    
    if (btnAtivo) btnAtivo.classList.add('active');
    if (contentAtivo) contentAtivo.classList.add('active');
    
    categoriaAtiva = categoria;
    
    setTimeout(() => {
        if (typeof aplicarFiltro === 'function') {
            aplicarFiltro();
        }
    }, 100);
}

// ============================================
// RENDERIZAR CATEGORIAS PREDEFINIDAS
// ============================================

function renderizarPredefinidos(materiais, chave) {
    if (materiais.length === 0) {
        return `<div style="text-align: center; padding: 30px; color: #A0AEC0;">
                <p style="font-size: 2em;">📭</p>
                <p>Nenhum material configurado nesta categoria</p>
            </div>`;
    }
    
    const categoriaConfig = CATEGORIAS[chave];
    const tipoMaterial = categoriaConfig?.tipo_material || chave;
    
    let html = '';
    
    materiais.forEach((material, index) => {
        const idUnico = `${chave}-${index}`;
        
        html += `
                <div class="material-item ${chave}-item" 
                     data-codigo="${material.codigo}" 
                     data-categoria="${chave}" 
                     data-tipo="${tipoMaterial}" 
                     data-index="${index}" 
                     data-tombamento=""
                     data-ja-registrado="false">
                    <div class="material-row">
                        <div class="material-field">
                            <label>Código</label>
                            <input type="text" value="${material.codigo}" readonly class="input-readonly">
                        </div>
                        <div class="material-field">
                            <label>Descrição</label>
                            <input type="text" value="${material.descricao}" class="input-descricao" readonly>
                        </div>
                        <div class="material-field">
                            <label>UND</label>
                            <input type="text" value="${material.und}" readonly class="input-readonly">
                        </div>
                        <div class="material-field">
                            <label for="qtd-${idUnico}">QTD *</label>
                            <input type="number" id="qtd-${idUnico}" step="0.01" min="0" placeholder="0.00" 
                                class="input-qtd" 
                                onchange="calcularDiferencaRotativa('${idUnico}', '${material.codigo}')"
                                onkeyup="if(this.value === '' || this.value === null) { document.getElementById('diferenca-${idUnico}').style.display = 'none'; }"
                                onblur="if(this.value === '' || this.value === null) { document.getElementById('diferenca-${idUnico}').style.display = 'none'; }">
                        </div>
                        <div class="material-field">
                            <label>Últ. Cont.</label>
                            <input type="text" id="qtd-anterior-${idUnico}" readonly 
                                class="input-readonly input-qtd-anterior" value="Carregando...">
                        </div>
                    </div>
                    <div id="diferenca-${idUnico}" class="diferenca-indicador" style="display: none;"></div>
                    <div class="justificativa-row">
                        <div class="material-field justificativa-field">
                            <label for="justificativa-${idUnico}">Justificativa (opcional)</label>
                            <input type="text" id="justificativa-${idUnico}" placeholder="Justificativa (opcional)..." 
                                class="input-justificativa">
                        </div>
                    </div>
                </div>
            `;
    });
    
    setTimeout(() => {
        materiais.forEach((material, index) => {
            buscarQuantidadeAnterior(material.codigo, `${chave}-${index}`, null, tipoMaterial);
        });
    }, 100);
    
    return html;
}

function atualizarTotalConcreto(idUnico) {
    const listDiv = document.getElementById(`concreto-entradas-list-${idUnico}`);
    const totalSpan = document.getElementById(`concreto-total-valor-${idUnico}`);
    if (!listDiv || !totalSpan) return;
    
    let total = 0;
    const entradas = listDiv.querySelectorAll('.concreto-entrada-item');
    
    entradas.forEach(entrada => {
        const qtdInput = entrada.querySelector('.concreto-entrada-qtd');
        if (qtdInput && qtdInput.value) {
            total += parseFloat(qtdInput.value) || 0;
        }
    });
    
    totalSpan.textContent = total.toFixed(2);
    
    const qtdInput = document.getElementById(`qtd-${idUnico}`);
    if (!qtdInput || qtdInput.value === '' || qtdInput.value === null || qtdInput.value === undefined) {
        const diferencaDiv = document.getElementById(`diferenca-${idUnico}`);
        if (diferencaDiv) {
            diferencaDiv.style.display = 'none';
        }
        return;
    }
    
    const qtdAtual = parseFloat(qtdInput.value) || 0;
    const qtdAnterior = parseFloat(document.getElementById(`qtd-anterior-${idUnico}`)?.value) || 0;
    const diferenca = qtdAtual - qtdAnterior;
    
    const diferencaDiv = document.getElementById(`diferenca-${idUnico}`);
    if (!diferencaDiv) return;
    
    const materialItem = document.querySelector(`.concreto-item[data-index="${idUnico.split('-')[1]}"]`);
    const temContagemAnterior = materialItem?.dataset?.temContagemAnterior === 'true';
    
    if (!temContagemAnterior && qtdAnterior === 0 && qtdAtual === 0) {
        diferencaDiv.style.display = 'none';
        return;
    }
    
    if (!temContagemAnterior && qtdAnterior === 0 && qtdAtual > 0) {
        diferencaDiv.style.display = 'flex';
        diferencaDiv.className = 'diferenca-indicador diferenca-ok';
        diferencaDiv.innerHTML = `✅ Primeira contagem - Total das entradas: ${total.toFixed(2)}`;
        return;
    }
    
    if (temContagemAnterior && total === 0 && diferenca === 0) {
        diferencaDiv.style.display = 'flex';
        diferencaDiv.className = 'diferenca-indicador diferenca-igual';
        diferencaDiv.innerHTML = '✓ Sem alteração';
        return;
    }
    
    if (Math.abs(total - diferenca) > 0.001) {
        diferencaDiv.style.display = 'flex';
        diferencaDiv.className = 'diferenca-indicador diferenca-erro';
        diferencaDiv.innerHTML = `⚠️ Total das entradas (${total.toFixed(2)}) não bate com a diferença (${diferenca.toFixed(2)}) - O envio será realizado mesmo assim.`;
    } else {
        diferencaDiv.style.display = 'flex';
        diferencaDiv.className = 'diferenca-indicador diferenca-ok';
        diferencaDiv.innerHTML = `✅ Total das entradas: ${total.toFixed(2)} (diferença: ${diferenca.toFixed(2)})`;
    }
}

// ============================================
// FUNÇÃO itemFoiModificado
// ============================================

function itemFoiModificado(inputQtd, item) {
    if (!inputQtd) return false;
    
    const valor = inputQtd.value;
    
    if (valor === '' || valor === null || valor === undefined || valor.trim() === '') {
        return false;
    }
    
    const qtdAtual = parseFloat(valor);
    if (isNaN(qtdAtual)) return false;
    
    if (qtdAtual === 0) {
        const idRegistro = item.dataset.id || null;
        const existeNoBanco = idRegistro && idRegistro !== 'null' && idRegistro !== '' && idRegistro !== null;
        
        if (!existeNoBanco) {
            console.log(`✅ Item ${item.dataset.codigo} - Nova contagem com QTD=0, será enviado`);
            return true;
        }
        
        const qtdAnteriorInput = item.querySelector('.input-qtd-anterior');
        const qtdAnterior = parseFloat(qtdAnteriorInput?.value) || 0;
        
        if (qtdAnterior === 0) {
            console.log(`⏭️ Item ${item.dataset.codigo} - QTD=0 igual à anterior, pulando`);
            return false;
        }
        
        console.log(`✅ Item ${item.dataset.codigo} - QTD mudou de ${qtdAnterior} para 0, será enviado`);
        return true;
    }
    
    const idRegistro = item.dataset.id || null;
    const existeNoBanco = idRegistro && idRegistro !== 'null' && idRegistro !== '' && idRegistro !== null;
    
    if (!existeNoBanco) {
        console.log(`✅ Item ${item.dataset.codigo} não existe no banco - QTD=${qtdAtual} > 0, será enviado`);
        return true;
    }
    
    if (item.dataset.jaRegistrado === 'true') {
        console.log(`⏭️ Item ${item.dataset.codigo} já registrado, pulando`);
        return false;
    }
    
    const qtdAnteriorInput = item.querySelector('.input-qtd-anterior');
    const qtdAnterior = parseFloat(qtdAnteriorInput?.value) || 0;
    
    if (qtdAtual === 0 && qtdAnterior === 0) {
        return false;
    }
    
    const mudou = qtdAtual !== qtdAnterior;
    if (mudou) {
        console.log(`✅ Item ${item.dataset.codigo} - QTD mudou de ${qtdAnterior} para ${qtdAtual}`);
    }
    return mudou;
}

// ============================================
// FUNÇÃO quantidadeMenorQueAnterior
// ============================================

function quantidadeMenorQueAnterior(qtdAtual, qtdAnterior) {
    if (qtdAtual === 0 && qtdAnterior > 0) {
        return true;
    }
    return qtdAtual < qtdAnterior;
}

// ============================================
// FUNÇÃO calcularDiferenca
// ============================================

function calcularDiferenca(idUnico, codigo) {
    const inputQtd = document.getElementById(`qtd-${idUnico}`);
    const inputAnterior = document.getElementById(`qtd-anterior-${idUnico}`);
    const diferencaDiv = document.getElementById(`diferenca-${idUnico}`);
    
    if (!inputQtd || !inputAnterior || !diferencaDiv) return;
    
    if (inputQtd.value === '' || inputQtd.value === null || inputQtd.value === undefined) {
        diferencaDiv.style.display = 'none';
        return;
    }
    
    const qtdAtual = parseFloat(inputQtd.value);
    const qtdAnterior = parseFloat(inputAnterior.value);
    
    if (isNaN(qtdAtual) || isNaN(qtdAnterior)) {
        diferencaDiv.style.display = 'none';
        return;
    }
    
    const diferenca = qtdAtual - qtdAnterior;
    
    const materialItem = inputQtd.closest('.material-item');
    if (materialItem) {
        materialItem.dataset.temContagemAnterior = qtdAnterior > 0 ? 'true' : 'false';
    }
    
    if (qtdAnterior === 0 && qtdAtual > 0) {
        diferencaDiv.style.display = 'flex';
        diferencaDiv.className = 'diferenca-indicador diferenca-ok';
        diferencaDiv.innerHTML = `📝 Primeira contagem - QTD: ${qtdAtual.toFixed(2)}`;
    } else if (diferenca === 0) {
        diferencaDiv.style.display = 'flex';
        diferencaDiv.className = 'diferenca-indicador diferenca-igual';
        diferencaDiv.innerHTML = '✓ Sem alteração';
    } else if (diferenca > 0) {
        diferencaDiv.style.display = 'flex';
        diferencaDiv.className = 'diferenca-indicador diferenca-positiva';
        diferencaDiv.innerHTML = `▲ +${diferenca.toFixed(2)} a mais`;
    } else if (diferenca < 0) {
        diferencaDiv.style.display = 'flex';
        diferencaDiv.className = 'diferenca-indicador diferenca-negativa';
        diferencaDiv.innerHTML = `▼ ${diferenca.toFixed(2)} a menos`;
    } else {
        diferencaDiv.style.display = 'none';
    }
}

function recarregarAbaAtual() {
    const subdivisaoAtiva = document.querySelector('.tab-principal-content.active');
    if (!subdivisaoAtiva) return;
    
    const subId = subdivisaoAtiva.id.replace('tab-principal-', '');
    const abaAtiva = document.querySelector(`#tabs-content-${subId} .tab-content.active`);
    if (!abaAtiva) return;
    
    const categoria = abaAtiva.id.replace(`tab-${subId}-`, '');
    
    let materiais = [];
    
    if (categoria === 'trafos') {
        materiais = carregarTrafosPorDepositoComManuais('1050');
    } else if (categoria === 'trafos_1855') {
        materiais = carregarTrafosPorDepositoComManuais('1855');
    } else if (categoria === 'bobinas_externas') {
        materiais = carregarBobinasExternasPorDepositoComManuais('1050');
    } else if (categoria === 'bobinas_internas') {
        materiais = carregarBobinasInternasPorDepositoComManuais('1050');
    } else if (categoria === 'concretos' || categoria === 'miscelaneas' || 
               categoria === 'especificos' || categoria === 'medidores') {
        materiais = materiaisPorCategoria[categoria] || [];
    } else if (categoria.startsWith('semanal_')) {
        return;
    } else {
        materiais = materiaisPorCategoria[categoria] || [];
    }
    
    let htmlContent = '';
    if (categoria === 'trafos' || categoria === 'trafos_1855') {
        const deposito = categoria === 'trafos_1855' ? '1855' : '1050';
        htmlContent = renderizarTrafos(materiais, deposito);
    } else if (categoria === 'bobinas_externas') {
        htmlContent = renderizarBobinasExternas(materiais);
    } else if (categoria === 'bobinas_internas') {
        htmlContent = renderizarBobinasInternas(materiais);
    } else if (categoria === 'concretos') {
        htmlContent = renderizarConcretos(materiais, categoria);
    } else if (categoria === 'miscelaneas') {
        htmlContent = renderizarMiscelaneas(materiais);
    } else if (categoria === 'especificos') {
        htmlContent = renderizarEspecificos(materiais);
    } else if (categoria === 'medidores') {
        htmlContent = renderizarMedidores(materiais);
    } else if (categoria.startsWith('semanal_')) {
        return;
    } else {
        htmlContent = renderizarCategoriaRotativa(materiais, categoria);
    }
    
    if (htmlContent) {
        abaAtiva.innerHTML = htmlContent;
    }
    
    setTimeout(() => {
        const items = abaAtiva.querySelectorAll('.material-item');
        items.forEach((item) => {
            const codigo = item.dataset.codigo;
            const tombamento = item.dataset.tombamento || '';
            const tipo = item.dataset.tipo || 'trafo';
            const index = item.dataset.index;
            if (codigo) {
                let idUnico = '';
                if (tipo === 'bobina_externa') {
                    idUnico = `bobina-externa-${index}`;
                } else if (tipo === 'bobina_interna') {
                    idUnico = `bobina-interna-${index}`;
                } else {
                    idUnico = `${categoria}-${index}`;
                }
                buscarQuantidadeAnterior(codigo, idUnico, tombamento, tipo);
            }
        });
        
        if (categoria === 'trafos' || categoria === 'trafos_1855') {
            atualizarContadorTrafos();
        } else if (categoria === 'bobinas_externas') {
            atualizarContadorBobinasExternas();
        } else if (categoria === 'bobinas_internas') {
            atualizarContadorBobinasInternas();
        }
        
        // 🔧 FILTRO: reaplica o filtro após redesenhar a aba
        aplicarFiltro();
    }, 300);
}

// ============================================
// BUSCAR DADOS CÓDIGO
// ============================================

function buscarDadosCodigo(codigo) {
    if (!codigo) return null;
    
    if (materiaisBanco && materiaisBanco.length > 0) {
        const material = materiaisBanco.find(m => m.codigo === codigo.trim());
        if (material) return material;
    }
    
    if (posicaoEstoque && posicaoEstoque[codigo.trim()]) {
        const est = posicaoEstoque[codigo.trim()];
        return {
            codigo: est.codigo,
            descricao: est.descricao || codigo,
            und: est.unidade || 'UN'
        };
    }
    
    return null;
}

// ============================================
// BUSCAR QUANTIDADE ANTERIOR
// ============================================
// 🔧 CORREÇÃO PRINCIPAL: usa getDataBrasil() sob demanda em vez de dataFormatada
//    (elimina o ReferenceError: dataFormatada is not defined)

async function buscarQuantidadeAnterior(codigo, idUnico, tombamento, tipoMaterial) {
    const inputAnterior = document.getElementById(`qtd-anterior-${idUnico}`);
    if (!inputAnterior || !codigo) return;
    
    let cacheKey = codigo;
    if (tipoMaterial && tipoMaterial !== 'concreto' && tipoMaterial !== 'miscelanea' && tipoMaterial !== 'especifico' && 
        tipoMaterial !== 'laco' && tipoMaterial !== 'alca' && tipoMaterial !== 'parafuso' && 
        tipoMaterial !== 'cabo' && tipoMaterial !== 'miscelanea1' && tipoMaterial !== 'miscelanea2' && 
        tipoMaterial !== 'medidor' && tombamento && tombamento !== '') {
        cacheKey = `${codigo}_${tombamento}`;
    }
    
    cacheKey = `${cacheKey}_${depositoAtual}`;
    
    if (cacheQuantidades[cacheKey]) {
        const dados = cacheQuantidades[cacheKey];
        inputAnterior.value = dados.qtd || '0';
        inputAnterior.title = dados.data ? `Última contagem: ${formatarData(dados.data)}` : 'Nenhuma contagem anterior';
        inputAnterior.classList.add(dados.qtd ? 'tem-dado-anterior' : 'sem-dado-anterior');
        
        const materialItem = inputAnterior.closest('.material-item');
        if (materialItem) {
            materialItem.dataset.temContagemAnterior = dados.qtd ? 'true' : 'false';
        }
        return;
    }
    
    try {
        const dataAtual = getDataBrasil();

        const body = { 
            codigo: codigo, 
            data_atual: dataAtual,
            tipo_material: tipoMaterial || 'concreto',
            deposito: depositoAtual
        };
        
        if (tipoMaterial && tipoMaterial !== 'concreto' && tipoMaterial !== 'miscelanea' && tipoMaterial !== 'especifico' &&
            tipoMaterial !== 'laco' && tipoMaterial !== 'alca' && tipoMaterial !== 'parafuso' && 
            tipoMaterial !== 'cabo' && tipoMaterial !== 'miscelanea1' && tipoMaterial !== 'miscelanea2' && 
            tipoMaterial !== 'medidor' && tombamento && tombamento !== '') {
            body.tombamento = tombamento;
        }
        
        const response = await fetch(`${API_URL_CONTAGEM}/api/contagem-anterior`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
        
        const resultado = await response.json();
        
        const materialItem = inputAnterior.closest('.material-item');
        
        if (resultado.encontrado) {
            const qtdAnterior = resultado.qtd_anterior !== undefined && resultado.qtd_anterior !== null 
                ? resultado.qtd_anterior 
                : '0';
            cacheQuantidades[cacheKey] = {
                qtd: qtdAnterior,
                data: resultado.data_anterior
            };
            inputAnterior.value = qtdAnterior;
            inputAnterior.title = `Última contagem: ${formatarData(resultado.data_anterior)}`;
            inputAnterior.classList.add('tem-dado-anterior');
            
            if (materialItem) {
                materialItem.dataset.temContagemAnterior = 'true';
            }
            console.log(`📊 Contagem anterior para ${cacheKey}: ${qtdAnterior}`);
        } else {
            cacheQuantidades[cacheKey] = {
                qtd: '0',
                data: null
            };
            inputAnterior.value = '0';
            inputAnterior.title = 'Nenhuma contagem anterior encontrada';
            inputAnterior.classList.add('sem-dado-anterior');
            
            if (materialItem) {
                materialItem.dataset.temContagemAnterior = 'false';
            }
        }
        
    } catch (error) {
        console.error('❌ Erro ao buscar quantidade anterior:', error);
        inputAnterior.value = '0';
        inputAnterior.title = 'Erro ao carregar';
        inputAnterior.classList.add('sem-dado-anterior');
        
        const materialItem = inputAnterior.closest('.material-item');
        if (materialItem) {
            materialItem.dataset.temContagemAnterior = 'false';
        }
    }
}

function mostrarMensagem(texto, tipo) {
    const mensagemDiv = document.getElementById('mensagem');
    if (!mensagemDiv) return;
    mensagemDiv.textContent = texto;
    mensagemDiv.className = 'mensagem ' + tipo;
    mensagemDiv.style.display = 'block';
    mensagemDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
    
    if (tipo === 'sucesso') {
        setTimeout(() => { mensagemDiv.style.display = 'none'; }, 5000);
    }
}

// ============================================
// FUNÇÕES DE FILTRO (EM TEMPO REAL, com guards)
// ============================================

// Remove acentos e deixa minúsculo: "Cabo Concreto" == "cábo concrèto"
function normalizarTextoFiltro(s) {
    return (s || '').toString()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();
}

function aplicarFiltro() {
    const elTexto = document.getElementById('filtro-texto');
    const elTipo = document.getElementById('filtro-tipo');
    const elContagem = document.getElementById('filtro-contagem');
    
    const texto = elTexto ? normalizarTextoFiltro(elTexto.value) : '';
    const tipo = elTipo ? elTipo.value : 'todos';
    
    const subdivisaoAtiva = document.querySelector('.tab-principal-content.active');
    if (!subdivisaoAtiva) {
        if (elContagem) elContagem.textContent = 'Mostrando 0 itens';
        return;
    }
    
    const items = subdivisaoAtiva.querySelectorAll('.material-item');
    let visiveis = 0;
    
    if (!texto) {
        items.forEach(item => {
            item.classList.remove('filtro-oculto');
            item.style.display = '';
            visiveis++;
        });
        if (elContagem) elContagem.textContent = `Mostrando ${visiveis} itens`;
        return;
    }
    
    items.forEach(item => {
        let textoBusca = '';
        
        // Código: pega do data-codigo OU do input de código (itens novos digitados na hora)
        const inputCodigo = item.querySelector('input[id*="codigo"]') || item.querySelector('.input-readonly');
        const codigo = normalizarTextoFiltro(item.dataset.codigo || (inputCodigo ? inputCodigo.value : ''));
        
        const descricaoInput = item.querySelector('.input-descricao');
        const descricao = normalizarTextoFiltro(descricaoInput ? descricaoInput.value : '');
        
        const inputTomb = item.querySelector('input[id*="tombamento"]');
        const tombamento = normalizarTextoFiltro(item.dataset.tombamento || (inputTomb ? inputTomb.value : ''));
        
        switch(tipo) {
            case 'codigo':
                textoBusca = codigo;
                break;
            case 'descricao':
                textoBusca = descricao;
                break;
            case 'tombamento':
                textoBusca = tombamento;
                break;
            case 'todos':
            default:
                textoBusca = `${codigo} ${descricao} ${tombamento}`;
                break;
        }
        
        if (textoBusca.includes(texto)) {
            item.classList.remove('filtro-oculto');
            item.style.display = '';
            visiveis++;
        } else {
            item.classList.add('filtro-oculto');
            // Garante o efeito mesmo se o CSS de .filtro-oculto não existir
            item.style.display = 'none';
        }
    });
    
    if (elContagem) elContagem.textContent = `Mostrando ${visiveis} itens`;
}

function limparFiltro() {
    const elTexto = document.getElementById('filtro-texto');
    const elTipo = document.getElementById('filtro-tipo');
    if (elTexto) elTexto.value = '';
    if (elTipo) elTipo.value = 'todos';
    aplicarFiltro();
    if (elTexto) elTexto.focus();
}

// Liga o filtro ao digitar (sem botão de pesquisar)
function ligarFiltroTempoReal() {
    // Delegação no document: funciona mesmo se os campos forem recriados
    document.addEventListener('input', (e) => {
        if (e.target && e.target.id === 'filtro-texto') aplicarFiltro();
    });
    
    document.addEventListener('change', (e) => {
        if (e.target && e.target.id === 'filtro-tipo') aplicarFiltro();
    });
    
    // Enter na barra de busca NÃO pode enviar o formulário
    document.addEventListener('keydown', (e) => {
        if (e.target && e.target.id === 'filtro-texto' && e.key === 'Enter') {
            e.preventDefault();
        }
    });
}

// ============================================
// FUNÇÕES DE NAVEGAÇÃO
// ============================================



function controlarBotoesNavegacao() {
    const btnTopo = document.getElementById('btnTopo');
    const btnFim = document.getElementById('btnFim');
    
    if (!btnTopo || !btnFim) return;
    
    const scrollY = window.scrollY;
    const alturaTotal = document.body.scrollHeight;
    const alturaVisivel = window.innerHeight;
    
    if (scrollY > 200) {
        btnTopo.classList.add('visivel');
    } else {
        btnTopo.classList.remove('visivel');
    }
    
    if (scrollY + alturaVisivel < alturaTotal - 100) {
        btnFim.classList.add('visivel');
    } else {
        btnFim.classList.remove('visivel');
    }
}

// ============================================
// FUNÇÃO VERIFICAR DUPLICATA
// ============================================

function verificarDuplicata(codigo, tombamento, tipoMaterial) {
    if (!codigo) return false;
    
    const categoriasRotativas = ['laco', 'alca', 'parafuso', 'cabo', 'miscelanea1', 'miscelanea2'];
    const categoriasMultiplas = ['concreto', 'miscelanea', 'especifico', 'medidor', 'bobina_interna'];
    const categoriasSemDuplicata = [...categoriasRotativas, ...categoriasMultiplas];
    
    if (tipoMaterial === 'bobina_externa' || tipoMaterial === 'bobina') {
        if (!tombamento) {
            console.log(`⚠️ Bobina externa sem tombamento - não verifica duplicata`);
            return false;
        }
        
        const existe = todosRegistrosDB.some(r => 
            r.codigo === codigo && 
            r.tombamento === tombamento && 
            r.ativo === 1 &&
            (r.tipo_material === 'bobina_externa' || r.tipo_material === 'bobina') &&
            r.deposito === depositoAtual
        );
        console.log(`🔍 Verificando duplicata bobina externa ${codigo} (${tombamento}): ${existe ? 'EXISTE' : 'NÃO EXISTE'}`);
        return existe;
    }
    
    if (categoriasSemDuplicata.includes(tipoMaterial)) {
        console.log(`✅ ${tipoMaterial} ${codigo} - duplicata PERMITIDA (contagens múltiplas)`);
        return false;
    }
    
    if (!tombamento) {
        console.log(`⚠️ ${tipoMaterial} sem tombamento - não verifica duplicata`);
        return false;
    }
    
    const existe = todosRegistrosDB.some(r => 
        r.codigo === codigo && 
        r.tombamento === tombamento && 
        r.ativo === 1 &&
        r.tipo_material === tipoMaterial &&
        r.deposito === depositoAtual
    );
    console.log(`🔍 Verificando duplicata ${tipoMaterial} ${codigo} (${tombamento}) no depósito ${depositoAtual}: ${existe ? 'EXISTE' : 'NÃO EXISTE'}`);
    return existe;
}

// ============================================
// FUNÇÃO PARA CARREGAR POSIÇÃO DE ESTOQUE
// ============================================

async function carregarPosicaoEstoqueGlobal() {
    try {
        console.log(`🔄 Carregando posição de estoque para depósito ${depositoAtual}...`);
        
        const response = await fetch(`${R2_URL}/posicacao-de-estoque/posicao-de-estoque-${depositoAtual}.txt`);
        
        if (!response.ok) {
            console.warn(`⚠️ Arquivo posicao-de-estoque-${depositoAtual}.txt não encontrado no R2`);
            mostrarToast(`⚠️ Posição de estoque do depósito ${depositoAtual} não encontrada`, 'aviso');
            return;
        }
        
        const texto = await response.text();
        const linhas = texto.trim().split('\n');
        
        posicaoEstoque = {};
        
        for (let i = 1; i < linhas.length; i++) {
            const linha = linhas[i].trim();
            if (!linha) continue;
            
            const partes = linha.split('\t');
            
            if (partes.length >= 6) {
                const codigo = partes[0].trim();
                const descricao = partes[2]?.trim() || '';
                const unidade = partes[3]?.trim() || 'UN';
                
                if (codigo && descricao) {
                    posicaoEstoque[codigo] = {
                        codigo: codigo,
                        descricao: descricao,
                        unidade: unidade,
                        vlrult_cot: parseFloat(partes[4]?.trim().replace(',', '.') || '0') || 0,
                        saldo_oper: parseFloat(partes[5]?.trim().replace(',', '.') || '0') || 0
                    };
                }
            }
        }
        
        console.log(`📦 ${Object.keys(posicaoEstoque).length} materiais únicos carregados`);
        
    } catch (error) {
        console.error('❌ Erro ao carregar posição de estoque:', error);
        mostrarToast('❌ Erro ao carregar posição de estoque', 'erro');
    }
}

// ---- usadas por mais de uma contagem (concreto/miscelânea e cálculo de diferença das rotativas)
function calcularDiferencaRotativa(idUnico, codigo) {
    calcularDiferenca(idUnico, codigo);
}
function toggleConcretoEntradaFields(entradaId) {
    const entradaDiv = document.getElementById(entradaId);
    if (!entradaDiv) return;
    
    const tipoSelect = entradaDiv.querySelector('.concreto-entrada-tipo');
    const valorField = entradaDiv.querySelector('.concreto-entrada-valor-field');
    const qtdField = entradaDiv.querySelector('.concreto-entrada-qtd-field');
    const valorInput = entradaDiv.querySelector('.concreto-entrada-valor');
    const qtdInput = entradaDiv.querySelector('.concreto-entrada-qtd');
    
    if (tipoSelect.value === 'n_obra') {
        valorField.querySelector('label').textContent = 'Nº Obra';
        valorInput.placeholder = 'Número da obra...';
        qtdField.querySelector('label').textContent = 'QTD Saída (-)';
        qtdField.style.display = 'block';
        qtdInput.placeholder = '0.00';
        qtdInput.value = qtdInput.value ? -Math.abs(parseFloat(qtdInput.value)) : '';
    } else {
        valorField.querySelector('label').textContent = 'Nº Recebimento';
        valorInput.placeholder = 'Número do recebimento...';
        qtdField.querySelector('label').textContent = 'QTD Recebida (+)';
        qtdField.style.display = 'block';
        qtdInput.placeholder = '0.00';
        qtdInput.value = qtdInput.value ? Math.abs(parseFloat(qtdInput.value)) : '';
    }
}
function removerEntradaConcreto(idUnico, entradaId) {
    const entradaDiv = document.getElementById(entradaId);
    if (entradaDiv && confirm('Remover esta entrada?')) {
        entradaDiv.remove();
        const qtdPrincipal = document.getElementById(`qtd-${idUnico}`);
        if (qtdPrincipal && qtdPrincipal.value !== '' && qtdPrincipal.value !== null) {
            atualizarTotalConcreto(idUnico);
        } else {
            const diferencaDiv = document.getElementById(`diferenca-${idUnico}`);
            if (diferencaDiv) {
                diferencaDiv.style.display = 'none';
            }
        }
    }
}
function validarConcretoEntrada(idUnico, entradaId) {
    const entradaDiv = document.getElementById(entradaId);
    if (!entradaDiv) return;
    
    const tipoSelect = entradaDiv.querySelector('.concreto-entrada-tipo');
    const valorInput = entradaDiv.querySelector('.concreto-entrada-valor');
    const qtdInput = entradaDiv.querySelector('.concreto-entrada-qtd');
    
    if (!valorInput.value.trim()) {
        valorInput.classList.add('input-error');
        setTimeout(() => valorInput.classList.remove('input-error'), 2000);
        return;
    }
    
    if (!qtdInput.value || parseFloat(qtdInput.value) === 0) {
        qtdInput.classList.add('input-error');
        setTimeout(() => qtdInput.classList.remove('input-error'), 2000);
        return;
    }
    
    const qtd = parseFloat(qtdInput.value);
    if (tipoSelect.value === 'n_obra' && qtd > 0) {
        qtdInput.value = -qtd;
    } else if (tipoSelect.value === 'recebimento' && qtd < 0) {
        qtdInput.value = Math.abs(qtd);
    }
    
    const qtdPrincipal = document.getElementById(`qtd-${idUnico}`);
    if (qtdPrincipal && qtdPrincipal.value !== '' && qtdPrincipal.value !== null) {
        atualizarTotalConcreto(idUnico);
    } else {
        const diferencaDiv = document.getElementById(`diferenca-${idUnico}`);
        if (diferencaDiv) {
            diferencaDiv.style.display = 'none';
        }
    }
}

// ---- envio: cada contagem registra aqui o que salva, valida e coleta (a página carrega só a sua)
const CONTAGEM = { preparar: [], validar: [], coletar: [] };

document.getElementById('contagemForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    if (enviandoDados) {
        mostrarToast('⏳ Aguarde o envio atual ser concluído...', 'aviso');
        return;
    }
    
    CONTAGEM.preparar.forEach(f => f());

    const botaoSubmit = e.target.querySelector('.submit-btn');
    
    // guards: usa dadosSessao se o input oculto não existir/estiver vazio
    const nomeEl = document.getElementById('nome');
    const matriculaEl = document.getElementById('matricula');
    const dataEl = document.getElementById('data');
    
    const nome = (nomeEl && nomeEl.value.trim()) || (window.dadosSessao?.nome) || '';
    const matricula = (matriculaEl && matriculaEl.value.trim()) || (window.dadosSessao?.matricula) || '';
    const data = (dataEl && dataEl.value) || getDataBrasil();
    
    if (!nome.trim()) {
        mostrarToast('❌ Por favor, preencha o nome!', 'erro');
        return;
    }

    const ctx = { nome, matricula, data, materiaisParaEnviar: [], temErroValidacao: false, temDuplicata: false, temQuantidadeMenor: false };
    for (const validar of CONTAGEM.validar) if (validar(ctx) === false) return;
    for (const coletar of CONTAGEM.coletar) coletar(ctx);
    const { materiaisParaEnviar, temErroValidacao, temDuplicata } = ctx;

    if (temErroValidacao || temDuplicata) {
        if (temDuplicata) {
            mostrarToast('❌ Um ou mais itens já estão registrados no banco! Verifique os itens destacados.', 'erro');
        }
        return;
    }
    
    if (materiaisParaEnviar.length === 0) {
        mostrarToast('ℹ️ Nenhum item foi modificado. Nada para salvar.', 'info');
        return;
    }
    
    // ENVIAR
    try {
        enviandoDados = true;
        if (botaoSubmit) {
            botaoSubmit.disabled = true;
            botaoSubmit.textContent = 'Enviando...';
        }
        
        let totalContagem = 0;
        let totalBuscaTrafo = 0;
        let retornos = 0;
        let cadastros = 0;
        let erros = [];
        let totalZeroContados = 0;
        
        for (const material of materiaisParaEnviar) {
            console.log(`📤 Processando ${material.tipo_material}: ${material.codigo} (QTD: ${material.qtd})`);
            
            if (material.qtd === 0) {
                totalZeroContados++;
            }
            
            const resultado = await salvarTrafoComVerificacao(material);
            
            if (resultado.contagem?.success) {
                totalContagem++;
                console.log(`✅ ${material.codigo} salvo na contagem`);
                
                if (resultado.buscaTrafo?.success) {
                    totalBuscaTrafo++;
                    
                    if (resultado.tipoMovimentacao === 'retorno') {
                        retornos++;
                        console.log(`🔄 ${material.codigo} registrado como RETORNO`);
                    } else if (resultado.tipoMovimentacao === 'cadastro') {
                        cadastros++;
                        console.log(`📦 ${material.codigo} registrado como CADASTRO`);
                    }
                } else if (material.tipo_material === 'trafo' && material.numero_serie) {
                    erros.push({
                        codigo: material.codigo,
                        worker: 'busca-trafo',
                        erro: resultado.buscaTrafo?.error || 'Falha desconhecida'
                    });
                }
            } else {
                erros.push({
                    codigo: material.codigo,
                    worker: 'contagem',
                    erro: resultado.contagem?.error || 'Falha desconhecida'
                });
            }
            
            if (resultado.contagem?.success && 
                (material.tipo_material === 'trafo' || material.tipo_material === 'bobina_externa')) {
                const seletor = material.tipo_material === 'bobina_externa' ? '.bobina-externa-item' : '.trafo-item';
                const itemElement = document.querySelector(`${seletor}[data-codigo="${material.codigo}"][data-tombamento="${material.tombamento || ''}"]`);
                if (itemElement) {
                    travarItemAposRegistro(itemElement, material.tipo_material);
                }
            }
        }
        
        let mensagem = `✅ ${totalContagem} item(ns) registrado(s) na contagem`;
        
        if (totalZeroContados > 0) {
            mensagem += ` (sendo ${totalZeroContados} com QTD=0)`;
        }
        
        if (totalBuscaTrafo > 0) {
            mensagem += `, ${totalBuscaTrafo} trafo(s) processados no busca-trafo`;
            if (cadastros > 0) {
                mensagem += ` (${cadastros} cadastro(s)`;
            }
            if (retornos > 0) {
                mensagem += `${cadastros > 0 ? ', ' : ' ('}${retornos} retorno(s)`;
            }
            if (cadastros > 0 || retornos > 0) {
                mensagem += ')';
            }
        }
        mensagem += ` no depósito ${depositoAtual}!`;
        
        if (erros.length > 0) {
            mensagem += ` ⚠️ ${erros.length} erro(s) ocorreram.`;
            mostrarToast(mensagem, 'aviso');
            console.log('📋 Detalhes dos erros:', erros);
        } else {
            mostrarToast(mensagem, 'sucesso');
            
            if (retornos > 0) {
                mostrarToast(`🔄 ${retornos} trafo(s) retornaram ao estoque!`, 'info');
            }
            if (totalZeroContados > 0) {
                mostrarToast(`ℹ️ ${totalZeroContados} item(ns) contados com QTD=0`, 'info');
            }
        }
        
        cacheQuantidades = {};
        setTimeout(async () => {
            await carregarTodosRegistros();
            await carregarItensManuais();
            
            const tabTrafos = document.getElementById('tab-diaria-trafos');
            if (tabTrafos) {
                tabTrafos.innerHTML = renderizarTrafos(materiaisManuais);
                atualizarContadorTrafos();
            }
            const tabBobinasExternas = document.getElementById('tab-diaria-bobinas_externas');
            if (tabBobinasExternas) {
                tabBobinasExternas.innerHTML = renderizarBobinasExternas(bobinasExternasManuais);
                atualizarContadorBobinasExternas();
            }
            const tabBobinasInternas = document.getElementById('tab-semanal-bobinas_internas');
            if (tabBobinasInternas) {
                tabBobinasInternas.innerHTML = renderizarBobinasInternas(bobinasInternasManuais);
                atualizarContadorBobinasInternas();
            }
            
            // 🔧 FILTRO: reaplica após redesenhar
            setTimeout(aplicarFiltro, 300);
        }, 500);
        
    } catch (error) {
        console.error('❌ Erro:', error);
        mostrarToast(`❌ Erro de conexão: ${error.message}`, 'erro');
        
    } finally {
        enviandoDados = false;
        if (botaoSubmit) {
            botaoSubmit.disabled = false;
            botaoSubmit.textContent = '📝 Registrar Contagem';
        }
    }
});

// ============================================
// INICIALIZAR (aguardar DOM completo)
// ============================================

function iniciarContagemDiaria() {
    console.log('🚀 Iniciando Contagem Diária (DOM completo)...');
    
    // Página de uma contagem só: esconde os depósitos que não têm essa contagem e a barra de abas
    if (window.CONTAGEM_TIPO) {
        const chave = window.CONTAGEM_TIPO === 'rotativas' ? 'rotativa' : window.CONTAGEM_TIPO;
        document.querySelectorAll('.tab-deposito-btn').forEach(b => {
            if (!(DEPOSITOS_CONFIG[b.dataset.deposito]?.contagens || {})[chave]) b.style.display = 'none';
        });
        const nav = document.querySelector('.tabs-principais-container');
        if (nav) nav.style.display = 'none';
    }

    // 0) Liga o filtro em tempo real (digitou, filtrou)
    ligarFiltroTempoReal();
    
    // 1) Carrega dados do usuário (agora #nome existe no DOM)
    carregarDadosUsuarioSessao();
    
    // 2) Garante #data preenchida (com guard)
    const dataInputInit = document.getElementById('data');
    if (dataInputInit && !dataInputInit.value) {
        dataInputInit.value = getDataBrasil();
    }
    
    // 3) Carrega materiais + posição de estoque
    carregarMateriais();
    carregarPosicaoEstoqueGlobal();
    
    // 4) Ativa depósito 1050 após o carregamento inicial
    setTimeout(() => {
        ativarDeposito('1050');
    }, 500);
    
    // 5) Eventos de scroll
    window.addEventListener('scroll', controlarBotoesNavegacao);
    window.addEventListener('load', function() {
        setTimeout(controlarBotoesNavegacao, 500);
    });
    window.addEventListener('resize', controlarBotoesNavegacao);
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciarContagemDiaria);
} else {
    iniciarContagemDiaria();
}

// ============================================
// POP-UP DE DESCRIÇÃO
// ============================================

const descricaoPopup = document.getElementById('descricao-popup');

const popupOverlay = document.getElementById('popup-overlay');

let popupTimeout = null;

let popupInputAtual = null;

function mostrarDescricaoPopup(input, texto, codigo) {
    if (!descricaoPopup) return;
    
    if (popupInputAtual === input && descricaoPopup.classList.contains('show')) {
        fecharDescricaoPopup();
        return;
    }
    
    if (popupTimeout) {
        clearTimeout(popupTimeout);
        popupTimeout = null;
    }
    
    if (!texto || texto.trim() === '') {
        fecharDescricaoPopup();
        return;
    }
    
    const rect = input.getBoundingClientRect();
    const popupWidth = Math.min(400, window.innerWidth - 40);
    
    let html = '';
    if (codigo) {
        html += `<span class="popup-titulo">📦 Código: ${codigo}</span>`;
    } else {
        html += `<span class="popup-titulo">📋 Descrição Completa</span>`;
    }
    html += `<span class="popup-texto">${texto}</span>`;
    
    descricaoPopup.innerHTML = html;
    descricaoPopup.className = 'descricao-popup show';
    
    let top = rect.top - 12;
    
    if (top - descricaoPopup.offsetHeight < 10) {
        top = rect.bottom + 12;
        descricaoPopup.classList.add('popup-bottom');
    } else {
        descricaoPopup.classList.remove('popup-bottom');
    }
    
    let left = rect.left + (rect.width / 2);
    const halfPopupWidth = Math.min(200, popupWidth / 2);
    if (left - halfPopupWidth < 10) {
        left = 10 + halfPopupWidth;
    } else if (left + halfPopupWidth > window.innerWidth - 10) {
        left = window.innerWidth - 10 - halfPopupWidth;
    }
    
    descricaoPopup.style.left = left + 'px';
    descricaoPopup.style.top = top + 'px';
    descricaoPopup.style.maxWidth = popupWidth + 'px';
    
    popupInputAtual = input;
    
    if (popupOverlay) {
        popupOverlay.classList.add('active');
    }
    
    if (popupTimeout) {
        clearTimeout(popupTimeout);
    }
    popupTimeout = setTimeout(() => {
        fecharDescricaoPopup();
    }, 5000);
}

function fecharDescricaoPopup() {
    if (descricaoPopup) {
        descricaoPopup.classList.remove('show');
    }
    if (popupOverlay) {
        popupOverlay.classList.remove('active');
    }
    if (popupTimeout) {
        clearTimeout(popupTimeout);
        popupTimeout = null;
    }
    popupInputAtual = null;
}

if (descricaoPopup && popupOverlay) {
    document.addEventListener('click', function(e) {
        const target = e.target;
        
        if (target.classList.contains('input-descricao') && target.readOnly) {
            const descricao = target.value;
            if (descricao && descricao.trim() !== '') {
                const item = target.closest('.material-item');
                let codigo = '';
                if (item) {
                    const codigoInput = item.querySelector('.input-readonly, .input-trafo');
                    if (codigoInput) {
                        codigo = codigoInput.value || '';
                    }
                }
                mostrarDescricaoPopup(target, descricao, codigo);
                e.stopPropagation();
            }
            return;
        }
        
        if (popupInputAtual) {
            const isPopupClick = descricaoPopup.contains(e.target);
            const isInputClick = popupInputAtual.contains(e.target);
            
            if (!isPopupClick && !isInputClick) {
                fecharDescricaoPopup();
            }
        }
    });
    
    popupOverlay.addEventListener('click', function(e) {
        e.stopPropagation();
        fecharDescricaoPopup();
    });
    
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            fecharDescricaoPopup();
        }
    });
    
    window.addEventListener('resize', function() {
        fecharDescricaoPopup();
    });
    
    window.addEventListener('scroll', function() {
        fecharDescricaoPopup();
    }, { passive: true });
}

// ============================================
// SITA: trafo ou bobina separado para uma obra ganha a etiqueta na contagem
// ============================================
(function () {
    let reservas = null;
    const norm = s => String(s || '').trim().toUpperCase();
    function marcar() {
        if (!reservas) return;
        document.querySelectorAll('.trafo-item, .bobina-externa-item, .bobina-interna-item').forEach(item => {
            const tomb = norm(item.querySelector('input[id*="-tombamento-"]')?.value);
            const tipo = item.classList.contains('trafo-item') ? 'TRANSFORMADOR' : 'BOBINA';
            const r = tomb && reservas.find(x => x.tipo === tipo && norm(x.tombamento) === tomb && norm(x.codigo) === norm(item.dataset.codigo));
            const atual = item.querySelector('.tag-separado');
            if (!r) return atual?.remove();
            if (atual) return;
            const tag = document.createElement('div');
            tag.className = 'tag-separado';
            tag.textContent = `📌 Separado para obra: ${r.obra}`;
            tag.style.cssText = 'background:#FEF3C7;color:#92400E;border:1px solid #F59E0B;border-radius:8px;padding:4px 10px;margin:6px 0;font-weight:600';
            item.prepend(tag);
        });
    }
    document.addEventListener('DOMContentLoaded', async () => {
        try {
            const base = ['localhost', '127.0.0.1'].includes(location.hostname) ? 'http://localhost:8787' : 'https://sicgm-sita.alefe-gomes-72f.workers.dev';
            const r = await fetch(base + '/api/patrimonio/reservas');
            reservas = (await r.json()).data || [];
        } catch (e) { console.warn('Reservas do SITA indisponíveis:', e.message); return; }
        // as listas são redesenhadas a cada troca de aba ou depósito
        let espera;
        new MutationObserver(() => { clearTimeout(espera); espera = setTimeout(marcar, 150); }).observe(document.body, { childList: true, subtree: true });
        marcar();
    });
})();

// ============================================
// Contagem Diária — concretos, trafos, bobinas externas, específicos e medidores.
// (dividido de contagem-diaria.js; as funções são globais para os onclick do HTML)
// ============================================

function carregarTrafosPorDepositoComManuais(deposito) {
    console.log(`🔍 Carregando trafos do depósito ${deposito} (incluindo manuais)`);
    
    const trafosDoBanco = todosRegistrosDB.filter(item => {
        const isTrafo = item.tipo_material === 'trafo' || 
                        (item.numero_serie || item.oleo || item.cor);
        const isAtivo = item.ativo === 1 || item.ativo === true;
        const isDeposito = item.deposito === deposito;
        
        return isTrafo && isAtivo && isDeposito;
    });
    
    const trafosManuais = materiaisManuais.filter(t => {
        const isNew = t.isNew === true || t.id === null || t.id === 'null' || t.id === '' || t.id === undefined;
        const isDeposito = t.deposito === deposito;
        const isAtivo = t.ativo !== false;
        return isNew && isDeposito && isAtivo;
    });
    
    const trafosManuaisFormatados = trafosManuais.map((item, index) => ({
        codigo: item.codigo || '',
        descricao: item.descricao || '',
        und: item.und || '',
        numero_serie: item.numero_serie || '',
        tombamento: item.tombamento || '',
        oleo: item.oleo || '',
        cor: item.cor || '',
        ativo: true,
        tipo_material: 'trafo',
        id: item.id || null,
        _qtd: item._qtd || '',
        _n_obra: item._n_obra || '',
        _data: item._data || '',
        _created_at: item._created_at || '',
        _jaRegistrado: false,
        deposito: item.deposito || deposito,
        isNew: true,
        _indexManual: index
    }));
    
    const trafosBancoFormatados = trafosDoBanco.map(item => ({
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
        deposito: item.deposito || deposito,
        isNew: false
    }));
    
    const todosTrafos = [...trafosManuaisFormatados, ...trafosBancoFormatados];
    console.log(`⚡ Trafos ATIVOS para depósito ${deposito}: ${todosTrafos.length} (${trafosManuaisFormatados.length} novos, ${trafosBancoFormatados.length} do banco)`);
    
    return todosTrafos;
}

// ============================================
// RENDERIZAR MEDIDORES
// ============================================

function renderizarMedidores(materiais) {
    if (!materiais || materiais.length === 0) {
        return `<div style="text-align: center; padding: 30px; color: #A0AEC0;">
                <p style="font-size: 2em;">📏</p>
                <p>Nenhum medidor configurado nesta categoria</p>
            </div>`;
    }
    
    let html = '';
    const tipoMaterial = 'medidor';
    
    materiais.forEach((material, index) => {
        const idUnico = `medidores-${index}`;
        
        html += `
                <div class="material-item medidor-item" 
                     data-codigo="${material.codigo}" 
                     data-categoria="medidores" 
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
            const idUnico = `medidores-${index}`;
            buscarQuantidadeAnterior(material.codigo, idUnico, null, 'medidor');
        });
    }, 100);
    
    return html;
}

// ============================================
// RENDERIZAR CONCRETOS
// ============================================

function renderizarConcretos(materiais, categoria) {
    if (materiais.length === 0) {
        return `<div style="text-align: center; padding: 30px; color: #A0AEC0;">
                <p style="font-size: 2em;">📭</p>
                <p>Nenhum material configurado nesta categoria</p>
            </div>`;
    }
    
    let html = '';
    const tipoMaterial = 'concreto';
    
    materiais.forEach((material, index) => {
        const idUnico = `${categoria}-${index}`;
        
        html += `
                <div class="material-item concreto-item" 
                     data-codigo="${material.codigo}" 
                     data-categoria="${categoria}" 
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
                                onchange="calcularDiferencaConcreto('${idUnico}', '${material.codigo}')"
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
                    
                    <div class="concreto-entradas-container" id="concreto-entradas-${idUnico}">
                        <div class="concreto-entradas-header">
                            <label>Entradas de Concreto</label>
                            <button type="button" class="btn-add-concreto-entrada" onclick="adicionarEntradaConcreto('${idUnico}')">
                                + Adicionar Entrada
                            </button>
                        </div>
                        <div class="concreto-entradas-list" id="concreto-entradas-list-${idUnico}">
                        </div>
                        <div class="concreto-total" id="concreto-total-${idUnico}">
                            Total: <span id="concreto-total-valor-${idUnico}">0.00</span>
                        </div>
                    </div>
                </div>
            `;
    });
    
    setTimeout(() => {
        materiais.forEach((material, index) => {
            buscarQuantidadeAnterior(material.codigo, `${categoria}-${index}`, null, 'concreto');
            const idUnico = `${categoria}-${index}`;
            adicionarEntradaConcreto(idUnico);
        });
    }, 100);
    
    return html;
}

// ============================================
// FUNÇÕES DE ENTRADAS DE CONCRETO
// ============================================

function adicionarEntradaConcreto(idUnico) {
    const listDiv = document.getElementById(`concreto-entradas-list-${idUnico}`);
    if (!listDiv) return;
    
    const entradaId = `entrada-${idUnico}-${Date.now()}`;
    
    const entradaDiv = document.createElement('div');
    entradaDiv.className = 'concreto-entrada-item';
    entradaDiv.id = entradaId;
    entradaDiv.innerHTML = `
            <div class="concreto-entrada-fields">
                <div class="material-field">
                    <label>Tipo</label>
                    <select class="concreto-entrada-tipo" onchange="toggleConcretoEntradaFields('${entradaId}')">
                        <option value="n_obra">N Obra</option>
                        <option value="recebimento">Recebimento</option>
                    </select>
                </div>
                <div class="material-field concreto-entrada-valor-field">
                    <label>Nº Obra</label>
                    <input type="text" class="concreto-entrada-valor" placeholder="Número da obra..." 
                        onchange="validarConcretoEntrada('${idUnico}', '${entradaId}')">
                </div>
                <div class="material-field concreto-entrada-qtd-field" style="display: block;">
                    <label>QTD Saída (-)</label>
                    <input type="number" step="0.01" class="concreto-entrada-qtd" placeholder="0.00" 
                        onchange="validarConcretoEntrada('${idUnico}', '${entradaId}')">
                </div>
                <button type="button" class="btn-remover-entrada" onclick="removerEntradaConcreto('${idUnico}', '${entradaId}')">✕</button>
            </div>
        `;
    
    listDiv.appendChild(entradaDiv);
    
    const qtdPrincipal = document.getElementById(`qtd-${idUnico}`);
    if (qtdPrincipal && qtdPrincipal.value !== '' && qtdPrincipal.value !== null) {
        atualizarTotalConcreto(idUnico);
    }
}

function calcularDiferencaConcreto(idUnico, codigo) {
    calcularDiferenca(idUnico, codigo);
    setTimeout(() => {
        atualizarTotalConcreto(idUnico);
    }, 100);
}

// ============================================
// RENDERIZAR ESPECÍFICOS
// ============================================

function renderizarEspecificos(materiais) {
    if (materiais.length === 0) {
        return `<div style="text-align: center; padding: 30px; color: #A0AEC0;">
                <p style="font-size: 2em;">🎯</p>
                <p>Nenhum material específico encontrado</p>
            </div>`;
    }
    
    let html = '';
    const tipoMaterial = 'especifico';
    
    materiais.forEach((material, index) => {
        const idUnico = `especificos-${index}`;
        
        html += `
                <div class="material-item especifico-item" 
                     data-codigo="${material.codigo}" 
                     data-categoria="especificos" 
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
                                onchange="calcularDiferencaEspecifico('${idUnico}', '${material.codigo}')"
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
                    
                    <div class="concreto-entradas-container" id="concreto-entradas-${idUnico}">
                        <div class="concreto-entradas-header">
                            <label>Entradas de Específicos</label>
                            <button type="button" class="btn-add-concreto-entrada" onclick="adicionarEntradaEspecifico('${idUnico}')">
                                + Adicionar Entrada
                            </button>
                        </div>
                        <div class="concreto-entradas-list" id="concreto-entradas-list-${idUnico}">
                        </div>
                        <div class="concreto-total" id="concreto-total-${idUnico}">
                            Total: <span id="concreto-total-valor-${idUnico}">0.00</span>
                        </div>
                    </div>
                </div>
            `;
    });
    
    setTimeout(() => {
        materiais.forEach((material, index) => {
            buscarQuantidadeAnterior(material.codigo, `especificos-${index}`, null, 'especifico');
            const idUnico = `especificos-${index}`;
            adicionarEntradaEspecifico(idUnico);
        });
    }, 100);
    
    return html;
}

function adicionarEntradaEspecifico(idUnico) {
    const listDiv = document.getElementById(`concreto-entradas-list-${idUnico}`);
    if (!listDiv) return;
    
    const entradaId = `entrada-esp-${idUnico}-${Date.now()}`;
    
    const entradaDiv = document.createElement('div');
    entradaDiv.className = 'concreto-entrada-item';
    entradaDiv.id = entradaId;
    entradaDiv.innerHTML = `
            <div class="concreto-entrada-fields">
                <div class="material-field">
                    <label>Tipo</label>
                    <select class="concreto-entrada-tipo" onchange="toggleConcretoEntradaFields('${entradaId}')">
                        <option value="n_obra">N Obra</option>
                        <option value="recebimento">Recebimento</option>
                    </select>
                </div>
                <div class="material-field concreto-entrada-valor-field">
                    <label>Nº Obra</label>
                    <input type="text" class="concreto-entrada-valor" placeholder="Número da obra..." 
                        onchange="validarConcretoEntrada('${idUnico}', '${entradaId}')">
                </div>
                <div class="material-field concreto-entrada-qtd-field" style="display: block;">
                    <label>QTD Saída (-)</label>
                    <input type="number" step="0.01" class="concreto-entrada-qtd" placeholder="0.00" 
                        onchange="validarConcretoEntrada('${idUnico}', '${entradaId}')">
                </div>
                <button type="button" class="btn-remover-entrada" onclick="removerEntradaConcreto('${idUnico}', '${entradaId}')">✕</button>
            </div>
        `;
    
    listDiv.appendChild(entradaDiv);
    
    const qtdPrincipal = document.getElementById(`qtd-${idUnico}`);
    if (qtdPrincipal && qtdPrincipal.value !== '' && qtdPrincipal.value !== null) {
        atualizarTotalConcreto(idUnico);
    }
}

function calcularDiferencaEspecifico(idUnico, codigo) {
    calcularDiferenca(idUnico, codigo);
    setTimeout(() => {
        atualizarTotalConcreto(idUnico);
    }, 100);
}

// ============================================
// FUNÇÃO TRAFOS
// ============================================

function renderizarTrafos(materiais, depositoFiltro) {
    const deposito = depositoFiltro || depositoAtual;
    
    const materiaisFiltrados = materiais.filter(m => {
        if (m.deposito) {
            return m.deposito === deposito;
        }
        return deposito === '1050';
    });
    
    let html = '';
    
    html += `
            <div style="display: flex; justify-content: flex-end; margin-bottom: 15px;">
                <button type="button" class="btn-add-material" onclick="adicionarTrafo()" style="margin-top: 0;">
                    + Adicionar Novo Trafo
                </button>
            </div>
        `;
    
    html += `<div id="trafos-container">`;
    
    const trafosAtivos = materiaisFiltrados.filter(t => {
        return t.ativo !== false && t.tipo_material === 'trafo';
    });
    
    if (trafosAtivos.length === 0) {
        html += `<div id="trafos-vazio" style="text-align: center; padding: 20px; color: #A0AEC0;">
                <p style="font-size: 2em;">📭</p>
                <p>Nenhum trafo cadastrado. Adicione um novo item abaixo.</p>
            </div>`;
    }
    
    trafosAtivos.forEach((material, index) => {
        const idUnico = `trafos-${index}`;
        const codigoTrafo = material.codigo || '';
        const existeNoBanco = material.id !== null && material.id !== undefined && material.id !== 'null' && material.id !== '';
        const temDescricao = material.descricao && material.descricao.trim() !== '';
        const qtdSalva = material._qtd || '';
        const idRegistro = material.id || null;
        const idx = index;
        const jaRegistrado = material._jaRegistrado || false;
        
        const estaBaixado = jaRegistrado && material.ativo === false;
        
        const lockedClass = (existeNoBanco || jaRegistrado) ? 'input-locked' : '';
        const itemBloqueado = (existeNoBanco || jaRegistrado) ? 'material-bloqueado' : '';
        const readonlyAttr = (existeNoBanco || jaRegistrado) ? 'readonly' : '';
        const disabledAttr = (existeNoBanco || jaRegistrado) ? 'disabled' : '';
        
        const botaoBaixaDesabilitado = estaBaixado;
        
        html += `
                <div class="material-item trafo-item ${itemBloqueado} ${jaRegistrado ? 'item-registrado' : ''} ${estaBaixado ? 'item-baixado' : ''}" 
                     data-codigo="${codigoTrafo}" 
                     data-categoria="trafos" 
                     data-tipo="trafo" 
                     data-id="${idRegistro}" 
                     data-tombamento="${material.tombamento || ''}"
                     data-index="${idx}"
                     data-ja-registrado="${jaRegistrado}"
                     data-ativo="${material.ativo !== false ? '1' : '0'}"
                     data-deposito="${material.deposito || '1050'}">
                    <div class="material-header">
                        <span class="material-number">Trafo #${idx + 1}</span>
                        <div class="trafo-header-actions">
                            ${existeNoBanco ? `
                            <button type="button" 
                                class="btn-dar-baixa" 
                                onclick="abrirModalBaixa('trafo', ${idx}, 'trafo')"
                                ${botaoBaixaDesabilitado ? 'disabled' : ''}
                                ${estaBaixado ? 'style="opacity:0.5;cursor:not-allowed;"' : ''}>
                                ${estaBaixado ? '🔴 Baixado' : '🔴 Dar baixa'}
                            </button>
                            ` : `
                            <button type="button" 
                                class="btn-remover-trafo-x" 
                                data-index="${idx}"
                                onclick="removerTrafo(${idx})"
                                title="Remover este trafo">
                                ✕
                            </button>
                            `}
                            ${jaRegistrado ? `<span class="badge-registrado ${estaBaixado ? 'baixado' : ''}">${estaBaixado ? '🔴 Baixado' : '✅ Registrado'}</span>` : ''}
                        </div>
                    </div>
                    
                    <div class="material-row">
                        <div class="material-field">
                            <label>Código *</label>
                            <input type="text" id="trafo-codigo-${idx}" value="${codigoTrafo}" 
                                placeholder="Código" class="input-trafo" required
                                ${temDescricao ? 'readonly' : ''}
                                onchange="validarCodigoTrafo(${idx}, this.value)">
                            <div id="codigo-status-${idx}" class="codigo-status"></div>
                        </div>
                        <div class="material-field">
                            <label>Descrição *</label>
                            <input type="text" id="trafo-descricao-${idx}" value="${material.descricao || ''}" 
                                placeholder="Descrição" class="input-descricao" 
                                ${temDescricao ? 'readonly' : ''} required>
                        </div>
                        <div class="material-field">
                            <label>UND *</label>
                            <input type="text" id="trafo-und-${idx}" value="${material.und || ''}" 
                                placeholder="UND" class="input-readonly" 
                                ${temDescricao ? 'readonly' : ''} required>
                        </div>
                    </div>
                    
                    <div class="material-row material-row-extras">
                        <div class="material-field">
                            <label>Nº Série *</label>
                            <input type="text" id="trafo-serie-${idx}" value="${material.numero_serie || ''}" 
                                placeholder="Nº de série" class="input-extra ${lockedClass}" 
                                ${readonlyAttr} required>
                        </div>
                        <div class="material-field">
                            <label>Tombamento *</label>
                            <input type="text" id="trafo-tombamento-${idx}" value="${material.tombamento || ''}" 
                                placeholder="Tombamento" class="input-extra ${lockedClass}" 
                                ${readonlyAttr} required>
                        </div>
                        <div class="material-field">
                            <label>Óleo *</label>
                            <select id="trafo-oleo-${idx}" class="input-extra ${lockedClass}" 
                                ${disabledAttr} required>
                                <option value="">Selecione...</option>
                                ${OLEOS.map(oleo => `<option value="${oleo}" ${material.oleo === oleo ? 'selected' : ''}>${oleo}</option>`).join('')}
                            </select>
                        </div>
                        <div class="material-field">
                            <label>Cor *</label>
                            <select id="trafo-cor-${idx}" class="input-extra ${lockedClass}" 
                                ${disabledAttr} required>
                                <option value="">Selecione...</option>
                                ${CORES.map(cor => `<option value="${cor}" ${material.cor === cor ? 'selected' : ''}>${cor}</option>`).join('')}
                            </select>
                        </div>
                    </div>
                    
                    <div class="material-row material-row-qtd">
                        <div class="material-field">
                            <label>QTD *</label>
                            <input type="number" id="qtd-${idUnico}" step="0.01" min="0" placeholder="0.00" 
                                class="input-qtd ${lockedClass}" value="${qtdSalva}" 
                                ${readonlyAttr}
                                onchange="calcularDiferencaTrafo('${idUnico}', '${codigoTrafo}')"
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
                            <label>N Obra</label>
                            <input type="text" id="n-obra-${idUnico}" 
                                value="${material._n_obra || ''}"
                                placeholder="Digite o Nº da obra para dar baixa..." 
                                class="input-justificativa"
                                ${existeNoBanco ? `oninput="verificarNObraTrafo(${idx})"` : ''}>
                        </div>
                    </div>
                    
                    ${existeNoBanco ? `
                    <div id="alerta-baixa-trafo-${idx}" class="alerta-baixa" style="display: none;">
                        ⚠️ Para dar baixa, preencha o Nº da Obra.
                    </div>
                    ` : ''}
                </div>
            `;
    });
    
    html += `</div>`;
    
    html += `
            <button type="button" id="btn-add-trafo" class="btn-add-material" onclick="adicionarTrafo()">
                + Adicionar Novo Trafo
            </button>
        `;
    
    setTimeout(() => {
        const items = document.querySelectorAll('.trafo-item');
        items.forEach((item) => {
            const codigo = item.dataset.codigo;
            const tombamento = item.dataset.tombamento || '';
            const idUnico = `trafos-${item.dataset.index}`;
            if (codigo) {
                buscarQuantidadeAnterior(codigo, idUnico, tombamento, 'trafo');
            }
        });
    }, 200);
    
    return html;
}

// ============================================
// FUNÇÃO ADICIONAR TRAFO
// ============================================

function adicionarTrafo() {
    console.log('⚡ Função adicionarTrafo chamada - Depósito atual:', depositoAtual);
    
    salvarDadosTrafosAtuais();
    
    const novoTrafo = {
        codigo: '',
        descricao: '',
        und: '',
        numero_serie: '',
        tombamento: '',
        oleo: '',
        cor: '',
        ativo: true,
        isNew: true,
        _qtd: '',
        _n_obra: '',
        tipo_material: 'trafo',
        id: null,
        _jaRegistrado: false,
        deposito: depositoAtual
    };
    
    materiaisManuais.unshift(novoTrafo);
    materiaisPorCategoria['trafos'] = materiaisManuais;
    
    recarregarAbaAtual();
    atualizarContadorTrafos();
    
    setTimeout(() => {
        const tabAtiva = document.querySelector('.tab-content.active');
        if (tabAtiva) {
            const primeiroItem = tabAtiva.querySelector('.trafo-item:first-child');
            if (primeiroItem) {
                primeiroItem.scrollIntoView({ behavior: 'smooth', block: 'center' });
                const novoCodigoInput = primeiroItem.querySelector('#trafo-codigo-0');
                if (novoCodigoInput) {
                    setTimeout(() => novoCodigoInput.focus(), 300);
                }
            }
        }
    }, 200);
}

// ============================================
// FUNÇÃO REMOVER TRAFO
// ============================================

function removerTrafo(index) {
    const trafo = materiaisManuais[index];
    const codigo = trafo?.codigo || '';
    const idRegistro = trafo?.id || null;
    
    if (idRegistro && idRegistro !== 'null' && idRegistro !== null) {
        mostrarToast('❌ Este trafo já está registrado no banco de dados e não pode ser removido. Use a opção "Dar baixa" para desativá-lo.', 'erro');
        return;
    }
    
    if (codigo && codigosExistentesDB.has(codigo)) {
        mostrarToast('❌ Este trafo já está registrado no banco de dados e não pode ser removido. Use a opção "Dar baixa" para desativá-lo.', 'erro');
        return;
    }
    
    if (confirm('Tem certeza que deseja remover este trafo? Esta ação não pode ser desfeita.')) {
        materiaisManuais.splice(index, 1);
        materiaisPorCategoria['trafos'] = materiaisManuais;
        
        const tabTrafos = document.getElementById('tab-diaria-trafos');
        if (tabTrafos) {
            tabTrafos.innerHTML = renderizarTrafos(materiaisManuais);
            atualizarContadorTrafos();
        }
        
        mostrarToast('✅ Trafo removido com sucesso!', 'sucesso');
    }
}

function atualizarContadorTrafos() {
    const btnTrafo = document.querySelector('.tab-btn[data-categoria="trafos"] .tab-contador');
    const btnTrafo1855 = document.querySelector('.tab-btn[data-categoria="trafos_1855"] .tab-contador');
    
    if (btnTrafo) {
        const ativos = materiaisManuais.filter(t => {
            return t.ativo !== false && t.tipo_material === 'trafo' && 
                   (t.deposito === '1050' || !t.deposito);
        });
        btnTrafo.textContent = ativos.length;
    }
    
    if (btnTrafo1855) {
        const ativos1855 = materiaisManuais.filter(t => {
            return t.ativo !== false && t.tipo_material === 'trafo' && t.deposito === '1855';
        });
        btnTrafo1855.textContent = ativos1855.length;
    }
}

function validarCodigoTrafo(index, codigo) {
    const statusDiv = document.getElementById(`codigo-status-${index}`);
    const descricaoInput = document.getElementById(`trafo-descricao-${index}`);
    const undInput = document.getElementById(`trafo-und-${index}`);
    
    if (!codigo || codigo.trim() === '') {
        if (statusDiv) statusDiv.innerHTML = '';
        if (descricaoInput) {
            descricaoInput.value = '';
            descricaoInput.removeAttribute('readonly');
        }
        if (undInput) {
            undInput.value = '';
            undInput.removeAttribute('readonly');
        }
        if (materiaisManuais[index]) {
            materiaisManuais[index].codigo = '';
            materiaisManuais[index].descricao = '';
            materiaisManuais[index].und = '';
        }
        return;
    }
    
    const validacao = validarCodigoPorCategoria(codigo.trim(), 'trafos');
    
    if (!validacao.valido) {
        if (statusDiv) {
            statusDiv.innerHTML = '❌ ' + validacao.motivo;
            statusDiv.className = 'codigo-status codigo-erro';
        }
        if (descricaoInput) {
            descricaoInput.value = '';
            descricaoInput.removeAttribute('readonly');
        }
        if (undInput) {
            undInput.value = '';
            undInput.removeAttribute('readonly');
        }
        if (materiaisManuais[index]) {
            materiaisManuais[index].codigo = '';
            materiaisManuais[index].descricao = '';
            materiaisManuais[index].und = '';
        }
        mostrarToast('❌ ' + validacao.motivo, 'erro');
        return;
    }
    
    const dados = buscarDadosCodigo(codigo.trim());
    
    if (dados) {
        if (descricaoInput) {
            descricaoInput.value = dados.descricao;
            descricaoInput.setAttribute('readonly', 'readonly');
            descricaoInput.classList.add('input-descricao');
        }
        if (undInput) {
            undInput.value = dados.und;
            undInput.setAttribute('readonly', 'readonly');
        }
        
        if (materiaisManuais[index]) {
            materiaisManuais[index].codigo = codigo.trim();
            materiaisManuais[index].descricao = dados.descricao;
            materiaisManuais[index].und = dados.und;
            materiaisManuais[index].tipo_material = 'trafo';
        }
        
        if (statusDiv) {
            statusDiv.innerHTML = '✅ Código válido para trafo';
            statusDiv.className = 'codigo-status codigo-ok';
        }
        
        buscarQuantidadeAnterior(codigo.trim(), `trafos-${index}`, materiaisManuais[index]?.tombamento, 'trafo');
        
    } else {
        if (descricaoInput) {
            descricaoInput.value = '';
            descricaoInput.removeAttribute('readonly');
        }
        if (undInput) {
            undInput.value = '';
            undInput.removeAttribute('readonly');
        }
        
        if (materiaisManuais[index]) {
            materiaisManuais[index].codigo = codigo.trim();
            materiaisManuais[index].descricao = '';
            materiaisManuais[index].und = '';
            materiaisManuais[index].tipo_material = 'trafo';
        }
        
        if (statusDiv) {
            statusDiv.innerHTML = '❌ Código não encontrado na base de dados';
            statusDiv.className = 'codigo-status codigo-erro';
        }
    }
}

function validarTrafoCompleto(index) {
    if (index === undefined || index === null || isNaN(index) || index < 0) {
        console.error('❌ Index inválido em validarTrafoCompleto:', index);
        return false;
    }
    
    const qtdInput = document.getElementById(`qtd-trafos-${index}`);
    
    if (!qtdInput || qtdInput.value === '' || qtdInput.value === null || qtdInput.value === undefined) {
        return true;
    }
    
    const qtd = parseFloat(qtdInput.value);
    
    if (isNaN(qtd)) {
        return false;
    }
    
    if (qtd === 0) {
        return true;
    }
    
    const codigo = document.getElementById(`trafo-codigo-${index}`)?.value || '';
    const descricao = document.getElementById(`trafo-descricao-${index}`)?.value || '';
    const und = document.getElementById(`trafo-und-${index}`)?.value || '';
    const serie = document.getElementById(`trafo-serie-${index}`)?.value || '';
    const tombamento = document.getElementById(`trafo-tombamento-${index}`)?.value || '';
    const oleo = document.getElementById(`trafo-oleo-${index}`)?.value || '';
    const cor = document.getElementById(`trafo-cor-${index}`)?.value || '';
    
    if (!codigo || !descricao || !und || !serie || !tombamento || !oleo || !cor) {
        return false;
    }
    
    return true;
}

function calcularDiferencaTrafo(idUnico, codigo) {
    calcularDiferenca(idUnico, codigo);
}

// 🔧 CORREÇÃO: usa os IDs corretos do DOM (qtd-trafos-${index}, n-obra-trafos-${index})
function salvarDadosTrafosAtuais() {
    const trafoItems = document.querySelectorAll('.trafo-item');
    trafoItems.forEach((item) => {
        const index = parseInt(item.dataset.index);
        if (isNaN(index) || index < 0 || index >= materiaisManuais.length) {
            return;
        }
        
        const codigo = document.getElementById(`trafo-codigo-${index}`)?.value || '';
        const descricao = document.getElementById(`trafo-descricao-${index}`)?.value || '';
        const und = document.getElementById(`trafo-und-${index}`)?.value || '';
        const serie = document.getElementById(`trafo-serie-${index}`)?.value || '';
        const tombamento = document.getElementById(`trafo-tombamento-${index}`)?.value || '';
        const oleo = document.getElementById(`trafo-oleo-${index}`)?.value || '';
        const cor = document.getElementById(`trafo-cor-${index}`)?.value || '';
        const qtd = document.getElementById(`qtd-trafos-${index}`)?.value || '';
        const nObra = document.getElementById(`n-obra-trafos-${index}`)?.value || '';
        
        materiaisManuais[index].codigo = codigo;
        materiaisManuais[index].descricao = descricao;
        materiaisManuais[index].und = und;
        materiaisManuais[index].numero_serie = serie;
        materiaisManuais[index].tombamento = tombamento;
        materiaisManuais[index].oleo = oleo;
        materiaisManuais[index].cor = cor;
        materiaisManuais[index]._qtd = qtd;
        materiaisManuais[index]._n_obra = nObra;
        materiaisManuais[index].tipo_material = 'trafo';
        materiaisManuais[index].id = item.dataset.id || null;
        materiaisManuais[index].deposito = item.dataset.deposito || depositoAtual;
        materiaisManuais[index].ativo = item.dataset.ativo !== '0';
    });
}

// ============================================
// FUNÇÕES AUXILIARES
// ============================================

function verificarNObraTrafo(index) {
    const nObraInput = document.getElementById(`n-obra-trafos-${index}`);
    const alertaDiv = document.getElementById(`alerta-baixa-trafo-${index}`);
    
    if (nObraInput && nObraInput.value.trim()) {
        if (alertaDiv) alertaDiv.style.display = 'none';
        nObraInput.classList.remove('input-error');
    }
}

// ---- envio: o que esta contagem salva, valida e coleta
CONTAGEM.preparar.push(() => { salvarDadosTrafosAtuais(); salvarDadosBobinasGenericas('externa'); });

// VALIDAÇÕES (false cancela o envio)
CONTAGEM.validar.push(() => {
    // VALIDAÇÕES - TRAFOS
    const trafoItems = document.querySelectorAll('.trafo-item');
    let trafoIncompleto = false;
    trafoItems.forEach((item) => {
        const index = parseInt(item.dataset.index);
        if (isNaN(index)) return;
        if (item.dataset.jaRegistrado === 'true') return;
        
        const qtdInput = document.getElementById(`qtd-trafos-${index}`);
        if (!qtdInput || qtdInput.value === '' || qtdInput.value === null || qtdInput.value === undefined) return;
        
        const qtd = parseFloat(qtdInput.value);
        if (isNaN(qtd)) return;
        
        if (qtd === 0) return;
        
        if (!validarTrafoCompleto(index)) {
            trafoIncompleto = true;
            item.style.borderColor = '#FC8181';
            item.style.borderWidth = '2px';
            item.style.borderStyle = 'solid';
        }
    });
    
    if (trafoIncompleto) {
        mostrarToast('❌ Todos os campos dos trafos são obrigatórios!', 'erro');
        return false;
    }
});

CONTAGEM.validar.push(() => {
    // VALIDAÇÕES - BOBINAS EXTERNAS
    const bobinaExternaItems = document.querySelectorAll('.bobina-externa-item');
    let bobinaExternaIncompleta = false;
    bobinaExternaItems.forEach((item) => {
        const index = parseInt(item.dataset.index);
        if (isNaN(index)) return;
        if (item.dataset.jaRegistrado === 'true') return;
        
        const qtdInput = document.getElementById(`qtd-bobina-externa-${index}`);
        if (!qtdInput || qtdInput.value === '' || qtdInput.value === null || qtdInput.value === undefined) return;
        
        const qtd = parseFloat(qtdInput.value);
        if (isNaN(qtd)) return;
        
        if (qtd === 0) return;
        
        if (!validarBobinaGenericaCompleta(index, 'externa')) {
            bobinaExternaIncompleta = true;
            item.style.borderColor = '#FC8181';
            item.style.borderWidth = '2px';
            item.style.borderStyle = 'solid';
        }
    });
    
    if (bobinaExternaIncompleta) {
        mostrarToast('❌ Todos os campos das bobinas externas são obrigatórios!', 'erro');
        return false;
    }
});

CONTAGEM.validar.push(() => {
    // VALIDAÇÃO DE CONCRETOS - APENAS AVISO
    const concretoItems = document.querySelectorAll('.concreto-item');
    let concretoDivergente = false;
    let mensagemConcreto = '';
    
    concretoItems.forEach((item) => {
        const index = parseInt(item.dataset.index);
        if (isNaN(index)) return;
        const idUnico = `concretos-${index}`;
        const diferencaDiv = document.getElementById(`diferenca-${idUnico}`);
        
        if (diferencaDiv && diferencaDiv.classList.contains('diferenca-erro')) {
            concretoDivergente = true;
            const codigo = item.dataset.codigo || '';
            mensagemConcreto += `⚠️ Concreto ${codigo}: ${diferencaDiv.textContent.trim()}\n`;
            item.style.borderColor = '#ED8936';
            item.style.borderWidth = '2px';
            item.style.borderStyle = 'solid';
            item.style.background = '#FFFAF0';
        } else if (diferencaDiv && diferencaDiv.style.display === 'flex' && !diferencaDiv.classList.contains('diferenca-erro')) {
            item.style.borderColor = '';
            item.style.borderWidth = '';
            item.style.borderStyle = '';
            item.style.background = '';
        }
    });
    
    if (concretoDivergente) {
        mostrarToast('⚠️ Atenção: Há divergências nos concretos. O envio será realizado mesmo assim.\n' + mensagemConcreto, 'aviso');
    }
});

// COLETA DOS ITENS MODIFICADOS
CONTAGEM.coletar.push(ctx => {
    const { nome, matricula, data, materiaisParaEnviar } = ctx;
    const trafoItems = document.querySelectorAll('.trafo-item');
    // TRAFOS
    trafoItems.forEach((item) => {
        const index = parseInt(item.dataset.index);
        if (isNaN(index)) return;
        if (item.dataset.jaRegistrado === 'true') return;
        
        const qtdInput = document.getElementById(`qtd-trafos-${index}`);
        if (!qtdInput) return;
        if (qtdInput.value === '' || qtdInput.value === null || qtdInput.value === undefined) return;
        
        const qtdAtual = parseFloat(qtdInput.value) || 0;
        
        if (!itemFoiModificado(qtdInput, item)) {
            console.log(`⏭️ Trafo #${index} não foi modificado - pulando`);
            return;
        }
        
        const qtdAnteriorInput = item.querySelector('.input-qtd-anterior');
        const qtdAnterior = parseFloat(qtdAnteriorInput?.value) || 0;
        
        if (quantidadeMenorQueAnterior(qtdAtual, qtdAnterior)) {
            ctx.temQuantidadeMenor = true;
            mostrarToast(`⚠️ Trafo #${index + 1}: Quantidade (${qtdAtual}) é menor que a contagem anterior (${qtdAnterior}). Confirme se deseja continuar.`, 'aviso');
            item.style.borderColor = '#ED8936';
            item.style.borderWidth = '2px';
            item.style.borderStyle = 'solid';
            return;
        }
        
        const codigoTrafo = document.getElementById(`trafo-codigo-${index}`)?.value || '';
        const tombamentoTrafo = document.getElementById(`trafo-tombamento-${index}`)?.value || '';
        
        if (qtdAtual > 0 || !item.dataset.id || item.dataset.id === 'null' || item.dataset.id === '') {
            if (verificarDuplicata(codigoTrafo, tombamentoTrafo, 'trafo')) {
                ctx.temDuplicata = true;
                mostrarToast(`❌ Trafo #${index + 1} (${codigoTrafo} - ${tombamentoTrafo}) já está registrado no banco!`, 'erro');
                item.style.borderColor = '#FC8181';
                item.style.borderWidth = '3px';
                item.style.borderStyle = 'solid';
                return;
            }
        }
        
        if (qtdAtual === 0 && item.dataset.id && item.dataset.id !== 'null' && item.dataset.id !== '') {
            const qtdAnteriorInput2 = item.querySelector('.input-qtd-anterior');
            const qtdAnterior2 = parseFloat(qtdAnteriorInput2?.value) || 0;
            if (qtdAnterior2 === 0) {
                console.log(`⏭️ Trafo #${index} - QTD=0 igual à anterior, pulando`);
                return;
            }
        }
        
        const descricaoTrafo = document.getElementById(`trafo-descricao-${index}`)?.value || '';
        const undTrafo = document.getElementById(`trafo-und-${index}`)?.value || '';
        const serie = document.getElementById(`trafo-serie-${index}`)?.value || '';
        const oleo = document.getElementById(`trafo-oleo-${index}`)?.value || '';
        const cor = document.getElementById(`trafo-cor-${index}`)?.value || '';
        const nObra = document.getElementById(`n-obra-trafos-${index}`)?.value || '';
        
        if (qtdAtual > 0) {
            const validacao = validarCodigoPorCategoria(codigoTrafo, 'trafos');
            if (!validacao.valido) {
                mostrarToast('❌ Trafo #' + (parseInt(index) + 1) + ': ' + validacao.motivo, 'erro');
                const codigoInput = document.getElementById(`trafo-codigo-${index}`);
                if (codigoInput) {
                    codigoInput.classList.add('input-error');
                    codigoInput.focus();
                    setTimeout(() => codigoInput.classList.remove('input-error'), 3000);
                }
                ctx.temErroValidacao = true;
                return;
            }
            
            const dadosCodigo = buscarDadosCodigo(codigoTrafo);
            if (!dadosCodigo) {
                mostrarToast('❌ O código "' + codigoTrafo + '" do Trafo #' + (parseInt(index) + 1) + ' não foi encontrado na base de dados!', 'erro');
                const codigoInput = document.getElementById(`trafo-codigo-${index}`);
                if (codigoInput) {
                    codigoInput.classList.add('input-error');
                    codigoInput.focus();
                    setTimeout(() => codigoInput.classList.remove('input-error'), 3000);
                }
                ctx.temErroValidacao = true;
                return;
            }
        }
        
        item.style.borderColor = '';
        item.style.borderWidth = '';
        item.style.borderStyle = '';
        
        materiaisParaEnviar.push({
            nome, matricula, data,
            codigo: codigoTrafo,
            descricao: descricaoTrafo,
            und: undTrafo,
            qtd: qtdAtual,
            numero_serie: serie,
            tombamento: tombamentoTrafo,
            oleo: oleo,
            cor: cor,
            n_obra: nObra || `Contagem diária - ${nome}`,
            ativo: 1,
            tipo_material: 'trafo',
            deposito: depositoAtual
        });
    });
});

CONTAGEM.coletar.push(ctx => {
    const { nome, matricula, data, materiaisParaEnviar } = ctx;
    const bobinaExternaItems = document.querySelectorAll('.bobina-externa-item');
    // BOBINAS EXTERNAS
    bobinaExternaItems.forEach((item) => {
        const index = parseInt(item.dataset.index);
        if (isNaN(index)) return;
        if (item.dataset.jaRegistrado === 'true') return;
        
        const qtdInput = document.getElementById(`qtd-bobina-externa-${index}`);
        if (!qtdInput) return;
        if (qtdInput.value === '' || qtdInput.value === null || qtdInput.value === undefined) return;
        
        const qtdAtual = parseFloat(qtdInput.value) || 0;
        
        if (!itemFoiModificado(qtdInput, item)) {
            console.log(`⏭️ Bobina Externa #${index} não foi modificada - pulando`);
            return;
        }
        
        const qtdAnteriorInput = item.querySelector('.input-qtd-anterior');
        const qtdAnterior = parseFloat(qtdAnteriorInput?.value) || 0;
        
        if (quantidadeMenorQueAnterior(qtdAtual, qtdAnterior)) {
            ctx.temQuantidadeMenor = true;
            mostrarToast(`⚠️ Bobina Externa #${index + 1}: Quantidade (${qtdAtual}) é menor que a contagem anterior (${qtdAnterior}). Confirme se deseja continuar.`, 'aviso');
            item.style.borderColor = '#ED8936';
            item.style.borderWidth = '2px';
            item.style.borderStyle = 'solid';
            return;
        }
        
        const codigoBobina = document.getElementById(`bobina-externa-codigo-${index}`)?.value || '';
        const tombamentoBobina = document.getElementById(`bobina-externa-tombamento-${index}`)?.value || '';
        
        if (qtdAtual > 0 || !item.dataset.id || item.dataset.id === 'null' || item.dataset.id === '') {
            if (verificarDuplicata(codigoBobina, tombamentoBobina, 'bobina_externa')) {
                ctx.temDuplicata = true;
                mostrarToast(`❌ Bobina Externa #${index + 1} (${codigoBobina} - ${tombamentoBobina}) já está registrada no banco!`, 'erro');
                item.style.borderColor = '#FC8181';
                item.style.borderWidth = '3px';
                item.style.borderStyle = 'solid';
                return;
            }
        }
        
        if (qtdAtual === 0 && item.dataset.id && item.dataset.id !== 'null' && item.dataset.id !== '') {
            const qtdAnteriorInput2 = item.querySelector('.input-qtd-anterior');
            const qtdAnterior2 = parseFloat(qtdAnteriorInput2?.value) || 0;
            if (qtdAnterior2 === 0) {
                console.log(`⏭️ Bobina Externa #${index} - QTD=0 igual à anterior, pulando`);
                return;
            }
        }
        
        const descricaoBobina = document.getElementById(`bobina-externa-descricao-${index}`)?.value || '';
        const undBobina = document.getElementById(`bobina-externa-und-${index}`)?.value || '';
        const nObra = document.getElementById(`n-obra-bobina-externa-${index}`)?.value || '';
        
        if (qtdAtual > 0) {
            const validacao = validarCodigoPorCategoria(codigoBobina, 'bobinas_externas');
            if (!validacao.valido) {
                mostrarToast('❌ Bobina Externa #' + (parseInt(index) + 1) + ': ' + validacao.motivo, 'erro');
                const codigoInput = document.getElementById(`bobina-externa-codigo-${index}`);
                if (codigoInput) {
                    codigoInput.classList.add('input-error');
                    codigoInput.focus();
                    setTimeout(() => codigoInput.classList.remove('input-error'), 3000);
                }
                ctx.temErroValidacao = true;
                return;
            }
            
            const dadosCodigo = buscarDadosCodigo(codigoBobina);
            if (!dadosCodigo) {
                mostrarToast('❌ O código "' + codigoBobina + '" da Bobina Externa #' + (parseInt(index) + 1) + ' não foi encontrado na base de dados!', 'erro');
                const codigoInput = document.getElementById(`bobina-externa-codigo-${index}`);
                if (codigoInput) {
                    codigoInput.classList.add('input-error');
                    codigoInput.focus();
                    setTimeout(() => codigoInput.classList.remove('input-error'), 3000);
                }
                ctx.temErroValidacao = true;
                return;
            }
        }
        
        item.style.borderColor = '';
        item.style.borderWidth = '';
        item.style.borderStyle = '';
        
        materiaisParaEnviar.push({
            nome, matricula, data,
            codigo: codigoBobina,
            descricao: descricaoBobina,
            und: undBobina,
            qtd: qtdAtual,
            numero_serie: null,
            tombamento: tombamentoBobina,
            oleo: null,
            cor: null,
            n_obra: nObra || `Contagem diária - ${nome}`,
            ativo: 1,
            tipo_material: 'bobina_externa',
            deposito: depositoAtual
        });
    });
});

CONTAGEM.coletar.push(ctx => {
    const { nome, matricula, data, materiaisParaEnviar } = ctx;
    const concretoItems = document.querySelectorAll('.concreto-item');
    // CONCRETOS
    concretoItems.forEach((item) => {
        const index = parseInt(item.dataset.index);
        if (isNaN(index)) return;
        
        const idUnico = `concretos-${index}`;
        const qtdInput = document.getElementById(`qtd-${idUnico}`);
        if (!qtdInput) return;
        
        if (qtdInput.value === '' || qtdInput.value === null || qtdInput.value === undefined) {
            console.log(`⏭️ Concreto #${index} - campo vazio, pulando`);
            return;
        }
        
        const qtdAtual = parseFloat(qtdInput.value) || 0;
        const codigo = item.dataset.codigo;
        
        if (!itemFoiModificado(qtdInput, item)) {
            console.log(`⏭️ Concreto ${codigo} não foi modificado - pulando`);
            return;
        }
        
        const idRegistro = item.dataset.id || null;
        const existeNoBanco = idRegistro && idRegistro !== 'null' && idRegistro !== '' && idRegistro !== null;
        
        if (qtdAtual === 0 && existeNoBanco) {
            const qtdAnteriorInput = item.querySelector('.input-qtd-anterior');
            const qtdAnterior = parseFloat(qtdAnteriorInput?.value) || 0;
            if (qtdAtual === qtdAnterior) {
                console.log(`⏭️ Concreto ${codigo} - QTD=0 e já existe no banco, sem alteração - pulando`);
                return;
            }
        }
        
        console.log(`✅ Concreto ${codigo} - ${existeNoBanco ? 'modificado' : 'novo'} (QTD: ${qtdAtual})`);
        
        const entradaItems = document.querySelectorAll(`#concreto-entradas-list-${idUnico} .concreto-entrada-item`);
        let justificativaCompleta = '';
        
        entradaItems.forEach(entradaItem => {
            const tipo = entradaItem.querySelector('.concreto-entrada-tipo')?.value || '';
            const valor = entradaItem.querySelector('.concreto-entrada-valor')?.value || '';
            const qtdEntrada = parseFloat(entradaItem.querySelector('.concreto-entrada-qtd')?.value) || 0;
            
            if (valor && qtdEntrada !== 0) {
                const tipoLabel = tipo === 'n_obra' ? 'Nº Obra' : 'Nº Recebimento';
                justificativaCompleta += `${tipoLabel}: ${valor} (${qtdEntrada > 0 ? '+' : ''}${qtdEntrada.toFixed(2)}) `;
            }
        });
        
        const entradas = [];
        entradaItems.forEach(entradaItem => {
            const tipo = entradaItem.querySelector('.concreto-entrada-tipo')?.value || '';
            const valor = entradaItem.querySelector('.concreto-entrada-valor')?.value || '';
            const qtdEntrada = parseFloat(entradaItem.querySelector('.concreto-entrada-qtd')?.value) || 0;
            
            if (valor && qtdEntrada !== 0) {
                entradas.push({
                    tipo: tipo,
                    valor: valor,
                    qtd: qtdEntrada
                });
            }
        });
        
        const materiaisDaCategoria = materiaisPorCategoria['concretos'] || [];
        const material = materiaisDaCategoria.find(m => m.codigo === codigo);
        
        if (material) {
            const justificativaCampo = document.getElementById(`justificativa-${idUnico}`)?.value || '';
            const obsFinal = justificativaCompleta.trim() || justificativaCampo.trim() || `Contagem: ${qtdAtual}`;
            
            materiaisParaEnviar.push({
                nome, matricula, data,
                codigo: material.codigo,
                descricao: material.descricao,
                und: material.und,
                qtd: qtdAtual,
                numero_serie: null,
                tombamento: null,
                oleo: null,
                cor: null,
                n_obra: '',
                ativo: 1,
                tipo_material: 'concreto',
                entradas_concreto: entradas,
                obs: obsFinal,
                deposito: depositoAtual
            });
            console.log(`✅ Concreto ${codigo} adicionado para envio. QTD: ${qtdAtual}, Justificativa: ${obsFinal}`);
        }
    });
});

CONTAGEM.coletar.push(ctx => {
    const { nome, matricula, data, materiaisParaEnviar } = ctx;
    // ESPECÍFICOS
    const especificoItems = document.querySelectorAll('.especifico-item');
    especificoItems.forEach((item) => {
        const index = parseInt(item.dataset.index);
        if (isNaN(index)) return;
        
        const idUnico = `especificos-${index}`;
        const qtdInput = document.getElementById(`qtd-${idUnico}`);
        if (!qtdInput) return;
        
        if (qtdInput.value === '' || qtdInput.value === null || qtdInput.value === undefined) {
            console.log(`⏭️ Específico #${index} - campo vazio, pulando`);
            return;
        }
        
        const qtdAtual = parseFloat(qtdInput.value) || 0;
        const codigo = item.dataset.codigo;
        
        if (!itemFoiModificado(qtdInput, item)) {
            console.log(`⏭️ Específico ${codigo} não foi modificado - pulando`);
            return;
        }
        
        const idRegistro = item.dataset.id || null;
        const existeNoBanco = idRegistro && idRegistro !== 'null' && idRegistro !== '' && idRegistro !== null;
        
        if (qtdAtual === 0 && existeNoBanco) {
            const qtdAnteriorInput = item.querySelector('.input-qtd-anterior');
            const qtdAnterior = parseFloat(qtdAnteriorInput?.value) || 0;
            if (qtdAtual === qtdAnterior) {
                console.log(`⏭️ Específico ${codigo} - QTD=0 e já existe no banco, sem alteração - pulando`);
                return;
            }
        }
        
        console.log(`✅ Específico ${codigo} - ${existeNoBanco ? 'modificado' : 'novo'} (QTD: ${qtdAtual})`);
        
        const entradaItems = document.querySelectorAll(`#concreto-entradas-list-${idUnico} .concreto-entrada-item`);
        let justificativaCompleta = '';
        
        entradaItems.forEach(entradaItem => {
            const tipo = entradaItem.querySelector('.concreto-entrada-tipo')?.value || '';
            const valor = entradaItem.querySelector('.concreto-entrada-valor')?.value || '';
            const qtdEntrada = parseFloat(entradaItem.querySelector('.concreto-entrada-qtd')?.value) || 0;
            
            if (valor && qtdEntrada !== 0) {
                const tipoLabel = tipo === 'n_obra' ? 'Nº Obra' : 'Nº Recebimento';
                justificativaCompleta += `${tipoLabel}: ${valor} (${qtdEntrada > 0 ? '+' : ''}${qtdEntrada.toFixed(2)}) `;
            }
        });
        
        const entradas = [];
        entradaItems.forEach(entradaItem => {
            const tipo = entradaItem.querySelector('.concreto-entrada-tipo')?.value || '';
            const valor = entradaItem.querySelector('.concreto-entrada-valor')?.value || '';
            const qtdEntrada = parseFloat(entradaItem.querySelector('.concreto-entrada-qtd')?.value) || 0;
            
            if (valor && qtdEntrada !== 0) {
                entradas.push({
                    tipo: tipo,
                    valor: valor,
                    qtd: qtdEntrada
                });
            }
        });
        
        const materiaisDaCategoria = materiaisPorCategoria['especificos'] || [];
        const material = materiaisDaCategoria.find(m => m.codigo === codigo);
        
        if (material) {
            const justificativaCampo = document.getElementById(`justificativa-${idUnico}`)?.value || '';
            const obsFinal = justificativaCompleta.trim() || justificativaCampo.trim() || `Contagem: ${qtdAtual}`;
            
            materiaisParaEnviar.push({
                nome, matricula, data,
                codigo: material.codigo,
                descricao: material.descricao,
                und: material.und,
                qtd: qtdAtual,
                numero_serie: null,
                tombamento: null,
                oleo: null,
                cor: null,
                n_obra: '',
                ativo: 1,
                tipo_material: 'especifico',
                entradas_concreto: entradas,
                obs: obsFinal,
                deposito: depositoAtual
            });
            console.log(`✅ Específico ${codigo} adicionado para envio. QTD: ${qtdAtual}, Justificativa: ${obsFinal}`);
        }
    });
});

CONTAGEM.coletar.push(ctx => {
    const { nome, matricula, data, materiaisParaEnviar } = ctx;
    // MEDIDORES
    let medidorItems = document.querySelectorAll('.medidor-item');
    
    if (medidorItems.length === 0) {
        const tabAtiva = document.querySelector('.tab-principal-content.active');
        if (tabAtiva) {
            medidorItems = tabAtiva.querySelectorAll('.medidor-item');
        }
    }
    
    medidorItems.forEach((item) => {
        const index = parseInt(item.dataset.index);
        if (isNaN(index)) return;
        
        const idUnico = `medidores-${index}`;
        let qtdInput = document.getElementById(`qtd-${idUnico}`);
        
        if (!qtdInput) {
            qtdInput = item.querySelector('.input-qtd');
        }
        
        if (!qtdInput) return;
        
        if (qtdInput.value === '' || qtdInput.value === null || qtdInput.value === undefined || qtdInput.value.trim() === '') {
            return;
        }
        
        const qtdAtual = parseFloat(qtdInput.value);
        if (isNaN(qtdAtual)) return;
        
        const codigo = item.dataset.codigo;
        
        if (!itemFoiModificado(qtdInput, item)) {
            console.log(`⏭️ Medidor ${codigo} não foi modificado - pulando`);
            return;
        }
        
        const idRegistro = item.dataset.id || null;
        const existeNoBanco = idRegistro && idRegistro !== 'null' && idRegistro !== '' && idRegistro !== null;
        
        if (!existeNoBanco) {
            console.log(`✅ Medidor ${codigo} - novo item, considerando QTD=${qtdAtual} como modificação`);
        } else {
            const qtdAnteriorInput = item.querySelector('.input-qtd-anterior');
            const qtdAnterior = parseFloat(qtdAnteriorInput?.value) || 0;
            
            if (qtdAtual === qtdAnterior) {
                console.log(`⏭️ Medidor ${codigo} - QTD não mudou, pulando`);
                return;
            }
        }
        
        console.log(`✅ Medidor ${codigo} - ${existeNoBanco ? 'modificado' : 'novo'} (QTD: ${qtdAtual})`);
        
        const materiaisDaCategoria = materiaisPorCategoria['medidores'] || [];
        const material = materiaisDaCategoria.find(m => m.codigo === codigo);
        
        if (material) {
            let justificativaCampo = '';
            const justificativaInput = document.getElementById(`justificativa-${idUnico}`);
            if (justificativaInput) {
                justificativaCampo = justificativaInput.value || '';
            }
            
            if (!justificativaCampo) {
                const jInput = item.querySelector('.input-justificativa');
                if (jInput) {
                    justificativaCampo = jInput.value || '';
                }
            }
            
            const obsFinal = justificativaCampo.trim() || `Contagem: ${qtdAtual}`;
            
            materiaisParaEnviar.push({
                nome, matricula, data,
                codigo: material.codigo,
                descricao: material.descricao,
                und: material.und,
                qtd: qtdAtual,
                numero_serie: null,
                tombamento: null,
                oleo: null,
                cor: null,
                n_obra: '',
                ativo: 1,
                tipo_material: 'medidor',
                entradas_concreto: [],
                obs: obsFinal,
                deposito: depositoAtual
            });
            console.log(`✅ Medidor ${codigo} ADICIONADO para envio. QTD: ${qtdAtual}`);
        }
    });
});


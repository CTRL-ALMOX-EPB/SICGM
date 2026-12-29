// ============================================
// Contagem — bobinas (externas na diária, internas na semanal). Carregado pela diária e pela semanal.
// (dividido de contagem-diaria.js; as funções são globais para os onclick do HTML)
// ============================================

function carregarBobinasExternasPorDepositoComManuais(deposito) {
    console.log(`🔍 Carregando bobinas EXTERNAS do depósito ${deposito} (incluindo manuais)`);
    
    const bobinasDoBanco = todosRegistrosDB.filter(item => {
        const isBobina = item.tipo_material === 'bobina_externa' || 
                         item.tipo_material === 'bobina';
        const isAtivo = item.ativo === 1 || item.ativo === true;
        const isDeposito = item.deposito === deposito;
        return isBobina && isAtivo && isDeposito;
    });
    
    const bobinasManuaisFiltradas = bobinasExternasManuais.filter(b => {
        const isNew = b.isNew === true || b.id === null || b.id === 'null' || b.id === '' || b.id === undefined;
        const isDeposito = b.deposito === deposito;
        const isAtivo = b.ativo !== false;
        return isNew && isDeposito && isAtivo;
    });
    
    const bobinasManuaisFormatadas = bobinasManuaisFiltradas.map(item => ({
        codigo: item.codigo || '',
        descricao: item.descricao || '',
        und: item.und || '',
        tombamento: item.tombamento || '',
        ativo: true,
        tipo_material: 'bobina_externa',
        id: item.id || null,
        numero_serie: null,
        oleo: null,
        cor: null,
        _qtd: item._qtd || '',
        _n_obra: item._n_obra || '',
        _data: item._data || '',
        _created_at: item._created_at || '',
        _jaRegistrado: false,
        deposito: item.deposito || deposito,
        isNew: true
    }));
    
    const bobinasBancoFormatadas = bobinasDoBanco.map(item => ({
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
        deposito: item.deposito || deposito,
        isNew: false
    }));
    
    const todasBobinas = [...bobinasManuaisFormatadas, ...bobinasBancoFormatadas];
    console.log(`🧵 Bobinas EXTERNAS ATIVAS para depósito ${deposito}: ${todasBobinas.length} (${bobinasManuaisFormatadas.length} novas, ${bobinasBancoFormatadas.length} do banco)`);
    
    return todasBobinas;
}

function carregarBobinasInternasPorDepositoComManuais(deposito) {
    console.log(`🔍 Carregando bobinas INTERNAS do depósito ${deposito} (incluindo manuais)`);
    
    const bobinasDoBanco = todosRegistrosDB.filter(item => {
        const isBobina = item.tipo_material === 'bobina_interna';
        const isAtivo = item.ativo === 1 || item.ativo === true;
        const isDeposito = item.deposito === deposito;
        return isBobina && isAtivo && isDeposito;
    });
    
    const bobinasManuaisFiltradas = bobinasInternasManuais.filter(b => {
        const isNew = b.isNew === true || b.id === null || b.id === 'null' || b.id === '' || b.id === undefined;
        const isDeposito = b.deposito === deposito;
        const isAtivo = b.ativo !== false;
        return isNew && isDeposito && isAtivo;
    });
    
    const bobinasManuaisFormatadas = bobinasManuaisFiltradas.map(item => ({
        codigo: item.codigo || '',
        descricao: item.descricao || '',
        und: item.und || '',
        tombamento: item.tombamento || '',
        ativo: true,
        tipo_material: 'bobina_interna',
        id: item.id || null,
        numero_serie: null,
        oleo: null,
        cor: null,
        _qtd: item._qtd || '',
        _n_obra: item._n_obra || '',
        _data: item._data || '',
        _created_at: item._created_at || '',
        _jaRegistrado: false,
        deposito: item.deposito || deposito,
        isNew: true
    }));
    
    const bobinasBancoFormatadas = bobinasDoBanco.map(item => ({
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
        deposito: item.deposito || deposito,
        isNew: false
    }));
    
    const todasBobinas = [...bobinasManuaisFormatadas, ...bobinasBancoFormatadas];
    console.log(`🧶 Bobinas INTERNAS ATIVAS para depósito ${deposito}: ${todasBobinas.length} (${bobinasManuaisFormatadas.length} novas, ${bobinasBancoFormatadas.length} do banco)`);
    
    return todasBobinas;
}

// ============================================
// RENDERIZAR BOBINAS EXTERNAS E INTERNAS
// ============================================

function renderizarBobinasExternas(materiais) {
    return renderizarBobinasGenerico(materiais, 'bobina_externa', 'Bobina Externa', 'bobina');
}

function renderizarBobinasInternas(materiais) {
    return renderizarBobinasGenerico(materiais, 'bobina_interna', 'Bobina Interna', 'bobina_interna');
}

// ============================================
// RENDERIZAR BOBINAS GENÉRICO
// ============================================

function renderizarBobinasGenerico(materiais, tipoMaterial, nomeExibicao, tipoDb) {
    let html = '';
    
    const isInterna = tipoMaterial === 'bobina_interna';
    const prefixo = isInterna ? 'bobina-interna' : 'bobina-externa';
    const classeItem = isInterna ? 'bobina-interna-item' : 'bobina-externa-item';
    const classeContainer = isInterna ? 'bobinas-internas-container' : 'bobinas-externas-container';
    const funcaoAdicionar = isInterna ? 'adicionarBobinaInterna' : 'adicionarBobinaExterna';
    const funcaoRemover = isInterna ? 'removerBobinaInterna' : 'removerBobinaExterna';
    const funcaoValidar = isInterna ? 'validarCodigoBobinaInterna' : 'validarCodigoBobinaExterna';
    const funcaoVerificarNObra = isInterna ? 'verificarNObraBobinaInterna' : 'verificarNObraBobinaExterna';
    const funcaoAbrirModal = isInterna ? `abrirModalBaixa('bobina-interna'` : `abrirModalBaixa('bobina-externa'`;
    const listaManuais = isInterna ? bobinasInternasManuais : bobinasExternasManuais;
    const contadorAtualizar = isInterna ? atualizarContadorBobinasInternas : atualizarContadorBobinasExternas;
    
    html += `
            <div style="display: flex; justify-content: flex-end; margin-bottom: 15px;">
                <button type="button" class="btn-add-material" onclick="${funcaoAdicionar}()" style="margin-top: 0;">
                    + Adicionar Nova ${nomeExibicao}
                </button>
            </div>
        `;
    
    html += `<div id="${classeContainer}">`;
    
    const bobinasAtivas = materiais.filter(b => {
        return b.ativo !== false && b.tipo_material === tipoMaterial;
    });
    
    if (bobinasAtivas.length === 0) {
        html += `<div id="${prefixo}-vazio" style="text-align: center; padding: 20px; color: #A0AEC0;">
                <p style="font-size: 2em;">📭</p>
                <p>Nenhuma ${nomeExibicao.toLowerCase()} cadastrada. Adicione uma nova abaixo.</p>
            </div>`;
    }
    
    bobinasAtivas.forEach((material, index) => {
        const idUnico = `${prefixo}-${index}`;
        const codigoBobina = material.codigo || '';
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
        const dataId = idRegistro || '';
        
        html += `
                <div class="material-item ${classeItem} ${itemBloqueado} ${jaRegistrado ? 'item-registrado' : ''} ${estaBaixado ? 'item-baixado' : ''}" 
                     data-codigo="${codigoBobina}" 
                     data-categoria="${isInterna ? 'bobinas_internas' : 'bobinas_externas'}" 
                     data-tipo="${tipoMaterial}" 
                     data-id="${dataId}"
                     data-tombamento="${material.tombamento || ''}"
                     data-index="${idx}"
                     data-ja-registrado="${jaRegistrado}"
                     data-ativo="${material.ativo !== false ? '1' : '0'}">
                    <div class="material-header">
                        <span class="material-number">${nomeExibicao} #${idx + 1}</span>
                        <div class="trafo-header-actions">
                            ${existeNoBanco ? `
                            <button type="button" 
                                class="btn-dar-baixa" 
                                onclick="${funcaoAbrirModal}, ${idx}, '${tipoMaterial}')"
                                ${botaoBaixaDesabilitado ? 'disabled' : ''}
                                ${estaBaixado ? 'style="opacity:0.5;cursor:not-allowed;"' : ''}>
                                ${estaBaixado ? '🔴 Baixado' : '🔴 Dar baixa'}
                            </button>
                            ` : `
                            <button type="button" 
                                class="btn-remover-trafo-x" 
                                data-index="${idx}"
                                onclick="${funcaoRemover}(${idx})"
                                title="Remover esta ${nomeExibicao.toLowerCase()}">
                                ✕
                            </button>
                            `}
                            ${jaRegistrado ? `<span class="badge-registrado ${estaBaixado ? 'baixado' : ''}">${estaBaixado ? '🔴 Baixado' : '✅ Registrado'}</span>` : ''}
                        </div>
                    </div>
                    
                    <div class="material-row">
                        <div class="material-field">
                            <label>Código *</label>
                            <input type="text" id="${prefixo}-codigo-${idx}" value="${codigoBobina}" 
                                placeholder="Código" class="input-trafo" required
                                ${temDescricao ? 'readonly' : ''}
                                onchange="${funcaoValidar}(${idx}, this.value)">
                            <div id="${prefixo}-codigo-status-${idx}" class="codigo-status"></div>
                        </div>
                        <div class="material-field">
                            <label>Descrição *</label>
                            <input type="text" id="${prefixo}-descricao-${idx}" value="${material.descricao || ''}" 
                                placeholder="Descrição" class="input-descricao" 
                                ${temDescricao ? 'readonly' : ''} required>
                        </div>
                        <div class="material-field">
                            <label>UND *</label>
                            <input type="text" id="${prefixo}-und-${idx}" value="${material.und || ''}" 
                                placeholder="UND" class="input-readonly" 
                                ${temDescricao ? 'readonly' : ''} required>
                        </div>
                    </div>
                    
                    <div class="material-row material-row-extras">
                        <div class="material-field">
                            <label>Tombamento *</label>
                            <input type="text" id="${prefixo}-tombamento-${idx}" value="${material.tombamento || ''}" 
                                placeholder="Tombamento" class="input-extra ${lockedClass}" 
                                ${readonlyAttr} required>
                        </div>
                    </div>
                    
                    <div class="material-row material-row-qtd">
                        <div class="material-field">
                            <label>QTD *</label>
                            <input type="number" id="qtd-${idUnico}" step="0.01" min="0" placeholder="0.00" 
                                class="input-qtd ${lockedClass}" value="${qtdSalva}" 
                                ${readonlyAttr}
                                onchange="calcularDiferencaBobinaGenerica('${idUnico}', '${codigoBobina}', '${tipoMaterial}')"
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
                                ${existeNoBanco ? `oninput="${funcaoVerificarNObra}(${idx})"` : ''}>
                        </div>
                    </div>
                    
                    ${existeNoBanco ? `
                    <div id="alerta-baixa-${prefixo}-${idx}" class="alerta-baixa" style="display: none;">
                        ⚠️ Para dar baixa, preencha o Nº da Obra.
                    </div>
                    ` : ''}
                </div>
            `;
    });
    
    html += `</div>`;
    
    html += `
            <button type="button" id="btn-add-${prefixo}" class="btn-add-material" onclick="${funcaoAdicionar}()">
                + Adicionar Nova ${nomeExibicao}
            </button>
        `;
    
    setTimeout(() => {
        const items = document.querySelectorAll(`.${classeItem}`);
        items.forEach((item) => {
            const codigo = item.dataset.codigo;
            const tombamento = item.dataset.tombamento || '';
            const index = item.dataset.index;
            if (codigo) {
                const idUnico = `${prefixo}-${index}`;
                buscarQuantidadeAnterior(codigo, idUnico, tombamento, tipoMaterial);
            }
        });
    }, 200);
    
    return html;
}

// ============================================
// FUNÇÕES DE BOBINAS EXTERNAS
// ============================================

function adicionarBobinaExterna() {
    console.log('🧵 Função adicionarBobinaExterna chamada - Depósito atual:', depositoAtual);
    adicionarBobinaGenerica('externa');
}

function removerBobinaExterna(index) {
    removerBobinaGenerica(index, 'externa');
}

function validarCodigoBobinaExterna(index, codigo) {
    validarCodigoBobinaGenerica(index, codigo, 'externa');
}

function verificarNObraBobinaExterna(index) {
    verificarNObraBobinaGenerica(index, 'externa');
}

function atualizarContadorBobinasExternas() {
    const btnBobina = document.querySelector('.tab-btn[data-categoria="bobinas_externas"] .tab-contador');
    if (btnBobina) {
        const ativas = bobinasExternasManuais.filter(b => {
            return b.ativo !== false && b.tipo_material === 'bobina_externa';
        });
        btnBobina.textContent = ativas.length;
    }
}

// ============================================
// FUNÇÕES DE BOBINAS INTERNAS
// ============================================

function adicionarBobinaInterna() {
    console.log('🧶 Função adicionarBobinaInterna chamada - Depósito atual:', depositoAtual);
    adicionarBobinaGenerica('interna');
}

function removerBobinaInterna(index) {
    removerBobinaGenerica(index, 'interna');
}

function validarCodigoBobinaInterna(index, codigo) {
    validarCodigoBobinaGenerica(index, codigo, 'interna');
}

function verificarNObraBobinaInterna(index) {
    verificarNObraBobinaGenerica(index, 'interna');
}

function atualizarContadorBobinasInternas() {
    const btnBobina = document.querySelector('.tab-btn[data-categoria="bobinas_internas"] .tab-contador');
    if (btnBobina) {
        const ativas = bobinasInternasManuais.filter(b => {
            return b.ativo !== false && b.tipo_material === 'bobina_interna';
        });
        btnBobina.textContent = ativas.length;
    }
}

// ============================================
// FUNÇÕES GENÉRICAS DE BOBINAS
// ============================================

function adicionarBobinaGenerica(tipo) {
    const isInterna = tipo === 'interna';
    const tipoMaterial = isInterna ? 'bobina_interna' : 'bobina_externa';
    const listaManuais = isInterna ? bobinasInternasManuais : bobinasExternasManuais;
    const nomeExibicao = isInterna ? 'Bobina Interna' : 'Bobina Externa';
    const contadorAtualizar = isInterna ? atualizarContadorBobinasInternas : atualizarContadorBobinasExternas;
    
    salvarDadosBobinasGenericas(tipo);
    
    const novaBobina = {
        codigo: '',
        descricao: '',
        und: '',
        tombamento: '',
        ativo: true,
        isNew: true,
        _qtd: '',
        _n_obra: '',
        tipo_material: tipoMaterial,
        numero_serie: null,
        oleo: null,
        cor: null,
        id: null,
        _jaRegistrado: false,
        deposito: depositoAtual
    };
    
    listaManuais.unshift(novaBobina);
    materiaisPorCategoria[isInterna ? 'bobinas_internas' : 'bobinas_externas'] = listaManuais;
    
    recarregarAbaAtual();
    contadorAtualizar();
    
    buscarProximoTombamentoBobina(tipo).then(proximoNumero => {
        if (proximoNumero !== null) {
            listaManuais[0].tombamento = proximoNumero.toString();
            
            const prefixo = isInterna ? 'bobina-interna' : 'bobina-externa';
            const tombamentoInput = document.getElementById(`${prefixo}-tombamento-0`);
            if (tombamentoInput) {
                tombamentoInput.value = proximoNumero.toString();
                tombamentoInput.style.borderColor = '#48BB78';
                tombamentoInput.style.backgroundColor = '#F0FFF4';
                setTimeout(() => {
                    tombamentoInput.style.borderColor = '';
                    tombamentoInput.style.backgroundColor = '';
                }, 2000);
            }
            console.log(`📝 Tombamento preenchido para ${nomeExibicao}: ${proximoNumero}`);
        } else {
            console.warn(`⚠️ Não foi possível buscar o próximo tombamento para ${nomeExibicao}.`);
        }
    });
    
    setTimeout(() => {
        const tabAtiva = document.querySelector('.tab-content.active');
        if (tabAtiva) {
            const seletor = isInterna ? '.bobina-interna-item:first-child' : '.bobina-externa-item:first-child';
            const primeiroItem = tabAtiva.querySelector(seletor);
            if (primeiroItem) {
                primeiroItem.scrollIntoView({ behavior: 'smooth', block: 'center' });
                const prefixo = isInterna ? 'bobina-interna' : 'bobina-externa';
                const novoCodigoInput = primeiroItem.querySelector(`#${prefixo}-codigo-0`);
                if (novoCodigoInput) {
                    setTimeout(() => novoCodigoInput.focus(), 300);
                }
            }
        }
    }, 200);
}

function removerBobinaGenerica(index, tipo) {
    const isInterna = tipo === 'interna';
    const listaManuais = isInterna ? bobinasInternasManuais : bobinasExternasManuais;
    const nomeExibicao = isInterna ? 'Bobina Interna' : 'Bobina Externa';
    
    const bobina = listaManuais[index];
    const codigo = bobina?.codigo || '';
    const idRegistro = bobina?.id || null;
    
    if (idRegistro && idRegistro !== 'null' && idRegistro !== null) {
        mostrarToast(`❌ Esta ${nomeExibicao} já está registrada no banco de dados e não pode ser removida. Use a opção "Dar baixa" para desativá-la.`, 'erro');
        return;
    }
    
    if (codigo && codigosExistentesDB.has(codigo)) {
        mostrarToast(`❌ Esta ${nomeExibicao} já está registrada no banco de dados e não pode ser removida. Use a opção "Dar baixa" para desativá-la.`, 'erro');
        return;
    }
    
    if (confirm(`Tem certeza que deseja remover esta ${nomeExibicao}? Esta ação não pode ser desfeita.`)) {
        listaManuais.splice(index, 1);
        materiaisPorCategoria[isInterna ? 'bobinas_internas' : 'bobinas_externas'] = listaManuais;
        
        const tabId = isInterna ? 'tab-semanal-bobinas_internas' : 'tab-diaria-bobinas_externas';
        const tabBobinas = document.getElementById(tabId);
        if (tabBobinas) {
            if (isInterna) {
                tabBobinas.innerHTML = renderizarBobinasInternas(listaManuais);
                atualizarContadorBobinasInternas();
            } else {
                tabBobinas.innerHTML = renderizarBobinasExternas(listaManuais);
                atualizarContadorBobinasExternas();
            }
        }
        
        mostrarToast(`✅ ${nomeExibicao} removida com sucesso!`, 'sucesso');
    }
}

function validarCodigoBobinaGenerica(index, codigo, tipo) {
    const isInterna = tipo === 'interna';
    const prefixo = isInterna ? 'bobina-interna' : 'bobina-externa';
    const listaManuais = isInterna ? bobinasInternasManuais : bobinasExternasManuais;
    const categoria = isInterna ? 'bobinas_internas' : 'bobinas_externas';
    
    const statusDiv = document.getElementById(`${prefixo}-codigo-status-${index}`);
    const descricaoInput = document.getElementById(`${prefixo}-descricao-${index}`);
    const undInput = document.getElementById(`${prefixo}-und-${index}`);
    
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
        if (listaManuais[index]) {
            listaManuais[index].codigo = '';
            listaManuais[index].descricao = '';
            listaManuais[index].und = '';
        }
        return;
    }
    
    const validacao = validarCodigoPorCategoria(codigo.trim(), categoria);
    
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
        if (listaManuais[index]) {
            listaManuais[index].codigo = '';
            listaManuais[index].descricao = '';
            listaManuais[index].und = '';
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
        
        if (listaManuais[index]) {
            listaManuais[index].codigo = codigo.trim();
            listaManuais[index].descricao = dados.descricao;
            listaManuais[index].und = dados.und;
            listaManuais[index].tipo_material = isInterna ? 'bobina_interna' : 'bobina_externa';
        }
        
        if (statusDiv) {
            statusDiv.innerHTML = '✅ Código válido para bobina (CABO ou CORDOALHA)';
            statusDiv.className = 'codigo-status codigo-ok';
        }
        
        const tombamento = listaManuais[index]?.tombamento || '';
        buscarQuantidadeAnterior(codigo.trim(), `${prefixo}-${index}`, tombamento, isInterna ? 'bobina_interna' : 'bobina_externa');
        
    } else {
        if (descricaoInput) {
            descricaoInput.value = '';
            descricaoInput.removeAttribute('readonly');
        }
        if (undInput) {
            undInput.value = '';
            undInput.removeAttribute('readonly');
        }
        
        if (listaManuais[index]) {
            listaManuais[index].codigo = codigo.trim();
            listaManuais[index].descricao = '';
            listaManuais[index].und = '';
            listaManuais[index].tipo_material = isInterna ? 'bobina_interna' : 'bobina_externa';
        }
        
        if (statusDiv) {
            statusDiv.innerHTML = '❌ Código não encontrado na base de dados';
            statusDiv.className = 'codigo-status codigo-erro';
        }
    }
}

function verificarNObraBobinaGenerica(index, tipo) {
    const isInterna = tipo === 'interna';
    const prefixo = isInterna ? 'bobina-interna' : 'bobina-externa';
    const nObraInput = document.getElementById(`n-obra-${prefixo}-${index}`);
    const alertaDiv = document.getElementById(`alerta-baixa-${prefixo}-${index}`);
    
    if (nObraInput && nObraInput.value.trim()) {
        if (alertaDiv) alertaDiv.style.display = 'none';
        nObraInput.classList.remove('input-error');
    }
}

function calcularDiferencaBobinaGenerica(idUnico, codigo, tipoMaterial) {
    calcularDiferenca(idUnico, codigo);
}

function salvarDadosBobinasGenericas(tipo) {
    const isInterna = tipo === 'interna';
    const prefixo = isInterna ? 'bobina-interna' : 'bobina-externa';
    const listaManuais = isInterna ? bobinasInternasManuais : bobinasExternasManuais;
    const seletor = isInterna ? '.bobina-interna-item' : '.bobina-externa-item';
    
    const bobinaItems = document.querySelectorAll(seletor);
    bobinaItems.forEach((item) => {
        const index = parseInt(item.dataset.index);
        if (isNaN(index) || index < 0 || index >= listaManuais.length) {
            return;
        }
        
        const codigo = document.getElementById(`${prefixo}-codigo-${index}`)?.value || '';
        const descricao = document.getElementById(`${prefixo}-descricao-${index}`)?.value || '';
        const und = document.getElementById(`${prefixo}-und-${index}`)?.value || '';
        const tombamento = document.getElementById(`${prefixo}-tombamento-${index}`)?.value || '';
        const qtd = document.getElementById(`qtd-${prefixo}-${index}`)?.value || '';
        const nObra = document.getElementById(`n-obra-${prefixo}-${index}`)?.value || '';
        
        listaManuais[index].codigo = codigo;
        listaManuais[index].descricao = descricao;
        listaManuais[index].und = und;
        listaManuais[index].tombamento = tombamento;
        listaManuais[index]._qtd = qtd;
        listaManuais[index]._n_obra = nObra;
        listaManuais[index].tipo_material = isInterna ? 'bobina_interna' : 'bobina_externa';
        listaManuais[index].id = item.dataset.id || null;
        listaManuais[index].deposito = item.dataset.deposito || depositoAtual;
        listaManuais[index].ativo = item.dataset.ativo !== '0';
    });
}

function validarBobinaGenericaCompleta(index, tipo) {
    const isInterna = tipo === 'interna';
    const prefixo = isInterna ? 'bobina-interna' : 'bobina-externa';
    const qtdInput = document.getElementById(`qtd-${prefixo}-${index}`);
    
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
    
    const codigo = document.getElementById(`${prefixo}-codigo-${index}`)?.value || '';
    const descricao = document.getElementById(`${prefixo}-descricao-${index}`)?.value || '';
    const und = document.getElementById(`${prefixo}-und-${index}`)?.value || '';
    const tombamento = document.getElementById(`${prefixo}-tombamento-${index}`)?.value || '';
    
    if (isInterna) {
        return true;
    }
    
    if (!codigo || !descricao || !und || !tombamento) {
        return false;
    }
    
    return true;
}

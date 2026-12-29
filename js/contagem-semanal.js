// ============================================
// Contagem Semanal — miscelâneas e bobinas internas.
// (dividido de contagem-diaria.js; as funções são globais para os onclick do HTML)
// ============================================

// ============================================
// RENDERIZAR MISCELÂNEAS
// ============================================

function renderizarMiscelaneas(materiais) {
    if (materiais.length === 0) {
        return `<div style="text-align: center; padding: 30px; color: #A0AEC0;">
                <p style="font-size: 2em;">📦</p>
                <p>Nenhum material miscelânea encontrado</p>
            </div>`;
    }
    
    let html = '';
    const tipoMaterial = 'miscelanea';
    
    materiais.forEach((material, index) => {
        const idUnico = `miscelaneas-${index}`;
        
        html += `
                <div class="material-item miscelanea-item" 
                     data-codigo="${material.codigo}" 
                     data-categoria="miscelaneas" 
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
                                onchange="calcularDiferencaMiscelanea('${idUnico}', '${material.codigo}')"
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
                            <label>Entradas de Miscelânea</label>
                            <button type="button" class="btn-add-concreto-entrada" onclick="adicionarEntradaMiscelanea('${idUnico}')">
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
            buscarQuantidadeAnterior(material.codigo, `miscelaneas-${index}`, null, 'miscelanea');
            const idUnico = `miscelaneas-${index}`;
            adicionarEntradaMiscelanea(idUnico);
        });
    }, 100);
    
    return html;
}

// ============================================
// FUNÇÕES PARA MISCELÂNEAS E ESPECÍFICOS
// ============================================

function adicionarEntradaMiscelanea(idUnico) {
    const listDiv = document.getElementById(`concreto-entradas-list-${idUnico}`);
    if (!listDiv) return;
    
    const entradaId = `entrada-misc-${idUnico}-${Date.now()}`;
    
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

function calcularDiferencaMiscelanea(idUnico, codigo) {
    calcularDiferenca(idUnico, codigo);
    setTimeout(() => {
        atualizarTotalConcreto(idUnico);
    }, 100);
}

// ---- envio: o que esta contagem salva, valida e coleta
CONTAGEM.preparar.push(() => salvarDadosBobinasGenericas('interna'));

CONTAGEM.validar.push(() => {
    // VALIDAÇÕES - BOBINAS INTERNAS (NÃO BLOQUEIA, SÓ AVISA)
    const bobinaInternaItems = document.querySelectorAll('.bobina-interna-item');
    let bobinaInternaIncompleta = false;
    bobinaInternaItems.forEach((item) => {
        const index = parseInt(item.dataset.index);
        if (isNaN(index)) return;
        if (item.dataset.jaRegistrado === 'true') return;
        
        const qtdInput = document.getElementById(`qtd-bobina-interna-${index}`);
        if (!qtdInput || qtdInput.value === '' || qtdInput.value === null || qtdInput.value === undefined) return;
        
        const qtd = parseFloat(qtdInput.value);
        if (isNaN(qtd)) return;
        
        if (qtd === 0) return;
        
        if (!validarBobinaGenericaCompleta(index, 'interna')) {
            bobinaInternaIncompleta = true;
            item.style.borderColor = '#ED8936';
            item.style.borderWidth = '1px';
            item.style.borderStyle = 'dashed';
        }
    });
    
    if (bobinaInternaIncompleta) {
        mostrarToast('⚠️ Algumas bobinas internas estão incompletas. O envio será realizado mesmo assim.', 'aviso');
    }
});

CONTAGEM.coletar.push(ctx => {
    const { nome, matricula, data, materiaisParaEnviar } = ctx;
    const bobinaInternaItems = document.querySelectorAll('.bobina-interna-item');
    // BOBINAS INTERNAS
    bobinaInternaItems.forEach((item) => {
        const index = parseInt(item.dataset.index);
        if (isNaN(index)) return;
        if (item.dataset.jaRegistrado === 'true') return;
        
        const qtdInput = document.getElementById(`qtd-bobina-interna-${index}`);
        if (!qtdInput) return;
        if (qtdInput.value === '' || qtdInput.value === null || qtdInput.value === undefined) return;
        
        const qtdAtual = parseFloat(qtdInput.value) || 0;
        
        if (!itemFoiModificado(qtdInput, item)) {
            console.log(`⏭️ Bobina Interna #${index} não foi modificada - pulando`);
            return;
        }
        
        const qtdAnteriorInput = item.querySelector('.input-qtd-anterior');
        const qtdAnterior = parseFloat(qtdAnteriorInput?.value) || 0;
        
        if (quantidadeMenorQueAnterior(qtdAtual, qtdAnterior)) {
            ctx.temQuantidadeMenor = true;
            mostrarToast(`⚠️ Bobina Interna #${index + 1}: Quantidade (${qtdAtual}) é menor que a contagem anterior (${qtdAnterior}). Confirme se deseja continuar.`, 'aviso');
            item.style.borderColor = '#ED8936';
            item.style.borderWidth = '2px';
            item.style.borderStyle = 'solid';
            return;
        }
        
        const codigoBobina = document.getElementById(`bobina-interna-codigo-${index}`)?.value || '';
        const tombamentoBobina = document.getElementById(`bobina-interna-tombamento-${index}`)?.value || '';
        
        // BOBINAS INTERNAS NÃO VERIFICAM DUPLICATA
        
        const descricaoBobina = document.getElementById(`bobina-interna-descricao-${index}`)?.value || '';
        const undBobina = document.getElementById(`bobina-interna-und-${index}`)?.value || '';
        const nObra = document.getElementById(`n-obra-bobina-interna-${index}`)?.value || '';
        
        if (qtdAtual > 0) {
            const validacao = validarCodigoPorCategoria(codigoBobina, 'bobinas_internas');
            if (!validacao.valido) {
                mostrarToast('❌ Bobina Interna #' + (parseInt(index) + 1) + ': ' + validacao.motivo, 'erro');
                const codigoInput = document.getElementById(`bobina-interna-codigo-${index}`);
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
                mostrarToast('❌ O código "' + codigoBobina + '" da Bobina Interna #' + (parseInt(index) + 1) + ' não foi encontrado na base de dados!', 'erro');
                const codigoInput = document.getElementById(`bobina-interna-codigo-${index}`);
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
            n_obra: nObra || `Contagem semanal - ${nome}`,
            ativo: 1,
            tipo_material: 'bobina_interna',
            deposito: depositoAtual
        });
    });
});

CONTAGEM.coletar.push(ctx => {
    const { nome, matricula, data, materiaisParaEnviar } = ctx;
    // MISCELÂNEAS
    const miscelaneaItems = document.querySelectorAll('.miscelanea-item');
    miscelaneaItems.forEach((item) => {
        const index = parseInt(item.dataset.index);
        if (isNaN(index)) return;
        
        const idUnico = `miscelaneas-${index}`;
        let qtdInput = document.getElementById(`qtd-${idUnico}`);
        
        if (!qtdInput) {
            qtdInput = item.querySelector('.input-qtd');
        }
        
        if (!qtdInput) {
            console.log(`⏭️ Miscelânea #${index} - input não encontrado`);
            return;
        }
        
        if (qtdInput.value === '' || qtdInput.value === null || qtdInput.value === undefined) {
            console.log(`⏭️ Miscelânea #${index} - campo vazio, pulando`);
            return;
        }
        
        const qtdAtual = parseFloat(qtdInput.value) || 0;
        const codigo = item.dataset.codigo;
        
        const foiModificado = itemFoiModificado(qtdInput, item);
        
        const qtdAnteriorInput = item.querySelector('.input-qtd-anterior');
        const qtdAnterior = parseFloat(qtdAnteriorInput?.value) || 0;
        const naoTemRegistroAnterior = qtdAnterior === 0 && qtdAtual > 0;
        const itemNaoExisteNoBanco = !item.dataset.id || item.dataset.id === 'null' || item.dataset.id === '';
        
        if (!foiModificado && !naoTemRegistroAnterior && !itemNaoExisteNoBanco) {
            console.log(`⏭️ Miscelânea ${codigo} não foi modificado - pulando`);
            return;
        }
        
        if (qtdAtual === 0 && itemNaoExisteNoBanco) {
            console.log(`⏭️ Miscelânea ${codigo} - QTD=0 e não existe no banco, pulando`);
            return;
        }
        
        if (qtdAtual === 0 && !itemNaoExisteNoBanco) {
            if (qtdAtual === qtdAnterior) {
                console.log(`⏭️ Miscelânea ${codigo} - QTD=0 e igual à anterior, pulando`);
                return;
            }
        }
        
        console.log(`✅ Miscelânea ${codigo} - SERÁ ENVIADA (QTD: ${qtdAtual}, Primeira contagem: ${naoTemRegistroAnterior || itemNaoExisteNoBanco})`);
        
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
        
        const materiaisDaCategoria = materiaisPorCategoria['miscelaneas'] || [];
        let material = materiaisDaCategoria.find(m => m.codigo === codigo);
        
        if (!material && posicaoEstoque && posicaoEstoque[codigo]) {
            const est = posicaoEstoque[codigo];
            material = {
                codigo: est.codigo,
                descricao: est.descricao || codigo,
                und: est.unidade || 'UN'
            };
            console.log(`📦 Miscelânea ${codigo} - material encontrado na posição de estoque`);
        }
        
        if (!material) {
            material = buscarDadosCodigo(codigo);
        }
        
        if (!material) {
            const descricaoInput = item.querySelector('.input-descricao');
            const undInput = item.querySelector('.input-readonly:not(.input-qtd-anterior)');
            material = {
                codigo: codigo,
                descricao: descricaoInput ? descricaoInput.value : codigo,
                und: undInput ? undInput.value : 'UN'
            };
            console.log(`📦 Miscelânea ${codigo} - usando dados do formulário como fallback`);
        }
        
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
                tipo_material: 'miscelanea',
                entradas_concreto: entradas,
                obs: obsFinal,
                deposito: depositoAtual
            });
            console.log(`✅ Miscelânea ${codigo} ADICIONADO para envio. QTD: ${qtdAtual}, Justificativa: ${obsFinal}`);
        } else {
            console.warn(`⚠️ Miscelânea ${codigo} - material não encontrado em lugar nenhum!`);
        }
    });
});


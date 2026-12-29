// ============================================
// Contagem Rotativa — laços, alças, parafusos, cabos e miscelâneas 1 e 2.
// (dividido de contagem-diaria.js; as funções são globais para os onclick do HTML)
// ============================================

// ============================================
// FUNÇÕES DE RENDERIZAÇÃO - CATEGORIAS ROTATIVAS
// ============================================

function renderizarCategoriaRotativa(materiais, chave) {
    if (chave === 'lacos' || chave === 'alcas' || 
        chave === 'parafusos' || chave === 'cabos' || chave === 'miscelaneas1' || 
        chave === 'miscelaneas2') {
        return renderizarPredefinidos(materiais, chave);
    }
    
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

// ---- envio: coleta dos itens modificados
CONTAGEM.coletar.push(ctx => {
    const { nome, matricula, data, materiaisParaEnviar } = ctx;
    // CATEGORIAS ROTATIVAS
    const categoriasRotativas = ['lacos', 'alcas', 'parafusos', 'cabos', 'miscelaneas1', 'miscelaneas2'];
    
    for (const chaveRotativa of categoriasRotativas) {
        const itemsRotativos = document.querySelectorAll(`.${chaveRotativa}-item`);
        const tipoMaterial = CATEGORIAS[chaveRotativa]?.tipo_material || chaveRotativa;
        
        itemsRotativos.forEach((item) => {
            const index = parseInt(item.dataset.index);
            if (isNaN(index)) return;
            
            const idUnico = `${chaveRotativa}-${index}`;
            const qtdInput = document.getElementById(`qtd-${idUnico}`);
            if (!qtdInput) return;
            
            if (qtdInput.value === '' || qtdInput.value === null || qtdInput.value === undefined) {
                console.log(`⏭️ ${chaveRotativa} #${index} - campo vazio, pulando`);
                return;
            }
            
            const qtdAtual = parseFloat(qtdInput.value) || 0;
            const codigo = item.dataset.codigo;
            
            if (!itemFoiModificado(qtdInput, item)) {
                console.log(`⏭️ ${chaveRotativa} ${codigo} não foi modificado - pulando`);
                return;
            }
            
            const idRegistro = item.dataset.id || null;
            const existeNoBanco = idRegistro && idRegistro !== 'null' && idRegistro !== '' && idRegistro !== null;
            
            if (qtdAtual === 0 && existeNoBanco) {
                const qtdAnteriorInput = item.querySelector('.input-qtd-anterior');
                const qtdAnterior = parseFloat(qtdAnteriorInput?.value) || 0;
                if (qtdAtual === qtdAnterior) {
                    console.log(`⏭️ ${chaveRotativa} ${codigo} - QTD=0 e já existe no banco, sem alteração - pulando`);
                    return;
                }
            }
            
            console.log(`✅ ${chaveRotativa} ${codigo} - ${existeNoBanco ? 'modificado' : 'novo'} (QTD: ${qtdAtual})`);
            
            const materiaisDaCategoria = materiaisPorCategoria[chaveRotativa] || [];
            const material = materiaisDaCategoria.find(m => m.codigo === codigo);
            
            if (material) {
                const justificativaCampo = document.getElementById(`justificativa-${idUnico}`)?.value || '';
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
                    tipo_material: tipoMaterial,
                    entradas_concreto: [],
                    obs: obsFinal,
                    deposito: depositoAtual
                });
                console.log(`✅ ${chaveRotativa} ${codigo} adicionado para envio. QTD: ${qtdAtual}`);
            }
        });
    }
});


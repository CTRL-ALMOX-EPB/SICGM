// ============================================
// SCRIPT.JS - FUNÇÕES COMPARTILHADAS ENTRE AS TELAS
// Carregado antes dos scripts de cada módulo: uma função definida
// num módulo com o mesmo nome substitui a daqui naquela tela.
// Ir para a home / login: ver CONFIG.goHome() e CONFIG.irParaLogin() em config.js
// ============================================

function irParaTopo() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function irParaFim() {
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
}

function mostrarToast(mensagem, tipo) {
    const toastExistente = document.querySelector('.toast-notificacao');
    if (toastExistente) {
        toastExistente.remove();
    }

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
        sucesso: {
            background: 'linear-gradient(135deg, #48bb78, #38a169)',
            color: '#ffffff',
            borderColor: '#48bb78'
        },
        erro: {
            background: 'linear-gradient(135deg, #fc8181, #e53e3e)',
            color: '#ffffff',
            borderColor: '#fc8181'
        },
        info: {
            background: 'linear-gradient(135deg, #63b3ed, #4299e1)',
            color: '#ffffff',
            borderColor: '#63b3ed'
        },
        aviso: {
            background: 'linear-gradient(135deg, #f6ad55, #ed8936)',
            color: '#ffffff',
            borderColor: '#f6ad55'
        }
    };

    const cor = cores[tipo] || cores.info;
    toast.style.background = cor.background;
    toast.style.color = cor.color;
    toast.style.borderColor = cor.borderColor;

    document.body.appendChild(toast);

    toast.offsetHeight;
    toast.style.transform = 'translateX(0)';

    setTimeout(() => {
        toast.style.transform = 'translateX(120%)';
        setTimeout(() => {
            if (toast.parentNode) {
                toast.remove();
            }
        }, 400);
    }, 4000);

    toast.addEventListener('click', () => {
        toast.style.transform = 'translateX(120%)';
        setTimeout(() => {
            if (toast.parentNode) {
                toast.remove();
            }
        }, 400);
    });
}

function getDataBrasil() {
    const agora = new Date();
    const offsetBrasil = -3;
    const horaUTC = agora.getTime() + (agora.getTimezoneOffset() * 60000);
    const dataBrasil = new Date(horaUTC + (offsetBrasil * 3600000));
    return dataBrasil.toISOString().split('T')[0];
}

function formatarDataHora(dataString) {
    if (!dataString) return '-';
    try {
        const data = new Date(dataString);
        return data.toLocaleString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    } catch {
        return dataString;
    }
}

function formatarData(dataString) {
    if (!dataString) return '';
    const data = new Date(dataString + 'T00:00:00');
    return data.toLocaleDateString('pt-BR');
}

// Arquivos do Siago (programacao_siago.txt): texto entre aspas pode ter TAB e quebra de linha
// Lê TSV do Siago: campo entre aspas pode ter TAB e quebra de linha; "" dentro das aspas = uma aspa
function lerTsvSiago(texto) {
    const linhas = []; let linha = [], campo = '', aspas = false, i = 0;
    const s = String(texto || '').replace(/^\uFEFF/, '');
    while (i < s.length) {
        const c = s[i];
        if (aspas) {
            if (c === '"' && s[i + 1] === '"') { campo += '"'; i += 2; continue; }
            if (c === '"') { aspas = false; i++; continue; }
            campo += c; i++; continue;
        }
        if (c === '"' && campo === '') { aspas = true; i++; continue; }
        if (c === '\t') { linha.push(campo); campo = ''; i++; continue; }
        if (c === '\n' || c === '\r') {
            if (c === '\r' && s[i + 1] === '\n') i++;
            linha.push(campo); campo = '';
            if (linha.length > 1 || linha[0] !== '') linhas.push(linha);
            linha = []; i++; continue;
        }
        campo += c; i++;
    }
    if (campo !== '' || linha.length) { linha.push(campo); linhas.push(linha); }
    return linhas;
}
window.lerTsvSiago = lerTsvSiago;

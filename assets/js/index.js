function copiarTextoBox() {
    const div = document.getElementById('caixa-texto-informativa');
    const texto = div.innerText || div.textContent;
    if (!texto) return;
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(texto).then(() => {
            const btn = document.getElementById('btn-copiar-box');
            const original = btn.textContent;
            btn.textContent = '✅ Copiado!';
            btn.style.backgroundColor = '#4caf50';
            setTimeout(() => {
                btn.textContent = original;
                btn.style.backgroundColor = '';
            }, 1500);
        }).catch(() => fallbackCopy(texto));
    } else {
        fallbackCopy(texto);
    }
}

function fallbackCopy(texto) {
    const textarea = document.createElement('textarea');
    textarea.value = texto;
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.left = '0';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
        document.execCommand('copy');
        const btn = document.getElementById('btn-copiar-box');
        const original = btn.textContent;
        btn.textContent = '✅ Copiado!';
        btn.style.backgroundColor = '#4caf50';
        setTimeout(() => {
            btn.textContent = original;
            btn.style.backgroundColor = '';
        }, 1500);
    } catch (err) {}
    document.body.removeChild(textarea);
}


const btnCopiarBox = document.getElementById('btn-copiar-box');
if (btnCopiarBox) btnCopiarBox.addEventListener('click', copiarTextoBox);
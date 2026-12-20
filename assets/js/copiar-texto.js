function copiarTexto(elementId) {
    let textArea = document.getElementById(elementId);
    textArea.select();
    textArea.setSelectionRange(0, 99999);
    document.execCommand("copy");

    let btn = document.querySelector(`button[data-copiar="${elementId}"]`);
    if (btn) {
        let originalText = btn.innerText;
        btn.innerText = "Copiado!";
        setTimeout(() => { btn.innerText = originalText; }, 2000);
    }

    window.getSelection().removeAllRanges();
}

window.addEventListener('DOMContentLoaded', () => {
    const textareas = document.querySelectorAll('textarea');
    textareas.forEach(ta => {
        ta.style.overflow = 'hidden';
        ta.style.height = 'auto';
        ta.style.height = (ta.scrollHeight + 5) + 'px';

        ta.addEventListener('input', function() {
            this.style.height = 'auto';
            this.style.height = (this.scrollHeight + 5) + 'px';
        });
    });
});


document.querySelectorAll('button[data-copiar]').forEach(btn => {
    btn.addEventListener('click', () => copiarTexto(btn.dataset.copiar));
});
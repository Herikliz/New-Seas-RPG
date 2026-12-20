document.addEventListener('DOMContentLoaded', () => {
    const donos = window.donosDeMeito || {};
    document.querySelectorAll('h4.highlight-text').forEach(titulo => {
        const bloco = titulo.parentElement;
        const dono = donos[titulo.textContent.trim()];
        let status = 'livres';
        if (dono) {
            status = dono.indexOf('PERDIDA') !== -1 ? 'perdidas' : 'ocupadas';
            let el = titulo.nextElementSibling;
            while (el && el.tagName !== 'H4' && el.tagName !== 'HR') {
                const valor = Array.from(el.querySelectorAll('li, p')).concat([el]).find(x => /Valor:/.test(x.textContent) && !x.querySelector('li, p'));
                if (valor) {
                    valor.appendChild(document.createTextNode(' '));
                    const i = document.createElement('i');
                    i.textContent = '(' + dono + ')';
                    valor.appendChild(i);
                    break;
                }
                el = el.nextElementSibling;
            }
        }
        bloco.dataset.status = status;
        bloco.classList.add('meito-entry');
    });

    const filtro = document.getElementById('filter-meito');
    if (!filtro) return;
    filtro.addEventListener('change', function () {
        const tipo = this.value;
        document.querySelectorAll('.meito-entry').forEach(div => {
            const mostrar = tipo === 'todas' || tipo === div.dataset.status;
            div.style.display = mostrar ? '' : 'none';
            const hr = div.nextElementSibling;
            if (hr && hr.tagName === 'HR') hr.style.display = mostrar ? '' : 'none';
        });
        document.querySelectorAll('h2.toggle-title').forEach(titulo => {
            const conteudo = titulo.nextElementSibling;
            if (!conteudo || !conteudo.classList.contains('toggle-content')) return;
            const itens = Array.from(conteudo.querySelectorAll('.meito-entry'));
            if (itens.length === 0) return;
            const visivel = itens.some(x => x.style.display !== 'none');
            titulo.style.display = visivel ? '' : 'none';
            conteudo.style.display = visivel ? '' : 'none';
        });
    });
});
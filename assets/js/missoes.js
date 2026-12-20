document.addEventListener('DOMContentLoaded', () => {
    const select = document.getElementById('org-mission-select');
    const governo = document.getElementById('missions-governo');
    const marinha = document.getElementById('missions-marinha');
    const vpr = document.getElementById('missions-vpr');

    if(select) {
        const mostrar = () => {
            governo.style.display = select.value === 'governo' ? 'block' : 'none';
            marinha.style.display = select.value === 'marinha' ? 'block' : 'none';
            vpr.style.display = select.value === 'vpr' ? 'block' : 'none';
        };
        select.addEventListener('change', mostrar);
        mostrar();
    }
});
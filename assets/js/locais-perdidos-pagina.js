(function () {
    'use strict';

    // Quem está perdido vem de meito-donos.js e akuma-dados.js; onde está vem de locais-perdidos.js
    function montar(idLista, donos, locais) {
        const lista = document.getElementById(idLista);
        if (!lista) return;
        const perdidos = Object.keys(donos || {}).filter((nome) => donos[nome].indexOf('PERDIDA PELO MUNDO') !== -1);
        lista.textContent = '';
        perdidos.sort((a, b) => a.localeCompare(b, 'pt-BR')).forEach((nome) => {
            const card = document.createElement('div');
            card.className = 'mr-card';
            const titulo = document.createElement('h5');
            titulo.className = 'mr-card-titulo';
            titulo.textContent = nome;
            const local = document.createElement('span');
            local.className = 'mr-valor';
            local.textContent = '📍 ' + ((locais || {})[nome] || 'Local ainda não definido');
            card.append(titulo, local);
            lista.appendChild(card);
        });
        if (!perdidos.length) lista.textContent = 'Nada perdido pelo mundo no momento.';
    }

    montar('lista-armas-perdidas', window.donosDeMeito, window.locaisDeArmasPerdidas);
    montar('lista-frutas-perdidas', window.donosDeAkuma, window.locaisDeFrutasPerdidas);
})();

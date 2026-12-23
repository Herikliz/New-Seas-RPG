(function () {
    'use strict';

    const painel = document.getElementById('container-coisas-guardadas-salario-adm');
    const bloco = document.getElementById('salario-adm-dados');
    if (!painel || !bloco) return;

    const $ = (id) => document.getElementById(id);

    const PADRAO = /^(\s*)\* (.+?): (Sim \[(\d{2}\/\d{2})\]|Não)\s*$/;
    const DIAS_DO_MES = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

    const textoArquivo = bloco.textContent.replace(/\r/g, '').replace(/^\n+/, '').replace(/\s+$/, '');
    const adms = [];
    const foraDoFormato = [];

    textoArquivo.split('\n').forEach((linha) => {
        if (!linha.trim()) return;
        const m = PADRAO.exec(linha);
        if (!m) {
            foraDoFormato.push(linha.trim());
            return;
        }
        const sim = m[3] !== 'Não';
        const data = sim ? m[4] : '';
        adms.push({ recuo: m[1], nome: m[2], sim0: sim, data0: data, sim: sim, data: data });
    });

    function renderizarLista() {
        const resumo = $('sa-resumo');
        const lista = $('sa-lista');
        lista.textContent = '';
        let resgataram = 0;
        adms.forEach((a) => {
            const li = document.createElement('li');
            li.className = 'sa-adm' + (a.sim0 ? ' sa-sim' : '');
            const nome = document.createElement('span');
            nome.className = 'sa-adm-nome';
            nome.textContent = a.nome;
            const estado = document.createElement('span');
            estado.className = 'sa-estado';
            estado.textContent = a.sim0 ? 'Resgatou em ' + a.data0 : 'Não resgatou';
            li.append(nome, estado);
            lista.appendChild(li);
            if (a.sim0) resgataram++;
        });
        resumo.textContent = resgataram + ' de ' + adms.length + (resgataram === 1 ? ' já resgatou' : ' já resgataram') + ' este mês';
    }

    function ferramentaLiberada() {
        try {
            return FERRAMENTAS_ADM_LIBERADAS === true;
        } catch (e) {
            return false;
        }
    }

    function iniciarFerramenta(ferramenta) {
        const el = {
            linhas: $('sa-linhas'),
            localizar: $('sa-localizar'), substituir: $('sa-substituir'),
            btnLocalizar: $('sa-btn-localizar'), btnSubstituir: $('sa-btn-substituir'),
            btnLimpar: $('sa-btn-limpar'), status: $('sa-status'),
        };
        const caixas = [];
        const datas = [];
        const linhasEl = [];

        function dois(n) {
            return String(n).padStart(2, '0');
        }

        function hoje() {
            const d = new Date();
            return dois(d.getDate()) + '/' + dois(d.getMonth() + 1);
        }

        function dataValida(texto) {
            const m = /^(\d{2})\/(\d{2})$/.exec(texto);
            if (!m) return false;
            const dia = Number(m[1]);
            const mes = Number(m[2]);
            return mes >= 1 && mes <= 12 && dia >= 1 && dia <= DIAS_DO_MES[mes - 1];
        }

        function mascara(bruto) {
            const comSeparador = /^\s*(\d)\s*[\/.\-]\s*(\d{0,2})/.exec(bruto);
            if (comSeparador) return '0' + comSeparador[1] + '/' + comSeparador[2];
            const digitos = bruto.replace(/\D/g, '').slice(0, 4);
            return digitos.length > 2 ? digitos.slice(0, 2) + '/' + digitos.slice(2) : digitos;
        }

        function estadoTexto(a) {
            return a.sim ? 'Sim [' + a.data + ']' : 'Não';
        }

        function linhaTexto(a) {
            return a.recuo + '* ' + a.nome + ': ' + estadoTexto(a);
        }

        function mudou(a) {
            return a.sim !== a.sim0 || (a.sim && a.data !== a.data0);
        }

        function mostrarStatus(texto, tipo) {
            el.status.textContent = texto;
            el.status.className = 'rk-status rk-' + tipo;
        }

        function construirLinhas() {
            adms.forEach((a) => {
                const li = document.createElement('li');
                li.className = 'sa-linha';

                const rotulo = document.createElement('label');
                rotulo.className = 'sa-marca';
                const caixa = document.createElement('input');
                caixa.type = 'checkbox';
                caixa.checked = a.sim;
                const nome = document.createElement('span');
                nome.textContent = a.nome;
                rotulo.append(caixa, nome);

                const data = document.createElement('input');
                data.type = 'text';
                data.className = 'sa-data';
                data.placeholder = 'xx/xx';
                data.maxLength = 5;
                data.inputMode = 'numeric';
                data.autocomplete = 'off';
                data.spellcheck = false;
                data.value = a.data;
                data.disabled = !a.sim;
                data.setAttribute('aria-label', 'Data em que ' + a.nome + ' resgatou (dia e mês)');

                caixa.addEventListener('change', () => {
                    a.sim = caixa.checked;
                    a.data = a.sim ? (a.data || hoje()) : '';
                    data.disabled = !a.sim;
                    data.value = a.data;
                    atualizar();
                });
                data.addEventListener('input', () => {
                    data.value = mascara(data.value);
                    a.data = data.value;
                    atualizar();
                });
                data.addEventListener('blur', () => {
                    const m = /^(\d{1,2})\/(\d{1,2})$/.exec(data.value);
                    if (!m) return;
                    data.value = dois(m[1]) + '/' + dois(m[2]);
                    a.data = data.value;
                    atualizar();
                });

                li.append(rotulo, data);
                el.linhas.appendChild(li);
                caixas.push(caixa);
                datas.push(data);
                linhasEl.push(li);
            });
        }

        function atualizar() {
            let erro = null;
            const alterados = [];
            adms.forEach((a, i) => {
                const invalida = a.sim && !dataValida(a.data);
                const alterado = mudou(a);
                datas[i].classList.toggle('sa-invalida', invalida);
                linhasEl[i].classList.toggle('sa-mudou', alterado);
                if (invalida && !erro) erro = 'Confira a data de ' + a.nome + ': escreva o dia e o mês, como 21/12.';
                if (alterado) alterados.push(a);
            });

            el.substituir.value = '';
            el.btnSubstituir.disabled = true;

            if (erro) {
                mostrarStatus(erro, 'erro');
            } else if (!alterados.length) {
                mostrarStatus('Nenhuma alteração ainda: marque quem resgatou.', 'info');
            } else {
                el.substituir.value = adms.map(linhaTexto).join('\n');
                el.btnSubstituir.disabled = false;
                const detalhes = alterados.map((a) => a.nome + ' passa para ' + estadoTexto(a)).join('; ');
                mostrarStatus(alterados.length + (alterados.length === 1 ? ' alteração: ' : ' alterações: ') + detalhes + '.', 'ok');
            }
        }

        function ligarCopia(botao, campo) {
            const rotuloOriginal = botao.textContent;
            botao.addEventListener('click', async () => {
                if (botao.disabled || !campo.value) return;
                try {
                    if (window.copiarTextoUniversal) await window.copiarTextoUniversal(campo.value);
                    else await navigator.clipboard.writeText(campo.value);
                } catch (e) {
                    campo.focus();
                    campo.select();
                    mostrarStatus('Não foi possível copiar automaticamente: o texto ficou selecionado, use Ctrl+C.', 'aviso');
                    return;
                }
                botao.textContent = '✅ Copiado!';
                setTimeout(() => (botao.textContent = rotuloOriginal), 1500);
            });
            ['focus', 'click'].forEach((evento) => campo.addEventListener(evento, () => campo.select()));
        }

        ferramenta.style.display = '';
        el.localizar.value = textoArquivo;
        ligarCopia(el.btnLocalizar, el.localizar);
        ligarCopia(el.btnSubstituir, el.substituir);

        if (!adms.length || foraDoFormato.length) {
            el.btnLimpar.disabled = true;
            mostrarStatus(
                'A lista guardada no arquivo está fora do formato esperado (* Nome: Sim [dd/mm] ou * Nome: Não)' +
                (foraDoFormato.length ? '. Linha com problema: ' + foraDoFormato[0] : '') + '. Corrija direto no arquivo.',
                'erro'
            );
            return;
        }

        construirLinhas();

        el.btnLimpar.addEventListener('click', () => {
            adms.forEach((a, i) => {
                a.sim = false;
                a.data = '';
                caixas[i].checked = false;
                datas[i].value = '';
                datas[i].disabled = true;
            });
            atualizar();
        });

        atualizar();
    }

    renderizarLista();

    const ferramenta = painel.querySelector('.sa-ferramenta');
    if (!ferramenta) return;
    if (ferramentaLiberada()) iniciarFerramenta(ferramenta);
    else ferramenta.remove();
})();
(function () {
    const N = window.NAVAL;
    const C = window.NavalCalc;
    if (!N || !C) return;

    function el(tag, props, filhos) {
        const e = document.createElement(tag);
        const p = props || {};
        Object.keys(p).forEach(k => {
            const v = p[k];
            if (v === null || v === undefined || v === false) return;
            if (k === 'texto') e.textContent = v;
            else if (k === 'classe') e.className = v;
            else if (v === true) e.setAttribute(k, '');
            else e.setAttribute(k, String(v));
        });
        (filhos || []).forEach(f => {
            if (f === null || f === undefined || f === false) return;
            e.appendChild(typeof f === 'string' || typeof f === 'number' ? document.createTextNode(String(f)) : f);
        });
        return e;
    }

    function esvaziar(no) {
        while (no.firstChild) no.removeChild(no.firstChild);
    }

    function pontos(n) {
        return n + (n === 1 ? ' ponto' : ' pontos');
    }

    function horas(n) {
        return n + (n === 1 ? ' hora' : ' horas');
    }

    function sinal(n) {
        return (n > 0 ? '+' : '') + n;
    }

    function tabela(cabecalhos, linhas, classeLinha) {
        const t = el('table');
        t.appendChild(el('thead', {}, [el('tr', {}, cabecalhos.map(c => el('th', { texto: c })))]));
        t.appendChild(el('tbody', {}, linhas.map(l => el('tr', { classe: classeLinha && classeLinha(l) }, l.map(c => {
            const td = el('td');
            if (c instanceof Node) td.appendChild(c);
            else td.textContent = c === null || c === undefined ? '' : String(c);
            return td;
        })))));
        return t;
    }

    function textoExtras(extra, texto) {
        if (texto) return texto;
        const frases = {
            madeira: n => n + ' metros cúbicos de madeira',
            metal: n => n + ' quilos de metal',
            cordas: n => n + ' metros de corda',
            agua: n => n + ' litros de água armazenada'
        };
        const partes = Object.keys(extra).map(k => frases[k](extra[k]));
        return partes.length > 1 ? partes.slice(0, -1).join(', ') + ' e ' + partes[partes.length - 1] : partes[0];
    }

    function rotuloModulo(i, comPecas) {
        if (i.grupo === 'Armamentos') {
            return i.nome + ': ' + i.qtd + (i.qtd === 1 ? ' instalação' : ' instalações') + (comPecas && i.pecas ? ' com ' + i.pecas + (i.pecas === 1 ? ' peça' : ' peças') : '');
        }
        return i.qtd > 1 ? i.nome + ' (' + i.qtd + ' unidades)' : i.nome;
    }

    function textoModeloFicha() {
        return N.modeloFicha.map(s => '*' + s.titulo + '*\n' + s.campos.map(c => '- ' + c + ':').join('\n')).join('\n\n');
    }

    function copiar(texto, botao) {
        function sucesso() {
            const original = botao.getAttribute('data-original') || botao.textContent;
            botao.setAttribute('data-original', original);
            botao.textContent = 'Copiado!';
            setTimeout(() => { botao.textContent = original; }, 1800);
        }
        function alternativa() {
            const t = el('textarea', { style: 'position:fixed;opacity:0;top:0;left:0' });
            document.body.appendChild(t);
            t.value = texto;
            t.select();
            let ok = false;
            try { ok = document.execCommand('copy'); } catch (erro) { ok = false; }
            document.body.removeChild(t);
            if (ok) sucesso();
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(texto).then(sucesso, alternativa);
        } else {
            alternativa();
        }
    }

    const renderizadores = {
        'categorias': () => tabela(['Categoria', 'Comprimento', 'Tripulação', 'Pontos de Construção disponíveis'], N.categorias.map(c => [c.nome, c.comprimentoMin + ' a ' + c.comprimentoMax + ' metros', c.tripulacaoMin + ' a ' + c.tripulacaoMax + ' pessoas', c.pc])),
        'pan': () => tabela(['Categoria', 'Pontos de Atributo Naval disponíveis'], N.categorias.map(c => [c.nome, c.pan])),
        'atributos': () => N.atributos.map(a => el('div', { classe: 'sx117' }, [
            el('h4', { classe: 'highlight-text sx107', texto: a.nome + ' (' + a.sigla + ')' }),
            el('p', { classe: 'sx37', texto: a.descricao }),
            el('ul', { classe: 'sx116' }, a.niveis.map((n, i) => el('li', { classe: 'sx101' }, [el('strong', { texto: i + ': ' }), n])))
        ])),
        'integridade-base': () => tabela(['Porte', 'Integridade base'], N.categorias.map(c => [c.nome, c.piBase])),
        'escala-velocidade': () => {
            const linhas = [];
            for (let v = 2; v <= 13; v++) {
                const h = Math.max(N.escalaVelocidade.minimoHoras, N.escalaVelocidade.constante - v);
                linhas.push([v === 13 ? '13 ou mais' : String(v), horas(h)]);
            }
            return tabela(['Velocidade', 'Tempo por Quadrado'], linhas);
        },
        'madeiras': () => tabela(['Madeira', 'Pontos de Integridade máximos', 'Características'], N.materiais.map(m => [m.nome, m.pi === 0 ? '0' : sinal(m.pi), m.nota])),
        'estruturas-basicas': () => N.estruturasBasicas.map(t => el('li', { classe: 'sx101', texto: t + '.' })),
        'compartimentos': () => tabela(['Compartimento', 'Custo em Pontos de Construção'], N.compartimentos.map(c => [c.nome, c.pc])),
        'capacidade-dormitorio': () => tabela(['Categoria', 'Pessoas por dormitório coletivo'], N.categorias.map(c => [c.nome, c.dormitorio])),
        'propulsao': () => tabela(['Sistema', 'Custo em Pontos de Construção', 'Característica'], N.propulsao.map(p => [p.nome, p.pc === 0 ? 'Gratuito' : p.pc, p.nota])),
        'melhorias': () => tabela(['Melhoria', 'Custo em Pontos de Construção', 'Efeito'], N.melhoriasPropulsao.map(m => [m.nome, m.pc, m.nota])),
        'navegacao': () => tabela(['Equipamento', 'Custo em Pontos de Construção'], N.equipamentosNavegacao.map(c => [c.nome, c.pc])),
        'sobrevivencia': () => tabela(['Equipamento', 'Custo em Pontos de Construção'], N.equipamentosSobrevivencia.map(c => [c.nome, c.pc])),
        'especiais': () => tabela(['Sistema', 'Custo em Pontos de Construção'], N.sistemasEspeciais.map(c => [c.nome, c.pc])),
        'armamentos': () => tabela(['Armamento', 'Custo em Pontos de Construção por instalação'], N.armamentos.map(a => [a.nome, a.pc])),
        'limite-instalacoes': () => tabela(['Porte', 'Instalações de armamento'], N.categorias.map(c => [c.nome, c.instalacoes])),
        'defesas': () => tabela(['Defesa', 'Custo em Pontos de Construção', 'Efeito'], N.defesas.map(d => [d.nome, d.pc, d.efeito])),
        'exclusivos': () => tabela(['Sistema exclusivo', 'Custo em Pontos de Construção', 'Funcionamento'], N.exclusivos.map(x => [x.nome, x.pc, x.nota])),
        'escala-personalizados': () => tabela(['Tipo de melhoria', 'Custo em Pontos de Construção'], N.escalaSistemasPersonalizados.map(x => [x.tipo, x.pc.replace(' Pontos de Construção', '')])),
        'profissoes': () => tabela(['Profissão', 'Responsabilidade'], N.profissoes.map(p => [p.nome, p.responsabilidade])),
        'qualificacoes': () => tabela(['Qualificação', 'Bônus'], N.qualificacoes.map(q => [q.nome, q.bonus >= 0 ? '+' + q.bonus : String(q.bonus)])),
        'tripulacao-minima': () => tabela(['Categoria', 'Tripulantes'], N.categorias.map(c => [c.nome, c.tripulacaoOperacional])),
        'dificuldades': () => tabela(['Dificuldade', 'Valor'], N.dificuldades.map(d => [d.nome, d.valor])),
        'tempo-construcao': () => tabela(['Porte', 'Tempo-base'], N.categorias.map(c => [c.nome, c.tempoDias + ' dias'])),
        'carpinteiro': () => tabela(['Nível', 'Benefício'], N.niveisCarpinteiro.map(n => [n.nivel + ' (' + n.nome + ')', n.beneficio])),
        'investimento': () => tabela(['Porte', 'Investimento-base'], N.categorias.map(c => [c.nome, C.berries(c.investimento)])),
        'condicoes-dano': () => tabela(['Integridade restante', 'Condição', 'Consequência'], N.condicoesDano.map(c => [c.faixa, c.condicao, c.consequencia])),
        'dano-armamentos': () => tabela(['Armamento', 'Dano-base'], N.armamentos.filter(a => a.dano).map(a => [a.nome, a.dano])),
        'evolucao': () => tabela(['Novo nível', 'Custo em Pontos de Construção de melhoria'], N.evolucaoAtributos.map(x => [x.nivel, x.pc])),
        'recursos': () => N.recursos.map(r => el('li', { classe: 'sx101' }, [el('strong', { texto: r.nome + ': ' }), r.uso.charAt(0).toLowerCase() + r.uso.slice(1)])),
        'materiais-porte': () => tabela(['Material'].concat(N.categorias.map(c => c.nome)), N.recursos.map(r => [r.nome + ' (' + r.unidade + ')'].concat(N.categorias.map(c => C.milhar(c.materiais[r.id]))))),
        'materiais-extras': () => {
            const linhas = [];
            N.armamentos.forEach(a => { if (a.extraPorPeca) linhas.push([a.nome, textoExtras(a.extraPorPeca) + ' por unidade']); });
            N.defesas.forEach(d => { if (d.extra) linhas.push([d.nome, textoExtras(d.extra)]); });
            N.compartimentos.forEach(c => { if (c.extra) linhas.push([c.id === 'dormitorio' ? 'Dormitório adicional' : c.nome, textoExtras(c.extra)]); });
            linhas.push(['Mastro adicional', textoExtras(N.extrasMastroAdicional)]);
            N.sistemasEspeciais.forEach(c => { if (c.extra) linhas.push([c.nome, textoExtras(c.extra, c.extraTexto)]); });
            N.exclusivos.forEach(c => { if (c.extra) linhas.push([c.nome, textoExtras(c.extra)]); });
            return tabela(['Construção adicional', 'Materiais extras'], linhas);
        },
        'exemplo-atributos': () => {
            const ex = C.calcular(N.exemplo);
            const linhas = N.atributos.map(a => [a.nome, ex.estado.atributos[a.sigla]]);
            linhas.push(['Total', ex.pan.usados + ' Pontos de Atributo Naval']);
            return tabela(['Atributo', 'Pontos'], linhas);
        },
        'exemplo-pc': () => {
            const ex = C.calcular(N.exemplo);
            const linhas = ex.pc.itens.map(i => [rotuloModulo(i, false), i.pc]);
            linhas.push(['Total', ex.pc.usados + ' Pontos de Construção']);
            return tabela(['Construção', 'Pontos de Construção'], linhas);
        },
        'modelo-ficha': () => {
            const texto = textoModeloFicha();
            const area = el('textarea', { classe: 'naval-ficha-texto', readonly: true, rows: 18, 'aria-label': 'Modelo oficial de ficha naval' });
            area.value = texto;
            const botao = el('button', { type: 'button', classe: 'naval-botao naval-botao-largo', texto: 'Copiar modelo' });
            botao.addEventListener('click', () => copiar(texto, botao));
            return [area, botao];
        }
    };

    document.querySelectorAll('[data-naval]').forEach(alvo => {
        const fn = renderizadores[alvo.getAttribute('data-naval')];
        if (!fn) return;
        const resultado = fn();
        (Array.isArray(resultado) ? resultado : [resultado]).forEach(no => alvo.appendChild(no));
    });

    function passo(atributos, min, max, valor) {
        const props = Object.assign({ type: 'number', min: min, max: max, value: valor, inputmode: 'numeric' }, atributos);
        return el('div', { classe: 'naval-passo' }, [
            el('button', { type: 'button', classe: 'naval-passo-btn', 'data-passo': -1, 'aria-label': 'Diminuir', texto: '−' }),
            el('input', props),
            el('button', { type: 'button', classe: 'naval-passo-btn', 'data-passo': 1, 'aria-label': 'Aumentar', texto: '+' })
        ]);
    }

    function ativarPassos(raiz) {
        raiz.addEventListener('click', ev => {
            const b = ev.target.closest('.naval-passo-btn');
            if (!b || !raiz.contains(b)) return;
            const input = b.parentElement.querySelector('input');
            if (!input || input.disabled) return;
            const min = input.min === '' ? -Infinity : Number(input.min);
            const max = input.max === '' ? Infinity : Number(input.max);
            const atual = parseInt(input.value, 10) || 0;
            input.value = Math.min(max, Math.max(min, atual + Number(b.getAttribute('data-passo'))));
            input.dispatchEvent(new Event('input', { bubbles: true }));
        });
    }

    function campo(rotulo, controle, dica) {
        return el('div', { classe: 'naval-campo' }, [el('label', { texto: rotulo }), controle, dica || null]);
    }

    function entrada(tipo, atributos) {
        return el('input', Object.assign({ type: tipo }, atributos));
    }

    function grupo(titulo, aberto, filhos) {
        return el('details', { classe: 'naval-grupo', open: aberto }, [
            el('summary', { texto: titulo }),
            el('div', { classe: 'naval-grupo-corpo' }, filhos)
        ]);
    }

    function opcao(lista, item, custo, nota, desativada) {
        return el('label', { classe: 'naval-opcao' }, [
            el('input', { type: 'checkbox', 'data-lista': lista, value: item.id, disabled: desativada }),
            el('span', { classe: 'naval-opcao-texto' }, [
                el('span', { classe: 'naval-opcao-nome', texto: item.nome }),
                nota ? el('small', { classe: 'naval-dica', texto: nota }) : null
            ]),
            el('span', { classe: 'naval-custo', texto: custo })
        ]);
    }

    function listaOpcoes(lista, itens, notaDe) {
        return el('div', { classe: 'naval-opcoes' }, itens.map(i => opcao(lista, i, i.pc === 0 ? 'gratuito' : pontos(i.pc), notaDe ? notaDe(i) : '')));
    }

    function montarCalculadora(raiz) {
        raiz.classList.add('naval-calc');
        const $ = (s) => raiz.querySelector(s);
        const $$ = (s) => Array.prototype.slice.call(raiz.querySelectorAll(s));

        const seletorNavio = el('select', { 'data-campo': 'navio', 'aria-label': 'Carregar navio da Loja de Barcos' }, [el('option', { value: '', texto: 'Escolha um navio da Loja de Barcos...' })]);
        [['normais', 'Normais'], ['governo', 'Navios do Governo'], ['vanguarda', 'Navios da Vanguarda'], ['especiais', 'Navios Especiais']].forEach(g => {
            seletorNavio.appendChild(el('optgroup', { label: g[1] }, N.navios.filter(n => n.grupo === g[0]).map(n => el('option', { value: n.id, texto: n.nome }))));
        });

        const barra = el('div', { classe: 'naval-barra' }, [
            campo('Carregar um navio pronto', seletorNavio),
            el('button', { type: 'button', classe: 'naval-botao naval-botao-sec', 'data-acao': 'exemplo', texto: 'Carregar exemplo: Mastro Negro' }),
            el('button', { type: 'button', classe: 'naval-botao naval-botao-perigo', 'data-acao': 'limpar', texto: 'Limpar projeto' })
        ]);
        const status = el('p', { classe: 'naval-status', id: 'naval-status', texto: 'Projeto em branco.' });

        const ident = grupo('Identificação do navio', true, [el('div', { classe: 'naval-grade' }, [
            campo('Nome', entrada('text', { 'data-ident': 'nome', placeholder: 'Ex.: Mastro Negro', maxlength: 80 })),
            campo('Alcunha', entrada('text', { 'data-ident': 'alcunha', maxlength: 80 })),
            campo('Tipo de embarcação', entrada('text', { 'data-ident': 'tipo', placeholder: 'Ex.: Caravela', maxlength: 80 })),
            campo('Bandeira', entrada('text', { 'data-ident': 'bandeira', maxlength: 80 })),
            campo('Capitão', entrada('text', { 'data-ident': 'capitao', maxlength: 80 })),
            campo('Carpinteiro responsável', entrada('text', { 'data-ident': 'carpinteiro', maxlength: 80 })),
            campo('Estaleiro de construção', entrada('text', { 'data-ident': 'estaleiro', maxlength: 80 }))
        ])]);

        const seletorCategoria = el('select', { 'data-campo': 'categoria' }, N.categorias.map(c => el('option', { value: c.id, texto: c.nome })));
        const dimensoes = grupo('Categoria e dimensões', true, [el('div', { classe: 'naval-grade' }, [
            campo('Categoria', seletorCategoria, el('small', { classe: 'naval-dica', id: 'naval-dica-categoria' })),
            campo('Comprimento (metros)', entrada('number', { 'data-campo': 'comprimento', min: 0, inputmode: 'numeric' }), el('small', { classe: 'naval-dica', id: 'naval-dica-comprimento' })),
            campo('Capacidade máxima de tripulação', entrada('number', { 'data-campo': 'tripulacaoMax', min: 0, inputmode: 'numeric' }), el('small', { classe: 'naval-dica', id: 'naval-dica-tripulacao' })),
            campo('Largura', entrada('text', { 'data-ident': 'largura', maxlength: 40 })),
            campo('Altura', entrada('text', { 'data-ident': 'altura', maxlength: 40 })),
            campo('Calado', entrada('text', { 'data-ident': 'calado', maxlength: 40 })),
            campo('Número de conveses', entrada('text', { 'data-ident': 'conveses', maxlength: 40 })),
            campo('Capacidade de carga', entrada('text', { 'data-ident': 'carga', maxlength: 40 }))
        ])]);

        const atributos = grupo('Atributos Navais', true, [
            el('p', { classe: 'naval-explica', texto: 'Cada ponto de atributo custa 1 Ponto de Atributo Naval. O limite inicial de cada atributo é ' + N.limiteInicialAtributo + '.' }),
            el('div', { classe: 'naval-grade' }, N.atributos.map(a => el('div', { classe: 'naval-campo' }, [
                el('label', { texto: a.nome + ' (' + a.sigla + ')' }),
                passo({ 'data-attr': a.sigla }, 0, N.limiteInicialAtributo, 0),
                el('small', { classe: 'naval-dica', 'data-attr-dica': a.sigla })
            ])))
        ]);

        const seletorMaterial = el('select', { 'data-campo': 'material' }, N.materiais.map(m => el('option', { value: m.id, texto: m.nome + ' (' + (m.pi === 0 ? 'sem bônus' : sinal(m.pi) + ' Pontos de Integridade') + ')' })));
        const material = grupo('Material e estrutura', true, [
            el('div', { classe: 'naval-grade naval-grade-larga' }, [
                campo('Material principal', seletorMaterial, el('small', { classe: 'naval-dica', id: 'naval-dica-material' })),
                el('div', { classe: 'naval-campo' }, [
                    el('label', { texto: 'Reforços e revestimentos' }),
                    el('label', { classe: 'naval-opcao' }, [
                        entrada('checkbox', { 'data-campo': 'reforco' }),
                        el('span', { classe: 'naval-opcao-texto' }, [el('span', { classe: 'naval-opcao-nome', texto: N.reforcos[0].nome }), el('small', { classe: 'naval-dica', texto: '+' + N.reforcos[0].pi + ' Pontos de Integridade máximos em reforços estruturais.' })])
                    ]),
                    el('label', { classe: 'naval-opcao' }, [
                        entrada('checkbox', { 'data-campo': 'pedraDoMar' }),
                        el('span', { classe: 'naval-opcao-texto' }, [el('span', { classe: 'naval-opcao-nome', texto: N.pedraDoMar.nome }), el('small', { classe: 'naval-dica', texto: 'Aplicado em partes específicas do casco; exige especialistas e materiais raros.' })])
                    ]),
                    el('label', { classe: 'naval-opcao', id: 'naval-opcao-longas' }, [
                        entrada('checkbox', { 'data-campo': 'longasViagens' }),
                        el('span', { classe: 'naval-opcao-texto' }, [el('span', { classe: 'naval-opcao-nome', texto: 'Projetado para longas viagens' }), el('small', { classe: 'naval-dica', texto: 'Com Madeira de Cedro, concede +1 nos testes de navegação.' })])
                    ])
                ])
            ]),
            el('p', { classe: 'naval-explica', texto: 'Apenas o material principal e um reforço estrutural fornecem bônus de integridade.' })
        ]);

        const seletorPropulsao = el('select', { 'data-campo': 'propulsao' }, N.propulsao.map(p => el('option', { value: p.id, texto: p.nome + ' (' + (p.pc === 0 ? 'gratuito' : pontos(p.pc)) + ')' })));
        const propulsao = grupo('Propulsão', true, [
            el('div', { classe: 'naval-grade naval-grade-larga' }, [
                campo('Sistema principal', seletorPropulsao, el('small', { classe: 'naval-dica', id: 'naval-dica-propulsao' })),
                campo('Mastros adicionais', passo({ 'data-campo': 'mastros' }, 0, 20, 0), el('small', { classe: 'naval-dica', texto: 'Cada mastro adicional exige 2 metros cúbicos de madeira e 50 metros de corda.' }))
            ]),
            el('h5', { classe: 'naval-subtitulo', id: 'naval-titulo-secundarios', texto: 'Sistemas secundários' }),
            el('div', { classe: 'naval-opcoes', id: 'naval-secundarios' }, N.propulsao.map(p => opcao('secundarios', p, p.pc === 0 ? 'gratuito' : pontos(p.pc), p.nota))),
            el('h5', { classe: 'naval-subtitulo', texto: 'Melhorias de propulsão' }),
            listaOpcoes('melhorias', N.melhoriasPropulsao, m => m.nota),
            el('p', { classe: 'naval-explica', texto: 'O bônus total de velocidade das melhorias comuns não pode passar de +' + N.limiteBonusVelocidade + '.' })
        ]);

        const compartimentos = grupo('Compartimentos adicionais', false, [
            el('p', { classe: 'naval-explica', id: 'naval-dica-dormitorio' }),
            el('div', { classe: 'naval-opcoes' }, N.compartimentos.map(c => el('div', { classe: 'naval-linha' }, [
                el('span', { classe: 'naval-opcao-texto' }, [el('span', { classe: 'naval-opcao-nome', texto: c.nome }), el('small', { classe: 'naval-dica', texto: pontos(c.pc) + ' cada' })]),
                passo({ 'data-comp': c.id }, 0, 40, 0)
            ])))
        ]);

        const sobrevivenciaItens = N.equipamentosSobrevivencia.filter(i => !i.duplicada);
        const equipamentos = grupo('Equipamentos e sistemas', false, [
            el('h5', { classe: 'naval-subtitulo', texto: 'Equipamentos de navegação' }),
            listaOpcoes('navegacao', N.equipamentosNavegacao, i => i.disponibilidade ? 'Depende da disponibilidade no cenário.' : ''),
            el('h5', { classe: 'naval-subtitulo', texto: 'Equipamentos de sobrevivência' }),
            listaOpcoes('sobrevivencia', sobrevivenciaItens),
            el('p', { classe: 'naval-explica', texto: 'A Câmara frigorífica aparece nas regras como compartimento e como equipamento de sobrevivência, mas é uma única instalação: marque-a em Compartimentos adicionais.' }),
            el('h5', { classe: 'naval-subtitulo', texto: 'Sistemas especiais' }),
            listaOpcoes('especiais', N.sistemasEspeciais),
            el('p', { classe: 'naval-explica', texto: 'Sistemas especiais precisam de espaço, energia e profissionais capazes de instalá-los.' })
        ]);

        const armamentos = grupo('Armamentos e defesas', false, [
            el('p', { classe: 'naval-explica', id: 'naval-dica-instalacoes', texto: 'O custo é por instalação. Uma instalação pode conter mais de uma peça de artilharia.' }),
            el('div', { classe: 'naval-opcoes' }, N.armamentos.map(a => el('div', { classe: 'naval-linha naval-linha-arma' }, [
                el('span', { classe: 'naval-opcao-texto' }, [el('span', { classe: 'naval-opcao-nome', texto: a.nome }), el('small', { classe: 'naval-dica', texto: pontos(a.pc) + ' por instalação' + (a.aprovacao ? '; exige aprovação do mestre' : '') })]),
                el('div', { classe: 'naval-duplo' }, [
                    el('div', { classe: 'naval-campo' }, [el('label', { texto: 'Instalações' }), passo({ 'data-arm-inst': a.id }, 0, 12, 0)]),
                    el('div', { classe: 'naval-campo' }, [el('label', { texto: 'Peças' }), passo({ 'data-arm-pecas': a.id }, 0, 400, 0)])
                ])
            ]))),
            el('h5', { classe: 'naval-subtitulo', texto: 'Proteções defensivas' }),
            listaOpcoes('defesas', N.defesas, d => d.efeito)
        ]);

        const exclusivos = grupo('Sistemas exclusivos e personalizados', false, [
            el('p', { classe: 'naval-explica', texto: 'Sistemas exclusivos e personalizados exigem aprovação do mestre.' }),
            listaOpcoes('exclusivos', N.exclusivos, x => x.nota),
            el('h5', { classe: 'naval-subtitulo', texto: 'Sistemas personalizados' }),
            el('p', { classe: 'naval-explica', texto: 'Uma melhoria simples custa 2 pontos, uma intermediária 4, uma avançada 6 e uma extraordinária de 8 a 12. O bônus de Velocidade só deve ser usado quando o mestre aprovar o sistema.' }),
            el('div', { id: 'naval-personalizados' }),
            el('button', { type: 'button', classe: 'naval-botao naval-botao-sec', 'data-acao': 'adicionar-pers', texto: 'Adicionar sistema personalizado' })
        ]);

        const ajustes = grupo('Ajustes do mestre', false, [
            el('p', { classe: 'naval-explica', texto: 'Use apenas quando o mestre autorizar um efeito que as regras não preveem. Os valores são somados ao resultado final e podem ser negativos.' }),
            el('div', { classe: 'naval-grade' }, [
                ['velocidade', 'Velocidade'], ['manobra', 'Manobrabilidade final'], ['navegacao', 'Eficiência de navegação'], ['armamento', 'Eficiência de armamento'], ['sistemas', 'Eficiência dos sistemas'], ['pi', 'Pontos de Integridade máximos'], ['dias', 'Tempo de construção (dias)'], ['berries', 'Investimento total (฿)']
            ].map(a => campo(a[1], entrada('number', { 'data-ajuste': a[0], inputmode: 'numeric', step: 1 }))))
        ]);

        const alertas = el('div', { classe: 'naval-alertas', id: 'naval-alertas' });
        const resultados = el('div', { classe: 'naval-resultados' }, [
            el('div', { classe: 'naval-bloco' }, [el('h4', { classe: 'highlight-text sx107', texto: 'Desempenho' }), el('div', { classe: 'naval-rolagem', id: 'naval-desempenho' })]),
            el('div', { classe: 'naval-bloco' }, [el('h4', { classe: 'highlight-text sx107', texto: 'Módulos e Pontos de Construção' }), el('div', { classe: 'naval-rolagem', id: 'naval-modulos' })]),
            el('div', { classe: 'naval-bloco' }, [el('h4', { classe: 'highlight-text sx107', texto: 'Materiais necessários' }), el('div', { classe: 'naval-rolagem', id: 'naval-materiais' })]),
            el('div', { classe: 'naval-bloco' }, [el('h4', { classe: 'highlight-text sx107', texto: 'Construção' }), el('div', { id: 'naval-construcao' })]),
            el('div', { classe: 'naval-bloco' }, [
                el('h4', { classe: 'highlight-text sx107', texto: 'Ficha Naval' }),
                el('textarea', { classe: 'naval-ficha-texto', id: 'naval-ficha', readonly: true, rows: 22, 'aria-label': 'Ficha naval gerada' }),
                el('button', { type: 'button', classe: 'naval-botao naval-botao-largo', 'data-acao': 'copiar', texto: 'Copiar ficha naval' })
            ])
        ]);
        const resumo = el('div', { classe: 'naval-resumo', id: 'naval-resumo', role: 'status' });

        [barra, status, ident, dimensoes, atributos, material, propulsao, compartimentos, equipamentos, armamentos, exclusivos, ajustes, alertas, resultados, resumo].forEach(n => raiz.appendChild(n));

        function marcados(nome) {
            return $$('input[data-lista="' + nome + '"]:checked').map(i => i.value);
        }

        function inteiroDe(input) {
            return parseInt(input.value, 10) || 0;
        }

        function lerIdent() {
            const d = {};
            $$('[data-ident]').forEach(i => { d[i.getAttribute('data-ident')] = i.value.trim(); });
            return d;
        }

        function lerEstado() {
            const estado = {
                categoria: $('[data-campo="categoria"]').value,
                comprimento: $('[data-campo="comprimento"]').value,
                tripulacaoMax: $('[data-campo="tripulacaoMax"]').value,
                atributos: {},
                material: $('[data-campo="material"]').value,
                reforco: $('[data-campo="reforco"]').checked ? N.reforcos[0].id : '',
                pedraDoMar: $('[data-campo="pedraDoMar"]').checked,
                longasViagens: $('[data-campo="longasViagens"]').checked,
                propulsao: $('[data-campo="propulsao"]').value,
                secundarios: marcados('secundarios'),
                melhorias: marcados('melhorias'),
                mastros: $('[data-campo="mastros"]').value,
                compartimentos: {},
                navegacao: marcados('navegacao'),
                sobrevivencia: marcados('sobrevivencia'),
                especiais: marcados('especiais'),
                armamentos: {},
                defesas: marcados('defesas'),
                exclusivos: marcados('exclusivos'),
                personalizados: [],
                ajustes: {}
            };
            N.atributos.forEach(a => { estado.atributos[a.sigla] = inteiroDe($('[data-attr="' + a.sigla + '"]')); });
            N.compartimentos.forEach(c => { estado.compartimentos[c.id] = inteiroDe($('[data-comp="' + c.id + '"]')); });
            N.armamentos.forEach(a => {
                estado.armamentos[a.id] = { instalacoes: inteiroDe($('[data-arm-inst="' + a.id + '"]')), pecas: inteiroDe($('[data-arm-pecas="' + a.id + '"]')) };
            });
            $$('.naval-pers').forEach(l => {
                estado.personalizados.push({ nome: l.querySelector('[data-pers="nome"]').value, pc: l.querySelector('[data-pers="pc"]').value, velocidade: l.querySelector('[data-pers="velocidade"]').value });
            });
            $$('[data-ajuste]').forEach(i => { estado.ajustes[i.getAttribute('data-ajuste')] = i.value; });
            return estado;
        }

        function linhaPersonalizada(p) {
            const l = el('div', { classe: 'naval-pers naval-linha' }, [
                campo('Nome do sistema', entrada('text', { 'data-pers': 'nome', maxlength: 80, placeholder: 'Ex.: Velas Amaldiçoadas' })),
                campo('Custo em pontos', entrada('number', { 'data-pers': 'pc', min: 0, inputmode: 'numeric' })),
                campo('Bônus de Velocidade', entrada('number', { 'data-pers': 'velocidade', inputmode: 'numeric' })),
                el('button', { type: 'button', classe: 'naval-botao naval-botao-perigo', 'data-acao': 'remover-pers', texto: 'Remover' })
            ]);
            l.querySelector('[data-pers="nome"]').value = p && p.nome && p.nome !== 'Sistema personalizado' ? p.nome : (p && p.nome) || '';
            l.querySelector('[data-pers="pc"]').value = p && p.pc ? p.pc : '';
            l.querySelector('[data-pers="velocidade"]').value = p && p.velocidade ? p.velocidade : '';
            return l;
        }

        function aplicar(entradaEstado, identificacao) {
            const e = C.normalizar(entradaEstado);
            $('[data-campo="categoria"]').value = e.categoria;
            $('[data-campo="comprimento"]').value = e.comprimento || '';
            $('[data-campo="tripulacaoMax"]').value = e.tripulacaoMax || '';
            N.atributos.forEach(a => { $('[data-attr="' + a.sigla + '"]').value = e.atributos[a.sigla]; });
            $('[data-campo="material"]').value = e.material;
            $('[data-campo="reforco"]').checked = !!e.reforco;
            $('[data-campo="pedraDoMar"]').checked = e.pedraDoMar;
            $('[data-campo="longasViagens"]').checked = e.longasViagens;
            $('[data-campo="propulsao"]').value = e.propulsao;
            $('[data-campo="mastros"]').value = e.mastros;
            ['secundarios', 'melhorias', 'navegacao', 'sobrevivencia', 'especiais', 'defesas', 'exclusivos'].forEach(nome => {
                $$('input[data-lista="' + nome + '"]').forEach(i => { i.checked = e[nome].indexOf(i.value) >= 0; });
            });
            N.compartimentos.forEach(c => { $('[data-comp="' + c.id + '"]').value = e.compartimentos[c.id] || 0; });
            N.armamentos.forEach(a => {
                const s = e.armamentos[a.id];
                $('[data-arm-inst="' + a.id + '"]').value = s ? s.instalacoes : 0;
                $('[data-arm-pecas="' + a.id + '"]').value = s ? s.pecas : 0;
            });
            const lista = $('#naval-personalizados');
            esvaziar(lista);
            e.personalizados.forEach(p => lista.appendChild(linhaPersonalizada(p)));
            $$('[data-ajuste]').forEach(i => { const v = e.ajustes[i.getAttribute('data-ajuste')]; i.value = v ? v : ''; });
            const d = identificacao || {};
            $$('[data-ident]').forEach(i => { i.value = d[i.getAttribute('data-ident')] || ''; });
            atualizar();
        }

        function ajustarControles(r) {
            const cat = r.categoria;
            $('#naval-dica-categoria').textContent = cat.pc + ' Pontos de Construção, ' + cat.pan + ' Pontos de Atributo Naval, integridade base ' + cat.piBase + ' e até ' + cat.instalacoes + ' instalações de armamento.';
            $('#naval-dica-comprimento').textContent = 'De ' + cat.comprimentoMin + ' a ' + cat.comprimentoMax + ' metros nesta categoria.';
            $('#naval-dica-tripulacao').textContent = 'De ' + cat.tripulacaoMin + ' a ' + cat.tripulacaoMax + ' pessoas nesta categoria. Tripulação mínima operacional: ' + cat.tripulacaoOperacional + '.';
            $('#naval-dica-dormitorio').textContent = 'Um dormitório coletivo comporta cerca de ' + cat.dormitorio + ' pessoas nesta categoria; dormitórios adicionais multiplicam esse valor.';
            $('#naval-dica-instalacoes').textContent = 'O custo é por instalação. Uma instalação pode conter mais de uma peça de artilharia. Limite desta categoria: ' + cat.instalacoes + ' instalações.';
            N.atributos.forEach(a => {
                const nivel = r.estado.atributos[a.sigla];
                $('[data-attr-dica="' + a.sigla + '"]').textContent = nivel < a.niveis.length ? nivel + ': ' + a.niveis[nivel] : nivel + ': acima do limite inicial.';
            });
            const mat = r.material;
            $('#naval-dica-material').textContent = mat.nota;
            $('#naval-opcao-longas').style.display = mat.navegacaoLongasViagens ? '' : 'none';
            const prop = N.propulsao.filter(p => p.id === r.estado.propulsao)[0];
            $('#naval-dica-propulsao').textContent = prop.nota;
            const hibrido = r.estado.propulsao === 'sistema-hibrido';
            $('#naval-titulo-secundarios').textContent = hibrido ? 'Sistemas combinados pelo híbrido (custo já incluído)' : 'Sistemas secundários';
            $$('input[data-lista="secundarios"]').forEach(i => {
                const igual = i.value === r.estado.propulsao;
                if (igual) i.checked = false;
                i.disabled = igual;
                i.parentElement.classList.toggle('naval-desativada', igual);
                i.parentElement.querySelector('.naval-custo').textContent = hibrido ? 'incluído' : (N.propulsao.filter(p => p.id === i.value)[0].pc === 0 ? 'gratuito' : pontos(N.propulsao.filter(p => p.id === i.value)[0].pc));
            });
            N.armamentos.forEach(a => {
                const inst = $('[data-arm-inst="' + a.id + '"]');
                const pecas = $('[data-arm-pecas="' + a.id + '"]');
                const qtd = inteiroDe(inst);
                pecas.min = qtd;
                pecas.disabled = qtd === 0;
                if (qtd === 0 && inteiroDe(pecas) !== 0) pecas.value = 0;
                if (qtd > 0 && inteiroDe(pecas) < qtd) pecas.value = qtd;
            });
        }

        function chip(rotulo, titulo, valor, excedido) {
            return el('div', { classe: 'naval-chip' + (excedido ? ' naval-excedido' : ''), title: titulo }, [el('small', { texto: rotulo }), el('strong', { texto: valor })]);
        }

        function renderizarResumo(r) {
            const alvo = $('#naval-resumo');
            esvaziar(alvo);
            [
                chip('Atributos', 'Pontos de Atributo Naval usados e disponíveis', r.pan.usados + '/' + r.pan.disponiveis, r.pan.restante < 0),
                chip('Construção', 'Pontos de Construção usados e disponíveis', r.pc.usados + '/' + r.pc.disponiveis, r.pc.restante < 0),
                chip('Instalações', 'Instalações de armamento usadas e permitidas', r.instalacoes.usadas + '/' + r.instalacoes.limite, r.instalacoes.usadas > r.instalacoes.limite),
                chip('Velocidade', 'Velocidade naval', String(r.velocidade.total), false),
                chip('Quadrado', 'Tempo por Quadrado', horas(r.velocidade.horasPorQuadrado), false),
                chip('Integridade', 'Pontos de Integridade máximos', C.milhar(r.integridade.total), false)
            ].forEach(c => alvo.appendChild(c));
        }

        function blocoAlerta(classe, titulo, itens) {
            if (!itens.length) return null;
            return el('div', { classe: 'naval-alerta ' + classe }, [el('strong', { texto: titulo }), el('ul', {}, itens.map(t => el('li', { texto: t })))]);
        }

        function renderizarAlertas(r) {
            const alvo = $('#naval-alertas');
            esvaziar(alvo);
            const blocos = [
                blocoAlerta('naval-erro', 'O projeto não respeita as regras', r.erros),
                blocoAlerta('naval-aviso', 'Avisos', r.avisos),
                blocoAlerta('naval-info', 'Para conferir com o mestre', r.conferir)
            ].filter(Boolean);
            if (r.ok) blocos.unshift(el('div', { classe: 'naval-alerta naval-ok' }, [el('strong', { texto: 'O projeto respeita os limites de atributos, construção, armamento, comprimento e tripulação.' })]));
            blocos.forEach(b => alvo.appendChild(b));
        }

        function renderizarDesempenho(r) {
            const I = r.integridade;
            const V = r.velocidade;
            const detalheI = ['Integridade base ' + I.base, 'Casco ' + sinal(I.casco), I.material ? 'material ' + sinal(I.material) : '', I.reforco ? 'reforço ' + sinal(I.reforco) : '', I.ajuste ? 'ajuste do mestre ' + sinal(I.ajuste) : ''].filter(Boolean).join(', ');
            const detalheV = ['2 + Propulsão × 2 = ' + V.base, V.melhorias ? 'melhorias ' + sinal(V.melhorias) : '', V.personalizados ? 'sistemas personalizados ' + sinal(V.personalizados) : '', V.ajuste ? 'ajuste do mestre ' + sinal(V.ajuste) : ''].filter(Boolean).join(', ');
            const linhas = [
                ['Pontos de Integridade máximos', C.milhar(I.total), detalheI],
                ['Velocidade', V.total, detalheV],
                ['Tempo por Quadrado', horas(V.horasPorQuadrado), '14 − Velocidade, com mínimo de 1 hora'],
                ['Manobrabilidade final', r.manobra, 'atributo Manobrabilidade + bônus'],
                ['Eficiência de navegação', r.navegacao, 'atributo Navegação + bônus'],
                ['Eficiência de armamento', r.armamento, 'atributo Armamento + bônus'],
                ['Eficiência dos sistemas', r.sistemas, 'atributo Sistemas + bônus'],
                ['Tripulação mínima operacional', r.tripulacao.minimaOperacional + ' pessoas', 'depende da categoria'],
                ['Capacidade dos dormitórios', r.tripulacao.capacidadeDormitorios + ' pessoas', r.tripulacao.dormitorios + (r.tripulacao.dormitorios === 1 ? ' dormitório coletivo' : ' dormitórios coletivos')]
            ];
            if (V.aceleracao) linhas.splice(3, 0, ['Velocidade com aceleração', V.aceleracao, '+2 durante um turno, com recarga de três turnos']);
            const alvo = $('#naval-desempenho');
            esvaziar(alvo);
            alvo.appendChild(tabela(['Medida', 'Valor', 'Como foi calculado'], linhas));
        }

        function renderizarModulos(r) {
            const linhas = r.pc.itens.map(i => [i.grupo, rotuloModulo(i, true), i.qtd, i.pc]);
            linhas.push(['Total', '', '', r.pc.usados + ' de ' + r.pc.disponiveis]);
            const alvo = $('#naval-modulos');
            esvaziar(alvo);
            if (r.pc.itens.length === 0) {
                alvo.appendChild(el('p', { classe: 'naval-explica', texto: 'Nenhum módulo selecionado. A estrutura básica é gratuita.' }));
                return;
            }
            alvo.appendChild(tabela(['Grupo', 'Módulo', 'Quantidade', 'Pontos de Construção'], linhas, l => l[0] === 'Total' ? 'naval-total' : ''));
        }

        function renderizarMateriais(r) {
            const linhas = r.materiais.map(m => [m.nome + ' (' + m.unidade + ')', C.milhar(m.base), m.extra ? '+' + C.milhar(m.extra) : '0', C.milhar(m.total)]);
            if (r.agua > 0) linhas.push(['Água armazenada (litros)', '0', '+' + C.milhar(r.agua), C.milhar(r.agua)]);
            const alvo = $('#naval-materiais');
            esvaziar(alvo);
            alvo.appendChild(tabela(['Recurso', 'Projeto básico', 'Adicional', 'Total'], linhas));
            if (r.material.id !== 'carvalho') {
                alvo.appendChild(el('p', { classe: 'naval-explica', texto: 'A ' + r.material.nome + ' substitui a madeira convencional: a quantidade de madeira não muda, mas ela precisa ser adquirida separadamente.' }));
            }
        }

        function renderizarConstrucao(r) {
            const alvo = $('#naval-construcao');
            esvaziar(alvo);
            const itens = [
                [['Tempo de construção: ', el('strong', { texto: r.construcao.dias + ' dias' })], 'Trabalho contínuo de uma equipe adequada.'],
                [['Investimento-base: ', el('strong', { texto: C.berries(r.construcao.investimento) })], 'Madeiras raras, metais especiais, equipamentos experimentais e mão de obra especializada podem aumentar o custo.'],
                [['Nível de carpinteiro sugerido: ', el('strong', { texto: r.carpinteiro.nivel + ' (' + r.carpinteiro.nome + ')' })], r.carpinteiro.beneficio + (r.carpinteiro.motivos.length ? '. Motivo: ' + r.carpinteiro.motivos.join(', ') : '') + '.']
            ];
            alvo.appendChild(el('ul', { classe: 'sx116' }, itens.map(i => el('li', { classe: 'sx101' }, i[0].concat([el('br'), el('small', { classe: 'naval-dica', texto: i[1] })])))));
        }

        function renderizarFicha(estado) {
            $('#naval-ficha').value = C.fichaTexto(estado, lerIdent());
        }

        function atualizar() {
            const estado = lerEstado();
            const r = C.calcular(estado);
            ajustarControles(r);
            const r2 = C.calcular(lerEstado());
            renderizarResumo(r2);
            renderizarAlertas(r2);
            renderizarDesempenho(r2);
            renderizarModulos(r2);
            renderizarMateriais(r2);
            renderizarConstrucao(r2);
            renderizarFicha(lerEstado());
        }

        function carregarNavio(id) {
            const n = N.navios.filter(x => x.id === id)[0];
            if (!n) return false;
            const d = n.grupo === 'especiais' ? { nome: n.nome } : { tipo: n.nome };
            aplicar(n, d);
            status.textContent = 'Projeto carregado: ' + n.nome + ' (Loja de Barcos). Altere o que quiser para criar a sua versão.';
            return true;
        }

        function carregarExemplo() {
            aplicar(N.exemplo, { nome: N.exemplo.nome });
            status.textContent = 'Projeto carregado: exemplo Mastro Negro, das regras do sistema.';
        }

        function limpar() {
            aplicar({}, {});
            status.textContent = 'Projeto em branco.';
        }

        raiz.addEventListener('input', ev => {
            const t = ev.target;
            const idInst = t.getAttribute && t.getAttribute('data-arm-inst');
            if (idInst) {
                const pecas = $('[data-arm-pecas="' + idInst + '"]');
                const qtd = inteiroDe(t);
                if (qtd === 0) pecas.value = 0;
                else if (inteiroDe(pecas) < qtd) pecas.value = qtd;
            }
            if (t.getAttribute && t.getAttribute('data-campo') === 'navio') return;
            atualizar();
        });
        raiz.addEventListener('change', ev => {
            const t = ev.target;
            if (t.getAttribute && t.getAttribute('data-campo') === 'navio') {
                if (t.value && carregarNavio(t.value)) t.value = '';
                return;
            }
            atualizar();
        });
        raiz.addEventListener('click', ev => {
            const b = ev.target.closest('[data-acao]');
            if (!b || !raiz.contains(b)) return;
            const acao = b.getAttribute('data-acao');
            if (acao === 'exemplo') carregarExemplo();
            else if (acao === 'limpar') limpar();
            else if (acao === 'adicionar-pers') {
                $('#naval-personalizados').appendChild(linhaPersonalizada({}));
                atualizar();
            } else if (acao === 'remover-pers') {
                const linha = b.closest('.naval-pers');
                if (linha) linha.parentElement.removeChild(linha);
                atualizar();
            } else if (acao === 'copiar') copiar($('#naval-ficha').value, b);
        });
        ativarPassos(raiz);

        const botaoExemploRegras = document.getElementById('naval-carregar-exemplo-regras');
        function irParaCalculadora() {
            const secao = document.getElementById('calculadora-naval');
            if (!secao) return;
            const titulo = secao.querySelector('.toggle-title');
            if (titulo && titulo.classList.contains('collapsed')) titulo.click();
            secao.scrollIntoView({ block: 'start' });
        }
        if (botaoExemploRegras) {
            botaoExemploRegras.addEventListener('click', () => {
                carregarExemplo();
                irParaCalculadora();
            });
        }

        limpar();
        const pedido = new URLSearchParams(window.location.search).get('navio');
        if (pedido && carregarNavio(pedido)) {
            const rolar = () => setTimeout(irParaCalculadora, 60);
            if (document.readyState === 'complete') rolar();
            else window.addEventListener('load', rolar);
        }
    }

    function montarCondicao(raiz) {
        raiz.classList.add('naval-calc');
        const atual = entrada('number', { min: 0, inputmode: 'numeric', 'aria-label': 'Pontos de Integridade atuais' });
        const maximo = entrada('number', { min: 0, inputmode: 'numeric', 'aria-label': 'Pontos de Integridade máximos' });
        const saida = el('div', { classe: 'naval-saida' });
        raiz.appendChild(el('div', { classe: 'naval-grade' }, [campo('Pontos de Integridade atuais', atual), campo('Pontos de Integridade máximos', maximo)]));
        raiz.appendChild(saida);
        function atualizar() {
            esvaziar(saida);
            if (!(parseInt(maximo.value, 10) > 0)) {
                saida.appendChild(el('p', { classe: 'naval-explica', texto: 'Informe os Pontos de Integridade máximos do navio.' }));
                return;
            }
            const c = C.condicao(atual.value, maximo.value);
            const penalidade = c.penalidade === null ? 'o navio não consegue navegar normalmente' : (c.penalidade === 0 ? 'nenhuma' : String(c.penalidade) + ' em testes navais');
            saida.appendChild(el('div', { classe: 'naval-alerta naval-info' }, [
                el('strong', { texto: 'Condição: ' + c.condicao + ' (' + c.faixa + ')' }),
                el('ul', {}, [
                    el('li', { texto: 'Integridade restante: ' + Math.round(c.percentual) + '% (' + C.milhar(c.atual) + ' de ' + C.milhar(c.maximo) + ').' }),
                    el('li', { texto: 'Penalidade: ' + penalidade + '.' }),
                    el('li', { texto: c.consequencia })
                ])
            ]));
        }
        raiz.addEventListener('input', atualizar);
        atualizar();
    }

    function montarEvolucao(raiz) {
        raiz.classList.add('naval-calc');
        const saida = el('div', { classe: 'naval-saida' });
        const linhas = N.atributos.map(a => el('div', { classe: 'naval-linha' }, [
            el('span', { classe: 'naval-opcao-texto' }, [el('span', { classe: 'naval-opcao-nome', texto: a.nome + ' (' + a.sigla + ')' }), el('small', { classe: 'naval-dica', 'data-evo-dica': a.sigla })]),
            el('div', { classe: 'naval-duplo' }, [
                el('div', { classe: 'naval-campo' }, [el('label', { texto: 'Nível atual' }), passo({ 'data-evo-de': a.sigla }, 0, 4, 0)]),
                el('div', { classe: 'naval-campo' }, [el('label', { texto: 'Novo nível' }), passo({ 'data-evo-para': a.sigla }, 0, 5, 0)])
            ])
        ]));
        raiz.appendChild(el('div', { classe: 'naval-opcoes' }, linhas));
        raiz.appendChild(saida);
        function atualizar() {
            let total = 0;
            let exige = false;
            const detalhes = [];
            N.atributos.forEach(a => {
                const de = parseInt(raiz.querySelector('[data-evo-de="' + a.sigla + '"]').value, 10) || 0;
                const para = parseInt(raiz.querySelector('[data-evo-para="' + a.sigla + '"]').value, 10) || 0;
                const dica = raiz.querySelector('[data-evo-dica="' + a.sigla + '"]');
                const c = C.custoEvolucao(de, para);
                if (para > de) {
                    dica.textContent = c.total + ' Pontos de Construção de melhoria (' + c.etapas.map(x => 'nível ' + x.nivel + ': ' + x.pc).join(', ') + ')';
                    detalhes.push(a.nome + ' ' + de + ' → ' + para + ': ' + c.total);
                } else {
                    dica.textContent = para < de ? 'O novo nível deve ser maior que o atual.' : 'Sem evolução.';
                }
                total += c.total;
                if (c.exigeAprovacao) exige = true;
            });
            esvaziar(saida);
            saida.appendChild(el('div', { classe: 'naval-alerta naval-info' }, [
                el('strong', { texto: 'Custo total da evolução: ' + total + ' Pontos de Construção de melhoria' }),
                exige ? el('ul', {}, [el('li', { texto: 'O nível 5 exige aprovação do mestre, além de materiais e profissionais adequados.' })]) : null
            ]));
        }
        raiz.addEventListener('input', atualizar);
        ativarPassos(raiz);
        atualizar();
    }

    const raizCalculadora = document.getElementById('naval-calculadora');
    if (raizCalculadora) montarCalculadora(raizCalculadora);
    const raizCondicao = document.getElementById('naval-condicao');
    if (raizCondicao) montarCondicao(raizCondicao);
    const raizEvolucao = document.getElementById('naval-evolucao');
    if (raizEvolucao) montarEvolucao(raizEvolucao);
})();
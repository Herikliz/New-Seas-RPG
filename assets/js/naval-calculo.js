(function () {
    const N = window.NAVAL;

    function achar(lista, id) {
        for (let i = 0; i < lista.length; i++) {
            if (lista[i].id === id) return lista[i];
        }
        return null;
    }

    function inteiro(valor, padrao) {
        const n = parseInt(valor, 10);
        return isNaN(n) ? (padrao === undefined ? 0 : padrao) : n;
    }

    function listaDe(valor, catalogo) {
        if (!Array.isArray(valor)) return [];
        const vistos = {};
        return valor.filter(id => {
            if (!id || vistos[id]) return false;
            vistos[id] = true;
            return catalogo ? !!achar(catalogo, id) : true;
        });
    }

    function milhar(n) {
        return Number(n).toLocaleString('pt-BR');
    }

    function berries(n) {
        return '฿' + milhar(n);
    }

    function normalizar(entrada) {
        const s = entrada || {};
        const atributos = {};
        N.atributos.forEach(a => {
            atributos[a.sigla] = Math.max(0, inteiro((s.atributos || {})[a.sigla]));
        });
        const armamentos = {};
        Object.keys(s.armamentos || {}).forEach(id => {
            if (!achar(N.armamentos, id)) return;
            const a = s.armamentos[id] || {};
            const instalacoes = Math.max(0, inteiro(a.instalacoes));
            if (instalacoes > 0) {
                armamentos[id] = { instalacoes: instalacoes, pecas: Math.max(instalacoes, inteiro(a.pecas, instalacoes)) };
            }
        });
        const compartimentos = {};
        Object.keys(s.compartimentos || {}).forEach(id => {
            if (!achar(N.compartimentos, id)) return;
            const q = Math.max(0, inteiro(s.compartimentos[id]));
            if (q > 0) compartimentos[id] = q;
        });
        const sobrevivencia = listaDe(s.sobrevivencia, N.equipamentosSobrevivencia);
        const posCamara = sobrevivencia.indexOf('camara-frigorifica');
        if (posCamara >= 0) {
            sobrevivencia.splice(posCamara, 1);
            if (!compartimentos['camara-frigorifica']) compartimentos['camara-frigorifica'] = 1;
        }
        const aj = s.ajustes || {};
        const propulsao = achar(N.propulsao, s.propulsao) ? s.propulsao : 'velas-convencionais';
        return {
            categoria: achar(N.categorias, s.categoria) ? s.categoria : N.categorias[0].id,
            atributos: atributos,
            material: achar(N.materiais, s.material) ? s.material : 'carvalho',
            reforco: achar(N.reforcos, s.reforco) ? s.reforco : '',
            pedraDoMar: !!s.pedraDoMar,
            longasViagens: !!s.longasViagens,
            propulsao: propulsao,
            secundarios: listaDe(s.secundarios, N.propulsao).filter(id => id !== propulsao),
            melhorias: listaDe(s.melhorias, N.melhoriasPropulsao),
            mastros: Math.max(0, inteiro(s.mastros)),
            compartimentos: compartimentos,
            navegacao: listaDe(s.navegacao, N.equipamentosNavegacao),
            sobrevivencia: sobrevivencia,
            especiais: listaDe(s.especiais, N.sistemasEspeciais),
            armamentos: armamentos,
            defesas: listaDe(s.defesas, N.defesas),
            exclusivos: listaDe(s.exclusivos, N.exclusivos),
            personalizados: (Array.isArray(s.personalizados) ? s.personalizados : []).map(p => ({
                nome: String((p && p.nome) || '').trim() || 'Sistema personalizado',
                pc: Math.max(0, inteiro(p && p.pc)),
                velocidade: inteiro(p && p.velocidade)
            })),
            comprimento: Math.max(0, inteiro(s.comprimento)),
            tripulacaoMax: Math.max(0, inteiro(s.tripulacaoMax)),
            ajustes: {
                velocidade: inteiro(aj.velocidade),
                manobra: inteiro(aj.manobra),
                navegacao: inteiro(aj.navegacao),
                armamento: inteiro(aj.armamento),
                sistemas: inteiro(aj.sistemas),
                pi: inteiro(aj.pi),
                dias: inteiro(aj.dias),
                berries: inteiro(aj.berries)
            }
        };
    }

    function somarExtras(alvo, extra, vezes) {
        Object.keys(extra || {}).forEach(chave => {
            alvo[chave] = (alvo[chave] || 0) + extra[chave] * vezes;
        });
    }

    function calcular(entrada) {
        const e = normalizar(entrada);
        const cat = achar(N.categorias, e.categoria);
        const erros = [];
        const avisos = [];
        const conferir = [];
        const itens = [];

        function item(grupo, nome, qtd, pc, extra) {
            itens.push(Object.assign({ grupo: grupo, nome: nome, qtd: qtd, pc: pc }, extra || {}));
        }

        let panUsados = 0;
        N.atributos.forEach(a => {
            const nivel = e.atributos[a.sigla];
            panUsados += nivel;
            if (nivel > N.limiteInicialAtributo) {
                erros.push(a.nome + ' (' + a.sigla + ') está no nível ' + nivel + '; o limite inicial de um atributo é ' + N.limiteInicialAtributo + '. O nível 5 só é alcançado por evolução, com aprovação do mestre.');
            }
        });
        if (panUsados > cat.pan) {
            erros.push('Os atributos usam ' + panUsados + ' Pontos de Atributo Naval, mas o porte ' + cat.nome + ' oferece apenas ' + cat.pan + '.');
        }

        const principal = achar(N.propulsao, e.propulsao);
        item('Propulsão', principal.nome, 1, principal.pc, { aprovacao: !!principal.aprovacao });
        const hibrido = e.propulsao === 'sistema-hibrido';
        e.secundarios.forEach(id => {
            const p = achar(N.propulsao, id);
            item('Propulsão', p.nome + (hibrido ? ' (combinado no sistema híbrido)' : ' (sistema secundário)'), 1, hibrido ? 0 : p.pc, { aprovacao: !!p.aprovacao });
        });
        e.melhorias.forEach(id => {
            const m = achar(N.melhoriasPropulsao, id);
            item('Propulsão', m.nome, 1, m.pc);
        });

        N.compartimentos.forEach(c => {
            const q = e.compartimentos[c.id] || 0;
            if (q > 0) item('Compartimentos', c.nome, q, q * c.pc);
        });
        N.equipamentosNavegacao.forEach(c => {
            if (e.navegacao.indexOf(c.id) >= 0) item('Equipamentos de navegação', c.nome, 1, c.pc);
        });
        N.equipamentosSobrevivencia.forEach(c => {
            if (e.sobrevivencia.indexOf(c.id) >= 0) item('Equipamentos de sobrevivência', c.nome, 1, c.pc);
        });
        N.sistemasEspeciais.forEach(c => {
            if (e.especiais.indexOf(c.id) >= 0) item('Sistemas especiais', c.nome, 1, c.pc);
        });

        let instalacoesUsadas = 0;
        N.armamentos.forEach(a => {
            const sel = e.armamentos[a.id];
            if (!sel) return;
            instalacoesUsadas += sel.instalacoes;
            item('Armamentos', a.nome, sel.instalacoes, sel.instalacoes * a.pc, { pecas: sel.pecas, aprovacao: !!a.aprovacao });
        });
        if (instalacoesUsadas > cat.instalacoes) {
            erros.push('As ' + instalacoesUsadas + ' instalações de armamento passam do limite de ' + cat.instalacoes + ' do porte ' + cat.nome + '.');
        }

        N.defesas.forEach(c => {
            if (e.defesas.indexOf(c.id) >= 0) item('Instalações defensivas', c.nome, 1, c.pc);
        });
        N.exclusivos.forEach(c => {
            if (e.exclusivos.indexOf(c.id) >= 0) item('Sistemas exclusivos', c.nome, 1, c.pc, { aprovacao: true });
        });
        e.personalizados.forEach(p => {
            item('Sistemas personalizados', p.nome, 1, p.pc, { aprovacao: true });
        });

        let pcUsados = 0;
        itens.forEach(i => { pcUsados += i.pc; });
        if (pcUsados > cat.pc) {
            erros.push('Os módulos usam ' + pcUsados + ' Pontos de Construção, mas o porte ' + cat.nome + ' oferece ' + cat.pc + '. Não é possível comprar módulos com Pontos de Construção negativos.');
        }

        let bonusMelhorias = 0;
        e.melhorias.forEach(id => { bonusMelhorias += achar(N.melhoriasPropulsao, id).velocidade; });
        const bonusLimitado = Math.min(bonusMelhorias, N.limiteBonusVelocidade);
        let bonusPersonalizado = 0;
        e.personalizados.forEach(p => { bonusPersonalizado += p.velocidade; });
        const velocidadeBase = 2 + 2 * e.atributos.PRO;
        const velocidade = velocidadeBase + bonusLimitado + bonusPersonalizado + e.ajustes.velocidade;
        const horasPorQuadrado = Math.max(N.escalaVelocidade.minimoHoras, N.escalaVelocidade.constante - velocidade);
        const aceleracao = e.melhorias.indexOf('sistema-aceleracao') >= 0 ? velocidade + 2 : null;

        const sistemasDeVela = ['velas-convencionais', 'velas-reforcadas', 'velas-multiplas', 'sistema-hibrido'];
        const sistemasDeHelice = ['helices-mecanicas', 'sistema-hibrido'];
        const todosSistemas = [e.propulsao].concat(e.secundarios);
        if (e.melhorias.indexOf('velas-alta-eficiencia') >= 0 && !todosSistemas.some(id => sistemasDeVela.indexOf(id) >= 0)) {
            avisos.push('Velas de alta eficiência exigem um sistema de velas na propulsão.');
        }
        if (e.melhorias.indexOf('helices-reforcadas') >= 0 && !todosSistemas.some(id => sistemasDeHelice.indexOf(id) >= 0)) {
            avisos.push('Hélices reforçadas exigem hélices mecânicas ou um sistema híbrido na propulsão.');
        }
        if (bonusMelhorias > N.limiteBonusVelocidade) {
            avisos.push('O bônus comum de Velocidade foi limitado a +' + N.limiteBonusVelocidade + '.');
        }
        if (hibrido && e.secundarios.length !== 2) {
            avisos.push('O sistema híbrido combina dois sistemas compatíveis. Marque os dois sistemas combinados; o custo deles já está incluído no sistema híbrido.');
        }

        const material = achar(N.materiais, e.material);
        const fontesReforco = [];
        if (e.reforco) {
            const r = achar(N.reforcos, e.reforco);
            fontesReforco.push({ nome: r.nome, pi: r.pi });
        }
        if (e.defesas.indexOf('reforco-lateral') >= 0) {
            fontesReforco.push({ nome: 'Reforço lateral', pi: achar(N.defesas, 'reforco-lateral').pi });
        }
        const bonusReforco = fontesReforco.length ? fontesReforco[0].pi : 0;
        if (fontesReforco.length > 1) {
            avisos.push('Apenas o material principal e um reforço estrutural fornecem bônus de integridade. Somente o bônus de ' + fontesReforco[0].nome + ' foi contado.');
        }
        const piCasco = e.atributos.CAS * N.pontosPorNivelCasco;
        const piTotal = Math.max(0, cat.piBase + piCasco + material.pi + bonusReforco + e.ajustes.pi);

        const manobra = e.atributos.MAN + e.ajustes.manobra;
        const bonusCedro = material.navegacaoLongasViagens && e.longasViagens ? material.navegacaoLongasViagens : 0;
        const navegacao = e.atributos.NAV + e.ajustes.navegacao + bonusCedro;
        const armamento = e.atributos.ARM + e.ajustes.armamento;
        const sistemas = e.atributos.SIS + e.ajustes.sistemas;

        const dormitorios = e.compartimentos.dormitorio || 0;
        const capacidadeDormitorios = dormitorios * cat.dormitorio;

        const extras = {};
        N.compartimentos.forEach(c => {
            const q = e.compartimentos[c.id] || 0;
            if (!c.extra || q === 0) return;
            const vezes = c.extraAdicional ? Math.max(0, q - 1) : q;
            somarExtras(extras, c.extra, vezes);
        });
        N.defesas.forEach(c => { if (c.extra && e.defesas.indexOf(c.id) >= 0) somarExtras(extras, c.extra, 1); });
        N.sistemasEspeciais.forEach(c => { if (c.extra && e.especiais.indexOf(c.id) >= 0) somarExtras(extras, c.extra, 1); });
        N.exclusivos.forEach(c => { if (c.extra && e.exclusivos.indexOf(c.id) >= 0) somarExtras(extras, c.extra, 1); });
        somarExtras(extras, N.extrasMastroAdicional, e.mastros);
        N.armamentos.forEach(a => {
            const sel = e.armamentos[a.id];
            if (sel && a.extraPorPeca) somarExtras(extras, a.extraPorPeca, sel.pecas);
        });

        const materiais = N.recursos.map(r => ({
            id: r.id,
            nome: r.nome,
            unidade: r.unidade,
            base: cat.materiais[r.id],
            extra: extras[r.id] || 0,
            total: cat.materiais[r.id] + (extras[r.id] || 0)
        }));
        const agua = extras.agua || 0;

        const diasConstrucao = Math.max(0, cat.tempoDias + e.ajustes.dias);
        const investimento = Math.max(0, cat.investimento + e.ajustes.berries);

        const energiaDisponivel = e.especiais.some(id => achar(N.sistemasEspeciais, id).energia) || e.exclusivos.some(id => achar(N.exclusivos, id).energia);
        const sistemasTecnologicos = [];
        e.navegacao.forEach(id => { const x = achar(N.equipamentosNavegacao, id); if (x.tecnologico) sistemasTecnologicos.push(x.nome); });
        e.sobrevivencia.forEach(id => { const x = achar(N.equipamentosSobrevivencia, id); if (x.tecnologico) sistemasTecnologicos.push(x.nome); });
        e.especiais.forEach(id => { const x = achar(N.sistemasEspeciais, id); if (x.tecnologico) sistemasTecnologicos.push(x.nome); });
        e.exclusivos.forEach(id => { const x = achar(N.exclusivos, id); if (x.tecnologico) sistemasTecnologicos.push(x.nome); });
        if (sistemasTecnologicos.length > 0 && !energiaDisponivel) {
            conferir.push('Sistemas tecnológicos precisam de energia: ' + sistemasTecnologicos.join(', ') + '. Nenhum gerador, bateria ou Núcleo Energético foi selecionado.');
        }

        if (e.tripulacaoMax > 0 && dormitorios * cat.dormitorio < e.tripulacaoMax) {
            conferir.push('Os dormitórios acomodam ' + capacidadeDormitorios + ' pessoas e a capacidade máxima de tripulação é ' + e.tripulacaoMax + '. Dormitórios adicionais multiplicam a capacidade.');
        }
        if (e.comprimento > 0 && (e.comprimento < cat.comprimentoMin || e.comprimento > cat.comprimentoMax)) {
            erros.push('O comprimento de ' + e.comprimento + ' metros está fora da faixa do porte ' + cat.nome + ' (' + cat.comprimentoMin + ' a ' + cat.comprimentoMax + ' metros).');
        }
        if (e.tripulacaoMax > 0 && (e.tripulacaoMax < cat.tripulacaoMin || e.tripulacaoMax > cat.tripulacaoMax)) {
            erros.push('A capacidade de ' + e.tripulacaoMax + ' tripulantes está fora da faixa do porte ' + cat.nome + ' (' + cat.tripulacaoMin + ' a ' + cat.tripulacaoMax + ' pessoas).');
        }
        if (material.especial) {
            avisos.push(material.nome + ' é extremamente rara: só é adquirida em suas ilhas de origem e exige investimento elevado.');
        }
        if (e.reforco) {
            conferir.push('A liga metálica reforçada aumenta o peso da embarcação e pode reduzir a manobrabilidade. Os metais especiais precisam ser conseguidos junto ao mestre.');
        }
        if (e.pedraDoMar) {
            conferir.push('O Revestimento de Pedra do Mar exige especialistas e materiais raros, e só cobre partes específicas do casco.');
        }
        const comDisponibilidade = [];
        e.navegacao.forEach(id => { const x = achar(N.equipamentosNavegacao, id); if (x.disponibilidade) comDisponibilidade.push(x.nome); });
        if (comDisponibilidade.length > 0) {
            conferir.push(comDisponibilidade.join(' e ') + ' depende da disponibilidade desse instrumento no cenário.');
        }
        const aprovacoes = [];
        itens.forEach(i => { if (i.aprovacao) aprovacoes.push(i.nome); });
        if (e.exclusivos.length + e.personalizados.length > 0 || aprovacoes.length > 0) {
            conferir.push('Exigem aprovação do mestre: ' + aprovacoes.filter((n, i, a) => a.indexOf(n) === i).join(', ') + '.');
        }
        const niveis = { 1: [], 2: [], 3: [], 4: [], 5: [] };
        if (material.especial) niveis[5].push(material.nome);
        if (e.propulsao === 'propulsao-experimental' || e.secundarios.indexOf('propulsao-experimental') >= 0) niveis[5].push('Propulsão experimental');
        if (e.armamentos['canhao-experimental']) niveis[5].push('Canhão experimental');
        e.personalizados.forEach(p => {
            if (p.pc >= 8) niveis[5].push(p.nome + ' (sistema extraordinário)');
            else niveis[4].push(p.nome + ' (sistema personalizado)');
        });
        e.exclusivos.forEach(id => { niveis[4].push(achar(N.exclusivos, id).nome); });
        sistemasTecnologicos.forEach(n => niveis[3].push(n));
        e.especiais.forEach(id => { if (achar(N.sistemasEspeciais, id).energia) niveis[3].push(achar(N.sistemasEspeciais, id).nome); });
        if (e.pedraDoMar) niveis[3].push('Revestimento de Pedra do Mar');
        todosSistemas.forEach(id => { if (['rodas-de-pas', 'helices-mecanicas', 'sistema-hibrido'].indexOf(id) >= 0) niveis[3].push(achar(N.propulsao, id).nome); });
        if (e.categoria === 'colossal') niveis[3].push('Porte Colossal');
        const temModulos = itens.some(i => i.pc > 0);
        if (e.categoria === 'medio' || e.categoria === 'grande' || temModulos) niveis[2].push('Embarcação convencional');
        let nivelCarpinteiro = 1;
        for (let n = 5; n >= 1; n--) {
            if (niveis[n].length > 0) { nivelCarpinteiro = n; break; }
        }
        const dadosNivel = N.niveisCarpinteiro[nivelCarpinteiro - 1];

        return {
            estado: e,
            categoria: cat,
            erros: erros,
            avisos: avisos,
            conferir: conferir,
            pan: { usados: panUsados, disponiveis: cat.pan, restante: cat.pan - panUsados },
            pc: { usados: pcUsados, disponiveis: cat.pc, restante: cat.pc - pcUsados, itens: itens },
            instalacoes: { usadas: instalacoesUsadas, limite: cat.instalacoes },
            integridade: {
                base: cat.piBase,
                casco: piCasco,
                material: material.pi,
                reforco: bonusReforco,
                ajuste: e.ajustes.pi,
                total: piTotal
            },
            velocidade: {
                base: velocidadeBase,
                melhorias: bonusLimitado,
                personalizados: bonusPersonalizado,
                ajuste: e.ajustes.velocidade,
                total: velocidade,
                horasPorQuadrado: horasPorQuadrado,
                aceleracao: aceleracao
            },
            manobra: manobra,
            navegacao: navegacao,
            armamento: armamento,
            sistemas: sistemas,
            tripulacao: {
                minimaOperacional: cat.tripulacaoOperacional,
                dormitorios: dormitorios,
                capacidadeDormitorios: capacidadeDormitorios
            },
            materiais: materiais,
            agua: agua,
            construcao: { dias: diasConstrucao, investimento: investimento },
            carpinteiro: { nivel: nivelCarpinteiro, nome: dadosNivel.nome, beneficio: dadosNivel.beneficio, motivos: niveis[nivelCarpinteiro] },
            material: material,
            reforcoEstrutural: fontesReforco.length ? fontesReforco[0].nome : '',
            ok: erros.length === 0
        };
    }

    function nomes(lista, ids) {
        return ids.map(id => achar(lista, id).nome);
    }

    function fichaTexto(entrada, ident) {
        const e = normalizar(entrada);
        const r = calcular(e);
        const cat = r.categoria;
        const d = ident || {};
        const linhas = [];

        function titulo(t) {
            if (linhas.length > 0) linhas.push('');
            linhas.push('*' + t + '*');
        }

        function campo(rotulo, valor) {
            const v = valor === undefined || valor === null ? '' : String(valor).trim();
            linhas.push('- ' + rotulo + ':' + (v ? ' ' + v : ''));
        }

        function qtdNome(lista, ids) {
            return nomes(lista, ids).join(', ');
        }

        function comQuantidade(id) {
            const c = achar(N.compartimentos, id);
            const q = e.compartimentos[id] || 0;
            if (q === 0) return '';
            return q > 1 ? q + ' ' + c.plural.toLowerCase() : c.nome;
        }

        titulo('Identificação');
        campo('Nome', d.nome);
        campo('Alcunha', d.alcunha);
        campo('Tipo de embarcação', d.tipo);
        campo('Categoria', cat.nome);
        campo('Bandeira', d.bandeira);
        campo('Capitão', d.capitao);
        campo('Carpinteiro responsável', d.carpinteiro);
        campo('Estaleiro de construção', d.estaleiro);

        titulo('Dimensões');
        campo('Comprimento', e.comprimento > 0 ? e.comprimento + ' metros' : '');
        campo('Largura', d.largura);
        campo('Altura', d.altura);
        campo('Calado', d.calado);
        campo('Número de conveses', d.conveses);
        campo('Capacidade máxima de tripulação', e.tripulacaoMax > 0 ? e.tripulacaoMax + ' pessoas' : '');
        campo('Capacidade de carga', d.carga);

        titulo('Atributos Navais');
        N.atributos.forEach(a => campo(a.nome + ' (' + a.sigla + ')', e.atributos[a.sigla]));

        titulo('Desempenho');
        campo('Pontos de Integridade máximos', r.integridade.total);
        campo('Velocidade', r.velocidade.total + ' (' + r.velocidade.horasPorQuadrado + ' horas por quadrado)' + (r.velocidade.aceleracao ? '; ' + r.velocidade.aceleracao + ' durante um turno de aceleração' : ''));
        campo('Manobrabilidade final', r.manobra);
        campo('Eficiência de navegação', r.navegacao);
        campo('Eficiência de armamento', r.armamento);
        campo('Eficiência dos sistemas', r.sistemas);

        titulo('Construção');
        campo('Material principal', r.material.nome);
        const secundarios = [];
        if (e.pedraDoMar) secundarios.push(N.pedraDoMar.nome);
        campo('Materiais secundários', secundarios.join(', '));
        campo('Reforços estruturais', r.reforcoEstrutural);
        campo('Pontos de Construção disponíveis', r.pc.disponiveis);
        campo('Pontos de Construção utilizados', r.pc.usados);
        campo('Investimento total', berries(r.construcao.investimento));
        campo('Tempo de construção', r.construcao.dias + ' dias');

        titulo('Propulsão');
        campo('Sistema principal', achar(N.propulsao, e.propulsao).nome);
        campo('Sistemas secundários', qtdNome(N.propulsao, e.secundarios));
        campo('Melhorias', qtdNome(N.melhoriasPropulsao, e.melhorias) + (e.mastros > 0 ? (e.melhorias.length ? '; ' : '') + e.mastros + ' mastros adicionais' : ''));

        titulo('Compartimentos');
        campo('Convés', 'Convés básico');
        campo('Cabine do capitão', comQuantidade('cabine-capitao'));
        campo('Dormitórios', e.compartimentos.dormitorio ? e.compartimentos.dormitorio + ' (acomodam ' + r.tripulacao.capacidadeDormitorios + ' pessoas)' : '');
        campo('Cozinha', comQuantidade('cozinha'));
        campo('Refeitório', comQuantidade('refeitorio'));
        campo('Enfermaria', comQuantidade('enfermaria'));
        campo('Oficina', [comQuantidade('oficina-carpintaria'), comQuantidade('oficina-mecanica')].filter(Boolean).join(', '));
        campo('Armazenamento', ['Armazenamento reduzido', comQuantidade('deposito')].filter(Boolean).join(', '));
        const especiaisIds = ['banheiros', 'biblioteca', 'sala-navegacao', 'camara-frigorifica', 'sala-treinamento', 'laboratorio', 'sala-mapas', 'sala-reunioes', 'jardim-interno', 'estufa', 'sala-tesouros', 'prisao'];
        campo('Compartimentos especiais', especiaisIds.map(id => comQuantidade(id)).filter(Boolean).join(', '));

        titulo('Equipamentos');
        campo('Equipamentos de navegação', qtdNome(N.equipamentosNavegacao, e.navegacao));
        campo('Equipamentos de sobrevivência', qtdNome(N.equipamentosSobrevivencia, e.sobrevivencia));
        campo('Sistemas tecnológicos', qtdNome(N.sistemasEspeciais, e.especiais));
        campo('Sistemas exclusivos', nomes(N.exclusivos, e.exclusivos).concat(e.personalizados.map(p => p.nome)).join(', '));

        function textoArmas(ids) {
            return ids.filter(id => e.armamentos[id]).map(id => {
                const a = achar(N.armamentos, id);
                const s = e.armamentos[id];
                return a.nome + ': ' + s.instalacoes + (s.instalacoes === 1 ? ' instalação' : ' instalações') + ' com ' + s.pecas + (s.pecas === 1 ? ' peça' : ' peças');
            }).join('; ');
        }

        titulo('Armamentos');
        campo('Canhões', textoArmas(['canhao-convencional', 'canhao-pesado', 'canhao-giratorio']));
        campo('Armas pesadas', textoArmas(['morteiro', 'canhao-experimental']));
        campo('Armas auxiliares', textoArmas(['lancador-arpoes', 'lancador-redes', 'lancador-fumaca', 'lancador-incendiarios', 'plataforma-disparo']));
        campo('Instalações defensivas', qtdNome(N.defesas, e.defesas));

        titulo('Tripulação');
        campo('Capitão', '');
        campo('Navegador', '');
        campo('Carpinteiro', '');
        campo('Timoneiro', '');
        campo('Cozinheiro', '');
        campo('Médico', '');
        campo('Engenheiro', '');
        campo('Atiradores', '');
        campo('Demais tripulantes', '');

        titulo('Aparência');
        ['Formato do casco', 'Proa', 'Popa', 'Convés', 'Velas', 'Bandeira', 'Decoração', 'Características visuais'].forEach(c => campo(c, ''));

        titulo('Manutenção');
        campo('Estado estrutural', 'Conservado');
        campo('Última manutenção', '');
        campo('Materiais necessários', '');
        campo('Reparos pendentes', '');

        titulo('Histórico');
        ['Data de construção', 'Modificações realizadas', 'Melhorias adquiridas', 'Acontecimentos importantes'].forEach(c => campo(c, ''));

        titulo('Aprovação');
        campo('Carpinteiro responsável', d.carpinteiro);
        campo('Adm responsável', '');
        campo('Status da embarcação', '');

        return linhas.join('\n');
    }

    function condicao(piAtual, piMaximo) {
        const maximo = Math.max(0, inteiro(piMaximo));
        const atual = Math.max(0, Math.min(maximo, inteiro(piAtual)));
        const percentual = maximo > 0 ? atual / maximo * 100 : 0;
        let achada = N.condicoesDano[N.condicoesDano.length - 1];
        if (atual > 0) {
            achada = N.condicoesDano.filter(c => c.minimo > 0).find(c => percentual >= c.minimo) || N.condicoesDano[3];
        }
        return { atual: atual, maximo: maximo, percentual: percentual, condicao: achada.condicao, faixa: achada.faixa, penalidade: achada.penalidade, consequencia: achada.consequencia };
    }

    function custoEvolucao(de, para) {
        const inicio = Math.max(0, inteiro(de));
        const fim = Math.max(0, inteiro(para));
        let total = 0;
        const etapas = [];
        for (let n = inicio + 1; n <= fim; n++) {
            const regra = N.evolucaoAtributos.find(x => x.nivel === n);
            if (!regra) continue;
            total += regra.pc;
            etapas.push({ nivel: n, pc: regra.pc });
        }
        return { total: total, etapas: etapas, exigeAprovacao: fim >= 5 };
    }

    window.NavalCalc = {
        achar: achar,
        normalizar: normalizar,
        calcular: calcular,
        fichaTexto: fichaTexto,
        condicao: condicao,
        custoEvolucao: custoEvolucao,
        milhar: milhar,
        berries: berries
    };
})();
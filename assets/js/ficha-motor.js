(function () {
    "use strict";
    var NS = (window.NSF = window.NSF || {});
    var D = NS.dados;
    var LIM = D.limites;

    var RANKING_VERSAO = 2;
    var CIBORGUE = {
        1: { bonus: 0.15, fem: "Básica", masc: "Básico" },
        2: { bonus: 0.25, fem: "Intermediária", masc: "Intermediário" },
        3: { bonus: 0.4, fem: "Avançada", masc: "Avançado" },
    };
    var PADRINHO_BONUS = 0.1;
    // o buff dos aliados não se acumula: vale só um nível por vez
    var ALIADO_CONTAGIANTE = { basico: { nome: "Básico", pct: 5 }, intermediario: { nome: "Intermediário", pct: 10 }, avancado: { nome: "Avançado", pct: 15 } };
    function aliadoContagiante(i) {
        return Object.prototype.hasOwnProperty.call(ALIADO_CONTAGIANTE, i.aliadoContagiante) ? ALIADO_CONTAGIANTE[i.aliadoContagiante] : null;
    }
    var K_DANO = 25000;
    var CLASSES_EXTRAS = [
        { id: "classe6", req: 50000, prev: null },
        { id: "classe7", req: 65000, prev: "classe6" },
        { id: "classe8", req: 80000, prev: "classe7" },
    ];
    var CONFLITO_CLASSE = { Combatente: "Atirador", Atirador: "Combatente" };
    var ATTR4 = ["d", "f", "r", "v"], DF = ["d", "f"], RV = ["r", "v"];
    var AMI5 = ["amiAlc", "amiDur", "amiPot", "amiVel", "amiDesp"];
    var CHAVES = ["d", "f", "r", "v", "esp", "ha", "ho", "hr", "ami", "refl", "vcorp",
        "amiAlc", "amiDur", "amiPot", "amiVel", "amiDesp", "vAgua", "reflAgua", "vcorpAgua", "dano", "ignRes"];
    var RACA_ESCOLHA = { Humano: { df: 0.1, rv: 0.1 }, Kuja: { df: 0.15, rv: 0.1 }, Mink: { df: 0.05, rv: 0 } };
    var RACAS_AGUA = ["Sereiano", "Tritão"];
    var BONUS_AGUA = 0.2;
    var BONUS_CHARLOTTE = 0.05; // somado ao buff escolhido de cada raça da mistura Charlotte
    var NOME_BUFF = { d: "Destreza", f: "Força", r: "Resistência", v: "Velocidade", esp: "Espírito", ami: "Akuma no Mi", vAgua: "Velocidade dentro d'água" };

    function n(x) { x = Number(x); return isFinite(x) ? x : 0; }
    function arredondar(x) {
        x = n(x);
        return (x < 0 ? -Math.ceil(-x - 0.5 - 1e-6) : Math.ceil(x - 0.5 - 1e-6)) + 0;
    }
    function zeros() { var o = {}; CHAVES.forEach(function (k) { o[k] = 0; }); return o; }
    function clone(o) { return JSON.parse(JSON.stringify(o)); }
    function ehFeminino(info) {
        if (info.genero === "Mulher") return true;
        if (info.genero === "Homem" || info.genero === "Não-binário") return false;
        return info.sexo === "Feminino";
    }
    function fmt(x) { return n(x).toLocaleString("pt-BR"); }
    function nivelClasse(txt) {
        var m = txt && String(txt).match(/^(.+) (\d+)$/);
        return m ? { base: m[1], nivel: parseInt(m[2], 10) } : null;
    }
    function classeDominada(info) {
        var slots = [info.classe, info.classe2, info.classe3, info.classe4, info.classe5];
        var base = null;
        for (var k = 0; k < slots.length; k++) {
            var c = nivelClasse(slots[k]);
            if (!c || c.nivel !== k + 1) return null;
            if (base === null) base = c.base; else if (c.base !== base) return null;
        }
        return base;
    }
    function niveisDeClasse(info) {
        var lv = {};
        function add(b, l) { lv[b] = Math.max(lv[b] || 0, l); }
        [info.classe, info.classe2, info.classe3, info.classe4, info.classe5].forEach(function (c) {
            var m = nivelClasse(c); if (m) add(m.base, m.nivel);
        });
        if (classeDominada(info)) CLASSES_EXTRAS.forEach(function (s, idx) { if (info[s.id]) add(info[s.id], idx + 1); });
        return lv;
    }
    function faseCiborgue(info) {
        var f = parseInt(info && info.ciborgue, 10);
        return CIBORGUE[f] ? f : 0;
    }
    function ehZoan(info) {
        var a = info.akumaNome;
        if (!a) return false;
        return ["Zoan", "Zoan Ancestral", "Zoan Mítica"].some(function (t) { return (D.akumas[t] || []).indexOf(a) >= 0; });
    }
    // com "Destreza/Força" na página da fruta, o jogador decide em qual dos dois o bônus entra; as Zoans sem essa escolha ficam em zoanSemEscolha
    function zoanTemEscolha(info) { return ehZoan(info) && D.zoanSemEscolha.indexOf(info.akumaNome) < 0; }
    function temAkuma(info) { return !!(info.akumaNome && info.akumaNome !== "nenhuma" && String(info.akumaNome).trim() !== ""); }

    // especialização do Treinamento de Cavaleiro: só existe a partir de 15.000 pontos base
    function especCavaleiro(info, tb) {
        if (n(tb) < 15000 || (info.habilidadesExclusivas || []).indexOf("Treinamento de Cavaleiro") < 0) return "";
        return ["ofensiva", "defensiva"].indexOf(info.habCavaleiroEspec) >= 0 ? info.habCavaleiroEspec : "";
    }

    // Pela Honra: +15% ativo em dois atributos diferentes, a partir de 25.000 pontos base, só enquanto estiver ligado
    function atributosPelaHonra(info) {
        if (!info.habPelaHonraAtivo) return [];
        return [info.habPelaHonraAttr1, info.habPelaHonraAttr2].filter(function (k, x, l) { return ATTR4.indexOf(k) >= 0 && l.indexOf(k) === x; });
    }

    function linhagemEfetiva(info, ehNPC) {
        var ln = info.linhagem;
        if (!ln || ln === "Nenhuma" || !D.linhagens[ln]) return "";
        var def = D.linhagens[ln];
        if (def.req && def.req.indexOf(info.raca) < 0 && !(ehNPC && info.raca === "Outra")) return "";
        if (["Bucaneiro", "Oni", "Lunariano"].indexOf(info.raca) >= 0) return "";
        if (ln === "Charlotte" && ["Wotan", "Meio-Gigante"].indexOf(info.raca) >= 0) return "";
        return ln;
    }

    function buffsEscolhiveis(r) {
        var out = [];
        if (!r || r === "Outra" || !D.racas[r]) return out;
        var tab = D.racas[r], e = RACA_ESCOLHA[r] || {};
        ATTR4.forEach(function (k) {
            var v = (tab[k] > 0 ? tab[k] : 0) + (k === "d" || k === "f" ? e.df || 0 : e.rv || 0);
            if (v > 0) out.push({ k: k, v: v + BONUS_CHARLOTTE });
        });
        if (tab.esp > 0) out.push({ k: "esp", v: tab.esp + BONUS_CHARLOTTE });
        if (RACAS_AGUA.indexOf(r) >= 0) out.push({ k: "vAgua", v: BONUS_AGUA + BONUS_CHARLOTTE });
        return out;
    }
    function opcoesBuffRaca(r) {
        return buffsEscolhiveis(r).map(function (o) { return [o.k, NOME_BUFF[o.k] + " (+" + arredondar(o.v * 100) + "%)"]; });
    }

    function nomeDaRaca(r, custom) { return r === "Outra" ? String(custom || "").trim() || "Raça personalizada" : r || "Sem raça"; }

    function habilidadesObrigatorias(info, ln) {
        var m = (D.habilidadesLinhagem[ln] || []).slice();
        function porRaca(r) {
            if (r === "Bucaneiro") m.push("Constituição Única", "Herança dos Gigantes");
            if (r === "Lunariano") m.push("Fúria Ardente", "Herança Celestial");
            if (r === "Oni") m.push("Contração Muscular", "Constituição Demoníaca");
        }
        porRaca(info.raca);
        if (info.linhagem === "Charlotte") porRaca(info.raca2);
        return m;
    }
    function nomeHabilidade(h, fem) {
        if (fem) {
            if (h === "Filho do Mar") return "Filha do Mar";
            if (h === "O Escolhido") return "A Escolhida";
            if (h === "Batedor de Carteiras") return "Batedora de Carteiras";
        }
        return h;
    }

    function estagioHab(i, h, tb) {
        var lista = D.habilidadesEstagios[h];
        if (!lista) return 0;
        var minimo = lista[0].pontos === 0 ? 1 : 0;
        var m = parseInt(i && i.habEstagios ? i.habEstagios[h] : NaN, 10);
        if (isNaN(m)) m = minimo;
        m = Math.max(minimo, Math.min(lista.length, m));
        while (m > 0 && n(tb) < lista[m - 1].pontos) m--;
        return m;
    }

    function acumularBuffs(lista, alvoPct, alvoFlat, fechado) {
        (lista || []).forEach(function (b) {
            var alvos = [b.stat];
            if (b.stat === "tudoAttr") alvos = ATTR4;
            else if (b.stat === "tudoEsp") alvos = ["esp", "ha", "ho", "hr"];
            else if (b.stat === "tudoAmi") alvos = AMI5;
            alvos.forEach(function (t) {
                var v = n(b.val);
                if (b.type === "pct") { if (alvoPct[t] !== undefined) alvoPct[t] += v / 100; }
                else if (alvoFlat[t] !== undefined) alvoFlat[t] += v;
            });
        });
    }

    function calcular(char, op) {
        op = op || {};
        var i = char.info || {};
        var ehNPC = !!char.isNPC;
        var st = char.stats || {};
        var ss = char.substats || {};
        var R = {};
        var base = { d: n(st.d), f: n(st.f), r: n(st.r), v: n(st.v) };
        var totalBase = base.d + base.f + base.r + base.v;
        var rc = i.raca, rc2 = i.raca2;
        var ln = linhagemEfetiva(i, ehNPC);
        var fem = ehFeminino(i);
        var bon = zeros(), flat = zeros(), ib = zeros(), ifl = zeros();
        var fontes = [], pendentes = [], foto = null;
        function fotografar() {
            foto = { bon: {}, flat: {}, ib: {}, ifl: {} };
            CHAVES.forEach(function (k) { foto.bon[k] = bon[k]; foto.flat[k] = flat[k]; foto.ib[k] = ib[k]; foto.ifl[k] = ifl[k]; });
        }
        function marcar(grupo, origem, motivo) {
            var itens = [];
            CHAVES.forEach(function (k) {
                var p = Math.round((bon[k] - foto.bon[k]) * 10000) / 100, a = Math.round((ib[k] - foto.ib[k]) * 10000) / 100;
                if (p) itens.push({ k: k, ativo: false, pct: true, v: p });
                if (flat[k] !== foto.flat[k]) itens.push({ k: k, ativo: false, pct: false, v: flat[k] - foto.flat[k] });
                if (a) itens.push({ k: k, ativo: true, pct: true, v: a });
                if (ifl[k] !== foto.ifl[k]) itens.push({ k: k, ativo: true, pct: false, v: ifl[k] - foto.ifl[k] });
            });
            if (itens.length) fontes.push({ grupo: grupo, origem: origem, motivo: motivo || "", itens: itens });
            pendentes.forEach(function (p) { if (!p.origem) { p.grupo = grupo; p.origem = origem; } });
            fotografar();
        }
        fotografar();
        // escolhas que o jogador ainda não fez; "usa" é o atributo em que o buff entra enquanto isso, se houver
        function conferirEscolha(campo, opcoes, usa) {
            if (opcoes.every(function (o) { return o.k !== i[campo]; })) pendentes.push({ campo: campo, opcoes: opcoes, usa: usa || "" });
        }
        function escolher(campo, atributos, v, padrao) {
            if (!v) return;
            var k = atributos.indexOf(i[campo]) >= 0 ? i[campo] : padrao;
            if (k) bon[k] += v;
            conferirEscolha(campo, atributos.map(function (a) { return { k: a, v: v }; }), k);
        }

        if (i.alcunhasList && i.alcunhaAtiva) {
            var at = i.alcunhasList.filter(function (a) { return a.nome === i.alcunhaAtiva; })[0];
            if (at && at.buffs) {
                acumularBuffs(at.buffs.filter(function (b) {
                    return !b.cond || (i.alcunhaCondicoes && i.alcunhaCondicoes[b.cond]);
                }), bon, flat);
                marcar("Alcunha", at.nome, "Alcunha ativa.");
            }
        }

        var nBaseAmi = 0;
        ["hasAmiAlc", "hasAmiDur", "hasAmiPot", "hasAmiVel"].forEach(function (k) { if (i[k]) nBaseAmi++; });
        var somaSubs = n(ss.amiAlc) + n(ss.amiDur) + n(ss.amiPot) + n(ss.amiVel);
        var controle = nBaseAmi > 0 ? parseFloat(((somaSubs / (nBaseAmi * LIM.akumaPorAtributo)) * 100).toFixed(2)) : 0;
        var zoan = ehZoan(i), sujiSuji = i.akumaNome === "Suji Suji no Mi";
        var forma = sujiSuji ? "Completa" : (zoan ? (i.zoanForma || "Comum") : "Comum");
        var multZoan = forma === "Completa" ? 1 : forma === "Híbrida" ? 0.5 : forma === "Instável" ? 0.3333 : 0;
        var zb = { f: 0, d: 0, r: 0, v: 0 };
        if (zoan || sujiSuji) {
            zb.f = arredondar(n(i.zoanBuffF) * multZoan) / 100;
            zb.d = arredondar(n(i.zoanBuffD) * multZoan) / 100;
            zb.r = arredondar(n(i.zoanBuffR) * multZoan) / 100;
            zb.v = arredondar(n(i.zoanBuffV) * multZoan) / 100;
        }

        (i.armasEquipadasList || []).forEach(function (a) {
            if (a.ativo && a.stat && n(a.val) !== 0) {
                acumularBuffs([a], ib, ifl);
                marcar("Item", a.nome || "Item sem nome", "Item equipado e ativado no inventário.");
            }
        });
        var aliado = aliadoContagiante(i);
        if (aliado) {
            ATTR4.forEach(function (t) { ib[t] += aliado.pct / 100; });
            marcar("Aliados", "Espírito Contagiante " + aliado.nome + " de aliados", "Aliado na mesma ilha, +" + aliado.pct + "%. Não se acumula.");
        }
        Object.keys(ib).forEach(function (k) { if (ib[k] > 1) ib[k] = 1; });
        marcar("Limite", "Limite de 100% dos buffs externos", "Itens e aliados dividem o mesmo limite. O que passa de 100% não conta.");
        AMI5.forEach(function (k) { ib[k] += ib.ami; ifl[k] += ifl.ami; });
        ib.ami = 0; ifl.ami = 0;
        fotografar();

        var lvComb = niveisDeClasse(i).Combatente || 0;
        escolher("selClasseDF", DF, lvComb * 0.05);
        marcar("Classe", "Combatente " + lvComb, "+5% por nível de Combatente, no atributo que você escolheu.");
        if (i.apadrinhado === true) escolher("padrinhoAttr", ATTR4, PADRINHO_BONUS);
        marcar("Padrinho", "Apadrinhamento", "+10% no atributo que você escolheu.");
        var cib = faseCiborgue(i);
        if (cib) ATTR4.forEach(function (t) { bon[t] += CIBORGUE[cib].bonus; });
        if (cib) marcar("Ciborgue", "Ciborgue " + CIBORGUE[cib][fem ? "fem" : "masc"], "Fase " + cib + " da modificação corporal, em todos os atributos.");

        function buffsCustom(lista) {
            (lista || []).forEach(function (b) {
                var v = parseInt(b.val, 10) || 0; if (!v) return;
                if (b.type === "pct") { if (bon[b.stat] !== undefined) bon[b.stat] += v / 100; }
                else if (flat[b.stat] !== undefined) flat[b.stat] += v;
            });
        }
        function aplicarRaca(r, custom) {
            if (D.racas[r]) { ATTR4.forEach(function (t) { bon[t] += D.racas[r][t] || 0; }); bon.esp += D.racas[r].esp || 0; }
            else if (ehNPC && r === "Outra") buffsCustom(custom);
            var e = RACA_ESCOLHA[r];
            if (e) { escolher("selDF", DF, e.df); escolher("selRV", RV, e.rv); }
        }
        function aplicarRacaCharlotte(r, campo, custom) {
            if (D.racas[r]) { ATTR4.forEach(function (t) { var v = D.racas[r][t] || 0; if (v < 0) bon[t] += v; }); }
            else if (ehNPC && r === "Outra") buffsCustom(custom);
            var opcoes = buffsEscolhiveis(r);
            opcoes.forEach(function (o) { if (o.k === i[campo] && o.k !== "vAgua") bon[o.k] += o.v; });
            if (opcoes.length) conferirEscolha(campo, opcoes);
        }
        var segundaValida = ln === "Charlotte" && rc2 && ["Bucaneiro", "Oni", "Lunariano", "Wotan", "Meio-Gigante"].indexOf(rc2) < 0 && (rc2 !== rc || rc2 === "Outra");
        if (ln === "Charlotte") {
            aplicarRacaCharlotte(rc, "selCharR1", i.customRaceBuffs);
            marcar("Raça", nomeDaRaca(rc, i.racaNomeCustom), "Primeira raça da mistura Charlotte: o buff escolhido, já com os +5% da linhagem, e os debuffs da raça.");
            if (segundaValida) aplicarRacaCharlotte(rc2, "selCharR2", i.customRaceBuffs2);
            else pendentes.push({ grupo: "Linhagem", origem: ln, campo: "raca2", opcoes: [], usa: "", motivo: "falta a segunda raça da mistura. O buff dela só entra depois que você escolher." });
            marcar("Raça", nomeDaRaca(rc2, i.racaNomeCustom2), "Segunda raça da mistura Charlotte: o buff escolhido, já com os +5% da linhagem, e os debuffs da raça.");
        } else {
            aplicarRaca(rc, i.customRaceBuffs);
            marcar("Raça", nomeDaRaca(rc, i.racaNomeCustom), "Buffs e debuffs fixos da raça" + (RACA_ESCOLHA[rc] ? ", já com os atributos que você escolheu." : "."));
        }

        if (ln && D.linhagens[ln]) {
            var L = D.linhagens[ln];
            ["d", "f", "r", "v", "esp", "ha", "ho", "hr", "ami"].forEach(function (k) { bon[k] += L[k] || 0; });
            if (ln === "Barnum") { escolher("selLinDF", DF, 0.05); escolher("selLinRV", RV, 0.1); }
            else if (ln === "D.") { escolher("selLin4", ATTR4, 0.15); escolher("selLinEspAmi", ["esp", "ami"], 0.1); }
            else if (ln === "Gan") escolher("selLinDF", DF, 0.1);
            else if (ln === "Shinryoku") escolher("selLinDF", DF, 0.1);
            else if (ln === "Kong") escolher("selLin4", ATTR4, 0.1);
            else if (ln === "Silvers") escolher("selLin4", ATTR4, 0.1);
            else if (ln === "Nico") { escolher("selLinDF", DF, 0.1); escolher("selLinRV", RV, 0.15); }
            marcar("Linhagem", ln, "Buffs da linhagem, já com os atributos que você escolheu quando há escolha.");
        }

        var habs = (i.habilidadesExclusivas || []).filter(function (h) {
            var rq = D.habilidadesRequisito[h];
            return !rq || ((!rq.raca || rc === rq.raca) && (!rq.linhagem || ln === rq.linhagem));
        });
        function tem(h) { return habs.indexOf(h) >= 0; }
        var f3 = totalBase >= 25000 ? 3 : totalBase >= 15000 ? 2 : totalBase >= 5000 ? 1 : 0;
        function pick(idx, a) { return idx > 0 ? a[idx - 1] : 0; }
        var hpPct = 0;
        function marcarHab(h) {
            var motivo = f3 ? ["Nível básico (5.000 pontos base)", "Nível intermediário (15.000 pontos base)", "Nível avançado (25.000 pontos base)"][f3 - 1] : "";
            var est = estagioHab(i, h, totalBase);
            if (est) motivo = D.habilidadesEstagios[h][est - 1].nome;
            else if (h === "Constituição Única" || h === "Potencial Extraordinário") motivo = "Sempre ativo";
            else if (h === "QI Avançado") motivo = "Marcado como ativo na ficha";
            else if (h === "Corpo da Caça") motivo = totalBase >= 25000 ? "Nível II (25.000 pontos base)" : "Nível I";
            else if (h === "Golpe de Ponta") motivo = i.habGolpeDePontaAtivo ? "Usando o Hasshoken" : "";
            else if (h === "Estilo de Luta Aprimorado") motivo = totalBase >= 5000 && i.habEstiloAprimoradoAtivo ? "Usando o Bōjutsu" : "";
            else if (h === "Caminho do Atirador" && i.habCaminhoAtiradorAtivo) motivo += ", já com o bônus de atirar";
            else if (h === "Treinamento de Cavaleiro" && f3 === 3 && atributosPelaHonra(i).length) motivo += ", com Pela Honra ligado";
            else if (h === "Favoritismo Armista") motivo += ", com a arma marcada na ficha";
            marcar("Habilidade", nomeHabilidade(h, fem), motivo + ".");
            var u = fontes[fontes.length - 1];
            if (u && u.grupo === "Habilidade" && !u.hab) u.hab = h;
        }
        if (tem("Arte da Esgrima")) bon.d += pick(f3, [0.1, 0.15, 0.2]);
        marcarHab("Arte da Esgrima");
        if (tem("Batedor de Carteiras")) bon.d += pick(f3, [0.15, 0.2, 0.25]);
        marcarHab("Batedor de Carteiras");
        if (tem("Caminho do Atirador")) {
            bon.d += pick(f3, [0.05, 0.1, 0.15]);
            if (i.habCaminhoAtiradorAtivo) bon.d += pick(f3, [0.1, 0.15, 0.2]);
        }
        marcarHab("Caminho do Atirador");
        if (tem("Constituição Demoníaca")) {
            var cd = [0.05, 0.1, 0.15, 0.2][estagioHab(i, "Constituição Demoníaca", totalBase) - 1];
            bon.f += cd; bon.r += cd;
        }
        marcarHab("Constituição Demoníaca");
        if (tem("Constituição Única")) { bon.f += 0.1; bon.r += 0.15; }
        marcarHab("Constituição Única");
        if (tem("Contração Muscular")) {
            if (totalBase >= 15000) { bon.f += 0.2; bon.r += 0.2; }
            else if (totalBase >= 5000) { bon.f += 0.1; bon.r += 0.1; }
        }
        marcarHab("Contração Muscular");
        if (tem("Corpo da Caça")) {
            escolher("habCorpoCacaDF", DF, totalBase >= 25000 ? 0.2 : 0.1, "f");
            if (totalBase >= 25000) escolher("habCorpoCacaRV", RV, 0.1, "r");
        }
        marcarHab("Corpo da Caça");
        // o bônus em todos os atributos é só dos aliados; do usuário, fica a Resistência do nível intermediário
        if (tem("Espírito Contagiante") && f3 >= 2) bon.r += 0.1;
        marcarHab("Espírito Contagiante");
        if (tem("Estilo de Luta Aprimorado") && i.habEstiloAprimoradoAtivo && totalBase >= 5000) bon.vcorp += 0.1;
        marcarHab("Estilo de Luta Aprimorado");
        if (tem("Golpe de Ponta") && i.habGolpeDePontaAtivo) bon.f += 0.15;
        marcarHab("Golpe de Ponta");
        if (tem("Favoritismo Armista")) {
            var fav = i.habFavArmistaAtivo, ac = i.habFavArmistaAttr === "f" ? "f" : "d";
            if (f3 === 1 || f3 === 2) conferirEscolha("habFavArmistaAttr", [{ k: "d", v: 0.1 }, { k: "f", v: 0.1 }], ac);
            if (f3 === 3) {
                if (fav === "generica") ATTR4.forEach(function (t) { bon[t] -= 0.9; });
                else if (fav === "favorita") { bon.r += 0.15; bon.v += 0.15; }
                else if (fav === "criacao") { bon.r += 0.2; bon.v += 0.2; }
                else if (fav === "criacao_favorita") { bon.r += 0.25; bon.v += 0.25; }
            } else if (f3 === 2) {
                if (fav === "favorita") { bon.r += 0.1; bon[ac] += 0.1; }
                else if (fav === "criacao") { bon.r += 0.1; bon.v += 0.1; bon[ac] += 0.1; }
            } else if (f3 === 1) {
                if (fav === "favorita") { bon.r += 0.1; bon[ac] += 0.1; }
            }
        }
        marcarHab("Favoritismo Armista");
        if (tem("Filho do Mar")) { var fm = pick(f3, [0.05, 0.1, 0.15]); bon.refl += fm; bon.r += fm; }
        marcarHab("Filho do Mar");
        if (tem("Flexibilidade")) bon.v += totalBase >= 15000 ? 0.2 : totalBase >= 5000 ? 0.1 : 0;
        marcarHab("Flexibilidade");
        if (tem("Fúria Ardente")) escolher("habFuriaArdenteAttr", DF, pick(f3, [0.05, 0.1, 0.15]), "f");
        marcarHab("Fúria Ardente");
        if (tem("Herança Celestial") && estagioHab(i, "Herança Celestial", totalBase) >= 1) {
            escolher("habHerancaCelestialAttr", DF, 0.1, "f");
            bon.r += 0.15; bon.vcorp += 0.15;
        }
        marcarHab("Herança Celestial");
        if (tem("Herança dos Gigantes")) {
            var fg = estagioHab(i, "Herança dos Gigantes", totalBase) - 1;
            bon.f += [0.05, 0.1, 0.15][fg]; bon.r += [0.05, 0.1, 0.2][fg]; hpPct = [0, 5, 10][fg];
        }
        marcarHab("Herança dos Gigantes");
        if (tem("Treinamento de Cavaleiro")) {
            escolher("habCavaleiroAttr", ATTR4, pick(f3, [0.1, 0.15, 0.2]), "f");
            if (f3 >= 2 && !especCavaleiro(i, totalBase)) pendentes.push({ campo: "habCavaleiroEspec", opcoes: [], usa: "", motivo: "falta a especialização, Ofensiva (-20% de Estamina em ataques com armas brancas) ou Defensiva (+15% de dano absorvido em bloqueios com escudos ou armas)." });
            if (f3 === 3) atributosPelaHonra(i).forEach(function (k) { ib[k] += 0.15; });
        }
        marcarHab("Treinamento de Cavaleiro");
        if (tem("O Escolhido")) { var oe = pick(f3, [0.05, 0.1, 0.15]); bon.ha += oe; bon.ho += oe; bon.hr += oe; }
        marcarHab("O Escolhido");
        if (tem("Pensamento Acelerado")) bon.refl += totalBase >= 15000 ? 0.25 : totalBase >= 5000 ? 0.2 : 0;
        marcarHab("Pensamento Acelerado");
        if (tem("QI Avançado") && i.habQIAvancadoAtivo) bon.refl += 0.05;
        marcarHab("QI Avançado");
        if (ln === "Beckman" && i.linhagemBeckmanArma) bon.v += 0.05;
        marcar("Linhagem", "Beckman com arma", "Marcado como ativo na ficha.");
        var limitePotencial = null;
        if (tem("Potencial Extraordinário")) {
            var atributoPotencial = ATTR4.indexOf(i.habPotencialAttr) >= 0 ? i.habPotencialAttr : "f";
            escolher("habPotencialAttr", ATTR4, 0.1, atributoPotencial);
            limitePotencial = atributoPotencial;
            if (i.habPotencialAtivo) ib[atributoPotencial] += 0.05;
            marcarHab("Potencial Extraordinário");
        }
        Object.keys(bon).forEach(function (k) {
            var teto = k === limitePotencial ? 1.05 : 1;
            if (bon[k] > teto) bon[k] = teto;
        });
        marcar("Limite", "Limite de 100% dos buffs passivos", "O que passa do limite não conta" + (limitePotencial ? ". Potencial Extraordinário deixa " + NOME_BUFF[limitePotencial] + " chegar a 105%." : "."));

        var estTotal = arredondar((base.r + flat.r) * (1 + bon.r)) * 5;
        if (ln === "Beckman") estTotal = Math.floor(estTotal * 1.1);

        var bonPre = clone(bon);
        if (i.exaustaoCompleta) { ATTR4.concat(["esp", "ami"]).forEach(function (k) { bon[k] -= 0.2; }); }
        marcar("Exaustão", "Exaustão completa", "-20% depois do limite de buffs.");
        AMI5.forEach(function (k) { bon[k] += bon.ami; flat[k] += flat.ami; });
        bon.ami = 0; flat.ami = 0;

        var passivo = {}, total = {};
        ATTR4.forEach(function (t) {
            passivo[t] = arredondar((base[t] + flat[t]) * (1 + bon[t]));
            var zb0 = t === "v" ? 0 : zb[t];
            var zoanBase = zb0 > 0 ? arredondar(passivo[t] * (1 + zb0)) : passivo[t];
            total[t] = arredondar((zoanBase + ifl[t]) * (1 + ib[t]));
        });
        var zoanVPontos = zb.v > 0 ? arredondar(passivo.v * (1 + zb.v)) - passivo.v : 0;
        var totalPassivo = passivo.d + passivo.f + passivo.r + passivo.v;
        var totalAtivo = total.d + total.f + total.r + total.v;

        var agua = 0;
        if (ln === "Charlotte") {
            if (RACAS_AGUA.indexOf(rc) >= 0 && i.selCharR1 === "vAgua") agua += BONUS_AGUA + BONUS_CHARLOTTE;
            if (segundaValida && RACAS_AGUA.indexOf(rc2) >= 0 && i.selCharR2 === "vAgua") agua += BONUS_AGUA + BONUS_CHARLOTTE;
        } else {
            if (RACAS_AGUA.indexOf(rc) >= 0) agua += BONUS_AGUA;
            if (rc === "Wotan") agua += 0.1;
        }
        if (ln === "Neptune") agua += 0.05;
        var temAgua = base.v > 0 && (agua !== 0 || bon.vAgua !== 0 || flat.vAgua !== 0 || bon.reflAgua !== 0 ||
            flat.reflAgua !== 0 || bon.vcorpAgua !== 0 || flat.vcorpAgua !== 0);
        var totalVAgua = temAgua ? arredondar((base.v + flat.v + flat.vAgua) * (1 + bon.v + agua + bon.vAgua)) : 0;

        var reqEsp = (rc === "Kuja" || ln === "Silvers") ? 12000 : 15000;
        var espVisivel = totalPassivo >= reqEsp && n(st.esp) > 0;
        var maxEsp = LIM.espirito.padrao;
        if (temAkuma(i)) maxEsp = LIM.espirito.comAkuma;
        if (ln === "Silvers") maxEsp = LIM.espirito.silvers;
        if (n(ss.hRei) > 0) maxEsp += LIM.espirito.bonusHakiDoRei;
        function final(b, k) { return arredondar((arredondar((b + flat[k]) * (1 + bon[k])) + ifl[k]) * (1 + ib[k])); }
        var espTotal = final(n(st.esp), "esp");
        var HA = final(n(ss.hArm), "ha"), HO = final(n(ss.hObs), "ho"), HR = final(n(ss.hRei), "hr");
        var haPontos = arredondar((n(ss.hArm) + flat.ha) * (1 + bon.ha));

        var AMI = n(st.ami);
        var sub = {
            Alc: n(ss.amiAlc), Dur: n(ss.amiDur), Pot: n(ss.amiPot), Vel: n(ss.amiVel), Desp: n(ss.amiDesp),
        };
        var temDesp = !!i.hasAmiDesp && sub.Desp > 0;
        var despertar = temDesp ? arredondar((arredondar((sub.Desp + flat.amiDesp) * (1 + bon.amiDesp)) + ifl.amiDesp) * (1 + ib.amiDesp)) : 0;
        function akSub(nome, valor) {
            return arredondar((arredondar((valor + despertar + flat["ami" + nome]) * (1 + bon["ami" + nome])) + ifl["ami" + nome]) * (1 + ib["ami" + nome]));
        }
        var ak = {
            alc: akSub("Alc", sub.Alc), dur: akSub("Dur", sub.Dur), pot: akSub("Pot", sub.Pot), vel: akSub("Vel", sub.Vel),
        };
        var potRes = ak.pot;
        var resPct = n(i.amiResPct);
        var potResTotal = potRes + (resPct > 0 ? Math.floor(potRes * resPct / 100) : 0);
        var velBase = Math.floor(ak.vel * (controle / 100));
        var velBuff = parseInt(i.amiVelBuff, 10) || 0;
        var velAkuma = i.hasAmiVel && ak.vel > 0 ? (velBuff > 0 ? velBase + Math.floor(velBase * velBuff / 100) : velBase) : 0;
        var velAdicional = (i.amiVelAtivo ? velAkuma : 0) + zoanVPontos;

        var mult = totalPassivo >= 40000 ? 4 : totalPassivo >= 20000 ? 3 : totalPassivo >= 10000 ? 2 : 1.5;
        var hpTotal = 10000 + Math.floor(arredondar((base.r + flat.r) * (1 + bon.r)) * mult);
        if (hpPct > 0) hpTotal = Math.floor(hpTotal * (100 + hpPct) / 100);
        if (i.exaustaoCompleta && !op.semExaustao) {
            var semEx = JSON.parse(JSON.stringify(char));
            semEx.info.exaustaoCompleta = false;
            hpTotal = calcular(semEx, { superAdmin: op.superAdmin, semExaustao: true }).hpTotal;
        }

        if (multZoan > 0) {
            var itensZoan = ["d", "f", "r", "v"].filter(function (k) { return zb[k]; }).map(function (k) {
                return { k: k, ativo: true, pct: true, v: Math.round(zb[k] * 10000) / 100 };
            });
            if (itensZoan.length) fontes.push({ grupo: "Akuma no Mi", origem: i.akumaNome, motivo: "Forma " + forma + ". Multiplica o valor passivo, antes de itens e aliados.", itens: itensZoan });
        }
        if (zoanTemEscolha(i) && !(n(i.zoanBuffD) > 0) && !(n(i.zoanBuffF) > 0))
            pendentes.push({ grupo: "Akuma no Mi", origem: i.akumaNome, campo: "zoanBuffF", opcoes: [], usa: "", motivo: "a fruta deixa você escolher entre Destreza e Força. Preencha o bônus dela no atributo escolhido. Ainda não está somando." });

        var ranking = {
            v: RANKING_VERSAO, base: totalBase, total: totalPassivo,
            akuma: AMI > 0 ? AMI : 0,
            esp: espVisivel ? espTotal : 0,
            ha: espVisivel && n(ss.hArm) > 0 ? HA : 0,
            ho: espVisivel && n(ss.hObs) > 0 ? HO : 0,
            hr: espVisivel && n(ss.hRei) > 0 ? HR : 0,
        };

        R = {
            base: base, totalBase: totalBase, ln: ln, fem: fem, bon: bon, bonPre: bonPre, flat: flat, ib: ib, ifl: ifl, zb: zb,
            segundaValida: !!segundaValida,
            forma: forma, controle: controle, nBaseAmi: nBaseAmi,
            passivo: passivo, total: total, totalPassivo: totalPassivo, totalAtivo: totalAtivo, totalFinal: totalPassivo,
            agua: agua, temAgua: temAgua, totalVAgua: totalVAgua, zoanVPontos: zoanVPontos,
            reqEsp: reqEsp, espVisivel: espVisivel, maxEsp: maxEsp, espTotal: espTotal, HA: HA, HO: HO, HR: HR, haPontos: haPontos,
            AMI: AMI, sub: sub, despertar: despertar, ak: ak, potResTotal: potResTotal, velAkuma: velAkuma, velAdicional: velAdicional,
            estTotal: estTotal, hpTotal: hpTotal, hpMult: mult, ranking: ranking,
            lim: { base: LIM.maximoRpg, esp: maxEsp, ami: temAkuma(i) ? (nBaseAmi || 4) * LIM.akumaPorAtributo : 0 },
            lvComb: lvComb, zoan: zoan, sujiSuji: sujiSuji, fontes: fontes, pendentes: pendentes, hpPct: hpPct, habsAtivas: habs,
        };
        return R;
    }

    var ORDEM = {
        "Marinha": ["Aprendiz", "Recruta", "Cabo", "Sargento", "Tenente", "Comandante", "Capitão", "Comodoro",
            "Contra-Almirante", "Vice-Almirante", "Almirante", "Almirante-de-Frota"],
        "Governo Mundial": ["Agente Judicial", "CP-1", "CP-2", "CP-3", "CP-4", "CP-5", "CP-6", "CP-7", "CP-8", "CP-9", "CP-0"],
        "Vanguarda Popular Revolucionária": ["Iniciado", "Operador", "Infiltrador", "Soldado Revolucionário",
            "Coordenador De Operações", "Esquadrão", "Comandante Tático", "Capitão Tático", "Pilar", "Vice-Líder", "Eixo"],
    };
    var PONTOS = {
        "Marinha": { Recruta: 1000, Cabo: 2000, Sargento: 3000, Tenente: 5000, Comandante: 10000, "Capitão": 15000, Comodoro: 20000,
            "Contra-Almirante": 25000, "Vice-Almirante": 30000, Almirante: 45000, "Almirante-de-Frota": 50000 },
        "Governo Mundial": { "CP-1": 2500, "CP-2": 5000, "CP-3": 7500, "CP-4": 10000, "CP-5": 15000, "CP-6": 20000, "CP-7": 25000,
            "CP-8": 30000, "CP-9": 40000, "CP-0": 50000 },
        "Vanguarda Popular Revolucionária": { Operador: 1000, Infiltrador: 2500, "Soldado Revolucionário": 5000,
            "Coordenador De Operações": 10000, "Esquadrão": 15000, "Comandante Tático": 20000, "Capitão Tático": 25000,
            Pilar: 30000, "Vice-Líder": 30000, Eixo: 30000 },
    };
    var DESVANTAGEM = ["Oni", "Lunariano", "Wotan", "Tritão", "Sereiano", "Tontatta", "Povo do Céu: Birkan", "Povo do Céu: Shandia",
        "Povo do Céu: Skypieano", "Mink", "Meio-Gigante", "Gigante", "Três-Olhos", "Pernas Longas", "Braços Longos"];

    function modificadorPatente(i, org) {
        var mod = 1;
        if (DESVANTAGEM.indexOf(i.raca) >= 0 || DESVANTAGEM.indexOf(i.raca2) >= 0 || i.linhagem === "D.") mod = 1.1;
        var tenry = i.linhagem === "Tenryūbito: Família Donquixote" || i.linhagem === "Tenryūbito: Família Figarland" || i.linhagem === "Sakazuki";
        if (org === "Marinha") { if (tenry || i.linhagem === "Kong" || i.linhagem === "Nefertari") mod = 0.9; }
        else if (org === "Governo Mundial") { if (i.linhagem === "Nefertari") mod = 1.1; if (tenry) mod = 0.9; }
        return mod;
    }
    function baseDaPatente(org, p) {
        if (org !== "Vanguarda Popular Revolucionária") return p;
        if (p.indexOf("Esquadrão de ") === 0) return "Esquadrão";
        if (p.indexOf("Comandante Tático de ") === 0) return "Comandante Tático";
        if (p.indexOf("Capitão Tático de ") === 0) return "Capitão Tático";
        return p;
    }
    function exigencia(org, prox, mod) {
        var pts = (PONTOS[org] || {})[prox] * (org === "Vanguarda Popular Revolucionária" ? 1 : mod);
        var mer = 0, inf = false;
        function ms(a, b, c) { return mod === 0.9 ? a : mod === 1.1 ? b : c; }
        if (prox === "Almirante-de-Frota" || prox === "Eixo") { mer = Infinity; inf = true; }
        if (org === "Marinha") { if (prox === "Vice-Almirante") mer = ms(8, 12, 10); if (prox === "Almirante") mer = ms(16, 20, 18); }
        else if (org === "Governo Mundial") {
            if (prox === "CP-8") mer = ms(8, 12, 10);
            if (prox === "CP-9") mer = ms(16, 20, 18);
            if (prox === "CP-0") mer = mod === 0.9 ? 24 : mod === 1.1 ? Infinity : 26;
        } else {
            if (prox === "Capitão Tático") mer = 6; if (prox === "Pilar") mer = 10; if (prox === "Vice-Líder") mer = 18;
        }
        return { pts: pts, merito: mer, soAdm: mer === Infinity };
    }
    function infoPatente(char, pontos, mutar) {
        var i = char.info, org = i.orgTipo;
        if (!ORDEM[org]) return null;
        var ordem = ORDEM[org];
        var mod = modificadorPatente(i, org);
        if (!i.patente) i.patente = ordem[0];
        var idx = ordem.indexOf(baseDaPatente(org, i.patente));
        var proxima = idx !== -1 && idx < ordem.length - 1 ? ordem[idx + 1] : null;
        return {
            ordem: ordem, idx: idx, mod: mod, proxima: proxima, anterior: idx > 0 ? ordem[idx - 1] : null,
            req: proxima ? exigencia(org, proxima, mod) : null,
        };
    }
    function salarioDe(i) {
        var s = D.salarios[i.patente];
        if (s === undefined) return null;
        if (i.orgTipo === "Marinha" && i.linhagem === "Kong") s += 50000000;
        return s;
    }

    function aplicarLimites(char, op, R) {
        if (op.superAdmin || op.anterior === undefined || !op.foco) return "";
        var st = char.stats, foco = op.foco, base = n(op.anterior), lim = op.limites || R.lim, teto;
        if (ATTR4.indexOf(foco) >= 0) {
            var atual = n(st[foco]), outros = n(st.d) + n(st.f) + n(st.r) + n(st.v) - atual;
            teto = Math.max(base, lim.base - outros);
            if (atual > teto) {
                st[foco] = teto;
                return "Limite de " + fmt(lim.base) + " pontos nos atributos. O valor foi ajustado.";
            }
        } else if (foco === "esp") {
            teto = Math.max(base, lim.esp);
            if (n(st.esp) > teto) {
                st.esp = teto;
                return "Limite de " + fmt(lim.esp) + " pontos de Espírito. O valor foi ajustado.";
            }
        } else if (foco === "ami") {
            teto = Math.max(base, lim.ami);
            if (n(st.ami) > teto) {
                st.ami = teto;
                return "Limite de " + fmt(lim.ami) + " pontos de Akuma no Mi (" + fmt(LIM.akumaPorAtributo) + " por atributo). O valor foi ajustado.";
            }
        } else if (foco === "hRei") {
            teto = Math.max(base, LIM.espirito.maximoHakiDoRei);
            if (n(char.substats.hRei) > teto) {
                char.substats.hRei = teto;
                return "Limite de " + fmt(LIM.espirito.maximoHakiDoRei) + " pontos base de Haki do Rei. O valor foi ajustado.";
            }
        } else if (foco === "estaminaHakiObsMetros") {
            teto = Math.floor(R.HO / 10);
            if (n(char.info.estaminaHakiObsMetros) > teto) {
                char.info.estaminaHakiObsMetros = teto;
                return "Limite de " + fmt(teto) + " metros de Observação (1 metro a cada 10 pontos de Haki da Observação). O valor foi ajustado.";
            }
        }
        return "";
    }

    function limitar(char, op, R) {
        var ss = char.substats, sa = !!op.superAdmin, foco = op.foco;
        var totalV = R.total.v;
        if (totalV === 0) { ss.refl = 0; ss.vcorp = 0; }
        var REF = n(ss.refl), VC = n(ss.vcorp);
        if (!sa && REF + VC > totalV) {
            var diff = REF + VC - totalV;
            if (foco === "refl") REF -= diff;
            else if (foco === "vcorp") VC -= diff;
            else if (REF + VC > 0) { var p = REF / (REF + VC); REF = Math.floor(totalV * p); VC = totalV - REF; }
            ss.refl = Math.max(0, REF); ss.vcorp = Math.max(0, VC);
        }
        if (R.temAgua) {
            var RA = n(ss.reflAgua), VA = n(ss.vcorpAgua), buff = R.totalVAgua >= totalV;
            ss.reflAgua = RA; ss.vcorpAgua = VA;
            if (buff) { if (RA < ss.refl) RA = ss.refl; if (VA < ss.vcorp) VA = ss.vcorp; }
            else { if (RA > ss.refl) RA = ss.refl; if (VA > ss.vcorp) VA = ss.vcorp; }
            if (!sa && RA + VA > R.totalVAgua) {
                var d2 = RA + VA - R.totalVAgua;
                if (buff) {
                    if (VA - d2 >= ss.vcorp) VA -= d2; else if (RA - d2 >= ss.refl) RA -= d2; else { RA = ss.refl; VA = ss.vcorp; }
                } else if (RA + VA > 0) { var q = RA / (RA + VA); RA = Math.floor(R.totalVAgua * q); VA = R.totalVAgua - RA; }
            }
            ss.reflAgua = Math.max(0, RA); ss.vcorpAgua = Math.max(0, VA);
        } else { ss.reflAgua = 0; ss.vcorpAgua = 0; }
        var RK = n(ss.reflAkuma), VK = n(ss.vcorpAkuma);
        if (R.velAdicional > 0) {
            if (!sa && RK + VK > R.velAdicional) {
                var d3 = RK + VK - R.velAdicional;
                if (foco === "reflAkuma") RK -= d3; else VK -= d3;
                if (VK < 0) { RK += VK; VK = 0; }
                if (RK < 0) RK = 0;
            }
            ss.reflAkuma = RK; ss.vcorpAkuma = VK;
        } else { ss.reflAkuma = 0; ss.vcorpAkuma = 0; }
        if (!R.espVisivel && n(char.stats.esp) === 0) { ss.hArm = 0; ss.hObs = 0; ss.hRei = 0; }
        var HA = n(ss.hArm), HO = n(ss.hObs), HR = n(ss.hRei);
        if (!sa && HA + HO + HR > R.espTotal) {
            var d4 = HA + HO + HR - R.espTotal;
            if (foco === "hArm") HA -= d4; else if (foco === "hObs") HO -= d4; else if (foco === "hRei") HR -= d4;
            else {
                if (HR >= d4) HR -= d4; else if (HO >= d4) HO -= d4; else if (HA >= d4) HA -= d4;
                else { HR = 0; HO = 0; HA = Math.max(0, R.espTotal); }
            }
            ss.hArm = Math.max(0, HA); ss.hObs = Math.max(0, HO); ss.hRei = Math.max(0, HR);
        }
        var campos = ["Alc", "Dur", "Pot", "Vel"];
        var tem = { Alc: char.info.hasAmiAlc, Dur: char.info.hasAmiDur, Pot: char.info.hasAmiPot, Vel: char.info.hasAmiVel };
        campos.forEach(function (c) { if (!tem[c]) ss["ami" + c] = 0; });
        if (!sa) {
            campos.concat(["Desp"]).forEach(function (c) { if (n(ss["ami" + c]) > LIM.akumaPorAtributo) ss["ami" + c] = LIM.akumaPorAtributo; });
            var s4 = campos.reduce(function (a, c) { return a + n(ss["ami" + c]); }, 0);
            if (s4 > R.AMI) {
                var d5 = s4 - R.AMI;
                var fc = foco && foco.indexOf("ami") === 0 ? foco.slice(3) : null;
                if (fc && campos.indexOf(fc) >= 0) ss["ami" + fc] = Math.max(0, n(ss["ami" + fc]) - d5);
                else ["Vel", "Pot", "Dur", "Alc"].some(function (c) {
                    if (n(ss["ami" + c]) >= d5) { ss["ami" + c] -= d5; return true; } return false;
                });
            }
        }
        if (R.AMI === 0) AMI5.forEach(function (k) { ss[k] = 0; });
    }

    function normalizar(char, op) {
        op = op || {};
        var i = (char.info = char.info || {});
        char.stats = char.stats || { f: 0, d: 0, r: 0, v: 0, esp: 0, ami: 0 };
        char.substats = char.substats || {};
        var sa = !!op.superAdmin, ehNPC = !!char.isNPC;
        i.hasAmiDur = true;
        // a lista de frutas trazia este nome com "Bengala" repetido
        ["akumaNome", "akumaId"].forEach(function (k) { if (i[k] === "Neko Neko no Mi, Modelo: Tigre-de-BengalaBengala") i[k] = "Neko Neko no Mi, Modelo: Tigre-de-Bengala"; });
        // buffs extras avulsos dos Charlotte não existem mais: os +5% vão direto nos buffs das raças
        delete i.selCharExtra1; delete i.selCharExtra2;
        // fichas antigas guardavam a quantidade de aliados: fica só o nível mais alto entre eles
        [["aliadosEspiritoContagiante", "avancado"], ["aliadosContagianteAvancado", "avancado"], ["aliadosContagianteIntermediario", "intermediario"], ["aliadosContagianteBasico", "basico"]].forEach(function (a) {
            if (i[a[0]] === undefined) return;
            if (!i.aliadoContagiante && (parseInt(i[a[0]], 10) || 0) > 0) i.aliadoContagiante = a[1];
            delete i[a[0]];
        });
        if (i.aliadoContagiante !== undefined && !aliadoContagiante(i)) delete i.aliadoContagiante;
        ["f", "d", "r", "v", "esp", "ami"].forEach(function (k) { char.stats[k] = Math.max(0, Math.floor(n(char.stats[k]))); });
        ["refl", "vcorp", "hArm", "hObs", "hRei", "amiAlc", "amiDur", "amiPot", "amiVel", "amiDesp", "reflAgua", "vcorpAgua", "reflAkuma", "vcorpAkuma"]
            .forEach(function (k) { char.substats[k] = Math.max(0, Math.floor(n(char.substats[k]))); });

        i.habilidadesExclusivas = (i.habilidadesExclusivas || []).map(function (h) { return h === "Contra o Muscular" ? "Contração Muscular" : h; })
            .filter(function (h, k, a) { return a.indexOf(h) === k && h !== "Golpe de Retorno"; });

        if (i.linhagem && i.linhagem !== "Nenhuma" && !(ehNPC && i.linhagem === "Outra") && !linhagemEfetiva(i, ehNPC) && ["Bucaneiro", "Oni", "Lunariano"].indexOf(i.raca) < 0)
            i.linhagem = "Nenhuma";
        var ln = linhagemEfetiva(i, ehNPC);

        if (ln === "Charlotte") {
            if (["Wotan", "Meio-Gigante"].indexOf(i.raca2) >= 0) i.raca2 = "";
            if (i.selCharR1 && buffsEscolhiveis(i.raca).every(function (o) { return o.k !== i.selCharR1; })) i.selCharR1 = "";
            if (i.selCharR2 && buffsEscolhiveis(i.raca2).every(function (o) { return o.k !== i.selCharR2; })) i.selCharR2 = "";
        } else {
            if (i.selCharR1) i.selCharR1 = "";
            if (i.selCharR2) i.selCharR2 = "";
        }

        var mand = habilidadesObrigatorias(i, ln);
        var lista = i.habilidadesExclusivas.filter(function (h) {
            var rq = D.habilidadesRequisito[h];
            return !rq || (mand.indexOf(h) >= 0 && (!rq.raca || i.raca === rq.raca) && (!rq.linhagem || ln === rq.linhagem));
        });
        if (i.lastRaca !== undefined || i.lastLinhagem !== undefined) {
            var oldLn = i.lastLinhagem || "";
            if ((i.lastRaca || "") !== (i.raca || "") || (i.lastRaca2 || "") !== (i.raca2 || "") || oldLn !== (i.linhagem || "")) {
                var oldMand = habilidadesObrigatorias({ raca: i.lastRaca, raca2: i.lastRaca2, linhagem: oldLn }, oldLn);
                lista = lista.filter(function (h) { return oldMand.indexOf(h) < 0 || mand.indexOf(h) >= 0; });
            }
        }
        i.lastRaca = i.raca; i.lastRaca2 = i.raca2; i.lastLinhagem = i.linhagem;
        mand.forEach(function (h) { if (lista.indexOf(h) < 0) lista.push(h); });
        var fem = ehFeminino(i);
        lista.sort(function (a, b) { return nomeHabilidade(a, fem).toLowerCase().localeCompare(nomeHabilidade(b, fem).toLowerCase()); });
        i.habilidadesExclusivas = lista;
        if (i.habEstagios !== undefined) {
            var he = i.habEstagios && typeof i.habEstagios === "object" ? i.habEstagios : {}, heLimpo = {};
            Object.keys(D.habilidadesEstagios).forEach(function (h) {
                var v = parseInt(he[h], 10);
                if (!isNaN(v)) heLimpo[h] = Math.max(0, Math.min(D.habilidadesEstagios[h].length, v));
            });
            if (Object.keys(heLimpo).length) i.habEstagios = heLimpo; else delete i.habEstagios;
        }

        if (!(ehZoan(i) || i.akumaNome === "Suji Suji no Mi")) {
            i.zoanBuffF = 0; i.zoanBuffD = 0; i.zoanBuffR = 0; i.zoanBuffV = 0; i.zoanForma = "Comum";
            delete i.zoanVelMem; delete i.zoanVelForma; delete i.zoanVelAkuma;
        } else if (i.akumaNome === "Suji Suji no Mi") i.zoanForma = "Completa";

        if (!temAkuma(i) || (i.linhagem === "Silvers" && !char.stats.ami)) {
            if (!temAkuma(i)) { char.stats.ami = 0; i.hasAmiDesp = false; }
        }

        if (i.exaustaoCompleta && !char.substats.exaustaoVelSaved) {
            char.substats.origRefl = n(char.substats.refl); char.substats.origVcorp = n(char.substats.vcorp); char.substats.exaustaoVelSaved = true;
        } else if (!i.exaustaoCompleta && char.substats.exaustaoVelSaved) {
            char.substats.refl = n(char.substats.origRefl); char.substats.vcorp = n(char.substats.origVcorp); char.substats.exaustaoVelSaved = false;
        }

        var R = calcular(char, op);
        var avisoLimite = aplicarLimites(char, op, R);
        if (avisoLimite) R = calcular(char, op);

        if (ehZoan(i) && !sa) {
            if (i.zoanForma === "Híbrida" && R.controle < 20) i.zoanForma = "Comum";
            if (i.zoanForma === "Completa" && R.controle < 60) i.zoanForma = "Comum";
            R = calcular(char, op);
        }
        if (!sa && R.controle < 100) { char.substats.amiDesp = 0; i.hasAmiDesp = false; R = calcular(char, op); }

        if (!sa && !R.espVisivel && n(char.stats.esp) > 0 && R.totalPassivo < R.reqEsp && false) {  }

        normalizarClasses(char, R, sa);
        R = calcular(char, op);

        limitar(char, op, R);
        R = calcular(char, op);

        if (typeof i.lastEstTotal === "undefined") i.lastEstTotal = R.estTotal;
        if (R.estTotal !== i.lastEstTotal && (n(i.estaminaAtual) === 0 || i.estaminaAtual === i.lastEstTotal)) i.estaminaAtual = R.estTotal;
        i.lastEstTotal = R.estTotal;
        if (typeof i.estaminaAtual === "undefined" || i.estaminaAtual === -1 || i.estaminaAtual === "") i.estaminaAtual = R.estTotal;
        if (i.estaminaAtual > R.estTotal) i.estaminaAtual = R.estTotal;
        if (typeof i.lastHPTotal === "undefined") i.lastHPTotal = R.hpTotal;
        if (typeof i.hpAtual === "undefined" || i.hpAtual === -1 || i.hpAtual === "") i.hpAtual = R.hpTotal;
        if (R.hpTotal !== i.lastHPTotal) {
            if (n(i.lastHPTotal) === 0 || i.hpAtual === i.lastHPTotal) i.hpAtual = R.hpTotal;
            else i.hpAtual = Math.max(0, n(i.hpAtual) + (R.hpTotal - i.lastHPTotal));
        }
        i.lastHPTotal = R.hpTotal;
        if (i.hpAtual > R.hpTotal) i.hpAtual = R.hpTotal;

        normalizarHaki(char, R, sa);

        if (i.orgTipo === "Pirata" || i.orgTipo === "Caçador de Recompensa") { i.patente = ""; i.salario = ""; }
        else if (ORDEM[i.orgTipo]) {
            infoPatente(char, R.totalPassivo, false);
            var s = salarioDe(i);
            i.salario = s === null ? "" : (s === 0 ? "0" : s.toLocaleString("pt-BR"));
        }

        R = calcular(char, op);
        char.ranking = R.ranking;
        R.avisoLimite = avisoLimite;
        return R;
    }

    function normalizarClasses(char, R, sa) {
        var i = char.info, tf = R.totalFinal;
        var sp = { Nico: ["Arqueólogo"], Tom: ["Carpinteiro"], Vega: ["Cientista", "Inventor"] }[i.linhagem];
        if (sp) {
            var ok = sp.map(function (c) { return c + " 1"; });
            if (ok.indexOf(i.classe) < 0) i.classe = "";
            var base = i.classe ? i.classe.replace(/ \d+$/, "") : "";
            [["classe2", 0, 2], ["classe3", 10000, 3], ["classe4", 15000, 4], ["classe5", 30000, 5]].forEach(function (s, k, arr) {
                var prev = k === 0 ? i.classe : i[arr[k - 1][0]];
                var tinha = !!i[s[0]];
                if (!prev || (!sa && tf < s[1] && !tinha)) { i[s[0]] = ""; return; }
                if (!base || (i[s[0]] && i[s[0]].indexOf(base) !== 0)) i[s[0]] = "";
            });
        } else {
            var prevs = [];
            ["classe2", "classe3", "classe4", "classe5"].forEach(function (id, k) {
                var req = [5000, 10000, 20000, 35000][k];
                var anterior = k === 0 ? i.classe : i[["classe2", "classe3", "classe4"][k - 1]];
                prevs = [i.classe, i.classe2, i.classe3, i.classe4].slice(0, k + 1);
                if (!anterior || (!sa && tf < req && !i[id])) { i[id] = ""; return; }
                if (i[id]) {
                    var m = nivelClasse(i[id]); var cont = 1;
                    prevs.forEach(function (p) { var q = nivelClasse(p); if (q && q.base === (m && m.base)) cont = Math.max(cont, q.nivel + 1); });
                    if (!m || cont !== m.nivel || D.classesBase.indexOf(m.base) < 0) { if (!sa) i[id] = ""; }
                }
            });
        }
        if (!/^.+ 5$/.test(i.classe5 || "")) i.tituloClasse5 = "";
        var dom = classeDominada(i);
        if (dom) {
            CLASSES_EXTRAS.forEach(function (s) {
                var tem = !!i[s.id], prevOk = !s.prev || !!i[s.prev];
                if (!prevOk || (!sa && tf < s.req && !tem)) { i[s.id] = ""; return; }
                if (tem) {
                    if (s.prev ? i[s.id] !== i[s.prev] : (i[s.id] === dom || CONFLITO_CLASSE[dom] === i[s.id] || D.classesBase.indexOf(i[s.id]) < 0)) i[s.id] = "";
                }
            });
        } else CLASSES_EXTRAS.forEach(function (s) { i[s.id] = ""; });
    }

    var HAKI_ESTAMINA = {
        estHArmInvisivel: "HA1", estHArmVisivel: "HA2", estHArmImbuicao: "HA3", estHArmFullbody: "HA4", estHArmEmissao: "HA5", estHArmAvancado: "HA6",
        estHObsIntencao: "HO2", estHObsPremonicao: "HO3", estHObsAvancado: "HO4",
        estHReiDominacao: "HR2", estHReiIncapacitacao: "HR3", estHReiPressao: "HR4", estHReiAssassinato: "HR5", estHReiInfusao: "HR6",
    };
    function normalizarHaki(char, R, sa) {
        var i = char.info, ss = char.substats;
        var haPts = n(ss.hArm), hoPts = n(ss.hObs), hrPts = n(ss.hRei);
        var u = function (k) { return !!i["unlock" + k]; };
        var cond = {
            HA1: haPts > 0, HA2: u("HA1"), HA3: haPts >= 3000 && u("HA2"), HA4: haPts >= 5000 && u("HA2"), HA5: haPts >= 7000 && u("HA2"),
            HA6: haPts >= 8000 && u("HA5"),
            HO2: hoPts >= 3000, HO3: hoPts >= 5000 && u("HO2"), HO4: hoPts >= 8000 && u("HO3"),
            HR2: hrPts >= 1000, HR3: hrPts >= 3000 && u("HR2"), HR4: hrPts >= 5000 && u("HR3"),
            HR5: hrPts >= 7500 && hoPts >= 8000 && u("HO4"),
            HR6: hrPts >= 10000 && ["HA1", "HA2", "HA3", "HA4", "HA5", "HO2", "HO3", "HR2", "HR3", "HR4"].every(u),
        };
        ["HA1", "HA2", "HA3", "HA4", "HA5", "HA6", "HO2", "HO3", "HO4", "HR2", "HR3", "HR4", "HR5", "HR6"].forEach(function (k) {
            if (!cond[k]) i["unlock" + k] = false;
        });
        Object.keys(HAKI_ESTAMINA).forEach(function (k) { if (!i["unlock" + HAKI_ESTAMINA[k]]) i[k] = false; });
        if (!(hoPts > 0)) i.estHObsBasico = false;
        if (R && !sa) {
            var maxMetros = Math.floor(R.HO / 10);
            if (n(i.estaminaHakiObsMetros) > maxMetros) i.estaminaHakiObsMetros = maxMetros;
        }
        var lockA = !!i.lockHArm, lockO = !!i.lockHObs, lockR = !!i.lockHRei;
        if (lockA) ["estHArmInvisivel", "estHArmVisivel", "estHArmImbuicao", "estHArmFullbody", "estHArmEmissao", "estHArmAvancado"].forEach(function (k) { i[k] = false; });
        if (lockO) { ["estHObsBasico", "estHObsIntencao", "estHObsPremonicao", "estHObsAvancado"].forEach(function (k) { i[k] = false; }); i.estaminaHakiObsMetros = 0; }
        if (lockR) ["estHReiDominacao", "estHReiIncapacitacao", "estHReiAssassinato", "estHReiPressao", "estHReiInfusao"].forEach(function (k) { i[k] = false; });
        return cond;
    }
    function condicoesHaki(char) { return normalizarHaki(char); }

    function fmtN(x) { return Number(x).toLocaleString("pt-BR"); }
    function fontesBuffs(char, R, stat) {
        var i = char.info, out = [];
        var al = (i.alcunhasList || []).filter(function (a) { return a.nome === i.alcunhaAtiva; })[0];
        if (al && al.buffs) al.buffs.forEach(function (b) {
            if (b.cond && !(i.alcunhaCondicoes && i.alcunhaCondicoes[b.cond])) return;
            if (b.stat === stat) out.push({ val: parseInt(b.val, 10) || 0, type: b.type, origem: al.nome });
        });
        (i.armasEquipadasList || []).forEach(function (a) {
            if (a.ativo && a.stat === stat) out.push({ val: parseInt(a.val, 10) || 0, type: a.type, origem: a.nome || "Item", item: true });
        });
        if (char.isNPC) {
            var listas = [[i.raca, i.customRaceBuffs]];
            if (R.ln === "Charlotte") listas.push([i.raca2, i.customRaceBuffs2]);
            listas.forEach(function (l) {
                if (l[0] === "Outra") (l[1] || []).forEach(function (b) {
                    if (b.stat === stat) out.push({ val: parseInt(b.val, 10) || 0, type: b.type, origem: "Raça", raca: true });
                });
            });
        }
        return out;
    }

    function calcularEstamina(char, R) {
        var i = char.info;
        var vel = n(i.estaminaVelocidade), dano = n(i.estaminaDano), buff = n(i.estaminaBuffPct);
        var custoVel = Math.floor(vel * 0.1), custoDano = Math.floor(dano * 0.1), custoBuff = Math.floor(buff / 10 * 150);
        var sub = custoVel + custoDano + custoBuff;
        var perc = 0, fixo = 0;
        if (!i.lockHArm) {
            if (i.estHArmInvisivel) perc += 5; if (i.estHArmVisivel) perc += 10; if (i.estHArmImbuicao) perc += 15;
            if (i.estHArmFullbody) perc += 75; if (i.estHArmEmissao) perc += 25; if (i.estHArmAvancado) perc += 50;
        }
        if (!i.lockHObs) {
            if (i.estHObsBasico) fixo += n(i.estaminaHakiObsMetros);
            if (i.estHObsIntencao) fixo += 500; if (i.estHObsPremonicao) fixo += 750; if (i.estHObsAvancado) perc += 50;
        }
        if (!i.lockHRei) {
            if (i.estHReiDominacao) fixo += Math.floor(R.estTotal * 0.02);
            if (i.estHReiIncapacitacao) fixo += Math.floor(R.estTotal * 0.05);
            if (i.estHReiAssassinato) perc += 25; if (i.estHReiPressao) perc += 50; if (i.estHReiInfusao) perc += 90;
        }
        var custoHaki = Math.floor(sub * perc / 100) + fixo;
        var bruto = sub + custoHaki;
        var tb = R.totalBase, hs = i.habilidadesExclusivas || [];
        var red = 0, fontes = [];
        if (hs.indexOf("Arte da Esgrima") >= 0 && tb >= 5000) { red += 20; fontes.push("Arte da Esgrima"); }
        if (hs.indexOf("Espírito Contagiante") >= 0 && tb >= 5000) { red += 10; fontes.push("Espírito Contagiante"); }
        if (aliadoContagiante(i) && tb >= 5000) { red += 10; fontes.push("Aliado com Espírito"); }
        if (hs.indexOf("QI Avançado") >= 0) { red += 50; fontes.push("QI Avançado"); }
        if (i.habCavaleiroOfensivaAtivo && especCavaleiro(i, tb) === "ofensiva") { red += 20; fontes.push("Treinamento de Cavaleiro"); }
        fontesBuffs(char, R, "redEstamina").forEach(function (f) {
            if (f.val > 0 || !f.raca) { red += f.val; fontes.push(f.raca ? "Raça Personalizada" : f.origem); }
        });
        if (red > 100) red = 100;
        var final = bruto > 0 && red > 0 ? Math.floor(bruto * (1 - red / 100)) : bruto;
        var linhas = [];
        if (bruto > 0) {
            if (custoVel > 0) linhas.push("+ " + fmtN(custoVel) + " (10% de Velocidade)");
            if (custoDano > 0) linhas.push("+ " + fmtN(custoDano) + " (10% de Dano)");
            if (custoBuff > 0) linhas.push("+ " + fmtN(custoBuff) + " (" + buff + "% de Buff)");
            if (custoHaki > 0) linhas.push("+ " + fmtN(custoHaki) + " (Haki)");
            if (red > 0) linhas.push("Redução: -" + red + "% (" + fontes.sort(function (a, b) { return a.localeCompare(b); }).join(" + ") + ")");
            linhas.push("Gasto Total: " + fmtN(final) + " de Estamina");
        } else linhas.push("Nenhum gasto registrado.");
        return { custoVel: custoVel, custoDano: custoDano, custoBuff: custoBuff, subtotal: sub, custoHaki: custoHaki, bruto: bruto,
            reducao: red, final: final, formula: linhas.join("\n"),
            copiar: "*Custo de Estamina:* " + fmtN(final) + "\n_Fórmula:_\n" + linhas.join("\n") };
    }

    function calcularDano(char, R) {
        var i = char.info, K = K_DANO, f = fmtN;
        var eu = (i.calcQuemAtaca || "eu") === "eu";
        var hs = i.habilidadesExclusivas || [], tb = R.totalBase;
        var base = n(i.calcUseAttr), buffPct = n(i.calcBuffPct);
        var attrSemAmi = buffPct !== 0 ? base + Math.floor(base * buffPct / 100) : base;
        var pot = arredondar((arredondar(((n(R.sub.Pot) + R.despertar) + R.flat.amiPot) * (1 + R.bon.amiPot)) + R.ifl.amiPot) * (1 + R.ib.amiPot));
        var danoAmi = 0, buffAmi = n(i.amiPotBuff);
        if (!eu) danoAmi = n(i.calcAmiManual);
        else if (i.calcUseAmi && i.calcUseAmi !== "nao") {
            danoAmi = Math.floor(pot * R.controle / 100);
            if (buffAmi > 0) danoAmi = arredondar(danoAmi * (1 + buffAmi / 100));
        }
        var ha = arredondar((n(char.substats.hArm) + R.flat.ha) * (1 + R.bon.ha));
        var hr = arredondar((n(char.substats.hRei) + R.flat.hr) * (1 + R.bon.hr));
        var danoHaki = 0, ignHaki = 0, danoRei = 0, ignRei = 0, textoRei = "";
        var rotArm = { invisivel: "Armamento: Invisível", visivel: "Armamento: Visível", imbuicao: "Armamento: Imbuição", fullbody: "Armamento: Full Body", emissao: "Armamento: Emissão", avancado: "Armamento: Avançado" };
        var mArm = { invisivel: 0.25, visivel: 0.5, imbuicao: 0.8, fullbody: 1, emissao: 1, avancado: 1 };
        var rotuloArm = "Armamento Manual";
        if (!eu) { danoHaki = n(i.calcHakiManual); danoRei = n(i.calcHakiReiManual); textoRei = "Rei: Manual"; }
        else {
            if (ha > 0 && !i.lockHArm && mArm[i.calcUseHaki] !== undefined) { danoHaki = Math.floor(ha * mArm[i.calcUseHaki]); if (i.calcUseHaki === "avancado") ignHaki = 25; }
            rotuloArm = rotArm[i.calcUseHaki] || "Armamento";
            if (hr > 0 && !i.lockHRei) {
                if (i.calcUseHakiRei === "pressao") { danoRei = Math.floor(hr * 0.5); textoRei = "Rei: Pressão"; }
                else if (i.calcUseHakiRei === "infusao") { danoRei = Math.floor(hr * 1.25); textoRei = "Rei: Infusão"; ignRei = 35; }
            }
        }
        var res = n(i.calcInimigoRes), totalIgn = 0, fontesIgn = [];
        if (ignHaki > 0) { totalIgn += ignHaki; fontesIgn.push(ignHaki + "% de Armamento Avançado"); }
        if (ignRei > 0) { totalIgn += ignRei; fontesIgn.push(ignRei + "% de Haki do Rei Infusão"); }
        fontesBuffs(char, R, "ignRes").forEach(function (b) {
            if (b.raca) { if (b.val > 0) { totalIgn += b.val; fontesIgn.push(b.val + "% da Raça"); } return; }
            totalIgn += b.val; fontesIgn.push(b.val + "% de " + b.origem);
        });
        var ignManual = n(i.calcResIgnorada);
        if (ignManual > 0) { totalIgn += ignManual; fontesIgn.push(ignManual + "% manual"); }
        var resBruta = totalIgn > 0 ? res - Math.floor(res * totalIgn / 100) : res, bonusNeg = 0, resB = resBruta;
        if (resBruta < 0) { bonusNeg = Math.abs(resBruta); resB = 0; }
        var redGeral = n(i.calcDanoIgnorado), redAmi = n(i.calcDanoAmiIgnorado), favDano = 0;
        if (!eu) {
            fontesBuffs(char, R, "ignDanoGeral").forEach(function (b) { redGeral += b.val; });
            fontesBuffs(char, R, "ignDanoAmi").forEach(function (b) { redAmi += b.val; });
            if (hs.indexOf("Espírito Contagiante") >= 0 && tb >= 25000) redGeral += 10;
            if (i.habCavaleiroDefensivaAtivo && especCavaleiro(i, tb) === "defensiva") redGeral += 15;
        }
        if (hs.indexOf("Favoritismo Armista") >= 0) {
            var fav = i.habFavArmistaAtivo;
            if (tb >= 25000) {
                var v = fav === "criacao_favorita" ? 20 : fav === "favorita" ? 10 : fav === "criacao" ? 15 : 0;
                if (!eu) redGeral += v; else favDano = v;
            } else if (tb >= 5000 && fav === "generica" && eu) favDano = -10;
        }
        var pontaDano = eu && hs.indexOf("Golpe de Ponta") >= 0 && i.habGolpeDePontaAtivo ? 15 : 0;
        if (redAmi > 0) danoAmi = Math.max(0, danoAmi - Math.floor(danoAmi * redAmi / 100));
        var attr = attrSemAmi + danoHaki + danoRei + danoAmi;
        var fator = K / (K + resB);
        var fisico = Math.floor(attr * fator);
        var extraFlat = eu ? n(R.flat.dano) + n(R.ifl.dano) : 0;
        var extraPct = eu ? arredondar((R.bon.dano + R.ib.dano) * 100) : 0;
        var buffFinal = n(i.calcBuffDanoFinalPct), totalPct = buffFinal + extraPct + favDano + pontaDano;
        var fontesPct = [], fontesFlat = [];
        if (buffFinal !== 0) fontesPct.push(buffFinal + "% manual");
        if (favDano !== 0) fontesPct.push(favDano + "% de Favoritismo Armista");
        if (pontaDano !== 0) fontesPct.push(pontaDano + "% de Golpe de Ponta");
        if (eu) fontesBuffs(char, R, "dano").forEach(function (b) {
            if (b.raca) { if (b.val !== 0) (b.type === "pct" ? fontesPct : fontesFlat).push(b.val + (b.type === "pct" ? "%" : "") + " da Raça"); return; }
            if (b.val === 0) return;
            (b.type === "pct" ? fontesPct : fontesFlat).push(b.val + (b.type === "pct" ? "%" : "") + " de " + b.origem);
        });
        fontesPct.sort(function (a, b) { return a.localeCompare(b); }); fontesFlat.sort(function (a, b) { return a.localeCompare(b); });
        var comFlat = fisico + extraFlat + bonusNeg;
        var final = totalPct !== 0 ? comFlat + Math.floor(comFlat * totalPct / 100) : comFlat;
        var antes = final, ignorado = 0;
        if (redGeral > 0) { if (redGeral > 100) redGeral = 100; ignorado = Math.floor(final * redGeral / 100); final -= ignorado; }
        var L = [];
        if (buffPct !== 0 || danoAmi > 0 || danoHaki > 0 || danoRei > 0 || totalPct !== 0 || extraFlat !== 0) {
            var t = f(base) + " (Atributo)";
            if (buffPct !== 0) t += " + " + buffPct + "% (Buff Ativo) = " + f(attrSemAmi);
            var soma = attrSemAmi;
            if (danoAmi > 0) {
                soma += danoAmi;
                if (!eu) t += " + " + f(danoAmi) + " (Akuma no Mi Manual) = " + f(soma);
                else t += " + " + f(danoAmi) + " (Akuma no Mi: " + f(R.controle) + "% de " + f(n(R.sub.Pot) + R.despertar) + (buffAmi > 0 ? " + " + buffAmi + "%" : "") + ") = " + f(soma);
            }
            if (danoHaki > 0) { soma += danoHaki; t += " + " + f(danoHaki) + " (" + rotuloArm + ") = " + f(soma); }
            if (danoRei > 0) { soma += danoRei; t += " + " + f(danoRei) + " (" + textoRei + ") = " + f(soma); }
            L.push(t);
        }
        if (totalIgn > 0) L.push("Resistência Ignorada: " + f(res) + " - " + totalIgn + "% *(" + fontesIgn.join(" + ") + ")* = " + f(resBruta));
        L.push("Dano Básico: " + f(attr) + " × (" + f(K) + " / (" + f(K) + " + " + f(resB) + ")) = " + f(fisico));
        if (bonusNeg > 0) L.push("Dano Adicional (Resistência Negativa): +" + f(bonusNeg) + " = " + f(fisico + bonusNeg));
        if (extraFlat !== 0) L.push("Bônus Fixo: " + f(bonusNeg > 0 ? fisico + bonusNeg : fisico) + " + " + f(extraFlat) + (fontesFlat.length ? " *(" + fontesFlat.join(" + ") + ")*" : "") + " = " + f(comFlat));
        if (totalPct !== 0) L.push("Dano com Buff Final: " + f(comFlat) + " + " + totalPct + "%" + (fontesPct.length ? " *(" + fontesPct.join(" + ") + ")*" : "") + " = " + f(antes));
        if (redGeral > 0) L.push("Dano Ignorado: " + f(antes) + " - " + redGeral + "% = " + f(final));
        return { atributo: attrSemAmi, danoHaki: danoHaki, danoHakiRei: danoRei, danoAmi: danoAmi, resistencia: resB, fator: fator, fisico: fisico, final: final, reducao: redGeral, pct: totalPct,
            formula: L.join("\n"), copiar: "*Dano Final:* " + f(final) + "\n_Fórmula:_\n" + L.join("\n") };
    }

    NS.motor = {
        RANKING_VERSAO: RANKING_VERSAO, CIBORGUE: CIBORGUE, CLASSES_EXTRAS: CLASSES_EXTRAS, CONFLITO_CLASSE: CONFLITO_CLASSE,
        ORDEM: ORDEM, ATTR4: ATTR4, AMI5: AMI5, NOME_BUFF: NOME_BUFF,
        calcular: calcular, normalizar: normalizar, aliadoContagiante: aliadoContagiante, infoPatente: infoPatente, exigencia: exigencia, salarioDe: salarioDe,
        habilidadesObrigatorias: habilidadesObrigatorias, estagioHab: estagioHab, nomeHabilidade: nomeHabilidade, especCavaleiro: especCavaleiro, linhagemEfetiva: linhagemEfetiva,
        buffsEscolhiveis: buffsEscolhiveis, opcoesBuffRaca: opcoesBuffRaca,
        condicoesHaki: condicoesHaki, calcularEstamina: calcularEstamina, fontesBuffs: fontesBuffs, calcularDano: calcularDano,
        ehFeminino: ehFeminino, ehZoan: ehZoan, temAkuma: temAkuma, classeDominada: classeDominada, niveisDeClasse: niveisDeClasse,
        faseCiborgue: faseCiborgue, fmt: fmt, n: n, clone: clone, zeros: zeros, arredondar: arredondar,
    };
})();
(function () {
    "use strict";
    var NS = window.NSF, U = NS.ui, M = NS.motor, D = NS.dados, T = NS.texto;
    var F = U.campo, G = U.grade, el = U.el, S = U.S, n = M.n, fmt = U.fmt;
    U.construtores = U.construtores || [];
    function reg(f) { U.construtores.push(f); }
    function aoRedesenhar(f) { (S.aoRedesenhar = S.aoRedesenhar || []).push(f); }
    function pct(x) { return (x >= 0 ? "+" : "") + M.arredondar(x * 100) + "%"; }
    function sa() { return M.IDS_ESPECIAIS_SUPER(S.docId); }
    function ehNPC(c) { return !!c.isNPC; }
    var ATTRS = [["d", "Destreza"], ["f", "Força"], ["r", "Resistência"], ["v", "Velocidade"]];
    var ATTRS_DF = [["d", "Destreza"], ["f", "Força"]], ATTRS_RV = [["r", "Resistência"], ["v", "Velocidade"]];
    var NOME_ATTR = { d: "Destreza", f: "Força", r: "RESISTÊNCIA", v: "Velocidade", esp: "Espírito", ami: "Akuma" };

    function reconstruirSe(caixa, chave, construir) {
        if (caixa.__chave === chave) return;
        caixa.__chave = chave; caixa.textContent = "";
        construir(caixa);
    }
    U.reconstruirSe = reconstruirSe;
    function saidaValor(rotulo, classe) {
        var o = el("output");
        var cx = el("div", { class: "nsf-saida" + (classe ? " " + classe : "") }, [el("span", { class: "nsf-saida-r", text: rotulo }), o]);
        cx.valor = function (v, classe) { o.textContent = v; o.className = classe || ""; };
        return cx;
    }
    U.saidaValor = saidaValor;
    function comBlur(def, fn) {
        var cx = F(def), r = S.campos[S.campos.length - 1];
        r.entrada.addEventListener("blur", function () {
            var c = U.char(); if (!c || S.somenteLeitura) return;
            fn(r.entrada.value, c);
        });
        return cx;
    }
    function areaOpcoesAtributo(lista) { return lista; }

    function expectativa(c) {
        var i = c.info, base = 100, r = i.raca;
        var e = r === "Gigante" ? base * 4 : ["Meio-Gigante", "Wotan", "Bucaneiro", "Lunariano", "Oni"].indexOf(r) >= 0 ? base * 2 : base;
        var ov = i.expectativaVidaOverride;
        if (ov !== undefined && ov !== "" && ov !== 0 && ov !== "Desconhecido") return n(ov) || e;
        return e;
    }
    function formatarIdade(v, c, aviso) {
        var especial = M.IDS_ESPECIAIS_SUPER(S.docId);
        var t = String(v).trim();
        if (especial && (t === "?" || t.toLowerCase() === "desconhecido")) return "Desconhecido";
        var d = t.replace(/\D/g, "");
        if (!d) return "";
        var idade = parseInt(d, 10);
        if (!c.isNPC && idade < 15) idade = 15;
        if (!sa() || !especial) { var ex = expectativa(c); if (idade > ex && !sa()) { idade = ex; if (aviso) aviso(ex); } }
        return idade + (idade === 1 ? " ano" : " anos");
    }
    function formatarAltura(v, c) {
        var t = String(v).replace(",", ".").trim();
        var cm = /cm/i.test(t);
        var num = parseFloat(t.replace(/[^\d.]/g, ""));
        if (isNaN(num)) return "";
        if (cm || (t.indexOf(".") < 0 && num >= 100)) num = num / 100;
        if (!c.isNPC && num > 65 && !sa()) num = 65;
        if (num > 0 && num < 1) return Math.round(num * 100) + "cm";
        return num.toLocaleString("pt-BR", { maximumFractionDigits: 2 }) + "m";
    }
    function gruposIlhas() {
        var banco = typeof bancoDeIlhas !== "undefined" ? bancoDeIlhas : null, out = [];
        function cmp(a, b) { return a.localeCompare(b, "pt-BR"); }
        if (banco) Object.keys(banco).forEach(function (mar) { out.push({ nome: mar, itens: banco[mar].map(function (x) { return x.nome; }).sort(cmp) }); });
        else Object.keys(D.ilhas).forEach(function (mar) { out.push({ nome: mar, itens: D.ilhas[mar].slice().sort(cmp) }); });
        return out;
    }
    reg(function () {
        var saidaAlc = el("output", { id: "nsf-alcunha-atual" });
        var btnAlc = U.botao("Editar", function () { U.abrirAlcunha(); }, "nsf-btn-ciano");
        btnAlc.id = "nsf-btn-alcunha";
        aoRedesenhar(function (c) {
            var a = c.info.alcunhasList[0];
            saidaAlc.textContent = a ? a.nome : "Nenhuma"; btnAlc.textContent = a ? "Editar" : "Criar";
            btnAlc.disabled = S.somenteLeitura;
        });
        var saidaExp = saidaValor("EXPECTATIVA DE VIDA");
        aoRedesenhar(function (c) { saidaExp.valor(expectativa(c) + " anos"); });
        U.visivelSe(saidaExp, function (c) { return !(c.isNPC && (c.info.raca === "Outra" || c.info.raca2 === "Outra")); });
        return U.secao("identidade", "IDENTIDADE", [
            G([
                F({ p: "name", r: "NOME DO PERSONAGEM", t: "txt", max: 80, classe: "nsf-campo-largo" }),
                el("div", { class: "nsf-campo" }, [el("span", { text: "Alcunha" }), el("div", { class: "nsf-alcunha-linha" }, [saidaAlc, btnAlc])]),
                comBlur({ p: "info.idade", r: "IDADE", t: "txt", max: 20, ph: "Exemplo: 25", foco: "idade" },
                    function (v, c) { var f = formatarIdade(v, c, function (m) { U.avisar("A idade máxima para esta raça é " + m + (m === 1 ? " ano." : " anos.")); }); if (f !== c.info.idade) { c.info.idade = f; U.atualizar("idade"); } }),
                saidaExp,
                F({ p: "info.expectativaVidaOverride", r: "EXPECTATIVA DE VIDA", t: "txt", max: 12,
                    vis: function (c) { return c.isNPC && (c.info.raca === "Outra" || c.info.raca2 === "Outra"); } }),
                F({ p: "info.sexo", r: "SEXO", t: "sel", op: ["Masculino", "Feminino", "Assexuado"],
                    ao: function (v) { if (v === "Assexuado") U.avisar('Atenção: A escolha de "Assexuado" requer aprovação da ADM. Apenas seres bem específicos podem possuir essa característica fisiológica.'); } }),
                F({ p: "info.genero", r: "GÊNERO", t: "sel", op: ["Homem", "Mulher", "Não-binário"] }),
                F({ p: "info.sangue", r: "TIPO SANGUÍNEO", t: "sel", op: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] }),
                comBlur({ p: "info.altura", r: "ALTURA", t: "txt", max: 12, ph: "Exemplo: 1,75",
                    ajuda: "Digite em metros (1,75) ou centímetros (175cm).", foco: "altura" },
                    function (v, c) { var f = formatarAltura(v, c); if (f !== c.info.altura) { c.info.altura = f; U.atualizar("altura"); } }),
                F({ p: "info.nacionalidade", r: "NACIONALIDADE", t: "hier", grupos: gruposIlhas }),
                F({ p: "info.localizacao", r: "LOCALIZAÇÃO ATUAL", t: "hier", grupos: gruposIlhas }),
                F({ p: "info.recrutadoPor", r: "RECRUTADO POR", t: "txt", max: 80 }),
                F({ p: "info.telefone", r: "CONTATO (OCULTO NA FICHA)", t: "txt", max: 40 }),
            ]),
        ]);
    });
    reg(function () {
        return U.secao("historia", "HISTÓRIA E PERSONALIDADE", [
            G([
                F({ p: "info.personalidade", r: "PERSONALIDADE", t: "area", linhas: 6 }),
                F({ p: "info.historia", r: "HISTÓRIA", t: "area", linhas: 6 }),
            ], "nsf-grade-2"),
            G([F({ p: "info.aparencia", r: "REFERÊNCIA DE APARÊNCIA", t: "txt", max: 200, ph: "Exemplo: Roronoa Zoro (One Piece)", classe: "nsf-campo-largo" })]),
            el("div", { class: "nsf-linha-btn" }, [U.botao("Detalhar Lore", function () { U.abrirLore(); }, "nsf-btn-roxo", "Árvore genealógica, passado, relações, seções próprias e outros detalhes da história")]),
        ]);
    });

    function opcoesRaca(c, outra) {
        var l = Object.keys(D.racas).slice();
        if (c.isNPC) l.push("Outra");
        if (ehCharlotte(c)) l = l.filter(function (r) { return r !== outra && ["Bucaneiro", "Oni", "Lunariano", "Wotan", "Meio-Gigante"].indexOf(r) < 0; });
        return l;
    }
    function linhagensPara(c) {
        var i = c.info, l = ["Nenhuma"];
        Object.keys(D.linhagens).forEach(function (k) {
            if (k === "Nenhuma") return;
            var def = D.linhagens[k];
            var ok = !def.req || def.req.indexOf(i.raca) >= 0 || (c.isNPC && i.raca === "Outra");
            if (k === "Chinjao" && i.orgTipo === "Pirata" && i.raca === "Humano") ok = true;
            if (k === "Charlotte" && ["Wotan", "Meio-Gigante"].indexOf(i.raca) >= 0) ok = false;
            if (ok) l.push(k);
        });
        if (c.isNPC && i.raca === "Outra") l.push("Outra");
        return l;
    }
    function ctrlLinhagem(c) { return ["Bucaneiro", "Oni", "Lunariano"].indexOf(c.info.raca) < 0; }
    function ehCharlotte(c) { return c.info.linhagem === "Charlotte"; }
    function nivelDe(txt) { var m = /^(.+) (\d+)$/.exec(txt || ""); return m ? { base: m[1], nivel: +m[2] } : null; }

    function opcoesClasseSlot(idx) {
        return function (c, R) {
            var i = c.info, fem = R.fem;
            var spL = { Nico: ["Arqueólogo"], Tom: ["Carpinteiro"], Vega: ["Cientista", "Inventor"] }[i.linhagem];
            var chaves = ["classe", "classe2", "classe3", "classe4", "classe5"];
            if (spL) {
                if (idx === 0) return spL.map(function (b) { return [b + " 1", T.nomeClasse(b + " 1", fem)]; });
                var b0 = i.classe ? i.classe.replace(/ \d+$/, "") : null;
                return b0 ? [[b0 + " " + (idx + 1), T.nomeClasse(b0 + " " + (idx + 1), fem)]] : [];
            }
            var prevs = chaves.slice(0, idx).map(function (k) { return i[k]; });
            var out = [];
            D.classesBase.forEach(function (b) {
                if (prevs.some(function (p) { var m = nivelDe(p); return m && M.CONFLITO_CLASSE[b] === m.base; })) return;
                var lv = 1;
                prevs.forEach(function (p) { var m = nivelDe(p); if (m && m.base === b) lv = Math.max(lv, m.nivel + 1); });
                if (lv > 5) return;
                if (idx === 0 && lv !== 1) return;
                out.push([b + " " + lv, T.nomeClasse(b + " " + lv, fem)]);
            });
            return out;
        };
    }
    function reqClasse(c, idx) {
        var sp = ["Nico", "Tom", "Vega"].indexOf(c.info.linhagem) >= 0;
        return (sp ? [0, 0, 10000, 15000, 30000] : [0, 5000, 10000, 20000, 35000])[idx];
    }

    reg(function () {
        var chaves = ["classe", "classe2", "classe3", "classe4", "classe5"];
        var rotuloClasse = ["CLASSE 1", "CLASSE 2", "CLASSE 3", "CLASSE 4", "CLASSE 5"];
        var campos = [];
        chaves.forEach(function (k, idx) {
            campos.push(F({
                p: "info." + k, r: rotuloClasse[idx], t: "sel", op: opcoesClasseSlot(idx),
                desab: function (c, R) {
                    var i = c.info;
                    if (idx > 0 && !i[chaves[idx - 1]]) return true;
                    return !sa() && !i[k] && R.totalFinal < reqClasse(c, idx);
                },
            }));
        });
        campos.push(F({ p: "info.tituloClasse5", r: "TÍTULO DA CLASSE 5", t: "txt", max: 60, filtro: function (v) { return v.replace(/[*\r\n]/g, ""); },
            vis: function (c) { return /^.+ 5$/.test(c.info.classe5 || ""); } }));
        var extras = M.CLASSES_EXTRAS.map(function (s, idx) {
            return F({
                p: "info." + s.id, r: "CLASSE EXTRA " + (idx + 6), t: "sel",
                op: function (c, R) {
                    var dom = M.classeDominada(c.info);
                    if (!dom) return [];
                    if (s.prev) return c.info[s.prev] ? [[c.info[s.prev], T.nomeClasseBase(c.info[s.prev], R.fem)]] : [];
                    return D.classesBase.filter(function (b) { return b !== dom && M.CONFLITO_CLASSE[dom] !== b; })
                        .map(function (b) { return [b, T.nomeClasseBase(b, R.fem)]; });
                },
                desab: function (c, R) { return (s.prev && !c.info[s.prev]) || (!sa() && !c.info[s.id] && R.totalFinal < s.req); },
                vis: function (c) { return !!M.classeDominada(c.info); },
            });
        });
        return U.secao("mecanica", "MECÂNICAS PRINCIPAIS", [
            el("h3", { class: "nsf-sub-titulo", text: "RAÇA E LINHAGEM" }),
            G([
                F({ p: "info.raca", r: "RAÇA", t: "sel", op: function (c) { return opcoesRaca(c, c.info.raca2); }, foco: "raca" }),
                F({ p: "info.racaNomeCustom", r: "NOME DA RAÇA", t: "txt", max: 60, vis: function (c) { return c.isNPC && c.info.raca === "Outra"; } }),
                F({ p: "info.animal", r: "ANIMAL", t: "txt", max: 40, vis: function (c) { return ["Tritão", "Wotan"].indexOf(c.info.raca) >= 0; }, ajuda: "Exemplo: tubarão." }),
                F({ p: "info.animal", r: "ANIMAL", t: "txt", max: 40, vis: function (c) { return c.info.raca === "Mink"; }, ajuda: "Exemplo: lobo." }),
                F({ p: "info.selDF", r: "RAÇA: DESTREZA OU FORÇA", t: "sel", op: ATTRS_DF,
                    vis: function (c) { var i = c.info; return !ehCharlotte(c) && ["Humano", "Kuja", "Mink"].indexOf(i.raca) >= 0; } }),
                F({ p: "info.selRV", r: "RAÇA: RESISTÊNCIA OU VELOCIDADE", t: "sel", op: ATTRS_RV,
                    vis: function (c) { return !ehCharlotte(c) && ["Humano", "Kuja"].indexOf(c.info.raca) >= 0; } }),
                F({ p: "info.linhagem", r: "LINHAGEM", t: "sel", op: linhagensPara, semVazio: true, foco: "linhagem", vis: ctrlLinhagem }),
                F({ p: "info.linhagemNomeCustom", r: "NOME DA LINHAGEM", t: "txt", max: 60, vis: function (c) { return c.isNPC && c.info.linhagem === "Outra"; } }),
                F({ p: "info.raca2", r: "SEGUNDA RAÇA (CHARLOTTE)", t: "sel", op: function (c) { return opcoesRaca(c, c.info.raca); }, vis: ehCharlotte }),
                F({ p: "info.racaNomeCustom2", r: "NOME DA SEGUNDA RAÇA", t: "txt", max: 60, vis: function (c) { return ehCharlotte(c) && c.isNPC && c.info.raca2 === "Outra"; } }),
                F({ p: "info.animal2", r: "ANIMAL DA SEGUNDA RAÇA", t: "txt", max: 40, vis: function (c) { return ehCharlotte(c) && ["Tritão", "Mink"].indexOf(c.info.raca2) >= 0; } }),
                F({ p: "info.selCharR1", r: "BUFF DA PRIMEIRA RAÇA", t: "sel", op: function (c) { return M.opcoesBuffRaca(c.info.raca); },
                    vis: function (c) { return ehCharlotte(c) && M.buffsEscolhiveis(c.info.raca).length > 0; } }),
                F({ p: "info.selCharR2", r: "BUFF DA SEGUNDA RAÇA", t: "sel", op: function (c) { return M.opcoesBuffRaca(c.info.raca2); },
                    vis: function (c, R) { return ehCharlotte(c) && !!R.segundaValida && M.buffsEscolhiveis(c.info.raca2).length > 0; } }),
                F({ p: "info.selLinDF", r: "LINHAGEM: DESTREZA OU FORÇA", t: "sel", op: ATTRS_DF, vis: function (c, R) { return ["Barnum", "Gan", "Nico", "Shinryoku"].indexOf(R.ln) >= 0; } }),
                F({ p: "info.selLinRV", r: "LINHAGEM: RESISTÊNCIA OU VELOCIDADE", t: "sel", op: ATTRS_RV, vis: function (c, R) { return ["Barnum", "Nico"].indexOf(R.ln) >= 0; } }),
                F({ p: "info.selLin4", r: "LINHAGEM: ATRIBUTO", t: "sel", op: ATTRS, vis: function (c, R) { return ["D.", "Kong", "Silvers"].indexOf(R.ln) >= 0; } }),
                F({ p: "info.selLinEspAmi", r: "LINHAGEM: ESPÍRITO OU AKUMA", t: "sel", op: [["esp", "Espírito"], ["ami", "Akuma"]], vis: function (c, R) { return R.ln === "D."; } }),
                F({ p: "info.linhagemBeckmanArma", r: "Usando a arma de fogo (Beckman: +5% Velocidade)", t: "chk", vis: function (c, R) { return R.ln === "Beckman"; } }),
            ]),
            U.visivelSe(el("div", { class: "nsf-caixa", id: "nsf-raca-custom" }, [
                el("h4", { class: "nsf-sub-titulo", text: "BÔNUS DA RAÇA PERSONALIZADA (NPC)" }),
                U.editorBuffs({ obter: function (c) { return c.info.customRaceBuffs || (c.info.customRaceBuffs = []); }, cond: false, rotulo: "Bônus da raça" }),
                U.visivelSe(el("div", { class: "nsf-caixa" }, [
                    el("h4", { class: "nsf-sub-titulo", text: "BÔNUS DA SEGUNDA RAÇA PERSONALIZADA" }),
                    U.editorBuffs({ obter: function (c) { return c.info.customRaceBuffs2 || (c.info.customRaceBuffs2 = []); }, cond: false, rotulo: "Bônus da segunda raça" }),
                ]), function (c) { return ehCharlotte(c) && c.info.raca2 === "Outra"; }),
            ]), function (c) { return c.isNPC && (c.info.raca === "Outra" || (ehCharlotte(c) && c.info.raca2 === "Outra")); }),
            el("h3", { class: "nsf-sub-titulo", text: "MODIFICAÇÕES" }),
            G([
                F({ p: "info.ciborgue", r: "CIBORGUE", t: "sel", semVazio: true, vis: function () { return false; },
                    op: function (c, R) { return [["0", "Nenhum"], ["1", M.ehFeminino(c.info) ? "Básica (+15%)" : "Básico (+15%)"], ["2", M.ehFeminino(c.info) ? "Intermediária (+25%)" : "Intermediário (+25%)"], ["3", M.ehFeminino(c.info) ? "Avançada (+40%)" : "Avançado (+40%)"]]; },
                    ler: function (c) { return String(c.info.ciborgue || 0); },
                    ao: function (v, c) { c.info.ciborgue = parseInt(v, 10) || 0; return false; } }),
                F({ p: "info.apadrinhado", r: "Discípulo Pessoal de Combatente Nível 4+", t: "chk" }),
                F({ p: "info.padrinhoNome", r: "NOME DO MESTRE COMBATENTE", t: "txt", max: 80, vis: function (c) { return c.info.apadrinhado === true; } }),
                F({ p: "info.padrinhoAttr", r: "ATRIBUTO MELHORADO PELO MESTRE (+10%)", t: "sel", op: ATTRS, vis: function (c) { return c.info.apadrinhado === true; } }),
            ]),
            el("h3", { class: "nsf-sub-titulo", text: "CLASSES" }),
            G(campos),
            G(extras),
            U.visivelSe(G([
                F({ p: "info.selClasseDF", r: "COMBATENTE: BÔNUS EM DESTREZA OU FORÇA", t: "sel", op: ATTRS_DF }),
            ]), function (c, R) { return R.lvComb > 0; }),
        ]);
    });

    function patenteComTipo(base, atual) {
        var t = /(?: de |^)(Combate|Operações|Inteligência|Defesa)$/.exec(atual || "");
        return base + " de " + (t ? t[1] : "Combate");
    }
    function baseVPR(p) { return String(p || "").replace(/ de (Combate|Operações|Inteligência|Defesa)$/, ""); }
    function alcancavel(c, info, R) {
        var i = c.info, ordem = info.ordem, especial = sa(), ate = info.idx, mer = 0;
        for (var k = info.idx + 1; k < ordem.length; k++) {
            var e = M.exigencia(i.orgTipo, ordem[k], info.mod);
            if (R.totalPassivo < e.pts) break;
            if (!especial) {
                if (e.soAdm) break;
                if (mer + e.merito > n(i.merito)) break;
                mer += e.merito;
            }
            ate = k;
        }
        return ate;
    }
    function nomeExibido(c, base) {
        var gen = D.patenteGenero[base];
        return gen ? gen[S.R.fem ? "f" : "m"] : base;
    }
    async function escolherPatente(alvo, sel) {
        var c = U.char(), i = c.info, R = S.R; if (!c || S.somenteLeitura) return;
        var info = M.infoPatente(c, R.totalPassivo, false);
        if (!info) return;
        var ordem = info.ordem, atual = info.idx, destino = ordem.indexOf(alvo), especial = sa();
        if (destino < 0 || destino === atual) return;
        var maximo = alcancavel(c, info, R);
        var gastoMeritos = 0;
        if (destino > atual && !especial) {
            for (var k = atual + 1; k <= destino; k++) {
                var e = M.exigencia(i.orgTipo, ordem[k], info.mod);
                if (R.totalPassivo < e.pts) { await U.avisar("Pontos insuficientes para " + nomeExibido(c, ordem[k]) + ": são necessários " + fmt(e.pts) + " pontos totais (você tem " + fmt(R.totalPassivo) + ")."); return; }
                if (e.soAdm) {
                    if (!(await U.pedirAutorizacaoAdm("A patente " + ordem[k] + " só pode ser concedida pela ADM. Informe a senha de ADM:"))) { await U.avisar("Autorização negada."); return; }
                } else gastoMeritos += e.merito;
            }
            if (gastoMeritos > n(i.merito)) { await U.avisar("Méritos insuficientes: são necessários " + gastoMeritos + " (você tem " + n(i.merito) + ")."); return; }
        }
        if (destino < maximo) {
            var ok = await U.confirmar("Você já pode ser " + nomeExibido(c, ordem[maximo]) + ". Escolha " + nomeExibido(c, alvo) + " APENAS se a ADM permitiu expressamente. Se não recebeu permissão, cancele e escolha " + nomeExibido(c, ordem[maximo]) + ".", "A ADM permitiu");
            if (!ok) return;
        }
        var prox = alvo;
        if (i.orgTipo === "Vanguarda Popular Revolucionária" && ["Esquadrão", "Comandante Tático", "Capitão Tático"].indexOf(alvo) >= 0) {
            if (alvo === "Esquadrão" && baseVPR(i.patente) !== "Esquadrão") {
                var tipo = el("select", { "aria-label": "Tipo de esquadrão" });
                ["Combate", "Operações", "Inteligência", "Defesa"].forEach(function (t) { tipo.appendChild(el("option", { value: t, text: t })); });
                var r = await U.dialogo("TIPO DE ESQUADRÃO", ["Escolha o tipo de esquadrão:", tipo], [{ t: "OK", classe: "nsf-btn-pri", f: function () { return tipo.value; } }, { t: "Cancelar", v: null }]);
                if (!r) return;
                prox = "Esquadrão de " + r;
            } else prox = patenteComTipo(alvo, i.patente);
        }
        i.merito = Math.max(0, n(i.merito) - gastoMeritos);
        i.patente = prox;
        U.atualizar("patente");
    }
    async function receberSalario() {
        var c = U.char(), i = c.info; if (!c || S.somenteLeitura) return;
        var br = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Sao_Paulo" }));
        if (br.getDate() !== 1 && br.getDate() !== 15) { U.avisar("O salário só pode ser recebido nos dias 1 e 15."); return; }
        var dia = br.getFullYear() + "-" + br.getMonth() + "-" + br.getDate();
        if (i.lastSalarioDate === dia) { U.avisar("Você já recebeu o salário de hoje."); return; }
        var val = parseInt(String(i.salario).replace(/\D/g, ""), 10) || 0;
        if (val <= 0) { U.avisar("Esta patente não tem salário."); return; }
        i.berries = n(i.berries) + val; i.lastSalarioDate = dia;
        U.atualizar("berries");
        U.avisar("Salário de ฿" + fmt(val) + " recebido.");
    }
    reg(function () {
        var saSal = saidaValor("SALÁRIO"), saProx = saidaValor("PRÓXIMA PATENTE");
        var selPat = el("select", { id: "nsf-f-patente", "aria-label": "Patente" });
        var campoPat = el("div", { class: "nsf-campo" }, [el("label", { for: "nsf-f-patente", text: "PATENTE" }), selPat]);
        selPat.addEventListener("change", function () {
            var alvo = selPat.value;
            escolherPatente(alvo, selPat).then(function () { U.atualizar("patente"); });
        });
        var btnSal = U.botao("Receber salário", receberSalario);
        var bloco = el("div", { class: "nsf-caixa" }, [
            el("h4", { class: "nsf-sub-titulo", text: "PATENTE" }),
            G([campoPat, saSal, saProx, F({ p: "info.merito", r: "MÉRITOS", t: "num" })]),
            el("div", { class: "nsf-linha-btn" }, [btnSal]),
        ]);
        U.visivelSe(bloco, function (c) { return !!M.ORDEM[c.info.orgTipo]; });
        aoRedesenhar(function (c, R) {
            var i = c.info; if (!M.ORDEM[i.orgTipo]) return;
            var pi = M.infoPatente(c, R.totalPassivo, false);
            var baseAtual = baseVPR(i.patente);
            selPat.textContent = "";
            pi.ordem.forEach(function (b) {
                var op = el("option", { value: b, text: b === baseAtual && baseAtual !== i.patente ? nomeExibido(c, b) + i.patente.slice(baseAtual.length) : nomeExibido(c, b) });
                selPat.appendChild(op);
            });
            selPat.value = baseAtual;
            selPat.disabled = S.somenteLeitura;
            saSal.valor(i.salario ? "฿" + i.salario : "—");
            saProx.valor(pi && pi.proxima ? pi.proxima + " (" + fmt(pi.req.pts) + " pontos" + (pi.req.soAdm ? ", somente a ADM concede" : pi.req.merito ? ", " + pi.req.merito + " méritos" : "") + ")" : "Patente máxima");
            var br = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Sao_Paulo" }));
            btnSal.disabled = S.somenteLeitura || !n(String(i.salario).replace(/\D/g, "")) || (br.getDate() !== 1 && br.getDate() !== 15) || i.lastSalarioDate === br.getFullYear() + "-" + br.getMonth() + "-" + br.getDate();
            btnSal.title = "Disponível nos dias 1 e 15 de cada mês.";
        });
        var avisoPontos = U.aviso("nsf-aviso-org", "nsf-info");
        return U.secao("social", "SOCIAL E ESTILOS", [
            G([
                F({ p: "info.recompensa", r: function (c) { return ["Pirata", "Vanguarda Popular Revolucionária"].indexOf(c.info.orgTipo) >= 0 ? "RECOMPENSA" : "RECOMPENSA POTENCIAL"; }, t: "moeda" }),
                F({ p: "info.berries", r: "BERRIES", t: "moeda" }),
                F({ p: "info.orgTipo", r: "ORGANIZAÇÃO", t: "sel", op: ["Pirata", "Caçador de Recompensa", "Marinha", "Governo Mundial", "Vanguarda Popular Revolucionária"], foco: "orgTipo" }),
                F({ p: "info.tripulacao", r: "NOME DA TRIPULAÇÃO / GRUPO", t: "txt", max: 80, vis: function (c) { return ["Pirata", "Caçador de Recompensa"].indexOf(c.info.orgTipo) >= 0; } }),
                F({ p: "info.pirataStatus", r: "STATUS PIRATA", t: "sel", semVazio: true, op: ["Normal", "Supernova", "Shichibukai", "Yonkou"], vis: function (c) { return c.info.orgTipo === "Pirata"; } }),
                F({ p: "info.recompensaTravada", r: "RECOMPENSA TRAVADA (SHICHIBUKAI)", t: "moeda", vis: function (c) { return c.info.orgTipo === "Pirata" && c.info.pirataStatus === "Shichibukai"; } }),
            ]),
            bloco, avisoPontos,
            el("h3", { class: "nsf-sub-titulo", text: "ESTILOS DE LUTA" }),
        ].concat(blocoEstilos()));
    });

    function baseClasse1(c) { return c.info.classe ? c.info.classe.replace(/ \d+$/, "") : ""; }
    function estiloLiberado(nome, c, R) {
        var i = c.info, s = c.substats, tf = R.totalFinal;
        if (sa()) return true;
        switch (nome) {
            case "Galaxy Combat": return tf >= 15000 && n(s.hArm) >= 1 && n(s.hObs) >= 1;
            case "Hasshoken": return (R.ln === "Chinjao" && i.orgTipo === "Pirata") || tf >= 8000;
            case "Rokushiki": return tf >= 5000;
            case "Ryūsōken": return tf >= 15000 && n(s.hArm) >= 1;
            case "Seimei Kikan": return tf >= 10000;
        }
        return true;
    }
    function opcoesEstilo(k) {
        return function (c, R) {
            var i = c.info, atual = i["estilo" + k];
            var usados = [1, 2, 3, 4].filter(function (x) { return x !== k; }).map(function (x) { return i["estilo" + x]; });
            var base = k === 1 ? (D.estilosDaClasse[baseClasse1(c)] || ["Freestyle"]) : D.estilos.filter(function (e) { return e !== "Nenhum" && e !== "Electro"; });
            var out = [];
            base.forEach(function (e) {
                if (e !== "Freestyle" && e !== "Nenhum" && usados.indexOf(e) >= 0) return;
                var lib = estiloLiberado(e, c, R) || e === atual;
                out.push([e, e, !lib]);
            });
            return out;
        };
    }
    function blocoEstilos() {
        var linhas = [];
        [1, 2, 3, 4].forEach(function (k) {
            var req = k === 3 ? 5000 : k === 4 ? 10000 : 0;
            linhas.push(el("div", { class: "nsf-estilo-bloco" }, [
                F({ p: "info.estilo" + k, r: "ESTILO " + k + (k === 1 ? " (DA CLASSE)" : ""), t: "sel", op: opcoesEstilo(k), foco: "estilo" + k,
                    desab: function (c, R) { return !sa() && req > 0 && R.totalFinal < req && !c.info["estilo" + k]; } }),
                F({ p: "info.freestyle" + k, r: "NOME DO FREESTYLE " + k, t: "txt", max: 60, vis: function (c) { return c.info["estilo" + k] === "Freestyle"; } }),
                F({ p: "info.toryu" + k, r: "QUANTAS ESPADAS (TŌRYŪ)", t: "sel", semVazio: true, op: [["1", "Ittōryū (1 espada)"], ["2", "Nitōryū (2 espadas)"], ["3", "Santōryū (3 espadas)"]],
                    ler: function (c) { return String(c.info["toryu" + k] || 1); },
                    ao: function (v, c) { c.info["toryu" + k] = parseInt(v, 10) || 1; return false; },
                    vis: function (c) { return c.info["estilo" + k] === "Tōryū"; } }),
            ]));
        });
        return [G(linhas)].concat([
            U.visivelSe(el("p", { class: "nsf-aviso-linha nsf-info", text: "Mink: o estilo Electro aparece automaticamente na ficha." }),
                function (c) { return c.info.raca === "Mink" || (c.info.linhagem === "Charlotte" && c.info.raca2 === "Mink"); }),
        ]);
    }

    function ativos(c, R) {
        var i = c.info, has = function (h) { return i.habilidadesExclusivas.indexOf(h) >= 0; }, out = [];
        if (has("Caminho do Atirador")) out.push(F({ p: "info.habCaminhoAtiradorAtivo", r: "Caminho do Atirador: estou atirando", t: "chk" }));
        if (has("Corpo da Caça")) {
            out.push(F({ p: "info.habCorpoCacaDF", r: "CORPO DA CAÇA: DESTREZA OU FORÇA", t: "sel", op: ATTRS_DF }));
            if (R.totalBase >= 25000) out.push(F({ p: "info.habCorpoCacaRV", r: "CORPO DA CAÇA: RESISTÊNCIA OU VELOCIDADE", t: "sel", op: ATTRS_RV }));
        }
        if (has("Estilo de Luta Aprimorado")) out.push(F({ p: "info.habEstiloAprimoradoAtivo", r: "Estilo de Luta Aprimorado: estou lutando com o Bōjutsu (a partir de 5.000 pontos base)", t: "chk" }));
        if (has("Golpe de Ponta")) out.push(F({ p: "info.habGolpeDePontaAtivo", r: "Golpe de Ponta: estou usando o Hasshoken", t: "chk" }));
        if (has("QI Avançado")) out.push(F({ p: "info.habQIAvancadoAtivo", r: "QI Avançado: ativo (+5% Reflexo se durar mais de 3 turnos)", t: "chk" }));
        if (has("Favoritismo Armista")) {
            out.push(F({ p: "info.habFavArmistaAtivo", r: "FAVORITISMO ARMISTA: ARMA EM USO", t: "sel", semVazio: true,
                op: function (c2, R2) {
                    var l = [["sem", "Nenhuma"], ["generica", "Arma genérica"], ["favorita", "Arma favorita"]];
                    if (R2.totalBase >= 15000) l.push(["criacao", "Arma de criação própria"]);
                    if (R2.totalBase >= 25000) l.push(["criacao_favorita", "Arma de criação própria e favorita"]);
                    return l;
                }, ler: function (c2) { return c2.info.habFavArmistaAtivo || "sem"; } }));
            if (R.totalBase < 25000) out.push(F({ p: "info.habFavArmistaAttr", r: "FAVORITISMO ARMISTA: ATRIBUTO", t: "sel", op: ATTRS_DF }));
        }
        if (has("Potencial Extraordinário")) {
            out.push(F({ p: "info.habPotencialAttr", r: "POTENCIAL EXTRAORDINÁRIO: ATRIBUTO", t: "sel", op: ATTRS }));
            out.push(F({ p: "info.habPotencialAtivo", r: "Potencial Extraordinário: +5% ativo (uma vez por combate)", t: "chk" }));
        }
        if (has("Fúria Ardente")) out.push(F({ p: "info.habFuriaArdenteAttr", r: "FÚRIA ARDENTE: ATRIBUTO", t: "sel", op: ATTRS_DF }));
        if (has("Herança Celestial")) out.push(F({ p: "info.habHerancaCelestialAttr", r: "HERANÇA CELESTIAL: DESTREZA OU FORÇA", t: "sel", op: ATTRS_DF }));
        if (has("Treinamento de Cavaleiro")) {
            out.push(F({ p: "info.habCavaleiroAttr", r: "TREINAMENTO DE CAVALEIRO: ATRIBUTO", t: "sel", op: ATTRS }));
            if (R.totalBase >= 15000) {
                out.push(F({ p: "info.habCavaleiroEspec", r: "TREINAMENTO DE CAVALEIRO: ESPECIALIZAÇÃO", t: "sel", op: [["ofensiva", "Ofensiva"], ["defensiva", "Defensiva"]] }));
                out.push(F({ p: "info.habCavaleiroOfensivaAtivo", r: "Cavaleiro Ofensivo: estou atacando com arma branca (-20% de Estamina)", t: "chk",
                    vis: function (c2, R2) { return M.especCavaleiro(c2.info, R2.totalBase) === "ofensiva"; } }));
                out.push(F({ p: "info.habCavaleiroDefensivaAtivo", r: "Cavaleiro Defensivo: estou bloqueando com escudo ou arma (+15% de dano absorvido)", t: "chk",
                    vis: function (c2, R2) { return M.especCavaleiro(c2.info, R2.totalBase) === "defensiva"; } }));
            }
            if (R.totalBase >= 25000) {
                out.push(F({ p: "info.habPelaHonraAtivo", r: "Pela Honra: ativo (+15% em dois atributos por 3 turnos)", t: "chk" }));
                [["habPelaHonraAttr1", "habPelaHonraAttr2", "PRIMEIRO"], ["habPelaHonraAttr2", "habPelaHonraAttr1", "SEGUNDO"]].forEach(function (h) {
                    out.push(F({ p: "info." + h[0], r: "PELA HONRA: " + h[2] + " ATRIBUTO", t: "sel", vis: function (c2) { return !!c2.info.habPelaHonraAtivo; },
                        op: function (c2) { return ATTRS.map(function (a) { return [a[0], a[1], a[0] === c2.info[h[1]]]; }); } }));
                });
            }
        }
        if (S.adm || S.admSenha) {
            Object.keys(D.habilidadesEstagios).forEach(function (h) {
                if (!has(h)) return;
                var est = D.habilidadesEstagios[h], livre = est[0].pontos === 0;
                out.push(F({ p: "info.habEstagios." + h, r: h.toUpperCase() + ": NÍVEL", t: "sel", semVazio: true, foco: "habEstagio",
                    op: function (c2, R2) {
                        var l = livre ? [] : [["0", "Ainda não despertada"]];
                        est.forEach(function (e, k) { l.push([String(k + 1), e.nome, R2.totalBase < e.pontos]); });
                        return l;
                    },
                    ler: function (c2) { return String(M.estagioHab(c2.info, h, S.R ? S.R.totalBase : 0)); },
                    ao: function (v, c2) { c2.info.habEstagios = c2.info.habEstagios || {}; c2.info.habEstagios[h] = parseInt(v, 10) || 0; return false; } }));
            });
        }
        return out;
    }
    reg(function () {
        var lista = el("ul", { class: "nsf-lista", "aria-label": "Habilidades únicas" });
        var caixaAtivos = el("div", { class: "nsf-caixa" });
        var addSel = el("select", { id: "nsf-hab-add", "aria-label": "Habilidade a adicionar" });
        var btnAdd = U.botao("Adicionar habilidade", function () {
            var c = U.char(); if (!c || S.somenteLeitura || !addSel.value || D.habilidadesRequisito[addSel.value]) return;
            if (c.info.habilidadesExclusivas.indexOf(addSel.value) < 0) c.info.habilidadesExclusivas.push(addSel.value);
            U.atualizar("hab");
            var s = document.getElementById("nsf-hab-add"); if (s) s.focus();
        }, "nsf-btn-pri");
        aoRedesenhar(function (c, R) {
            var i = c.info, mand = M.habilidadesObrigatorias(i, R.ln), fem = R.fem;
            var chave = JSON.stringify([i.habilidadesExclusivas, mand, Math.min(6, Math.floor(R.totalBase / 5000)), fem, S.somenteLeitura, i.habEstagios || null, i.habCavaleiroEspec || null]);
            reconstruirSe(lista, chave, function (ul) {
                if (!i.habilidadesExclusivas.length) ul.appendChild(el("li", { class: "nsf-vazio", text: "Nenhuma habilidade ainda." }));
                i.habilidadesExclusivas.forEach(function (h) {
                    var obrig = mand.indexOf(h) >= 0;
                    var d = T.descHab(h, R.totalBase, i) || "";
                    var bruto = D.habilidades[h] || "";
                    var rm = U.botao("Remover", function () {
                        var c2 = U.char();
                        c2.info.habilidadesExclusivas = c2.info.habilidadesExclusivas.filter(function (x) { return x !== h; });
                        U.atualizar("hab");
                    }, "nsf-btn-mini nsf-btn-perigo");
                    rm.disabled = S.somenteLeitura || obrig;
                    rm.setAttribute("aria-label", "Remover " + M.nomeHabilidade(h, fem));
                    ul.appendChild(el("li", { class: "nsf-item" }, [
                        el("div", { class: "nsf-item-cab" }, [
                            el("span", { class: "nsf-item-tit", text: M.nomeHabilidade(h, fem) }),
                            el("span", null, [obrig ? el("span", { class: "nsf-chip", text: "Obrigatória (raça/linhagem)" }) : null, " ", rm]),
                        ]),
                        el("small", { class: "nsf-ajuda", text: d ? "Efeito atual: " + d : "" }),
                        el("small", { class: "nsf-ajuda", text: bruto }),
                    ]));
                });
            });
            var disp = Object.keys(D.habilidades).filter(function (h) {
                return i.habilidadesExclusivas.indexOf(h) < 0 && !D.habilidadesRequisito[h];
            });
            var chave2 = JSON.stringify([disp, fem]);
            if (addSel.__ch !== chave2) {
                addSel.__ch = chave2; addSel.innerHTML = '<option value="">-- Selecione --</option>';
                disp.forEach(function (h) { addSel.appendChild(el("option", { value: h, text: M.nomeHabilidade(h, fem) })); });
            }
            addSel.disabled = btnAdd.disabled = S.somenteLeitura;
            var chaveAt = JSON.stringify([i.habilidadesExclusivas, R.totalBase >= 25000 ? 3 : R.totalBase >= 15000 ? 2 : 1, !!(S.adm || S.admSenha)]);
            if (caixaAtivos.__chaveAt !== chaveAt) {
                caixaAtivos.__chaveAt = chaveAt;
                S.campos = S.campos.filter(function (r) { return !caixaAtivos.contains(r.entrada); });
                S.visiveis = S.visiveis.filter(function (v) { return !caixaAtivos.contains(v.el); });
                caixaAtivos.textContent = "";
                var a = ativos(c, R);
                if (a.length) { caixaAtivos.appendChild(el("h4", { class: "nsf-sub-titulo", text: "OPÇÕES DAS HABILIDADES" })); caixaAtivos.appendChild(G(a, "nsf-grade-2")); }
                caixaAtivos.hidden = !a.length;
                S.campos.forEach(function (r) { if (document.body.contains(r.entrada)) U.sincronizarCampo(r); });
                S.visiveis.forEach(function (v) { if (caixaAtivos.contains(v.el)) v.el.hidden = !v.f(c, R); });
            }
        });
        return U.secao("habilidades", "HABILIDADES ÚNICAS", [
            lista,
            el("div", { class: "nsf-linha-add" }, [el("div", { class: "nsf-campo" }, [el("label", { for: "nsf-hab-add", text: "NOVA HABILIDADE" }), addSel]), btnAdd]),
            caixaAtivos,
            el("div", { class: "nsf-caixa" }, [
                F({ p: "info.aliadoContagiante", r: "Você tem Aliados com Espírito Contagiante na mesma ilha que você?", t: "sel", semVazio: true, classe: "nsf-campo-pergunta",
                    op: [["", "Não"], ["basico", "Sim, Básico"], ["intermediario", "Sim, Intermediário"], ["avancado", "Sim, Avançado"]],
                    ler: function (c) { return c.info.aliadoContagiante || ""; },
                    ajuda: "Buff ativo em Destreza, Força, Resistência e Velocidade: +5% no Básico, +10% no Intermediário e +15% no Avançado. Não se acumula: se tiver mais de um aliado, escolha o de nível mais alto." }),
            ]),
        ]);
    });

    reg(function () {
        var avisoPts = U.aviso("nsf-aviso-pts", "nsf-info");
        var tab = el("div", { class: "nsf-rolagem" }, [el("table", { class: "nsf-tabela" }, [
            el("caption", { class: "nsf-ajuda", text: "Resumo dos atributos (base, bônus, valor com bônus e total com itens/Zoan)." }),
            el("thead", null, [el("tr", null, ["ATRIBUTO", "BASE", "BÔNUS", "COM BÔNUS", "TOTAL FINAL"].map(function (t) { return el("th", { scope: "col", text: t }); }))]),
            el("tbody", { id: "nsf-tab-attr" }),
        ])]);
        var totAttr = {};
        var linhasAttr = el("div", { class: "nsf-linhas-pts" }, [["d", "DESTREZA"], ["f", "FORÇA"], ["r", "RESISTÊNCIA"], ["v", "VELOCIDADE"]].map(function (a) {
            totAttr[a[0]] = el("span", { class: "nsf-linha-total" });
            return el("div", { class: "nsf-linha-pts nsf-linha-attr" }, [
                el("span", { class: "nsf-linha-nome", "aria-hidden": "true", text: a[1] }),
                F({ p: "stats." + a[0], r: a[1], t: "num", foco: a[0] }),
                totAttr[a[0]],
            ]);
        }));
        var saTotalBase = saidaValor("TOTAL BASE"), saTotal = saidaValor("TOTAL COM BÔNUS"), saLimBase = saidaValor("LIMITE DE PONTOS");
        var subsAgua = G([
            F({ p: "substats.reflAgua", r: "REFLEXO NA ÁGUA", t: "num", foco: "reflAgua" }),
            F({ p: "substats.vcorpAgua", r: "VELOCIDADE CORPORAL NA ÁGUA", t: "num", foco: "vcorpAgua" }),
        ]);
        var cxAgua = el("div", { class: "nsf-caixa" }, [el("h4", { class: "nsf-sub-titulo", text: "VELOCIDADE NA ÁGUA" }), subsAgua]);
        var saAgua = saidaValor("VELOCIDADE TOTAL NA ÁGUA"), saVelDisp = saidaValor("PONTOS DE VELOCIDADE SEM DISTRIBUIR");
        cxAgua.insertBefore(saAgua, subsAgua);
        U.visivelSe(cxAgua, function (c, R) { return R.temAgua; });
        var cxAk = el("div", { class: "nsf-caixa" }, [
            el("h4", { class: "nsf-sub-titulo", text: "VELOCIDADE ADICIONAL (AKUMA / ZOAN)" }),
        ]);
        var saAk = saidaValor("VELOCIDADE ADICIONAL DISPONÍVEL");
        cxAk.appendChild(saAk);
        cxAk.appendChild(G([
            F({ p: "substats.reflAkuma", r: "REFLEXO ADICIONAL", t: "num", foco: "reflAkuma" }),
            F({ p: "substats.vcorpAkuma", r: "VELOCIDADE CORPORAL ADICIONAL", t: "num", foco: "vcorpAkuma" }),
        ]));
        U.visivelSe(cxAk, function (c, R) { return R.velAdicional > 0; });
        aoRedesenhar(function (c, R) {
            ATTRS.forEach(function (a) { totAttr[a[0]].textContent = "Total: " + fmt(R.passivo[a[0]]); });
            var tb = document.getElementById("nsf-tab-attr");
            if (tb) {
                tb.textContent = "";
                ATTRS.forEach(function (a) {
                    var k = a[0];
                    tb.appendChild(el("tr", null, [el("th", { scope: "row", text: a[1] }), el("td", { text: fmt(R.base[k]) }), el("td", { text: pct(R.bon[k]) + (R.flat[k] ? " / " + (R.flat[k] > 0 ? "+" : "") + fmt(R.flat[k]) : "") }), el("td", { text: fmt(R.passivo[k]) }), el("td", { text: fmt(R.total[k]) })]));
                });
            }
            saTotalBase.valor(fmt(R.totalBase)); saTotal.valor(fmt(R.totalPassivo));
            var excedeBase = !sa() && R.totalBase > R.lim.base;
            saLimBase.valor(sa() ? "Sem limite" : fmt(R.lim.base), excedeBase ? "nsf-ruim" : "");
            var msg = "";
            if (excedeBase) msg = "Atenção: o total de " + fmt(R.totalBase) + " pontos passa do limite de " + fmt(R.lim.base) + ".";
            else if (!c.isNPC && !sa() && R.totalBase < 1000) msg = "Faltam distribuir " + fmt(1000 - R.totalBase) + " dos pontos iniciais.";
            avisoPts.textContent = msg; avisoPts.className = "nsf-aviso-linha " + (excedeBase ? "nsf-erro" : "nsf-info");
            var d = R.total.v - n(c.substats.refl) - n(c.substats.vcorp);
            saVelDisp.valor(fmt(Math.max(0, d)), d > 0 ? "nsf-ruim" : "nsf-bom");
            saAgua.valor(fmt(R.totalVAgua));
            saAk.valor(fmt(R.velAdicional) + " (distribuídos: " + fmt(n(c.substats.reflAkuma) + n(c.substats.vcorpAkuma)) + ")");
        });
        return U.secao("atributos", "ATRIBUTOS BASE", [
            linhasAttr,
            avisoPts, G([saTotalBase, saTotal, saLimBase]), tab,
            el("h3", { class: "nsf-sub-titulo", text: "VELOCIDADE: REFLEXO E VELOCIDADE CORPORAL" }),
            el("p", { class: "nsf-ajuda", text: "Divida a Velocidade total entre Reflexo e Velocidade Corporal. A soma não pode passar do total." }),
            G([
                F({ p: "substats.refl", r: "REFLEXO", t: "num", foco: "refl" }),
                F({ p: "substats.vcorp", r: "VELOCIDADE CORPORAL", t: "num", foco: "vcorp" }),
                saVelDisp,
            ]),
            cxAgua, cxAk,
        ]);
    });

    var HAKI_ITENS = {
        HA: [["HA1", "Armamento: Invisível"], ["HA2", "Armamento: Visível"], ["HA3", "Armamento: Imbuição"], ["HA4", "Armamento: Full Body"], ["HA5", "Armamento: Emissão"], ["HA6", "Armamento: Avançado"]],
        HO: [["HO2", "Observação: Intenção"], ["HO3", "Observação: Premonição"], ["HO4", "Observação: Avançado"]],
        HR: [["HR2", "Rei: Dominação"], ["HR3", "Rei: Incapacitação"], ["HR4", "Rei: Pressão"], ["HR5", "Rei: Assassinato de Observação"], ["HR6", "Rei: Infusão"]],
    };
    reg(function () {
        var saEsp = saidaValor("ESPÍRITO TOTAL"), saLim = saidaValor("LIMITE DE ESPÍRITO"), saLivre = saidaValor("PONTOS DE ESPÍRITO SEM DISTRIBUIR");
        var saHA = saidaValor("HAKI DO ARMAMENTO (TOTAL)"), saHO = saidaValor("HAKI DA OBSERVAÇÃO (TOTAL)"), saHR = saidaValor("HAKI DO REI (TOTAL)");
        var cxHaki = el("div", { class: "nsf-caixa" });
        var libs = [];
        function bloco(chave, titulo, lista) {
            var campos = lista.map(function (h) {
                return F({ p: "info.unlock" + h[0], r: h[1], t: "chk",
                    desab: function (c) { return !M.condicoesHaki(c)[h[0]] && !c.info["unlock" + h[0]]; } });
            });
            return el("div", { class: "nsf-caixa" }, [el("h4", { class: "nsf-sub-titulo", text: titulo }), G(campos)]);
        }
        var blocoA = bloco("HA", "TÉCNICAS DE ARMAMENTO LIBERADAS", HAKI_ITENS.HA);
        var blocoO = bloco("HO", "TÉCNICAS DE OBSERVAÇÃO LIBERADAS", HAKI_ITENS.HO);
        var blocoR = bloco("HR", "TÉCNICAS DO REI LIBERADAS", HAKI_ITENS.HR);
        var corpoHaki = el("div", { class: "nsf-secao-corpo-in" }, [
            el("h3", { class: "nsf-sub-titulo", text: "DISTRIBUIÇÃO DO HAKI" }),
            G([
                F({ p: "substats.hArm", r: "HAKI DO ARMAMENTO", t: "num", foco: "hArm" }),
                F({ p: "substats.hObs", r: "HAKI DA OBSERVAÇÃO", t: "num", foco: "hObs" }),
                F({ p: "substats.hRei", r: "HAKI DO REI", t: "num", foco: "hRei" }),
                saLivre,
            ]),
            G([saHA, saHO, saHR]),
            blocoA, blocoO, blocoR,
        ]);
        U.visivelSe(corpoHaki, function (c, R) { return R.espVisivel || n(c.stats.esp) > 0 || sa(); });
        aoRedesenhar(function (c, R) {
            saEsp.valor(fmt(R.espTotal)); saLim.valor(fmt(R.maxEsp), !sa() && n(c.stats.esp) > R.maxEsp ? "nsf-ruim" : "");
            var livre = R.espTotal - n(c.substats.hArm) - n(c.substats.hObs) - n(c.substats.hRei);
            saLivre.valor(fmt(Math.max(0, livre)), livre > 0 ? "nsf-ruim" : "nsf-bom");
            saHA.valor(fmt(R.HA)); saHO.valor(fmt(R.HO)); saHR.valor(fmt(R.HR));
        });
        return U.secao("espirito", "ESPÍRITO", [
            G([
                F({ p: "stats.esp", r: "ESPÍRITO", t: "num", foco: "esp",
                    desab: function (c, R) { return !sa() && R.totalPassivo < R.reqEsp && !n(c.stats.esp); } }),
                saEsp, saLim,
            ]),
            corpoHaki,
        ], false);
    });

    function gruposAkumas() {
        var out = [];
        Object.keys(D.akumas).forEach(function (t) { out.push({ nome: t, itens: D.akumas[t].slice().sort(function (a, b) { return a.localeCompare(b, "pt-BR"); }) }); });
        return out;
    }
    reg(function () {
        var spDisp = saidaValor("Disponível", "nsf-pts-disp"), spLim = saidaValor("Limite"), spCtl = saidaValor("Controle"), spTot = saidaValor("Total", "nsf-pts-tot");
        var subs = [["Alc", "ALCANCE"], ["Vel", "CELERIDADE"], ["Dur", "DURABILIDADE"], ["Pot", "POTENCIALIDADE"]];
        var totais = {};
        function multiplicadorAlcance(v) {
            var t = String(v || "").replace(",", ".").trim().replace(/[^0-9.]/g, "");
            return t === "" ? "" : t + "x";
        }
        var extras = {
            Alc: U.visivelSe(el("div", { class: "nsf-linha-extra" }, [
                comBlur({ p: "info.amiAlcMult", r: "Multiplicador (m):", t: "txt", max: 10, ph: "Exemplo: 1.8x", classe: "nsf-extra-campo" },
                    function (v, c) { var f = multiplicadorAlcance(v); if (f !== String(c.info.amiAlcMult || "")) { c.info.amiAlcMult = f; U.atualizar("amiAlcMult"); } }),
            ]), function (c) { return !!c.info.hasAmiAlc; }),
            Pot: U.visivelSe(el("div", { class: "nsf-linha-extra" }, [
                F({ p: "info.amiPotBuff", r: "Dano Adicional (%):", t: "num", ph: "Exemplo: 50", classe: "nsf-extra-campo" }),
                F({ p: "info.amiResPct", r: "Resistência (%):", t: "num", ph: "Exemplo: 50", classe: "nsf-extra-campo" }),
            ]), function (c) { return !!c.info.hasAmiPot; }),
            Vel: U.visivelSe(el("div", { class: "nsf-linha-extra" }, [
                el("div", { class: "nsf-extra-vel" }, [
                    F({ p: "info.amiVelAtivo", r: "Ativar (%)", t: "chk" }),
                    F({ p: "info.amiVelBuff", r: "Percentual de Celeridade", t: "num", ph: "Exemplo: 75", classe: "nsf-extra-oculto" }),
                ]),
            ]), function (c) { return !!c.info.hasAmiVel; }),
        };
        var linhas = subs.map(function (s) {
            totais[s[0]] = el("span", { class: "nsf-linha-total" });
            var filhos = [
                F({ p: "info.hasAmi" + s[0], r: s[1], t: "chk", desab: s[0] === "Dur" ? function () { return true; } : undefined }),
                F({ p: "substats.ami" + s[0], r: "PONTOS DE " + s[1], t: "num", foco: "ami" + s[0], desab: function (c) { return !c.info["hasAmi" + s[0]]; } }),
                totais[s[0]],
            ];
            if (extras[s[0]]) filhos.push(extras[s[0]]);
            return el("div", { class: "nsf-linha-pts" }, filhos);
        });
        var linhaDesp = el("div", { class: "nsf-linha-pts" }, [
            F({ p: "info.hasAmiDesp", r: "ATIVAR DESPERTAR", t: "chk", desab: function (c, R) { return !sa() && R.controle < 100 && !c.info.hasAmiDesp; } }),
            F({ p: "substats.amiDesp", r: "PONTOS DE DESPERTAR", t: "num", foco: "amiDesp", desab: function (c) { return !c.info.hasAmiDesp; } }),
        ]);
        var zoan = G([
            F({ p: "info.zoanBuffF", r: "FORÇA", t: "num" }),
            F({ p: "info.zoanBuffD", r: "DESTREZA", t: "num" }),
            F({ p: "info.zoanBuffR", r: "RESISTÊNCIA", t: "num" }),
            F({ p: "info.zoanBuffV", r: "VELOCIDADE", t: "num" }),
        ], "nsf-grade-zoan");
        var formaZoan = F({ p: "info.zoanForma", r: "FORMA DA ZOAN", t: "sel", semVazio: true, op: function (c, R) {
            var l = [["Comum", "Comum"], ["Instável", "Instável"]];
            l.push(["Híbrida", "Híbrida", R.controle < 20 && !sa()]);
            l.push(["Completa", "Completa", R.controle < 60 && !sa()]);
            return l;
        }, ler: function (c) { return c.info.zoanForma || "Comum"; }, desab: function (c) { return c.info.akumaNome === "Suji Suji no Mi"; } });
        var cxZoan = el("div", { class: "nsf-caixa" }, [el("h4", { class: "nsf-sub-titulo", text: "BUFFS EXTRAS DA FRUTA (%)" }), zoan, formaZoan]);
        U.visivelSe(cxZoan, function (c) { return M.ehZoan(c.info) || c.info.akumaNome === "Suji Suji no Mi"; });
        var cxSubs = el("div", { class: "nsf-caixa" }, [
            el("h4", { class: "nsf-sub-titulo", text: "DISTRIBUIÇÃO DA AKUMA" }),
            el("p", { class: "nsf-aviso-linha nsf-info", text: "Marque os atributos que a Akuma possui e distribua os pontos entre eles. A Durabilidade é obrigatória." }),
        ].concat(linhas, [linhaDesp]));
        U.visivelSe(cxSubs, function (c, R) { return M.temAkuma(c.info) && R.AMI > 0; });
        aoRedesenhar(function (c, R) {
            spTot.valor(fmt(R.AMI)); spCtl.valor(R.controle + "%");
            var semFruta = !M.temAkuma(c.info);
            spLim.valor(semFruta ? "0" : sa() ? "Sem limite" : fmt(R.lim.ami), !sa() && n(c.stats.ami) > R.lim.ami ? "nsf-ruim" : "");
            var soma = n(c.substats.amiAlc) + n(c.substats.amiDur) + n(c.substats.amiPot) + n(c.substats.amiVel);
            spDisp.valor(fmt(Math.max(0, R.AMI - soma)));
            totais.Alc.textContent = "Total: " + fmt(R.ak.alc);
            totais.Dur.textContent = "Total: " + fmt(R.ak.dur);
            var resPct = parseInt(c.info.amiResPct, 10) || 0, velBuff = parseInt(c.info.amiVelBuff, 10) || 0;
            totais.Pot.textContent = "Total: " + fmt(R.ak.pot) + (resPct > 0 && R.ak.pot > 0 ? " (" + fmt(R.ak.pot) + " + " + resPct + "% = " + fmt(R.potResTotal) + " de Resistência)" : "");
            var velBase = Math.floor(R.ak.vel * (R.controle / 100));
            totais.Vel.textContent = "Total: " + fmt(R.ak.vel) + (R.ak.vel > 0 ? (velBuff > 0 ? " (" + fmt(velBase) + "+" + velBuff + "% = " + fmt(R.velAkuma) + " de Velocidade Adicional)" : " (+" + fmt(velBase) + " de Velocidade Adicional)") : "");
        });
        return U.secao("akuma", "AKUMA NO MI", [
            el("div", { class: "nsf-tema-sec" }, [
                F({ p: "info.akumaNome", r: "FRUTA CONSUMIDA", t: "hier", grupos: gruposAkumas, vazio: "Nenhuma", valorVazio: "nenhuma", foco: "akumaNome",
                    desab: function (c) { return c.info.linhagem === "Silvers" && !M.temAkuma(c.info); },
                    ao: function (v, c) {
                        c.info.akumaNome = v === "nenhuma" ? "" : v; c.info.akumaId = v === "nenhuma" ? "nenhuma" : v; c.info.zoanVelMem = undefined; return false;
                    },
                    ler: function (c) { return c.info.akumaNome || "nenhuma"; } }),
            ]),
            el("div", { class: "nsf-caixa-pts nsf-tema-sec" }, [
                F({ p: "stats.ami", r: "PONTOS DA AKUMA", t: "num", foco: "ami", desab: function (c) { return !M.temAkuma(c.info); } }),
                el("div", { class: "nsf-pts-rodape" }, [spDisp, spLim, spCtl, spTot]),
            ]),
            cxZoan, cxSubs,
        ], false);
    });
})();
(function () {
    "use strict";
    var NS = window.NSF, U = NS.ui, M = NS.motor, D = NS.dados, T = NS.texto;
    var el = U.el, S = U.S, n = M.n, fmt = U.fmt;
    var ORDEM = ["d", "f", "r", "v", "refl", "vcorp", "vAgua", "reflAgua", "vcorpAgua", "esp", "ha", "ho", "hr", "ami", "amiAlc", "amiDur", "amiPot", "amiVel", "amiDesp", "dano", "ignRes"];
    var ATTR = ["d", "f", "r", "v"];

    function nome(k) { return k === "ami" ? T.NOMES_BUFF.tudoAmi : T.NOMES_BUFF[k] || k; }
    function num(v) { return Math.abs(v).toLocaleString("pt-BR", { maximumFractionDigits: 2 }); }
    function valor(b) { return (b.v < 0 ? "-" : "+") + num(b.v) + (b.pct ? "%" : ""); }
    function tag(ativo) { return el("span", { class: "nsf-orig-tag" + (ativo ? " nsf-orig-ativo" : ""), text: ativo ? "Ativo" : "Passivo" }); }
    function linha(rotulo, detalhe, b) {
        return el("li", null, [
            el("span", { class: "nsf-orig-val" + (b.v < 0 ? " nsf-orig-neg" : ""), text: valor(b) }),
            el("span", { class: "nsf-orig-nome" }, [el("b", { text: rotulo }), detalhe ? el("small", { text: detalhe }) : null]),
            tag(b.ativo),
        ]);
    }

    function contaDe(k, R) {
        if (ATTR.indexOf(k) < 0 || !(R.base[k] > 0)) return "";
        var t = T.sc(R.base[k], R.bon[k], R.flat[k], R.ib[k], R.ifl[k], k === "v" ? 0 : R.zb[k]);
        if (k === "v" && R.velAdicional > 0) t += ", mais " + fmt(R.velAdicional) + " de Akuma no Mi";
        return t;
    }

    function porAtributo(R) {
        var caixas = [];
        ORDEM.forEach(function (k) {
            var itens = [], soma = { p: 0, a: 0 };
            R.fontes.forEach(function (f) {
                f.itens.forEach(function (b) {
                    if (b.k !== k) return;
                    itens.push(linha(f.origem, f.grupo, b));
                    if (b.pct && f.grupo !== "Akuma no Mi") soma[b.ativo ? "a" : "p"] += b.v;
                });
            });
            if (!itens.length) return;
            var totais = [];
            if (soma.p) totais.push("Passivo " + valor({ v: soma.p, pct: true }));
            if (soma.a) totais.push("Ativo " + valor({ v: soma.a, pct: true }));
            var conta = contaDe(k, R);
            caixas.push(el("div", { class: "nsf-orig-caixa" }, [
                el("div", { class: "nsf-orig-cab" }, [el("b", { text: nome(k) }), el("span", { text: totais.join(" · ") })]),
                el("ul", { class: "nsf-orig-lista" }, itens),
                conta ? el("p", { class: "nsf-orig-conta", text: conta }) : null,
            ]));
        });
        return caixas;
    }

    function juntar(itens) {
        var g = [], idx = {};
        itens.forEach(function (b) {
            var ch = valor(b) + (b.ativo ? "a" : "p");
            if (idx[ch] === undefined) { idx[ch] = g.length; g.push({ b: b, nomes: [] }); }
            g[idx[ch]].nomes.push(nome(b.k));
        });
        return g.map(function (x) {
            var l = x.nomes, t = l.length > 1 ? l.slice(0, -1).join(", ") + " e " + l[l.length - 1] : l[0];
            return valor(x.b) + " em " + t + (x.b.ativo ? " (ativo)" : " (passivo)");
        });
    }

    function outrosEfeitos(c, R) {
        var i = c.info, tb = R.totalBase, out = [];
        function tem(h) { return R.habsAtivas.indexOf(h) >= 0; }
        function por(origem, texto) { out.push([origem, texto]); }
        if (tem("Arte da Esgrima") && tb >= 5000) por("Arte da Esgrima", "-20% de gasto de Estamina.");
        if (tem("Espírito Contagiante") && tb >= 5000) por("Espírito Contagiante", "-10% de gasto de Estamina.");
        if (M.aliadoContagiante(i) && tb >= 5000) por("Espírito Contagiante de aliados", "-10% de gasto de Estamina.");
        if (tem("Golpe de Ponta") && i.habGolpeDePontaAtivo) por("Golpe de Ponta", "+15% de Dano Final.");
        if (tem("QI Avançado")) por("QI Avançado", "-50% de gasto de Estamina.");
        var cavaleiro = M.especCavaleiro(i, tb);
        if (cavaleiro === "ofensiva" && i.habCavaleiroOfensivaAtivo) por("Treinamento de Cavaleiro", "-20% de gasto de Estamina.");
        if (cavaleiro === "defensiva" && i.habCavaleiroDefensivaAtivo) por("Treinamento de Cavaleiro", "+15% de dano absorvido no bloqueio.");
        if (tem("Espírito Contagiante") && tb >= 25000) por("Espírito Contagiante", "+10% de Redução de Dano.");
        if (tem("Constituição Demoníaca")) {
            var rd = [0, 5, 10, 15][M.estagioHab(i, "Constituição Demoníaca", tb) - 1];
            if (rd) por("Constituição Demoníaca", "-" + rd + "% nos danos físicos recebidos.");
        }
        if (tem("Favoritismo Armista") && tb >= 25000) {
            var fa = { favorita: 10, criacao: 15, criacao_favorita: 20 }[i.habFavArmistaAtivo];
            if (fa) por("Favoritismo Armista", "+" + fa + "% de dano com a arma e " + fa + "% de Redução de Dano.");
        } else if (tem("Favoritismo Armista") && tb >= 5000 && i.habFavArmistaAtivo === "generica") por("Favoritismo Armista", "-10% de dano com arma genérica.");
        if (R.hpPct) por("Herança dos Gigantes", "+" + R.hpPct + "% de HP.");
        if (R.ln === "Beckman") por("Linhagem Beckman", "+10% de Estamina total.");
        if (R.agua) por("Raça e linhagem", "+" + M.arredondar(R.agua * 100) + "% de Velocidade dentro d'água (passivo).");
        if (R.velAkuma > 0 && i.amiVelAtivo) por(i.akumaNome || "Akuma no Mi", "+" + fmt(R.velAkuma) + " de Velocidade pela Celeridade, somada no fim.");
        if (R.zoanVPontos > 0) por(i.akumaNome || "Zoan", "+" + fmt(R.zoanVPontos) + " de Velocidade pela forma Zoan, somada no fim.");
        [["redEstamina", "de Redução de Estamina."], ["ignDanoGeral", "de dano geral ignorado."], ["ignDanoAmi", "de dano de Akuma no Mi ignorado."]].forEach(function (x) {
            M.fontesBuffs(c, R, x[0]).forEach(function (b) { if (b.val) por(b.origem, (b.val > 0 ? "+" : "") + b.val + "% " + x[1]); });
        });
        return out;
    }

    function textoEscolha(p) {
        if (p.motivo) return p.motivo;
        var op = p.opcoes.map(function (o) { return { nome: M.NOME_BUFF[o.k], v: valor({ v: M.arredondar(o.v * 100), pct: true }) }; });
        var iguais = op.every(function (o) { return o.v === op[0].v; });
        var nomes = op.map(function (o) { return iguais ? o.nome : o.nome + " (" + o.v + ")"; });
        return (iguais ? op[0].v + " em " : "") + nomes.slice(0, -1).join(", ") + " ou " + nomes[nomes.length - 1] +
            (p.usa ? ". Enquanto você não escolhe, a ficha usa " + M.NOME_BUFF[p.usa] + "." : ". Ainda não está somando.");
    }
    function faltaEscolher(R) {
        return el("div", { class: "nsf-orig-falta" }, [
            el("h4", { class: "nsf-sub-titulo", text: "FALTA ESCOLHER" }),
            el("p", { class: "nsf-aviso-linha", text: "Você ainda não fez estas escolhas de buff." }),
            el("ul", { class: "nsf-orig-lista" }, R.pendentes.map(function (p) {
                var bt = S.somenteLeitura ? null : U.botao("Escolher", function () { U.irParaCampo("info." + p.campo); }, "nsf-btn-mini nsf-btn-amarelo");
                if (bt) bt.setAttribute("aria-label", "Escolher o buff de " + p.origem);
                return el("li", null, [el("span", { class: "nsf-orig-nome" }, [el("b", { text: p.origem }), el("small", { text: p.grupo + ": " + textoEscolha(p) })]), bt]);
            })),
        ]);
    }

    function montar(cx, c, R) {
        var fem = R.fem, caixas = porAtributo(R);
        if (R.pendentes.length) cx.appendChild(faltaEscolher(R));
        if (caixas.length) {
            cx.appendChild(el("h4", { class: "nsf-sub-titulo", text: "SOMA POR ATRIBUTO" }));
            cx.appendChild(el("div", { class: "nsf-orig-grade" }, caixas));
        } else cx.appendChild(el("p", { class: "nsf-vazio", text: "Nenhum buff somado ainda." }));

        if (R.fontes.length) {
            cx.appendChild(el("h4", { class: "nsf-sub-titulo", text: "O QUE CADA ORIGEM DÁ" }));
            cx.appendChild(el("ul", { class: "nsf-lista" }, R.fontes.map(function (f) {
                return el("li", { class: "nsf-item nsf-orig-item" }, [
                    el("div", { class: "nsf-item-cab" }, [el("span", { class: "nsf-item-tit", text: f.origem }), el("span", { class: "nsf-chip", text: f.grupo })]),
                    el("span", { text: juntar(f.itens).join("; ") + "." }),
                    f.motivo ? el("small", { class: "nsf-ajuda", text: f.motivo }) : null,
                    f.hab && D.habilidades[f.hab] ? el("small", { class: "nsf-ajuda", text: "Regra: " + D.habilidades[f.hab] }) : null,
                ]);
            })));
        }

        var outros = outrosEfeitos(c, R);
        if (outros.length) {
            cx.appendChild(el("h4", { class: "nsf-sub-titulo", text: "OUTROS EFEITOS" }));
            cx.appendChild(el("ul", { class: "nsf-orig-lista" }, outros.map(function (o) {
                return el("li", null, [el("span", { class: "nsf-orig-nome" }, [el("b", { text: o[0] }), el("small", { text: o[1] })])]);
            })));
        }

        var usadas = {};
        R.fontes.forEach(function (f) { if (f.hab) usadas[f.hab] = 1; });
        outros.forEach(function (o) { usadas[o[0]] = 1; });
        var paradas = (c.info.habilidadesExclusivas || []).filter(function (h) { return !usadas[h]; });
        if (paradas.length) {
            cx.appendChild(el("h4", { class: "nsf-sub-titulo", text: "HABILIDADES QUE NÃO SOMAM NADA AGORA" }));
            cx.appendChild(el("ul", { class: "nsf-orig-lista" }, paradas.map(function (h) {
                var fora = R.habsAtivas.indexOf(h) < 0;
                return el("li", null, [el("span", { class: "nsf-orig-nome" }, [el("b", { text: M.nomeHabilidade(h, fem) }),
                    el("small", { text: (fora ? "Sua raça ou linhagem não permite esta habilidade. " : "") + (D.habilidades[h] || "") })])]);
            })));
        }
    }

    U.construtores.push(function () {
        var cx = el("div", { class: "nsf-orig" });
        (S.aoRedesenhar = S.aoRedesenhar || []).push(function (c, R) {
            var i = c.info;
            var chave = JSON.stringify([R.fontes, R.pendentes, S.somenteLeitura, R.base, R.velAdicional, R.habsAtivas, i.habilidadesExclusivas, outrosEfeitos(c, R)]);
            U.reconstruirSe(cx, chave, function () { montar(cx, c, R); });
        });
        return U.secao("origem", "ORIGEM DOS BUFFS", [
            el("p", { class: "nsf-aviso-linha", text: "Só para consulta: esta parte não entra na Ficha Pronta." }),
            cx,
        ]);
    });
})();

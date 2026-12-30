(function () {
    "use strict";
    var NS = window.NSF, U = NS.ui;
    var el = U.el, S = U.S;
    var EU = "eu";
    var LARG = 150, ALT = 58, VAO = 46, VAO_GRUPO = 34, MARGEM = 24, SVG = "http://www.w3.org/2000/svg";
    var SITUACOES = [["", "Não informado"], ["vivo", "Vivo(a)"], ["falecido", "Falecido(a)"], ["desaparecido", "Desaparecido(a)"], ["desconhecido", "Desconhecido"]];
    var TIPOS_RELACAO = ["Amigo(a)", "Aliado(a)", "Família de consideração", "Mentor(a)", "Aprendiz", "Amor", "Rival", "Inimigo(a)", "Outro"];
    var BLOCOS = [
        ["PASSADO", [
            ["infancia", "Nascimento e infância", "Onde e como nasceu, como foi crescer ali."],
            ["criacao", "Quem criou o personagem", "Pais, avós, um orfanato, a rua..."],
            ["virada", "O acontecimento que mudou tudo", "O dia que dividiu a vida do personagem em antes e depois."],
            ["partida", "Por que foi para o mar", "O que fez o personagem partir."],
        ], "passado"],
        ["POR DENTRO", [
            ["sonho", "Sonho", "O que o personagem quer alcançar."],
            ["motivacao", "O que o move no dia a dia", ""],
            ["medo", "Medos e fraquezas", ""],
            ["codigo", "Código de honra", "O que ele nunca faria, e o que faria sem pensar."],
            ["arrependimento", "Arrependimentos", ""],
            ["segredo", "Segredos", "O que ele não conta para ninguém."],
        ], "dentro"],
        ["JEITO DE SER", [
            ["gostos", "Do que gosta", ""],
            ["desgostos", "Do que não gosta", ""],
            ["manias", "Manias e hábitos", ""],
            ["frase", "Frase marcante", ""],
            ["marcas", "Cicatrizes, tatuagens e marcas", "E a história por trás de cada uma."],
            ["objeto", "Objeto de valor sentimental", ""],
        ], "jeito"],
        ["ANOTAÇÕES LIVRES", [["livre", "Qualquer outra coisa sobre a história", ""]], "livre"],
    ];

    function novaLore() { return { pessoas: [{ id: EU, nome: "", parentesco: "", situacao: "", nota: "", pais: [], parceiros: [], linha: "" }], eventos: [], relacoes: [], textos: {}, extras: {}, secoes: [] }; }
    function texto(v) { return v == null ? "" : String(v); }
    function objetos(v) { return Array.isArray(v) ? v.filter(function (x) { return x && typeof x === "object"; }) : []; }
    function arrumarCampos(v) { return objetos(v).map(function (o) { o.nome = texto(o.nome); o.texto = texto(o.texto); return o; }); }
    function arrumar(l) {
        var b = novaLore();
        if (!l || typeof l !== "object" || Array.isArray(l)) return b;
        ["pessoas", "eventos", "relacoes", "secoes"].forEach(function (k) { l[k] = objetos(l[k]); });
        ["textos", "extras"].forEach(function (k) { if (!l[k] || typeof l[k] !== "object" || Array.isArray(l[k])) l[k] = {}; });
        BLOCOS.forEach(function (b) { if (l.extras[b[2]]) l.extras[b[2]] = arrumarCampos(l.extras[b[2]]); });
        l.secoes.forEach(function (s) { s.titulo = texto(s.titulo); s.campos = arrumarCampos(s.campos); });
        if (!l.pessoas.some(function (p) { return p.id === EU; })) l.pessoas.unshift(b.pessoas[0]);
        var ids = {};
        l.pessoas = l.pessoas.filter(function (p) { if (!p.id || ids[p.id]) return false; ids[p.id] = 1; return true; });
        l.pessoas.forEach(function (p) {
            ["nome", "parentesco", "situacao", "nota", "linha"].forEach(function (k) { p[k] = texto(p[k]); });
            ["pais", "parceiros"].forEach(function (k) {
                var vistos = {};
                p[k] = (Array.isArray(p[k]) ? p[k] : []).filter(function (x) { if (!ids[x] || x === p.id || vistos[x]) return false; vistos[x] = 1; return true; });
            });
            p.pais = p.pais.slice(0, 2);
            if (!ids[p.linha] || p.linha === p.id) p.linha = "";
        });
        return l;
    }

    // A lore só entra na ficha quando o jogador escreve algo nela.
    var atual = { c: null, l: null };
    function lore() {
        var c = U.char(); if (!c) return novaLore();
        if (atual.c !== c || (c.lore && c.lore !== atual.l)) {
            atual = { c: c, l: arrumar(c.lore) };
            if (c.lore) c.lore = atual.l;
        }
        return atual.l;
    }
    function mudou() { var c = U.char(); if (!c || S.somenteLeitura) return; c.lore = lore(); U.marcarSujo(); }

    function achar(id) { return lore().pessoas.filter(function (p) { return p.id === id; })[0]; }
    function nomeDe(p) {
        var c = U.char();
        if (p.id === EU) return (c && c.name || "").trim() || "Personagem";
        return p.nome.trim() || "Sem nome";
    }
    function casar(a, b) {
        if (a.parceiros.indexOf(b.id) < 0) a.parceiros.push(b.id);
        if (b.parceiros.indexOf(a.id) < 0) b.parceiros.push(a.id);
    }
    function descendentes(id) {
        var vistos = {}, fila = [id];
        while (fila.length) {
            var x = fila.pop();
            lore().pessoas.forEach(function (p) { if (p.pais.indexOf(x) >= 0 && !vistos[p.id]) { vistos[p.id] = 1; fila.push(p.id); } });
        }
        return vistos;
    }

    // ---------- desenho da árvore ----------
    function chavePar(a, b) { return a < b ? a + "|" + b : b + "|" + a; }
    function isotonica(d) {
        var bl = [];
        d.forEach(function (v) {
            bl.push({ s: v, q: 1 });
            while (bl.length > 1 && bl[bl.length - 2].s / bl[bl.length - 2].q > bl[bl.length - 1].s / bl[bl.length - 1].q) {
                var u = bl.pop(); bl[bl.length - 1].s += u.s; bl[bl.length - 1].q += u.q;
            }
        });
        var o = []; bl.forEach(function (b) { for (var k = 0; k < b.q; k++) o.push(b.s / b.q); });
        return o;
    }
    function montarArvore(pessoas) {
        var P = {}, viz = {}, pares = {}, listaPares = [];
        pessoas.forEach(function (p) { P[p.id] = p; viz[p.id] = []; });
        function par(a, b) {
            var k = chavePar(a, b);
            if (!pares[k]) { pares[k] = { a: a, b: b, filhos: [] }; listaPares.push(pares[k]); viz[a].push(b); viz[b].push(a); }
            return pares[k];
        }
        pessoas.forEach(function (p) { p.parceiros.forEach(function (x) { if (P[x]) par(p.id, x); }); });
        var solteiros = {};
        pessoas.forEach(function (p) {
            if (p.pais.length === 2) par(p.pais[0], p.pais[1]).filhos.push(p.id);
            else if (p.pais.length === 1) (solteiros[p.pais[0]] = solteiros[p.pais[0]] || []).push(p.id);
        });

        // Unidade: quem está ligado por parceria fica junto na mesma linha.
        var unidades = [], uDe = {};
        function percorrer(ini, u) {
            uDe[ini] = u; u.m.push(ini);
            viz[ini].slice().sort(function (a, b) { return viz[a].length - viz[b].length; }).forEach(function (v) { if (uDe[v] === undefined) percorrer(v, u); });
        }
        pessoas.slice().sort(function (a, b) {
            function peso(p) { return viz[p.id].length === 1 ? 0 : 1; }
            return peso(a) - peso(b);
        }).forEach(function (p) {
            if (uDe[p.id] !== undefined) return;
            var u = { m: [], g: 0, x: 0 };
            percorrer(p.id, u);
            // Com três ou mais parceiros, o elo comum fica entre os dois primeiros.
            var hub = u.m.filter(function (id) { return viz[id].length > 2; })[0];
            if (hub && u.m.indexOf(hub) === 0) { u.m.splice(0, 1); u.m.splice(1, 0, hub); }
            u.larg = u.m.length * LARG + (u.m.length - 1) * VAO;
            unidades.push(u);
        });

        // Linhas (gerações): filhos abaixo dos pais; "mesma linha" une unidades.
        var grupo = unidades.map(function (u, k) { u.k = k; return k; });
        function raiz(k) { while (grupo[k] !== k) k = grupo[k]; return k; }
        pessoas.forEach(function (p) { if (p.linha && P[p.linha]) grupo[raiz(uDe[p.id].k)] = raiz(uDe[p.linha].k); });
        var arestas = [], ger = {};
        unidades.forEach(function (u) { ger[raiz(u.k)] = 0; });
        pessoas.forEach(function (p) { p.pais.forEach(function (x) { arestas.push([raiz(uDe[x].k), raiz(uDe[p.id].k)]); }); });
        arestas = arestas.filter(function (a) { return a[0] !== a[1]; });
        var volta, mudei = true, teto = unidades.length;
        for (volta = 0; mudei && volta < teto; volta++) {
            mudei = false;
            arestas.forEach(function (a) { if (ger[a[1]] < ger[a[0]] + 1 && ger[a[0]] + 1 <= teto) { ger[a[1]] = ger[a[0]] + 1; mudei = true; } });
        }
        for (volta = 0; volta < teto; volta++) {
            Object.keys(ger).forEach(function (k) {
                var menor = Infinity;
                arestas.forEach(function (a) { if (String(a[0]) === k) menor = Math.min(menor, ger[a[1]]); });
                if (menor !== Infinity && menor - 1 > ger[k]) ger[k] = menor - 1;
            });
        }
        var usados = Object.keys(ger).map(function (k) { return ger[k]; }).filter(function (v, k, l) { return l.indexOf(v) === k; }).sort(function (a, b) { return a - b; });
        var linhas = usados.map(function () { return []; });
        unidades.forEach(function (u) { u.g = usados.indexOf(ger[raiz(u.k)]); linhas[u.g].push(u); });

        var X = {};
        function pos(u) { u.m.forEach(function (id, k) { X[id] = u.x + k * (LARG + VAO) + LARG / 2; }); }
        linhas.forEach(function (l) { var x = 0; l.forEach(function (u) { u.x = x; x += u.larg + VAO_GRUPO; pos(u); }); });
        function origemX(p) { return p.pais.length === 2 ? (X[p.pais[0]] + X[p.pais[1]]) / 2 : p.pais.length === 1 ? X[p.pais[0]] : null; }
        function alvos(u) {
            var ds = [];
            u.m.forEach(function (id) {
                var o = origemX(P[id]); if (o !== null) ds.push(o - (X[id] - u.x));
                (solteiros[id] || []).forEach(function (f) { ds.push(X[f] - (X[id] - u.x)); });
            });
            listaPares.forEach(function (c) {
                if (uDe[c.a] !== u || !c.filhos.length) return;
                var meio = (X[c.a] + X[c.b]) / 2 - u.x, s = 0;
                c.filhos.forEach(function (f) { s += X[f]; });
                ds.push(s / c.filhos.length - meio);
            });
            return ds;
        }
        function custo(u) { return alvos(u).reduce(function (s, d) { return s + Math.abs(d - u.x); }, 0); }
        for (volta = 0; volta < 61; volta++) {
            var ordenar = volta < 24, seq = volta % 2 ? linhas.slice().reverse() : linhas;
            seq.forEach(function (l) {
                l.forEach(function (u) {
                    var ds = alvos(u);
                    u.d = ds.length ? ds.reduce(function (s, v) { return s + v; }, 0) / ds.length : u.x;
                    if (ordenar && u.m.length > 1) {
                        var antes = custo(u); u.m.reverse(); pos(u);
                        if (custo(u) >= antes - 0.5) { u.m.reverse(); pos(u); }
                    }
                });
                if (ordenar) l.sort(function (a, b) { return (a.d + a.larg / 2) - (b.d + b.larg / 2) || a.k - b.k; });
                var desl = 0, offs = l.map(function (u) { var o = desl; desl += u.larg + VAO_GRUPO; return o; });
                isotonica(l.map(function (u, k) { return u.d - offs[k]; })).forEach(function (y, k) { l[k].x = y + offs[k]; pos(l[k]); });
            });
        }
        var min = Infinity, max = -Infinity;
        unidades.forEach(function (u) { min = Math.min(min, u.x); max = Math.max(max, u.x + u.larg); });
        Object.keys(X).forEach(function (id) { X[id] = Math.round(X[id] - min + MARGEM); });

        // Traços de cada linha, com alturas diferentes para não se confundirem.
        var tracos = [], y = MARGEM, Y = {};
        linhas.forEach(function (l, g) {
            var topo = y, base = topo + ALT, meioY = topo + ALT / 2, arcos = 0, barras = [];
            l.forEach(function (u) { u.m.forEach(function (id) { Y[id] = topo; }); });
            listaPares.forEach(function (c) {
                if (uDe[c.a].g !== g) return;
                var m = uDe[c.a].m, viz1 = Math.abs(m.indexOf(c.a) - m.indexOf(c.b)) === 1;
                var x1 = Math.min(X[c.a], X[c.b]), x2 = Math.max(X[c.a], X[c.b]), jx = Math.round((x1 + x2) / 2), jy = meioY;
                if (viz1) tracos.push({ d: "M" + (x1 + LARG / 2) + " " + meioY + "H" + (x2 - LARG / 2), casal: true });
                else {
                    arcos++; jy = base + 9 * arcos;
                    var desvio = 10 + 8 * arcos;
                    tracos.push({ d: "M" + (x1 + desvio) + " " + base + "V" + jy + "H" + (x2 - desvio) + "V" + base, casal: true });
                }
                if (c.filhos.length) barras.push({ x: jx, y: jy, f: c.filhos });
            });
            l.forEach(function (u) { u.m.forEach(function (id) { if (solteiros[id]) barras.push({ x: X[id], y: base, f: solteiros[id] }); }); });
            barras.sort(function (a, b) { return a.x - b.x; });
            var ocup = [], inicio = base + 9 * arcos + 18;
            barras.forEach(function (b) {
                var xs = b.f.map(function (f) { return X[f]; }).concat(b.x);
                b.i = Math.min.apply(null, xs); b.e = Math.max.apply(null, xs);
                b.n = 0;
                if (b.e - b.i > 1) { while (ocup[b.n] !== undefined && ocup[b.n] >= b.i - 6) b.n++; ocup[b.n] = b.e; }
            });
            var fim = inicio + Math.max(1, ocup.length) * 11 + 16;
            barras.forEach(function (b) { b.by = inicio + b.n * 11; });
            l.barras = barras;
            y = g < linhas.length - 1 ? fim : base;
        });
        linhas.forEach(function (l) {
            l.barras.forEach(function (b) {
                b.f.forEach(function (f) {
                    if (Y[f] <= b.by) { tracos.push({ d: "M" + b.x + " " + b.y + "V" + b.by + "H" + X[f] + "V" + (Y[f] + ALT) }); return; }
                    tracos.push({ d: "M" + b.x + " " + b.y + "V" + b.by + "H" + X[f] + "V" + Y[f] });
                });
            });
        });
        return { X: X, Y: Y, tracos: tracos, larg: Math.round(max - min + MARGEM * 2), alt: y + MARGEM };
    }
    U.montarArvore = montarArvore;

    var caixaArvore = el("div", { class: "nsf-arv", tabindex: "0", role: "group", "aria-label": "Árvore genealógica" });
    var painel = el("div", { class: "nsf-arv-painel" });
    var selecionado = "";

    function desenhar() {
        var l = lore(), A = montarArvore(l.pessoas), rol = caixaArvore.scrollLeft;
        caixaArvore.textContent = "";
        var svg = document.createElementNS(SVG, "svg");
        svg.setAttribute("width", A.larg); svg.setAttribute("height", A.alt); svg.setAttribute("aria-hidden", "true");
        A.tracos.forEach(function (t) {
            var p = document.createElementNS(SVG, "path");
            p.setAttribute("d", t.d); p.setAttribute("class", t.casal ? "nsf-arv-casal" : "nsf-arv-filho");
            svg.appendChild(p);
        });
        var tela = el("div", { class: "nsf-arv-tela", style: "width:" + A.larg + "px;height:" + A.alt + "px" });
        tela.appendChild(svg);
        l.pessoas.forEach(function (p) {
            tela.appendChild(el("button", { type: "button", "data-id": p.id, "aria-pressed": selecionado === p.id ? "true" : "false",
                class: "nsf-arv-pessoa" + (p.id === EU ? " nsf-arv-eu" : "") + (p.situacao === "falecido" ? " nsf-arv-falecido" : ""),
                style: "left:" + (A.X[p.id] - LARG / 2) + "px;top:" + A.Y[p.id] + "px;width:" + LARG + "px;height:" + ALT + "px",
                title: [nomeDe(p), p.parentesco, (SITUACOES.filter(function (s) { return s[0] && s[0] === p.situacao; })[0] || [])[1], p.nota].filter(Boolean).join("\n"),
                onclick: function () { escolher(p.id); },
            }, [el("span", { text: nomeDe(p) + (p.situacao === "falecido" ? " †" : "") }), p.parentesco ? el("small", { text: p.parentesco }) : null]));
        });
        caixaArvore.appendChild(tela);
        caixaArvore.scrollLeft = rol;
    }
    function mostrarNaTela(id) {
        var b = caixaArvore.querySelector('[data-id="' + id + '"]'); if (!b) return;
        var x = b.offsetLeft - (caixaArvore.clientWidth - b.offsetWidth) / 2;
        if (b.offsetLeft < caixaArvore.scrollLeft || b.offsetLeft + b.offsetWidth > caixaArvore.scrollLeft + caixaArvore.clientWidth) caixaArvore.scrollLeft = x;
    }
    function escolher(id, focarNome) {
        selecionado = id; desenhar(); renderPainel(); mostrarNaTela(id);
        var alvo = focarNome ? painel.querySelector("input") : caixaArvore.querySelector('[data-id="' + id + '"]');
        if (alvo) alvo.focus({ preventScroll: !focarNome });
    }

    function novaPessoa(dados) {
        var id; do { id = "p" + Math.random().toString(36).slice(2, 9); } while (achar(id));
        var p = Object.assign({ id: id, nome: "", parentesco: "", situacao: "", nota: "", pais: [], parceiros: [], linha: "" }, dados);
        lore().pessoas.push(p);
        return p;
    }
    function parente(tipo) {
        var p = achar(selecionado), novo, eu = p && p.id === EU;
        if (S.somenteLeitura) return;
        if (tipo === "solta") novo = novaPessoa({});
        else if (!p) return;
        else if (tipo === "pai") { if (p.pais.length > 1) return; novo = novaPessoa({ parentesco: eu ? "Pai/Mãe" : "" }); p.pais.push(novo.id); p.linha = ""; }
        else if (tipo === "filho") novo = novaPessoa({ parentesco: eu ? "Filho(a)" : "", pais: [p.id].concat(p.parceiros.length === 1 ? p.parceiros : []) });
        else if (tipo === "irmao") novo = novaPessoa({ parentesco: eu ? "Irmão(ã)" : "", pais: p.pais.slice(), linha: p.pais.length ? "" : p.id });
        else { novo = novaPessoa({ parentesco: eu ? "Parceiro(a)" : "" }); casar(p, novo); }
        mudou(); escolher(novo.id, true);
    }
    async function removerPessoa(p) {
        if (!(await U.confirmar("Remover \"" + nomeDe(p) + "\" da árvore?", "Remover"))) return;
        var l = lore();
        l.pessoas = l.pessoas.filter(function (x) { return x !== p; });
        l.pessoas.forEach(function (x) {
            x.pais = x.pais.filter(function (y) { return y !== p.id; });
            x.parceiros = x.parceiros.filter(function (y) { return y !== p.id; });
            if (x.linha === p.id) x.linha = "";
        });
        mudou(); escolher(EU);
    }

    function renderPainel() {
        painel.textContent = "";
        var p = achar(selecionado), ro = S.somenteLeitura;
        if (!p) { painel.appendChild(el("p", { class: "nsf-aviso-linha", text: ro ? "Clique em alguém na árvore para ver os detalhes." : "Clique em alguém na árvore para editar ou adicionar parentes." })); return; }
        var l = lore(), eu = p.id === EU, desc = descendentes(p.id);
        function set(k, redes) { return function (v) { p[k] = v; mudou(); if (redes !== false) desenhar(); }; }
        function opcoes(filtro, vazio) {
            return [["", vazio]].concat(l.pessoas.filter(function (x) { return x.id !== p.id && filtro(x); }).map(function (x) { return [x.id, nomeDe(x) + (x.parentesco ? " (" + x.parentesco + ")" : "")]; }));
        }
        painel.appendChild(el("h4", { class: "nsf-sub-titulo", text: nomeDe(p) }));
        if (!ro) {
            var bPai = U.botao("+ Pai/Mãe", function () { parente("pai"); }, "nsf-btn-mini");
            bPai.disabled = p.pais.length > 1;
            painel.appendChild(el("div", { class: "nsf-linha-btn" }, [
                bPai,
                U.botao("+ Parceiro(a)", function () { parente("parceiro"); }, "nsf-btn-mini"),
                U.botao("+ Irmão(ã)", function () { parente("irmao"); }, "nsf-btn-mini"),
                U.botao("+ Filho(a)", function () { parente("filho"); }, "nsf-btn-mini"),
                eu ? null : U.botao("Remover", function () { removerPessoa(p); }, "nsf-btn-mini nsf-btn-perigo"),
            ]));
        }
        var campos = [];
        if (!eu) {
            campos.push(U.mini("NOME", "txt", p.nome, function (v) { p.nome = v; mudou(); desenhar(); painel.querySelector("h4").textContent = nomeDe(p); }, null, { max: 80 }));
            campos.push(U.mini("PARENTESCO", "txt", p.parentesco, set("parentesco"), null, { max: 60, ph: "Exemplo: Mãe, Avô, Padrasto" }));
            campos.push(U.mini("SITUAÇÃO", "sel", p.situacao, set("situacao"), SITUACOES));
        }
        function mudaPai(k) {
            return function (v) {
                var nv = [p.pais[0] || "", p.pais[1] || ""]; nv[k] = v;
                p.pais = nv.filter(function (x, i) { return x && nv.indexOf(x) === i; });
                if (p.pais.length) p.linha = "";
                mudou(); desenhar(); renderPainel();
            };
        }
        function podeSerPai(k) { return function (x) { return !desc[x.id] && p.parceiros.indexOf(x.id) < 0 && x.id !== p.pais[1 - k]; }; }
        campos.push(U.mini("PAI OU MÃE 1", "sel", p.pais[0] || "", mudaPai(0), opcoes(podeSerPai(0), "Ninguém")));
        campos.push(U.mini("PAI OU MÃE 2", "sel", p.pais[1] || "", mudaPai(1), opcoes(podeSerPai(1), "Ninguém")));
        if (!p.pais.length) campos.push(U.mini("FICAR NA MESMA LINHA DE", "sel", p.linha, set("linha"), opcoes(function (x) { return !desc[x.id]; }, "Automático")));
        painel.appendChild(U.grade(campos));

        var possiveis = l.pessoas.filter(function (x) { return x.id !== p.id && !desc[x.id] && p.pais.indexOf(x.id) < 0 && !descendentes(x.id)[p.id]; });
        if (possiveis.length) {
            painel.appendChild(el("p", { class: "nsf-arv-rot", text: "PARCEIROS (LINHA TRACEJADA)" }));
            painel.appendChild(el("div", { class: "nsf-arv-parceiros" }, possiveis.map(function (x) {
                return U.mini(nomeDe(x), "chk", p.parceiros.indexOf(x.id) >= 0, function (v) {
                    if (v) casar(p, x);
                    else { p.parceiros = p.parceiros.filter(function (y) { return y !== x.id; }); x.parceiros = x.parceiros.filter(function (y) { return y !== p.id; }); }
                    mudou(); desenhar();
                });
            })));
        }
        if (!eu) painel.appendChild(U.mini("QUEM É ESSA PESSOA", "area", p.nota, set("nota"), null, { linhas: 3, ph: "História, personalidade, relação com o personagem..." }));
    }

    // ---------- listas ----------
    function trocar(l, a, b) { var t = l[a]; l[a] = l[b]; l[b] = t; }
    function acoes(pegar, k, cheio, refazer) {
        var l = pegar(), o = l[k];
        function mover(d) { return function () { trocar(l, k, k + d); mudou(); refazer(k + d); }; }
        var sobe = U.botao("↑", mover(-1), "nsf-btn-mini"), desce = U.botao("↓", mover(1), "nsf-btn-mini");
        sobe.disabled = k === 0; desce.disabled = k === l.length - 1;
        sobe.setAttribute("aria-label", "Mover para cima"); desce.setAttribute("aria-label", "Mover para baixo");
        return el("div", { class: "nsf-linha-btn nsf-lore-acoes" }, [sobe, desce, U.botao("Remover", async function () {
            if (cheio(o) && !(await U.confirmar("Remover \"" + (o.titulo || o.nome || "este item") + "\"?", "Remover"))) return;
            var at = pegar(), ix = at.indexOf(o); if (ix >= 0) at.splice(ix, 1);
            mudou(); refazer();
        }, "nsf-btn-mini nsf-btn-perigo")]);
    }
    function listaEditavel(pegar, vazio, rotulo, novo, campos) {
        var ul = el("ul", { class: "nsf-lista" });
        var add = U.botao(rotulo, function () {
            if (S.somenteLeitura) return;
            pegar().push(novo()); mudou(); render();
            var e = ul.lastChild && ul.lastChild.querySelector("input"); if (e) e.focus();
        }, "nsf-btn-pri");
        function render() {
            var l = pegar(), ro = S.somenteLeitura;
            ul.textContent = ""; add.hidden = ro; ul.hidden = !l.length && !vazio;
            if (!l.length && vazio) ul.appendChild(el("li", { class: "nsf-vazio", text: vazio }));
            l.forEach(function (o, k) {
                ul.appendChild(el("li", { class: "nsf-item" }, [
                    ro ? null : acoes(pegar, k, function (x) { return x.titulo || x.nome || x.texto; }, render),
                ].concat(campos(o))));
            });
        }
        return { ul: ul, add: add, render: render };
    }
    function liga(o, k) { return function (v) { o[k] = v; mudou(); }; }
    var eventos = listaEditavel(function () { return lore().eventos; }, "Nenhum acontecimento ainda.", "Adicionar acontecimento", function () { return { quando: "", titulo: "", texto: "" }; }, function (o) {
        return [U.grade([
            U.mini("QUANDO", "txt", o.quando, liga(o, "quando"), null, { max: 60, ph: "Exemplo: aos 8 anos" }),
            U.mini("ACONTECIMENTO", "txt", o.titulo, liga(o, "titulo"), null, { max: 120 }),
        ], "nsf-grade-2"), U.mini("O QUE ACONTECEU", "area", o.texto, liga(o, "texto"), null, { linhas: 3 })];
    });
    var relacoes = listaEditavel(function () { return lore().relacoes; }, "Nenhuma relação ainda.", "Adicionar relação", function () { return { nome: "", tipo: TIPOS_RELACAO[0], texto: "" }; }, function (o) {
        return [U.grade([
            U.mini("NOME", "txt", o.nome, liga(o, "nome"), null, { max: 80 }),
            U.mini("RELAÇÃO", "sel", o.tipo, liga(o, "tipo"), TIPOS_RELACAO),
        ], "nsf-grade-2"), U.mini("COMO SE CONHECERAM E O QUE SENTE POR ESSA PESSOA", "area", o.texto, liga(o, "texto"), null, { linhas: 3 })];
    });

    // ---------- seções e campos criados pelo jogador ----------
    function camposProprios(pegar) {
        return listaEditavel(pegar, "", "Adicionar campo", function () { return { nome: "", texto: "" }; }, function (o) {
            if (S.somenteLeitura) return [U.mini((o.nome.trim() || "Sem nome").toUpperCase(), "area", o.texto, null, null, { linhas: 4 })];
            return [
                U.mini("NOME DO CAMPO", "txt", o.nome, liga(o, "nome"), null, { max: 80, ph: "Exemplo: Comida favorita" }),
                U.mini("TEXTO", "area", o.texto, liga(o, "texto"), null, { linhas: 4 }),
            ];
        });
    }
    var proprias = el("div"), fechadas = new WeakSet();
    var btnSecao = U.botao("Criar seção", function () {
        if (S.somenteLeitura) return;
        lore().secoes.push({ campos: [{ nome: "", texto: "" }], titulo: "" }); mudou(); renderSecoes();
        rolarPara(proprias.lastChild); proprias.lastChild.querySelector("input").focus({ preventScroll: true });
    }, "nsf-btn-roxo");
    function renderSecoes(irPara) {
        var l = lore().secoes, ro = S.somenteLeitura;
        proprias.textContent = "";
        l.forEach(function (s, k) {
            function nome() { return (s.titulo.trim() || "Nova seção").toUpperCase(); }
            var campos = camposProprios(function () { return s.campos; });
            var d = U.secao("lore-p" + k, nome(), [
                ro ? null : el("div", { class: "nsf-linha-add" }, [
                    U.mini("NOME DA SEÇÃO", "txt", s.titulo, function (v) { s.titulo = v; mudou(); d.querySelector("summary span").textContent = nome(); }, null, { max: 60, ph: "Exemplo: Diário de bordo" }),
                    acoes(function () { return lore().secoes; }, k, function (x) { return x.titulo || x.campos.some(function (o) { return o.nome || o.texto; }); }, renderSecoes),
                ]),
                campos.ul, el("div", { class: "nsf-linha-btn" }, [campos.add]),
            ], !fechadas.has(s));
            d.addEventListener("toggle", function () { if (d.open) fechadas.delete(s); else fechadas.add(s); });
            campos.render();
            proprias.appendChild(d);
        });
        proprias.hidden = !l.length; criar.hidden = ro;
        if (irPara !== undefined) rolarPara(proprias.children[irPara]);
    }
    var criar = el("div", null, [btnSecao, el("p", { class: "nsf-aviso-linha", text: "Crie seções com o nome que quiser e coloque nelas os campos que precisar." })]);

    // ---------- página ----------
    var form = null, aberta = false, personagem = null, titulo = el("h2", { class: "title-quantico", tabindex: "-1" });
    var gradesTexto = BLOCOS.map(function () { return el("div", { class: "nsf-grade nsf-grade-2" }); });
    var extras = BLOCOS.map(function (b) { return camposProprios(function () { var e = lore().extras; return e[b[2]] || (e[b[2]] = []); }); });
    var btnSolta = U.botao("Adicionar pessoa sem ligação", function () { parente("solta"); }, "nsf-btn-pri");

    function textoCompleto() {
        var l = lore(), L = ["*LORE: " + nomeDe(achar(EU)) + "*"];
        function nomes(ids) { return ids.map(function (x) { var p = achar(x); return p ? nomeDe(p) : ""; }).filter(Boolean).join(" e "); }
        if (l.pessoas.length > 1) {
            L.push("", "*Família*");
            l.pessoas.forEach(function (p) {
                var d = [];
                if (p.parentesco) d.push(p.parentesco);
                if (p.situacao) d.push(SITUACOES.filter(function (s) { return s[0] === p.situacao; }).map(function (s) { return s[1]; }).join(""));
                if (p.pais.length) d.push("filho(a) de " + nomes(p.pais));
                if (p.parceiros.length) d.push("parceiro(a) de " + nomes(p.parceiros));
                L.push("- " + nomeDe(p) + (d.length ? ": " + d.filter(Boolean).join("; ") : ""));
                if (p.nota.trim()) L.push("> " + p.nota.trim().replace(/\n/g, "\n> "));
            });
        }
        if (l.eventos.length) { L.push("", "*Linha do tempo*"); l.eventos.forEach(function (o) { L.push("- " + [o.quando, o.titulo, o.texto].filter(Boolean).join(": ")); }); }
        if (l.relacoes.length) { L.push("", "*Relações*"); l.relacoes.forEach(function (o) { L.push("- " + (o.nome || "Sem nome") + " (" + o.tipo + ")" + (o.texto ? ": " + o.texto : "")); }); }
        function campo(nome, v) { v = texto(v).trim(); if (v) L.push.apply(L, nome.trim() ? ["", "*" + nome.trim() + "*", v] : ["", v]); }
        BLOCOS.forEach(function (b) {
            b[1].forEach(function (t) { campo(t[1], l.textos[t[0]]); });
            (l.extras[b[2]] || []).forEach(function (o) { campo(o.nome, o.texto); });
        });
        l.secoes.forEach(function (s) {
            var c = s.campos.filter(function (o) { return o.texto.trim(); });
            if (c.length) L.push("", "*" + (s.titulo.trim() || "Sem nome") + "*");
            c.forEach(function (o) { L.push("- " + (o.nome.trim() ? o.nome.trim() + ": " : "") + o.texto.trim()); });
        });
        return L.join("\n");
    }

    var pagina = el("div", { id: "nsf-lore" }, [
        el("div", { class: "nsf-lore-topo" }, [
            U.botao("← Voltar à ficha", function () { fechar(); }, "nsf-btn-ciano"), titulo,
            U.botao("Copiar Lore", function () { U.copiar(textoCompleto(), "Lore"); }),
        ]),
        U.secao("lore-arvore", "ÁRVORE GENEALÓGICA", [
            caixaArvore,
            el("p", { class: "nsf-aviso-linha", text: "Linha tracejada: parceiros. Linha contínua: filhos. Arraste para os lados quando a família for grande." }),
            painel, el("div", { class: "nsf-linha-btn" }, [btnSolta]),
        ]),
        U.secao("lore-tempo", "LINHA DO TEMPO", [eventos.ul, el("div", { class: "nsf-linha-btn" }, [eventos.add])]),
        U.secao("lore-relacoes", "RELAÇÕES", [relacoes.ul, el("div", { class: "nsf-linha-btn" }, [relacoes.add])]),
    ].concat(BLOCOS.map(function (b, k) { return U.secao("lore-t" + k, b[0], [gradesTexto[k], extras[k].ul, el("div", { class: "nsf-linha-btn" }, [extras[k].add])]); }), [proprias, criar]));
    pagina.hidden = true;

    function render() {
        personagem = U.char(); selecionado = "";
        titulo.textContent = "Lore de " + nomeDe(achar(EU) || { id: EU });
        btnSolta.hidden = S.somenteLeitura;
        desenhar(); renderPainel(); eventos.render(); relacoes.render(); renderSecoes();
        extras.forEach(function (x) { x.render(); });
        var tx = lore().textos;
        BLOCOS.forEach(function (b, k) {
            var g = gradesTexto[k]; g.textContent = "";
            b[1].forEach(function (t) {
                var cx = U.mini(t[1].toUpperCase(), "area", tx[t[0]], function (v) { lore().textos[t[0]] = v; mudou(); }, null, { linhas: 4, ph: t[2] });
                if (b[1].length === 1) cx.classList.add("nsf-campo-largo");
                g.appendChild(cx);
            });
        });
    }
    function rolarPara(e) { if (e) window.scrollTo(0, Math.max(0, e.getBoundingClientRect().top + window.scrollY - 90)); }
    function abrir() {
        if (!U.char() || !form) return;
        aberta = true; form.hidden = true; pagina.hidden = false; render();
        rolarPara(pagina); titulo.focus({ preventScroll: true }); mostrarNaTela(EU);
    }
    function fechar(semVoltar) {
        aberta = false; pagina.hidden = true; personagem = null;
        if (semVoltar) return;
        form.hidden = false;
        var s = document.getElementById("sec-historia"); if (s) { s.open = true; rolarPara(s); var b = s.querySelector(".nsf-btn-roxo"); if (b) b.focus({ preventScroll: true }); }
    }
    U.abrirLore = abrir;
    U.fecharLore = fechar;
    U.paginaLore = function (f) { form = f; return pagina; };
    // Ao trocar de personagem ou NPC com a página aberta, mostra a lore do novo.
    (S.aoRedesenhar = S.aoRedesenhar || []).push(function (c) { if (aberta && personagem !== c) render(); });
})();

(function () {
    "use strict";
    var NS = window.NSF, U = NS.ui, M = NS.motor, N = NS.nuvem;
    var el = U.el, S = U.S, n = M.n;
    var app = document.getElementById("nsf-app");
    if (!app) return;

    function copiaProfunda(o) { return JSON.parse(JSON.stringify(o)); }
    function filtrarId(v) {
        var r = "", t = String(v || "").toUpperCase();
        for (var k = 0; k < t.length && r.length < 4; k++) {
            var ch = t.charAt(k);
            if (/\d/.test(ch) && /^\d*$/.test(r)) r += ch;
            else if (/[A-Z]/.test(ch) && (r === "" || /^[A-Z]+$/.test(r)) && ("NPCS".indexOf(r + ch) === 0 || "NPCI".indexOf(r + ch) === 0)) r += ch;
        }
        return r;
    }
    function idValido(id) { return N.IDS_ESPECIAIS.indexOf(id) >= 0 || /^\d{4}$/.test(id); }
    function especial(id) { return N.IDS_ESPECIAIS.indexOf(id) >= 0; }
    function ehSenhaAdm(s) { return s === N.SENHA_ADM; }
    function msg(texto, classe) { var e = document.getElementById("nsf-msg-topo"); if (e) { e.textContent = texto; e.className = "nsf-aviso-linha " + (classe || "nsf-info"); } }
    var MSG_INICIAL = "Digite o ID de 4 números da sua ficha para abrir.";

    var inId = U.campo({ r: "ID DA FICHA", t: "txt", max: 4, ph: "0000" });
    var inSenha = U.campo({ r: "SENHA", t: "txt", ph: "senha da ficha" });
    var regSenha = S.campos.pop(), regId = S.campos.pop();
    regSenha.entrada.type = "password"; regSenha.entrada.autocomplete = "new-password";
    regId.entrada.autocomplete = "off"; regId.entrada.inputMode = "text"; regId.entrada.setAttribute("autocapitalize", "characters");
    regId.entrada.disabled = false; regSenha.entrada.disabled = false;
    var entId = regId.entrada, entSenha = regSenha.entrada, rotSenha = regSenha.rotulo;
    inSenha.hidden = true;

    var btnCriar = U.botao("Criar ficha", function () { tentarCriar(); }, "nsf-btn-pri");
    btnCriar.hidden = true;
    var estado = el("span", { id: "nsf-estado-salvar", class: "nsf-estado", role: "status", "aria-live": "polite", text: "Nenhuma ficha aberta" });
    var selSalvar = el("select", { id: "nsf-modo-salvar", "aria-label": "Modo de salvar" }, [el("option", { value: "auto", text: "Automático" }), el("option", { value: "manual", text: "Manual" })]);
    selSalvar.addEventListener("change", function () {
        if (!S.doc) return; S.doc.saveMode = selSalvar.value;
        var topo = document.getElementById("nsf-msg-topo");
        if (topo && topo.textContent.indexOf("Ficha " + S.docId + " aberta.") === 0) msg(avisoAberta(), "nsf-ok");
        if (!S.somenteLeitura) U.marcarSujo(); U.mostrarEstadoSalvar();
    });

    var abas = el("div", { class: "nsf-abas", role: "tablist", "aria-label": "Personagens" });
    var acoesAbas = el("div", { class: "nsf-abas-acoes" });
    var btns = {};
    function b(chave, txt, f) {
        btns[chave] = el("button", { type: "button", class: "nsf-menu-item", text: txt, onclick: function () { fecharMenus(); f(); } });
        return btns[chave];
    }
    var menus = [];
    function fecharMenus() { menus.forEach(function (m) { m.lista.hidden = true; m.botao.setAttribute("aria-expanded", "false"); }); }
    function menu(icone, rotulo, filhos) {
        var botao = el("button", { type: "button", class: "nsf-menu-btn", "aria-haspopup": "true", "aria-expanded": "false" }, [el("span", { class: "nsf-menu-ico", "aria-hidden": "true", text: icone }), el("span", { text: rotulo }), el("span", { class: "nsf-menu-seta", "aria-hidden": "true", text: "▼" })]);
        var lista = el("div", { class: "nsf-menu-lista", role: "group", "aria-label": rotulo }, filhos);
        lista.hidden = true;
        var m = { botao: botao, lista: lista };
        botao.addEventListener("click", function (ev) {
            ev.stopPropagation();
            var abrir = lista.hidden; fecharMenus();
            lista.hidden = !abrir; botao.setAttribute("aria-expanded", abrir ? "true" : "false");
        });
        menus.push(m);
        return el("div", { class: "nsf-menu" }, [botao, lista]);
    }
    document.addEventListener("click", function (ev) { if (!ev.target.closest || !ev.target.closest(".nsf-menu")) fecharMenus(); });
    document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") fecharMenus(); });
    var barraMenus = el("div", { class: "nsf-barra-btns" }, [
        menu("💾", "Salvar", [
            b("salvar", "Salvar agora", function () { salvar(false); }),
            b("puxar", "Recarregar ficha salva", recarregar),
            b("backupS", "Salvar backup", salvarBackup),
            b("backupR", "Restaurar backup", restaurarBackup),
            el("label", { class: "nsf-menu-campo" }, [el("span", { text: "MODO DE SALVAR" }), selSalvar]),
        ]),
        menu("📁", "Arquivos", [
            b("importar", "Importar", importar),
            b("exportT", "Exportar tudo", function () { exportar("tudo"); }),
            b("exportA", "Exportar este personagem", function () { exportar("atual"); }),
        ]),
        menu("⚙️", "Ficha", [
            b("mudarId", "Mudar ID", mudarId),
            b("senha", "Definir senha", mudarSenha),
            b("apagar", "Apagar ficha", apagar),
        ]),
        menu("🖥️", "Exibição", [
            b("layout", "Modo lista", alternarLayout),
        ]),
    ]);
    var inputArquivo = el("input", { type: "file", accept: ".json,application/json", hidden: true, "aria-hidden": "true", tabindex: "-1" });
    var topoDoc = el("div", { id: "nsf-doc-barra" }, [barraMenus]);
    topoDoc.hidden = true;
    var topo = el("section", { class: "nsf-topo", "aria-label": "Abrir ficha" }, [
        el("div", { class: "nsf-topo-linha" }, [inId, inSenha, btnCriar, estado]),
        el("p", { id: "nsf-msg-topo", class: "nsf-aviso-linha nsf-info", role: "status", text: MSG_INICIAL }),
        topoDoc, inputArquivo,
    ]);
    if (!window.matchMedia("(max-width: 768px)").matches) document.body.classList.add("sidebar-collapsed");
    setTimeout(function () { var e = inId.querySelector("input"); if (e) { e.focus(); e.select(); } }, 0);
    var wrapAbas = el("div", { id: "nsf-abas-area" }, [abas, acoesAbas]);
    wrapAbas.hidden = true;
    var form = el("div", { id: "nsf-form" });
    form.hidden = true;
    var secoes = {};
    (U.construtores || []).forEach(function (f) { var s = f(); secoes[s.id.slice(4)] = s; });
    function grupoSecoes(classe, ids) { return el("div", { class: classe }, ids.map(function (k) { return secoes[k]; })); }
    form.appendChild(el("div", { class: "nsf-secoes" }, [
        grupoSecoes("nsf-sec-topo", ["identidade", "mecanica", "social"]),
        el("div", { class: "nsf-sec-colunas" }, [
            grupoSecoes("nsf-sec-col", ["habilidades", "atributos", "espirito", "akuma", "estamina", "dano", "historia"]),
            grupoSecoes("nsf-sec-col", ["log", "inventario", "tecnicas", "resultado", "origem"]),
        ]),
    ]));
    var resNome = el("b"), resSub = el("span");
    var attrsEl = el("div", { class: "nsf-res-attrs" });
    var resAttr = {};
    [["d", "DESTREZA"], ["f", "FORÇA"], ["r", "RESISTÊNCIA"], ["v", "VELOCIDADE"], ["t", "TOTAL"]].forEach(function (a) {
        var v = el("b", { text: "0" });
        resAttr[a[0]] = v;
        attrsEl.appendChild(el("div", { class: "nsf-res-attr" + (a[0] === "t" ? " nsf-total" : "") }, [el("i", { text: a[1] }), v]));
    });
    function barra(classe, rotulo) {
        var fill = el("span"), txt = el("em");
        var b = el("div", { class: "nsf-barra " + classe, role: "img", "aria-label": rotulo }, [fill, txt]);
        b.atualizar = function (atual, total) {
            var p = total > 0 ? Math.max(0, Math.min(100, atual / total * 100)) : 0;
            fill.style.width = p + "%"; txt.textContent = rotulo + " " + U.fmt(atual) + " / " + U.fmt(total);
            b.setAttribute("aria-label", rotulo + " " + U.fmt(atual) + " de " + U.fmt(total));
        };
        return b;
    }
    var barraHp = barra("nsf-hp", "HP"), barraEst = barra("nsf-est", "Estamina");
    var resumo = el("section", { class: "nsf-resumo", "aria-label": "Resumo do personagem" }, [
        el("div", { class: "nsf-res-nome" }, [resNome, resSub]), attrsEl, el("div", { class: "nsf-res-barras" }, [barraHp, barraEst]),
    ]);
    var nav = el("nav", { class: "nsf-nav", "aria-label": "Seções da ficha" });
    [["identidade", "IDENTIDADE"], ["mecanica", "MECÂNICAS"], ["social", "SOCIAL E ESTILOS"], ["habilidades", "HABILIDADES"], ["atributos", "ATRIBUTOS"], ["espirito", "ESPÍRITO"], ["akuma", "AKUMA"], ["estamina", "ESTAMINA"], ["dano", "DANO"], ["historia", "HISTÓRIA"], ["log", "LOG"], ["inventario", "INVENTÁRIO"], ["tecnicas", "TÉCNICAS"], ["resultado", "FICHA PRONTA"], ["origem", "ORIGEM DOS BUFFS"]].forEach(function (s) {
        nav.appendChild(el("a", { href: "#sec-" + s[0], text: s[1], onclick: function (ev) {
            ev.preventDefault();
            var d = document.getElementById("sec-" + s[0]); if (!d) return;
            d.open = true; d.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
            var sm = d.querySelector("summary"); if (sm) sm.focus({ preventScroll: true });
        } }));
    });
    form.insertBefore(nav, form.firstChild); form.insertBefore(resumo, form.firstChild);
    (S.aoRedesenhar = S.aoRedesenhar || []).push(function (c, R) {
        var i = c.info, alc = i.alcunhasList && i.alcunhasList[0];
        resNome.textContent = (c.name || "").trim() || "Sem nome";
        var partes = [];
        if (alc && alc.nome) partes.push(alc.nome);
        if (i.raca) partes.push(NS.texto.racaTexto(i.raca, i.animal, R.fem));
        if (i.classe) partes.push(NS.texto.nomeClasseBase(i.classe.replace(/ \d+$/, ""), R.fem));
        resSub.textContent = partes.join(" · ") || "Preencha a identidade para começar";
        ["d", "f", "r", "v"].forEach(function (k) { resAttr[k].textContent = U.fmt(R.total[k]); });
        resAttr.t.textContent = U.fmt(R.totalFinal);
        barraHp.atualizar(n(i.hpAtual), R.hpTotal); barraEst.atualizar(n(i.estaminaAtual), R.estTotal);
    });
    var corpoIden = form.querySelector("#sec-identidade .nsf-secao-corpo");
    if (corpoIden) corpoIden.appendChild(U.caixaCondicoesAlcunha());
    var toast = el("div", { id: "nsf-toast", class: "nsf-toast", role: "status", "aria-live": "polite" });
    app.appendChild(topo); app.appendChild(wrapAbas); app.appendChild(form); app.appendChild(U.paginaLore(form)); document.body.appendChild(toast);

    function nomeAba(c, padrao) { return (c.name || "").trim() || padrao; }
    var arrasto = null;
    function renderAbas() {
        abas.textContent = ""; acoesAbas.textContent = "";
        if (!S.doc) return;
        var ro = S.somenteLeitura;
        S.doc.pcs.forEach(function (linha, p) {
            var g = el("div", { class: "nsf-aba-grupo", role: "presentation" });
            function aba(c, k, rot, classe) {
                var sel = S.pc === p && S.npc === k;
                var bt = el("button", { type: "button", role: "tab", class: "nsf-aba " + classe, "aria-selected": sel ? "true" : "false", "data-p": p, "data-k": k, tabindex: sel ? "0" : "-1",
                    text: nomeAba(c, rot), draggable: ro ? false : "true", onclick: function () { selecionar(p, k); },
                    onkeydown: function (ev) { if (ev.key === "ArrowRight" || ev.key === "ArrowLeft") { var t = Array.prototype.slice.call(abas.querySelectorAll("[role=tab]")), x = t.indexOf(ev.currentTarget) + (ev.key === "ArrowRight" ? 1 : -1); if (t[x]) { t[x].focus(); t[x].click(); } } } });
                ligarArrasto(bt, p, k, "aba");
                g.appendChild(bt);
            }
            aba(linha.pc, -1, "PERSONAGEM " + (p + 1), "nsf-aba-pc");
            linha.npcs.forEach(function (c, k) { aba(c, k, "NPC " + (k + 1), "nsf-aba-npc"); });
            var add = el("button", { type: "button", class: "nsf-aba nsf-aba-add", text: "+ NPC", title: "Adicionar NPC", disabled: ro, onclick: function () { S.pc = p; novoNpc(); } });
            ligarArrasto(add, p, -2, "novoNpc");
            g.appendChild(add);
            abas.appendChild(g);
        });
        var addPc = U.botao("+ PERSONAGEM", novoPc, "nsf-btn-mini"); addPc.disabled = ro; ligarArrasto(addPc, -1, -2, "novoPc");
        var dup = U.botao("DUPLICAR SELECIONADO", duplicar, "nsf-btn-mini"); dup.disabled = ro;
        var trav = U.botao("TRAVAR COMBATE", travarCombate, "nsf-btn-mini nsf-btn-amarelo"); trav.disabled = ro;
        trav.title = "Duplica o personagem e seus NPCs congelando o estado atual";
        var exc = U.botao("EXCLUIR SELECIONADO", excluir, "nsf-btn-mini nsf-btn-perigo"); exc.disabled = ro;
        [addPc, dup, trav, exc].forEach(function (x) { acoesAbas.appendChild(x); });
    }
    function ligarArrasto(bt, p, k, tipo) {
        if (tipo === "aba") {
            bt.addEventListener("dragstart", function (ev) {
                if (S.somenteLeitura) { ev.preventDefault(); return; }
                arrasto = { p: p, k: k };
                ev.dataTransfer.effectAllowed = "move"; try { ev.dataTransfer.setData("text/plain", p + ":" + k); } catch (e) {  }
                setTimeout(function () { bt.classList.add("nsf-arrastando"); }, 0);
            });
            bt.addEventListener("dragend", function () { bt.classList.remove("nsf-arrastando"); limparAlvos(); arrasto = null; });
        }
        bt.addEventListener("dragenter", function (ev) { if (arrasto) { ev.preventDefault(); bt.classList.add("nsf-alvo"); } });
        bt.addEventListener("dragleave", function () { bt.classList.remove("nsf-alvo"); });
        bt.addEventListener("dragover", function (ev) { if (arrasto) ev.preventDefault(); });
        bt.addEventListener("drop", function (ev) {
            ev.preventDefault(); ev.stopPropagation();
            var o = arrasto; limparAlvos(); arrasto = null;
            if (!o || S.somenteLeitura) return;
            soltar(o, p, k, tipo);
        });
    }
    function limparAlvos() { app.querySelectorAll(".nsf-alvo,.nsf-arrastando").forEach(function (e) { e.classList.remove("nsf-alvo", "nsf-arrastando"); }); }
    function retirar(o) {
        var linhas = S.doc.pcs, mover, removeu = false;
        if (o.k === -1) {
            mover = linhas[o.p].pc;
            if (!linhas[o.p].npcs.length) { linhas.splice(o.p, 1); removeu = true; }
            else { var prim = linhas[o.p].npcs.shift(); prim.isNPC = false; linhas[o.p].pc = prim; }
        } else mover = linhas[o.p].npcs.splice(o.k, 1)[0];
        return { c: mover, removeu: removeu };
    }
    function soltar(o, p, k, tipo) {
        var linhas = S.doc.pcs;
        if (tipo === "aba" && o.p === p && o.k === k) return;
        if (o.k === -1 && (tipo === "novoPc" || (tipo === "aba" && k === -1))) {
            var linha = linhas.splice(o.p, 1)[0], dest = tipo === "novoPc" ? linhas.length : (o.p < p ? p - 1 : p);
            linhas.splice(dest, 0, linha); S.pc = dest; S.npc = -1; aposEstrutura(); return;
        }
        var r = retirar(o), alvoP = p;
        if (r.removeu && o.p < alvoP) alvoP--;
        if (tipo === "novoPc" || (tipo === "aba" && k === -1)) {
            r.c.isNPC = false;
            var pos = tipo === "novoPc" ? linhas.length : alvoP;
            linhas.splice(pos, 0, { pc: r.c, npcs: [] }); S.pc = pos; S.npc = -1;
        } else {
            var destK = tipo === "novoNpc" ? linhas[alvoP].npcs.length : k;
            if (tipo === "aba" && o.p === p && o.k !== -1 && o.k < k && !r.removeu) destK--;
            r.c.isNPC = true; linhas[alvoP].npcs.splice(destK, 0, r.c); S.pc = alvoP; S.npc = destK;
        }
        if (!linhas.length) { linhas.push({ pc: U.novoPersonagem(false), npcs: [] }); S.pc = 0; S.npc = -1; }
        aposEstrutura();
    }
    U.atualizarAbas = function () {
        if (!S.doc) return;
        abas.querySelectorAll("[role=tab]").forEach(function (t) {
            var p = +t.getAttribute("data-p"), k = +t.getAttribute("data-k"), l = S.doc.pcs[p]; if (!l) return;
            var c = k < 0 ? l.pc : l.npcs[k]; if (c) t.textContent = nomeAba(c, k < 0 ? "PERSONAGEM " + (p + 1) : "NPC " + (k + 1));
        });
    };
    (S.aoRedesenhar = S.aoRedesenhar || []).push(function () { U.atualizarAbas(); });

    function selecionar(p, k) {
        S.pc = p; S.npc = k;
        renderAbas(); U.renderListas(); U.atualizar(null, true);
    }
    function aposEstrutura() { renderAbas(); U.renderListas(); U.atualizar(null, true); U.marcarSujo(); }
    function novoPc() { S.doc.pcs.push({ pc: U.novoPersonagem(false), npcs: [] }); S.pc = S.doc.pcs.length - 1; S.npc = -1; aposEstrutura(); }
    function novoNpc() { var l = S.doc.pcs[S.pc]; l.npcs.push(U.novoPersonagem(true)); S.npc = l.npcs.length - 1; aposEstrutura(); }
    function duplicar() {
        var l = S.doc.pcs[S.pc], c = U.char(), cp = copiaProfunda(c);
        cp.name = (cp.name || "") + " (cópia)"; delete cp.info.id;
        if (S.npc < 0) { cp.isNPC = true; l.npcs.push(cp); S.npc = l.npcs.length - 1; } else { l.npcs.splice(S.npc + 1, 0, cp); S.npc = S.npc + 1; }
        U.completar(cp); aposEstrutura();
    }
    function travarCombate() {
        var l = copiaProfunda(S.doc.pcs[S.pc]);
        [l.pc].concat(l.npcs).forEach(function (c) { c.name = (c.name || "") + " [COMBATE]"; });
        S.doc.pcs.splice(S.pc + 1, 0, l); S.pc = S.pc + 1; S.npc = -1; U.completarDocumento(S.doc); aposEstrutura();
        U.toast("Cópia para o combate criada.");
    }
    async function excluir() {
        var l = S.doc.pcs[S.pc], c = U.char();
        if (S.npc < 0 && S.doc.pcs.length === 1) { U.avisar("Não dá para excluir o único personagem. Use \"Apagar ficha\" para remover tudo."); return; }
        if (!(await U.confirmar("Excluir \"" + nomeAba(c, "este personagem") + "\"" + (S.npc < 0 && l.npcs.length ? " e os " + l.npcs.length + " NPC(s) ligados a ele" : "") + "?", "Excluir"))) return;
        if (S.npc < 0) { S.doc.pcs.splice(S.pc, 1); S.pc = Math.max(0, S.pc - 1); } else { l.npcs.splice(S.npc, 1); S.npc = -1; }
        aposEstrutura();
    }

    var seqId = 0, pendente = null;
    function mostrarSenha(rotulo, criar) {
        inSenha.hidden = false; rotSenha.textContent = rotulo; entSenha.value = ""; btnCriar.hidden = !criar;
    }
    function esconderSenha() { inSenha.hidden = true; entSenha.value = ""; btnCriar.hidden = true; pendente = null; }
    function fecharFicha() {
        clearTimeout(S.temporizador);
        S.doc = null; S.docId = null; S.sujo = false; S.somenteLeitura = true; S.sincronizado = null; S.admSenha = false;
        topoDoc.hidden = true; wrapAbas.hidden = true; U.fecharLore(true); form.hidden = true; fecharMenus();
        document.body.classList.remove("nsf-colunas");
        U.mostrarEstadoSalvar();
    }
    async function aoMudarId() {
        var v = filtrarId(entId.value);
        if (v !== entId.value) entId.value = v;
        var meu = ++seqId;
        if (S.doc && v !== S.docId) {
            if (S.sujo && !S.somenteLeitura) {
                if (S.doc.saveMode !== "manual") await U.salvar(true);
                if (S.sujo && !(await U.confirmar("Há alterações ainda não salvas. Fechar esta ficha mesmo assim?", "Fechar ficha"))) { entId.value = S.docId; return; }
            }
            if (meu !== seqId) return;
            fecharFicha();
        }
        esconderSenha();
        if (!idValido(v)) { msg(MSG_INICIAL); return; }
        if (S.doc && v === S.docId) return;
        msg("Procurando a ficha...");
        try {
            var r = await N.ler(v);
            if (meu !== seqId) return;
            if (r.existe) {
                var doc = r.dados;
                if (S.adm || !doc.password) { abrirDoc(v, doc, true); return; }
                pendente = { id: v, doc: doc, criar: false };
                mostrarSenha("SENHA", false);
                msg("Esta ficha tem senha. Digite-a para abrir.");
                entSenha.focus();
            } else {
                if (especial(v) && !S.adm) { msg("Só a ADM cria os IDs NPCS e NPCI.", "nsf-erro"); return; }
                pendente = { id: v, doc: null, criar: true };
                if (S.adm) { await tentarCriar(); return; }
                mostrarSenha("CRIE UMA SENHA", true);
                msg("Não existe ficha com o ID " + v + ". Crie uma senha para criá-la.");
                entSenha.focus();
            }
        } catch (e) {
            console.error(e); msg("Não foi possível acessar a nuvem: " + (e.message || e), "nsf-erro");
        }
    }
    entId.addEventListener("input", function () { aoMudarId(); });
    entSenha.addEventListener("input", function () {
        if (!pendente || pendente.criar) return;
        if (entSenha.value === pendente.doc.password || ehSenhaAdm(entSenha.value)) { var p = pendente; abrirDoc(p.id, p.doc, true, ehSenhaAdm(entSenha.value)); }
    });
    entSenha.addEventListener("keydown", function (ev) {
        if (ev.key !== "Enter" || !pendente) return;
        ev.preventDefault();
        if (pendente.criar) tentarCriar();
        else if (entSenha.value === pendente.doc.password || ehSenhaAdm(entSenha.value)) abrirDoc(pendente.id, pendente.doc, true, ehSenhaAdm(entSenha.value));
        else msg("Senha incorreta.", "nsf-erro");
    });
    async function tentarCriar() {
        if (!pendente || !pendente.criar) return;
        var id = pendente.id, senha = entSenha.value;
        if (!S.adm && !senha) { msg("Digite uma senha para criar a ficha.", "nsf-erro"); entSenha.focus(); return; }
        if (!(await U.confirmar("Não existe ficha com o ID " + id + ". Criar uma nova?", "Criar ficha"))) { msg("Nada foi criado."); return; }
        try {
            var doc = U.novoDocumento(especial(id) ? N.SENHA_NPCS : senha);
            if (especial(id)) doc.saveMode = "manual";
            await N.criar(id, doc);
            abrirDoc(id, doc, true);
        } catch (e) { console.error(e); msg("Não foi possível criar a ficha: " + (e.message || e), "nsf-erro"); }
    }
    function avisoAberta() {
        return "Ficha " + S.docId + " aberta. As alterações são salvas " + (S.doc && S.doc.saveMode === "manual" ? "quando você usar \"Salvar agora\"." : "automaticamente.");
    }
    function abrirDoc(id, doc, edita, viaAdm) {
        U.completarDocumento(doc);
        esconderSenha();
        S.docId = id; S.doc = doc; S.sincronizado = copiaProfunda(doc); S.somenteLeitura = !edita; S.sujo = false; S.admSenha = !!viaAdm;
        S.pc = 0; S.npc = -1;
        selSalvar.value = doc.saveMode === "manual" ? "manual" : "auto";
        selSalvar.disabled = S.somenteLeitura;
        aplicarLayout(especial(id) ? "vertical" : detectarModo());
        topoDoc.hidden = false; wrapAbas.hidden = false; U.fecharLore(true); form.hidden = false;
        Object.keys(btns).forEach(function (k) { if (["layout", "exportT", "exportA", "puxar"].indexOf(k) < 0) btns[k].disabled = S.somenteLeitura; });
        btns.mudarId.disabled = S.somenteLeitura || especial(id);
        msg(avisoAberta(), "nsf-ok");
        renderAbas(); U.renderListas(); U.atualizar(null, true); U.mostrarEstadoSalvar();
    }

    function vazia(doc) {
        return doc.pcs.every(function (l) { return !(l.pc.name || "").trim() && l.npcs.every(function (c) { return !(c.name || "").trim(); }); });
    }
    // O banco devolve as chaves em ordem alfabética: mesmo conteúdo em outra ordem não conta como mudança.
    function conteudo(o) {
        return JSON.stringify(o, function (k, v) {
            return v && typeof v === "object" && !Array.isArray(v) ? Object.keys(v).sort().reduce(function (r, x) { r[x] = v[x]; return r; }, {}) : v;
        });
    }
    U.salvar = async function (auto) {
        if (!S.doc || S.somenteLeitura || S.salvando) return;
        if (vazia(S.doc) && !especial(S.docId)) { if (!auto) U.toast("Dê um nome ao personagem antes de salvar.", true); return; }
        S.salvando = true; U.mostrarEstadoSalvar();
        var foto = JSON.stringify(S.doc);
        try {
            var novo = await N.salvar(S.docId, S.doc, S.sincronizado);
            S.sincronizado = copiaProfunda(novo); U.completarDocumento(novo);
            if (JSON.stringify(S.doc) === foto && conteudo(novo) !== conteudo(S.doc)) {
                S.doc = novo;
                S.pc = Math.min(S.pc, S.doc.pcs.length - 1); renderAbas(); U.renderListas(); U.atualizar(null, true);
            }
            S.sujo = JSON.stringify(S.doc) !== foto;
            if (!auto) U.toast("Ficha salva!");
            if (S.sujo && S.doc.saveMode !== "manual") U.marcarSujo();
        } catch (e) {
            console.error(e); U.toast("Erro ao salvar: " + (e.message || e), true); S.sujo = true;
        }
        S.salvando = false; U.mostrarEstadoSalvar();
    };
    function salvar(auto) { return U.salvar(auto); }
    window.addEventListener("beforeunload", function (ev) { if (S.sujo && !S.somenteLeitura) { ev.preventDefault(); ev.returnValue = ""; } });

    async function recarregar() {
        if (!S.docId) return;
        if (S.sujo && !(await U.confirmar("Descartar as alterações não salvas e recarregar da nuvem?", "Recarregar"))) return;
        try {
            var r = await N.ler(S.docId);
            if (!r.existe) { U.avisar("Esta ficha não existe mais na nuvem."); return; }
            S.doc = r.dados; U.completarDocumento(S.doc); S.sincronizado = copiaProfunda(S.doc); S.sujo = false;
            S.pc = Math.min(S.pc, S.doc.pcs.length - 1); S.npc = -1; renderAbas(); U.renderListas(); U.atualizar(null, true); U.mostrarEstadoSalvar(); U.toast("Ficha recarregada.");
        } catch (e) { U.toast("Erro: " + (e.message || e), true); }
    }

    async function salvarBackup() {
        if (!S.doc || S.somenteLeitura) return;
        try {
            var atual = await N.lerBackup(S.docId), pw;
            if (atual) {
                var s = S.adm ? atual.backupPassword : await U.perguntar("Já existe um backup. Informe a senha do backup (ou de ADM) para substituí-lo:", "password");
                if (s === null) return;
                if (!(s === atual.backupPassword || ehSenhaAdm(s))) { U.avisar("Senha do backup incorreta."); return; }
                pw = atual.backupPassword;
            } else {
                pw = await U.perguntar("Crie uma senha para este backup (pode ser diferente da senha da ficha):", "password");
                if (!pw) return;
            }
            await salvarSeNecessario();
            await N.salvarBackup(S.docId, S.doc, pw);
            U.toast("Backup salvo na nuvem.");
        } catch (e) { U.toast("Erro no backup: " + (e.message || e), true); }
    }
    async function salvarSeNecessario() { if (S.sujo) await U.salvar(true); }
    async function restaurarBackup() {
        if (!S.doc || S.somenteLeitura) return;
        try {
            var bk = await N.lerBackup(S.docId);
            if (!bk) { U.avisar("Esta ficha não tem backup na nuvem."); return; }
            var s = S.adm ? bk.backupPassword : await U.perguntar("Senha do backup:", "password");
            if (s === null) return;
            if (!(s === bk.backupPassword || ehSenhaAdm(s))) { U.avisar("Senha do backup incorreta."); return; }
            if (!(await U.confirmar("Restaurar o backup vai SUBSTITUIR toda a ficha atual. Continuar?", "Restaurar"))) return;
            var novo = copiaProfunda(bk); delete novo.backupPassword;
            novo.password = S.doc.password; novo.saveMode = S.doc.saveMode;
            S.doc = novo; U.completarDocumento(S.doc); S.pc = 0; S.npc = -1;
            renderAbas(); U.renderListas(); U.atualizar(null, true); U.marcarSujo(); await U.salvar(false);
        } catch (e) { U.toast("Erro: " + (e.message || e), true); }
    }

    function baixar(nome, obj) {
        var blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" });
        var a = el("a", { href: URL.createObjectURL(blob), download: nome }); document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    }
    function exportar(modo) {
        if (!S.doc) return;
        if (modo === "atual") {
            var c = copiaProfunda(U.char()); delete c.info.id; delete c.info.jogadorTelefone; delete c.info.telefone;
            baixar("personagem_" + (c.name || "sem-nome").replace(/[^\w\- ]+/g, "").trim().replace(/ +/g, "_") + ".json", { isSingleCharacter: true, data: c });
        } else {
            var d = copiaProfunda(S.doc); delete d.password; delete d.backupPassword; delete d.saveMode; delete d.layoutMode;
            d.pcs.forEach(function (l) { [l.pc].concat(l.npcs).forEach(function (c) { delete c.info.id; delete c.info.jogadorTelefone; delete c.info.telefone; }); });
            baixar("ficha_" + S.docId + ".json", d);
        }
    }
    function importar() { if (!S.doc || S.somenteLeitura) return; inputArquivo.value = ""; inputArquivo.click(); }
    inputArquivo.addEventListener("change", function () {
        var f = inputArquivo.files && inputArquivo.files[0]; if (!f) return;
        var leitor = new FileReader();
        leitor.onload = async function () {
            var j;
            try { j = JSON.parse(String(leitor.result)); } catch (e) { U.avisar("O arquivo não é um JSON válido."); return; }
            var unico = j && j.isSingleCharacter && j.data;
            if (!unico && !(j && Array.isArray(j.pcs))) { U.avisar("Este arquivo não parece ser de uma ficha."); return; }
            var sel = el("select", { "aria-label": "Como importar" });
            var opcoes = unico ? [["novo", "Adicionar como novo personagem"], ["atual", "Substituir o personagem atual"]] : [["tudo", "Substituir tudo"], ["novo", "Adicionar os personagens do arquivo"]];
            opcoes.forEach(function (o) { sel.appendChild(el("option", { value: o[0], text: o[1] })); });
            var r = await U.dialogo("IMPORTAR", [unico ? "O arquivo contém um personagem." : "O arquivo contém uma ficha completa (" + j.pcs.length + " linha(s)).", sel],
                [{ t: "Importar", classe: "nsf-btn-pri", f: function () { return sel.value; } }, { t: "Cancelar", v: null }]);
            if (!r) return;
            if ((r === "tudo" || r === "atual") && !(await U.confirmar("Isto SUBSTITUI dados existentes. Continuar?", "Substituir"))) return;
            if (unico) {
                var c = copiaProfunda(j.data);
                if (r === "atual") { c.isNPC = U.char().isNPC; var l = S.doc.pcs[S.pc]; if (S.npc < 0) l.pc = c; else l.npcs[S.npc] = c; }
                else { c.isNPC = false; S.doc.pcs.push({ pc: c, npcs: [] }); S.pc = S.doc.pcs.length - 1; S.npc = -1; }
            } else {
                var novas = copiaProfunda(j.pcs);
                if (r === "tudo") { S.doc.pcs = novas; S.pc = 0; S.npc = -1; }
                else { var ini = S.doc.pcs.length; novas.forEach(function (l) { S.doc.pcs.push(l); }); S.pc = ini; S.npc = -1; }
            }
            U.completarDocumento(S.doc);
            aposEstrutura(); U.toast("Importação concluída.");
        };
        leitor.readAsText(f);
    });

    async function mudarId() {
        if (!S.doc || S.somenteLeitura || especial(S.docId)) return;
        var novo = filtrarId(await U.perguntar("Novo ID (4 números):", "text"));
        if (!novo) return;
        if (!/^\d{4}$/.test(novo)) { U.avisar("O ID precisa ter exatamente 4 números."); return; }
        if (novo === S.docId) return;
        try {
            if (await N.existe(novo)) {
                if (!(await U.pedirAutorizacaoAdm("Já existe uma ficha com o ID " + novo + ". Só a ADM pode sobrescrevê-la. Senha de ADM:"))) { U.avisar("Autorização negada."); return; }
            }
            await salvarSeNecessario();
            await N.mudarId(S.docId, novo);
            S.docId = novo; entId.value = novo;
            U.atualizar(null, true); U.mostrarEstadoSalvar(); U.toast("ID alterado para " + novo + ".");
        } catch (e) { U.toast("Erro: " + (e.message || e), true); }
    }
    async function mudarSenha() {
        if (!S.doc || S.somenteLeitura) return;
        var s = await U.perguntar("Nova senha da ficha:", "password");
        if (!s) return;
        S.doc.password = s; U.marcarSujo(); await U.salvar(false);
    }
    async function apagar() {
        if (!S.doc || S.somenteLeitura) return;
        if (!(await U.pedirAutorizacaoAdm("Apagar a ficha inteira exige a senha de ADM:"))) { U.avisar("Autorização negada."); return; }
        var t = await U.perguntar("Para apagar a ficha " + S.docId + " DEFINITIVAMENTE, digite o ID:", "text");
        if (filtrarId(t) !== S.docId) { U.avisar("ID não confere. Nada foi apagado."); return; }
        try {
            await N.apagar(S.docId);
            S.doc = null; S.docId = null; S.sujo = false; S.somenteLeitura = true;
            fecharFicha(); entId.value = ""; msg("Ficha apagada.");
        } catch (e) { U.toast("Erro: " + (e.message || e), true); }
    }

    function detectarModo() {
        try {
            var ua = navigator.userAgent || "", dados = navigator.userAgentData;
            if (dados && dados.mobile === true) return "vertical";
            if (/Android|iPhone|iPad|iPod|Mobile|Silk|Kindle|BlackBerry|Opera Mini|IEMobile|webOS/i.test(ua)) return "vertical";
            if (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) return "vertical";
            if (typeof window.matchMedia !== "function") return "vertical";
            if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) return "desktop";
        } catch (e) { return "vertical"; }
        return "vertical";
    }
    function aplicarLayout(modo) {
        var lista = modo !== "desktop";
        S.layout = lista ? "vertical" : "desktop";
        app.classList.toggle("nsf-lista-modo", lista);
        app.classList.toggle("nsf-colunas", !lista);
        document.body.classList.toggle("nsf-colunas", !lista && !!S.doc);
        btns.layout.textContent = lista ? "Modo colunas" : "Modo lista";
    }
    function alternarLayout() {
        if (!S.doc) return;
        aplicarLayout(S.layout === "desktop" ? "vertical" : "desktop");
    }
})();
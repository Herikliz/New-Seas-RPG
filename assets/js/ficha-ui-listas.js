(function () {
    "use strict";
    var NS = window.NSF, U = NS.ui, M = NS.motor, D = NS.dados, T = NS.texto;
    var F = U.campo, G = U.grade, el = U.el, S = U.S, n = M.n, fmt = U.fmt;
    function reg(f) { U.construtores.push(f); }
    function aoRedesenhar(f) { (S.aoRedesenhar = S.aoRedesenhar || []).push(f); }
    function sa() { return M.IDS_ESPECIAIS_SUPER(S.docId); }
    var NB = T.NOMES_BUFF;

    S.listas = [];
    U.renderListas = function () { S.listas.forEach(function (f) { try { f(); } catch (e) { console.error(e); } }); };
    function lista(fn) { S.listas.push(fn); fn(); return fn; }

    var seqL = 0;
    function opcoesPlanas(opcoes) {
        var l = [];
        (opcoes || []).forEach(function (o) { if (o && o.itens) l = l.concat(o.itens); else l.push(o); });
        return l;
    }
    function mini(rotulo, tipo, valor, aoMudar, opcoes, extra) {
        var id = "nsf-l-" + (++seqL), e;
        if (tipo === "sel") {
            e = el("select", { id: id });
            (opcoes || []).forEach(function (o) {
                var pai = e;
                if (o && o.itens) { pai = el("optgroup", { label: o.grupo }); e.appendChild(pai); }
                (o && o.itens ? o.itens : [o]).forEach(function (p) {
                    var v = Array.isArray(p) ? p[0] : p, r = Array.isArray(p) ? p[1] : p;
                    pai.appendChild(el("option", { value: v, text: r }));
                });
            });
            if (valor && !opcoesPlanas(opcoes).some(function (o) { return (Array.isArray(o) ? o[0] : o) === valor; }))
                e.appendChild(el("option", { value: valor, text: valor + " (fora da lista)" }));
            e.value = valor == null ? "" : valor;
        } else if (tipo === "area") {
            e = el("textarea", { id: id, rows: (extra && extra.linhas) || 3, placeholder: extra && extra.ph }); e.value = valor || "";
        } else if (tipo === "chk") {
            e = el("input", { id: id, type: "checkbox" }); e.checked = !!valor;
        } else {
            e = el("input", { id: id, type: "text", autocomplete: "off", placeholder: extra && extra.ph });
            if (tipo === "num") {
                e.setAttribute("inputmode", "numeric"); U.mascaraNumero(e, true);
                var vn = parseInt(String(valor == null ? "" : valor).replace(/[^\d-]/g, ""), 10);
                valor = isNaN(vn) ? "" : (vn < 0 ? "-" : "") + fmt(Math.abs(vn));
            }
            e.value = valor == null ? "" : String(valor);
            if (extra && extra.max) e.maxLength = extra.max;
        }
        e.disabled = S.somenteLeitura;
        e.addEventListener(tipo === "sel" || tipo === "chk" ? "change" : "input", function () {
            if (S.somenteLeitura) return;
            var v = tipo === "chk" ? e.checked : e.value;
            if (tipo === "num") { v = String(v).replace(/[^\d-]/g, ""); }
            aoMudar(v, e);
        });
        var cx = el("div", { class: "nsf-campo" + (tipo === "chk" ? " nsf-campo-chk" : "") });
        var lb = el("label", { for: id, text: rotulo, title: rotulo });
        if (tipo === "chk") { cx.appendChild(e); cx.appendChild(lb); } else { cx.appendChild(lb); cx.appendChild(e); }
        cx.entrada = e;
        return cx;
    }
    U.mini = mini;
    function botaoMini(txt, ao, rotuloAria, perigo) {
        var b = U.botao(txt, ao, "nsf-btn-mini" + (perigo ? " nsf-btn-perigo" : ""));
        if (rotuloAria) b.setAttribute("aria-label", rotuloAria);
        b.disabled = S.somenteLeitura;
        return b;
    }
    var STATS_BUFF = Object.keys(NB).map(function (k) { return [k, NB[k]]; });

    U.editorBuffs = function (opt) {
        var caixa = el("div", { class: "nsf-lista-buffs" });
        function arr() { return opt.obter(opt.local ? null : U.char()); }
        function mudou() { if (opt.aoMudar) opt.aoMudar(); else U.atualizar("buff"); }
        function render() {
            caixa.textContent = "";
            if (!opt.local && !U.char()) return;
            var a = arr() || [];
            if (!a.length) caixa.appendChild(el("p", { class: "nsf-vazio", text: "Nenhum bônus." }));
            a.forEach(function (b, k) {
                var linha = G([
                    mini("ATRIBUTO", "sel", b.stat, function (v) { b.stat = v; mudou(); }, STATS_BUFF),
                    mini("TIPO", "sel", b.type || "pct", function (v) { b.type = v; mudou(); }, [["pct", "Porcentagem (%)"], ["flat", "Valor fixo"]]),
                    mini("VALOR", "num", b.val, function (v) { b.val = parseInt(v, 10) || 0; mudou(); }),
                    opt.cond ? mini("CONDIÇÃO (OPCIONAL)", "txt", b.cond || "", function (v) { b.cond = v; mudou(); }, null, { max: 60 }) : null,
                    botaoMini("Remover", function () { arr().splice(k, 1); render(); mudou(); }, "Remover bônus " + (k + 1), true),
                ]);
                caixa.appendChild(linha);
            });
            caixa.appendChild(botaoMini("+ Adicionar bônus", function () { arr().push({ stat: "d", type: "pct", val: 0, cond: "" }); render(); mudou(); }));
        }
        render();
        caixa.render = render;
        if (!opt.local) S.listas.push(render);
        return caixa;
    };

    U.abrirAlcunha = async function () {
        var c = U.char(); if (!c || S.somenteLeitura) return;
        var atual = c.info.alcunhasList[0];
        var rascunho = atual ? JSON.parse(JSON.stringify(atual)) : { nome: "", buffs: [] };
        var nome = mini("NOME DA ALCUNHA", "txt", rascunho.nome, function (v) { rascunho.nome = v; }, null, { max: 60 });
        var ed = U.editorBuffs({ obter: function () { return rascunho.buffs; }, local: true, cond: true, aoMudar: function () {} });
        var r = await U.dialogo("ALCUNHA", [
            "Cada personagem tem uma alcunha. Os bônus entram nos cálculos. Se um bônus tiver condição, ele só vale quando a condição estiver marcada na ficha.",
            nome, ed,
        ], [
            { t: "Salvar", classe: "nsf-btn-pri", f: function () {
                if (!rascunho.nome.trim()) { U.toast("Dê um nome à alcunha.", true); return false; }
                return "salvar";
            } },
            { t: "Remover alcunha", classe: "nsf-btn-perigo", v: "remover" },
            { t: "Cancelar", v: null },
        ]);
        if (r === "salvar") {
            rascunho.nome = rascunho.nome.trim();
            rascunho.buffs = rascunho.buffs.filter(function (b) { return b.stat && n(b.val) !== 0; });
            c.info.alcunhasList = [rascunho]; c.info.alcunhaAtiva = rascunho.nome;
        } else if (r === "remover") { c.info.alcunhasList = []; c.info.alcunhaAtiva = ""; c.info.alcunhaCondicoes = {}; }
        else return;
        U.atualizar("alcunha");
        U.renderListas();
    };
    U.caixaCondicoesAlcunha = function () {
        var box = el("div", { class: "nsf-caixa", id: "nsf-cond-alcunha" }), sig = "";
        box.hidden = true;
        aoRedesenhar(function (c) {
            var a = c.info.alcunhasList[0];
            var conds = a ? a.buffs.map(function (b) { return b.cond; }).filter(function (x, k, l) { return x && l.indexOf(x) === k; }) : [];
            var chave = JSON.stringify([conds, c.info.alcunhaCondicoes, S.somenteLeitura]);
            if (chave === sig) return; sig = chave;
            box.textContent = ""; box.hidden = !conds.length;
            if (!conds.length) return;
            box.appendChild(el("h4", { class: "nsf-sub-titulo", text: "CONDIÇÕES DA ALCUNHA" }));
            conds.forEach(function (cd) {
                box.appendChild(mini("ATIVA AGORA: " + cd, "chk", !!(c.info.alcunhaCondicoes || {})[cd], function (v) {
                    c.info.alcunhaCondicoes = c.info.alcunhaCondicoes || {}; c.info.alcunhaCondicoes[cd] = v; U.atualizar("alcunha");
                }));
            });
        });
        return box;
    };

    function copiar(texto) {
        function falha() { U.toast("Não foi possível copiar. Selecione o texto e copie manualmente.", true); }
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texto).then(function () { U.toast("Texto copiado."); }, falha);
        else falha();
    }
    function comPuxar(campo, rotulo, ao) {
        var b = U.botao("PUXAR", ao, "nsf-btn-mini nsf-btn-ciano");
        b.title = rotulo; b.setAttribute("aria-label", rotulo);
        aoRedesenhar(function () { b.disabled = S.somenteLeitura; });
        return el("div", { class: "nsf-campo-puxar" }, [campo, b]);
    }
    async function escolherPassivoAtivo(nomeAtributo, passivo, ativo, proporcao) {
        if (ativo === passivo || !(ativo > 0)) return passivo;
        var valorAtivo = proporcao == null ? ativo : Math.floor(ativo * proporcao);
        var r = await U.perguntar("Este atributo possui um buff ativo. Deseja puxar " + nomeAtributo + " baseada no valor passivo (" + fmt(passivo) + ") ou ativo (" + fmt(valorAtivo) + ")? Digite 1 para Passivo ou 2 para Ativo:", "text");
        if (r === "2") return valorAtivo;
        if (r === "1") return passivo;
        return null;
    }

    reg(function () {
        var saTot = U.saidaValor("ESTAMINA TOTAL");
        var saFim = U.saidaValor("CUSTO DE ESTAMINA");
        var formula = el("pre", { class: "nsf-formula", id: "nsf-formula-estamina", "aria-live": "polite" });
        function chk(k, r, cod, trava) {
            return F({ p: "info." + k, r: r, t: "chk", desab: function (c) {
                if (c.info[trava]) return true;
                return cod === "OB" ? !(n(c.substats.hObs) > 0) : !c.info["unlock" + cod];
            } });
        }
        function grupoHaki(titulo, filhos) { return el("div", { class: "nsf-haki-grupo" }, [el("h5", { class: "nsf-haki-titulo", text: titulo })].concat(filhos)); }
        var metros = F({ p: "info.estaminaHakiObsMetros", t: "num", ph: "0", classe: "nsf-haki-metros",
            r: function (c, R) { return "METROS EXPANDIDOS (MÁXIMO: " + fmt(Math.floor(R.HO / 10)) + ")"; },
            vis: function (c) { return !!c.info.estHObsBasico; } });
        var hakiBox = el("div", { class: "nsf-caixa" }, [
            el("h4", { class: "nsf-sub-titulo", text: "HAKI EM USO" }),
            G([
                grupoHaki("HAKI DO ARMAMENTO", [
                    chk("estHArmInvisivel", "Invisível (+5%)", "HA1", "lockHArm"), chk("estHArmVisivel", "Visível (+10%)", "HA2", "lockHArm"),
                    chk("estHArmImbuicao", "Imbuição (+15%)", "HA3", "lockHArm"), chk("estHArmFullbody", "Full Body (+75%)", "HA4", "lockHArm"),
                    chk("estHArmEmissao", "Emissão (+25%)", "HA5", "lockHArm"), chk("estHArmAvancado", "Avançado (+50%)", "HA6", "lockHArm"),
                ]),
                grupoHaki("HAKI DA OBSERVAÇÃO", [
                    chk("estHObsBasico", "Básico (metros)", "OB", "lockHObs"), metros,
                    chk("estHObsIntencao", "Intenção (+500)", "HO2", "lockHObs"), chk("estHObsPremonicao", "Premonição (+750)", "HO3", "lockHObs"),
                    chk("estHObsAvancado", "Avançado (+50%)", "HO4", "lockHObs"),
                ]),
                grupoHaki("HAKI DO REI", [
                    chk("estHReiDominacao", "Dominação (2% da Estamina)", "HR2", "lockHRei"), chk("estHReiIncapacitacao", "Incapacitação (5% da Estamina)", "HR3", "lockHRei"),
                    chk("estHReiPressao", "Pressão (+50%)", "HR4", "lockHRei"), chk("estHReiAssassinato", "Assassinato (+25%)", "HR5", "lockHRei"),
                    chk("estHReiInfusao", "Infusão (+90%)", "HR6", "lockHRei"),
                ]),
            ], "nsf-grade-haki"),
        ]);
        var gastar = U.botao("Gastar Estamina", async function () {
            var c = U.char(); if (S.somenteLeitura) return;
            var e = M.calcularEstamina(c, S.R);
            if (!(e.final > 0)) { U.avisar("Não há gasto de Estamina para aplicar."); return; }
            var nova = Math.max(0, n(c.info.estaminaAtual) - e.final);
            c.info.estaminaAtual = nova;
            ["estaminaVelocidade", "estaminaDano", "estaminaBuffPct", "estaminaHakiObsMetros"].forEach(function (k) { c.info[k] = 0; });
            Object.keys(c.info).forEach(function (k) { if (/^estH/.test(k)) c.info[k] = false; });
            U.atualizar("estamina");
            U.toast("Gasto de " + fmt(e.final) + " de Estamina aplicado. Estamina atual: " + fmt(nova) + ".");
        }, "nsf-btn-pri");
        var copiarBtn = U.botao("Copiar", function () { copiar(M.calcularEstamina(U.char(), S.R).copiar); }, "nsf-btn-ciano");
        function recuperar(pct, nome) {
            var c = U.char(); if (S.somenteLeitura) return;
            var tot = S.R.estTotal, atual = n(c.info.estaminaAtual);
            if (atual >= tot) { U.avisar("A Estamina já está no máximo."); return; }
            var rec = Math.floor(tot * pct), nova = Math.min(tot, atual + rec);
            c.info.estaminaAtual = nova; U.atualizar("estamina");
            U.toast("Recuperação (" + nome + "): +" + fmt(rec) + " de Estamina. Estamina atual: " + fmt(nova) + ".");
        }
        var rec1 = U.botao("Recuperar em movimento (+10%)", function () { recuperar(0.1, "Em Movimento"); });
        var rec2 = U.botao("Recuperar em repouso total (+30%)", function () { recuperar(0.3, "Repouso Total"); });
        var campoVel = F({ p: "info.estaminaVelocidade", r: "VELOCIDADE DA AÇÃO", t: "num" });
        var campoDano = F({ p: "info.estaminaDano", r: "DANO CAUSADO", t: "num" });
        aoRedesenhar(function (c, R) {
            var e = M.calcularEstamina(c, R);
            saTot.valor(fmt(R.estTotal)); saFim.valor(fmt(e.final));
            formula.textContent = e.formula;
            gastar.disabled = rec1.disabled = rec2.disabled = S.somenteLeitura;
        });
        return U.secao("estamina", "CALCULADORA DE ESTAMINA", [
            G([
                F({ p: "info.estaminaAtual", r: "ESTAMINA ATUAL", t: "num", mostrarZero: true }),
                saTot,
                F({ p: "info.exaustaoCompleta", r: "Exaustão completa (-20% em tudo)", t: "chk" }),
            ]),
            el("div", { class: "nsf-linha-btn" }, [rec1, rec2]),
            el("h3", { class: "nsf-sub-titulo", text: "CALCULADORA DE CUSTO DE ESTAMINA" }),
            G([
                comPuxar(campoVel, "Puxar a Velocidade Corporal do personagem", async function () {
                    var c = U.char(); if (S.somenteLeitura) return;
                    var passivo = S.R.passivo.v, ativo = S.R.total.v, vc = n(c.substats.vcorp);
                    var val = await escolherPassivoAtivo("a Velocidade Corporal", vc, ativo, passivo > 0 ? vc / passivo : 0);
                    if (val == null) return;
                    c.info.estaminaVelocidade = val; U.atualizar("estaminaVelocidade");
                }),
                comPuxar(campoDano, "Puxar o Dano Final da calculadora de dano", function () {
                    var c = U.char(); if (S.somenteLeitura) return;
                    c.info.estaminaDano = M.calcularDano(c, S.R).final; U.atualizar("estaminaDano");
                }),
                F({ p: "info.estaminaBuffPct", r: "BUFF APLICADO (%)", t: "num" }),
            ]),
            hakiBox,
            G([saFim]), formula,
            el("div", { class: "nsf-linha-btn" }, [copiarBtn, gastar]),
        ], false);
    });

    reg(function () {
        var saHP = U.saidaValor("HP TOTAL"), saFinal = U.saidaValor("DANO FINAL");
        var formula = el("pre", { class: "nsf-formula", id: "nsf-formula-dano", "aria-live": "polite" });
        var euBox = el("div", { class: "nsf-caixa" });
        var inimBox = el("div", { class: "nsf-caixa" });
        function opcoesHaki(c) {
            var i = c.info, l = [["nao", "Não usar"]];
            if (i.unlockHA1 && !i.unlockHA2) l.push(["invisivel", "Invisível (25%)"]);
            if (i.unlockHA2) l.push(["visivel", "Visível (50%)"]);
            if (i.unlockHA3) l.push(["imbuicao", "Imbuição (80%)"]);
            if (i.unlockHA4) l.push(["fullbody", "Full Body (100%)"]);
            if (i.unlockHA5) l.push(["emissao", "Emissão (100%)"]);
            if (i.unlockHA6) l.push(["avancado", "Avançado (100% + 25% ignora Resistência)"]);
            return l;
        }
        function opcoesRei(c) {
            var i = c.info, l = [["nao", "Não usar"]];
            if (i.unlockHR4) l.push(["pressao", "Pressão (50%)"]);
            if (i.unlockHR6) l.push(["infusao", "Infusão (125% + 35% ignora Resistência)"]);
            return l;
        }
        var sofrer = U.botao("Sofrer o dano calculado", async function () {
            var c = U.char(); if (S.somenteLeitura) return;
            var d = M.calcularDano(c, S.R).final;
            if (!(d > 0)) { U.avisar("Não há dano calculado para aplicar."); return; }
            if (!(await U.confirmar("Tirar " + fmt(d) + " de HP?", "Sofrer dano"))) return;
            c.info.hpAtual = Math.max(0, n(c.info.hpAtual) - d); U.atualizar("hp");
            U.toast("Dano de " + fmt(d) + " aplicado. HP atual: " + fmt(c.info.hpAtual) + ".");
        }, "nsf-btn-pri");
        var copiarBtn = U.botao("Copiar", function () { copiar(M.calcularDano(U.char(), S.R).copiar); }, "nsf-btn-ciano");
        var curar = U.botao("Restaurar HP", function () { var c = U.char(); if (S.somenteLeitura) return; c.info.hpAtual = S.R.hpTotal; U.atualizar("hp"); });
        async function puxarAtributo(k, nome) {
            var c = U.char(); if (S.somenteLeitura) return;
            if (c.info.calcQuemAtaca === "inimigo") { U.avisar("Quando o inimigo ataca, insira o Atributo Físico dele manualmente."); return; }
            var val = await escolherPassivoAtivo(nome, S.R.passivo[k], S.R.total[k]);
            if (val == null) return;
            c.info.calcUseAttr = val; U.atualizar("calcUseAttr");
        }
        async function puxarResistencia() {
            var c = U.char(); if (S.somenteLeitura) return;
            if (c.info.calcQuemAtaca !== "inimigo") { U.avisar("Quando você ataca, insira a Resistência do alvo manualmente."); return; }
            var val = await escolherPassivoAtivo("a Resistência", S.R.passivo.r, S.R.total.r);
            if (val == null) return;
            c.info.calcInimigoRes = val; U.atualizar("calcInimigoRes");
        }
        var campoAttr = F({ p: "info.calcUseAttr", r: "ATRIBUTO FÍSICO USADO", t: "num" });
        var campoRes = F({ p: "info.calcInimigoRes", r: "RESISTÊNCIA DO ALVO", t: "num" });
        var btnD = U.botao("PUXAR DESTREZA", function () { puxarAtributo("d", "a Destreza"); }, "nsf-btn-mini nsf-btn-ciano");
        var btnF = U.botao("PUXAR FORÇA", function () { puxarAtributo("f", "a Força"); }, "nsf-btn-mini nsf-btn-ciano");
        var btnR = U.botao("PUXAR RESISTÊNCIA", puxarResistencia, "nsf-btn-mini nsf-btn-ciano");
        aoRedesenhar(function (c, R) {
            var d = M.calcularDano(c, R);
            saHP.valor(fmt(R.hpTotal));
            saFinal.valor(fmt(d.final));
            formula.textContent = d.formula;
            var eu = (c.info.calcQuemAtaca || "eu") === "eu";
            euBox.hidden = !eu; inimBox.hidden = eu;
            sofrer.disabled = curar.disabled = btnD.disabled = btnF.disabled = btnR.disabled = S.somenteLeitura;
        });
        return U.secao("dano", "CALCULADORA DE DANO", [
            G([F({ p: "info.hpAtual", r: "HP ATUAL", t: "num", mostrarZero: true }), saHP]),
            el("div", { class: "nsf-linha-btn" }, [curar]),
            el("h3", { class: "nsf-sub-titulo", text: "CALCULADORA DE DANO" }),
            G([
                F({ p: "info.calcQuemAtaca", r: "QUEM ATACA?", t: "sel", semVazio: true, op: [["eu", "Eu ataco"], ["inimigo", "O inimigo ataca"]], ler: function (c) { return c.info.calcQuemAtaca || "eu"; } }),
                campoAttr,
                F({ p: "info.calcBuffPct", r: "BUFF ATIVO (%)", t: "num" }),
                campoRes,
                F({ p: "info.calcResIgnorada", r: "RESISTÊNCIA IGNORADA (%)", t: "num" }),
                F({ p: "info.calcBuffDanoFinalPct", r: "BUFF NO DANO FINAL (%)", t: "num" }),
                F({ p: "info.calcDanoIgnorado", r: "DANO IGNORADO (%)", t: "num" }),
            ]),
            el("div", { class: "nsf-linha-btn" }, [btnD, btnF, btnR]),
            (function () {
                euBox.appendChild(G([
                    F({ p: "info.calcUseAmi", r: "USAR AKUMA NO MI NO DANO?", t: "sel", semVazio: true, op: [["sim", "Sim"], ["nao", "Não"]], ler: function (c) { return c.info.calcUseAmi || "nao"; } }),
                    F({ p: "info.calcUseHaki", r: "HAKI DO ARMAMENTO", t: "sel", semVazio: true, op: opcoesHaki, ler: function (c) { return c.info.calcUseHaki || "nao"; } }),
                    F({ p: "info.calcUseHakiRei", r: "HAKI DO REI", t: "sel", semVazio: true, op: opcoesRei, ler: function (c) { return c.info.calcUseHakiRei || "nao"; } }),
                ]));
                inimBox.appendChild(G([
                    F({ p: "info.calcAmiManual", r: "DANO DE AKUMA NO MI DO INIMIGO", t: "num" }),
                    F({ p: "info.calcHakiManual", r: "DANO DE ARMAMENTO DO INIMIGO", t: "num" }),
                    F({ p: "info.calcHakiReiManual", r: "DANO DE HAKI DO REI DO INIMIGO", t: "num" }),
                    F({ p: "info.calcDanoAmiIgnorado", r: "DANO DE AKUMA NO MI IGNORADO (%)", t: "num" }),
                ]));
                return el("div", null, [euBox, inimBox]);
            })(),
            G([saFinal]), formula,
            el("div", { class: "nsf-linha-btn" }, [copiarBtn, sofrer]),
        ], false);
    });

    reg(function () {
        var caixa = el("ul", { class: "nsf-lista", "aria-label": "Log de atualizações" });
        function render() {
            var c = U.char(); caixa.textContent = "";
            if (!c) return;
            if (!c.logList.length) caixa.appendChild(el("li", { class: "nsf-vazio", text: "Nenhuma entrada no log." }));
            c.logList.forEach(function (l, k) {
                caixa.appendChild(el("li", { class: "nsf-item" }, [
                    mini("TÍTULO DA ENTRADA " + (k + 1), "txt", l.titulo, function (v) { l.titulo = v; U.atualizar("log"); }, null, { ph: "Exemplo: Semana 1 (Semana Normal [09/02/2026 – 15/02/2026])" }),
                    mini("CONTEÚDO", "area", l.conteudo, function (v) { l.conteudo = v; U.atualizar("log"); }, null, { linhas: 5, ph: "- Auto-narrada [฿50.000.000 | 250 pontos]\n- Interação [300 pontos | 2 treinos de técnicas]\n- Recrutar NPCs [Humanos: 25 NPCs]\n- Trabalho [Tipo 1: ฿30.000.000]\n- Treino de Técnicas [150 pontos | 6 treinos de técnicas]\n- Treino Padrão [250 pontos]" }),
                    el("div", { class: "nsf-linha-btn" }, [
                        botaoMini("↑ Subir", function () { if (k > 0) { c.logList.splice(k - 1, 0, c.logList.splice(k, 1)[0]); render(); U.atualizar("log"); } }, "Subir entrada " + (k + 1)),
                        botaoMini("↓ Descer", function () { if (k < c.logList.length - 1) { c.logList.splice(k + 1, 0, c.logList.splice(k, 1)[0]); render(); U.atualizar("log"); } }, "Descer entrada " + (k + 1)),
                        botaoMini("Duplicar", function () {
                            c.logList.splice(k + 1, 0, { titulo: l.titulo, conteudo: l.conteudo }); render(); U.atualizar("log");
                            var novo = caixa.children[k + 1]; if (novo) { var campo = novo.querySelector("input"); if (campo) campo.focus(); }
                        }, "Duplicar entrada " + (k + 1)),
                        botaoMini("Remover", async function () { if (await U.confirmar("Remover esta entrada do log?", "Remover")) { c.logList.splice(k, 1); render(); U.atualizar("log"); } }, "Remover entrada " + (k + 1), true),
                    ]),
                ]));
            });
        }
        S.listas.push(render);
        var add = U.botao("+ Adicionar entrada", function () { var c = U.char(); if (S.somenteLeitura) return; c.logList.push({ titulo: "", conteudo: "" }); render(); U.atualizar("log"); });
        var qtd = el("input", { type: "text", class: "nsf-log-qtd", inputmode: "numeric", autocomplete: "off", maxlength: "3", value: "1", "aria-label": "Quantidade de entradas para copiar" });
        qtd.addEventListener("input", function () { qtd.value = qtd.value.replace(/\D/g, ""); });
        var copiarTudo = U.botao("Copiar Tudo", function () { var c = U.char(); if (c) U.copiar(T.textoLog(c.logList), "Log", "Log copiado!"); }, "nsf-btn-amarelo");
        var copiarUltimas = U.botao("Copiar Últimas:", function () {
            var c = U.char(); if (!c) return;
            var total = (c.logList || []).length;
            if (!total) { U.avisar("Não há logs para copiar."); return; }
            var q = parseInt(qtd.value, 10);
            if (isNaN(q) || q < 1) q = 1;
            if (q > total) q = total;
            U.copiar(T.textoLog(c.logList, q), "Log", q === 1 ? "Última entrada copiada!" : "As últimas " + q + " entradas foram copiadas!");
        }, "nsf-btn-ciano");
        var previa = el("pre", { class: "nsf-res nsf-log-previa", id: "nsf-log-previa", tabindex: "0", "aria-label": "Prévia do log (texto)" });
        aoRedesenhar(function (c) { add.disabled = S.somenteLeitura; previa.textContent = T.textoLog(c.logList); });
        return U.secao("log", "LOG DE ATUALIZAÇÕES", [
            caixa, add,
            el("div", { class: "nsf-log-copiar" }, [copiarTudo, el("div", { class: "nsf-log-ultimas" }, [copiarUltimas, qtd])]),
            previa,
        ], false);
    });

    var CHAVES_CLASSE_NPC = ["classe", "classe2", "classe3", "classe4", "classe5"];
    function limiteClasseNpc(np) { return np.origem === "Dominação" || np.origem === "Extra-Narrada" ? 3 : 5; }
    function nivelNpc(t) { var m = /^(.+) (\d+)$/.exec(t || ""); return m ? { base: m[1], nivel: +m[2] } : null; }
    function opcoesClasseNpc(np, idx) {
        var prevs = CHAVES_CLASSE_NPC.slice(0, idx).map(function (k) { return np[k]; });
        if (idx > 0 && !np[CHAVES_CLASSE_NPC[idx - 1]]) return [""];
        var l = [""], lim = limiteClasseNpc(np);
        D.classesBase.forEach(function (b) {
            if (prevs.some(function (p) { var m = nivelNpc(p); return m && M.CONFLITO_CLASSE[b] === m.base; })) return;
            var lv = 1;
            prevs.forEach(function (p) { var m = nivelNpc(p); if (m && m.base === b) lv = Math.max(lv, m.nivel + 1); });
            if (lv > lim) return;
            if (idx === 0 && lv !== 1) return;
            l.push(b + " " + lv);
        });
        return l;
    }
    function sanearClassesNpc(np) {
        var ok = true;
        CHAVES_CLASSE_NPC.forEach(function (k, idx) {
            if (!ok) { np[k] = ""; return; }
            if (np[k] && opcoesClasseNpc(np, idx).indexOf(np[k]) < 0) { np[k] = ""; ok = false; }
            else if (!np[k]) ok = false;
        });
    }
    function listaGenerica(chave, rotulo, vazio, novo, linha, rotuloAdd) {
        var ul = el("ul", { class: "nsf-lista", "aria-label": rotulo });
        function render() {
            var c = U.char(); ul.textContent = "";
            if (!c) return;
            var a = c.info[chave];
            if (!a.length) ul.appendChild(el("li", { class: "nsf-vazio", text: vazio }));
            a.forEach(function (it, k) {
                ul.appendChild(el("li", { class: "nsf-item" }, [linha(it, k, c, render),
                    el("div", { class: "nsf-linha-btn" }, [botaoMini("Remover", function () { a.splice(k, 1); render(); U.atualizar(chave); }, "Remover " + (k + 1), true)])]));
            });
        }
        S.listas.push(render);
        var add = U.botao(rotuloAdd, function () { var c = U.char(); if (S.somenteLeitura) return; c.info[chave].push(novo(c)); render(); U.atualizar(chave); });
        aoRedesenhar(function () { add.disabled = S.somenteLeitura; });
        return el("div", { class: "nsf-caixa" }, [el("h4", { class: "nsf-sub-titulo", text: rotulo }), ul, add]);
    }
    reg(function () {
        var itens = listaGenerica("armasEquipadasList", "ITENS EQUIPADOS COM BÔNUS", "Nenhum item.", function () { return { nome: "", ativo: true, stat: "d", type: "pct", val: 0 }; }, function (it, k, c, render) {
            return G([
                mini("NOME DO ITEM", "txt", it.nome, function (v) { it.nome = v; U.atualizar("item"); }, null, { max: 80 }),
                mini("Ativo", "chk", it.ativo, function (v) { it.ativo = v; U.atualizar("item"); }),
                mini("ATRIBUTO", "sel", it.stat, function (v) { it.stat = v; U.atualizar("item"); }, STATS_BUFF),
                mini("TIPO", "sel", it.type || "pct", function (v) { it.type = v; if (v === "pct" && n(it.val) > 100) it.val = 100; render(); U.atualizar("item"); }, [["pct", "Porcentagem (%)"], ["flat", "Valor fixo"]]),
                mini("VALOR", "num", it.val, function (v, e) {
                    var x = parseInt(v, 10) || 0;
                    if ((it.type || "pct") === "pct" && x > 100) { x = 100; e.value = "100"; }
                    it.val = x; U.atualizar("item");
                }),
            ], "nsf-grade-itens");
        }, "+ Adicionar item");
        var gruposNavio = [];
        Object.keys(D.navios).forEach(function (k) {
            var g = D.navios[k].grupo, ult = gruposNavio[gruposNavio.length - 1];
            if (!ult || ult.grupo !== g) { ult = { grupo: g, itens: [] }; gruposNavio.push(ult); }
            ult.itens.push(k);
        });
        var tiposNavio = gruposNavio.concat(["Personalizado"]);
        var navios = listaGenerica("naviosList", "NAVIOS", "Nenhum navio.", function () { return { tipo: "Bote", nomeCustom: "", hpAtual: "", hpMax: "", escala: "pi" }; }, function (nv, k, c, render) {
            var cx = G([
                mini("TIPO", "sel", nv.tipo, function (v) { nv.tipo = v; var d = D.navios[v]; if (d && d.hp) { nv.hpMax = d.hp; nv.hpAtual = d.hp; } render(); U.atualizar("navio"); }, tiposNavio),
                mini("NOME DO NAVIO", "txt", nv.nomeCustom, function (v) { nv.nomeCustom = v; U.atualizar("navio"); }, null, { max: 60 }),
                mini("INTEGRIDADE ATUAL", "num", nv.hpAtual, function (v) { nv.hpAtual = v === "" ? "" : parseInt(v, 10) || 0; U.atualizar("navio"); }),
                mini("INTEGRIDADE MÁXIMA", "num", nv.hpMax, function (v) { nv.hpMax = v === "" ? "" : parseInt(v, 10) || 0; U.atualizar("navio"); }),
            ]);
            return cx;
        }, "+ Adicionar navio");
        var comuns = listaGenerica("npcsComunsList", "NPCS COMUNS", "Nenhum grupo de NPCs comuns.", function () { return { raca: "Humano", pontos: "", quantidade: 1 }; }, function (np) {
            return G([
                mini("RAÇA", "sel", np.raca, function (v) { np.raca = v; U.atualizar("npc"); }, Object.keys(D.racas)),
                mini("QUANTIDADE", "num", np.quantidade, function (v) { np.quantidade = parseInt(v, 10) || 0; U.atualizar("npc"); }),
                mini("PONTOS DE CADA", "num", np.pontos, function (v) { np.pontos = v; U.atualizar("npc"); }),
            ]);
        }, "+ Adicionar grupo");
        function contarOrigem(c, origem, exceto) { return (c.info.npcsEspeciaisList || []).filter(function (x) { return x !== exceto && x.origem === origem; }).length; }
        var especiais = listaGenerica("npcsEspeciaisList", "NPCS ESPECIAIS", "Nenhum NPC especial.", function (c) {
            var origem = contarOrigem(c, "Dominação") < 3 ? "Dominação" : contarOrigem(c, "Extra-Narrada") < 3 ? "Extra-Narrada" : "Evento";
            return { nome: "", origem: origem, pontos: "", classe: "", classe2: "", classe3: "", classe4: "", classe5: "" };
        }, function (np) {
            sanearClassesNpc(np);
            return G([
                mini("NOME", "txt", np.nome, function (v) { np.nome = v; U.atualizar("npc"); }, null, { max: 80 }),
                mini("ORIGEM", "sel", np.origem, function (v, e) {
                    if ((v === "Dominação" || v === "Extra-Narrada") && contarOrigem(U.char(), v, np) >= 3) {
                        e.value = np.origem; U.avisar("Limite de 3 NPCs de " + v + " atingido!"); return;
                    }
                    np.origem = v; sanearClassesNpc(np); U.atualizar("npc"); U.renderListas();
                }, ["Dominação", "Evento", "Extra-Narrada"]),
                mini("PONTOS", "num", np.pontos, function (v) { np.pontos = v; U.atualizar("npc"); }),
                mini("CLASSE 1", "sel", np.classe, function (v) { np.classe = v; sanearClassesNpc(np); U.atualizar("npc"); U.renderListas(); }, opcoesClasseNpc(np, 0)),
                mini("CLASSE 2", "sel", np.classe2, function (v) { np.classe2 = v; sanearClassesNpc(np); U.atualizar("npc"); U.renderListas(); }, opcoesClasseNpc(np, 1)),
                mini("CLASSE 3", "sel", np.classe3, function (v) { np.classe3 = v; sanearClassesNpc(np); U.atualizar("npc"); U.renderListas(); }, opcoesClasseNpc(np, 2)),
                mini("CLASSE 4", "sel", np.classe4, function (v) { np.classe4 = v; sanearClassesNpc(np); U.atualizar("npc"); U.renderListas(); }, opcoesClasseNpc(np, 3)),
                mini("CLASSE 5", "sel", np.classe5, function (v) { np.classe5 = v; sanearClassesNpc(np); U.atualizar("npc"); U.renderListas(); }, opcoesClasseNpc(np, 4)),
            ]);
        }, "+ Adicionar NPC especial");
        var contador = el("p", { class: "nsf-ajuda nsf-contador-npc" });
        especiais.insertBefore(contador, especiais.children[1]);
        aoRedesenhar(function (c) { contador.textContent = "Dominação: " + contarOrigem(c, "Dominação") + "/3 | Extra-Narrada: " + contarOrigem(c, "Extra-Narrada") + "/3"; });
        return U.secao("inventario", "INVENTÁRIO E NPCS", [
            F({ p: "info.inventario", r: "INVENTÁRIO (UM ITEM POR LINHA)", t: "area", linhas: 6 }),
            itens, navios, comuns, especiais,
        ], false);
    });

    function opcoesEstiloTec(c) {
        var i = c.info, l = [];
        [1, 2, 3, 4].forEach(function (k) {
            var nome = T.nomeEstilo(i, k);
            if (!nome) return;
            if (nome === "Freestyle" && i["freestyle" + k]) nome = i["freestyle" + k];
            l.push(["estilo" + k, nome + " (estilo " + k + ")"]);
        });
        if (i.raca === "Mink" || (i.linhagem === "Charlotte" && i.raca2 === "Mink")) l.push(["Electro", "Electro"]);
        if (M.temAkuma(i)) l.push(["Akuma", "Akuma: " + i.akumaNome]);
        return l.length ? [["", "Sem estilo"]].concat(l) : [["", "Sem estilo"]];
    }
    reg(function () {
        var ul = el("ul", { class: "nsf-lista", "aria-label": "Técnicas" }), sig = "";
        function render() {
            var c = U.char(); ul.textContent = ""; if (!c) return;
            var op = opcoesEstiloTec(c);
            sig = JSON.stringify(op);
            if (!c.tecnicasList.length) ul.appendChild(el("li", { class: "nsf-vazio", text: "Nenhuma técnica." }));
            c.tecnicasList.forEach(function (t, k) {
                ul.appendChild(el("li", { class: "nsf-item" }, [
                    G([
                        mini("NOME DA TÉCNICA", "txt", t.nome, function (v) { t.nome = v; U.atualizar("tec"); }, null, { max: 100 }),
                        mini("ESTILO", "sel", t.estilo || "", function (v) { t.estilo = v; U.atualizar("tec"); }, op),
                        mini("Ainda não treinada", "chk", t.naoTreinada, function (v) { t.naoTreinada = v; U.atualizar("tec"); }),
                    ]),
                    mini("DESCRIÇÃO", "area", t.desc, function (v) { t.desc = v; U.atualizar("tec"); }, null, { linhas: 4 }),
                    mini("EFEITO", "area", t.efeito, function (v) { t.efeito = v; U.atualizar("tec"); }, null, { linhas: 2 }),
                    el("div", { class: "nsf-linha-btn" }, [
                        botaoMini("↑ Subir", function () { if (k > 0) { c.tecnicasList.splice(k - 1, 0, c.tecnicasList.splice(k, 1)[0]); render(); U.atualizar("tec"); } }, "Subir técnica " + (k + 1)),
                        botaoMini("↓ Descer", function () { if (k < c.tecnicasList.length - 1) { c.tecnicasList.splice(k + 1, 0, c.tecnicasList.splice(k, 1)[0]); render(); U.atualizar("tec"); } }, "Descer técnica " + (k + 1)),
                        botaoMini("Duplicar", function () { c.tecnicasList.splice(k + 1, 0, JSON.parse(JSON.stringify(t))); render(); U.atualizar("tec"); }, "Duplicar técnica " + (k + 1)),
                        botaoMini("Remover", async function () { if (await U.confirmar("Remover a técnica \"" + (t.nome || "sem nome") + "\"?", "Remover")) { c.tecnicasList.splice(k, 1); render(); U.atualizar("tec"); } }, "Remover técnica " + (k + 1), true),
                    ]),
                ]));
            });
        }
        S.listas.push(render);
        aoRedesenhar(function (c) { if (JSON.stringify(opcoesEstiloTec(c)) !== sig) render(); });
        var add = U.botao("+ Nova técnica", function () { var c = U.char(); if (S.somenteLeitura) return; c.tecnicasList.push({ nome: "", desc: "", efeito: "", estilo: "", naoTreinada: false }); render(); U.atualizar("tec"); });
        aoRedesenhar(function () { add.disabled = S.somenteLeitura; });
        return U.secao("tecnicas", "TÉCNICAS", [
            G([
                F({ p: "info.treinosAcumulados", r: "TREINOS ACUMULADOS", t: "num", mostrarZero: true }),
                F({ p: "info.ordemTecnicas", r: "ORDEM NA FICHA", t: "sel", semVazio: true, op: [["alfabetica", "Alfabética"], ["estilo", "Por estilo"], ["manual", "Manual (a ordem desta lista)"]], ler: function (c) { return c.info.ordemTecnicas || "alfabetica"; } }),
            ]),
            ul, add,
        ], false);
    });

    reg(function () {
        var box = el("pre", { id: "nsf-res-box", class: "nsf-res", tabindex: "0", "aria-label": "Ficha pronta (texto)" });
        function copiar(chave, rotulo) { return U.botao("Copiar " + rotulo, function () { if (S.texto) U.copiar(S.texto[chave], rotulo); }, chave === "ficha" ? "nsf-btn-pri" : ""); }
        var ocultar = G([
            F({ p: "info.hideSexo", r: "Ocultar sexo", t: "chk", ao: function (v, c) { if (v) c.info.hideGenero = false; } }),
            F({ p: "info.hideGenero", r: "Ocultar gênero", t: "chk", ao: function (v, c) { if (v) c.info.hideSexo = false; } }),
            F({ p: "info.hidePersonality", r: "Ocultar personalidade", t: "chk" }),
            F({ p: "info.hideHistoria", r: "Ocultar história", t: "chk" }),
            F({ p: "info.hideNaoTreinadas", r: "Ocultar técnicas não treinadas", t: "chk" }),
            F({ p: "info.showApenasNaoTreinadas", r: "Mostrar só as não treinadas", t: "chk" }),
            F({ p: "info.hideTecNome", r: "Ocultar nomes das técnicas", t: "chk" }),
            F({ p: "info.hideTecDesc", r: "Ocultar descrições das técnicas", t: "chk" }),
            F({ p: "info.hideTecEfeito", r: "Ocultar efeitos das técnicas", t: "chk" }),
        ]);
        return U.secao("resultado", "FICHA PRONTA", [
            el("div", { class: "nsf-linha-btn" }, [copiar("ficha", "Ficha"), copiar("atributos", "Atributos"), copiar("tecnicas", "Técnicas"), copiar("log", "Log")]),
            box,
            el("h3", { class: "nsf-sub-titulo", text: "O QUE APARECE NA FICHA" }),
            ocultar,
        ]);
    });
})();
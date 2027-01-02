(function () {
    "use strict";
    var NS = (window.NSF = window.NSF || {});
    var M = NS.motor, D = NS.dados;
    var n = M.n;

    var ADM = window.location.hash === "#Ben10";

    var S = {
        adm: ADM, admSenha: false,
        docId: null, doc: null, sincronizado: null,
        pc: 0, npc: -1,
        somenteLeitura: true,
        sujo: false, salvando: false,
        R: null, campos: [], visiveis: [], temporizador: null,
    };

    function el(tag, props, filhos) {
        var e = document.createElement(tag);
        if (props) Object.keys(props).forEach(function (k) {
            var v = props[k];
            if (v === undefined || v === null || v === false) return;
            if (k === "class") e.className = v;
            else if (k === "text") e.textContent = v;
            else if (k === "html") e.innerHTML = v;
            else if (k.indexOf("on") === 0 && typeof v === "function") e.addEventListener(k.slice(2), v);
            else if (v === true) e.setAttribute(k, "");
            else e.setAttribute(k, v);
        });
        (filhos || []).forEach(function (f) { if (f !== null && f !== undefined) e.appendChild(typeof f === "string" ? document.createTextNode(f) : f); });
        return e;
    }
    var seq = 0;
    function novoId(p) { return "nsf-" + (p || "c") + "-" + (++seq); }
    function fmt(x) { return M.fmt(x); }

    function char() {
        if (!S.doc) return null;
        var p = S.doc.pcs[S.pc];
        if (!p) return null;
        return S.npc < 0 ? p.pc : p.npcs[S.npc];
    }
    function opcoes(foco) {
        var o = { superAdmin: M.IDS_ESPECIAIS_SUPER(S.docId), foco: foco };
        if (S.anterior !== undefined) o.anterior = S.anterior;
        if (S.limites) o.limites = S.limites;
        return o;
    }
    M.IDS_ESPECIAIS_SUPER = function (id) { return id === "NPCS" || id === "NPCI"; };

    function novoPersonagem(ehNPC, nome) {
        return {
            isNPC: !!ehNPC, name: nome || "",
            info: {
                sexo: "", genero: "", raca: "", linhagem: "Nenhuma", classe: "", orgTipo: "", berries: 0, recompensa: 0,
                estilo1: "", estilo2: "", estilo3: "", estilo4: "", habilidadesExclusivas: [], armasEquipadasList: [],
                naviosList: [], npcsComunsList: [], npcsEspeciaisList: [], alcunhasList: [], treinosAcumulados: 0,
                calcQuemAtaca: "eu", hasAmiAlc: true, hasAmiDur: true, hasAmiPot: true, hasAmiVel: true,
            },
            tecnicasList: [], logList: [],
            stats: { f: 0, d: 0, r: 0, v: 0, esp: 0, ami: 0 },
            substats: { refl: 0, vcorp: 0, hArm: 0, hObs: 0, hRei: 0, amiAlc: 0, amiDur: 0, amiPot: 0, amiVel: 0, amiDesp: 0 },
        };
    }
    function novoDocumento(senha) {
        return { password: senha, pcs: [{ pc: novoPersonagem(false), npcs: [] }], saveMode: "auto" };
    }
    function migrarNavio(nv) {
        if (!nv || nv.escala === "pi") return;
        nv.escala = "pi";
        var d = D.navios[nv.tipo], at = parseInt(nv.hpAtual, 10), mx = parseInt(nv.hpMax, 10);
        if (d) {
            if (d.vidasAntigas) {
                if (!isNaN(at)) nv.hpAtual = Math.max(0, Math.round(at / d.vidasAntigas * d.hp));
            } else {
                nv.hpAtual = "";
            }
            nv.hpMax = d.hp;
        } else if (nv.tipo === "Personalizado" && !isNaN(mx) && mx > 0 && mx <= 40) {
            nv.hpMax = mx * 20;
            if (!isNaN(at)) nv.hpAtual = at * 20;
        }
    }
    function completar(c) {
        if (!c) return;
        var base = novoPersonagem(c.isNPC);
        c.info = Object.assign({}, base.info, c.info || {});
        c.stats = Object.assign({}, base.stats, c.stats || {});
        c.substats = Object.assign({}, base.substats, c.substats || {});
        c.tecnicasList = c.tecnicasList || []; c.logList = c.logList || [];
        c.name = c.name || "";
        ["Alc", "Pot", "Vel"].forEach(function (k) { if (c.info["hasAmi" + k] === undefined) c.info["hasAmi" + k] = true; });
        c.info.hasAmiDur = true;
        c.info.lockHArm = false; c.info.lockHObs = false; c.info.lockHRei = false;
        ["habilidadesExclusivas", "armasEquipadasList", "naviosList", "npcsComunsList", "npcsEspeciaisList", "alcunhasList"]
            .forEach(function (k) { if (!Array.isArray(c.info[k])) c.info[k] = []; });
        c.info.naviosList.forEach(migrarNavio);
        if (c.info.alcunhasList.length > 1) {
            var at = c.info.alcunhasList.filter(function (a) { return a.nome === c.info.alcunhaAtiva; })[0];
            c.info.alcunhasList = at ? [at] : [];
        }
        if (c.info.alcunhasList.length === 1) c.info.alcunhaAtiva = c.info.alcunhasList[0].nome;
        else c.info.alcunhaAtiva = "";
    }
    function completarDocumento(doc) {
        doc.pcs = doc.pcs || [];
        if (!doc.pcs.length) doc.pcs.push({ pc: novoPersonagem(false), npcs: [] });
        doc.pcs.forEach(function (p) {
            p.npcs = p.npcs || [];
            if (!p.pc) p.pc = novoPersonagem(false);
            completar(p.pc);
            p.npcs.forEach(function (x) { x.isNPC = true; completar(x); });
        });
    }

    function obter(c, caminho) {
        var o = c, partes = caminho.split(".");
        for (var k = 0; k < partes.length; k++) { if (o == null) return undefined; o = o[partes[k]]; }
        return o;
    }
    function definir(c, caminho, valor) {
        var o = c, partes = caminho.split(".");
        for (var k = 0; k < partes.length - 1; k++) { if (o[partes[k]] == null) o[partes[k]] = {}; o = o[partes[k]]; }
        o[partes[partes.length - 1]] = valor;
    }

    function mascaraNumero(entrada, aceitaNegativo) {
        entrada.addEventListener("input", function () {
            var v = entrada.value, pos = entrada.selectionStart == null ? v.length : entrada.selectionStart;
            var dir = v.slice(pos).replace(/\D/g, "").length;
            var neg = aceitaNegativo && /^\s*-/.test(v);
            var d = v.replace(/\D/g, "").slice(0, 15).replace(/^0+(?=\d)/, "");
            var novo = d === "" ? (neg ? "-" : "") : (neg ? "-" : "") + fmt(parseInt(d, 10));
            if (novo === v) return;
            entrada.value = novo;
            var c = novo.length, cont = 0;
            while (c > 0 && cont < dir) { c--; if (/\d/.test(novo.charAt(c))) cont++; }
            try { entrada.setSelectionRange(c, c); } catch (e) {  }
        });
    }

    function campoHier(def, id, ajudaId) {
        var entrada = el("button", { id: id, type: "button", class: "nsf-hier-btn", "aria-haspopup": "true", "aria-expanded": "false", "aria-describedby": ajudaId });
        var painel = el("div", { class: "nsf-hier-painel" });
        painel.hidden = true;
        var caixa = el("div", { class: "nsf-hier" }, [entrada, painel]);
        var reg = { def: def, entrada: entrada, id: id, painel: painel, caixaHier: caixa };
        function fechar() { painel.hidden = true; entrada.setAttribute("aria-expanded", "false"); document.removeEventListener("click", fora, true); document.removeEventListener("keydown", tecla, true); }
        function fora(ev) { if (!caixa.contains(ev.target)) fechar(); }
        function tecla(ev) { if (ev.key === "Escape") { fechar(); entrada.focus(); } }
        function escolher(valor) {
            var c = char(); fechar(); if (!c || S.somenteLeitura) return;
            var tratado = false;
            if (def.ao) tratado = def.ao(valor, c) === false;
            if (def.p && !tratado) definir(c, def.p, valor);
            S.foco = def.foco || (def.p ? def.p.split(".").pop() : null);
            atualizar(S.foco);
        }
        function abrir() {
            var c = char(); if (!c || S.somenteLeitura) return;
            var atual = def.ler ? def.ler(c) : (def.p ? obter(c, def.p) : "");
            painel.textContent = "";
            var vazio = el("button", { type: "button", class: "nsf-hier-item nsf-hier-vazio", text: def.vazio || "-- Selecione --", onclick: function () { escolher(def.valorVazio || ""); } });
            painel.appendChild(vazio);
            (def.grupos() || []).forEach(function (g) {
                var aberto = g.itens.some(function (it) { return it === atual; });
                var lista = el("div", { class: "nsf-hier-lista" });
                lista.hidden = !aberto;
                g.itens.forEach(function (it) {
                    var b = el("button", { type: "button", class: "nsf-hier-item" + (it === atual ? " nsf-hier-sel" : ""), text: it, onclick: function () { escolher(it); } });
                    lista.appendChild(b);
                });
                var cab = el("button", { type: "button", class: "nsf-hier-grupo", "aria-expanded": aberto ? "true" : "false" }, [el("span", { text: g.nome }), el("span", { class: "nsf-hier-seta", "aria-hidden": "true", text: "▼" })]);
                cab.addEventListener("click", function () {
                    var abre = lista.hidden; lista.hidden = !abre; cab.setAttribute("aria-expanded", abre ? "true" : "false");
                    cab.classList.toggle("nsf-hier-aberto", abre);
                });
                if (aberto) cab.classList.add("nsf-hier-aberto");
                painel.appendChild(cab); painel.appendChild(lista);
            });
            painel.hidden = false; entrada.setAttribute("aria-expanded", "true");
            setTimeout(function () { document.addEventListener("click", fora, true); document.addEventListener("keydown", tecla, true); }, 0);
            var sel = painel.querySelector(".nsf-hier-sel"); if (sel && sel.scrollIntoView) sel.scrollIntoView({ block: "nearest" });
        }
        entrada.addEventListener("click", function () { if (painel.hidden) abrir(); else fechar(); });
        return reg;
    }

    function campo(def) {
        var id = novoId("f");
        var ajudaId = def.ajuda ? id + "-aj" : null;
        var entrada, reg;
        if (def.t === "hier") {
            reg = campoHier(def, id, ajudaId); entrada = reg.entrada;
        } else {
            if (def.t === "sel") {
                entrada = el("select", { id: id, "aria-describedby": ajudaId });
            } else if (def.t === "area") {
                entrada = el("textarea", { id: id, rows: def.linhas || 4, placeholder: def.ph || "", "aria-describedby": ajudaId });
            } else if (def.t === "chk") {
                entrada = el("input", { id: id, type: "checkbox", "aria-describedby": ajudaId });
            } else if (def.t === "num" || def.t === "moeda") {
                entrada = el("input", { id: id, type: "text", inputmode: "numeric", autocomplete: "off", placeholder: def.ph || "0", "aria-describedby": ajudaId });
                mascaraNumero(entrada, false);
            } else {
                entrada = el("input", { id: id, type: "text", autocomplete: "off", placeholder: def.ph || "", maxlength: def.max, "aria-describedby": ajudaId });
            }
            reg = { def: def, entrada: entrada, id: id };
            if (def.filtro) entrada.addEventListener("input", function () { var f = def.filtro(entrada.value); if (f !== entrada.value) entrada.value = f; });
            var lerEntrada = function () {
                if (def.t === "chk") return entrada.checked;
                if (def.t === "num" || def.t === "moeda") return Math.max(0, parseInt(String(entrada.value).replace(/\D/g, ""), 10) || 0);
                return entrada.value;
            };
            var evento = (def.t === "sel" || def.t === "chk") ? "change" : "input";
            entrada.addEventListener(evento, function () {
                var c = char(); if (!c || S.somenteLeitura) return;
                var v = lerEntrada();
                var tratado = false;
                if (def.ao) { tratado = def.ao(v, c) === false; }
                if (def.p && !tratado) {
                    var b = S.base && S.base.p === def.p ? S.base : null;
                    S.anterior = b ? b.v : obter(c, def.p);
                    S.limites = b ? b.lim : undefined;
                    definir(c, def.p, v);
                }
                S.foco = def.foco || (def.p ? def.p.split(".").pop() : null);
                atualizar(S.foco);
            });
            if (def.t === "num" || def.t === "moeda") {
                entrada.addEventListener("blur", function () { S.base = null; sincronizarCampo(reg, true); });
                entrada.addEventListener("focus", function () {
                    var c0 = char();
                    S.base = c0 && def.p ? { p: def.p, v: obter(c0, def.p), lim: S.R ? S.R.lim : undefined } : null;
                });
            }
        }
        S.campos.push(reg);
        var rotTexto = typeof def.r === "function" ? "" : def.r;
        var rot = def.r ? el("label", { for: id, text: rotTexto, title: rotTexto }) : null;
        reg.rotulo = rot;
        var cx = el("div", { class: "nsf-campo" + (def.t === "chk" ? " nsf-campo-chk" : "") + (def.classe ? " " + def.classe : "") });
        if (def.t === "chk") { cx.appendChild(entrada); if (rot) cx.appendChild(rot); }
        else {
            if (rot) cx.appendChild(rot);
            var corpo = def.t === "moeda" ? el("div", { class: "nsf-moeda" }, [el("span", { "aria-hidden": "true", text: "฿" }), entrada]) : def.t === "hier" ? reg.caixaHier : entrada;
            if (def.t === "num" && def.foco && def.p) {
                var nomeCampo = rotTexto || "pontos";
                reg.menos = el("button", { type: "button", class: "nsf-passo-btn nsf-passo-menos", title: "Remover pontos", "aria-label": "Remover pontos de " + nomeCampo, text: "−", onclick: function () { ajustarPontos(reg, -1); } });
                reg.mais = el("button", { type: "button", class: "nsf-passo-btn nsf-passo-mais", title: "Adicionar pontos", "aria-label": "Adicionar pontos em " + nomeCampo, text: "+", onclick: function () { ajustarPontos(reg, 1); } });
                corpo = el("div", { class: "nsf-passo" }, [entrada, reg.menos, reg.mais]);
            }
            cx.appendChild(corpo);
        }
        if (def.ajuda) cx.appendChild(el("small", { id: ajudaId, class: "nsf-ajuda", text: def.ajuda }));
        reg.caixa = cx;
        if (def.vis) S.visiveis.push({ el: cx, f: def.vis });
        return cx;
    }
    function opcoesSelect(entrada, lista, atual, incluirVazio) {
        var html = incluirVazio === false ? "" : '<option value="">-- Selecione --</option>';
        var tem = false;
        lista.forEach(function (o) {
            var v = Array.isArray(o) ? o[0] : o, r = Array.isArray(o) ? o[1] : o, dis = Array.isArray(o) && o[2] ? " disabled" : "";
            if (v === atual) tem = true;
            html += '<option value="' + String(v).replace(/"/g, "&quot;") + '"' + dis + ">" + String(r).replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</option>";
        });
        if (atual && !tem) html += '<option value="' + String(atual).replace(/"/g, "&quot;") + '">' + String(atual).replace(/&/g, "&amp;").replace(/</g, "&lt;") + " (inválido)</option>";
        if (entrada.__html !== html) { entrada.innerHTML = html; entrada.__html = html; }
        entrada.value = atual == null ? "" : atual;
    }
    function sincronizarCampo(reg, forcar) {
        var c = char(); if (!c) return;
        var def = reg.def, e = reg.entrada;
        var v = def.ler ? def.ler(c) : (def.p ? obter(c, def.p) : undefined);
        var focado = document.activeElement === e;
        if (reg.rotulo && typeof def.r === "function") { var tr = def.r(c, S.R); if (reg.rotulo.textContent !== tr) { reg.rotulo.textContent = tr; reg.rotulo.title = tr; } }
        if (def.t === "hier") {
            var tv = v == null || v === "" || v === def.valorVazio ? (def.vazio || "-- Selecione --") : String(v);
            if (e.textContent !== tv) e.textContent = tv;
        } else if (def.t === "sel") {
            var lista = typeof def.op === "function" ? def.op(c, S.R) : def.op;
            opcoesSelect(e, lista, v, def.semVazio === true ? false : true);
        } else if (def.t === "chk") e.checked = !!v;
        else if (def.t === "num" || def.t === "moeda") {
            var num = n(v);
            if (!focado || forcar) e.value = (v === undefined || v === "" || (num === 0 && !def.mostrarZero)) ? "" : fmt(num);
            else if ((parseInt(String(e.value).replace(/\D/g, ""), 10) || 0) !== num) e.value = num ? fmt(num) : "";
        } else if (!focado || e.value !== (v == null ? "" : String(v))) {
            if (!focado) e.value = v == null ? "" : String(v);
        }
        e.disabled = S.somenteLeitura || (def.desab ? !!def.desab(c, S.R) : false);
        if (reg.menos) { reg.mais.disabled = e.disabled; reg.menos.disabled = e.disabled || n(v) === 0; }
        if (def.ph2) { var ph = def.ph2(c, S.R); if (ph !== undefined) e.placeholder = ph; }
    }

    var SECOES_META = {
        identidade: { cor: "ciano", info: "Nome, alcunha, idade, sexo, gênero, origem e os demais dados básicos do personagem." },
        mecanica: { cor: "amarelo", info: "Raça, linhagem, modificações e classes do personagem." },
        social: { cor: "verde", info: "Recompensa, berries, organização e patente, além dos estilos de luta do personagem." },
        habilidades: { cor: "azul", info: "Habilidades únicas do personagem e as opções de cada uma." },
        atributos: { info: "Pontos base de Destreza, Força, Resistência e Velocidade, com os valores finais já calculados." },
        origem: { cor: "verde", info: "De onde vem cada buff que está somado no personagem, passivo ou ativo, com a explicação de cada um. Quando falta escolher o atributo de algum buff, um aviso aparece no topo. É só para consulta: nada daqui aparece na Ficha Pronta." },
        espirito: { cor: "roxo", info: "Pontos de Espírito e a distribuição do Haki do Armamento, da Observação e do Rei." },
        akuma: { cor: "vermelho", info: "Akuma no Mi do personagem e a distribuição dos pontos de Akuma." },
        estamina: { info: "Estamina atual e total, descanso e o cálculo do custo de estamina das ações." },
        dano: { info: "HP atual e a calculadora do dano recebido e causado." },
        historia: { info: "Digite sua biografia e comportamento nessas caixas, além da referência de aparência. Caso seu passado envolva dados sigilosos na trama do RPG que não podem ser vistos por metagaming em resumos, marque Ocultar personalidade ou Ocultar história, embaixo da Ficha Pronta. Dessa forma o texto fica salvo, mas é ignorado ao pressionar o botão Copiar Ficha." },
        log: { cor: "amarelo", info: "Ao final de toda semana, clique em Adicionar entrada. Use o título para indicar a numeração da semana e a caixa maior para listar os treinos feitos, dinheiro conquistado e NPCs recrutados. Para aprovação da sua ficha com os ADMs, não mande prints, use o botão Copiar Tudo para exportar perfeitamente a lista de evolução." },
        inventario: { info: "Inventário, itens, navios e NPCs do personagem." },
        tecnicas: { info: "Técnicas do personagem e a ordem em que aparecem na ficha." },
        resultado: { info: "Texto final da ficha, pronto para copiar, e as opções do que aparece nele." }
    };
    function secao(id, titulo, corpo, aberta) {
        var meta = SECOES_META[id] || {}, tit = String(titulo).toUpperCase();
        var d = el("details", { class: "nsf-secao", id: "sec-" + id });
        if (meta.cor) d.setAttribute("data-cor", meta.cor);
        if (aberta !== false) d.setAttribute("open", "");
        var cab = [el("span", { class: "title-quantico", text: tit })];
        if (meta.info) {
            var bi = el("button", { type: "button", class: "nsf-secao-info", "aria-label": "Sobre a seção " + tit, title: meta.info }, [el("span", { "aria-hidden": "true", text: "i" })]);
            bi.addEventListener("click", function (ev) { ev.preventDefault(); ev.stopPropagation(); dialogo(tit, meta.info, [{ t: "OK", v: true, classe: "nsf-btn-pri" }]); });
            cab.push(bi);
        }
        d.appendChild(el("summary", null, cab));
        var w = el("div", { class: "nsf-secao-corpo" });
        corpo.forEach(function (x) { if (x) w.appendChild(x); });
        d.appendChild(w);
        return d;
    }
    function grade(filhos, classe) { return el("div", { class: "nsf-grade" + (classe ? " " + classe : "") }, filhos.filter(Boolean)); }
    function visivelSe(elemento, f) { S.visiveis.push({ el: elemento, f: f }); return elemento; }
    function botao(texto, ao, classe, titulo) {
        return el("button", { type: "button", class: "nsf-btn" + (classe ? " " + classe : ""), onclick: ao, title: titulo, text: texto });
    }
    function irParaCampo(p) {
        var reg = S.campos.filter(function (r) { return r.def.p === p && document.body.contains(r.entrada); })[0]; if (!reg) return;
        for (var e = reg.caixa.parentElement; e; e = e.parentElement) if (e.tagName === "DETAILS") e.open = true;
        reg.caixa.scrollIntoView({ block: "center" }); // direto: a rolagem animada se perde quando uma seção abre acima
        reg.entrada.focus({ preventScroll: true });
    }
    function aviso(id, classe) { return el("p", { id: id, class: "nsf-aviso-linha" + (classe ? " " + classe : ""), role: "status" }); }
    function saida(rotulo, id) {
        return el("div", { class: "nsf-saida" }, [el("span", { class: "nsf-saida-r", text: rotulo }), el("output", { id: id })]);
    }

    function dialogo(titulo, corpo, botoes) {
        return new Promise(function (ok) {
            var d = el("dialog", { class: "nsf-dialogo", "aria-labelledby": "nsf-dlg-t" });
            d.appendChild(el("h2", { id: "nsf-dlg-t", class: "title-quantico", text: titulo }));
            var c = el("div", { class: "nsf-dlg-corpo" }); (Array.isArray(corpo) ? corpo : [corpo]).forEach(function (x) { c.appendChild(typeof x === "string" ? el("p", { text: x }) : x); });
            d.appendChild(c);
            var b = el("div", { class: "nsf-dlg-botoes" });
            botoes.forEach(function (bt) {
                b.appendChild(el("button", { type: "button", class: "nsf-btn" + (bt.classe ? " " + bt.classe : ""), text: bt.t, onclick: function () {
                    var r = bt.f ? bt.f(d) : bt.v;
                    if (bt.f && r === false) return;
                    d.close(); d.remove(); ok(r);
                } }));
            });
            d.appendChild(b);
            d.addEventListener("cancel", function (ev) { ev.preventDefault(); d.close(); d.remove(); ok(null); });
            document.body.appendChild(d);
            if (d.showModal) d.showModal(); else d.setAttribute("open", "");
            var primeiro = d.querySelector("input,select,textarea") || d.querySelector("button");
            if (primeiro) primeiro.focus();
        });
    }
    function avisar(msg) { return dialogo("Aviso", msg, [{ t: "OK", v: true }]); }
    function confirmar(msg, sim) { return dialogo("Confirmar", msg, [{ t: sim || "Confirmar", v: true, classe: "nsf-btn-pri" }, { t: "Cancelar", v: false }]); }
    function perguntar(msg, tipo, valorInicial) {
        var inp = el("input", { type: tipo || "text", autocomplete: "off", "aria-label": msg });
        if (valorInicial) inp.value = valorInicial;
        inp.addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); inp.closest("dialog").querySelector(".nsf-btn-pri").click(); } });
        return dialogo("Informe", [msg, inp], [
            { t: "OK", classe: "nsf-btn-pri", f: function () { return inp.value; } }, { t: "Cancelar", v: null }]);
    }
    async function ajustarPontos(reg, sinal) {
        var c = char(); if (!c || S.somenteLeitura) return;
        var def = reg.def, nome = typeof def.r === "function" ? def.r(c, S.R) : def.r;
        var inp = el("input", { type: "text", inputmode: "numeric", autocomplete: "off", placeholder: "0", "aria-label": "Quantidade de pontos" });
        mascaraNumero(inp, false);
        if (S.ultimoPasso) inp.value = fmt(S.ultimoPasso);
        inp.addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); inp.closest("dialog").querySelector(".nsf-btn-pri").click(); } });
        var promessa = dialogo(sinal > 0 ? "Adicionar pontos" : "Remover pontos", [nome + ": " + fmt(n(obter(c, def.p))) + " pontos no momento.", inp], [
            { t: sinal > 0 ? "Adicionar" : "Remover", classe: "nsf-btn-pri", f: function () {
                var q = parseInt(String(inp.value).replace(/\D/g, ""), 10) || 0;
                if (!q) { inp.focus(); return false; }
                return q;
            } },
            { t: "Cancelar", v: null }]);
        inp.select();
        var q = await promessa;
        if (!q) return;
        S.ultimoPasso = q;
        c = char(); if (!c) return;
        var antes = n(obter(c, def.p));
        S.anterior = antes; S.limites = S.R ? S.R.lim : undefined;
        definir(c, def.p, Math.max(0, antes + sinal * q));
        S.foco = def.foco;
        atualizar(S.foco);
    }
    async function pedirAutorizacaoAdm(msg) {
        if (S.adm) return true;
        var s = await perguntar(msg, "password");
        return s === NS.nuvem.SENHA_ADM;
    }
    var toastTimer;
    function toast(msg, erro) {
        var t = document.getElementById("nsf-toast");
        if (!t) return;
        t.textContent = msg; t.className = "nsf-toast nsf-toast-on" + (erro ? " nsf-toast-erro" : "");
        clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.className = "nsf-toast"; }, erro ? 6000 : 2600);
    }
    function copiar(texto, rotulo, mensagem) {
        function ok() { var r = rotulo || "Texto"; toast(mensagem || r + (/^(Ficha|Técnicas)$/.test(r) ? " copiada!" : r === "Atributos" ? " copiados!" : " copiado!")); }
        function antigo() {
            var ta = el("textarea", { style: "position:fixed;left:-9999px" }); ta.value = texto; document.body.appendChild(ta); ta.select();
            var r = false; try { r = document.execCommand("copy"); } catch (e) { r = false; } ta.remove();
            if (r) ok(); else toast("Não foi possível copiar automaticamente. Selecione o texto e copie com Ctrl+C.", true);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texto).then(ok, antigo); else antigo();
    }

    function atualizar(foco, semSalvar) {
        var c = char(); if (!c) return;
        try {
            S.R = M.normalizar(c, opcoes(foco));
        } catch (e) {
            S.anterior = undefined; S.limites = undefined;
            console.error("Erro no cálculo da ficha", e);
            toast("Erro ao calcular a ficha: " + e.message, true);
            return;
        }
        S.anterior = undefined; S.limites = undefined;
        if (S.R.avisoLimite) toast(S.R.avisoLimite, true);
        redesenhar();
        if (!semSalvar && !S.somenteLeitura) marcarSujo();
    }
    function redesenhar() {
        var c = char(); if (!c) return;
        var R = S.R;
        S.campos.forEach(function (r) { if (document.body.contains(r.entrada)) sincronizarCampo(r); });
        S.visiveis.forEach(function (v) { var mostra = !!v.f(c, R); v.el.hidden = !mostra; });
        (S.aoRedesenhar || []).forEach(function (f) { try { f(c, R); } catch (e) { console.error(e); } });
        var tx = NS.texto.gerar(c, S.docId, { R: R });
        S.texto = tx;
        var box = document.getElementById("nsf-res-box");
        if (box) box.textContent = tx.tela;
    }
    function marcarSujo() {
        S.sujo = true; mostrarEstadoSalvar();
        if (S.doc && S.doc.saveMode !== "manual") { clearTimeout(S.temporizador); S.temporizador = setTimeout(function () { NS.ui.salvar(true); }, 1800); }
    }
    function mostrarEstadoSalvar() {
        var e = document.getElementById("nsf-estado-salvar"); if (!e) return;
        var st = "";
        if (S.somenteLeitura && S.docId) { e.textContent = "Somente leitura"; st = "erro"; }
        else if (S.salvando) { e.textContent = "Salvando..."; st = "pend"; }
        else if (S.sujo) { e.textContent = (S.doc && S.doc.saveMode === "manual") ? "Alterações não salvas" : "Salvando em instantes..."; st = "pend"; }
        else if (S.docId) { e.textContent = "Tudo salvo"; st = "ok"; }
        else e.textContent = "Nenhuma ficha aberta";
        e.setAttribute("data-s", st);
    }

    NS.ui = {
        S: S, el: el, campo: campo, secao: secao, grade: grade, visivelSe: visivelSe, botao: botao, aviso: aviso, saida: saida,
        dialogo: dialogo, avisar: avisar, confirmar: confirmar, perguntar: perguntar, pedirAutorizacaoAdm: pedirAutorizacaoAdm,
        toast: toast, copiar: copiar, atualizar: atualizar, redesenhar: redesenhar, char: char, opcoes: opcoes,
        novoPersonagem: novoPersonagem, novoDocumento: novoDocumento, completar: completar, completarDocumento: completarDocumento,
        marcarSujo: marcarSujo, mostrarEstadoSalvar: mostrarEstadoSalvar, fmt: fmt, novoId: novoId, obter: obter, definir: definir,
        opcoesSelect: opcoesSelect, sincronizarCampo: sincronizarCampo, mascaraNumero: mascaraNumero, irParaCampo: irParaCampo,
    };
})();
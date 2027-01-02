(function () {
    "use strict";
    var NS = (window.NSF = window.NSF || {});
    var D = NS.dados, M = NS.motor;
    var n = M.n, fmt = M.fmt;
    var SEP = "Iີີີີີີ່່່່່່້້້່ີີ່້ິູຸູິິິ໌ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້໌໌໌ີ້ຼຼຼຼຼຼຼຼຼຼຼຼ໋໋໋໋໋໋໋໊໊໊໊໊໊ີ້ີ້ີ້ີ້ີ້ິ້ິີີີີີີ່່່່່່້້້່ີີ່້ິູຸູິິ໌ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້໌໌໌ີ້ຼຼຼຼຼຼຼຼຼຼຼຼ໋໋໋໋໋໋໋໊໊໊໊໊໊ີ້ີ້ີ້ີ້ີ້ິ້ິີີີີີີ່່່່່່້້້່ີ໌ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້໌໌໌ີ້ຼຼຼຼຼຼຼຼຼຼຼຼ໋໋໋໋໋໋໋໊໊໊໊໊໊ີ້ີ້ີ້ີີີີີີ່່່່່່້້້່ີີ່້ິູຸູິິິ໌ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້໌໌໌ີ້ຼຼຼຼຼຼຼຼຼຼຼຼ໋໋໋໋໋໋໋໊໊໊໊໊໊ີ້ີ້ີ້ີ້ີ້ິ້ິີີີີີີ່່່່່່້້້່ີີ່້ິູຸູິິ໌ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້໌໌໌ີ້ຼຼຼຼຼຼຼຼຼຼຼຼ໋໋໋໋໋໋໋໊໊໊໊໊໊ີ້ີ້ີ້ີ້ີ້ິ້ິີີີີີີ່່່່່່້້້່ີ໌ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້໌໌໌ີ້ຼຼຼຼຼຼຼຼຼຼຼຼ໋໋໋໋໋໋໋໊໊໊໊໊໊ີ້ີ້ີ້ີີີີີີ່່່່່່້້້່ີີ່້ິູຸູິິິ໌ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້໌໌໌ີ້ຼຼຼຼຼຼຼຼຼຼຼຼ໋໋໋໋໋໋໋໊໊໊໊໊໊ີ້ີ້ີ້ີ້ີ້ິ້ິີີີີີີ່່່່່່້້້່ີີ່້ິູຸູິິ໌ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້໌໌໌ີ້ຼຼຼຼຼຼຼຼຼຼຼຼ໋໋໋໋໋໋໋໊໊໊໊໊໊ີ້ີ້ີ້ີ້ີ້ິ້ິີີີີີີ່່່່່່້້້່ີ໌ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້໌໌໌ີ້ຼຼຼຼຼຼຼຼຼຼຼຼ໋໋໋໋໋໋໋໊໊໊໊໊໊ີ້ີ້ີ້ີີີີີີ່່່່່່້້້່ີີ່້ິູຸູິິິ໌ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້໌໌໌ີ້ຼຼຼຼຼຼຼຼຼຼຼຼ໋໋໋໋໋໋໋໊໊໊໊໊໊ີ້ີ້ີ້ີ້ີ້ິ້ິີີີີີີ່່່່່່້້້່ີີ່້ິູຸູິິ໌ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້໌໌໌ີ້ຼຼຼຼຼຼຼຼຼຼຼຼ໋໋໋໋໋໋໋໊໊໊໊໊໊ີ້ີ້ີ້ີ້ີ້ິ້ິີີີີີີ່່່່່່້້້່ີ໌ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້໌໌໌ີ້ຼຼຼຼຼຼຼຼຼຼຼຼ໋໋໋໋໋໋໋໊໊໊໊໊໊ີ້ີ້ີ້ີີີີີີ່່່່່່້້້່ີີ່້ິູຸູິິິ໌ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້໌໌໌ີ້ຼຼຼຼຼຼຼຼຼຼຼຼ໋໋໋໋໋໋໋໊໊໊໊໊໊ີ້ີ້ີ້ີ້ີ້ິ້ິີີີີີີ່່່່່່້້້່ີີ່້ິູຸູິິ໌ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້໌໌໌ີ້ຼຼຼຼຼຼຼຼຼຼຼຼ໋໋໋໋໋໋໋໊໊໊໊໊໊ີ້ີ້ີ້ີ້ີ້ິ້ິີີີີີີ່່່່່່້້້່ີ໌ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້ິ້໌໌໌ີ້ຼຼຼຼຼຼຼຼຼຼຼຼ໋໋໋໋໋໋໋໊໊໊໊໊";

    var NOMES_BUFF = {
        tudoAttr: "Todos os Atributos", tudoEsp: "Todo o Espírito", tudoAmi: "Toda a Akuma",
        d: "Destreza", f: "Força", r: "Resistência", v: "Velocidade", refl: "Reflexo", vcorp: "Velocidade Corporal",
        vAgua: "Velocidade (Água)", reflAgua: "Reflexo (Água)", vcorpAgua: "Velocidade Corporal (Água)",
        esp: "Espírito", ha: "Haki do Armamento", ho: "Haki da Observação", hr: "Haki do Rei",
        amiAlc: "Alcance", amiDur: "Durabilidade", amiPot: "Potencialidade", amiVel: "Celeridade", amiDesp: "Despertar",
        dano: "Dano Final", ignRes: "Ignorar Resistência", ignDanoGeral: "Ignorar Dano Geral",
        ignDanoAmi: "Ignorar Dano Akuma", redEstamina: "Redução de Estamina",
    };
    function juntarComE(it) { return it.length > 1 ? it.slice(0, -1).join(", ") + " e " + it[it.length - 1] : it[0]; }
    function textoBuffs(arr) {
        var g = {}, ordem = [];
        arr.forEach(function (b) {
            var chave = (b.val >= 0 ? "+" : "") + b.val + (b.type === "pct" ? "%" : "");
            if (!g[chave]) { g[chave] = []; ordem.push(chave); }
            var nome = NOMES_BUFF[b.stat] || b.stat;
            if (g[chave].indexOf(nome) < 0) g[chave].push(nome);
        });
        return "[" + ordem.map(function (k) { return k + " em " + juntarComE(g[k]); }).join("; ") + "]";
    }
    function normTxt(t) {
        return String(t == null ? "" : t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
    }
    function itensAtivos(info) {
        var mapa = {}, ordem = [];
        (info.armasEquipadasList || []).forEach(function (a) {
            if (!a || !a.ativo || !a.stat) return;
            var val = parseInt(a.val, 10) || 0;
            var nome = String(a.nome || "").replace(/\[[^\]]*\]/g, " ").replace(/\s+/g, " ").trim();
            if (!nome || val === 0) return;
            var ch = normTxt(nome);
            if (!mapa[ch]) { mapa[ch] = { chave: ch, nome: nome, buffs: [] }; ordem.push(ch); }
            mapa[ch].buffs.push({ stat: a.stat, type: a.type, val: val });
        });
        return ordem.map(function (ch) { var it = mapa[ch]; it.texto = textoBuffs(it.buffs); return it; });
    }
    function escRe(t) { return t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
    function inventarioComItens(linhas, info) {
        var itens = itensAtivos(info);
        if (!itens.length) return linhas;
        var usados = {};
        var saida = linhas.map(function (linha) {
            var corpo = linha.replace(/^\s*\*\s*/, "").replace(/\[[^\]]*\]/g, " ").replace(/\s+/g, " ").trim();
            var norm = normTxt(corpo);
            if (norm.length !== corpo.length) return linha;
            for (var k = 0; k < itens.length; k++) {
                var it = itens[k];
                if (usados[it.chave]) continue;
                var re = new RegExp("^((?:\\d+\\s*x\\s*|x\\s*\\d+\\s+)?)" + escRe(it.chave) + "(?=$|\\s*[(\\-\\u2013\\u2014:,;/|])");
                var m = re.exec(norm);
                if (!m) continue;
                usados[it.chave] = true;
                var antes = corpo.slice(0, m[1].length), depois = corpo.slice(m[0].length).trim();
                return "* " + antes + it.nome + " " + it.texto + (depois ? " " + depois : "");
            }
            return linha;
        });
        itens.forEach(function (it) { if (!usados[it.chave]) saida.push("* " + it.nome + " " + it.texto); });
        return saida;
    }

    function sc(base, bonus, flat, ib, ifl, zb) {
        base = n(base); bonus = n(bonus); flat = n(flat); ib = n(ib); ifl = n(ifl); zb = n(zb);
        var passive = M.arredondar((base + flat) * (1 + bonus));
        var parts = [fmt(base)];
        if (flat !== 0) parts.push((flat >= 0 ? "+" : "") + fmt(flat));
        if (bonus !== 0) parts.push((bonus >= 0 ? "+" : "") + M.arredondar(bonus * 100) + "%");
        var mid = (bonus === 0 && flat === 0) ? fmt(base) : parts.join("") + " = " + fmt(passive);
        var midV = passive;
        if (zb !== 0) {
            var z = M.arredondar(passive * (1 + zb));
            mid += (zb > 0 ? "+" : "") + M.arredondar(zb * 100) + "% = " + fmt(z);
            midV = z;
        }
        if (ib === 0 && ifl === 0) return mid;
        var active = M.arredondar((midV + ifl) * (1 + ib));
        var s = mid;
        if (ifl !== 0) s += (ifl >= 0 ? "+" : "") + fmt(ifl);
        if (ib !== 0) s += (ib >= 0 ? "+" : "") + M.arredondar(ib * 100) + "%";
        return s + " = " + fmt(active);
    }
    function semResultado(s) { return s.indexOf("=") >= 0 ? s.substring(0, s.lastIndexOf(" = ")) : s; }
    // Um parágrafo por linha, sem linhas vazias, sempre com "> " no começo e pontuação no fim.
    var INVISIVEL = "\\s\\u200B-\\u200F\\u2060\\u2800\\u3164";
    var INICIO_PAR = new RegExp("^[>" + INVISIVEL + "]+"), FIM_PAR = new RegExp("[" + INVISIVEL + "]+$");
    function paragrafo(l) {
        var x = l.replace(INICIO_PAR, "").replace(FIM_PAR, "");
        // Aspas, parênteses e marcas de negrito ou itálico podem vir depois da pontuação.
        var fim = x.replace(/["'”’»)\]*_~\s]+$/, "");
        var pronto = /[.!?;:,…–—-]$/.test(fim) || /https?:\/\/\S+$/.test(x) || !/[\p{L}\p{N}]/u.test(x);
        return x && "> " + x + (pronto ? "" : ".");
    }
    function histPers(t) {
        return String(t || "").split(/[\r\n\u2028\u2029]+/).map(paragrafo).filter(Boolean).join("\n") || "> ";
    }
    function nomeEstilo(i, k) {
        var st = i["estilo" + k];
        if (st !== "Tōryū") return st;
        var v = parseInt(i["toryu" + k], 10), T = { 1: "Ittōryū", 2: "Nitōryū", 3: "Santōryū" };
        return T[v] || T[1];
    }
    function chaveEstilo(nome) { return ["Ittōryū", "Nitōryū", "Santōryū"].indexOf(nome) >= 0 ? "Tōryū" : nome; }

    function nomeClasse(texto, fem) {
        var m = texto && String(texto).match(/(.+) (\d+)/);
        if (!m) return texto || "";
        var g = fem ? "f" : "m", lvl = parseInt(m[2], 10);
        var cn = D.classeGenero[m[1]] ? D.classeGenero[m[1]][g] : m[1];
        var ct = D.titulosClasse[m[1]] && D.titulosClasse[m[1]][lvl - 1] ? D.titulosClasse[m[1]][lvl - 1][g] : "Nível " + lvl;
        return cn + ": " + ct;
    }
    function nomeClasseBase(c, fem) { return D.classeGenero[c] ? D.classeGenero[c][fem ? "f" : "m"] : c; }
    function classe5(c5, titulo, fem) {
        var m = c5 && c5.match(/^(.+) 5$/);
        if (!m) return nomeClasse(c5, fem);
        var nome = nomeClasseBase(m[1], fem), t = (titulo || "").trim();
        return t ? nome + ": " + t : nome;
    }
    function racaTexto(r, animal, fem) {
        if (!r) return "";
        var res = r.replace("Povo do Céu: ", "");
        if (fem) {
            var mp = { Bucaneiro: "Bucaneira", Humano: "Humana", Lunariano: "Lunariana", Skypieano: "Skypiana", Sereiano: "Sereiana" };
            if (mp[res]) res = mp[res];
        }
        if (["Tritão", "Wotan", "Mink"].indexOf(r) >= 0 && animal && animal.trim() !== "") res += ": " + animal.trim();
        return res;
    }
    function rotuloCiborgue(i) {
        var f = M.faseCiborgue(i);
        if (!f) return "";
        return " [Ciborgue " + (M.ehFeminino(i) ? M.CIBORGUE[f].fem : M.CIBORGUE[f].masc) + "]";
    }
    function tituloDiscipulo(i) {
        return M.ehFeminino(i) ? "𝐃ɪsᴄɪ́ᴘᴜʟᴀ ᴅᴇ 𝐂ᴏᴍʙᴀᴛᴇɴᴛᴇ" : "𝐃ɪsᴄɪ́ᴘᴜʟᴏ ᴅᴇ 𝐂ᴏᴍʙᴀᴛᴇɴᴛᴇ";
    }

    function descHab(h, tb, info) {
        var est = M.estagioHab(info || {}, h, tb);
        function f(v5, v15, v25) { return tb >= 25000 ? v25 : tb >= 15000 ? v15 : tb >= 5000 ? v5 : ""; }
        switch (h) {
            case "Arte da Esgrima": return f("+10% Destreza, -20% gasto de Estamina.", "+15% Destreza, -20% gasto de Estamina.", "+20% Destreza, -20% gasto de Estamina.");
            case "Batedor de Carteiras": return f("+15% Destreza.", "+20% Destreza.", "+25% Destreza.");
            case "Caminho do Atirador": return f("+5% Destreza (+10% atirando).", "+10% Destreza (+15% atirando).", "+15% Destreza (+20% atirando).");
            case "Constituição Demoníaca":
                return ["+5% Força e Resistência.", "+10% Força e Resistência, -5% de dano físico recebido.", "+15% Força e Resistência, -10% de dano físico recebido.", "+20% Força e Resistência, -15% de dano físico recebido."][est - 1];
            case "Constituição Única": return "+10% Força, +15% Resistência.";
            case "Contração Muscular": return tb >= 15000 ? "+20% Força e Resistência." : tb >= 5000 ? "+10% Força e Resistência." : "";
            case "Corpo da Caça": return tb >= 25000 ? "+20% Destreza ou Força, +10% Resistência ou Velocidade." : "+10% Destreza ou Força.";
            case "Espírito Contagiante": return f("-10% gasto de Estamina. Aliados: +5% em todos os atributos.", "+10% Resistência, -10% gasto de Estamina. Aliados: +10% em todos os atributos.", "+10% Resistência, -10% gasto de Estamina, +10% Redução de Dano. Aliados: +15% em todos os atributos.");
            case "Estilo de Luta Aprimorado": return tb >= 5000 ? "+10% Velocidade Corporal lutando com o Bōjutsu." : "";
            case "Golpe de Ponta": return "+15% Força e +15% Dano Final usando o Hasshoken.";
            case "Estoque Negro": return "Até duas Akuma no Mi em estoque, compra fora da ilha do sorteio e descontos no Submundo.";
            case "Favoritismo Armista": return tb >= 5000 ? "Atributos dinâmicos por arma selecionada." : "";
            case "Filho do Mar": return f("+5% Reflexo e Resistência.", "+10% Reflexo e Resistência.", "+15% Reflexo e Resistência.");
            case "Herança Celestial": return est >= 1 ? "+10% Destreza ou Força, +15% Resistência, +15% Velocidade Corporal." : "";
            case "Herança dos Gigantes":
                return ["+5% Força e Resistência.", "+10% Força e Resistência, +5% de HP.", "+15% Força, +20% Resistência, +10% de HP."][est - 1];
            case "O Escolhido": return f("+5% em todos os Hakis.", "+10% em todos os Hakis.", "+15% em todos os Hakis.");
            case "Pensamento Acelerado": return tb >= 15000 ? "+25% Reflexos." : tb >= 5000 ? "+20% Reflexos." : "";
            case "Potencial Extraordinário": return "+10% no atributo escolhido, limite passivo +5%, +5% ativo uma vez por combate.";
            case "QI Avançado": return "-50% gasto de Estamina. +5% Reflexos se durar >3 turnos.";
            case "Treinamento de Cavaleiro":
                var espec = M.especCavaleiro(info || {}, tb);
                return !espec ? "" : (tb >= 25000 ? "+20%" : "+15%") + " no atributo escolhido. " +
                    (espec === "ofensiva" ? "Ofensiva: -20% gasto de Estamina com armas brancas." : "Defensiva: +15% de dano absorvido em bloqueios.");
        }
        return "";
    }

    function blocoAtributos(char, R, i) {
        var o = "";
        var b = R.bon, fl = R.flat, ib = R.ib, ifl = R.ifl, zb = R.zb, ss = char.substats;
        var d = R.base;
        if (d.d > 0) o += "↠ *𝙳𝚎𝚜𝚝𝚛𝚎𝚣𝚊:* " + sc(d.d, b.d, fl.d, ib.d, ifl.d, zb.d) + "\n\n";
        if (d.f > 0) o += "↠ *𝙵𝚘𝚛𝚌̧𝚊:* " + sc(d.f, b.f, fl.f, ib.f, ifl.f, zb.f) + "\n\n";
        if (d.r > 0) o += "↠ *𝚁𝚎𝚜𝚒𝚜𝚝𝚎̂𝚗𝚌𝚒𝚊:* " + sc(d.r, b.r, fl.r, ib.r, ifl.r, zb.r) + "\n> 𝙴𝚜𝚝𝚊𝚖𝚒𝚗𝚊: " + fmt(i.estaminaAtual) + " / " + fmt(R.estTotal) + "\n\n";
        if (d.v > 0) {
            var REF = n(ss.refl), VC = n(ss.vcorp);
            var adicional = R.velAdicional;
            var velNormal = sc(d.v, b.v, fl.v, ib.v, ifl.v, 0);
            if (adicional > 0) {
                var totalVBase = M.arredondar((M.arredondar((d.v + fl.v) * (1 + b.v)) + ifl.v) * (1 + ib.v));
                velNormal += "+" + fmt(adicional) + " (Adicional) = " + fmt(totalVBase + adicional);
            }
            var RA = adicional > 0 ? n(ss.reflAkuma) : 0, VA = adicional > 0 ? n(ss.vcorpAkuma) : 0;
            function linhaSub(valor, bonus, flat, ibk, iflk, extra) {
                var totalBase = M.arredondar((M.arredondar((valor + flat) * (1 + bonus)) + iflk) * (1 + ibk));
                if (bonus === 0 && flat === 0 && ibk === 0 && iflk === 0) return fmt(totalBase + extra);
                var s = sc(valor, bonus, flat, ibk, iflk);
                if (extra > 0) s = semResultado(s) + "+" + fmt(extra) + " (Akuma) = " + fmt(totalBase + extra);
                return s;
            }
            if (R.temAgua) {
                var totBA = b.v + R.agua + b.vAgua, totFA = fl.v + fl.vAgua;
                var strAgua = sc(d.v, totBA, totFA, ib.v, ifl.v);
                if (adicional > 0) {
                    var tAB = M.arredondar((M.arredondar((d.v + totFA) * (1 + totBA)) + ifl.v) * (1 + ib.v));
                    strAgua += "+" + fmt(adicional) + " (Adicional) = " + fmt(tAB + adicional);
                }
                o += "↠ *𝚅𝚎𝚕𝚘𝚌𝚒𝚍𝚊𝚍𝚎:* " + velNormal + " | " + strAgua + " (dentro d'água)\n";
                var RAg = n(ss.reflAgua), VAg = n(ss.vcorpAgua);
                if (REF > 0 || RAg > 0 || RA > 0) {
                    var rn = (REF > 0 || RA > 0) ? linhaSub(REF, b.refl, fl.refl, ib.refl, ifl.refl, RA) : "";
                    var rw = (RAg > 0 || RA > 0) ? linhaSub(RAg, b.refl + b.reflAgua, fl.refl + fl.reflAgua, ib.reflAgua, ifl.reflAgua, RA) : "";
                    if (rn && rw) o += "> _𝚁𝚎𝚏𝚕𝚎𝚡𝚘:_ " + rn + " | " + rw + " (dentro d'água)\n";
                    else if (rn) o += "> _𝚁𝚎𝚏𝚕𝚎𝚡𝚘:_ " + rn + "\n";
                    else o += "> _𝚁𝚎𝚏𝚕𝚎𝚡𝚘 (𝙳𝚎𝚗𝚝𝚛𝚘 𝚍'𝚊́𝚐𝚞𝚊):_ " + rw + "\n";
                }
                if (VC > 0 || VAg > 0 || VA > 0) {
                    var vn = (VC > 0 || VA > 0) ? linhaSub(VC, b.vcorp, fl.vcorp, ib.vcorp, ifl.vcorp, VA) : "";
                    var vw = (VAg > 0 || VA > 0) ? linhaSub(VAg, b.vcorp + b.vcorpAgua, fl.vcorp + fl.vcorpAgua, ib.vcorpAgua, ifl.vcorpAgua, VA) : "";
                    if (vn && vw) o += "> _𝚅𝚎𝚕𝚘𝚌𝚒𝚍𝚊𝚍𝚎 𝙲𝚘𝚛𝚙𝚘𝚛𝚊𝚕:_ " + vn + " | " + vw + " (dentro d'água)\n";
                    else if (vn) o += "> _𝚅𝚎𝚕𝚘𝚌𝚒𝚍𝚊𝚍𝚎 𝙲𝚘𝚛𝚙𝚘𝚛𝚊𝚕:_ " + vn + "\n";
                    else o += "> _𝚅𝚎𝚕𝚘𝚌𝚒𝚍𝚊𝚍𝚎 𝙲𝚘𝚛𝚙𝚘𝚛𝚊𝚕 (𝙳𝚎𝚗𝚝𝚛𝚘 𝚍'𝚊́𝚐𝚞𝚊):_ " + vw + "\n";
                }
            } else {
                o += "↠ *𝚅𝚎𝚕𝚘𝚌𝚒𝚍𝚊𝚍𝚎:* " + velNormal + "\n";
                if (REF > 0 || RA > 0) o += "> _𝚁𝚎𝚏𝚕𝚎𝚡𝚘:_ " + linhaSub(REF, b.refl, fl.refl, ib.refl, ifl.refl, RA) + "\n";
                if (VC > 0 || VA > 0) o += "> _𝚅𝚎𝚕𝚘𝚌𝚒𝚍𝚊𝚍𝚎 𝙲𝚘𝚛𝚙𝚘𝚛𝚊𝚕:_ " + linhaSub(VC, b.vcorp, fl.vcorp, ib.vcorp, ifl.vcorp, VA) + "\n";
            }
            o += "\n";
        }
        var ESP = n(char.stats.esp), HA = n(ss.hArm), HO = n(ss.hObs), HR = n(ss.hRei);
        if (R.espVisivel) {
            o += "↠ *𝙴𝚜𝚙𝚒́𝚛𝚒𝚝𝚘:* " + sc(ESP, b.esp, fl.esp, ib.esp, ifl.esp) + (i.lockEsp ? " [🔒]" : "") + "\n";
            if (HA > 0) {
                o += "> _𝙷𝚊𝚔𝚒 𝚍𝚘 𝙰𝚛𝚖𝚊𝚖𝚎𝚗𝚝𝚘:_ " + sc(HA, b.ha, fl.ha, ib.ha, ifl.ha) + (i.lockHArm ? " [🔒]" : "") + "\n";
                var alto = i.unlockHA3 || i.unlockHA4 || i.unlockHA5 || i.unlockHA6;
                if (i.unlockHA1 && !i.unlockHA2 && !alto) o += "* 𝙸𝚗𝚟𝚒𝚜𝚒́𝚟𝚎𝚕✓\n";
                if (i.unlockHA2 && !alto) o += "* 𝚅𝚒𝚜𝚒́𝚟𝚎𝚕✓\n";
                if (i.unlockHA3) o += "* 𝙸𝚖𝚋𝚞𝚒𝚌̧𝚊̃𝚘✓\n";
                if (i.unlockHA4) o += "* 𝙵𝚞𝚕𝚕 𝙱𝚘𝚍𝚢✓\n";
                if (i.unlockHA5) o += "* 𝙴𝚖𝚒𝚜𝚜𝚊̃𝚘✓\n";
                if (i.unlockHA6) o += "* 𝙰𝚟𝚊𝚗𝚌̧𝚊𝚍𝚘✓\n";
            }
            if (HO > 0) {
                var alcHO = Math.floor(M.arredondar((M.arredondar((HO + fl.ho) * (1 + b.ho)) + ifl.ho) * (1 + ib.ho)) / 10);
                o += "> _𝙷𝚊𝚔𝚒 𝚍𝚊 𝙾𝚋𝚜𝚎𝚛𝚟𝚊𝚌̧𝚊̃𝚘:_ " + sc(HO, b.ho, fl.ho, ib.ho, ifl.ho) + " (" + fmt(alcHO) + "m)" + (i.lockHObs ? " [🔒]" : "") + "\n";
                if (i.unlockHO2) o += "* 𝙸𝚗𝚝𝚎𝚗𝚌̧𝚊̃𝚘✓\n";
                if (i.unlockHO3) o += "* 𝙿𝚛𝚎𝚖𝚘𝚗𝚒𝚌̧𝚊̃𝚘✓\n";
                if (i.unlockHO4) o += "* 𝙰𝚟𝚊𝚗𝚌̧𝚊𝚍𝚘✓\n";
            }
            if (HR > 0) {
                var alcHR = Math.floor(M.arredondar((M.arredondar((HR + fl.hr) * (1 + b.hr)) + ifl.hr) * (1 + ib.hr)) / 10);
                o += "> _𝙷𝚊𝚔𝚒 𝚍𝚘 𝚁𝚎𝚒:_ " + sc(HR, b.hr, fl.hr, ib.hr, ifl.hr) + (i.lockHRei ? " [🔒]" : "") + "\n";
                if (i.unlockHR2) o += "* 𝙳𝚘𝚖𝚒𝚗𝚊𝚌̧𝚊̃𝚘✓\n";
                if (i.unlockHR3) o += "* 𝙸𝚗𝚌𝚊𝚙𝚊𝚌𝚒𝚝𝚊𝚌̧𝚊̃𝚘✓\n";
                if (i.unlockHR4) o += "* 𝙿𝚛𝚎𝚜𝚜𝚊̃𝚘✓ (" + fmt(alcHR) + "m)\n";
                if (i.unlockHR5) o += "* 𝙰𝚜𝚜𝚊𝚜𝚜𝚒𝚗𝚊𝚝𝚘 𝚍𝚎 𝙾𝚋𝚜𝚎𝚛𝚟𝚊𝚌̧𝚊̃𝚘✓\n";
                if (i.unlockHR6) o += "* 𝙸𝚗𝚏𝚞𝚜𝚊̃𝚘✓\n";
            }
            o += "\n";
        }
        if (R.AMI > 0) {
            o += "↠ *𝙰𝚔𝚞𝚖𝚊 𝚗𝚘 𝙼𝚒:* " + sc(R.AMI, 0, 0, 0, 0) + "\n";
            var desp = R.despertar, S = R.sub;
            function calc(v, k) { return M.arredondar((M.arredondar((v + desp + fl[k]) * (1 + b[k])) + ifl[k]) * (1 + ib[k])); }
            if (i.hasAmiAlc && S.Alc > 0) {
                var cA = calc(S.Alc, "amiAlc"), mult = parseFloat((i.amiAlcMult || "1").toString().replace(",", ".")) || 1;
                o += "> _𝙰𝚕𝚌𝚊𝚗𝚌𝚎:_ " + sc(S.Alc + desp, b.amiAlc, fl.amiAlc, ib.amiAlc, ifl.amiAlc) + " (" + ((cA / 20) * mult).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + "m)\n";
            }
            if (i.hasAmiDur && S.Dur > 0) {
                var cD = calc(S.Dur, "amiDur"), cenas = Math.floor(cD / (i.hasAmiDesp ? 1000 : 500));
                o += "> _𝙳𝚞𝚛𝚊𝚋𝚒𝚕𝚒𝚍𝚊𝚍𝚎:_ " + sc(S.Dur + desp, b.amiDur, fl.amiDur, ib.amiDur, ifl.amiDur) + " (" + cenas + " cena" + (cenas !== 1 ? "s" : "") + ")\n";
            }
            if (i.hasAmiPot && S.Pot > 0) {
                var cP = calc(S.Pot, "amiPot"), sP = sc(S.Pot + desp, b.amiPot, fl.amiPot, ib.amiPot, ifl.amiPot), rp = parseInt(i.amiResPct, 10) || 0;
                o += "> _𝙿𝚘𝚝𝚎𝚗𝚌𝚒𝚊𝚕𝚒𝚍𝚊𝚍𝚎:_ " + sP + (rp > 0 ? " (" + fmt(cP + Math.floor(cP * (rp / 100))) + " de Resistência)" : "") + "\n";
            }
            if (i.hasAmiVel && S.Vel > 0) {
                var cV = calc(S.Vel, "amiVel"), bV = Math.floor(cV * (R.controle / 100)), bf = parseInt(i.amiVelBuff, 10) || 0;
                var fV = bf > 0 ? bV + Math.floor(bV * (bf / 100)) : bV;
                o += "> _𝙲𝚎𝚕𝚎𝚛𝚒𝚍𝚊𝚍𝚎:_ " + sc(S.Vel + desp, b.amiVel, fl.amiVel, ib.amiVel, ifl.amiVel) + " (" + fmt(fV) + " de Velocidade Adicional)\n";
            }
            if (S.Desp > 0 || i.hasAmiDesp) o += "> _𝙳𝚎𝚜𝚙𝚎𝚛𝚝𝚊𝚛:_ " + sc(S.Desp, b.amiDesp, fl.amiDesp, ib.amiDesp, ifl.amiDesp) + "\n";
            if (R.nBaseAmi > 0) o += "> _𝙲𝚘𝚗𝚝𝚛ᴏ𝚕𝚎:_ " + R.controle.toLocaleString("pt-BR") + "%\n";
            o += "\n";
        }
        return o;
    }

    function blocoNpcs(i) {
        var c = "", e = "";
        var listC = (i.npcsComunsList || []).slice();
        var num = function (x) { return parseInt(String(x || "").replace(/\D/g, ""), 10) || 0; };
        if (listC.length) {
            listC.sort(function (a, b) {
                if (num(a.quantidade) !== num(b.quantidade)) return num(b.quantidade) - num(a.quantidade);
                if (num(a.pontos) !== num(b.pontos)) return num(b.pontos) - num(a.pontos);
                return (a.raca || "").toLowerCase().localeCompare((b.raca || "").toLowerCase());
            });
            var PL = { humano: "humanos", "tritão": "tritões", sereiano: "sereianos", gigante: "gigantes", mink: "minks", bucaneiro: "bucaneiros", lunariano: "lunarianos", oni: "onis", tontatta: "tontattas" };
            listC.forEach(function (x) {
                var r = (x.raca || "Humano").toLowerCase();
                if (num(x.quantidade) > 1 && PL[r]) r = PL[r];
                var pts = num(x.pontos), q = String(x.quantidade || "").replace(/\D/g, "");
                var qs = q ? fmt(parseInt(q, 10) || 0) : "0";
                c += pts === 0 ? "> " + qs + " " + r + "\n" : "> " + qs + " " + r + " [" + fmt(pts) + " pontos]\n";
            });
            c = c.trim();
        } else c = "> ";
        var listE = (i.npcsEspeciaisList || []).slice();
        if (listE.length) {
            var classes = function (x) {
                var mx = {};
                [x.classe, x.classe2, x.classe3, x.classe4, x.classe5].forEach(function (cl) {
                    var m = cl && cl.match(/(.+) (\d+)/);
                    if (m && (!mx[m[1]] || parseInt(m[2], 10) > mx[m[1]])) mx[m[1]] = parseInt(m[2], 10);
                });
                var s = Object.keys(mx).sort().map(function (b) {
                    var nm = nomeClasse(b + " " + mx[b], false);
                    return nm.indexOf(":") >= 0 ? nm.split(":").pop().trim() : nm;
                });
                return s.length ? s.join(" / ") : "Sem Classe";
            };
            [["Dominação", "𝐃𝐨𝐦𝐢𝐧𝐚𝐜̧𝐚̃𝐨"], ["Evento", "𝐄𝐯𝐞𝐧𝐭𝐨"], ["Extra-Narrada", "𝐄𝐱𝐭𝐫𝐚-𝐍𝐚𝐫𝐫𝐚𝐝𝐚"]].forEach(function (par) {
                var fil = listE.filter(function (x) { return x.origem === par[0]; });
                if (!fil.length) return;
                e += "➾ " + par[1] + "\n";
                fil.sort(function (a, b) {
                    if (num(a.pontos) !== num(b.pontos)) return num(b.pontos) - num(a.pontos);
                    return (a.nome || "").toLowerCase().localeCompare((b.nome || "").toLowerCase());
                });
                fil.forEach(function (x, idx) {
                    var pts = num(x.pontos), cs = classes(x), ds;
                    if (cs === "Sem Classe") ds = pts > 0 ? fmt(pts) + " pontos" : "";
                    else ds = pts > 0 ? cs + " - " + fmt(pts) + " pontos" : cs;
                    e += (idx + 1) + ". " + (x.nome || "Desconhecido") + (ds === "" ? "" : " [" + ds + "]") + "\n";
                });
            });
            e = e.trim();
        } else e = "> 🔒";
        return { c: c, e: e };
    }

    function blocoTecnicas(char, i) {
        var mapa = {};
        var minkEstilo = i.raca === "Mink" || (i.linhagem === "Charlotte" && i.raca2 === "Mink");
        if (minkEstilo) mapa.Electro = "Electro";
        if (M.temAkuma(i)) mapa.Akuma = i.akumaNome;
        [1, 2, 3, 4].forEach(function (k) {
            var st = i["estilo" + k];
            if (st && st !== "Nenhum") {
                var dn = st;
                if (st === "Freestyle") dn = i["freestyle" + k] && i["freestyle" + k].trim() !== "" ? i["freestyle" + k] : "Freestyle";
                mapa["estilo" + k] = dn;
            }
        });
        var tem = (char.tecnicasList || []).some(function (t) { return t.nome || t.desc || t.efeito; });
        var treinos = i.treinosAcumulados || 0;
        var rodape = "«▬▬▬▬▬▬  [ 𝙽𝚎𝚠 𝚂𝚎𝚊𝚜 𝙾𝙿 𝚁𝙿𝙶 ]  ▬▬▬▬▬▬»";
        if (!(tem || treinos > 0)) return { comRiscado: rodape, copia: rodape };
        var cab = "▬▬▬▬  [ 𝐓ᴇ́ᴄɴɪᴄᴀs ]  ▬▬▬▬\n\nTreinos Acumulados: " + fmt(treinos) + "\n\n";
        var ord = (char.tecnicasList || []).filter(function (t) { return t.nome || t.desc || t.efeito; });
        if (i.ordemTecnicas !== "manual") ord.sort(function (a, b) { return (a.nome || "").trim().toLowerCase().localeCompare((b.nome || "").trim().toLowerCase()); });
        var agr = {};
        ord.forEach(function (t) {
            var nome = "Sem Estilo";
            if (t.estilo) {
                if (mapa[t.estilo]) nome = mapa[t.estilo];
                else {
                    var fid = Object.keys(mapa).filter(function (k) { return mapa[k] === t.estilo; })[0];
                    if (fid) { nome = mapa[fid]; t.estilo = fid; }
                }
            }
            (agr[nome] = agr[nome] || []).push(t);
        });
        var chaves = Object.keys(agr).sort(function (a, b) {
            var aa = a === i.akumaNome, bb = b === i.akumaNome, as = a === "Sem Estilo", bs = b === "Sem Estilo";
            if (aa && !bb) return 1; if (!aa && bb) return -1;
            if (as && !bs) return 1; if (!as && bs) return -1;
            return a.localeCompare(b);
        });
        var ocultos = i.hiddenStyles || [];
        var out = cab, copia = cab;
        chaves.forEach(function (sk) {
            if (ocultos.indexOf(chaveEstilo(sk)) >= 0) return;
            var c1 = "", c2 = "";
            agr[sk].forEach(function (t) {
                if (i.hideNaoTreinadas && t.naoTreinada) return;
                if (i.showApenasNaoTreinadas && !t.naoTreinada) return;
                var u = t.naoTreinada ? "~" : "", uc = t.naoTreinada && !i.showApenasNaoTreinadas ? "~" : "";
                var a = "", b = "";
                if (t.nome && !i.hideTecNome) { a += "* " + u + t.nome + u + "\n"; b += "* " + uc + t.nome + uc + "\n"; }
                if (t.desc && !i.hideTecDesc) t.desc.split("\n").forEach(function (l) {
                    var x = l.trim(); if (x === "") return;
                    x = x.replace(/^>\s*/, ""); a += "> " + u + x + u + "\n"; b += "> " + uc + x + uc + "\n";
                });
                if (t.efeito && !i.hideTecEfeito) t.efeito.split("\n").forEach(function (l, idx) {
                    var x = l.trim(); if (x === "") return;
                    x = x.replace(/^>\s*/, "");
                    var pre = idx === 0 ? "Efeito: " : "";
                    a += "> " + u + pre + x + u + "\n"; b += "> " + uc + pre + x + uc + "\n";
                });
                if (a !== "") { c1 += a + "\n"; c2 += b + "\n"; }
            });
            if (c1 !== "") { out += "« " + sk + " »\n" + c1; copia += "« " + sk + " »\n" + c2; }
        });
        return { comRiscado: out + rodape, copia: copia + rodape };
    }

    function blocoOrganizacao(i, fem) {
        if (i.orgTipo === "Pirata" || i.orgTipo === "Caçador de Recompensa") {
            var label = i.orgTipo === "Pirata" ? (i.pirataStatus && i.pirataStatus !== "Normal" ? i.pirataStatus : "Pirata") : "Caçador de Recompensa";
            return "  : ᓩ _𝐎ʀɢᴀɴɪᴢᴀᴄ̧ᴀ̃ᴏ:_\n* " + label + (i.tripulacao && i.tripulacao.trim() !== "" ? ": " + i.tripulacao : "") + "\n";
        }
        if (i.orgTipo) {
            var p = i.patente || "";
            if (p !== "") p = D.patenteGenero[p] ? D.patenteGenero[p][fem ? "f" : "m"] : p;
            return "  : ᓩ _𝐎ʀɢᴀɴɪᴢᴀᴄ̧ᴀ̃ᴏ | 𝐏ᴀᴛᴇɴᴛᴇ | 𝐒ᴀʟᴀ́ʀɪᴏ:_\n* " + i.orgTipo + "\n* " + p + "\n* " + (i.salario ? "฿" + i.salario : "") + "\n";
        }
        return "  : ᓩ _𝐎ʀɢᴀɴɪᴢᴀᴄ̧ᴀ̃ᴏ:_\n> \n";
    }

    function inventario(i) {
        var linhas = [];
        if (i.inventario && i.inventario.trim() !== "") {
            linhas = i.inventario.split("\n").map(function (l) {
                var t = l.trim(); if (t === "") return "";
                return t.indexOf("*") === 0 ? t : "* " + t;
            }).filter(function (l) { return l !== ""; });
        }
        linhas = inventarioComItens(linhas, i);
        (i.naviosList || []).forEach(function (nv) {
            if (!nv.tipo) return;
            var nome = nv.tipo, g = "m", destr = false, hpStr = "";
            if (nv.tipo === "Personalizado") {
                nome = nv.nomeCustom || "Navio Personalizado";
                var ha = parseInt(nv.hpAtual, 10) || 0, hm = parseInt(nv.hpMax, 10) || 0;
                if (ha <= 0 && hm > 0) destr = true;
                if (hm > 0) hpStr = " [" + ha + "/" + hm + "]";
                if (nome.trim().toLowerCase().slice(-1) === "a") g = "f";
            } else if (D.navios[nv.tipo]) {
                g = D.navios[nv.tipo].gender;
                var hmx = D.navios[nv.tipo].hp;
                if (hmx !== null) {
                    var hat = parseInt(nv.hpAtual, 10); if (isNaN(hat)) hat = hmx;
                    if (hat <= 0) destr = true;
                    hpStr = " [" + hat + "/" + hmx + "]";
                }
            }
            if (destr) { nome = nome + " Destruíd" + (g === "f" ? "a" : "o"); hpStr = ""; }
            linhas.push("* " + nome + hpStr);
        });
        var cheias = linhas.filter(function (l) { return l !== "* " && l !== "*"; });
        while (cheias.length < 3) cheias.push("* ");
        return cheias.join("\n");
    }

    function blocoHabilidades(i, R) {
        var hs = (i.habilidadesExclusivas || []).slice();
        if (!hs.length) return "";
        var fem = R.fem;
        hs.sort(function (a, b) { return M.nomeHabilidade(a, fem).toLowerCase().localeCompare(M.nomeHabilidade(b, fem).toLowerCase()); });
        var o = hs.length === 1 ? "  : ᓩ _𝐇ᴀʙɪʟɪᴅᴀᴅᴇ 𝐔́ɴɪᴄᴀ:_\n" : "  : ᓩ _𝐇ᴀʙɪʟɪᴅᴀᴅᴇꜱ 𝐔́ɴɪᴄᴀꜱ:_\n";
        var mand = M.habilidadesObrigatorias(i, R.ln);
        hs.forEach(function (h) {
            var lin = (D.habilidadesLinhagem[R.ln] || []).indexOf(h) >= 0;
            var rac = !lin && mand.indexOf(h) >= 0;
            var spec = lin ? " _*(Linhagem)*_" : rac ? " _*(Raça Exclusiva)*_" : "";
            var desc = descHab(h, R.totalBase, i);
            o += "> " + M.nomeHabilidade(h, fem) + (desc ? ": " + desc : "") + spec + "\n";
        });
        return o + "\n";
    }

    function alcunhaTexto(i) {
        if (!i.alcunhasList || !i.alcunhasList.length) return "🔒";
        var a = i.alcunhasList.filter(function (x) { return x.nome === i.alcunhaAtiva; })[0] || i.alcunhasList[0];
        if (a && a.buffs && a.buffs.length) {
            var g = { "": [] }, ordem = [];
            a.buffs.forEach(function (b) {
                var c = b.cond && b.cond.trim() !== "" ? b.cond.trim() : "";
                if (!g[c]) { g[c] = []; ordem.push(c); }
                g[c].push(b);
            });
            var lin = [g[""].length ? a.nome + " " + textoBuffs(g[""]) : a.nome];
            ordem.forEach(function (c) { if (c !== "") lin.push("> - Quando '" + c + "': " + textoBuffs(g[c])); });
            return lin.join("\n");
        }
        return a ? a.nome : "";
    }

    function gerar(char, docId, opt) {
        opt = opt || {};
        var i = char.info, ehNPC = !!char.isNPC;
        var R = opt.R || M.calcular(char, opt);
        var fem = R.fem;
        var tf = R.totalFinal;
        var sp = ["Nico", "Tom", "Vega"].indexOf(i.linhagem) >= 0;

        var histPersOut = "";
        if (!i.hidePersonality) histPersOut += "\n  : ᓩ _𝐏ᴇʀsᴏɴᴀʟɪᴅᴀᴅᴇ:_\n" + histPers(i.personalidade) + "\n";
        if (!i.hideHistoria) histPersOut += "\n  : ᓩ _𝐇ɪsᴛᴏ́ʀɪᴀ:_\n" + histPers(i.historia) + "\n";
        var sexoGenero = "";
        if (!i.hideSexo) sexoGenero += "\n  : ᓩ _𝐒ᴇxᴏ:_\n> " + (i.sexo || "") + "\n";
        if (!i.hideGenero) sexoGenero += "\n  : ᓩ _𝐆ᴇ̂ɴᴇʀᴏ:_\n> " + (i.genero || "") + "\n";

        var attr = blocoAtributos(char, R, i);
        var npcs = blocoNpcs(i);
        var tec = blocoTecnicas(char, i);
        var org = blocoOrganizacao(i, fem);

        var estilos = "";
        if (i.raca === "Mink" || (i.linhagem === "Charlotte" && i.raca2 === "Mink")) estilos += "* Electro\n";
        function fe(k) {
            var st = i["estilo" + k];
            if (!st || st === "Nenhum") return null;
            if (st === "Freestyle") return i["freestyle" + k] && i["freestyle" + k].trim() !== "" ? "Freestyle: " + i["freestyle" + k] : "Freestyle";
            return nomeEstilo(i, k);
        }
        estilos += "* " + (fe(1) || "𝙲𝚕𝚊𝚜𝚜𝚎") + "\n";
        estilos += "* " + (fe(2) || "𝙸𝚗𝚒𝚌𝚒𝚊𝚕") + "\n";
        estilos += tf >= 5000 ? "* " + (fe(3) || "(Vazio)") + "\n" : "* 🔒 (Libera com 5.000)\n";
        estilos += tf >= 10000 ? "* " + (fe(4) || "(Vazio)") + "\n" : "* 🔒 (Libera com 10.000)\n";

        var c1 = i.classe ? nomeClasse(i.classe, fem) : "𝙸𝚗𝚒𝚌𝚒𝚊𝚕";
        var c2 = i.classe2 ? nomeClasse(i.classe2, fem) : sp ? "𝙸𝚗𝚒𝚌𝚒𝚊𝚕" : "5.000";
        var c3 = i.classe3 ? nomeClasse(i.classe3, fem) : "10.000";
        var c4 = i.classe4 ? nomeClasse(i.classe4, fem) : sp ? "15.000" : "20.000";
        var c5 = i.classe5 ? classe5(i.classe5, i.tituloClasse5, fem) : sp ? "30.000" : "35.000";
        var extras = "";
        if (M.classeDominada(i)) extras = M.CLASSES_EXTRAS.map(function (s, idx) {
            var ex = i[s.id] ? nomeClasse(i[s.id] + " " + (idx + 1), fem) : "Classe " + (6 + idx);
            return "\n" + (6 + idx) + ". *" + ex + "*";
        }).join("");

        var raca = ehNPC && i.raca === "Outra" ? (i.racaNomeCustom || "Raça Custom") : (racaTexto(i.raca, i.animal, fem) || "");
        if (i.linhagem === "Charlotte") raca += " / " + (ehNPC && i.raca2 === "Outra" ? (i.racaNomeCustom2 || "2ª Raça Custom") : (racaTexto(i.raca2, i.animal2, fem) || ""));
        raca = (raca + rotuloCiborgue(i)).trim();
        var dispLin = "Nenhuma";
        if (i.linhagem === "Outra" && ehNPC) dispLin = i.linhagemNomeCustom || "Linhagem Customizada";
        else if (i.linhagem) dispLin = i.linhagem.replace("Tenryūbito: Família ", "");
        var temLin = i.linhagem && i.linhagem !== "Nenhuma";
        var racaLinha = (!i.raca && !temLin) ? "" : (temLin ? (raca ? raca + " | " : " | ") + dispLin : raca);

        var recompensa = "";
        if (i.orgTipo === "Pirata" && i.pirataStatus === "Shichibukai") {
            if (i.recompensaTravada) recompensa = "\n  : ᓩ _𝐑ᴇᴄᴏᴍᴘᴇɴsᴀ 𝐓ʀᴀᴠᴀᴅᴀ:_\n> ~฿" + fmt(i.recompensaTravada) + "~\n";
        } else if (i.recompensa) {
            var pir = i.orgTipo === "Pirata" || i.orgTipo === "Vanguarda Popular Revolucionária";
            var v = "฿" + fmt(i.recompensa);
            recompensa = "\n  : ᓩ _" + (pir ? "𝐑ᴇᴄᴏᴍᴘᴇɴsᴀ" : "𝐑ᴇᴄᴏᴍᴘᴇɴsᴀ 𝐏ᴏᴛᴇɴᴄɪᴀʟ") + ":_\n> " + (pir ? v : "~" + v + "~") + "\n";
        }
        var berries = !ehNPC || (i.berries && i.berries > 0) ? "\n : ᓩ _𝐁ᴇʀʀɪᴇs:_\n> " + (i.berries ? "฿" + fmt(i.berries) : "฿0") + "\n" : "";
        var npcsTxt = "";
        if (i.npcsComunsList && i.npcsComunsList.length) npcsTxt += "\n  : ᓩ _𝐍𝐏𝐂s ᴄᴏᴍᴜɴꜱ:_\n" + npcs.c + "\n";
        if (i.npcsEspeciaisList && i.npcsEspeciaisList.length) npcsTxt += "\n  : ᓩ _𝐍𝐏𝐂s ᴇꜱᴘᴇᴄɪᴀɪꜱ:_\n" + npcs.e + "\n";

        var alCont = NS.motor.aliadoContagiante(i);
        var extraAp = "";
        if (!i.recrutadoPor || i.recrutadoPor.trim() === "") extraAp += ""; else extraAp += "\n\n  : ᓩ _𝐑ᴇᴄʀᴜᴛᴀᴅᴏ ᴘᴏʀ:_\n> " + i.recrutadoPor;
        if (i.apadrinhado === true && i.padrinhoNome && i.padrinhoNome.trim() !== "") extraAp += "\n\n  : ᓩ _" + tituloDiscipulo(i) + ":_\n> " + i.padrinhoNome;
        if (!(docId === "NPCS" || docId === "NPCI")) extraAp += "\n\n  : ᓩ _𝐈ᴅ:_\n> " + (docId || "");
        if (alCont) extraAp += "\n\n  : ᓩ _𝐀ʟɪᴀᴅᴏs ᴄᴏᴍ 𝐄sᴘɪ́ʀɪᴛᴏ 𝐂ᴏɴᴛᴀɢɪᴀɴᴛᴇ:_\n> " + "Sim, " + alCont.nome;

        var out =
            "*Nᴇᴡ sᴇᴀs*\n" +
            "— ロールプレイングゲーム - 𝚁𝙿𝙶 [𝙾𝙽𝙴 𝙿𝙸𝙴𝙲𝙴]\n" +
            "     — 新しい海 - 𝙽𝚎𝚠 𝚂𝚎𝚊𝚜 ~*ɴꜱ*~\n" +
            "                          " + (ehNPC ? "ᖴIᑕᕼᗩ ᗞᕮ ᘉᑭᑕ" : "ᖴIᑕᕼᗩ") + "\n" +
            SEP + "\n" +
            "  : ᓩ _𝐍ᴏᴍᴇ:_\n> " + (char.name || "") + "\n\n" +
            "  : ᓩ _𝐀ʟᴄᴜɴʜᴀ:_\n> " + alcunhaTexto(i) + "\n" +
            recompensa + "\n" +
            "  : ᓩ _𝐀ʟᴛᴜʀᴀ:_\n> " + (i.altura || "") + "\n\n" +
            "  : ᓩ _𝐈ᴅᴀᴅᴇ:_\n> " + (i.idade || "(Mínimo: 15)") + "\n\n" +
            "  : ᓩ _" + (temLin || !i.raca ? "𝐑ᴀᴄ̧ᴀ | 𝐋ɪɴʜᴀɢᴇᴍ" : "𝐑ᴀᴄ̧ᴀ") + ":_\n> " + racaLinha + "\n" +
            sexoGenero + "\n" +
            "  : ᓩ _𝐒ᴀɴɢᴜᴇ:_\n> " + (i.sangue || "") + "\n" +
            histPersOut + "\n" +
            "  : ᓩ _𝐀ᴘᴀʀᴇ̂ɴᴄɪᴀ:_\n> " + (i.aparencia || "") + extraAp + "\n\n" +
            "  : ᓩ _𝐍ᴀᴄɪᴏɴᴀʟɪᴅᴀᴅᴇ:_\n> " + (i.nacionalidade || "Desconhecida") + "\n\n" +
            "  : ᓩ _𝐋ᴏᴄᴀʟɪᴢᴀᴄ̧ᴀ̃ᴏ ᴀᴛᴜᴀʟ:_\n> " + (i.localizacao || "(Local presente no mapa do RPG)") + "\n\n" +
            "▬▬▬▬▬▬▬▬▬▬▬▬\n\n" +
            "  : ᓩ _Cʟᴀssᴇ(s):_\n1. *" + c1 + "*\n2. *" + c2 + "*\n3. *" + c3 + "*\n4. *" + c4 + "*\n5. *" + c5 + "*" + extras + "\n\n" +
            org + "\n" +
            "  : ᓩ _𝐄sᴛɪʟᴏs ᴅᴇ ʟᴜᴛᴀ:_\n" + estilos.replace(/\n$/, "") + "\n" +
            berries + npcsTxt + "\n" +
            "> _𝐈ɴᴠᴇɴᴛᴀ́ʀɪᴏ:_\n" + inventario(i) + "\n\n" +
            blocoHabilidades(i, R) + "  : ᓩ _𝐀ᴋᴜᴍᴀ ɴᴏ ᴍɪ:_\n> " + (i.akumaNome || "🔒") + "\n\n" +
            "▬▬▬▬  [ 𝐒ᴛᴀᴛᴜs ]  ▬▬▬▬\n" +
            "HP: " + fmt(i.hpAtual) + " / " + fmt(R.hpTotal) + "\n\n" +
            "↠  *𝐀ᴛʀɪʙᴜᴛᴏs*\n* Base: " + fmt(R.totalBase) + "\n* Total: " + fmt(tf) + "\n\n" +
            attr + tec.comRiscado;

        var atributos = ("▬▬▬▬  [ 𝐒ᴛᴀᴛᴜs ]  ▬▬▬▬\nHP: " + fmt(i.hpAtual) + " / " + fmt(R.hpTotal) + "\n\n↠  *𝐀ᴛʀɪʙᴜᴛᴏs*\n* Base: " +
            fmt(R.totalBase) + "\n* Total: " + fmt(tf) + "\n\n" + attr).trim();
        return {
            ficha: out.replace(tec.comRiscado, tec.copia).trim(),
            tela: out.trim(),
            atributos: atributos,
            tecnicas: tec.copia.trim(),
            log: textoLog(char.logList),
            R: R,
        };
    }
    function textoLog(lista, ultimas) {
        var l = lista || [];
        if (ultimas) l = l.slice(-ultimas);
        var t = "*Log de Atualizações:*" + SEP + "\n";
        l.forEach(function (e) {
            if (e.titulo || e.conteudo) {
                if (e.titulo) t += "> " + e.titulo + "\n";
                if (e.conteudo) t += e.conteudo + "\n";
                t += "\n";
            }
        });
        return t.trim();
    }

    NS.texto = { gerar: gerar, textoLog: textoLog, textoBuffs: textoBuffs, NOMES_BUFF: NOMES_BUFF, nomeClasse: nomeClasse, nomeClasseBase: nomeClasseBase,
        racaTexto: racaTexto, descHab: descHab, itensAtivos: itensAtivos, sc: sc, nomeEstilo: nomeEstilo, chaveEstilo: chaveEstilo };
})();
(function () {
    "use strict";
    var NS = (window.NSF = window.NSF || {});

    var CONFIG = {
        apiKey: "AIzaSyDG9zDcphqyTfXXZBWc0-uRV74eeie_tEE",
        authDomain: "new-seas.firebaseapp.com",
        projectId: "new-seas",
        storageBucket: "new-seas.firebasestorage.app",
        messagingSenderId: "551983006255",
        appId: "1:551983006255:web:29dae15ad04dabff7afcda",
    };
    var COLECAO = "fichas_op";
    var SDK = [
        "https://www.gstatic.com/firebasejs/10.8.0/firebase-app-compat.js",
        "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore-compat.js",
    ];
    var SENHA_ADM = "Ben10";
    var SENHA_NPCS = "ventilador";
    var IDS_ESPECIAIS = ["NPCS", "NPCI"];

    var db = null, iniciando = null;

    function carregarScript(url) {
        return new Promise(function (ok, erro) {
            var s = document.createElement("script");
            s.src = url; s.async = false; s.onload = ok;
            s.onerror = function () { erro(new Error("Não foi possível carregar " + url)); };
            document.head.appendChild(s);
        });
    }
    function iniciar(dbExistente) {
        if (db) return Promise.resolve(db);
        if (dbExistente) { db = dbExistente; return Promise.resolve(db); }
        if (iniciando) return iniciando;
        iniciando = (async function () {
            if (!(window.firebase && window.firebase.firestore)) {
                for (var k = 0; k < SDK.length; k++) await carregarScript(SDK[k]);
            }
            var nome = "ficha-automatica";
            var app = firebase.apps.filter(function (a) { return a.name === nome; })[0] || firebase.initializeApp(CONFIG, nome);
            db = app.firestore();
            return db;
        })();
        iniciando.catch(function () { iniciando = null; });
        return iniciando;
    }
    function ref(id) { return db.collection(COLECAO).doc(id); }

    function igual(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
    function mesclar(original, atual, servidor) {
        if (atual === null || typeof atual !== "object") return atual;
        if (Array.isArray(atual)) {
            var r = [];
            for (var k = 0; k < atual.length; k++) r[k] = mesclar(original ? original[k] : undefined, atual[k], servidor ? servidor[k] : undefined);
            if (servidor && original && servidor.length > original.length) for (var j = original.length; j < servidor.length; j++) r.push(servidor[j]);
            return r;
        }
        var res = Object.assign({}, servidor);
        for (var key in atual) {
            var o = original ? original[key] : undefined, s = servidor ? servidor[key] : undefined;
            if (!igual(o, atual[key])) res[key] = mesclar(o, atual[key], s);
            else if (s !== undefined) res[key] = s;
        }
        if (original) for (var key2 in original) if (!(key2 in atual)) delete res[key2];
        return res;
    }

    async function ler(id) {
        await iniciar();
        var snap = await ref(id).get();
        return snap.exists ? { existe: true, dados: snap.data() } : { existe: false, dados: null };
    }
    async function salvar(id, atual, ultimoSincronizado) {
        await iniciar();
        return db.runTransaction(async function (t) {
            var snap = await t.get(ref(id));
            var novo;
            if (snap.exists && ultimoSincronizado) {
                var srv = snap.data();
                novo = mesclar(ultimoSincronizado, atual, srv);
                novo.password = atual.password !== undefined ? atual.password : srv.password;
            } else novo = atual;
            t.set(ref(id), novo);
            return novo;
        });
    }
    async function criar(id, dados) { await iniciar(); await ref(id).set(dados); }
    async function apagar(id) { await iniciar(); await ref(id).delete(); }
    async function existe(id) { await iniciar(); return (await ref(id).get()).exists; }

    async function mudarId(antigo, novo) {
        await iniciar();
        var a = await ref(antigo).get();
        if (!a.exists) throw new Error("A ficha de origem não existe mais.");
        await ref(novo).set(a.data());
        var b = await ref("BACKUP-" + antigo).get();
        if (b.exists) { await ref("BACKUP-" + novo).set(b.data()); await ref("BACKUP-" + antigo).delete(); }
        await ref(antigo).delete();
    }
    async function lerBackup(id) {
        await iniciar();
        var s = await ref("BACKUP-" + id).get();
        return s.exists ? s.data() : null;
    }
    async function salvarBackup(id, dados, senhaBackup) {
        await iniciar();
        var c = JSON.parse(JSON.stringify(dados));
        delete c.saveMode;
        c.backupPassword = senhaBackup;
        await ref("BACKUP-" + id).set(c);
    }

    function rankingPronto(c) { return !!(c && c.ranking && c.ranking.v === NS.motor.RANKING_VERSAO); }
    function calcularRankingNoDocumento(dados, especial) {
        var copia = JSON.parse(JSON.stringify(dados));
        var alterados = 0, falhas = 0;
        (copia.pcs || []).forEach(function (pc, p) {
            var orig = dados.pcs && dados.pcs[p];
            if (!pc || !orig) return;
            var alvos = [[pc.pc, orig.pc]];
            (pc.npcs || []).forEach(function (n, k) { alvos.push([n, (orig.npcs || [])[k]]); });
            alvos.forEach(function (par) {
                var c = par[0], o = par[1];
                if (!c || !o || rankingPronto(o)) return;
                try {
                    NS.motor.normalizar(c, { superAdmin: !!especial });
                    if (rankingPronto(c)) { o.ranking = JSON.parse(JSON.stringify(c.ranking)); alterados++; } else falhas++;
                } catch (e) { console.error("Ranking: personagem não calculado", e); falhas++; }
            });
        });
        return { alterados: alterados, falhas: falhas };
    }
    async function atualizarRankings(ids, aoProgredir) {
        await iniciar();
        var resultado = { atualizados: [], semMudanca: [], falhas: [], semCalculo: 0 };
        var fila = Array.from(new Set(ids || [])), total = fila.length, feitos = 0;
        async function trabalhador() {
            while (fila.length) {
                var id = fila.shift();
                try {
                    var r = await db.runTransaction(async function (t) {
                        var snap = await t.get(ref(id));
                        if (!snap.exists) return { estado: "inexistente" };
                        var dados = snap.data();
                        var calc = calcularRankingNoDocumento(dados, IDS_ESPECIAIS.indexOf(id) >= 0);
                        if (calc.alterados > 0) t.update(ref(id), { pcs: dados.pcs });
                        return { estado: calc.alterados > 0 ? "atualizado" : "semMudanca", dados: dados, falhas: calc.falhas };
                    });
                    if (r.estado === "atualizado") resultado.atualizados.push({ id: id, dados: r.dados, falhas: r.falhas || 0 });
                    else if (r.estado === "semMudanca") resultado.semMudanca.push({ id: id, dados: r.dados, falhas: r.falhas || 0 });
                    resultado.semCalculo += r.falhas || 0;
                } catch (e) {
                    console.error("Ranking: ficha " + id + " não atualizada", e);
                    resultado.falhas.push({ id: id, erro: (e && e.message) || String(e) });
                }
                feitos++;
                if (typeof aoProgredir === "function") { try { aoProgredir(feitos, total); } catch (e2) {  } }
            }
        }
        await Promise.all([trabalhador(), trabalhador(), trabalhador(), trabalhador()]);
        return resultado;
    }

    NS.nuvem = {
        COLECAO: COLECAO, SENHA_ADM: SENHA_ADM, SENHA_NPCS: SENHA_NPCS, IDS_ESPECIAIS: IDS_ESPECIAIS,
        iniciar: iniciar, ler: ler, salvar: salvar, criar: criar, apagar: apagar, existe: existe, mudarId: mudarId,
        lerBackup: lerBackup, salvarBackup: salvarBackup, mesclar: mesclar,
        atualizarRankings: atualizarRankings, calcularRankingNoDocumento: calcularRankingNoDocumento,
    };
})();
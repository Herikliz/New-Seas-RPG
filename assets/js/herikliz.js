const HERIKLIZ_LIBERADO = false;

(function () {
    'use strict';

    const painel = document.getElementById('container-coisas-guardadas-herikliz');
    if (!painel) return;

    const FIREBASE_CONFIG = {
        apiKey: 'AIzaSyDG9zDcphqyTfXXZBWc0-uRV74eeie_tEE',
        authDomain: 'new-seas.firebaseapp.com',
        projectId: 'new-seas',
        storageBucket: 'new-seas.firebasestorage.app',
        messagingSenderId: '551983006255',
        appId: '1:551983006255:web:29dae15ad04dabff7afcda',
    };
    const COLECAO = 'fichas_op';
    const SDK = [
        'https://www.gstatic.com/firebasejs/10.8.0/firebase-app-compat.js',
        'https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore-compat.js',
    ];
    const IDS_ESPECIAIS = ['NPCS', 'NPCI'];
    const MAX_LINHAS = 300;

    const $ = (id) => document.getElementById(id);
    const el = {
        form: $('hk-form'),
        tipo: $('hk-tipo'), campo: $('hk-campo'), localizar: $('hk-localizar'), substituir: $('hk-substituir'),
        especiais: $('hk-especiais'),
        btnLocalizar: $('hk-btn-localizar'), btnSubstituir: $('hk-btn-substituir'),
        status: $('hk-status'), resultado: $('hk-resultado'), resumo: $('hk-resumo'), lista: $('hk-lista'),
    };

    if (!HERIKLIZ_LIBERADO) {
        painel.remove();
        return;
    }
    const seletor = document.getElementById('select-coisas-guardadas');
    if (seletor && !seletor.querySelector('option[value="herikliz"]')) {
        const opcao = document.createElement('option');
        opcao.value = 'herikliz';
        opcao.textContent = 'Herikliz';
        seletor.appendChild(opcao);
    }
    if (el.form) el.form.style.display = 'block';

    let db = null;
    let ocupado = false;
    let busca = null;

    
    function mostrarStatus(texto, tipo) {
        el.status.textContent = texto || '';
        el.status.className = 'rk-status' + (tipo ? ' rk-' + tipo : '');
        el.status.style.display = texto ? 'block' : 'none';
    }

    function nomeDoCampo() {
        if (el.tipo && el.tipo.value !== 'outro') return el.tipo.options[el.tipo.selectedIndex].textContent;
        return el.campo.value.trim();
    }

    function invalidarBusca() {
        busca = null;
        el.btnSubstituir.disabled = true;
        el.resultado.style.display = 'none';
    }

    function carregarScript(url) {
        return new Promise((ok, erro) => {
            const s = document.createElement('script');
            s.src = url;
            s.onload = ok;
            s.onerror = () => erro(new Error('Não foi possível carregar o Firebase (' + url + ').'));
            document.head.appendChild(s);
        });
    }

    async function garantirBanco() {
        if (db) return db;
        if (!(window.firebase && window.firebase.firestore)) {
            for (const url of SDK) await carregarScript(url);
        }
        const nome = 'herikliz';
        const app = firebase.apps.find((a) => a.name === nome) || firebase.initializeApp(FIREBASE_CONFIG, nome);
        db = app.firestore();
        return db;
    }

    function mensagemDeErro(e) {
        if (e && e.code === 'permission-denied') return 'O Firebase não permitiu a operação (regras de segurança do Firestore).';
        return (e && e.message) || 'Erro desconhecido ao falar com o Firebase.';
    }

    
    function valorDoCampo() {
        if (el.tipo && el.tipo.value !== 'outro') return el.tipo.value;
        return el.campo.value.trim();
    }

    function interpretarCampo(texto) {
        const lista = String(texto || '').split(',').map((x) => x.trim()).filter(Boolean);
        if (!lista.length) return { erro: 'Escolha o que trocar.' };
        const saida = [];
        for (const t of lista) {
            const caminhos = /[.\[]/.test(t) ? [t] : ['info.' + t, t];
            for (const c of caminhos) {
                const segs = [];
                for (const parte of c.split('.')) {
                    const m = /^([A-Za-z0-9_$-]+)((?:\[\])*)$/.exec(parte);
                    if (!m) return { erro: 'Campo inválido: "' + t + '". Use letras/números, pontos e [] (ex.: info.alcunhasList[].nome).' };
                    if (m[1] === '__proto__' || m[1] === 'constructor' || m[1] === 'prototype') return { erro: 'Campo não permitido.' };
                    segs.push(m[1]);
                    for (let i = 0; i < m[2].length / 2; i++) segs.push('[]');
                }
                saida.push({ texto: c, segs });
            }
        }
        return { caminhos: saida };
    }

    function percorrer(no, segs, i, cb) {
        if (no === null || typeof no !== 'object') return;
        const s = segs[i];
        const ultimo = i === segs.length - 1;
        if (s === '[]') {
            if (!Array.isArray(no)) return;
            if (ultimo) return;
            no.forEach((x) => percorrer(x, segs, i + 1, cb));
            return;
        }
        if (Array.isArray(no) || !Object.prototype.hasOwnProperty.call(no, s)) return;
        if (ultimo) cb(no, s);
        else percorrer(no[s], segs, i + 1, cb);
    }

    function personagens(dados) {
        const saida = [];
        ((dados && dados.pcs) || []).forEach((p) => {
            if (!p) return;
            if (p.pc && typeof p.pc === 'object') saida.push(p.pc);
            (p.npcs || []).forEach((n) => { if (n && typeof n === 'object') saida.push(n); });
        });
        return saida;
    }

    function caminhosExtras(caminhos) {
        const ehAlcunha = caminhos.some((c) => c.texto === 'info.alcunhaAtiva' || c.texto === 'alcunhaAtiva');
        return ehAlcunha ? [{ texto: 'info.alcunhasList[].nome', segs: ['info', 'alcunhasList', '[]', 'nome'] }] : [];
    }

    function varrer(dados, caminhos, procurado, trocar) {
        const achados = [];
        const todos = caminhos.concat(caminhosExtras(caminhos));
        personagens(dados).forEach((c) => {
            todos.forEach((cam) => {
                percorrer(c, cam.segs, 0, (obj, chave) => {
                    if (typeof obj[chave] === 'string' && obj[chave] === procurado) {
                        achados.push({ personagem: String(c.name || '(sem nome)'), caminho: cam.texto });
                        if (trocar !== null) obj[chave] = trocar;
                    }
                });
            });
        });
        return achados;
    }

    
    async function lerDocumentos(incluirEspeciais) {
        const banco = await garantirBanco();
        const idDoc = firebase.firestore.FieldPath.documentId();
        const snap = await banco.collection(COLECAO).where(idDoc, '>=', '0').where(idDoc, '<', ':').get();
        const docs = new Map();
        snap.forEach((d) => docs.set(d.id, d.data()));
        if (incluirEspeciais) {
            for (const id of IDS_ESPECIAIS) {
                const d = await banco.collection(COLECAO).doc(id).get();
                if (d.exists) docs.set(id, d.data());
            }
        }
        return docs;
    }

    function lerCampos() {
        const interp = interpretarCampo(valorDoCampo());
        if (interp.erro) { mostrarStatus(interp.erro, 'erro'); return null; }
        const procurado = el.localizar.value;
        const trocar = el.substituir.value;
        if (procurado === '') { mostrarStatus('Escreva o texto a localizar.', 'erro'); return null; }
        if (procurado === trocar) { mostrarStatus('"Localizar" e "Substituir" são iguais; não há o que trocar.', 'erro'); return null; }
        return { caminhos: interp.caminhos, procurado, trocar };
    }

    
    async function localizar() {
        if (ocupado) return;
        const c = lerCampos();
        if (!c) return;
        ocupado = true;
        invalidarBusca();
        el.btnLocalizar.disabled = true;
        mostrarStatus('Lendo as fichas...', 'info');
        try {
            const docs = await lerDocumentos(el.especiais.checked);
            const afetados = new Map();
            const linhas = [];
            let total = 0;
            docs.forEach((dados, id) => {
                const ach = varrer(JSON.parse(JSON.stringify(dados)), c.caminhos, c.procurado, null);
                if (!ach.length) return;
                afetados.set(id, dados);
                total += ach.length;
                ach.forEach((a) => linhas.push({ id, ...a }));
            });
            busca = { campo: valorDoCampo(), localizar: c.procurado, substituir: c.trocar, caminhos: c.caminhos, docs: afetados, total };
            desenharResultado(docs.size, linhas);
            if (total === 0) {
                mostrarStatus('Nenhuma ocorrência encontrada em ' + docs.size + ' fichas lidas. Confira o campo e a escrita (precisa ser exatamente igual).', 'aviso');
            } else {
                mostrarStatus(total + ' ocorrência(s) em ' + afetados.size + ' ficha(s). Nada foi alterado ainda. Se estiver certo, clique em "Substituir".', 'ok');
                el.btnSubstituir.disabled = false;
            }
        } catch (e) {
            console.error('Herikliz', e);
            mostrarStatus(mensagemDeErro(e), 'erro');
        } finally {
            ocupado = false;
            el.btnLocalizar.disabled = false;
        }
    }

    function desenharResultado(lidas, linhas) {
        el.lista.textContent = '';
        el.resumo.textContent = lidas + ' fichas lidas · ' + linhas.length + ' ocorrência(s)';
        linhas.slice(0, MAX_LINHAS).forEach((l) => {
            const li = document.createElement('li');
            li.className = 'rk-item';
            const centro = document.createElement('div');
            centro.className = 'rk-centro';
            const nome = document.createElement('div');
            nome.className = 'rk-nome';
            const forte = document.createElement('strong');
            forte.textContent = l.personagem;
            const id = document.createElement('span');
            id.className = 'rk-id';
            id.textContent = l.id;
            nome.append(forte, id);
            const det = document.createElement('div');
            det.className = 'rk-detalhe';
            det.textContent = l.caminho;
            centro.append(nome, det);
            li.appendChild(centro);
            el.lista.appendChild(li);
        });
        if (linhas.length > MAX_LINHAS) {
            const li = document.createElement('li');
            li.className = 'rk-detalhe';
            li.textContent = '... e mais ' + (linhas.length - MAX_LINHAS) + ' ocorrência(s) (todas serão trocadas).';
            el.lista.appendChild(li);
        }
        el.resultado.style.display = linhas.length || lidas ? 'block' : 'none';
    }

    
    function baixarBackup(docs) {
        const objeto = {};
        docs.forEach((dados, id) => { objeto[id] = dados; });
        const pad = (n) => String(n).padStart(2, '0');
        const d = new Date();
        const nome = 'herikliz-backup-' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + '-' + pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds()) + '.json';
        const blob = new Blob([JSON.stringify(objeto, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = nome;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 5000);
        return nome;
    }

    async function substituir() {
        if (ocupado || !busca || !busca.total) return;
        if (el.localizar.value !== busca.localizar || el.substituir.value !== busca.substituir || valorDoCampo() !== busca.campo) {
            invalidarBusca();
            mostrarStatus('Os campos mudaram depois do "Localizar". Clique em "Localizar" de novo.', 'aviso');
            return;
        }
        const pergunta = 'Trocar "' + busca.localizar + '" por "' + busca.substituir + '" em "' + nomeDoCampo() + '"?\n\n' +
            busca.total + ' ocorrência(s) em ' + busca.docs.size + ' ficha(s) (' + busca.docs.size + ' gravações no Firebase).\n' +
            'Um arquivo de backup será baixado antes. Isso não pode ser desfeito pelo site.';
        if (!window.confirm(pergunta)) return;

        ocupado = true;
        el.btnLocalizar.disabled = true;
        el.btnSubstituir.disabled = true;
        const alvo = busca;
        try {
            const arquivo = baixarBackup(alvo.docs);
            mostrarStatus('Backup baixado (' + arquivo + '). Gravando...', 'info');
            const banco = await garantirBanco();
            const fila = Array.from(alvo.docs.keys());
            const total = fila.length;
            let feitos = 0, trocadas = 0, fichasAlteradas = 0, semMais = 0;
            const falhas = [];
            const trabalhador = async () => {
                while (fila.length) {
                    const id = fila.shift();
                    try {
                        const ref = banco.collection(COLECAO).doc(id);
                        const r = await banco.runTransaction(async (t) => {
                            const snap = await t.get(ref);
                            if (!snap.exists) return 0;
                            const dados = snap.data();
                            const n = varrer(dados, alvo.caminhos, alvo.localizar, alvo.substituir).length;
                            if (n > 0) t.update(ref, { pcs: dados.pcs });
                            return n;
                        });
                        if (r > 0) { trocadas += r; fichasAlteradas++; } else semMais++;
                    } catch (e) {
                        console.error('Herikliz: ficha ' + id + ' não alterada', e);
                        falhas.push(id + ' (' + mensagemDeErro(e) + ')');
                    }
                    feitos++;
                    mostrarStatus('Gravando... ' + feitos + ' de ' + total, 'info');
                }
            };
            await Promise.all([trabalhador(), trabalhador(), trabalhador()]);
            let msg = trocadas + ' ocorrência(s) trocada(s) em ' + fichasAlteradas + ' ficha(s).';
            if (semMais) msg += ' ' + semMais + ' ficha(s) já não tinham mais o texto (alguém pode ter alterado nesse meio tempo).';
            if (falhas.length) {
                msg += ' NÃO foram alteradas: ' + falhas.join('; ') + '. Use "Localizar" e "Substituir" de novo para tentar só essas.';
                mostrarStatus(msg, 'aviso');
            } else {
                mostrarStatus(msg + ' Backup: ' + arquivo + '.', 'ok');
            }
        } catch (e) {
            console.error('Herikliz', e);
            mostrarStatus(mensagemDeErro(e), 'erro');
        } finally {
            invalidarBusca();
            ocupado = false;
            el.btnLocalizar.disabled = false;
        }
    }

    
    [el.tipo, el.campo, el.localizar, el.substituir, el.especiais].forEach((x) => {
        if (x) x.addEventListener('input', invalidarBusca);
    });
    if (el.tipo) {
        el.tipo.addEventListener('change', () => {
            const livre = el.tipo.value === 'outro';
            el.campo.style.display = livre ? 'block' : 'none';
            if (livre) el.campo.focus();
        });
    }
    [el.localizar, el.substituir, el.campo].forEach((x) => {
        if (x) x.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); localizar(); } });
    });
    if (el.btnLocalizar) el.btnLocalizar.addEventListener('click', localizar);
    if (el.btnSubstituir) el.btnSubstituir.addEventListener('click', substituir);
    invalidarBusca();
})();
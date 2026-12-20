document.addEventListener('DOMContentLoaded', () => {
    const autoCalcInputs = document.querySelectorAll('.auto-calc');

    function formatInput(inputField) {
        if (inputField.tagName.toLowerCase() !== 'input' || inputField.type !== 'text') return;

        if (inputField.classList.contains('percent-input')) {
            const partes = inputField.value.replace(/\./g, ',').replace(/[^\d,]/g, '').split(',');
            if (partes.join('') === '' && partes.length === 1) {
                inputField.value = '';
                return;
            }
            const limite = /-ctrl$/.test(inputField.id) ? 100 : 999;
            const inteiro = Math.min(parseInt(partes[0] || '0', 10), limite);
            let texto = String(inteiro);
            if (partes.length > 1 && inteiro < limite) {
                texto += ',' + partes.slice(1).join('').slice(0, 2);
            }
            inputField.value = texto;
            return;
        }

        let val = inputField.value.replace(/\D/g, '');
        if (val === '') {
            inputField.value = '';
            return;
        }

        let num = parseInt(val, 10);

        if (inputField.classList.contains('points-input')) {
            if (num > 20000) num = 20000;
        } else if (inputField.classList.contains('vel-input')) {
            if (num > 20000) num = 20000;
        } else if (inputField.classList.contains('total-pts-input')) {
            let qtdStr = document.getElementById('calc-ctrl-qtd').value.replace(/\D/g, '');
            let qtd = parseInt(qtdStr, 10) || 1;
            let max = qtd * 10000;
            if (num > max) num = max;
        } else if (inputField.classList.contains('qtd-input')) {
            if (num > 4) num = 4;
            if (num < 1) num = 1;
        }

        inputField.value = num.toLocaleString('pt-BR');
    }

    function getVal(elementId) {
        let el = document.getElementById(elementId);
        if (!el) return 0;
        if (el.type === 'number') return parseFloat(el.value) || 0;
        let val = el.value.replace(/\./g, '').replace(',', '.');
        return parseFloat(val) || 0;
    }

    function calculateAll() {
        let alcPts = getVal('calc-alcance-pts');
        let alcMult = parseFloat(document.getElementById('calc-alcance-mult').value) || 1;
        if(document.getElementById('calc-alcance-res')) {
            const alcMetros = Math.round((alcPts / 20) * alcMult * 10) / 10;
            document.getElementById('calc-alcance-res').innerText = alcMetros.toLocaleString("pt-BR", {maximumFractionDigits: 1});
            document.getElementById('calc-alcance-un').innerText = alcMetros === 1 ? 'metro' : 'metros';
        }

        let ctrlQtd = getVal('calc-ctrl-qtd');
        if (ctrlQtd < 1) ctrlQtd = 1;
        let ctrlPts = getVal('calc-ctrl-pts');
        if(document.getElementById('calc-ctrl-res')) {
            let ctrlRes = Math.min((ctrlPts / (ctrlQtd * 10000)) * 100, 100);
            document.getElementById('calc-ctrl-res').innerText = ctrlRes.toLocaleString("pt-BR", {maximumFractionDigits: 2});
        }

        let durPts = getVal('calc-dur-pts');
        if(document.getElementById('calc-dur-res')) {
            const durCenas = Math.floor(durPts / 500);
            document.getElementById('calc-dur-res').innerText = durCenas;
            document.getElementById('calc-dur-un').innerText = durCenas === 1 ? 'cena consecutiva' : 'cenas consecutivas';
        }

        let potPts = getVal('calc-pot-pts');
        let potCtrl = getVal('calc-pot-ctrl');
        let potBuff = getVal('calc-pot-buff');
        if(document.getElementById('calc-pot-res')) {
            let potBaseDano = Math.floor(potPts * potCtrl / 100 + 1e-9);
            let potDano = potBuff > 0 ? Math.round(potBaseDano * (1 + potBuff / 100)) : potBaseDano;
            document.getElementById('calc-pot-res').innerText = potDano.toLocaleString("pt-BR");
        }

        let resPts = getVal('calc-res-pts');
        let resCtrl = getVal('calc-res-ctrl');
        let resPct = getVal('calc-res-pct');
        if(document.getElementById('calc-res-res')) {
            let resBase = Math.floor(resPts * resCtrl / 100 + 1e-9);
            let resTotal = resPct > 0 ? Math.round(resBase * (1 + resPct / 100)) : resBase;
            document.getElementById('calc-res-res').innerText = resTotal.toLocaleString("pt-BR");
        }

        let velPts = getVal('calc-vel-pts');
        let velCtrl = getVal('calc-vel-ctrl');
        let velBuff = getVal('calc-vel-buff');
        if(document.getElementById('calc-vel-res')) {
            let velBase = Math.floor(velPts * velCtrl / 100 + 1e-9);
            let velExtra = velBuff > 0 ? Math.round(velBase * (1 + velBuff / 100)) : velBase;
            document.getElementById('calc-vel-res').innerText = velExtra.toLocaleString("pt-BR");
        }
    }

    autoCalcInputs.forEach(input => {
        input.addEventListener('input', function() {
            if (this.id === 'calc-ctrl-qtd') {
                let totalPtsInput = document.getElementById('calc-ctrl-pts');
                if (totalPtsInput) {
                    formatInput(totalPtsInput);
                }
            }
            if (this.id === 'calc-alcance-mult') {
                const ajustado = this.value.replace(/(\.\d)\d+/, '$1');
                if (ajustado !== this.value) this.value = ajustado;
            }
            formatInput(this);
            calculateAll();
        });
    });

    calculateAll();
});
document.addEventListener('DOMContentLoaded', () => {

    const hh  = document.getElementById('hh');
    const hmm = document.getElementById('hmm');
    const hss = document.getElementById('hss');
    const mm  = document.getElementById('mm');
    const mss = document.getElementById('mss');
    const ss  = document.getElementById('ss');

    let busy = false;

    const onlyDigits = s => (s||'').toString().replace(/\D/g,'');
    const toInt = v => parseInt(v||'0',10) || 0;
    const pad2 = n => String(n).padStart(2,'0');
    const clamp59 = n => {
        const v = toInt(n);
        return Math.min(Math.max(v,0),59);
    };

    function blockNonDigits(e){
        const control = ['Backspace','Delete','ArrowLeft','ArrowRight','Tab','Home','End'];
        if(control.includes(e.key) || (e.ctrlKey||e.metaKey)) return;
        if(/^[0-9]$/.test(e.key)) return;
        e.preventDefault();
    }

    function sanitizeRealtime(input, maxLen = null){
        let v = onlyDigits(input.value);
        if(maxLen !== null) v = v.slice(0, maxLen);
        input.value = v;
    }

    function finalizeField(input, clamp = false){
        if(clamp){
        input.value = pad2(clamp59(input.value));
        } else {
        }
    }

    function totalFromHoras(){
        const H = toInt(hh.value);
        const M = toInt(hmm.value); 
        const S = toInt(hss.value);
        return H*3600 + M*60 + S;
    }
    function totalFromMinutos(){
        const M = toInt(mm.value);
        const S = toInt(mss.value);
        return M*60 + S;
    }
    function totalFromSegundos(){
        return toInt(ss.value);
    }


    function updateFromTotal(total, activeEl = null){
        const H = Math.floor(total/3600);
        const rem = total % 3600;
        const M = Math.floor(rem/60);
        const S = rem % 60;

        if(activeEl !== hh)  hh.value  = String(H);
        if(activeEl !== hmm) hmm.value = pad2(M);
        if(activeEl !== hss) hss.value = pad2(S);

        if(activeEl !== mm)  mm.value  = String(Math.floor(total/60));
        if(activeEl !== mss) mss.value = pad2(S);

        if(activeEl !== ss) ss.value = String(total);
    }

    function atualizarBase(origem){
        if(busy) return;
        busy = true;
        let total = 0;
        if(origem === 'horas'){
        total = totalFromHoras();
        updateFromTotal(total, document.activeElement);
        } else if(origem === 'minutos'){
        total = totalFromMinutos();
        updateFromTotal(total, document.activeElement);
        } else {
        total = totalFromSegundos();
        updateFromTotal(total, document.activeElement);
        }
        busy = false;
    }

    

    const inputs = [hh,hmm,hss,mm,mss,ss];
    inputs.forEach(inp => {
        inp.addEventListener('keydown', blockNonDigits);

        inp.addEventListener('paste', e => {
        e.preventDefault();
        const text = (e.clipboardData || window.clipboardData).getData('text');
        const digits = onlyDigits(text);

        const start = inp.selectionStart || 0;
        const end = inp.selectionEnd || 0;
        const newVal = inp.value.slice(0,start) + digits + inp.value.slice(end);
        inp.value = newVal;
        inp.dispatchEvent(new Event('input'));
        });

        inp.addEventListener('input', () => {
        if(inp === hmm || inp === hss || inp === mss) sanitizeRealtime(inp, 2);
        else sanitizeRealtime(inp, null);

        if(inp === hh || inp === hmm || inp === hss) atualizarBase('horas');
        else if(inp === mm || inp === mss) atualizarBase('minutos');
        else atualizarBase('segundos');
        });

        inp.addEventListener('blur', () => {
        if(inp === hmm || inp === hss || inp === mss){
            finalizeField(inp, true); 
        } else {
        }
        if(inp === hh || inp === hmm || inp === hss) atualizarBase('horas');
        else if(inp === mm || inp === mss) atualizarBase('minutos');
        else atualizarBase('segundos');
        });
    });
});


const inputs = document.querySelectorAll("input");
const mensagem = document.getElementById("mensagem");

function mostrarMensagem(texto) {
    mensagem.textContent = texto;
    setTimeout(() => {
        mensagem.textContent = "";
    }, 3000);
    }

    inputs.forEach(input => {
    input.addEventListener("keydown", (e) => {
        if (!/[0-9]/.test(e.key) && !["Backspace", "Tab", "Delete", "ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
        mostrarMensagem("Digite apenas números (0–9)");
        }
    });

    input.addEventListener("input", (e) => {
        let value = e.target.value;

        if (["hmm", "hss", "mss"].includes(e.target.id)) {
        if (parseInt(value, 10) > 59) {
            e.target.value = "59";
            mostrarMensagem("O valor máximo permitido é 59");
        }
        }
    });
});


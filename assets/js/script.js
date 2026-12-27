(function injectFavicon() {
    const link = document.createElement('link');
    link.rel = 'icon';
    link.type = 'image/png';
    link.href = 'assets/imagens/favicon.png';
    document.head.appendChild(link);
})();

(function injectGlobalStyles() {
    document.addEventListener('DOMContentLoaded', () => {
        document.querySelectorAll('.bounty-value').forEach(el => {
            if (!el.textContent.includes('฿')) {
                el.textContent = '฿' + el.textContent;
            }
        });
    });
})();

window.copiarTextoUniversal = function(texto) {
    return new Promise((resolve, reject) => {
        function fallbackCopy() {
            let textArea = document.createElement("textarea");
            textArea.value = texto;
            
            textArea.style.position = "fixed";
            textArea.style.top = "0";
            textArea.style.left = "0";
            textArea.style.opacity = "0";
            document.body.appendChild(textArea);
            
            const isIOS = navigator.userAgent.match(/ipad|iphone/i);
            if (isIOS) {
                let range = document.createRange();
                range.selectNodeContents(textArea);
                let selection = window.getSelection();
                selection.removeAllRanges();
                selection.addRange(range);
                textArea.setSelectionRange(0, 999999);
            } else {
                textArea.select();
            }

            try {
                let successful = document.execCommand('copy');
                if (successful) {
                    resolve();
                } else {
                    reject(new Error('execCommand falhou no iOS'));
                }
            } catch (err) {
                reject(err);
            }
            
            document.body.removeChild(textArea);
        }

        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(texto).then(resolve).catch(() => fallbackCopy());
        } else {
            fallbackCopy();
        }
    });
};

const paginasSemRetrairTudo = ['alcunhas.html', 'aparencias.html', 'criacao-de-personagem.html', 'emprestimos.html', 'escudos.html', 'extra-narrada.html', 'imperadores-dos-mares.html', 'index.html', 'jornais-promocionais.html', 'jornal.html', 'pirata.html', 'procurados.html', 'tripulacoes.html'];
const paginaAtual = location.pathname.split('/').pop() || 'index.html';
if (!paginasSemRetrairTudo.includes(paginaAtual) && !document.getElementById('toggle-all-btn')) {
    const wrapperToggleAll = document.createElement('div');
    wrapperToggleAll.className = 'toggle-all-wrapper';
    wrapperToggleAll.innerHTML = '<button id="toggle-all-btn" class="copy-btn">Retrair Tudo</button>';
    document.body.appendChild(wrapperToggleAll);
}

if (history.scrollRestoration) {
    history.scrollRestoration = 'manual';
}
window.scrollTo(0, 0);

const ehFichaAdm = window.location.pathname.includes('ficha-adm');
if ((window.location.pathname.endsWith('area-restrita.html') || window.location.pathname.includes('area-restrita') || ehFichaAdm) && window.location.hash !== '#Ben10') {
    const childNodes = Array.from(document.body.children);
    childNodes.forEach(child => child.style.display = 'none');
    const overlay = document.createElement('div');
    overlay.innerHTML = `
        <div class="sx1">
            <div class="sx2">
                <h2 class="sx3">ACESSO RESTRITO</h2>
                <div class="sx4">
                    <input type="password" id="senha-input" placeholder="Digite a senha..." autocomplete="new-password" class="sx5">
                    <button id="toggle-senha-btn" class="sx6">👁️</button>
                </div>
                <button id="senha-btn" class="sx7">ENTRAR</button>
            </div>
        </div>
    `;
    document.body.appendChild(overlay);
    setTimeout(() => {
        const inputSenha = document.getElementById('senha-input');
        const toggleBtn = document.getElementById('toggle-senha-btn');
        if (inputSenha) {
            inputSenha.focus();
        }
        if (toggleBtn && inputSenha) {
            toggleBtn.addEventListener('click', () => {
                if (inputSenha.type === 'password') {
                    inputSenha.type = 'text';
                    toggleBtn.textContent = '🙈';
                } else {
                    inputSenha.type = 'password';
                    toggleBtn.textContent = '👁️';
                }
            });
        }
        document.getElementById('senha-btn').addEventListener('click', () => {
            if (document.getElementById('senha-input').value === 'Ben10') {
                if (ehFichaAdm) { window.location.href = 'ficha.html#Ben10'; return; }
                overlay.remove();
                childNodes.forEach(child => child.style.display = '');
            } else {
                window.location.href = 'index.html';
            }
        });
        document.getElementById('senha-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                document.getElementById('senha-btn').click();
            }
        });
    }, 0);
}

const presetThemes = {
    claro: { bg: '#f0f8ff', text: '#2d3748', sidebar: '#ffffff', border: '#e2e8f0', link: '#4a5568', hoverBg: '#edf2f7', accent: '#d32f2f', btnText: '#ffffff', areaBg: '#ffffff', areaBorder: '#cbd5e0', subMenu: '#f8fafc' },
    escuro: { bg: '#121212', text: '#e0e0e0', sidebar: '#1e1e1e', border: '#333333', link: '#b0b0b0', hoverBg: '#2d3748', accent: '#f1c40f', btnText: '#121212', areaBg: '#1a1a1a', areaBorder: '#4a5568', subMenu: '#1a1a1a' },
    oceano: { bg: '#0f172a', text: '#e2e8f0', sidebar: '#1e293b', border: '#334155', link: '#94a3b8', hoverBg: '#334155', accent: '#38bdf8', btnText: '#0f172a', areaBg: '#0f172a', areaBorder: '#334155', subMenu: '#0f172a' },
    floresta: { bg: '#064e3b', text: '#ecfdf5', sidebar: '#065f46', border: '#047857', link: '#a7f3d0', hoverBg: '#047857', accent: '#34d399', btnText: '#064e3b', areaBg: '#064e3b', areaBorder: '#047857', subMenu: '#064e3b' },
    carmesim: { bg: '#450a0a', text: '#fef2f2', sidebar: '#7f1d1d', border: '#991b1b', link: '#fecaca', hoverBg: '#991b1b', accent: '#f87171', btnText: '#450a0a', areaBg: '#450a0a', areaBorder: '#991b1b', subMenu: '#450a0a' },
    marinha: { bg: '#ffffff', text: '#1e3a8a', sidebar: '#eff6ff', border: '#bfdbfe', link: '#1e40af', hoverBg: '#dbeafe', accent: '#2563eb', btnText: '#ffffff', areaBg: '#ffffff', areaBorder: '#93c5fd', subMenu: '#eff6ff' },
    deserto: { bg: '#fef3c7', text: '#78350f', sidebar: '#fde68a', border: '#fcd34d', link: '#92400e', hoverBg: '#fef3c7', accent: '#d97706', btnText: '#ffffff', areaBg: '#fffbeb', areaBorder: '#fbbf24', subMenu: '#fde68a' },
    sakura: { bg: '#fdf2f8', text: '#831843', sidebar: '#fce7f3', border: '#fbcfe8', link: '#9d174d', hoverBg: '#fdf2f8', accent: '#db2777', btnText: '#ffffff', areaBg: '#ffffff', areaBorder: '#f9a8d4', subMenu: '#fce7f3' },
    trevas: { bg: '#2e1065', text: '#f5f3ff', sidebar: '#3b0764', border: '#581c87', link: '#ddd6fe', hoverBg: '#581c87', accent: '#a855f7', btnText: '#ffffff', areaBg: '#2e1065', areaBorder: '#6b21a8', subMenu: '#3b0764' },
    ouro: { bg: '#000000', text: '#fef08a', sidebar: '#1a1a1a', border: '#ca8a04', link: '#fde047', hoverBg: '#333333', accent: '#eab308', btnText: '#000000', areaBg: '#000000', areaBorder: '#a16207', subMenu: '#1a1a1a' }
};

function applyTheme(themeObj) {
    const root = document.documentElement;
    root.style.setProperty('--bg-color', themeObj.bg);
    root.style.setProperty('--text-color', themeObj.text);
    root.style.setProperty('--sidebar-bg', themeObj.sidebar);
    root.style.setProperty('--sidebar-border', themeObj.border);
    root.style.setProperty('--link-color', themeObj.link);
    root.style.setProperty('--link-hover-bg', themeObj.hoverBg);
    root.style.setProperty('--link-hover-color', themeObj.accent);
    root.style.setProperty('--accent-color', themeObj.accent);
    root.style.setProperty('--button-text', themeObj.btnText);
    root.style.setProperty('--textarea-bg', themeObj.areaBg);
    root.style.setProperty('--textarea-border', themeObj.areaBorder);
    root.style.setProperty('--submenu-bg', themeObj.subMenu);
}

function loadSavedTheme() {
    const savedTheme = localStorage.getItem('selectedTheme');
    if (savedTheme === 'custom') {
        const customColors = JSON.parse(localStorage.getItem('customThemeColors'));
        if (customColors) applyTheme(customColors);
    } else if (savedTheme && presetThemes[savedTheme]) {
        applyTheme(presetThemes[savedTheme]);
    } else {
        applyTheme(presetThemes['escuro']);
    }
}
loadSavedTheme();

document.addEventListener('DOMContentLoaded', function() {
    window.scrollTo(0, 0);

    const sidebarContainer = document.getElementById('sidebar-container');
    if (sidebarContainer) {
        sidebarContainer.innerHTML = `
    <button id="sidebar-toggle" class="sidebar-toggle-btn">☰</button>
    <aside class="sidebar">
        <div class="logo-container">
            <div class="logo-text"><a href="index.html" class="sx8">New Seas OP</a></div>
        </div>
        <div class="search-container sx9">
            <input type="text" id="menu-search" placeholder="Pesquisar no menu..." class="sx10">
        </div>
        <ul class="nav-links">
            <li>
                <li>
                    <a href="index.html" class="toggle-btn">INÍCIO <span class="arrow">▼</span></a>
                    <ul class="sub-menu sx11">
                        <li><a href="como-jogar.html">COMO JOGAR O RPG?</a></li>
                    </ul>
                </li>
                <li><a href="area-restrita.html">ÁREA RESTRITA</a></li>
                <li><a href="regras.html">REGRAS</a></li>
            </li>
            <li>
                <a href="criacao-de-personagem.html" class="toggle-btn">CRIAÇÃO DE PERSONAGEM <span class="arrow">▼</span></a>
                <ul class="sub-menu">
                    <li><a href="aparencias.html">APARÊNCIAS</a></li>
                    <li><a href="alcunhas.html">ALCUNHAS</a></li>
                    <li><a href="classes.html">CLASSES</a></li>
                    <li>
                        <a href="estilos-de-luta.html" class="toggle-btn">ESTILOS DE LUTA <span class="arrow">▼</span></a>
                        <ul class="sub-menu sx11">
                            <li><a href="tecnicas.html">TÉCNICAS</a></li>
                        </ul>
                    </li>
                    <li><a href="habilidades-unicas.html">HABILIDADES ÚNICAS</a></li>
                    <li><a href="linhagens.html">LINHAGENS</a></li>
                    <li><a href="racas.html">RAÇAS</a></li>
                    <li><a href="ficha.html">FICHA AUTOMÁTICA</a></li>
                </ul>
            </li>
            <li>
                <a href="organizacoes.html" class="toggle-btn">ORGANIZAÇÕES <span class="arrow">▼</span></a>
                <ul class="sub-menu">
                    <li><a href="governo-mundial.html">GOVERNO MUNDIAL</a></li>
                    <li><a href="marinha.html">MARINHA</a></li>
                    <li><a href="pirata.html">PIRATA &amp; CAÇADOR DE RECOMPENSA</a></li>
                    <li><a href="vanguarda-popular-revolucionaria.html">VANGUARDA POPULAR REVOLUCIONÁRIA</a></li>
                    <li><a href="tripulacoes.html">TRIPULAÇÕES</a></li>
                    <li><a href="emprestimos.html">EMPRÉSTIMOS</a></li>
                </ul>
            </li>
            <li>
                <a href="#" class="toggle-btn">FORÇA VITAL <span class="arrow">▼</span></a>
                <ul class="sub-menu">
                    <li><a href="atributos.html">ATRIBUTOS</a></li>
                    <li><a href="atributos-akuma-no-mi.html">ATRIBUTOS DE AKUMA NO MI</a></li>
                    <li><a href="estamina.html">ESTAMINA</a></li>
                    <li><a href="haki.html">HAKI</a></li>
                </ul>
            </li>
            <li>
                <a href="#" class="toggle-btn">EVOLUÇÃO <span class="arrow">▼</span></a>
                <ul class="sub-menu">
                    <li><a href="extra-narrada.html">EXTRA-NARRADA</a></li>
                    <li><a href="missoes.html">MISSÕES</a></li>
                    <li><a href="npcs-especiais.html">NPCS ESPECIAIS</a></li>
                    <li><a href="recrutar-npcs.html">RECRUTAR NPCS</a></li>
                    <li><a href="trabalho.html">TRABALHO</a></li>
                    <li><a href="treino.html">TREINO</a></li>
                </ul>
            </li>
            <li>
                <a href="geografia.html" class="toggle-btn">GEOGRAFIA <span class="arrow">▼</span></a>
                <ul class="sub-menu">
                    <li><a href="east-blue.html">EAST BLUE</a></li>
                    <li><a href="south-blue.html">SOUTH BLUE</a></li>
                    <li><a href="west-blue.html">WEST BLUE</a></li>
                    <li><a href="north-blue.html">NORTH BLUE</a></li>
                    <li><a href="paraiso.html">PARAÍSO</a></li>
                    <li><a href="novo-mundo.html">NOVO MUNDO</a></li>
                    <li><a href="calm-belt.html">CALM BELT</a></li>
                    <li><a href="ilhas-sem-localizacao-exata.html">ILHAS SEM LOCALIZAÇÃO EXATA</a></li>
                </ul>
            </li>
            <li>
                <a href="loja-geral.html" class="toggle-btn">LOJA GERAL <span class="arrow">▼</span></a>
                <ul class="sub-menu">
                    <li><a href="itens-exclusivos.html">ITENS EXCLUSIVOS</a></li>
                    <li><a href="loja-de-barcos.html">LOJA DE BARCOS</a></li>
                    <li><a href="loja-de-carpinteiros.html">LOJA DE CARPINTEIROS</a></li>
                    <li><a href="loja-de-criadores.html">LOJA DE CRIADORES</a></li>
                    <li><a href="loja-especial.html">LOJA ESPECIAL</a></li>
                    <li>
                        <a href="loja-de-ferreiros.html" class="toggle-btn">LOJA DE FERREIROS <span class="arrow">▼</span></a>
                        <ul class="sub-menu sx11">
                            <li><a href="escudos.html">ESCUDOS</a></li>
                        </ul>
                    </li>
                    <li>
                        <li><a href="loja-de-meitos.html">LOJA DE MEITŌS</a></li>
                    <li>
                        <a href="submundo.html" class="toggle-btn">SUBMUNDO <span class="arrow">▼</span></a>
                        <ul class="sub-menu sx11">
                            <li><a href="akuma-no-mi.html">AKUMA NO MI</a></li>
                        </ul>
                    </li>
                    </li>
                </ul>
            </li>
            <li>
                <li><a href="impel-down.html">IMPEL DOWN</a></li>
            </li>
            <li>
                <a href="jornal.html" class="toggle-btn">JORNAL <span class="arrow">▼</span></a>
                <ul class="sub-menu">
                    <li><a href="jornais-promocionais.html">JORNAIS PROMOCIONAIS</a></li>
                    <li><a href="procurados.html">PROCURADOS</a></li>
                    <li><a href="imperadores-dos-mares.html">IMPERADORES DOS MARES</a></li>
                </ul>
            </li>
            <li>
                <a href="#" class="toggle-btn">MECÂNICAS DO RPG <span class="arrow">▼</span></a>
                <ul class="sub-menu">
                    <li><a href="acao-oculta.html">AÇÃO OCULTA</a></li>
                    <li><a href="cacadas.html">CAÇADAS</a></li>
                    <li><a href="construcao-naval.html">CONSTRUÇÃO NAVAL</a></li>
                    <li><a href="criacao-de-experimentos.html">CRIAÇÃO DE EXPERIMENTOS</a></li>
                    <li><a href="criacao-de-meitos.html">CRIAÇÃO DE MEITŌS</a></li>
                    <li><a href="descoberta-de-artefatos.html">DESCOBERTA DE ARTEFATOS</a></li>
                    <li><a href="dominacoes.html">DOMINAÇÕES</a></li>
                    <li><a href="medicos.html">FERIMENTOS E MEDICINA</a></li>
                    <li><a href="investimento.html">INVESTIMENTO</a></li>
                    <li><a href="sangue.html">SANGUE</a></li>
                </ul>
            </li>
        </ul>
    </aside>
        `;
    }

    const menuSearch = document.getElementById('menu-search');
    if (menuSearch) {
        menuSearch.addEventListener('input', function() {
            const normalizar = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
            const term = normalizar(this.value).trim();
            const allListItems = document.querySelectorAll('.nav-links li');

            if (term === '') {
                allListItems.forEach(li => {
                    li.style.display = '';
                    const subMenu = li.querySelector('.sub-menu');
                    if (subMenu) subMenu.classList.remove('show');
                    const arrow = li.querySelector('.arrow');
                    if (arrow) arrow.classList.remove('rotate');
                });
                return;
            }

            allListItems.forEach(li => li.style.display = 'none');

            allListItems.forEach(li => {
                const link = li.querySelector('a');
                if (link && normalizar(link.textContent).includes(term)) {
                    li.style.display = '';
                    
                    let parent = li.parentElement.closest('li');
                    while (parent) {
                        parent.style.display = '';
                        const subMenu = parent.querySelector('.sub-menu');
                        if (subMenu) subMenu.classList.add('show');
                        const arrow = parent.querySelector('.arrow');
                        if (arrow) arrow.classList.add('rotate');
                        parent = parent.parentElement.closest('li');
                    }
                }
            });
        });
    }

    const themeModalHTML = `
    <div id="theme-modal-overlay" class="theme-modal-overlay">
        <div class="theme-modal">
            <h2 class="title-quantico sx12">ESCOLHA SEU TEMA</h2>
            <div class="theme-btn-grid">
                <button class="theme-btn" data-theme="claro">Claro</button>
                <button class="theme-btn" data-theme="escuro">Escuro</button>
                <button class="theme-btn" data-theme="oceano">Oceano</button>
                <button class="theme-btn" data-theme="floresta">Floresta</button>
                <button class="theme-btn" data-theme="carmesim">Carmesim</button>
                <button class="theme-btn" data-theme="marinha">Marinha</button>
                <button class="theme-btn" data-theme="deserto">Deserto</button>
                <button class="theme-btn" data-theme="sakura">Sakura</button>
                <button class="theme-btn" data-theme="trevas">Trevas</button>
                <button class="theme-btn" data-theme="ouro">Ouro</button>
            </div>
            <div class="custom-theme-section">
                <h3 class="sx13">TEMA PERSONALIZADO</h3>
                <div class="sx14">
                    <div>
                        <label class="sx15">Cor de Fundo</label>
                        <input type="color" id="custom-bg" value="#ffffff" class="sx16">
                    </div>
                    <div>
                        <label class="sx15">Cor do Menu</label>
                        <input type="color" id="custom-sidebar" value="#f8fafc" class="sx16">
                    </div>
                    <div>
                        <label class="sx15">Cor do Texto</label>
                        <input type="color" id="custom-text" value="#2d3748" class="sx16">
                    </div>
                    <div>
                        <label class="sx15">Cor de Destaque</label>
                        <input type="color" id="custom-accent" value="#d32f2f" class="sx16">
                    </div>
                    <div>
                        <label class="sx15">Cor das Bordas</label>
                        <input type="color" id="custom-border" value="#e2e8f0" class="sx16">
                    </div>
                </div>
                <div class="sx17">
                    <label class="sx18">
                        <input type="checkbox" id="toggle-advanced-theme" class="sx19"> Personalização Avançada
                    </label>
                </div>
                <div id="advanced-theme-fields" style="display: none; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 10px;">
                    <div>
                        <label class="sx15">Cor do Link</label>
                        <input type="color" id="custom-link" value="#2d3748" class="sx16">
                    </div>
                    <div>
                        <label class="sx15">Fundo de Hover</label>
                        <input type="color" id="custom-hoverBg" value="#e2e8f0" class="sx16">
                    </div>
                    <div>
                        <label class="sx15">Texto do Botão</label>
                        <input type="color" id="custom-btnText" value="#ffffff" class="sx16">
                    </div>
                    <div>
                        <label class="sx15">Fundo da Área</label>
                        <input type="color" id="custom-areaBg" value="#ffffff" class="sx16">
                    </div>
                    <div>
                        <label class="sx15">Borda da Área</label>
                        <input type="color" id="custom-areaBorder" value="#e2e8f0" class="sx16">
                    </div>
                    <div>
                        <label class="sx15">Submenu</label>
                        <input type="color" id="custom-subMenu" value="#f8fafc" class="sx16">
                    </div>
                </div>
                <button id="apply-custom-theme" class="theme-btn sx20">Aplicar Personalizado</button>
            </div>
            <button id="close-theme-modal" class="close-modal-btn">Fechar</button>
        </div>
    </div>
    `;
    document.body.insertAdjacentHTML('beforeend', themeModalHTML);

    const themeToggleBtn = document.getElementById('theme-toggle');
    const themeModalOverlay = document.getElementById('theme-modal-overlay');
    const closeThemeModal = document.getElementById('close-theme-modal');

    if (themeToggleBtn) {
        themeToggleBtn.textContent = '🎨';
        themeToggleBtn.addEventListener('click', function() {
            const savedTheme = localStorage.getItem('selectedTheme');
            if (savedTheme === 'custom') {
                const customColors = JSON.parse(localStorage.getItem('customThemeColors'));
                if(customColors) {
                    document.getElementById('custom-bg').value = customColors.bg;
                    document.getElementById('custom-sidebar').value = customColors.sidebar;
                    document.getElementById('custom-text').value = customColors.text;
                    document.getElementById('custom-accent').value = customColors.accent;
                    document.getElementById('custom-border').value = customColors.border;
                    if(document.getElementById('toggle-advanced-theme')) {
                        document.getElementById('toggle-advanced-theme').checked = !!customColors.advanced;
                        document.getElementById('advanced-theme-fields').style.display = customColors.advanced ? 'grid' : 'none';
                        document.getElementById('custom-link').value = customColors.link || customColors.text;
                        document.getElementById('custom-hoverBg').value = customColors.hoverBg || customColors.border;
                        document.getElementById('custom-btnText').value = customColors.btnText || '#ffffff';
                        document.getElementById('custom-areaBg').value = customColors.areaBg || customColors.bg;
                        document.getElementById('custom-areaBorder').value = customColors.areaBorder || customColors.border;
                        document.getElementById('custom-subMenu').value = customColors.subMenu || customColors.sidebar;
                    }
                }
            }
            if(document.getElementById('toggle-advanced-theme') && !document.getElementById('toggle-advanced-theme').dataset.hasListener) {
                document.getElementById('toggle-advanced-theme').dataset.hasListener = "true";
                document.getElementById('toggle-advanced-theme').addEventListener('change', function() {
                    document.getElementById('advanced-theme-fields').style.display = this.checked ? 'grid' : 'none';
                });
            }
            themeModalOverlay.classList.add('show');
        });
    }

    if (closeThemeModal) {
        closeThemeModal.addEventListener('click', function() {
            themeModalOverlay.classList.remove('show');
        });
    }

    document.querySelectorAll('.theme-btn-grid .theme-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const themeKey = this.getAttribute('data-theme');
            applyTheme(presetThemes[themeKey]);
            localStorage.setItem('selectedTheme', themeKey);
            themeModalOverlay.classList.remove('show');
        });
    });

    const applyCustomBtn = document.getElementById('apply-custom-theme');
    if (applyCustomBtn) {
        applyCustomBtn.addEventListener('click', function() {
            const isAdvanced = document.getElementById('toggle-advanced-theme') && document.getElementById('toggle-advanced-theme').checked;
            const customObj = {
                bg: document.getElementById('custom-bg').value,
                text: document.getElementById('custom-text').value,
                sidebar: document.getElementById('custom-sidebar').value,
                border: document.getElementById('custom-border').value,
                link: isAdvanced ? document.getElementById('custom-link').value : document.getElementById('custom-text').value,
                hoverBg: isAdvanced ? document.getElementById('custom-hoverBg').value : document.getElementById('custom-border').value,
                accent: document.getElementById('custom-accent').value,
                btnText: isAdvanced ? document.getElementById('custom-btnText').value : '#ffffff',
                areaBg: isAdvanced ? document.getElementById('custom-areaBg').value : document.getElementById('custom-bg').value,
                areaBorder: isAdvanced ? document.getElementById('custom-areaBorder').value : document.getElementById('custom-border').value,
                subMenu: isAdvanced ? document.getElementById('custom-subMenu').value : document.getElementById('custom-sidebar').value,
                advanced: isAdvanced
            };
            applyTheme(customObj);
            localStorage.setItem('selectedTheme', 'custom');
            localStorage.setItem('customThemeColors', JSON.stringify(customObj));
            themeModalOverlay.classList.remove('show');
        });
    }

    const sidebarToggleBtn = document.getElementById('sidebar-toggle');
    if (sidebarToggleBtn) {
        sidebarToggleBtn.addEventListener('click', function() {
            document.body.classList.toggle('sidebar-collapsed');
        });
    }

    const path = window.location.pathname.split('/').pop() || 'index.html';
    const sidebarElement = sidebarContainer || document.body;
    const currentLink = sidebarElement.querySelector(`.nav-links a[href="${path}"]`);
    if (currentLink) {
        currentLink.classList.add('active');
        let parentMenu = currentLink.closest('.sub-menu');
        while (parentMenu) {
            parentMenu.classList.add('show');
            const toggleBtn = parentMenu.previousElementSibling;
            if (toggleBtn) {
                toggleBtn.classList.add('active');
                const arrow = toggleBtn.querySelector('.arrow');
                if (arrow) arrow.classList.add('rotate');
            }
            parentMenu = toggleBtn ? toggleBtn.closest('.sub-menu') : null;
        }
        const nextSubMenu = currentLink.nextElementSibling;
        if (nextSubMenu && nextSubMenu.classList.contains('sub-menu')) {
            nextSubMenu.classList.add('show');
            const arrow = currentLink.querySelector('.arrow');
            if (arrow) arrow.classList.add('rotate');
        }
    }

    const toggleButtons = document.querySelectorAll('.toggle-btn');

    toggleButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            if (e.target.closest('.arrow') || this.getAttribute('href') === '#') {
                e.preventDefault();
                const subMenu = this.nextElementSibling;
                const arrow = this.querySelector('.arrow');
                if (subMenu && arrow) {
                    subMenu.classList.toggle('show');
                    arrow.classList.toggle('rotate');
                }
            }
        });
    });

    const mainContent = document.querySelector('.main-content');
    const originalElements = Array.from(mainContent.children);

    const allLinks = document.querySelectorAll('.nav-links a');
    allLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            const isIndexFile = window.location.pathname.endsWith('index.html') || window.location.pathname.endsWith('/') || window.location.pathname === '';
            const isCriacaoFile = window.location.pathname.endsWith('criacao-de-personagem.html');

            if (href === '#') {
                return;
            }

            if ((href === 'index.html' && isIndexFile) || (href === 'criacao-de-personagem.html' && isCriacaoFile)) {
                if (this.classList.contains('toggle-btn') && !e.target.closest('.arrow')) {
                    return;
                }

                e.preventDefault();

                document.querySelectorAll('.nav-links a').forEach(l => l.classList.remove('active'));
                this.classList.add('active');

                originalElements.forEach(el => el.style.display = '');
            }
        });
    });

    const btnCopiar = document.getElementById('btnCopiar');
    if (btnCopiar) {
        btnCopiar.addEventListener('click', function() {
            let textArea = document.getElementById("textAreaFicha");
            if (window.copiarTextoUniversal) {
                window.copiarTextoUniversal(textArea.value).then(() => alert("Ficha copiada!"));
            } else {
                textArea.select();
                document.execCommand("copy");
                alert("Ficha copiada!");
            }
        });
    }
});

function formatCalcInput(inputField) {
    if (inputField.tagName.toLowerCase() !== 'input' || inputField.type !== 'text') return;
    if (inputField.classList.contains('percent-input')) return;
    let val = inputField.value.replace(/\D/g, '');
    if (val === '') {
        inputField.value = '';
        return;
    }
    let num = parseInt(val, 10);
    inputField.value = num.toLocaleString('pt-BR');
}

function getCalcVal(elementId) {
    let el = document.getElementById(elementId);
    if (!el) return 0;
    if (el.type === 'number') return parseFloat(el.value) || 0;
    let val = el.value.replace(/\./g, '');
    return val ? parseInt(val, 10) : 0;
}

function runAtributosCalc() {
    if (!document.getElementById('hp-res-passiva')) return;

    let ptsTotais = getCalcVal('hp-pontos-totais');
    let resPassiva = getCalcVal('hp-res-passiva');
    let outHp = document.getElementById('out-hp');
    
    let multiplicador = 1.5;
    if (ptsTotais >= 40000) multiplicador = 4.0;
    else if (ptsTotais >= 20000) multiplicador = 3.0;
    else if (ptsTotais >= 10000) multiplicador = 2.0;
    
    if (outHp) outHp.innerText = (Math.floor(resPassiva * multiplicador) + 10000).toLocaleString('pt-BR');

    let dmgBruto = getCalcVal('dmg-bruto');
    let dmgResTotal = getCalcVal('dmg-res-total');
    let dmgFinal = Math.floor(dmgBruto * (25000 / (25000 + dmgResTotal)));
    let outDanoFinal = document.getElementById('out-dano-final');
    if (outDanoFinal) outDanoFinal.innerText = dmgFinal.toLocaleString('pt-BR');

    let esqAtk = getCalcVal('esq-atk');
    let esqDef = getCalcVal('esq-def');
    let diffLabel = document.getElementById('out-esq-perc');
    let statusLabel = document.getElementById('out-esq-status');

    if (diffLabel && statusLabel) {
        if (esqDef === 0 && esqAtk === 0) {
            diffLabel.innerText = "0%";
            diffLabel.style.color = "var(--text-color)";
            statusLabel.innerText = "Igualdade ou Valores Parelhos. Combate equilibrado. A esquiva é plenamente possível de forma coerente.";
        } else if (esqDef === 0 && esqAtk > 0) {
            diffLabel.innerText = "∞ (Incalculável)";
            diffLabel.style.color = "#f44336";
            statusLabel.innerText = "Speedblitz Absoluto: Disparidade esmagadora. O defensor sequer consegue ver o ataque chegar.";
        } else {
            let diff = ((esqAtk - esqDef) / esqDef) * 100;
            diffLabel.innerText = diff.toFixed(1) + "%";

            if (diff <= 10) {
                diffLabel.style.color = "#4caf50";
                if(diff < -10) {
                    statusLabel.innerText = "Vantagem Clara do Defensor: O ataque é lido e evitado com extrema facilidade.";
                } else {
                    statusLabel.innerText = "Igualdade ou Valores Parelhos: Ambos conseguem atacar, reagir e se defender normalmente.";
                }
            } else if (diff <= 25) {
                diffLabel.style.color = "#ff9800";
                statusLabel.innerText = "Dificuldade Perceptível (10% a 25%): O defensor acompanha os movimentos com esforço. A esquiva exige boa descrição e movimentação estratégica.";
            } else if (diff <= 50) {
                diffLabel.style.color = "#ff5722";
                statusLabel.innerText = "Desvantagem (25% a 50%): O defensor reage, mas está claramente em apuros. Erros de tempo ou posicionamento serão punidos com o acerto.";
            } else if (diff <= 75) {
                diffLabel.style.color = "#e91e63";
                statusLabel.innerText = "Situação Crítica (50% a 75%): Reagir exige uso estratégico do terreno, antecipação perfeita ou recurso de build. Esquivas comuns não funcionam mais.";
            } else {
                diffLabel.style.color = "#f44336";
                statusLabel.innerText = "Speedblitz (> 75%): Disparidade esmagadora. O defensor não consegue acompanhar. Salvo por habilidades passivas específicas, o golpe acertará.";
            }
        }
    }

    let pAttr = getCalcVal('proj-attr');
    let pTipoEl = document.getElementById('proj-tipo');
    let pClasseEl = document.getElementById('proj-classe');
    
    if (pTipoEl) {
        let pTipo = pTipoEl.value;
        let pClasse = pClasseEl ? pClasseEl.value : '';
        
        let classBox = document.getElementById('container-classe');
        if (classBox) {
            if (pTipo === 'arco' || pTipo === 'fogo') {
                classBox.style.display = 'block';
            } else {
                classBox.style.display = 'none';
            }
        }

        let pVel = 0;
        let pDist = 0;

        if (pTipo === 'forca' || pTipo === 'corte') {
            pVel = Math.floor(pAttr * 0.50);
        } else if (pTipo === 'arco') {
            pVel = Math.floor(pAttr * 0.60);
        } else if (pTipo === 'fogo') {
            pVel = Math.floor(pAttr * 0.70);
        }

        if (pTipo === 'forca' || pTipo === 'corte') {
            pDist = Math.floor(pAttr / 100);
        } else if (pTipo === 'fogo') {
            if (pClasse === 'atirador') pDist = Math.floor(pAttr / 10);
            else pDist = Math.floor(pAttr / 100);
        } else if (pTipo === 'arco') {
            if (pClasse === 'atirador') pDist = Math.floor(pAttr / 100) * 5;
            else pDist = Math.floor(pAttr / 1000) * 5;
        }

        let outProjVel = document.getElementById('out-proj-vel');
        let outProjDist = document.getElementById('out-proj-dist');
        if (outProjVel) outProjVel.innerText = pVel.toLocaleString('pt-BR');
        let outProjVelUn = document.getElementById('out-proj-vel-un');
        if (outProjVelUn) outProjVelUn.innerText = pVel === 1 ? 'ponto' : 'pontos';
        if (outProjDist) outProjDist.innerText = pDist.toLocaleString('pt-BR');
    }
    
    let velPontosEl = document.getElementById('vel-corp-pontos');
    let velDistanciaEl = document.getElementById('vel-distancia');
    if (velPontosEl) {
        let velPontosRaw = velPontosEl.value.replace(/\D/g, '');
        let velPontos = velPontosRaw ? parseInt(velPontosRaw, 10) : 0;
        
        let ms = 5 + (velPontos / 100);
        let kmh = ms * 3.6;
        let mach = ms / 343;
        
        let outMs = document.getElementById('out-vel-ms');
        let outKmh = document.getElementById('out-vel-kmh');
        let outMach = document.getElementById('out-vel-mach');
        let outTempo = document.getElementById('out-vel-tempo');
        
        if (outMs) outMs.innerText = ms.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
        if (outKmh) outKmh.innerText = kmh.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
        if (outMach) outMach.innerText = mach.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 4 });
        
        if (velDistanciaEl && outTempo) {
            let distRaw = velDistanciaEl.value.replace(/\D/g, '');
            let dist = distRaw ? parseInt(distRaw, 10) : 0;
            let tempoSegundos = dist > 0 ? dist / ms : 0;
            let label = (tempoSegundos >= 1 && tempoSegundos < 2) ? "segundo" : "segundos";
            outTempo.innerText = tempoSegundos.toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + " " + label;
        }
    }

    let destPtsEl = document.getElementById('destruicao-pontos');
    let outDest = document.getElementById('out-destruicao');
    if (destPtsEl && outDest) {
        let destPts = getCalcVal('destruicao-pontos');
        let area = (destPts / 1000) * 5;
        outDest.innerText = area.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
    }
}

function runEstaminaCalc() {
    if (!document.getElementById('calc-res')) return;

    let res = getCalcVal('calc-res');
    let estaminaTotal = res * 5;
    let elEstaminaTotal = document.getElementById('res-estamina-total');
    if (elEstaminaTotal) elEstaminaTotal.innerText = estaminaTotal.toLocaleString('pt-BR');

    let buff = getCalcVal('calc-buff');
    let gastoBuff = Math.floor(buff * 15);
    let elGastoBuff = document.getElementById('res-gasto-buff');
    if (elGastoBuff) elGastoBuff.innerText = gastoBuff.toLocaleString('pt-BR');

    let vel = getCalcVal('calc-vel');
    let gastoVel = Math.floor(vel * 0.1);
    let elGastoVel = document.getElementById('res-gasto-vel');
    if (elGastoVel) elGastoVel.innerText = gastoVel.toLocaleString('pt-BR');

    let dano = getCalcVal('calc-dano');
    let gastoDano = Math.floor(dano * 0.1);
    let elGastoDano = document.getElementById('res-gasto-dano');
    if (elGastoDano) elGastoDano.innerText = gastoDano.toLocaleString('pt-BR');

    let subtotalAcao = gastoBuff + gastoVel + gastoDano;
    let percHaki = 0;
    let fixoHaki = 0;

    let selArm = document.getElementById('calc-haki-arm-select');
    if (selArm) {
        if (selArm.value === 'invisivel') percHaki += 5;
        else if (selArm.value === 'visivel') percHaki += 10;
        else if (selArm.value === 'imbuicao') percHaki += 15;
        else if (selArm.value === 'emissao') percHaki += 25;
        else if (selArm.value === 'avancado') percHaki += 50;
        else if (selArm.value === 'fullbody') percHaki += 75;
    }

    let selObs = document.getElementById('calc-haki-obs-select');
    let inpMetros = document.getElementById('calc-haki-obs-metros');
    if (selObs) {
        if (inpMetros) {
            if (selObs.value === 'basica') {
                inpMetros.style.display = 'block';
                fixoHaki += parseInt(inpMetros.value.replace(/\D/g, ''), 10) || 0;
            } else {
                inpMetros.style.display = 'none';
            }
        }
        if (selObs.value === 'intencao') fixoHaki += 500;
        else if (selObs.value === 'premonicao') fixoHaki += 750;
        else if (selObs.value === 'avancado') percHaki += 50;
    }

    let selRei = document.getElementById('calc-haki-rei-select');
    if (selRei) {
        if (selRei.value === 'dominacao') fixoHaki += Math.floor(estaminaTotal * 0.02);
        else if (selRei.value === 'incapacitacao') fixoHaki += Math.floor(estaminaTotal * 0.05);
        else if (selRei.value === 'assassinato') percHaki += 25;
        else if (selRei.value === 'pressao') percHaki += 50;
        else if (selRei.value === 'infusao') percHaki += 90;
    }

    let gastoHakiPerc = Math.floor(subtotalAcao * (percHaki / 100));
    let gastoHaki = gastoHakiPerc + fixoHaki;
    
    let elGastoHaki = document.getElementById('res-gasto-haki');
    if (elGastoHaki) elGastoHaki.innerText = gastoHaki.toLocaleString('pt-BR');

    let gastoTotal = subtotalAcao + gastoHaki;
    let reducaoPerc = getCalcVal('calc-reducao');
    let desconto = 0;
    
    if (reducaoPerc > 0) {
        desconto = Math.floor(gastoTotal * (reducaoPerc / 100));
        gastoTotal -= desconto;
    }
    
    let elGastoReducao = document.getElementById('res-gasto-reducao');
    if (elGastoReducao) {
        if (desconto > 0) elGastoReducao.innerText = "-" + desconto.toLocaleString('pt-BR');
        else elGastoReducao.innerText = "0";
    }

    let elGastoTotal = document.getElementById('res-gasto-total');
    if (elGastoTotal) elGastoTotal.innerText = gastoTotal.toLocaleString('pt-BR');

    let estaminaRestante = estaminaTotal - gastoTotal;
    let elEstaminaRestante = document.getElementById('res-estamina-restante');
    if (elEstaminaRestante) elEstaminaRestante.innerText = estaminaRestante.toLocaleString('pt-BR');
}

document.addEventListener('DOMContentLoaded', () => {
    const autoCalcInputs = document.querySelectorAll('.auto-calc');

    autoCalcInputs.forEach(input => {
        input.addEventListener('input', function() {
            formatCalcInput(this);
            runAtributosCalc();
            runEstaminaCalc();
        });
        
        if (input.tagName.toLowerCase() === 'select') {
            input.addEventListener('change', () => {
                runAtributosCalc();
                runEstaminaCalc();
            });
        }
    });

    runAtributosCalc();
    runEstaminaCalc();
});

function formatarEVerificar(el) {
    let valor = el.value.replace(/\D/g, "");
    el.value = valor.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    verificarTrabalho();
}

function verificarTrabalho() {
    let elPontos = document.getElementById('pontos-atuais');
    if (!elPontos) return;

    let pontosStr = elPontos.value.replace(/\D/g, "");
    let pontos = parseInt(pontosStr) || 0;
    let tipoDesejado = document.getElementById('tipo-desejado').value;
    let resultadoEl = document.getElementById('resultado');
    let textarea = document.getElementById('info-sceneText');
    let tiposFeitos = Array.from(document.querySelectorAll('.tipo-feito:checked')).map(cb => cb.value);

    let reqPontos = { "1": 10000, "2": 15000, "3": 25000, "4": 35000 };
    let reqPontosFormatados = { "1": "10.000", "2": "15.000", "3": "25.000", "4": "35.000" };

    let palavraPonto = pontos === 1 ? "ponto" : "pontos";

    for (let feito of tiposFeitos) {
        if (pontos < reqPontos[feito]) {
            resultadoEl.style.backgroundColor = "rgba(220, 53, 69, 0.1)";
            resultadoEl.style.border = "1px dashed var(--danger)";
            resultadoEl.style.color = "var(--danger)";
            resultadoEl.innerHTML = "Você tem " + pontos.toLocaleString('pt-BR') + " " + palavraPonto + " de acordo com o que foi preenchido, não tem como ter feito o Trabalho Tipo " + feito + ", porque é necessário ter no mínimo " + reqPontosFormatados[feito] + " pontos para fazê-lo.";
            resultadoEl.classList.add("active");
            if (textarea) {
                textarea.disabled = true;
                updateTextareaStats(textarea);
            }
            return;
        }
    }

    if (tiposFeitos.includes(tipoDesejado)) {
        resultadoEl.style.backgroundColor = "rgba(220, 53, 69, 0.1)";
        resultadoEl.style.border = "1px dashed var(--danger)";
        resultadoEl.style.color = "var(--danger)";
        resultadoEl.innerHTML = "Negado. Você já realizou um Trabalho Tipo " + tipoDesejado + " neste mês. Não é permitido repetir o mesmo tipo de trabalho dentro do mesmo mês.";
        resultadoEl.classList.add("active");
        if(textarea) {
            textarea.disabled = true;
            updateTextareaStats(textarea);
        }
        return;
    }

    if (pontos < reqPontos[tipoDesejado]) {
        resultadoEl.style.backgroundColor = "rgba(220, 53, 69, 0.1)";
        resultadoEl.style.border = "1px dashed var(--danger)";
        resultadoEl.style.color = "var(--danger)";
        resultadoEl.innerHTML = "Negado. O Trabalho Tipo " + tipoDesejado + " exige que você tenha no mínimo " + reqPontosFormatados[tipoDesejado] + " pontos acumulados. Atualmente, você possui apenas " + pontos.toLocaleString('pt-BR') + " " + palavraPonto + ".";
        resultadoEl.classList.add("active");
        if(textarea) {
            textarea.disabled = true;
            updateTextareaStats(textarea);
        }
        return;
    }

    resultadoEl.style.backgroundColor = "rgba(25, 135, 84, 0.1)";
    resultadoEl.style.border = "1px dashed var(--success)";
    resultadoEl.style.color = "var(--success)";
    resultadoEl.innerHTML = "Aprovado! Você atende aos requisitos de " + reqPontosFormatados[tipoDesejado] + " pontos e está liberado para iniciar o seu Trabalho Tipo " + tipoDesejado + ".";
    resultadoEl.classList.add("active");
    if(textarea) {
        textarea.disabled = false;
        updateTextareaStats(textarea);
    }
}


function updateTextareaStats(textarea) {
    if (!textarea) return;
    
    const wrapper = textarea.closest('.box-content') || textarea.closest('.verificador-box');
    if (!wrapper) return;

    let sceneTxt = textarea.value;
    let sChars = sceneTxt.length;
    let sParas = sceneTxt.trim() === "" ? 0 : sceneTxt.split(/\n+/).filter(p => p.trim().length > 0).length;
    
    let minC = parseInt(textarea.getAttribute('data-min-chars')) || (textarea.classList.contains('contador-textarea') ? 12000 : 0);

    const tipoDesejadoEl = document.getElementById('tipo-desejado');
    if (tipoDesejadoEl && textarea.id === 'info-sceneText') {
        let typeMin = { "1": 1200, "2": 1800, "3": 3000, "4": 9000 };
        minC = typeMin[tipoDesejadoEl.value] || minC;
    }

    let charsEl = wrapper.querySelector('.scene-chars');
    let parasEl = wrapper.querySelector('.scene-paras');
    let statusEl = wrapper.querySelector('.scene-status');
    
    if(charsEl) charsEl.textContent = sChars.toLocaleString('pt-BR');
    if(parasEl) parasEl.textContent = sParas.toLocaleString('pt-BR');
    
    if(statusEl && minC > 0) {
        if (textarea.disabled) {
            statusEl.textContent = "(Bloqueado)";
            statusEl.style.color = "#f44336";
        } else {
            if (sChars >= minC) { 
                statusEl.textContent = `(✔️ Alcançou o mínimo de ${minC.toLocaleString('pt-BR')})`; 
                statusEl.style.color = "#4caf50"; 
            } else { 
                let faltam = minC - sChars;
                statusEl.textContent = `(❌ Faltam ${faltam.toLocaleString('pt-BR')})`; 
                statusEl.style.color = "#f44336"; 
            }
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const textareas = document.querySelectorAll('.contador-textarea, #info-sceneText');
    textareas.forEach(ta => {
        ta.addEventListener('input', function() {
            updateTextareaStats(this);
        });
        
        updateTextareaStats(ta);
    });

    document.querySelectorAll('.btn-copiar-contador').forEach(btn => {
        btn.addEventListener('click', function() {
            let wrapper = this.closest('.box-content') || this.closest('.verificador-box');
            if(!wrapper) return;
            
            let textarea = wrapper.querySelector('textarea');
            if (!textarea || !textarea.value) return;
            
            if (this.dataset.copying) return;
            this.dataset.copying = "true";
            window.copiarTextoUniversal(textarea.value).then(() => {
                let originalText = this.textContent;
                let originalBg = this.style.backgroundColor;
                let originalColor = this.style.color;

                this.textContent = "Texto Copiado!";
                this.style.backgroundColor = "#4caf50";
                this.style.color = "#fff";
                
                setTimeout(() => {
                    this.textContent = originalText;
                    this.style.backgroundColor = originalBg;
                    this.style.color = originalColor;
                    delete this.dataset.copying;
                }, 1000);
            });
        });
    });
    
    if (document.getElementById('pontos-atuais')) {
        verificarTrabalho();
    }
});

const mapGrids = document.querySelectorAll('.grid-overlay');
if (mapGrids.length > 0) {
    const calcContainer = document.getElementById('calculadora-rota-container');
    if (calcContainer) {
        calcContainer.innerHTML = `
    <div class="calc-floating">
        <div class="calc-title">Calculadora de Rota ▲</div>
        
        <div class="input-group">
            <label>Distância (Quadrados selecionados)</label>
            <input type="text" id="quadrados" value="0" readonly>
        </div>

        <div class="input-group">
            <label>Meio de Transporte</label>
            <select id="barco">
                <option value="0" disabled selected>Carregando barcos...</option>
            </select>
            <input type="number" id="tempo-custom" placeholder="Horas por quadrado" min="1" style="display: none; margin-top: 10px; width: 100%; padding: 10px; border-radius: var(--border-radius); border: 1px solid var(--sidebar-border); background: var(--bg-color); color: var(--text-color); font-family: 'Comfortaa', sans-serif; box-sizing: border-box;">
            <a id="tempo-custom-dica" href="construcao-naval.html" style="display: none; margin-top: 8px; font-size: 12px;">Descubra o Tempo por Quadrado do seu navio na Construção Naval</a>
        </div>

        <div class="input-group" id="navegador-container">
            <label>Redução de Tempo do Navegador</label>
            <select id="navegador-reducao">
                <option value="0" selected>Sem redução</option>
                <option value="2">Marujo, Nível 1 (-2 horas)</option>
                <option value="3">Timoneiro, Nível 3 (-3 horas)</option>
                <option value="5">Capitão dos Ventos, Nível 4 (-5 horas)</option>
                <option value="6">Navegador, Nível 5 (-6 horas)</option>
            </select>
        </div>

        <button id="btn-vale-nav" class="btn-toggle-nav sx21" data-status="nao">Usar Vale Navegação</button>
        <div id="vale-nav-container" style="display: none; margin-bottom: 10px; padding: 10px; border: 1px dashed var(--sidebar-border); border-radius: 8px;">
            <label class="sx22">Quantidade de Vales</label>
            <input type="number" id="qtd-vales" value="1" min="1" class="sx23">
            <div id="vales-selects-container" class="sx24"></div>
        </div>

        <div class="resultado-nav" id="resultadoTexto">Tempo Total: 0h</div>

        <button class="btn-copy-relatorio">Copiar Relatório</button>
        <button class="btn-clear">Limpar Quadrados</button>
    </div>
        `;
    }

    window.mapKeyToName = {
        'north-blue': 'North Blue',
        'east-blue': 'East Blue',
        'calm-belt-north': 'Calm Belt (North Blue)',
        'calm-belt-east': 'Calm Belt (East Blue)',
        'novo-mundo': 'Novo Mundo',
        'paraiso': 'Paraíso',
        'calm-belt-west': 'Calm Belt (West Blue)',
        'calm-belt-south': 'Calm Belt (South Blue)',
        'west-blue': 'West Blue',
        'south-blue': 'South Blue'
    };

    window.getMaresNaRota = function() {
        let mares = [];
        if (!window.rotaSelecionada) return mares;
        window.rotaSelecionada.forEach(cell => {
            let index = parseInt(cell.dataset.index);
            let group = cell.dataset.group;
            let mapKey = "";
            
            if (group === 'left' || group === 'right') {
                if (index === 0 && group === 'left') mapKey = 'north-blue';
                else if (index === 0 && group === 'right') mapKey = 'east-blue';
                else if (index === 1 && group === 'left') mapKey = 'calm-belt-north';
                else if (index === 1 && group === 'right') mapKey = 'calm-belt-east';
                else if (index === 2 && group === 'left') mapKey = 'novo-mundo';
                else if (index === 2 && group === 'right') mapKey = 'paraiso';
                else if (index === 3 && group === 'left') mapKey = 'calm-belt-west';
                else if (index === 3 && group === 'right') mapKey = 'calm-belt-south';
                else if (index === 4 && group === 'left') mapKey = 'west-blue';
                else if (index === 4 && group === 'right') mapKey = 'south-blue';
            } else {
                if (group === 'north-blue-page') mapKey = 'north-blue';
                else if (group === 'east-blue-page') mapKey = 'east-blue';
                else if (group === 'west-blue-page') mapKey = 'west-blue';
                else if (group === 'south-blue-page') mapKey = 'south-blue';
                else if (group === 'novo-mundo-page') mapKey = 'novo-mundo';
                else if (group === 'paraiso-page') mapKey = 'paraiso';
                else if (group === 'calm-belt-page') {
                    if (index === 0) mapKey = 'calm-belt-north';
                    else if (index === 1) mapKey = 'calm-belt-east';
                    else if (index === 2) mapKey = 'calm-belt-west';
                    else if (index === 3) mapKey = 'calm-belt-south';
                }
            }
            
            let seaName = window.mapKeyToName[mapKey];
            if (seaName && !mares.includes(seaName)) {
                mares.push(seaName);
            }
        });
        return mares;
    };

    window.atualizarValesUI = function() {
        const container = document.getElementById('vale-nav-container');
        const inputQtd = document.getElementById('qtd-vales');
        const selectsContainer = document.getElementById('vales-selects-container');
        
        if (!container || !inputQtd || !selectsContainer) return;

        let mares = window.getMaresNaRota();
        
        if (mares.length === 0) {
            inputQtd.max = 1;
            selectsContainer.innerHTML = '';
            return;
        }

        inputQtd.max = mares.length;
        if (parseInt(inputQtd.value) > mares.length) {
            inputQtd.value = mares.length;
        }
        
        let qtd = parseInt(inputQtd.value) || 1;
        
        let selectedValues = [];
        selectsContainer.querySelectorAll('select').forEach(sel => selectedValues.push(sel.value));

        selectsContainer.innerHTML = '';
        
        for (let i = 0; i < qtd; i++) {
            let sel = document.createElement('select');
            sel.style.cssText = "width: 100%; padding: 8px; border-radius: 8px; border: 1px solid var(--sidebar-border); background: var(--bg-color); color: var(--text-color); font-family: 'Comfortaa', sans-serif; box-sizing: border-box;";
            sel.innerHTML = '<option value="" disabled selected>Selecione um Mar...</option>';
            mares.forEach(mar => {
                let opt = document.createElement('option');
                opt.value = mar;
                opt.textContent = mar;
                sel.appendChild(opt);
            });
            if (selectedValues[i] && mares.includes(selectedValues[i])) {
                sel.value = selectedValues[i];
            }
            sel.addEventListener('change', window.calcularTempoObj ? window.calcularTempoObj : () => {});
            selectsContainer.appendChild(sel);
        }
    };

    setTimeout(() => {
        const btnValeNav = document.getElementById('btn-vale-nav');
        if (btnValeNav) {
            btnValeNav.addEventListener('click', function() {
                let status = this.getAttribute('data-status');
                const container = document.getElementById('vale-nav-container');
                if (status === 'nao') {
                    this.setAttribute('data-status', 'sim');
                    this.style.background = 'var(--accent-color)';
                    this.style.color = 'var(--bg-color)';
                    container.style.display = 'block';
                } else {
                    this.setAttribute('data-status', 'nao');
                    this.style.background = '';
                    this.style.color = '';
                    container.style.display = 'none';
                }
                window.atualizarValesUI();
                if (window.calcularTempoObj) window.calcularTempoObj();
            });
        }
        const inputQtdVales = document.getElementById('qtd-vales');
        if (inputQtdVales) {
            inputQtdVales.addEventListener('input', function() {
                let max = parseInt(this.max) || 1;
                let val = parseInt(this.value);
                if (val > max) this.value = max;
                if (val < 1) this.value = 1;
                window.atualizarValesUI();
                if (window.calcularTempoObj) window.calcularTempoObj();
            });
        }
    }, 100);

    const inputQuadrados = document.getElementById('quadrados');
    const selectBarco = document.getElementById('barco');

    if (selectBarco) {
        fetch('loja-de-barcos.html')
            .then(response => response.text())
            .then(html => {
                const parser = new DOMParser();
                const doc = parser.parseFromString(html, 'text/html');
                
                selectBarco.innerHTML = '<option value="0" disabled selected>Selecione...</option>';
                
                const sections = [
                    { title: 'NORMAIS', label: 'Barcos Civis' },
                    { title: 'NAVIOS DO GOVERNO', label: 'Marinha/Governo' },
                    { title: 'NAVIOS DA VANGUARDA', label: 'Vanguarda Popular Revolucionária' },
                    { title: 'NAVIOS ESPECIAIS', label: 'Especiais' }
                ];

                sections.forEach(sec => {
                    const sectionTitleEl = Array.from(doc.querySelectorAll('h2.title-quantico')).find(h => h.textContent.includes(sec.title));
                    if (sectionTitleEl) {
                        const contentDiv = sectionTitleEl.nextElementSibling;
                        if (contentDiv && contentDiv.classList.contains('toggle-content')) {
                            const optgroup = document.createElement('optgroup');
                            optgroup.label = sec.label;
                            
                            const boatTitles = contentDiv.querySelectorAll('h4.highlight-text');
                            boatTitles.forEach(boatTitle => {
                                const boatName = boatTitle.textContent.trim();
                                let speed = 0;
                                const uls = boatTitle.parentElement.querySelectorAll('ul');
                                uls.forEach(ul => {
                                    const lis = ul.querySelectorAll('li');
                                    lis.forEach(li => {
                                        if (li.textContent.includes('Tempo por Quadrado:')) {
                                            const match = li.textContent.match(/Tempo por Quadrado:\s*(\d+)/);
                                            if (match && match[1]) speed = parseInt(match[1]);
                                        }
                                    });
                                });
                                
                                if (speed > 0) {
                                    const option = document.createElement('option');
                                    option.value = speed;
                                    option.textContent = `${boatName} (${speed}h/q)`;
                                    optgroup.appendChild(option);
                                }
                            });
                            
                            if (optgroup.children.length > 0) {
                                selectBarco.appendChild(optgroup);
                            }
                        }
                    }
                });

                const individualGroup = document.createElement('optgroup');
                individualGroup.label = "Individual";
                individualGroup.innerHTML = `
                    <option value="18">Nado Comum (18h/q)</option>
                    <option value="11">Nado Tritão/Sereiano (11h/q)</option>
                    <option value="5">Voo (5h/q)</option>
                `;
                selectBarco.appendChild(individualGroup);

                const outrosGroup = document.createElement('optgroup');
                outrosGroup.label = "Outros";
                outrosGroup.innerHTML = `<option value="custom">Personalizado</option>`;
                selectBarco.appendChild(outrosGroup);
            })
            .catch(err => {
                selectBarco.innerHTML = '<option value="0" disabled selected>Erro ao carregar barcos</option>';
            });
    }
    const tempoCustomInput = document.getElementById('tempo-custom');
    const selectReducao = document.getElementById('navegador-reducao');
    const navegadorContainer = document.getElementById('navegador-container');
    const resultadoTexto = document.getElementById('resultadoTexto');
    const cols = 21;
    const rows = 14;

    const redLineZones = [
        { group: 'left', index: 0, x: 20, y: 0 }, { group: 'left', index: 0, x: 20, y: 1 }, { group: 'left', index: 0, x: 20, y: 2 }, { group: 'left', index: 0, x: 20, y: 3 }, { group: 'left', index: 0, x: 20, y: 4 }, { group: 'left', index: 0, x: 20, y: 5 }, { group: 'left', index: 0, x: 20, y: 6 }, { group: 'left', index: 0, x: 20, y: 7 }, { group: 'left', index: 0, x: 20, y: 8 }, { group: 'left', index: 0, x: 20, y: 9 }, { group: 'left', index: 0, x: 20, y: 10 }, { group: 'left', index: 0, x: 20, y: 11 }, { group: 'left', index: 0, x: 20, y: 12 }, { group: 'left', index: 0, x: 20, y: 13 },
        { group: 'right', index: 0, x: 0, y: 0 }, { group: 'right', index: 0, x: 0, y: 1 }, { group: 'right', index: 0, x: 0, y: 2 }, { group: 'right', index: 0, x: 0, y: 3 }, { group: 'right', index: 0, x: 0, y: 4 }, { group: 'right', index: 0, x: 0, y: 5 }, { group: 'right', index: 0, x: 0, y: 6 }, { group: 'right', index: 0, x: 0, y: 7 }, { group: 'right', index: 0, x: 0, y: 8 }, { group: 'right', index: 0, x: 0, y: 9 }, { group: 'right', index: 0, x: 0, y: 10 }, { group: 'right', index: 0, x: 0, y: 11 }, { group: 'right', index: 0, x: 0, y: 12 }, { group: 'right', index: 0, x: 0, y: 13 },
        { group: 'left', index: 1, x: 20, y: 0 }, { group: 'left', index: 1, x: 20, y: 1 }, { group: 'left', index: 1, x: 20, y: 2 }, { group: 'left', index: 1, x: 20, y: 3 }, { group: 'left', index: 1, x: 20, y: 4 }, { group: 'left', index: 1, x: 20, y: 5 }, { group: 'left', index: 1, x: 20, y: 6 }, { group: 'left', index: 1, x: 20, y: 7 }, { group: 'left', index: 1, x: 20, y: 8 }, { group: 'left', index: 1, x: 20, y: 9 }, { group: 'left', index: 1, x: 20, y: 10 }, { group: 'left', index: 1, x: 20, y: 11 }, { group: 'left', index: 1, x: 20, y: 12 }, { group: 'left', index: 1, x: 20, y: 13 },
        { group: 'right', index: 1, x: 0, y: 0 }, { group: 'right', index: 1, x: 0, y: 1 }, { group: 'right', index: 1, x: 0, y: 2 }, { group: 'right', index: 1, x: 0, y: 3 }, { group: 'right', index: 1, x: 0, y: 4 }, { group: 'right', index: 1, x: 0, y: 5 }, { group: 'right', index: 1, x: 0, y: 6 }, { group: 'right', index: 1, x: 0, y: 7 }, { group: 'right', index: 1, x: 0, y: 8 }, { group: 'right', index: 1, x: 0, y: 9 }, { group: 'right', index: 1, x: 0, y: 10 }, { group: 'right', index: 1, x: 0, y: 11 }, { group: 'right', index: 1, x: 0, y: 12 }, { group: 'right', index: 1, x: 0, y: 13 },
        { group: 'left', index: 2, x: 20, y: 0 }, { group: 'left', index: 2, x: 20, y: 1 }, { group: 'left', index: 2, x: 20, y: 2 }, { group: 'left', index: 2, x: 20, y: 3 }, { group: 'left', index: 2, x: 20, y: 4 }, { group: 'left', index: 2, x: 20, y: 5 }, { group: 'left', index: 2, x: 20, y: 6 }, { group: 'left', index: 2, x: 20, y: 7 }, { group: 'left', index: 2, x: 20, y: 8 }, { group: 'left', index: 2, x: 20, y: 9 }, { group: 'left', index: 2, x: 20, y: 10 }, { group: 'left', index: 2, x: 20, y: 11 }, { group: 'left', index: 2, x: 20, y: 12 }, { group: 'left', index: 2, x: 20, y: 13 },
        { group: 'right', index: 2, x: 0, y: 0 }, { group: 'right', index: 2, x: 0, y: 1 }, { group: 'right', index: 2, x: 0, y: 2 }, { group: 'right', index: 2, x: 0, y: 3 }, { group: 'right', index: 2, x: 0, y: 4 }, { group: 'right', index: 2, x: 0, y: 5 }, { group: 'right', index: 2, x: 0, y: 6 }, { group: 'right', index: 2, x: 0, y: 7 }, { group: 'right', index: 2, x: 0, y: 8 }, { group: 'right', index: 2, x: 0, y: 9 }, { group: 'right', index: 2, x: 0, y: 10 }, { group: 'right', index: 2, x: 0, y: 11 }, { group: 'right', index: 2, x: 0, y: 12 }, { group: 'right', index: 2, x: 0, y: 13 },
        { group: 'left', index: 3, x: 20, y: 0 }, { group: 'left', index: 3, x: 20, y: 1 }, { group: 'left', index: 3, x: 20, y: 2 }, { group: 'left', index: 3, x: 20, y: 3 }, { group: 'left', index: 3, x: 20, y: 4 }, { group: 'left', index: 3, x: 20, y: 5 }, { group: 'left', index: 3, x: 20, y: 6 }, { group: 'left', index: 3, x: 20, y: 7 }, { group: 'left', index: 3, x: 20, y: 8 }, { group: 'left', index: 3, x: 20, y: 9 }, { group: 'left', index: 3, x: 20, y: 10 }, { group: 'left', index: 3, x: 20, y: 11 }, { group: 'left', index: 3, x: 20, y: 12 }, { group: 'left', index: 3, x: 20, y: 13 },
        { group: 'right', index: 3, x: 0, y: 0 }, { group: 'right', index: 3, x: 0, y: 1 }, { group: 'right', index: 3, x: 0, y: 2 }, { group: 'right', index: 3, x: 0, y: 3 }, { group: 'right', index: 3, x: 0, y: 4 }, { group: 'right', index: 3, x: 0, y: 5 }, { group: 'right', index: 3, x: 0, y: 6 }, { group: 'right', index: 3, x: 0, y: 7 }, { group: 'right', index: 3, x: 0, y: 8 }, { group: 'right', index: 3, x: 0, y: 9 }, { group: 'right', index: 3, x: 0, y: 10 }, { group: 'right', index: 3, x: 0, y: 11 }, { group: 'right', index: 3, x: 0, y: 12 }, { group: 'right', index: 3, x: 0, y: 13 },
        { group: 'left', index: 4, x: 20, y: 0 }, { group: 'left', index: 4, x: 20, y: 1 }, { group: 'left', index: 4, x: 20, y: 2 }, { group: 'left', index: 4, x: 20, y: 3 }, { group: 'left', index: 4, x: 20, y: 4 }, { group: 'left', index: 4, x: 20, y: 5 }, { group: 'left', index: 4, x: 20, y: 6 }, { group: 'left', index: 4, x: 20, y: 7 }, { group: 'left', index: 4, x: 20, y: 8 }, { group: 'left', index: 4, x: 20, y: 9 }, { group: 'left', index: 4, x: 20, y: 10 }, { group: 'left', index: 4, x: 20, y: 11 }, { group: 'left', index: 4, x: 20, y: 12 }, { group: 'left', index: 4, x: 20, y: 13 },
        { group: 'right', index: 4, x: 0, y: 0 }, { group: 'right', index: 4, x: 0, y: 1 }, { group: 'right', index: 4, x: 0, y: 2 }, { group: 'right', index: 4, x: 0, y: 3 }, { group: 'right', index: 4, x: 0, y: 4 }, { group: 'right', index: 4, x: 0, y: 5 }, { group: 'right', index: 4, x: 0, y: 6 }, { group: 'right', index: 4, x: 0, y: 7 }, { group: 'right', index: 4, x: 0, y: 8 }, { group: 'right', index: 4, x: 0, y: 9 }, { group: 'right', index: 4, x: 0, y: 10 }, { group: 'right', index: 4, x: 0, y: 11 }, { group: 'right', index: 4, x: 0, y: 12 }, { group: 'right', index: 4, x: 0, y: 13 }
    ];

    const ilhasCoordenadas = {
        'east-blue': {
            'Base da Marinha G-03': ['H10'],
            'Clockwork': ['K15'],
            'Conomi': ['E08', 'E09', 'F08', 'F09'],
            'Cozia': ['L18', 'L19'],
            'Dawn': ['I03', 'I04', 'I05'],
            'Gecko': ['F15', 'F16'],
            'Goat': ['G12', 'G13'],
            'Ilha dos Animais Raros': ['C07', 'D07'],
            'Ilha Navio de Guerra': ['K09', 'L08', 'L09', 'L10'],
            'Ilha Shimotsuki': ['G18', 'G19', 'H19', 'I18', 'I19'],
            'Kumate': ['D18', 'D19'],
            'Mirrorball': ['J07', 'J08'],
            'Organ': ['D12', 'D13'],
            'Oykot': ['J11', 'J12', 'J13'],
            'Polestar': ['L04', 'L05'],
            'Tequila Wolf': ['G02', 'G03', 'G04'],
            'Yotsuba': ['E04']
        },
        'south-blue': {
            'Base da Marinha G-10': ['F12'],
            'Baterilla': ['K04', 'K05', 'L04', 'L05'],
            'Briss': ['B10', 'B11'],
            'Centaurea': ['B17', 'B18', 'C17', 'C18'],
            'Karate': ['K12', 'K13'],
            'Kutsukku': ['G16', 'G17', 'H16', 'H17'],
            'Reino Negro de Drum': ['H06', 'I05', 'I06', 'I07'],
            'Roshwan': ['C06', 'C07', 'D06', 'D07'],
            'Samba': ['J08', 'J09', 'K08', 'K09'],
            'Samuwanai': ['F06', 'F07'],
            'Sorbet': ['D13', 'D14', 'D15'],
            'Taya': ['D10', 'E10'],
            'Torino': ['J18', 'K17', 'K18'],
            'Tumi': ['I14'],
            'Vespa': ['H08', 'H09', 'H10']
        },
        'west-blue': {
            'Ballywood': ['E04', 'E05'],
            'Base da Marinha G-12': ['C15', 'D15'],
            'God Valley': ['H07', 'H08'],
            'Ilusia': ['I15', 'I16', 'J15', 'J16'],
            'Kano': ['G18', 'G19'],
            'Las Camp': ['J05', 'J06', 'K05', 'K06'],
            'Ohara': ['F10', 'F11'],
            'Soja': ['G14', 'G15'],
            'Thriller Bark': ['J10', 'J11', 'J12', 'K10', 'K11', 'K12'],
            'Toroa': ['C09', 'C10', 'C11']
        },
        'north-blue': {
            'Base da Marinha G-11': ['G18', 'H18'],
            'Deul': ['G04', 'H04'],
            'Downs': ['E12', 'E13', 'E14', 'F12', 'F13', 'F14'],
            'Flevance': ['K11', 'K12'],
            'Kuen': ['I06', 'I07', 'I08', 'J06', 'J07'],
            'Lvneel': ['C12', 'C13'],
            'Minion': ['G07', 'G08'],
            'Notice': ['F16', 'G16'],
            'Polo Norte': ['A01', 'A02', 'A03', 'A04', 'A05', 'B01', 'B02', 'B03', 'B04', 'B05', 'B06', 'C01', 'C02', 'C03', 'C04', 'C05', 'C06', 'D01', 'D02', 'D03', 'D04', 'D05', 'E01', 'E02', 'E03', 'E04', 'F02', 'F03'],
            'Rakesh': ['K08', 'K09', 'L08', 'L09'],
            'Rubeck': ['E08', 'E09'],
            'Spider Miles': ['C17', 'D17'],
            'Swallow': ['K04', 'K05', 'L04', 'L05'],
            'Welbems': ['G12', 'G13', 'H12', 'H13'],
            'Whiteland': ['L14', 'L15', 'M14', 'M15']
        },
        'paraiso': {
            'Baltigo': ['B16'],
            'Banaro': ['L09'],
            'Base da Marinha G-01': ['M18'],
            'Base da Marinha G-02': ['C14'],
            'Base da Marinha G-08': ['G06'],
            'Boin': ['K05', 'K06', 'L05', 'L06'],
            'Cactus': ['H03', 'H04'],
            'Drum': ['I08'],
            'Enies Lobby': ['M15'],
            'Foolshout': ['B13', 'B14'],
            'Ilha Spa': ['D13', 'E13', 'E14'],
            'Jaya': ['F12', 'G12'],
            'Karakuri': ['B06', 'B07'],
            'Kenzan': ['C18', 'D18'],
            'Kuraigana': ['E16'],
            'Kyuka': ['D05', 'E05', 'E06'],
            'Little Garden': ['I05', 'I06'],
            'Long Ring Long Land': ['H12', 'H13', 'I12', 'I13'],
            'Mar do Triângulo Florian': ['J12', 'J13', 'J14', 'J15', 'K12', 'K13', 'K14', 'K15', 'L13', 'L14'],
            'Mary Geoise': ['A20', 'A21', 'B19', 'B20', 'B21', 'C19', 'C20', 'C21', 'D20', 'D21', 'E19', 'E20', 'E21', 'F19', 'F20', 'F21', 'G19', 'G20', 'G21', 'H18', 'H19', 'H20', 'H21', 'I18', 'I19', 'I20', 'I21', 'J20', 'J21', 'K20', 'K21', 'L20', 'L21', 'M20', 'M21', 'N21'],
            'Merveille': ['H14', 'H15', 'I14', 'I15'],
            'Momoiro': ['B09', 'B10'],
            'Namakura': ['M03', 'M04'],
            'Nanimonai': ['F07', 'F08'],
            'Pucci': ['M10'],
            'Reino Lulusia': ['E10'],
            'Sabaody': ['G17', 'G18'],
            'San Faldo': ['L11', 'L12'],
            'Sandy': ['H09', 'H10'],
            'Water 7': ['K10']
        },
        'novo-mundo': {
            'Applenine': ['G10', 'G11', 'H10', 'H11'],
            'Base da Marinha G-09': ['G07', 'G08'],
            'Base da Marinha G-13': ['H13', 'I12', 'I13'],
            'Base da Marinha G-14': ['F15', 'F16', 'G15', 'G16'],
            'Base da Marinha G-15': ['K14', 'K15', 'L14', 'L15'],
            'Dressrosa': ['I09', 'J08', 'J09'],
            'Egghead': ['B16', 'B17', 'C16', 'C17'],
            'Elbaf': ['K18', 'K19', 'L18', 'L19'],
            'Foodvalten': ['K11', 'K12', 'L11', 'L12'],
            'Hachinosu': ['D18', 'E17', 'E18'],
            'Mystoria': ['I05', 'I06'],
            'Prodence': ['I15', 'I16'],
            'Punk Hazard': ['C06', 'C07', 'D06', 'D07'],
            'Raijin': ['K05', 'L04', 'L05', 'M05'],
            'Risky Red': ['F04', 'F05', 'G05'],
            'Wano': ['D13', 'D14'],
            'Whole Cake': ['L07', 'L08', 'M07', 'M08'],
            'Yukiryu': ['C09', 'C10', 'D09', 'D10']
        },
        'calm-belt-north': {
            'Base da Marinha G-06': ['D09', 'D10', 'E09', 'E10']
        },
        'calm-belt-east': {
            'Base da Marinha G-05': ['F10', 'F11', 'G10', 'G11'],
            'Shitsurakujima': ['J06'],
            '?': ['D17']
        },
        'calm-belt-west': {
            'Base da Marinha G-07': ['F11', 'F12', 'G11', 'G12']
        },
        'calm-belt-south': {
            'Amazon Lily': ['B11', 'C10', 'C11', 'C12', 'D10', 'D11', 'D12'],
            'Ecdysis': ['I11', 'I12', 'J11', 'J12'],
            'Impel Down': ['B16', 'B17', 'C16', 'C17'],
            'Rusukaina': ['E04', 'E05', 'F04', 'F05']
        }
    };

    window.obterNomeLocal = function(group, index, coord) {
        if (!group || index === undefined || !coord) return "Alto-Mar";
        
        let mapKey = "";
        index = parseInt(index);
        
        if (group === 'left' || group === 'right') {
            if (index === 0 && group === 'left') mapKey = 'north-blue';
            else if (index === 0 && group === 'right') mapKey = 'east-blue';
            else if (index === 1 && group === 'left') mapKey = 'calm-belt-north';
            else if (index === 1 && group === 'right') mapKey = 'calm-belt-east';
            else if (index === 2 && group === 'left') mapKey = 'novo-mundo';
            else if (index === 2 && group === 'right') mapKey = 'paraiso';
            else if (index === 3 && group === 'left') mapKey = 'calm-belt-west';
            else if (index === 3 && group === 'right') mapKey = 'calm-belt-south';
            else if (index === 4 && group === 'left') mapKey = 'west-blue';
            else if (index === 4 && group === 'right') mapKey = 'south-blue';
        } else {
            if (group === 'north-blue-page') mapKey = 'north-blue';
            else if (group === 'east-blue-page') mapKey = 'east-blue';
            else if (group === 'west-blue-page') mapKey = 'west-blue';
            else if (group === 'south-blue-page') mapKey = 'south-blue';
            else if (group === 'novo-mundo-page') mapKey = 'novo-mundo';
            else if (group === 'paraiso-page') mapKey = 'paraiso';
            else if (group === 'calm-belt-page') {
                if (index === 0) mapKey = 'calm-belt-north';
                else if (index === 1) mapKey = 'calm-belt-east';
                else if (index === 2) mapKey = 'calm-belt-west';
                else if (index === 3) mapKey = 'calm-belt-south';
            }
        }
        
        if (!ilhasCoordenadas[mapKey]) return "Alto-Mar";
        for (const [ilha, coords] of Object.entries(ilhasCoordenadas[mapKey])) {
            if (coords.includes(coord)) return ilha;
        }
        return "Alto-Mar";
    };

    function isRedZone(group, index, x, y) {
        return redLineZones.some(z => z.group === group && z.index === index && z.x === x && z.y === y);
    }

    document.querySelectorAll('.map-container').forEach(container => {
        if (container.parentElement.querySelector('.copy-map-btn')) return;
    
        const btn = document.createElement('button');
        btn.className = 'copy-map-btn';
        btn.innerText = '📸 Copiar Mapa';
        btn.onclick = () => copiarMapa(container, btn);
        container.parentElement.insertBefore(btn, container);
    });

    document.querySelectorAll('.map-container').forEach(container => {
        const btnCoords = document.createElement('button');
        btnCoords.className = 'btn-toggle-nav';
        btnCoords.innerHTML = '📍Mostrar Coordenadas';
        btnCoords.classList.add('sx86');
        
        btnCoords.onclick = function() {
            container.classList.toggle('show-coords');
            this.innerHTML = container.classList.contains('show-coords') ? '📍Esconder Coordenadas' : '📍Mostrar Coordenadas';
        };

        const parent = container.parentElement;
        const flexDiv = Array.from(parent.children).find(el => el.style && el.style.display === 'flex' && el.style.justifyContent === 'flex-end');
        
        if (flexDiv) {
            flexDiv.appendChild(btnCoords);
        } else {
            const newFlexDiv = document.createElement('div');
            newFlexDiv.style.cssText = 'display: flex; justify-content: flex-end; margin-bottom: 5px; gap: 5px;';
            newFlexDiv.appendChild(btnCoords);
            
            const copyBtn = parent.querySelector('.copy-map-btn');
            if (copyBtn) {
                parent.insertBefore(newFlexDiv, copyBtn);
            } else {
                parent.insertBefore(newFlexDiv, container);
            }
        }
    });

    window.rotaSelecionada = [];

    function atualizarContagemQuadrados() {
        inputQuadrados.value = window.rotaSelecionada.length;
        if (window.atualizarValesUI) window.atualizarValesUI();
        calcularTempo();
    }

    function atualizarVisualCelula(cell) {
        let count = parseInt(cell.dataset.count) || 0;
        let badge = cell.querySelector('.cell-badge');
        cell.style.containerType = 'inline-size';
        if (count <= 0) {
            cell.classList.remove('selected');
            cell.style.backgroundColor = '';
            if (badge) badge.remove();
        } else {
            cell.classList.add('selected');
            if (count === 1) {
                cell.style.backgroundColor = 'rgba(103, 58, 183, 0.4)';
                if (badge) badge.remove();
            } else {
                cell.style.backgroundColor = 'rgba(211, 47, 47, 0.6)';
                if (!badge) {
                    badge = document.createElement('span');
                    badge.className = 'cell-badge';
                    badge.classList.add('sx87');
                    cell.appendChild(badge);
                }
                badge.textContent = count;
            }
        }
    }

    window.limparQuadrados = function() {
        document.querySelectorAll('.grid-cell.selected').forEach(c => {
            c.classList.remove('selected');
            c.style.backgroundColor = '';
            c.style.containerType = 'inline-size';
            c.dataset.count = 0;
            let badge = c.querySelector('.cell-badge');
            if (badge) badge.remove();
        });
        window.rotaSelecionada = [];
        inputQuadrados.value = "0";
        if (window.atualizarValesUI) window.atualizarValesUI();
        calcularTempo();
    }

    mapGrids.forEach(grid => {
        const group = grid.dataset.group;
        const index = parseInt(grid.dataset.index);

        for (let y = 0; y < rows; y++) {
            for (let x = 0; x < cols; x++) {
                const cell = document.createElement('div');
                cell.className = 'grid-cell';
                cell.dataset.x = x;
                cell.dataset.y = y;
                cell.dataset.group = group;
                cell.dataset.index = index;
                
                const letter = String.fromCharCode(65 + y);
                const num = String(x + 1).padStart(2, '0');
                cell.dataset.coord = letter + num;
                
                if (isRedZone(group, index, x, y)) {
                    cell.classList.add('red-zone');
                }
                
                cell.addEventListener('click', function() {
                    if (window.rotaSelecionada.length > 0) {
                        let lastCell = window.rotaSelecionada[window.rotaSelecionada.length - 1];
                        if (lastCell === this) {
                            window.rotaSelecionada.pop();
                            let count = parseInt(this.dataset.count) || 0;
                            count--;
                            this.dataset.count = count;
                            atualizarVisualCelula(this);
                            atualizarContagemQuadrados();
                            return;
                        }
                    }

                    if (window.rotaSelecionada.length === 0) {
                        this.dataset.count = 1;
                        atualizarVisualCelula(this);
                        window.rotaSelecionada.push(this);
                    } else {
                        let lastCell = window.rotaSelecionada[window.rotaSelecionada.length - 1];
                        let cx = parseInt(this.dataset.x);
                        let cy = parseInt(this.dataset.y);
                        let cg = this.dataset.group;
                        let ci = parseInt(this.dataset.index);
                        
                        let sx = parseInt(lastCell.dataset.x);
                        let sy = parseInt(lastCell.dataset.y);
                        let sg = lastCell.dataset.group;
                        let si = parseInt(lastCell.dataset.index);

                        let isAdjacent = false;
                        let isCurrentRedZone = isRedZone(cg, ci, cx, cy);

                        if (isCurrentRedZone && isRedZone(sg, si, sx, sy)) {
                            isAdjacent = true;
                        } else if (cg === sg) {
                            if (ci === si) {
                                if (Math.abs(cx - sx) <= 1 && Math.abs(cy - sy) <= 1) {
                                    isAdjacent = true;
                                }
                            } else if (ci === si + 1) {
                                if (cy === 0 && sy === rows - 1 && Math.abs(cx - sx) <= 1) {
                                    isAdjacent = true;
                                }
                            } else if (ci === si - 1) {
                                if (cy === rows - 1 && sy === 0 && Math.abs(cx - sx) <= 1) {
                                    isAdjacent = true;
                                }
                            }
                        }

                        if (isAdjacent) {
                            let count = parseInt(this.dataset.count) || 0;
                            count++;
                            this.dataset.count = count;
                            atualizarVisualCelula(this);
                            window.rotaSelecionada.push(this);
                        }
                    }
                    atualizarContagemQuadrados();
                });

                grid.appendChild(cell);
            }
        }
    });

    const niveisReducao = [2, 3, 5, 6];

    function reducaoAplicavel(horasTotais, reducao) {
        for (let i = niveisReducao.length - 1; i >= 0; i--) {
            const nivel = niveisReducao[i];
            if (nivel <= reducao && horasTotais >= nivel * 2) return nivel;
        }
        return 0;
    }

    function calcularTempo() {
        window.calcularTempoObj = calcularTempo;

        const quadrados = parseInt(inputQuadrados.value) || 0;
        let tempoPorQuadrado = 0;
        let isIndividual = false;

        if (selectBarco.value === 'custom') {
            tempoPorQuadrado = parseInt(tempoCustomInput.value) || 0;
        } else {
            tempoPorQuadrado = parseInt(selectBarco.value) || 0;
            if (selectBarco.selectedIndex > 0) {
                isIndividual = selectBarco.options[selectBarco.selectedIndex].parentNode.label === "Individual";
            }
        }

        if (isIndividual) {
            navegadorContainer.style.display = 'none';
            selectReducao.value = '0';
        } else {
            navegadorContainer.style.display = '';
        }

        let ignoredSeas = [];
        const btnVale = document.getElementById('btn-vale-nav');
        if (btnVale && btnVale.getAttribute('data-status') === 'sim') {
            const selectsContainer = document.getElementById('vales-selects-container');
            if (selectsContainer) {
                selectsContainer.querySelectorAll('select').forEach(sel => {
                    if (sel.value && !ignoredSeas.includes(sel.value)) ignoredSeas.push(sel.value);
                });
            }
        }

        if (quadrados > 1 && tempoPorQuadrado > 0) {
            let squaresToCount = 0;
            
            window.rotaSelecionada.forEach(cell => {
                let index = parseInt(cell.dataset.index);
                let group = cell.dataset.group;
                let mapKey = "";
                
                if (group === 'left' || group === 'right') {
                    if (index === 0 && group === 'left') mapKey = 'north-blue';
                    else if (index === 0 && group === 'right') mapKey = 'east-blue';
                    else if (index === 1 && group === 'left') mapKey = 'calm-belt-north';
                    else if (index === 1 && group === 'right') mapKey = 'calm-belt-east';
                    else if (index === 2 && group === 'left') mapKey = 'novo-mundo';
                    else if (index === 2 && group === 'right') mapKey = 'paraiso';
                    else if (index === 3 && group === 'left') mapKey = 'calm-belt-west';
                    else if (index === 3 && group === 'right') mapKey = 'calm-belt-south';
                    else if (index === 4 && group === 'left') mapKey = 'west-blue';
                    else if (index === 4 && group === 'right') mapKey = 'south-blue';
                } else {
                    if (group === 'north-blue-page') mapKey = 'north-blue';
                    else if (group === 'east-blue-page') mapKey = 'east-blue';
                    else if (group === 'west-blue-page') mapKey = 'west-blue';
                    else if (group === 'south-blue-page') mapKey = 'south-blue';
                    else if (group === 'novo-mundo-page') mapKey = 'novo-mundo';
                    else if (group === 'paraiso-page') mapKey = 'paraiso';
                    else if (group === 'calm-belt-page') {
                        if (index === 0) mapKey = 'calm-belt-north';
                        else if (index === 1) mapKey = 'calm-belt-east';
                        else if (index === 2) mapKey = 'calm-belt-west';
                        else if (index === 3) mapKey = 'calm-belt-south';
                    }
                }
                
                let seaName = window.mapKeyToName ? window.mapKeyToName[mapKey] : "";
                if (!ignoredSeas.includes(seaName)) {
                    squaresToCount++;
                }
            });

            let horasTotais = squaresToCount * tempoPorQuadrado;
            
            const reducao = parseInt(selectReducao.value, 10) || 0;
            const reducaoAplicada = isIndividual ? 0 : reducaoAplicavel(horasTotais, reducao);
            horasTotais -= reducaoAplicada;

            const agora = new Date();
            const dataChegada = new Date(agora.getTime() + (horasTotais * 60 * 60 * 1000));
            
            const diaSaida = String(agora.getDate()).padStart(2, '0');
            const mesSaida = String(agora.getMonth() + 1).padStart(2, '0');
            const anoSaida = agora.getFullYear();
            const horaSaida = String(agora.getHours()).padStart(2, '0');
            const minSaida = String(agora.getMinutes()).padStart(2, '0');
            const stringSaida = `${horaSaida}h${minSaida} do dia ${diaSaida}/${mesSaida}/${anoSaida}`;

            const dia = String(dataChegada.getDate()).padStart(2, '0');
            const mes = String(dataChegada.getMonth() + 1).padStart(2, '0');
            const ano = dataChegada.getFullYear();
            const hora = String(dataChegada.getHours()).padStart(2, '0');
            const minuto = String(dataChegada.getMinutes()).padStart(2, '0');
            const stringChegada = `${hora}h${minuto} do dia ${dia}/${mes}/${ano}`;

            const estaminaTotal = (Math.max(quadrados - 1, 0) * 2000).toLocaleString('pt-BR');
            let nomeBarco = selectBarco.options[selectBarco.selectedIndex] ? selectBarco.options[selectBarco.selectedIndex].text : '';
            
            if (selectBarco.value === 'custom') {
                nomeBarco = `Personalizado (${tempoPorQuadrado}h/q)`;
            }

            const papeisNav = { 2: "Marujo", 3: "Timoneiro", 5: "Capitão dos Ventos", 6: "Navegador" };
            let papel = "Navegador";
            if (!isIndividual && papeisNav[reducao]) {
                papel = papeisNav[reducao];
            }

            let nomeLocalInicio = "Alto-Mar";
            let nomeLocalFim = "Alto-Mar";
            if (window.rotaSelecionada && window.rotaSelecionada.length > 0) {
                let firstCell = window.rotaSelecionada[0];
                let lastCell = window.rotaSelecionada[window.rotaSelecionada.length - 1];
                nomeLocalInicio = window.obterNomeLocal(firstCell.dataset.group, firstCell.dataset.index, firstCell.dataset.coord);
                nomeLocalFim = window.obterNomeLocal(lastCell.dataset.group, lastCell.dataset.index, lastCell.dataset.coord);
            }

            let relatorioVisual = `<div class="sx25">`;
            relatorioVisual += `*Saindo de:* ${nomeLocalInicio} [${stringSaida}]\n`;
            relatorioVisual += `*Destino Final:* ${nomeLocalFim} [${stringChegada}]\n`;
            
            if (ignoredSeas.length > 0) {
                let orderedIgnoredSeas = window.getMaresNaRota().filter(mar => ignoredSeas.includes(mar));
                if (orderedIgnoredSeas.length === 1) {
                    relatorioVisual += `\n<span class="sx26">*Detalhe:* Vale Navegação usado no [${orderedIgnoredSeas[0]}]</span>\n`;
                } else if (orderedIgnoredSeas.length > 1) {
                    let lastSea = orderedIgnoredSeas.pop();
                    relatorioVisual += `\n<span class="sx26">*Detalhe:* Vales Navegação usados no [${orderedIgnoredSeas.join('], [')}] e [${lastSea}]</span>\n`;
                }
            }
            
            relatorioVisual += `\n*Meio de Transporte:* ${nomeBarco}\n\n`;
            
            if (isIndividual) {
                relatorioVisual += `*Custo de Estamina:* ${estaminaTotal}\n`;
            }
            
            relatorioVisual += `*${papel}:* \n`;
            relatorioVisual += `*Tripulantes:* \n`;
            if (!isIndividual && reducao > 0 && reducaoAplicada !== reducao) {
                const exigencia = `A viagem precisa ter no mínimo ${reducao * 2} horas`;
                if (reducaoAplicada > 0) {
                    relatorioVisual += `\n<span class="sx27">*Atenção:* redução de ${reducao} horas não aplicada. ${exigencia}. Foi aplicada a redução de ${reducaoAplicada} ${reducaoAplicada === 1 ? 'hora' : 'horas'} (${papeisNav[reducaoAplicada]}).</span>\n`;
                } else {
                    relatorioVisual += `\n<span class="sx27">*Atenção:* redução de ${reducao} horas não aplicada. ${exigencia}.</span>\n`;
                }
            }
            relatorioVisual += `</div>`;

            resultadoTexto.innerHTML = relatorioVisual;
        } else {
            resultadoTexto.innerHTML = `<div class="sx28">Tempo Total: 0h (Você está parado)</div>`;
        }
    }

    window.copiarRelatorio = function(btn) {
        const quadrados = parseInt(inputQuadrados.value) || 0;
        let tempoPorQuadrado = 0;
        if (selectBarco.value === 'custom') {
            tempoPorQuadrado = parseInt(tempoCustomInput.value) || 0;
        } else {
            tempoPorQuadrado = parseInt(selectBarco.value) || 0;
        }
        
        if (quadrados <= 0 || tempoPorQuadrado <= 0) {
            const originalText = btn.innerText;
            btn.innerText = '❌ Rota Inválida!';
            btn.style.backgroundColor = '#d32f2f';
            setTimeout(() => {
                btn.innerText = originalText;
                btn.style.backgroundColor = 'var(--accent-color)';
            }, 1000);
            return;
        }

        let isIndividual = false;
        if (selectBarco.selectedIndex > 0) {
            isIndividual = selectBarco.options[selectBarco.selectedIndex].parentNode.label === "Individual";
        }
        
        let ignoredSeas = [];
        const btnVale = document.getElementById('btn-vale-nav');
        if (btnVale && btnVale.getAttribute('data-status') === 'sim') {
            const selectsContainer = document.getElementById('vales-selects-container');
            if (selectsContainer) {
                selectsContainer.querySelectorAll('select').forEach(sel => {
                    if (sel.value && !ignoredSeas.includes(sel.value)) ignoredSeas.push(sel.value);
                });
            }
        }
        
        let squaresToCount = 0;
        window.rotaSelecionada.forEach(cell => {
            let index = parseInt(cell.dataset.index);
            let group = cell.dataset.group;
            let mapKey = "";
            
            if (group === 'left' || group === 'right') {
                if (index === 0 && group === 'left') mapKey = 'north-blue';
                else if (index === 0 && group === 'right') mapKey = 'east-blue';
                else if (index === 1 && group === 'left') mapKey = 'calm-belt-north';
                else if (index === 1 && group === 'right') mapKey = 'calm-belt-east';
                else if (index === 2 && group === 'left') mapKey = 'novo-mundo';
                else if (index === 2 && group === 'right') mapKey = 'paraiso';
                else if (index === 3 && group === 'left') mapKey = 'calm-belt-west';
                else if (index === 3 && group === 'right') mapKey = 'calm-belt-south';
                else if (index === 4 && group === 'left') mapKey = 'west-blue';
                else if (index === 4 && group === 'right') mapKey = 'south-blue';
            } else {
                if (group === 'north-blue-page') mapKey = 'north-blue';
                else if (group === 'east-blue-page') mapKey = 'east-blue';
                else if (group === 'west-blue-page') mapKey = 'west-blue';
                else if (group === 'south-blue-page') mapKey = 'south-blue';
                else if (group === 'novo-mundo-page') mapKey = 'novo-mundo';
                else if (group === 'paraiso-page') mapKey = 'paraiso';
                else if (group === 'calm-belt-page') {
                    if (index === 0) mapKey = 'calm-belt-north';
                    else if (index === 1) mapKey = 'calm-belt-east';
                    else if (index === 2) mapKey = 'calm-belt-west';
                    else if (index === 3) mapKey = 'calm-belt-south';
                }
            }
            
            let seaName = window.mapKeyToName ? window.mapKeyToName[mapKey] : "";
            if (!ignoredSeas.includes(seaName)) {
                squaresToCount++;
            }
        });

        let horasTotais = squaresToCount * tempoPorQuadrado;
        const reducao = parseInt(selectReducao.value, 10) || 0;
        horasTotais -= isIndividual ? 0 : reducaoAplicavel(horasTotais, reducao);

        const agora = new Date();
        const dataChegada = new Date(agora.getTime() + (horasTotais * 60 * 60 * 1000));
        
        const diaSaida = String(agora.getDate()).padStart(2, '0');
        const mesSaida = String(agora.getMonth() + 1).padStart(2, '0');
        const anoSaida = agora.getFullYear();
        const horaSaida = String(agora.getHours()).padStart(2, '0');
        const minSaida = String(agora.getMinutes()).padStart(2, '0');
        const stringSaida = `${horaSaida}h${minSaida} do dia ${diaSaida}/${mesSaida}/${anoSaida}`;

        const dia = String(dataChegada.getDate()).padStart(2, '0');
        const mes = String(dataChegada.getMonth() + 1).padStart(2, '0');
        const ano = dataChegada.getFullYear();
        const hora = String(dataChegada.getHours()).padStart(2, '0');
        const minuto = String(dataChegada.getMinutes()).padStart(2, '0');
        const stringChegada = `${hora}h${minuto} do dia ${dia}/${mes}/${ano}`;

        const estaminaTotal = (Math.max(quadrados - 1, 0) * 2000).toLocaleString('pt-BR');
        let nomeBarco = selectBarco.options[selectBarco.selectedIndex].text;
        if (selectBarco.value === 'custom') {
            nomeBarco = `Personalizado (${tempoPorQuadrado}h/q)`;
        }

        const papeisNav = { 2: "Marujo", 3: "Timoneiro", 5: "Capitão dos Ventos", 6: "Navegador" };
        let papel = "Navegador";
        if (!isIndividual && papeisNav[reducao]) {
            papel = papeisNav[reducao];
        }

        let nomeLocalInicio = "Alto-Mar";
        let nomeLocalFim = "Alto-Mar";
        if (window.rotaSelecionada && window.rotaSelecionada.length > 0) {
            let firstCell = window.rotaSelecionada[0];
            let lastCell = window.rotaSelecionada[window.rotaSelecionada.length - 1];
            nomeLocalInicio = window.obterNomeLocal(firstCell.dataset.group, firstCell.dataset.index, firstCell.dataset.coord);
            nomeLocalFim = window.obterNomeLocal(lastCell.dataset.group, lastCell.dataset.index, lastCell.dataset.coord);
        }

        if (quadrados <= 1) {
            const originalText = btn.innerText;
            btn.innerText = '⚠️ Selecione ao menos 2 quadrados!';
            btn.style.backgroundColor = '#d32f2f';
            setTimeout(() => {
                btn.innerText = originalText;
                btn.style.backgroundColor = 'var(--accent-color)';
            }, 2000);
            return;
        }

        let relatorio = `*Saindo de:* ${nomeLocalInicio} [${stringSaida}]\n`;
        relatorio += `*Destino Final:* ${nomeLocalFim} [${stringChegada}]\n`;
        
        if (ignoredSeas.length > 0) {
            let orderedIgnoredSeas = window.getMaresNaRota().filter(mar => ignoredSeas.includes(mar));
            if (orderedIgnoredSeas.length === 1) {
                relatorio += `*Detalhe:* Vale Navegação usado no [${orderedIgnoredSeas[0]}]\n`;
            } else if (orderedIgnoredSeas.length > 1) {
                let lastSea = orderedIgnoredSeas.pop();
                relatorio += `*Detalhe:* Vales Navegação usados no [${orderedIgnoredSeas.join('], [')}] e [${lastSea}]\n`;
            }
        }
        
        relatorio += `\n*Meio de Transporte:* ${nomeBarco}\n\n`;
        
        if (isIndividual) {
            relatorio += `*Custo de Estamina:* ${estaminaTotal}\n`;
        }
        
        relatorio += `*${papel}:* \n`;
        relatorio += `*Tripulantes:* `;

        if (btn.dataset.copying) return;
        btn.dataset.copying = "true";
        window.copiarTextoUniversal(relatorio).then(() => {
            const originalText = btn.innerText;
            btn.innerText = '✅ Relatório Copiado!';
            btn.style.backgroundColor = '#00b37e';
            setTimeout(() => {
                btn.innerText = originalText;
                btn.style.backgroundColor = 'var(--accent-color)';
                delete btn.dataset.copying;
            }, 1000);
        }).catch(err => {
            const originalText = btn.innerText;
            btn.innerText = '❌ Erro ao copiar';
            btn.style.backgroundColor = '#d32f2f';
            setTimeout(() => {
                btn.innerText = originalText;
                btn.style.backgroundColor = 'var(--accent-color)';
                delete btn.dataset.copying;
            }, 1000);
        });
    }

    function copiarMapa(container, btn) {
        const img = container.querySelector('img');
        if (!img || !img.complete) {
            const originalText = btn.innerText;
            btn.innerText = '❌ Aguarde carregar';
            btn.style.backgroundColor = '#d32f2f';
            setTimeout(() => {
                btn.innerText = originalText;
                btn.style.backgroundColor = 'var(--accent-color)';
            }, 1000);
            return;
        }

        let fileName = 'mapa-new-seas.png';
        try {
            let decodedSrc = decodeURIComponent(img.src);
            fileName = decodedSrc.split('/').pop().split('?')[0] || fileName;
        } catch(err) {}

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        
        const hasGrid = container.querySelector('.grid-overlay');
        
        if (hasGrid) {
            const cellWidth = canvas.width / cols;
            const cellHeight = canvas.height / rows;
            
            ctx.lineWidth = Math.max(1, canvas.width / 1500); 
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
            ctx.beginPath();
            for(let i = 1; i < cols; i++) {
                ctx.moveTo(i * cellWidth, 0);
                ctx.lineTo(i * cellWidth, canvas.height);
            }
            for(let i = 1; i < rows; i++) {
                ctx.moveTo(0, i * cellHeight);
                ctx.lineTo(canvas.width, i * cellHeight);
            }
            ctx.stroke();
            
            const gridCells = container.querySelectorAll('.grid-cell.selected');
            const radius = Math.min(cellWidth, cellHeight) * 0.15; 
            
            gridCells.forEach(cell => {
                const x = parseInt(cell.dataset.x);
                const y = parseInt(cell.dataset.y);
                const cx = (x + 0.5) * cellWidth;
                const cy = (y + 0.5) * cellHeight;
                let count = parseInt(cell.dataset.count) || 1;
                
                if (count > 1) {
                    ctx.fillStyle = 'rgba(211, 47, 47, 0.6)';
                } else {
                    ctx.fillStyle = 'rgba(103, 58, 183, 0.4)';
                }
                ctx.fillRect(x * cellWidth, y * cellHeight, cellWidth, cellHeight);
                
                ctx.beginPath();
                ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
                ctx.fillStyle = '#ffffff';
                ctx.fill();
                ctx.lineWidth = radius * 0.3;
                ctx.strokeStyle = '#000000';
                ctx.stroke();

                if (count > 1) {
                    ctx.fillStyle = '#ffffff';
                    ctx.font = `bold ${Math.max(10, cellWidth * 0.35)}px sans-serif`;
                    ctx.textAlign = 'right';
                    ctx.textBaseline = 'top';
                    ctx.fillText(count.toString(), (x + 1) * cellWidth - 3, y * cellHeight + 3);
                }
            });
        }
        
        try {
            const blobPromise = new Promise(resolve => {
                canvas.toBlob(blob => resolve(blob), 'image/png');
            });
            const item = new ClipboardItem({ "image/png": blobPromise });
            
            navigator.clipboard.write([item]).then(() => {
                const originalText = btn.innerText;
                btn.innerText = '✅ Copiado!';
                btn.style.backgroundColor = '#00b37e';
                setTimeout(() => {
                    btn.innerText = originalText;
                    btn.style.backgroundColor = 'var(--accent-color)';
                }, 1000);
            }).catch(err => {
                const originalText = btn.innerText;
                const link = document.createElement('a');
                link.download = fileName;
                link.href = canvas.toDataURL('image/png');
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);

                btn.innerText = '📥 Baixado!';
                btn.style.backgroundColor = '#2196F3';
                setTimeout(() => {
                    btn.innerText = originalText;
                    btn.style.backgroundColor = 'var(--accent-color)';
                }, 2000);
            });
        } catch (err) {
            const originalText = btn.innerText;
            const link = document.createElement('a');
            link.download = fileName;
            link.href = canvas.toDataURL('image/png');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            btn.innerText = '📥 Baixado!';
            btn.style.backgroundColor = '#2196F3';
            setTimeout(() => {
                btn.innerText = originalText;
                btn.style.backgroundColor = 'var(--accent-color)';
            }, 2000);
        }
    }

    selectBarco.addEventListener('change', function() {
        const dicaCustom = document.getElementById('tempo-custom-dica');
        if (this.value === 'custom') {
            tempoCustomInput.style.display = 'block';
            if (dicaCustom) dicaCustom.style.display = 'block';
        } else {
            tempoCustomInput.style.display = 'none';
            tempoCustomInput.value = '';
            if (dicaCustom) dicaCustom.style.display = 'none';
        }
        calcularTempo();
    });
    if (tempoCustomInput) {
        tempoCustomInput.addEventListener('input', calcularTempo);
    }
    selectReducao.addEventListener('change', calcularTempo);
}

function updateGeoWriterStats(box) {
    if (!box) return;
    let textarea = box.querySelector('textarea');
    let btn = box.querySelector('.btn-toggle-nav');
    if (!textarea || !btn) return;
    let mar = box.getAttribute('data-mar');
    let status = btn.getAttribute('data-status');
    let textVal = textarea.value;
    let chars = textVal.length;
    let paras = textVal.trim() === "" ? 0 : textVal.split(/\n+/).filter(p => p.trim().length > 0).length;
    let minC = 1200;
    if (mar === 'blues') {
        minC = (status === 'sim') ? 720 : 1200;
    } else if (mar === 'paraiso') {
        minC = (status === 'sim') ? 1440 : 2400;
    } else if (mar === 'novomundo') {
        minC = (status === 'sim') ? 2400 : 3600;
    } else if (mar === 'calmbelt') {
        minC = (status === 'sim') ? 3000 : 4500;
    }
    let charsEl = box.querySelector('.scene-chars');
    let parasEl = box.querySelector('.scene-paras');
    let statusEl = box.querySelector('.scene-status');
    if (charsEl) charsEl.textContent = chars.toLocaleString('pt-BR');
    if (parasEl) parasEl.textContent = paras.toLocaleString('pt-BR');
    if (statusEl) {
        if (chars >= minC) {
            statusEl.textContent = "(✔️ Alcançou o mínimo de " + minC.toLocaleString('pt-BR') + ")";
            statusEl.style.color = "#4caf50";
        } else {
            let faltam = minC - chars;
            statusEl.textContent = "(❌ Faltam " + faltam.toLocaleString('pt-BR') + ")";
            statusEl.style.color = "#f44336";
        }
    }
}
document.querySelectorAll('.geo-writer-box').forEach(box => {
    let textarea = box.querySelector('textarea');
    let btn = box.querySelector('.btn-toggle-nav');
    let btnCopiar = box.querySelector('.btn-copiar-contador');
    if (textarea) {
        textarea.addEventListener('input', () => {
            updateGeoWriterStats(box);
        });
        updateGeoWriterStats(box);
    }
    if (btn) {
        btn.addEventListener('click', () => {
            let current = btn.getAttribute('data-status');
            if (current === 'sim') {
                btn.setAttribute('data-status', 'nao');
                btn.textContent = 'Jogador Navegador: Não';
            } else {
                btn.setAttribute('data-status', 'sim');
                btn.textContent = 'Jogador Navegador: Sim';
            }
            updateGeoWriterStats(box);
        });
    }
    if (btnCopiar && textarea) {
        btnCopiar.addEventListener('click', () => {
            if (!textarea.value) return;
            window.copiarTextoUniversal(textarea.value).then(() => {
                let originalText = btnCopiar.textContent;
                let originalBg = btnCopiar.style.backgroundColor;
                let originalColor = btnCopiar.style.color;
                btnCopiar.textContent = "Texto Copiado!";
                btnCopiar.style.backgroundColor = "#4caf50";
                btnCopiar.style.color = "#fff";
                setTimeout(() => {
                    btnCopiar.textContent = originalText;
                    btnCopiar.style.backgroundColor = originalBg;
                    btnCopiar.style.color = originalColor;
                }, 1000);
            });
        });
    }
});

document.addEventListener('DOMContentLoaded', () => {
    const adminBox = document.getElementById('admin-generator-extra');
    if (adminBox) {
        const inputBase = document.getElementById('pontosBase');
        const checkHaki = document.getElementById('checkHaki');
        const checkAkuma = document.getElementById('checkAkuma');
        const check40k = document.getElementById('check40k');
        const selectExtraMar = document.getElementById('extra-mar');
        const lbl40kExtra = document.getElementById('lbl-40k-extra');

        if (selectExtraMar) {
            selectExtraMar.addEventListener('change', () => {
                if (selectExtraMar.value === 'blues') {
                    lbl40kExtra.textContent = "Tem 20.000 pontos ou mais?";
                } else {
                    lbl40kExtra.textContent = "Tem 40.000 pontos ou mais?";
                }
                gerarTextoRecompensa();
            });
        }
        const selectLinhagem = document.getElementById('linhagem');
        const inputNpc = document.getElementById('npcNome');
        const radiosBarco = document.querySelectorAll('input[name="barco"]');
        const btnClearBarco = document.getElementById('btn-clear-barco');
        const preResultado = document.getElementById('resultado');
        const btnCopiar = document.getElementById('btn-copiar-resultado');

        function formatarNum(num) {
            return num.toLocaleString('pt-BR');
        }

        const inputNarradores = document.getElementById('narradoresCacada');
        const containerNarradores = document.getElementById('container-nomes-narradores');
        const preResultadoCacada = document.getElementById('resultadoCacada');
        const btnCopiarCacada = document.getElementById('btn-copiar-resultado-cacada');
        const btnAddProcurado = document.getElementById('btn-add-procurado');
        const btnRemProcurado = document.getElementById('btn-rem-procurado');
        const containerProcurados = document.getElementById('container-procurados');
        const btnAddJogadorCacada = document.getElementById('btn-add-jogador-cacada');
        const btnRemJogadorCacada = document.getElementById('btn-rem-jogador-cacada');
        const containerJogadoresCacada = document.getElementById('container-jogadores-cacada');
        const checkNarradorVenceuCacada = document.getElementById('checkNarradorVenceuCacada');

        if (checkNarradorVenceuCacada) checkNarradorVenceuCacada.addEventListener('change', gerarTextoCacada);

        let listaProcuradosCache = {
            "North Blue": [],
            "South Blue": [],
            "East Blue": [],
            "West Blue": [],
            "Paraíso": [],
            "Novo Mundo": [],
            "Calm Belt": []
        };

        function atualizarLabels40kCacada() {
            let isBlues = false;
            const containerProcurados = document.getElementById('container-procurados');
            if (containerProcurados) {
                const rows = containerProcurados.querySelectorAll('.procurado-row');
                rows.forEach(r => {
                    const sel = r.querySelector('.select-procurado');
                    if (sel && sel.value !== '' && sel.value !== 'manual') {
                        const opt = sel.options[sel.selectedIndex];
                        if (opt && opt.parentElement && opt.parentElement.label && opt.parentElement.label.includes('Blue')) {
                            isBlues = true;
                        }
                    }
                });
            }
            const text = isBlues ? "Tem 20.000 pontos ou mais?" : "Tem 40.000 pontos ou mais?";
            const containerJogadoresCacada = document.getElementById('container-jogadores-cacada');
            if (containerJogadoresCacada) {
                containerJogadoresCacada.querySelectorAll('.lbl-40k-cacada').forEach(lbl => lbl.textContent = text);
            }
        }

        function atualizarEventosProcurado(row) {
            const select = row.querySelector('.select-procurado');
            const inputManual = row.querySelector('.input-procurado-manual');
            const inputValor = row.querySelector('.input-valor-manual');

            select.addEventListener('change', function() {
                if (this.value === 'manual') {
                    inputManual.style.display = 'block';
                    inputValor.style.display = 'block';
                } else {
                    inputManual.style.display = 'none';
                    inputValor.style.display = 'none';
                    inputManual.value = '';
                    inputValor.value = '';
                }
                atualizarLabels40kCacada();
                gerarTextoCacada();
            });

            inputManual.addEventListener('input', gerarTextoCacada);
            inputValor.addEventListener('input', function(e) {
                let valor = e.target.value.replace(/\D/g, '');
                if (valor !== '') {
                    e.target.value = formatarNum(parseInt(valor, 10));
                } else {
                    e.target.value = '';
                }
                gerarTextoCacada();
            });
        }

        function popularSelect(select) {
            select.innerHTML = '<option value="" disabled selected>Selecione um procurado...</option>';
            
            const ordemMares = ["North Blue", "South Blue", "East Blue", "West Blue", "Paraíso", "Novo Mundo", "Calm Belt"];
            
            ordemMares.forEach(mar => {
                if (listaProcuradosCache[mar]) {
                    const optgroup = document.createElement('optgroup');
                    optgroup.label = mar;
                    
                    if (listaProcuradosCache[mar].length > 0) {
                        listaProcuradosCache[mar].forEach(p => {
                            const option = document.createElement('option');
                            option.value = p.recompensa;
                            option.textContent = p.nome;
                            optgroup.appendChild(option);
                        });
                    } else if (mar === "Calm Belt") {
                        const option = document.createElement('option');
                        option.disabled = true;
                        option.textContent = 'Nenhum procurado';
                        optgroup.appendChild(option);
                    }
                    
                    if (optgroup.children.length > 0) {
                        select.appendChild(optgroup);
                    }
                }
            });

            Object.keys(listaProcuradosCache).forEach(mar => {
                if (!ordemMares.includes(mar) && listaProcuradosCache[mar].length > 0) {
                    const optgroup = document.createElement('optgroup');
                    optgroup.label = mar;
                    listaProcuradosCache[mar].forEach(p => {
                        const option = document.createElement('option');
                        option.value = p.recompensa;
                        option.textContent = p.nome;
                        optgroup.appendChild(option);
                    });
                    select.appendChild(optgroup);
                }
            });

            const optionManual = document.createElement('option');
            optionManual.value = 'manual';
            optionManual.textContent = '✏️ Inserir Manualmente';
            select.appendChild(optionManual);
        }

        function atualizarLabelsCacada() {
            const qtdP = containerProcurados.querySelectorAll('.procurado-row').length;
            const labelP = document.getElementById('label-procurados-cacados');
            if (labelP) labelP.textContent = qtdP > 1 ? "Procurados Caçados" : "Procurado Caçado";

            const qtdJ = containerJogadoresCacada.querySelectorAll('.jogador-row').length;
            const labelJ = document.getElementById('label-jogadores-cacadores');
            if (labelJ) labelJ.textContent = qtdJ > 1 ? "Jogadores Caçadores" : "Jogador Caçador";
        }

        if (containerProcurados) {
            fetch('cacadas.html')
                .then(response => response.text())
                .then(html => {
                    const parser = new DOMParser();
                    const doc = parser.parseFromString(html, 'text/html');
                    
                    doc.querySelectorAll('.bounty-grid').forEach(grid => {
                        const dataSea = grid.getAttribute('data-sea');
                        let seaName = "Outros";
                        if (dataSea === "north-blue") seaName = "North Blue";
                        else if (dataSea === "south-blue") seaName = "South Blue";
                        else if (dataSea === "east-blue") seaName = "East Blue";
                        else if (dataSea === "west-blue") seaName = "West Blue";
                        else if (dataSea === "grand-line" || dataSea === "paraiso") seaName = "Paraíso";
                        else if (dataSea === "novo-mundo") seaName = "Novo Mundo";
                        else if (dataSea === "calm-belt") seaName = "Calm Belt";

                        if (!listaProcuradosCache[seaName]) {
                            listaProcuradosCache[seaName] = [];
                        }
                        
                        grid.querySelectorAll('.bounty-card').forEach(card => {
                            const nameEl = card.querySelector('.bounty-name');
                            const valueEl = card.querySelector('.bounty-value');
                            if (nameEl && valueEl) {
                                listaProcuradosCache[seaName].push({
                                    nome: nameEl.textContent.trim(),
                                    recompensa: valueEl.textContent.replace(/\D/g, '')
                                });
                            }
                        });
                    });
                    
                    Object.keys(listaProcuradosCache).forEach(mar => {
                        listaProcuradosCache[mar].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
                    });
                    
                    const firstSelect = containerProcurados.querySelector('.select-procurado');
                    if (firstSelect) {
                        popularSelect(firstSelect);
                        atualizarEventosProcurado(containerProcurados.querySelector('.procurado-row'));
                    }
                })
                .catch(err => {
                    const firstSelect = containerProcurados.querySelector('.select-procurado');
                    if (firstSelect) firstSelect.innerHTML = '<option value="" disabled selected>Erro ao carregar procurados</option>';
                });
                

            if (btnAddProcurado) {
                btnAddProcurado.addEventListener('click', () => {
                    const novaRow = document.createElement('div');
                    novaRow.className = 'procurado-row';
                    novaRow.classList.add('sx88');
                    novaRow.innerHTML = `
                        <select class="select-procurado sx29"></select>
                        <input type="text" class="input-procurado-manual" placeholder="Procurado (Manual)" style="flex: 2; display: none;">
                        <input type="text" class="input-valor-manual" placeholder="Recompensa (฿)" style="flex: 1; display: none;">
                    `;
                    containerProcurados.appendChild(novaRow);
                    popularSelect(novaRow.querySelector('.select-procurado'));
                    atualizarEventosProcurado(novaRow);
                    atualizarLabelsCacada();
                    gerarTextoCacada();
                });
            }

            if (btnRemProcurado) {
                btnRemProcurado.addEventListener('click', () => {
                    const rows = containerProcurados.querySelectorAll('.procurado-row');
                    if (rows.length > 1) {
                        containerProcurados.removeChild(rows[rows.length - 1]);
                        atualizarLabelsCacada();
                        atualizarLabels40kCacada();
                        gerarTextoCacada();
                    }
                });
            }
        }
        
        function attachJogadorEvents(row) {
            row.querySelector('.nome-jogador-cacada').addEventListener('input', gerarTextoCacada);
            row.querySelector('.check-haki-cacada').addEventListener('change', gerarTextoCacada);
            row.querySelector('.check-akuma-cacada').addEventListener('change', gerarTextoCacada);
            row.querySelector('.check-40k-cacada').addEventListener('change', gerarTextoCacada);
            row.querySelector('.pct-cabeca-cacada').addEventListener('input', () => {
                ajustarPctCabecaCacada(row);
                gerarTextoCacada();
            });
        }

        function ajustarPctCabecaCacada(rowAlterada) {
            const campos = Array.from(containerJogadoresCacada.querySelectorAll('.pct-cabeca-cacada'));
            if (rowAlterada) {
                const campo = rowAlterada.querySelector('.pct-cabeca-cacada');
                const outros = campos.filter(c => c !== campo).reduce((t, c) => t + (parseFloat(c.value) || 0), 0);
                const limite = Math.max(0, 50 - outros);
                let v = parseFloat(campo.value);
                if (campo.value !== '' && (isNaN(v) || v < 0)) campo.value = 0;
                else if (v > limite) campo.value = limite;
            }
            const total = campos.reduce((t, c) => t + (parseFloat(c.value) || 0), 0);
            containerJogadoresCacada.querySelectorAll('.dica-pct-cabeca-cacada').forEach(d => {
                d.textContent = 'Total distribuído: ' + total + '% de 50% (restam ' + (50 - total) + '%)';
            });
        }

        if (btnAddJogadorCacada) {
            btnAddJogadorCacada.addEventListener('click', () => {
                const novaRow = document.createElement('div');
                novaRow.className = 'jogador-row';
                novaRow.classList.add('sx89');
                novaRow.innerHTML = `
                    <input type="text" class="nome-jogador-cacada sx30" placeholder="Nome do Jogador">
                    <div class="admin-checkbox-group sx31">
                        <label><input type="checkbox" class="check-haki-cacada sx32"> Tem Haki?</label>
                        <label><input type="checkbox" class="check-akuma-cacada sx32"> Tem Fruta?</label>
                        <label><input type="checkbox" class="check-40k-cacada sx32"> <span class="lbl-40k-cacada">Tem 40.000 pontos ou mais?</span></label>
                    </div>
                    <div class="input-group sx35">
                        <label>Porcentagem da recompensa do procurado na cabeça (0 a 50)</label>
                        <input type="number" class="pct-cabeca-cacada sx36" min="0" max="50" step="1" value="0">
                        <small class="dica-pct-cabeca-cacada"></small>
                    </div>
                `;
                containerJogadoresCacada.appendChild(novaRow);
                attachJogadorEvents(novaRow);
                atualizarLabelsCacada();
                atualizarLabels40kCacada();
                ajustarPctCabecaCacada(null);
                gerarTextoCacada();
            });
        }

        if (btnRemJogadorCacada) {
            btnRemJogadorCacada.addEventListener('click', () => {
                const rows = containerJogadoresCacada.querySelectorAll('.jogador-row');
                if (rows.length > 1) {
                    containerJogadoresCacada.removeChild(rows[rows.length - 1]);
                    ajustarPctCabecaCacada(null);
                    atualizarLabelsCacada();
                    gerarTextoCacada();
                }
            });
        }

        if (containerJogadoresCacada) {
            const firstRow = containerJogadoresCacada.querySelector('.jogador-row');
            if (firstRow) attachJogadorEvents(firstRow);
            ajustarPctCabecaCacada(null);
        }

        function atualizarCamposNarradores() {
            let qtd = parseInt(inputNarradores.value, 10);
            if (isNaN(qtd) || qtd < 1) qtd = 1;
            
            containerNarradores.innerHTML = '';
            
            if (qtd === 1) {
                containerNarradores.innerHTML = `
                    <div class="input-group">
                        <label for="nomeNarrador1">Nome do Narrador</label>
                        <input type="text" id="nomeNarrador1" placeholder="Nome do Narrador" class="nome-narrador">
                    </div>
                `;
            } else {
                for (let i = 1; i <= qtd; i++) {
                    containerNarradores.innerHTML += `
                        <div class="sx33">
                            <div class="input-group sx34">
                                <label for="nomeNarrador${i}">Nome do Narrador ${i}</label>
                                <input type="text" id="nomeNarrador${i}" placeholder="Nome do Narrador" class="nome-narrador">
                            </div>
                            <div class="input-group sx35">
                                <label for="qtdNarracoes${i}">Narrações Feitas</label>
                                <input type="number" id="qtdNarracoes${i}" value="1" min="1" class="qtd-narracoes sx36">
                            </div>
                        </div>
                    `;
                }
            }
            
            const inputs = containerNarradores.querySelectorAll('input');
            inputs.forEach(input => input.addEventListener('input', gerarTextoCacada));
            gerarTextoCacada();
        }

        if (inputNarradores) {
            inputNarradores.addEventListener('input', atualizarCamposNarradores);
            atualizarCamposNarradores();
        }

        function gerarTextoCacada() {
            if (!containerProcurados) return;
            
            const rows = containerProcurados.querySelectorAll('.procurado-row');
            let algumProcuradoValido = false;
            let temDuplicata = false;
            let procuradosSelecionados = [];

            let blocosTexto = [];

            rows.forEach(row => {
                const select = row.querySelector('.select-procurado');
                if (select.value !== 'manual' && select.value !== '') {
                    const nomeSelect = select.options[select.selectedIndex].text;
                    if (procuradosSelecionados.includes(nomeSelect)) temDuplicata = true;
                    procuradosSelecionados.push(nomeSelect);
                }
            });

            if (temDuplicata) {
                preResultadoCacada.textContent = "Erro: Você não pode escolher o mesmo procurado duas vezes (exceto manualmente).";
                preResultadoCacada.style.color = "#f44336";
                preResultadoCacada.style.display = 'block';
                return;
            }

            preResultadoCacada.style.color = "var(--text-color)";

            let jogadoresData = [];
            if (containerJogadoresCacada) {
                containerJogadoresCacada.querySelectorAll('.jogador-row').forEach(row => {
                    let nome = row.querySelector('.nome-jogador-cacada').value.trim();
                    if (nome === '') nome = 'Jogador';
                    let hasHaki = row.querySelector('.check-haki-cacada').checked;
                    let hasAkuma = row.querySelector('.check-akuma-cacada').checked;
                    let is40k = row.querySelector('.check-40k-cacada').checked;
                    let pctCabeca = parseFloat(row.querySelector('.pct-cabeca-cacada').value) || 0;
                    pctCabeca = Math.min(50, Math.max(0, pctCabeca));
                    jogadoresData.push({ nome, hasHaki, hasAkuma, is40k, pctCabeca });
                });
            }
            if (jogadoresData.length === 0) jogadoresData.push({ nome: "Jogador", hasHaki: false, hasAkuma: false, is40k: false, pctCabeca: 0 });
            let numJogadores = jogadoresData.length;

            let qtdNarradores = parseInt(inputNarradores.value, 10) || 1;
            let totalNarracoes = 0;
            let dadosNarradores = [];
            
            if (qtdNarradores === 1) {
                let nomeNarrador = document.getElementById('nomeNarrador1') ? document.getElementById('nomeNarrador1').value.trim() : '';
                if (nomeNarrador === '') nomeNarrador = "Narrador";
                dadosNarradores.push({ nome: nomeNarrador, narracoes: 1 });
                totalNarracoes = 1;
            } else {
                for (let i = 1; i <= qtdNarradores; i++) {
                    let nome = document.getElementById(`nomeNarrador${i}`) ? document.getElementById(`nomeNarrador${i}`).value.trim() : '';
                    if (nome === '') nome = `Narrador ${i}`;
                    let narracoes = document.getElementById(`qtdNarracoes${i}`) ? parseInt(document.getElementById(`qtdNarracoes${i}`).value, 10) : 1;
                    if (isNaN(narracoes) || narracoes < 1) narracoes = 1;
                    totalNarracoes += narracoes;
                    dadosNarradores.push({ nome: nome, narracoes: narracoes });
                }
            }

            rows.forEach(row => {
                const select = row.querySelector('.select-procurado');
                const inputManual = row.querySelector('.input-procurado-manual');
                const inputValor = row.querySelector('.input-valor-manual');
                
                let rec = 0;
                let nomeProcurado = "Desconhecido";
                
                if (select.value === 'manual') {
                    let val = inputValor.value.replace(/\D/g, '');
                    rec = parseInt(val, 10) || 0;
                    nomeProcurado = inputManual.value.trim() !== '' ? inputManual.value.trim() : 'Procurado Manual';
                } else if (select.value !== "") {
                    rec = parseInt(select.value, 10) || 0;
                    nomeProcurado = select.options[select.selectedIndex].text;
                }
                
                if (rec > 0) {
                    algumProcuradoValido = true;
                    
                    let ptsBase = 0;
                    if (rec <= 49999999) ptsBase = 300;
                    else if (rec <= 99999999) ptsBase = 500;
                    else if (rec <= 199999999) ptsBase = 800;
                    else if (rec <= 299999999) ptsBase = 1000;
                    else if (rec <= 499999999) ptsBase = 1200;
                    else if (rec <= 699999999) ptsBase = 1500;
                    else if (rec <= 999999999) ptsBase = 2000;
                    else ptsBase = 2500;
                    
                    let bonusHakiAkuma = Math.floor(ptsBase / 2);
                    let berriesPorJogador = Math.floor(rec / numJogadores);
                    let restoBerries = rec % numJogadores;

                    let textoBloco = `\`\`\`Recompensas pela Caçada contra ${nomeProcurado}:\n`;
                    
                    let maiorPtsJogador = 0;
                    jogadoresData.forEach(j => {
                        let ptsJogador = ptsBase;
                        if (j.hasHaki) ptsJogador += bonusHakiAkuma;
                        if (j.hasAkuma) ptsJogador += bonusHakiAkuma;
                        if (ptsJogador > maiorPtsJogador) maiorPtsJogador = ptsJogador;
                    });

                    let narradorVenceu = checkNarradorVenceuCacada && checkNarradorVenceuCacada.checked;

                    if (narradorVenceu) {
                        textoBloco += `Recompensas dos Jogadores: Nenhuma (Narrador Venceu)\n\n`;
                        dadosNarradores.forEach((narrador, index) => {
                            let porcentagem = narrador.narracoes / totalNarracoes;
                            let ptsNarrador = Math.floor(maiorPtsJogador * porcentagem);
                            let berNarrador = Math.floor(rec * porcentagem);
                            
                            textoBloco += `Recompensas da Narração (${narrador.nome}):\n`;
                            textoBloco += `- ${formatarNum(ptsNarrador)} ${ptsNarrador === 1 ? 'ponto livre' : 'pontos livres'} e ฿${formatarNum(berNarrador)}`;
                            
                            if (index < dadosNarradores.length - 1) textoBloco += "\n\n";
                        });
                    } else {
                        jogadoresData.forEach((j, index) => {
                            let ptsJogador = ptsBase;
                            if (j.hasHaki) ptsJogador += bonusHakiAkuma;
                            if (j.hasAkuma) ptsJogador += bonusHakiAkuma;
                            

                            let berriesDeste = berriesPorJogador;
                            if (index === 0) berriesDeste += restoBerries;
                            
                            let isBluesCacada = false;
                            const rProcurados = containerProcurados.querySelectorAll('.procurado-row');
                            rProcurados.forEach(r => {
                                const sel = r.querySelector('.select-procurado');
                                if (sel && sel.value !== '' && sel.value !== 'manual') {
                                    const opt = sel.options[sel.selectedIndex];
                                    if (opt && opt.parentElement && opt.parentElement.label && opt.parentElement.label.includes('Blue')) {
                                        isBluesCacada = true;
                                    }
                                }
                            });

                            textoBloco += `Recompensas do Jogador (${j.nome}):\n`;
                            if (j.is40k) {
                                if (isBluesCacada) {
                                    if (j.hasHaki) textoBloco += `Pontos de Haki: ${formatarNum(bonusHakiAkuma)}\n`;
                                    if (j.hasAkuma) textoBloco += `Pontos de Akuma no Mi: ${formatarNum(bonusHakiAkuma)}\n`;
                                } else {
                                    textoBloco += `Pontos Livres: ${formatarNum(ptsJogador)}\n`;
                                }
                            } else {
                                textoBloco += `Pontos de Atributo: ${formatarNum(ptsBase)}\n`;
                                if (j.hasHaki) textoBloco += `Pontos de Haki: ${formatarNum(bonusHakiAkuma)}\n`;
                                if (j.hasAkuma) textoBloco += `Pontos de Akuma no Mi: ${formatarNum(bonusHakiAkuma)}\n`;
                            }
                            textoBloco += `Berries: ฿${formatarNum(berriesDeste)}\n`;
                            if (j.pctCabeca > 0) textoBloco += `Recompensa pela Cabeça: +฿${formatarNum(Math.floor(rec * j.pctCabeca / 100))}\n`;
                            textoBloco += `\n`;
                        });

                        dadosNarradores.forEach((narrador, index) => {
                            let porcentagem = narrador.narracoes / totalNarracoes;
                            
                            let ptsOpc1 = Math.floor((maiorPtsJogador / 2) * porcentagem);
                            let berOpc1 = Math.floor((rec / 2) * porcentagem);
                            let ptsOpc2 = Math.floor(maiorPtsJogador * porcentagem);
                            let berOpc3 = Math.floor(rec * porcentagem);
                            
                            textoBloco += `Recompensas da Narração (${narrador.nome}):\nPode escolher entre\n`;
                            textoBloco += `- ${formatarNum(ptsOpc1)} ${ptsOpc1 === 1 ? 'ponto livre' : 'pontos livres'} e ฿${formatarNum(berOpc1)}\n`;
                            textoBloco += `- ${formatarNum(ptsOpc2)} ${ptsOpc2 === 1 ? 'ponto livre' : 'pontos livres'}\n`;
                            textoBloco += `- ฿${formatarNum(berOpc3)}`;
                            
                            if (index < dadosNarradores.length - 1) textoBloco += "\n\n";
                        });
                    }

                    textoBloco += "\`\`\`";
                    blocosTexto.push(textoBloco);
                }
            });

            if (!algumProcuradoValido) {
                preResultadoCacada.style.display = 'none';
                return;
            }

            preResultadoCacada.textContent = blocosTexto.join("\n\n-----\n\n");
            preResultadoCacada.style.display = 'block';
            preResultadoCacada.parentElement.style.display = 'block';
        }

        if (btnCopiarCacada) {
            btnCopiarCacada.addEventListener('click', () => {
                if (!preResultadoCacada.textContent) return;
                if (btnCopiarCacada.dataset.copying) return;
                btnCopiarCacada.dataset.copying = "true";
                window.copiarTextoUniversal(preResultadoCacada.textContent).then(() => {
                    let originalText = btnCopiarCacada.textContent;
                    let originalBg = btnCopiarCacada.style.backgroundColor;
                    let originalColor = btnCopiarCacada.style.color;

                    btnCopiarCacada.textContent = "Texto Copiado!";
                    btnCopiarCacada.style.backgroundColor = "#4caf50";
                    btnCopiarCacada.style.color = "#fff";
                    
                    setTimeout(() => {
                        btnCopiarCacada.textContent = originalText;
                        btnCopiarCacada.style.backgroundColor = originalBg;
                        btnCopiarCacada.style.color = originalColor;
                        delete btnCopiarCacada.dataset.copying;
                    }, 1000);
                });
            });
        }

        const selectIlhaDom = document.getElementById('selectIlhaDominacao');
        const containerIlhaManualDom = document.getElementById('container-ilha-manual-dom');
        const inputIlhaManualDom = document.getElementById('inputIlhaManualDom');
        const selectMarManualDom = document.getElementById('selectMarManualDom');
        
        const checkGanhouPtsDom = document.getElementById('checkGanhouPtsDom');
        const inputPtsDom = document.getElementById('inputPtsDom');
        const checkGanhouBerriesDom = document.getElementById('checkGanhouBerriesDom');
        const inputBerriesDom = document.getElementById('inputBerriesDom');
        const checkGanhouNPCDom = document.getElementById('checkGanhouNPCDom');
        const checkNarradorVenceuDom = document.getElementById('checkNarradorVenceuDom');

        if (checkNarradorVenceuDom) checkNarradorVenceuDom.addEventListener('change', gerarTextoDominacao);

        const inputNarradoresDom = document.getElementById('narradoresDominacao');
        const containerNarradoresDom = document.getElementById('container-nomes-narradores-dominacao');
        const preResultadoDominacao = document.getElementById('resultadoDominacao');
        const btnCopiarDominacao = document.getElementById('btn-copiar-resultado-dominacao');
        const btnAddJogadorDom = document.getElementById('btn-add-jogador-dominacao');
        const btnRemJogadorDom = document.getElementById('btn-rem-jogador-dominacao');
        const containerJogadoresDom = document.getElementById('container-jogadores-dominacao');

        if (selectIlhaDom && typeof bancoDeIlhas !== 'undefined') {
            selectIlhaDom.innerHTML = '<option value="" disabled selected>Selecione a ilha...</option>';
            for (const [mar, ilhas] of Object.entries(bancoDeIlhas)) {
                if (mar === "Ilhas Sem Localização Exata") continue;
                const optgroup = document.createElement('optgroup');
                optgroup.label = mar;
                
                let ilhasSorted = [...ilhas].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
                ilhasSorted.forEach(ilha => {
                    const opt = document.createElement('option');
                    opt.value = ilha.nome;
                    opt.dataset.mar = mar;
                    opt.textContent = ilha.nome;
                    optgroup.appendChild(opt);
                });
                selectIlhaDom.appendChild(optgroup);
            }
            
            const optManual = document.createElement('option');
            optManual.value = 'manual';
            optManual.textContent = '✏️ Inserir Manualmente';
            selectIlhaDom.appendChild(optManual);
        }

        function atualizarLimitesDom(mar) {
            let ptsText = "";
            let berText = "";
            if (mar.includes("Blue")) {
                ptsText = "Entre 1.500 e 2.500";
                berText = "Entre 30.000.000 e 50.000.000";
            } else if (mar === "Paraíso") {
                ptsText = "Entre 2.500 e 3.500";
                berText = "Entre 50.000.000 e 100.000.000";
            } else if (mar === "Calm Belt") {
                ptsText = "Entre 3.500 e 4.500";
                berText = "Variável (Defina o valor)";
            } else if (mar === "Novo Mundo") {
                ptsText = "Entre 4.500 e 5.500";
                berText = "Entre 100.000.000 e 150.000.000";
            } else {
                ptsText = "Defina os pontos";
                berText = "Defina as berries";
            }
            if (inputPtsDom) inputPtsDom.placeholder = ptsText;
            if (inputBerriesDom) inputBerriesDom.placeholder = berText;
        }

        function atualizarLabels40kDom() {
            let isBlues = false;
            if (selectIlhaDom && selectIlhaDom.value !== "") {
                let mar = selectIlhaDom.value === 'manual' ? selectMarManualDom.value : selectIlhaDom.options[selectIlhaDom.selectedIndex].dataset.mar;
                if (mar && mar.includes('Blue')) isBlues = true;
            }
            const text = isBlues ? "Tem 20.000 pontos ou mais?" : "Tem 40.000 pontos ou mais?";
            if (containerJogadoresDom) {
                containerJogadoresDom.querySelectorAll('.lbl-40k-dom').forEach(lbl => lbl.textContent = text);
            }
        }

        if (selectIlhaDom) {
            selectIlhaDom.addEventListener('change', function() {
                if (this.value === 'manual') {
                    if (containerIlhaManualDom) containerIlhaManualDom.style.display = 'block';
                    if (selectMarManualDom) atualizarLimitesDom(selectMarManualDom.value);
                } else {
                    if (containerIlhaManualDom) containerIlhaManualDom.style.display = 'none';
                    const selectedOpt = this.options[this.selectedIndex];
                    atualizarLimitesDom(selectedOpt.dataset.mar);
                }
                atualizarLabels40kDom();
                gerarTextoDominacao();
            });
        }

        if (selectMarManualDom) selectMarManualDom.addEventListener('change', function() {
            atualizarLimitesDom(this.value);
            atualizarLabels40kDom();
            gerarTextoDominacao();
        });

        if (inputIlhaManualDom) inputIlhaManualDom.addEventListener('input', gerarTextoDominacao);
        
        if (inputPtsDom) {
            inputPtsDom.addEventListener('input', function(e) {
                let valor = e.target.value.replace(/\D/g, '');
                if (valor !== '') {
                    let num = parseInt(valor, 10);
                    if (selectIlhaDom && selectIlhaDom.value !== "") {
                        let mar = selectIlhaDom.value === 'manual' ? selectMarManualDom.value : selectIlhaDom.options[selectIlhaDom.selectedIndex].dataset.mar;
                        let maxPts = Infinity;
                        if (mar.includes("Blue")) maxPts = 2500;
                        else if (mar === "Paraíso") maxPts = 3500;
                        else if (mar === "Calm Belt") maxPts = 4500;
                        else if (mar === "Novo Mundo") maxPts = 5500;
                        
                        if (num > maxPts) num = maxPts;
                    }
                    e.target.value = formatarNum(num);
                } else {
                    e.target.value = '';
                }
                gerarTextoDominacao();
            });
            inputPtsDom.addEventListener('blur', function(e) {
                let valor = e.target.value.replace(/\D/g, '');
                if (valor !== '') {
                    let num = parseInt(valor, 10);
                    if (selectIlhaDom && selectIlhaDom.value !== "") {
                        let mar = selectIlhaDom.value === 'manual' ? selectMarManualDom.value : selectIlhaDom.options[selectIlhaDom.selectedIndex].dataset.mar;
                        let minPts = 0;
                        if (mar.includes("Blue")) minPts = 1500;
                        else if (mar === "Paraíso") minPts = 2500;
                        else if (mar === "Calm Belt") minPts = 3500;
                        else if (mar === "Novo Mundo") minPts = 4500;
                        
                        if (num < minPts) {
                            e.target.value = formatarNum(minPts);
                            gerarTextoDominacao();
                        }
                    }
                }
            });
        }
        
        if (inputBerriesDom) {
            inputBerriesDom.addEventListener('input', function(e) {
                let valor = e.target.value.replace(/\D/g, '');
                if (valor !== '') {
                    let num = parseInt(valor, 10);
                    if (selectIlhaDom && selectIlhaDom.value !== "") {
                        let mar = selectIlhaDom.value === 'manual' ? selectMarManualDom.value : selectIlhaDom.options[selectIlhaDom.selectedIndex].dataset.mar;
                        let maxBer = Infinity;
                        if (mar.includes("Blue")) maxBer = 50000000;
                        else if (mar === "Paraíso") maxBer = 100000000;
                        else if (mar === "Novo Mundo") maxBer = 150000000;
                        
                        if (maxBer !== Infinity && num > maxBer) num = maxBer;
                    }
                    e.target.value = formatarNum(num);
                } else {
                    e.target.value = '';
                }
                gerarTextoDominacao();
            });
            inputBerriesDom.addEventListener('blur', function(e) {
                let valor = e.target.value.replace(/\D/g, '');
                if (valor !== '') {
                    let num = parseInt(valor, 10);
                    if (selectIlhaDom && selectIlhaDom.value !== "") {
                        let mar = selectIlhaDom.value === 'manual' ? selectMarManualDom.value : selectIlhaDom.options[selectIlhaDom.selectedIndex].dataset.mar;
                        let minBer = 0;
                        if (mar.includes("Blue")) minBer = 30000000;
                        else if (mar === "Paraíso") minBer = 50000000;
                        else if (mar === "Novo Mundo") minBer = 100000000;
                        
                        if (num < minBer) {
                            e.target.value = formatarNum(minBer);
                            gerarTextoDominacao();
                        }
                    }
                }
            });
        }
        
        if (checkGanhouPtsDom) checkGanhouPtsDom.addEventListener('change', function() {
            if (inputPtsDom) {
                inputPtsDom.disabled = !this.checked;
                if (!this.checked) inputPtsDom.value = '';
            }
            gerarTextoDominacao();
        });
        if (checkGanhouBerriesDom) checkGanhouBerriesDom.addEventListener('change', function() {
            if (inputBerriesDom) {
                inputBerriesDom.disabled = !this.checked;
                if (!this.checked) inputBerriesDom.value = '';
            }
            gerarTextoDominacao();
        });
        if (checkGanhouNPCDom) checkGanhouNPCDom.addEventListener('change', gerarTextoDominacao);

        function atualizarLabelsDominacao() {
            const qtdJ = containerJogadoresDom.querySelectorAll('.jogador-row-dom').length;
            const labelJ = document.getElementById('label-jogadores-dominacao');
            if (labelJ) labelJ.textContent = qtdJ > 1 ? "Jogadores Dominadores" : "Jogador Dominador";
        }

        function attachJogadorDomEvents(row) {
            row.querySelector('.nome-jogador-dominacao').addEventListener('input', gerarTextoDominacao);
            row.querySelector('.check-haki-dominacao').addEventListener('change', gerarTextoDominacao);
            row.querySelector('.check-akuma-dominacao').addEventListener('change', gerarTextoDominacao);
            row.querySelector('.check-40k-dominacao').addEventListener('change', gerarTextoDominacao);
        }

        if (btnAddJogadorDom) {
            btnAddJogadorDom.addEventListener('click', () => {
                const novaRow = document.createElement('div');
                novaRow.className = 'jogador-row-dom';
                novaRow.classList.add('sx89');
                novaRow.innerHTML = `
                    <input type="text" class="nome-jogador-dominacao sx30" placeholder="Nome do Jogador">
                    <div class="admin-checkbox-group sx31">
                        <label><input type="checkbox" class="check-haki-dominacao sx32"> Tem Haki?</label>
                        <label><input type="checkbox" class="check-akuma-dominacao sx32"> Tem Fruta?</label>
                        <label><input type="checkbox" class="check-40k-dominacao sx32"> <span class="lbl-40k-dom">Tem 40.000 pontos ou mais?</span></label>
                    </div>
                `;
                containerJogadoresDom.appendChild(novaRow);
                attachJogadorDomEvents(novaRow);
                if (typeof atualizarLabelsDominacao === 'function') atualizarLabelsDominacao();
                if (typeof atualizarLabels40kDom === 'function') atualizarLabels40kDom();
                gerarTextoDominacao();
            });
        }

        if (btnRemJogadorDom) {
            btnRemJogadorDom.addEventListener('click', () => {
                const rows = containerJogadoresDom.querySelectorAll('.jogador-row-dom');
                if (rows.length > 1) {
                    containerJogadoresDom.removeChild(rows[rows.length - 1]);
                    if (typeof atualizarLabelsDominacao === 'function') atualizarLabelsDominacao();
                    gerarTextoDominacao();
                }
            });
        }

        if (containerJogadoresDom) {
            const firstRow = containerJogadoresDom.querySelector('.jogador-row-dom');
            if (firstRow) attachJogadorDomEvents(firstRow);
        }

        function atualizarCamposNarradoresDom() {
            let qtd = parseInt(inputNarradoresDom.value, 10);
            if (isNaN(qtd) || qtd < 1) qtd = 1;
            
            containerNarradoresDom.innerHTML = '';
            
            if (qtd === 1) {
                containerNarradoresDom.innerHTML = `
                    <div class="input-group">
                        <label for="nomeNarradorDom1">Nome do Narrador</label>
                        <input type="text" id="nomeNarradorDom1" placeholder="Nome do Narrador" class="nome-narrador-dom">
                    </div>
                `;
            } else {
                for (let i = 1; i <= qtd; i++) {
                    containerNarradoresDom.innerHTML += `
                        <div class="sx33">
                            <div class="input-group sx34">
                                <label for="nomeNarradorDom${i}">Nome do Narrador ${i}</label>
                                <input type="text" id="nomeNarradorDom${i}" placeholder="Nome do Narrador" class="nome-narrador-dom">
                            </div>
                            <div class="input-group sx35">
                                <label for="qtdNarracoesDom${i}">Narrações Feitas</label>
                                <input type="number" id="qtdNarracoesDom${i}" value="1" min="1" class="qtd-narracoes-dom sx36">
                            </div>
                        </div>
                    `;
                }
            }
            
            const inputs = containerNarradoresDom.querySelectorAll('input');
            inputs.forEach(input => input.addEventListener('input', gerarTextoDominacao));
            gerarTextoDominacao();
        }

        if (inputNarradoresDom) {
            inputNarradoresDom.addEventListener('input', atualizarCamposNarradoresDom);
            atualizarCamposNarradoresDom();
        }

        function gerarTextoDominacao() {
            if (!selectIlhaDom || selectIlhaDom.value === "") return;

            let mar = selectIlhaDom.value === 'manual' ? selectMarManualDom.value : selectIlhaDom.options[selectIlhaDom.selectedIndex].dataset.mar;
            let nomeIlha = selectIlhaDom.value === 'manual' ? inputIlhaManualDom.value.trim() : selectIlhaDom.value;
            if (!nomeIlha) nomeIlha = "Ilha Desconhecida";

            let minPts = 0, maxPts = Infinity;
            let minBer = 0, maxBer = Infinity;
            let npcBase = 0;

            if (mar.includes("Blue")) {
                minPts = 1500; maxPts = 2500; minBer = 30000000; maxBer = 50000000; npcBase = 100;
            } else if (mar === "Paraíso") {
                minPts = 2500; maxPts = 3500; minBer = 50000000; maxBer = 100000000; npcBase = 250;
            } else if (mar === "Calm Belt") {
                minPts = 3500; maxPts = 4500; minBer = 0; maxBer = Infinity; npcBase = 300;
            } else if (mar === "Novo Mundo") {
                minPts = 4500; maxPts = 5500; minBer = 100000000; maxBer = 150000000; npcBase = 500;
            }

            let pts = 0;
            if (checkGanhouPtsDom.checked) {
                pts = parseInt(inputPtsDom.value.replace(/\D/g, ''), 10) || 0;
                if (pts < minPts) pts = minPts;
                if (pts > maxPts) pts = maxPts;
            }

            let ber = 0;
            if (checkGanhouBerriesDom.checked) {
                ber = parseInt(inputBerriesDom.value.replace(/\D/g, ''), 10) || 0;
                if (ber < minBer) ber = minBer;
                if (maxBer !== Infinity && ber > maxBer) ber = maxBer;
            }

            let npcFinal = checkGanhouNPCDom.checked ? npcBase : 0;

            let jogadoresData = [];
            if (containerJogadoresDom) {
                containerJogadoresDom.querySelectorAll('.jogador-row-dom').forEach(row => {
                    let nome = row.querySelector('.nome-jogador-dominacao').value.trim();
                    if (nome === '') nome = 'Jogador';
                    let hasHaki = row.querySelector('.check-haki-dominacao').checked;
                    let hasAkuma = row.querySelector('.check-akuma-dominacao').checked;
                    let is40k = row.querySelector('.check-40k-dominacao').checked;
                    jogadoresData.push({ nome, hasHaki, hasAkuma, is40k });
                });
            }
            if (jogadoresData.length === 0) jogadoresData.push({ nome: "Jogador", hasHaki: false, hasAkuma: false, is40k: false, pctCabeca: 0 });
            let numJogadores = jogadoresData.length;

            let qtdNarradores = parseInt(inputNarradoresDom.value, 10) || 1;
            let totalNarracoes = 0;
            let dadosNarradores = [];
            
            if (qtdNarradores === 1) {
                let nomeNarrador = document.getElementById('nomeNarradorDom1') ? document.getElementById('nomeNarradorDom1').value.trim() : '';
                if (nomeNarrador === '') nomeNarrador = "Narrador";
                dadosNarradores.push({ nome: nomeNarrador, narracoes: 1 });
                totalNarracoes = 1;
            } else {
                for (let i = 1; i <= qtdNarradores; i++) {
                    let nome = document.getElementById(`nomeNarradorDom${i}`) ? document.getElementById(`nomeNarradorDom${i}`).value.trim() : '';
                    if (nome === '') nome = `Narrador ${i}`;
                    let narracoes = document.getElementById(`qtdNarracoesDom${i}`) ? parseInt(document.getElementById(`qtdNarracoesDom${i}`).value, 10) : 1;
                    if (isNaN(narracoes) || narracoes < 1) narracoes = 1;
                    totalNarracoes += narracoes;
                    dadosNarradores.push({ nome: nome, narracoes: narracoes });
                }
            }

            let textoFinal = `\`\`\`Recompensas pela Dominação de ${nomeIlha}:\n`;
            let maiorPtsJogador = 0;
            
            let berriesPorJogador = Math.floor(ber / numJogadores);
            let restoBerries = ber % numJogadores;

            jogadoresData.forEach(j => {
                let ptsJogador = pts;
                let bonusHakiAkuma = Math.floor(pts / 2);
                if (j.hasHaki) ptsJogador += bonusHakiAkuma;
                if (j.hasAkuma) ptsJogador += bonusHakiAkuma;
                if (ptsJogador > maiorPtsJogador) maiorPtsJogador = ptsJogador;
            });

            let narradorVenceu = checkNarradorVenceuDom && checkNarradorVenceuDom.checked;

            if (narradorVenceu) {
                textoFinal += `Recompensas dos Jogadores: Nenhuma (Narrador Venceu)\n\n`;
                dadosNarradores.forEach((narrador, index) => {
                    let porcentagem = narrador.narracoes / totalNarracoes;
                    let ptsNarrador = Math.floor(maiorPtsJogador * porcentagem);
                    let berNarrador = Math.floor(ber * porcentagem);
                    
                    textoFinal += `Recompensas da Narração (${narrador.nome}):\n`;
                    if (mar === 'Calm Belt' && ber === 0 && inputBerriesDom.value.replace(/\D/g, '') === "") {
                        textoFinal += `- ${formatarNum(ptsNarrador)} ${ptsNarrador === 1 ? 'ponto livre' : 'pontos livres'} e ฿Variável`;
                    } else {
                        textoFinal += `- ${formatarNum(ptsNarrador)} ${ptsNarrador === 1 ? 'ponto livre' : 'pontos livres'} e ฿${formatarNum(berNarrador)}`;
                    }
                    
                    if (index < dadosNarradores.length - 1) textoFinal += "\n\n";
                });
            } else {
                jogadoresData.forEach((j, index) => {
                    let ptsJogador = pts;
                    let bonusHakiAkuma = Math.floor(pts / 2);
                    
                    if (j.hasHaki) ptsJogador += bonusHakiAkuma;
                    if (j.hasAkuma) ptsJogador += bonusHakiAkuma;

                    textoFinal += `Recompensas do Jogador (${j.nome}):\n`;
                    
                    if (checkGanhouPtsDom.checked) {
                        if (j.is40k) {
                            if (mar.includes("Blue")) {
                                if (j.hasHaki) textoFinal += `Pontos de Haki: ${formatarNum(bonusHakiAkuma)}\n`;
                                if (j.hasAkuma) textoFinal += `Pontos de Akuma no Mi: ${formatarNum(bonusHakiAkuma)}\n`;
                            } else {
                                textoFinal += `Pontos Livres: ${formatarNum(ptsJogador)}\n`;
                            }
                        } else {
                            textoFinal += `Pontos de Atributo: ${formatarNum(pts)}\n`;
                            if (j.hasHaki) textoFinal += `Pontos de Haki: ${formatarNum(bonusHakiAkuma)}\n`;
                            if (j.hasAkuma) textoFinal += `Pontos de Akuma no Mi: ${formatarNum(bonusHakiAkuma)}\n`;
                        }
                    }
                    
                    if (checkGanhouBerriesDom.checked) {
                        let berriesDeste = berriesPorJogador;
                        if (index === 0) berriesDeste += restoBerries;
                        
                        if (mar === 'Calm Belt' && ber === 0 && inputBerriesDom.value.replace(/\D/g, '') === "") {
                            textoFinal += `Berries: Variável (Definido pelo ADM avaliador)\n`;
                        } else {
                            textoFinal += `Berries: ฿${formatarNum(berriesDeste)}\n`;
                        }
                    }
                    
                    if (checkGanhouNPCDom.checked && npcFinal > 0) {
                        textoFinal += `NPCs Comuns Recebidos: ${formatarNum(npcFinal)} NPCs\n`;
                    }
                    
                    textoFinal += `\n`;
                });

                dadosNarradores.forEach((narrador, index) => {
                    let porcentagem = narrador.narracoes / totalNarracoes;
                    
                    let ptsOpc1 = Math.floor((maiorPtsJogador / 2) * porcentagem);
                    let berOpc1 = Math.floor((ber / 2) * porcentagem);
                    let ptsOpc2 = Math.floor(maiorPtsJogador * porcentagem);
                    let berOpc3 = Math.floor(ber * porcentagem);
                    
                    textoFinal += `Recompensas da Narração (${narrador.nome}):\nPode escolher entre\n`;
                    
                    if (mar === 'Calm Belt' && ber === 0 && inputBerriesDom.value.replace(/\D/g, '') === "") {
                        textoFinal += `- ${formatarNum(ptsOpc1)} ${ptsOpc1 === 1 ? 'ponto livre' : 'pontos livres'} e ฿Variável\n`;
                        textoFinal += `- ${formatarNum(ptsOpc2)} ${ptsOpc2 === 1 ? 'ponto livre' : 'pontos livres'}\n`;
                        textoFinal += `- ฿Variável`;
                    } else {
                        textoFinal += `- ${formatarNum(ptsOpc1)} ${ptsOpc1 === 1 ? 'ponto livre' : 'pontos livres'} e ฿${formatarNum(berOpc1)}\n`;
                        textoFinal += `- ${formatarNum(ptsOpc2)} ${ptsOpc2 === 1 ? 'ponto livre' : 'pontos livres'}\n`;
                        textoFinal += `- ฿${formatarNum(berOpc3)}`;
                    }
                    
                    if (index < dadosNarradores.length - 1) textoFinal += "\n\n";
                });
            }

            textoFinal += "\`\`\`";

            preResultadoDominacao.textContent = textoFinal;
            preResultadoDominacao.style.display = 'block';
            preResultadoDominacao.parentElement.style.display = 'block';
            preResultadoDominacao.classList.add('active');
        }

        if (btnCopiarDominacao) {
            btnCopiarDominacao.addEventListener('click', () => {
                if (!preResultadoDominacao.textContent) return;
                if (btnCopiarDominacao.dataset.copying) return;
                btnCopiarDominacao.dataset.copying = "true";
                window.copiarTextoUniversal(preResultadoDominacao.textContent).then(() => {
                    let originalText = btnCopiarDominacao.textContent;
                    let originalBg = btnCopiarDominacao.style.backgroundColor;
                    let originalColor = btnCopiarDominacao.style.color;

                    btnCopiarDominacao.textContent = "Texto Copiado!";
                    btnCopiarDominacao.style.backgroundColor = "#4caf50";
                    btnCopiarDominacao.style.color = "#fff";
                    
                    setTimeout(() => {
                        btnCopiarDominacao.textContent = originalText;
                        btnCopiarDominacao.style.backgroundColor = originalBg;
                        btnCopiarDominacao.style.color = originalColor;
                        delete btnCopiarDominacao.dataset.copying;
                    }, 1000);
                });
            });
        }

        function gerarTextoRecompensa() {
            let valorInput = inputBase.value.replace(/\D/g, '');
            let valorBase = parseInt(valorInput, 10) || 0;
            
            const calcHakiAkuma = Math.floor(valorBase / 2);
            const calcBerries = valorBase * 50000;
            
            const npcNomeStr = inputNpc.value.trim();
            const barcoSelecionado = document.querySelector('input[name="barco"]:checked');
            const linhagemSelecionada = selectLinhagem.value;
            
            let textoFinal = "\u0060\u0060\u0060Recompensas da Extra-Narrada:\n";
            let pontosLivres = valorBase;
            if (checkHaki.checked) pontosLivres += calcHakiAkuma;
            if (checkAkuma.checked) pontosLivres += calcHakiAkuma;

            const selectExtraMar = document.getElementById('extra-mar');
            const isBluesExtra = selectExtraMar && selectExtraMar.value === 'blues';

            if (check40k.checked) {
                if (isBluesExtra) {
                    if (checkHaki.checked) {
                        textoFinal += "Pontos de Haki: " + formatarNum(calcHakiAkuma) + "\n";
                    }
                    if (checkAkuma.checked) {
                        textoFinal += "Pontos de Akuma no Mi: " + formatarNum(calcHakiAkuma) + "\n";
                    }
                } else {
                    textoFinal += "Pontos Livres: " + formatarNum(pontosLivres) + "\n";
                }
            } else {
                textoFinal += "Pontos de Atributo: " + formatarNum(valorBase) + "\n";
                if (checkHaki.checked) {
                    textoFinal += "Pontos de Haki: " + formatarNum(calcHakiAkuma) + "\n";
                }
                if (checkAkuma.checked) {
                    textoFinal += "Pontos de Akuma no Mi: " + formatarNum(calcHakiAkuma) + "\n";
                }
            }
            
            textoFinal += "Berries: ฿" + formatarNum(calcBerries);
            
            if (npcNomeStr !== '') {
                textoFinal += "\nNPC Especial: " + npcNomeStr;
            }
            if (barcoSelecionado) {
                textoFinal += "\nBarco: " + barcoSelecionado.value;
            }
            if (linhagemSelecionada !== '') {
                textoFinal += "\nLinhagem Descoberta: " + linhagemSelecionada;
            }
            
            let pontosNpc = Math.floor(valorBase / 2);
            if (check40k.checked && (checkHaki.checked || checkAkuma.checked)) {
                textoFinal += "\nPontos Recebidos pelos NPCs Especiais que você já tinha ANTES dessa Extra-Narrada: " + formatarNum(pontosNpc);
            }

            textoFinal += "\u0060\u0060\u0060";
            
            preResultado.textContent = textoFinal;
        }

        inputBase.addEventListener('input', function() {
            let valor = this.value.replace(/\D/g, '');
            if (valor !== '') {
                let numero = parseInt(valor, 10);
                if (numero > 2000) {
                    numero = 2000;
                }
                this.value = formatarNum(numero);
            }
            gerarTextoRecompensa();
        });

        checkHaki.addEventListener('change', gerarTextoRecompensa);
        checkAkuma.addEventListener('change', gerarTextoRecompensa);
        check40k.addEventListener('change', gerarTextoRecompensa);
        selectLinhagem.addEventListener('change', gerarTextoRecompensa);
        inputNpc.addEventListener('input', gerarTextoRecompensa);
        
        radiosBarco.forEach(radio => {
            radio.addEventListener('change', gerarTextoRecompensa);
        });

        btnClearBarco.addEventListener('click', () => {
            radiosBarco.forEach(r => r.checked = false);
            gerarTextoRecompensa();
        });

        btnCopiar.addEventListener('click', () => {
            if (!preResultado.textContent) return;
            if (btnCopiar.dataset.copying) return;
            btnCopiar.dataset.copying = "true";
            window.copiarTextoUniversal(preResultado.textContent).then(() => {
                let originalText = btnCopiar.textContent;
                let originalBg = btnCopiar.style.backgroundColor;
                let originalColor = btnCopiar.style.color;

                btnCopiar.textContent = "Texto Copiado!";
                btnCopiar.style.backgroundColor = "#4caf50";
                btnCopiar.style.color = "#fff";
                
                setTimeout(() => {
                    btnCopiar.textContent = originalText;
                    btnCopiar.style.backgroundColor = originalBg;
                    btnCopiar.style.color = originalColor;
                    delete btnCopiar.dataset.copying;
                }, 1000);
            });
        });

        gerarTextoRecompensa();
    }

    const islandSorter = document.getElementById('island-sorter');
    if (islandSorter) {
        islandSorter.addEventListener('change', function() {
            const container = document.getElementById('island-container');
            const items = Array.from(container.getElementsByClassName('island-item'));
            const method = this.value;

            if (method === 'alphabetical') {
                items.sort((a, b) => {
                    return a.getAttribute('data-name').localeCompare(b.getAttribute('data-name'), 'pt-BR');
                });
            } else if (method === 'faction') {
                const factionOrder = { 'marinha': 1, 'pirata': 2, 'revolucionaria': 3, 'misto': 4, 'independente': 5, 'despovoada': 6 };
                items.sort((a, b) => {
                    const facA = factionOrder[a.getAttribute('data-faction')] || 99;
                    const facB = factionOrder[b.getAttribute('data-faction')] || 99;
                    if (facA !== facB) {
                        return facA - facB;
                    }
                    return a.getAttribute('data-name').localeCompare(b.getAttribute('data-name'), 'pt-BR');
                });
            }

            items.forEach(item => container.appendChild(item));
        });
    }
});

const bancoDeIlhas = {
    "East Blue": [
        { nome: "Base da Marinha G-03", nivel: 3, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` },
        { nome: "Clockwork", nivel: 2, afiliacaoTexto: "???", afiliacaoClasse: "independente", descricao: `<p class="sx37">???</p>` },
        { nome: "Conomi", nivel: 2, afiliacaoTexto: "???", afiliacaoClasse: "pirata", descricao: `<p class="sx37">???</p>` },
        { nome: "Cozia", nivel: 3, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` },
        { nome: "Dawn", nivel: 3, afiliacaoTexto: "???", afiliacaoClasse: "misto", descricao: `<p class="sx37">???</p>` },
        { nome: "Gecko", nivel: 1, afiliacaoTexto: "???", afiliacaoClasse: "independente", descricao: `<p class="sx37">???</p>` },
        { nome: "Goat", nivel: 1, afiliacaoTexto: "???", afiliacaoClasse: "independente", descricao: `<p class="sx37">???</p>` },
        { nome: "Ilha dos Animais Raros", nivel: 2, afiliacaoTexto: "???", afiliacaoClasse: "pirata", descricao: `<p class="sx37">???</p>` },
        { nome: "Ilha Navio de Guerra", nivel: 3, afiliacaoTexto: "???", afiliacaoClasse: "revolucionaria", descricao: `<p class="sx37">???</p>` },
        { nome: "Ilha Shimotsuki", nivel: 2, afiliacaoTexto: "???", afiliacaoClasse: "pirata", descricao: `<p class="sx37">???</p>` },
        { nome: "Kumate", nivel: 2, afiliacaoTexto: "???", afiliacaoClasse: "independente", descricao: `<p class="sx37">???</p>` },
        { nome: "Mirrorball", nivel: 2, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` },
        { nome: "Organ", nivel: 0, afiliacaoTexto: "???", afiliacaoClasse: "despovoada", descricao: `<p class="sx37">???</p>` },
        { nome: "Oykot", nivel: 2, afiliacaoTexto: "???", afiliacaoClasse: "pirata", descricao: `<p class="sx37">???</p>` },
        { nome: "Polestar", nivel: 3, afiliacaoTexto: "???", afiliacaoClasse: "pirata", descricao: `<p class="sx37">???</p>` },
        { nome: "Tequila Wolf", nivel: 3, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` },
        { nome: "Yotsuba", nivel: 2, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` }
    ],
    "South Blue": [
        { nome: "Base da Marinha G-10", nivel: 3, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` },
        { nome: "Baterilla", nivel: 1, afiliacaoTexto: "???", afiliacaoClasse: "independente", descricao: `<p class="sx37">???</p>` },
        { nome: "Briss", nivel: 3, afiliacaoTexto: "???", afiliacaoClasse: "pirata", descricao: `<p class="sx37">???</p>` },
        { nome: "Centaurea", nivel: 2, afiliacaoTexto: "???", afiliacaoClasse: "independente", descricao: `<p class="sx37">???</p>` },
        { nome: "Karate", nivel: 3, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` },
        { nome: "Kutsukku", nivel: 2, afiliacaoTexto: "???", afiliacaoClasse: "independente", descricao: `<p class="sx37">???</p>` },
        { nome: "Reino Negro de Drum", nivel: 4, afiliacaoTexto: "???", afiliacaoClasse: "revolucionaria", descricao: `<p class="sx37">???</p>` },
        { nome: "Roshwan", nivel: 1, afiliacaoTexto: "???", afiliacaoClasse: "independente", descricao: `<p class="sx37">???</p>` },
        { nome: "Samba", nivel: 3, afiliacaoTexto: "???", afiliacaoClasse: "pirata", descricao: `<p class="sx37">???</p>` },
        { nome: "Samuwanai", nivel: 2, afiliacaoTexto: "???", afiliacaoClasse: "independente", descricao: `<p class="sx37">???</p>` },
        { nome: "Sorbet", nivel: 2, afiliacaoTexto: "???", afiliacaoClasse: "independente", descricao: `<p class="sx37">???</p>` },
        { nome: "Taya", nivel: 2, afiliacaoTexto: "???", afiliacaoClasse: "independente", descricao: `<p class="sx37">???</p>` },
        { nome: "Torino", nivel: 2, afiliacaoTexto: "???", afiliacaoClasse: "independente", descricao: `<p class="sx37">???</p>` },
        { nome: "Tumi", nivel: 3, afiliacaoTexto: "???", afiliacaoClasse: "misto", descricao: `<p class="sx37">???</p>` },
        { nome: "Vespa", nivel: 2, afiliacaoTexto: "???", afiliacaoClasse: "despovoada", descricao: `<p class="sx37">???</p>` }
    ],
    "West Blue": [
        { nome: "Ballywood", nivel: 3, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` },
        { nome: "Base da Marinha G-12", nivel: 3, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` },
        { nome: "God Valley", nivel: 3, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` },
        { nome: "Ilusia", nivel: 3, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` },
        { nome: "Kano", nivel: 3, afiliacaoTexto: "???", afiliacaoClasse: "pirata", descricao: `<p class="sx37">???</p>` },
        { nome: "Las Camp", nivel: 3, afiliacaoTexto: "???", afiliacaoClasse: "pirata", descricao: `<p class="sx37">???</p>` },
        { nome: "Ohara", nivel: 3, afiliacaoTexto: "???", afiliacaoClasse: "independente", descricao: `<p class="sx37">???</p>` },
        { nome: "Soja", nivel: 2, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` },
        { nome: "Thriller Bark", nivel: 4, afiliacaoTexto: "???", afiliacaoClasse: "revolucionaria", descricao: `<p class="sx37">???</p>` },
        { nome: "Toroa", nivel: 4, afiliacaoTexto: "???", afiliacaoClasse: "revolucionaria", descricao: `<p class="sx37">???</p>` }
    ],
    "North Blue": [
        { nome: "Base da Marinha G-11", nivel: 4, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` },
        { nome: "Deul", nivel: 2, afiliacaoTexto: "???", afiliacaoClasse: "independente", descricao: `<p class="sx37">???</p>` },
        { nome: "Downs", nivel: 2, afiliacaoTexto: "???", afiliacaoClasse: "independente", descricao: `<p class="sx37">???</p>` },
        { nome: "Flevance", nivel: 3, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` },
        { nome: "Kuen", nivel: 2, afiliacaoTexto: "???", afiliacaoClasse: "pirata", descricao: `<p class="sx37">???</p>` },
        { nome: "Lvneel", nivel: 3, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` },
        { nome: "Minion", nivel: 1, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` },
        { nome: "Notice", nivel: 3, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` },
        { nome: "Polo Norte", nivel: 2, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` },
        { nome: "Rakesh", nivel: 3, afiliacaoTexto: "???", afiliacaoClasse: "revolucionaria", descricao: `<p class="sx37">???</p>` },
        { nome: "Rubeck", nivel: 2, afiliacaoTexto: "???", afiliacaoClasse: "independente", descricao: `<p class="sx37">???</p>` },
        { nome: "Spider Miles", nivel: 3, afiliacaoTexto: "???", afiliacaoClasse: "pirata", descricao: `<p class="sx37">???</p>` },
        { nome: "Swallow", nivel: 2, afiliacaoTexto: "???", afiliacaoClasse: "independente", descricao: `<p class="sx37">???</p>` },
        { nome: "Welbems", nivel: 3, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` },
        { nome: "Whiteland", nivel: 4, afiliacaoTexto: "???", afiliacaoClasse: "pirata", descricao: `<p class="sx37">???</p>` }
    ],
    "Paraíso": [
        { nome: "Baltigo", nivel: 7, afiliacaoTexto: "???", afiliacaoClasse: "independente", descricao: `<p class="sx37">???</p>` },
        { nome: "Banaro", nivel: 5, afiliacaoTexto: "???", afiliacaoClasse: "independente", descricao: `<p class="sx37">???</p>` },
        { nome: "Base da Marinha G-02", nivel: 5, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` },
        { nome: "Base da Marinha G-08", nivel: 6, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` },
        { nome: "Boin", nivel: 6, afiliacaoTexto: "???", afiliacaoClasse: "revolucionaria", descricao: `<p class="sx37">???</p>` },
        { nome: "Cactus", nivel: 5, afiliacaoTexto: "???", afiliacaoClasse: "independente", descricao: `<p class="sx37">???</p>` },
        { nome: "Corrente Tarai", nivel: 7, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` },
        { nome: "Drum", nivel: 5, afiliacaoTexto: "???", afiliacaoClasse: "despovoada", descricao: `<p class="sx37">???</p>` },
        { nome: "Foolshout", nivel: 6, afiliacaoTexto: "???", afiliacaoClasse: "pirata", descricao: `<p class="sx37">???</p>` },
        { nome: "Ilha Spa", nivel: 5, afiliacaoTexto: "???", afiliacaoClasse: "independente", descricao: `<p class="sx37">???</p>` },
        { nome: "Jaya", nivel: 6, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` },
        { nome: "Karakuri", nivel: 7, afiliacaoTexto: "???", afiliacaoClasse: "pirata", descricao: `<p class="sx37">???</p>` },
        { nome: "Kenzan", nivel: 6, afiliacaoTexto: "???", afiliacaoClasse: "independente", descricao: `<p class="sx37">???</p>` },
        { nome: "Kuraigana", nivel: 7, afiliacaoTexto: "???", afiliacaoClasse: "pirata", descricao: `<p class="sx37">???</p>` },
        { nome: "Kyuka", nivel: 5, afiliacaoTexto: "???", afiliacaoClasse: "independente", descricao: `<p class="sx37">???</p>` },
        { nome: "Little Garden", nivel: 6, afiliacaoTexto: "???", afiliacaoClasse: "despovoada", descricao: `<p class="sx37">???</p>` },
        { nome: "Long Ring Long Land", nivel: 5, afiliacaoTexto: "???", afiliacaoClasse: "independente", descricao: `<p class="sx37">???</p>` },
        { nome: "Reino Lulusia", nivel: 5, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` },
        { nome: "Mar do Triângulo Florian", nivel: 6, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` },
        { nome: "Mary Geoise", nivel: 7, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` },
        { nome: "Merveille", nivel: 6, afiliacaoTexto: "???", afiliacaoClasse: "independente", descricao: `<p class="sx37">???</p>` },
        { nome: "Momoiro", nivel: 6, afiliacaoTexto: "???", afiliacaoClasse: "pirata", descricao: `<p class="sx37">???</p>` },
        { nome: "Namakura", nivel: 5, afiliacaoTexto: "???", afiliacaoClasse: "pirata", descricao: `<p class="sx37">???</p>` },
        { nome: "Nanimonai", nivel: 5, afiliacaoTexto: "???", afiliacaoClasse: "despovoada", descricao: `<p class="sx37">???</p>` },
        { nome: "Pucci", nivel: 5, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` },
        { nome: "Sabaody", nivel: 7, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` },
        { nome: "San Faldo", nivel: 5, afiliacaoTexto: "???", afiliacaoClasse: "independente", descricao: `<p class="sx37">???</p>` },
        { nome: "Sandy", nivel: 7, afiliacaoTexto: "???", afiliacaoClasse: "pirata", descricao: `<p class="sx37">???</p>` },
        { nome: "Water 7", nivel: 6, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` }
    ],
    "Novo Mundo": [
        { nome: "Applenine", nivel: 8, afiliacaoTexto: "???", afiliacaoClasse: "independente", descricao: `<p class="sx37">???</p>` },
        { nome: "Base da Marinha G-09", nivel: 9, afiliacaoTexto: "???", afiliacaoClasse: "revolucionaria", descricao: `<p class="sx37">???</p>` },
        { nome: "Base da Marinha G-13", nivel: 9, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` },
        { nome: "Base da Marinha G-14", nivel: 9, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` },
        { nome: "Base da Marinha G-15", nivel: 9, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` },
        { nome: "Dressrosa", nivel: 9, afiliacaoTexto: "???", afiliacaoClasse: "misto", descricao: `<p class="sx37">???</p>` },
        { nome: "Egghead", nivel: 9, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` },
        { nome: "Elbaf", nivel: 9, afiliacaoTexto: "???", afiliacaoClasse: "pirata", descricao: `<p class="sx37">???</p>` },
        { nome: "Foodvalten", nivel: 8, afiliacaoTexto: "???", afiliacaoClasse: "pirata", descricao: `<p class="sx37">???</p>` },
        { nome: "Hachinosu", nivel: 8, afiliacaoTexto: "???", afiliacaoClasse: "pirata", descricao: `<p class="sx37">???</p>` },
        { nome: "Mystoria", nivel: 8, afiliacaoTexto: "???", afiliacaoClasse: "independente", descricao: `<p class="sx37">???</p>` },
        { nome: "Prodence", nivel: 8, afiliacaoTexto: "???", afiliacaoClasse: "independente", descricao: `<p class="sx37">???</p>` },
        { nome: "Punk Hazard", nivel: 9, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` },
        { nome: "Raijin", nivel: 9, afiliacaoTexto: "???", afiliacaoClasse: "pirata", descricao: `<p class="sx37">???</p>` },
        { nome: "Risky Red", nivel: 10, afiliacaoTexto: "???", afiliacaoClasse: "pirata", descricao: `<p class="sx37">???</p>` },
        { nome: "Wano", nivel: 10, afiliacaoTexto: "???", afiliacaoClasse: "pirata", descricao: `<p class="sx37">???</p>` },
        { nome: "Whole Cake", nivel: 9, afiliacaoTexto: "???", afiliacaoClasse: "independente", descricao: `<p class="sx37">???</p>` },
        { nome: "Yukiryu", nivel: 8, afiliacaoTexto: "???", afiliacaoClasse: "independente", descricao: `<p class="sx37">???</p>` }
    ],
    "Calm Belt": [
        { nome: "Amazon Lily", nivel: 8, afiliacaoTexto: "???", afiliacaoClasse: "pirata", descricao: `<p class="sx37">???</p>` },
        { nome: "Base da Marinha G-05", nivel: 7, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` },
        { nome: "Base da Marinha G-06", nivel: 7, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` },
        { nome: "Base da Marinha G-07", nivel: 7, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` },
        { nome: "Ecdysis", nivel: 8, afiliacaoTexto: "???", afiliacaoClasse: "pirata", descricao: `<p class="sx37">???</p>` },
        { nome: "Impel Down", nivel: 9, afiliacaoTexto: "???", afiliacaoClasse: "marinha", descricao: `<p class="sx37">???</p>` },
        { nome: "Rusukaina", nivel: 8, afiliacaoTexto: "???", afiliacaoClasse: "revolucionaria", descricao: `<p class="sx37">???</p>` },
        { nome: "Shitsurakujima", nivel: 8, afiliacaoTexto: "???", afiliacaoClasse: "revolucionaria", descricao: `<p class="sx37">???</p>` }
    ],
    "Ilhas Sem Localização Exata": [
        { nome: "Arkham Island", nivel: "?", afiliacaoTexto: "???", afiliacaoClasse: "pirata", descricao: `<p class="sx37">???</p>` },
        { nome: "Gran Tesoro", nivel: 7, afiliacaoTexto: "???", afiliacaoClasse: "pirata", descricao: `<p class="sx37">???</p>` },
        { nome: "Ilha do Sol", nivel: "?", afiliacaoTexto: "???", afiliacaoClasse: "independente", descricao: `<p class="sx37">???</p>` },
        { nome: "Reino de Atlantis", nivel: "?", afiliacaoTexto: "???", afiliacaoClasse: "independente", descricao: `<p class="sx37">???</p>` },
        { nome: "Zou", nivel: 9, afiliacaoTexto: "???", afiliacaoClasse: "independente", descricao: `<p class="sx37">???</p>` }
    ]
};

const recursosDasIlhas = {
    "Amazon Lily": ["Carvalho", "Pau-Brasil", "Pinheiro", "Materiais de Criadores 1", "Unobtainium", "Vibranium"],
    "Applenine": ["Pinheiro", "Materiais de Criadores 1", "Unobtainium"],
    "Arkham Island": ["Carvalho", "Pau-Brasil", "Materiais de Criadores 1", "Adamantium"],
    "Ballywood": ["Carvalho", "Materiais de Criadores 1", "Materiais de Criadores 2", "Materiais de Criadores 3", "Ferro"],
    "Baltigo": ["Carvalho", "Materiais de Criadores 1", "Vibranium"],
    "Banaro": ["Pinheiro", "Materiais de Criadores 1", "Aço Carbono"],
    "Base da Marinha G-01": [],
    "Base da Marinha G-02": [],
    "Base da Marinha G-03": [],
    "Base da Marinha G-05": [],
    "Base da Marinha G-06": [],
    "Base da Marinha G-07": [],
    "Base da Marinha G-08": [],
    "Base da Marinha G-09": [],
    "Base da Marinha G-10": [],
    "Base da Marinha G-11": [],
    "Base da Marinha G-12": [],
    "Base da Marinha G-13": [],
    "Base da Marinha G-14": [],
    "Base da Marinha G-15": [],
    "Baterilla": ["Pinheiro", "Materiais de Criadores 1", "Materiais de Criadores 2", "Mithril"],
    "Boin": ["Carvalho", "Pinheiro", "Materiais de Criadores 1", "Aço Carbono", "Unobtainium"],
    "Briss": ["Carvalho", "Pau-Brasil", "Materiais de Criadores 1", "Materiais de Criadores 2", "Ferro"],
    "Cactus": ["Pinheiro", "Materiais de Criadores 1", "Aço Carbono"],
    "Centaurea": ["Carvalho", "Materiais de Criadores 1", "Materiais de Criadores 2", "Ferro"],
    "Clockwork": ["Pinheiro", "Materiais de Criadores 1", "Aço Carbono"],
    "Conomi": ["Carvalho", "Pau-Brasil", "Pinheiro", "Materiais de Criadores 1", "Materiais de Criadores 2", "Aço Carbono", "Ferro"],
    "Corrente Tarai": [],
    "Cozia": ["Carvalho", "Materiais de Criadores 1", "Aço Carbono"],
    "Dawn": ["Carvalho", "Pinheiro", "Materiais de Criadores 1", "Materiais de Criadores 2", "Ferro"],
    "Deul": ["Pinheiro", "Materiais de Criadores 1", "Aço Carbono"],
    "Downs": ["Carvalho", "Pau-Brasil", "Materiais de Criadores 1", "Materiais de Criadores 2", "Ferro"],
    "Dressrosa": ["Carvalho", "Pinheiro", "Materiais de Criadores 1", "Materiais de Criadores 2", "Materiais de Criadores 3", "Mithril"],
    "Drum": ["Pinheiro", "Materiais de Criadores 1", "Materiais de Criadores 2", "Materiais de Criadores 3", "Mithril"],
    "Ecdysis": ["Materiais de Criadores 1"],
    "Egghead": ["Pinheiro", "Materiais de Criadores 1", "Materiais de Criadores 4", "Adamantium"],
    "Elbaf": ["Árvore do Tesouro Adão", "Carvalho", "Pau-Brasil", "Materiais de Criadores 1", "Adamantium", "Vibranium"],
    "Enies Lobby": [],
    "Flevance": ["Pinheiro", "Materiais de Criadores 1", "Aço Carbono"],
    "Foodvalten": ["Pinheiro", "Pau-Brasil", "Materiais de Criadores 1", "Unobtainium"],
    "Foolshout": ["Carvalho", "Pau-Brasil", "Materiais de Criadores 1", "Aço Carbono"],
    "Gecko": ["Pinheiro", "Materiais de Criadores 1", "Materiais de Criadores 2", "Ferro"],
    "Goat": ["Pinheiro", "Materiais de Criadores 1", "Materiais de Criadores 2", "Ferro"],
    "God Valley": ["Carvalho", "Materiais de Criadores 1", "Vibranium"],
    "Gran Tesoro": ["Árvore do Tesouro Adão", "Materiais de Criadores 1"],
    "Green Bit": ["Beskar"],
    "Hachinosu": ["Carvalho", "Pau-Brasil", "Materiais de Criadores 1", "Adamantium"],
    "Ilha do Sol": ["Pinheiro", "Materiais de Criadores 1", "Mithril"],
    "Ilha dos Animais Raros": ["Carvalho", "Pau-Brasil", "Materiais de Criadores 1", "Unobtainium"],
    "Ilha dos Homens-Peixe": ["Árvore da Luz Solar Eva", "Materiais de Criadores 1", "Adamantium"],
    "Ilha Navio de Guerra": ["Carvalho", "Materiais de Criadores 1", "Aço Carbono"],
    "Ilha Shimotsuki": ["Carvalho", "Pinheiro", "Materiais de Criadores 1", "Aço Carbono"],
    "Ilha Spa": ["Pinheiro", "Materiais de Criadores 1", "Unobtainium"],
    "Ilusia": ["Carvalho", "Pinheiro", "Materiais de Criadores 1", "Aço Carbono"],
    "Impel Down": [],
    "Jaya": ["Carvalho", "Pinheiro", "Materiais de Criadores 1", "Aço Carbono"],
    "Kano": ["Carvalho", "Pau-Brasil", "Materiais de Criadores 1", "Materiais de Criadores 2", "Mithril"],
    "Karakuri": ["Carvalho", "Pau-Brasil", "Materiais de Criadores 1", "Adamantium"],
    "Karate": ["Pinheiro", "Materiais de Criadores 1", "Aço Carbono"],
    "Kenzan": ["Pinheiro", "Materiais de Criadores 1", "Aço Carbono"],
    "Kuen": ["Pinheiro", "Pau-Brasil", "Materiais de Criadores 1", "Ferro"],
    "Kumate": ["Carvalho", "Materiais de Criadores 1", "Materiais de Criadores 2", "Ferro"],
    "Kuraigana": ["Carvalho", "Pau-Brasil", "Materiais de Criadores 1", "Materiais de Criadores 2", "Materiais de Criadores 3", "Mithril"],
    "Kutsukku": ["Pinheiro", "Materiais de Criadores 1", "Aço Carbono"],
    "Kyuka": ["Pinheiro", "Materiais de Criadores 1", "Aço Carbono"],
    "Las Camp": ["Pinheiro", "Pau-Brasil", "Materiais de Criadores 1", "Aço Carbono"],
    "Little Garden": ["Carvalho", "Materiais de Criadores 1", "Unobtainium"],
    "Long Ring Long Land": ["Pinheiro", "Materiais de Criadores 1", "Aço Carbono", "Unobtainium"],
    "Lvneel": ["Carvalho", "Pinheiro", "Materiais de Criadores 1", "Materiais de Criadores 2", "Ferro"],
    "Mary Geoise": ["Carvalho", "Mithril"],
    "Merveille": ["Carvalho", "Materiais de Criadores 1", "Vibranium"],
    "Minion": ["Pinheiro", "Materiais de Criadores 1", "Materiais de Criadores 2", "Ferro"],
    "Mirrorball": ["Pinheiro", "Materiais de Criadores 1", "Materiais de Criadores 2", "Ferro"],
    "Momoiro": ["Pinheiro", "Materiais de Criadores 1", "Unobtainium"],
    "Mystoria": ["Carvalho", "Materiais de Criadores 1", "Materiais de Criadores 2", "Mithril"],
    "Namakura": ["Pinheiro", "Pau-Brasil", "Materiais de Criadores 1", "Aço Carbono"],
    "Nanimonai": ["Pinheiro", "Materiais de Criadores 1", "Aço Carbono"],
    "Notice": ["Carvalho", "Materiais de Criadores 1", "Aço Carbono"],
    "Ohara": ["Carvalho", "Materiais de Criadores 1", "Materiais de Criadores 2", "Mithril", "Unobtainium"],
    "Organ": ["Pinheiro", "Materiais de Criadores 1", "Materiais de Criadores 2", "Aço Carbono", "Ferro"],
    "Oykot": ["Pinheiro", "Pau-Brasil", "Materiais de Criadores 1", "Aço Carbono"],
    "Polo Norte": ["Pinheiro", "Materiais de Criadores 1", "Materiais de Criadores 2", "Mithril"],
    "Polestar": ["Carvalho", "Pau-Brasil", "Materiais de Criadores 1", "Materiais de Criadores 2", "Materiais de Criadores 3", "Ferro", "Unobtainium"],
    "Prodence": ["Carvalho", "Materiais de Criadores 1", "Unobtainium"],
    "Pucci": ["Pinheiro", "Materiais de Criadores 1", "Aço Carbono"],
    "Punk Hazard": ["Carvalho", "Materiais de Criadores 1", "Materiais de Criadores 2", "Mithril"],
    "Raijin": ["Carvalho", "Pau-Brasil", "Materiais de Criadores 1", "Unobtainium"],
    "Rakesh": ["Carvalho", "Materiais de Criadores 1", "Materiais de Criadores 2", "Ferro"],
    "Reino de Atlantis": ["Carvalho", "Materiais de Criadores 1", "Kairoseki"],
    "Reino Lulusia": ["Carvalho", "Pinheiro", "Materiais de Criadores 1", "Unobtainium"],
    "Reino Negro de Drum": ["Pinheiro", "Materiais de Criadores 1"],
    "Risky Red": ["Pinheiro", "Pau-Brasil", "Materiais de Criadores 1", "Materiais de Criadores 2", "Mithril"],
    "Roshwan": ["Pinheiro", "Materiais de Criadores 1", "Ferro"],
    "Rubeck": ["Carvalho", "Pinheiro", "Materiais de Criadores 1", "Materiais de Criadores 2", "Ferro"],
    "Rusukaina": ["Carvalho", "Materiais de Criadores 1", "Vibranium"],
    "Sabaody": ["Pau-Brasil", "Mogno de Sabaody", "Materiais de Criadores 1", "Materiais de Criadores 2", "Materiais de Criadores 3", "Adamantium", "Mithril"],
    "Samba": ["Carvalho", "Pau-Brasil", "Pinheiro", "Materiais de Criadores 1", "Vibranium"],
    "Samuwanai": ["Carvalho", "Pinheiro", "Materiais de Criadores 1", "Ferro"],
    "San Faldo": ["Pinheiro", "Materiais de Criadores 1", "Aço Carbono"],
    "Sandy": ["Carvalho", "Pau-Brasil", "Materiais de Criadores 1", "Vibranium"],
    "Shitsurakujima": ["Pinheiro", "Materiais de Criadores 1", "Vibranium"],
    "Skypiea": ["Pinheiro", "Materiais de Criadores 1", "Unobtainium", "Vibranium"],
    "Soja": ["Pinheiro", "Materiais de Criadores 1", "Ferro"],
    "Sorbet": ["Pinheiro", "Materiais de Criadores 1", "Aço Carbono"],
    "Spider Miles": ["Carvalho", "Pau-Brasil", "Materiais de Criadores 1", "Aço Carbono"],
    "Swallow": ["Pinheiro", "Materiais de Criadores 1", "Materiais de Criadores 2", "Ferro"],
    "Taya": ["Pinheiro", "Materiais de Criadores 1", "Ferro"],
    "Tequila Wolf": ["Materiais de Criadores 1"],
    "Thriller Bark": ["Carvalho", "Materiais de Criadores 1", "Materiais de Criadores 2", "Mithril"],
    "Torino": ["Carvalho", "Pinheiro", "Materiais de Criadores 1", "Materiais de Criadores 2", "Materiais de Criadores 3", "Ferro"],
    "Toroa": ["Pinheiro", "Pau-Brasil", "Materiais de Criadores 1", "Materiais de Criadores 2", "Ferro"],
    "Tumi": ["Carvalho", "Materiais de Criadores 1", "Ferro"],
    "Vespa": ["Carvalho", "Materiais de Criadores 1", "Ferro"],
    "Wano": ["Carvalho", "Pinheiro", "Pau-Brasil", "Materiais de Criadores 1", "Adamantium", "Kairoseki"],
    "Water 7": ["Carvalho", "Pinheiro", "Materiais de Criadores 1", "Materiais de Criadores 2", "Materiais de Criadores 3", "Mithril"],
    "Welbems": ["Carvalho", "Materiais de Criadores 1", "Unobtainium"],
    "Whiteland": ["Carvalho", "Pau-Brasil", "Materiais de Criadores 1", "Aço Carbono"],
    "Whole Cake": ["Pinheiro", "Materiais de Criadores 1", "Materiais de Criadores 2", "Mithril", "Unobtainium"],
    "Yotsuba": ["Carvalho", "Materiais de Criadores 1", "Materiais de Criadores 2", "Ferro"],
    "Yukiryu": ["Pinheiro", "Materiais de Criadores 1", "Vibranium"],
    "Zou": ["Carvalho", "Pinheiro"]
};

const NIVEIS_ILHAS = {
    titulo: "Níveis das Ilhas",
    aviso: "Mesmo que um Nível esteja escrito na descrição de uma ilha, esse Nível só é válido se a ilha pertencer a NPCs que não são comandados por jogadores. Se a ilha pertencer a personagens dos jogadores ou a NPCs dos jogadores, o Nível indicado não se aplica: ele está ali apenas para lembrar qual era o Nível da ilha quando o jogador a dominou.",
    niveis: [
        { nivel: 0, descricao: "Sem habitantes. Nenhuma ameaça humana, apenas a natureza e animais selvagens." },
        { nivel: 1, descricao: "Civis e criminosos comuns. Sem Akuma no Mi e sem Haki." },
        { nivel: 2, descricao: "Guardas, bandidos armados e piratas fracos. Ainda sem Akuma no Mi e sem Haki." },
        { nivel: 3, descricao: "A partir daqui PODE haver usuários de Akuma no Mi simples (de baixo valor), mas ainda sem Haki." },
        { nivel: 4, descricao: "PODE haver usuários de Akuma no Mi simples OU de Haki básico (raro e isolado), cada inimigo com um ou com o outro." },
        { nivel: 5, descricao: "PODE haver Akuma no Mi simples E Haki básico no mesmo inimigo. Líderes e comandantes têm boas chances de ter um dos dois." },
        { nivel: 6, descricao: "PODE haver Akuma no Mi de valor alto (até ฿1.000.000.000) OU Haki avançado. Os dois juntos são possíveis em comandantes." },
        { nivel: 7, descricao: "PODE haver Akuma no Mi acima de ฿1.000.000.000 OU Haki avançado, e os dois juntos aparecem com frequência em comandantes e líderes." },
        { nivel: 8, descricao: "PODE haver Akuma no Mi acima de ฿1.000.000.000 E Haki avançado no mesmo inimigo. Exércitos com Haki são possíveis." },
        { nivel: 9, descricao: "Inimigos com Akuma no Mi acima de ฿1.000.000.000 e Haki avançado são esperados em grande número. PODE haver Haki do Rei em líderes." },
        { nivel: 10, descricao: "O máximo de perigo: Haki do Rei, Akuma no Mi de topo e Haki avançado podem se combinar em qualquer inimigo importante." }
    ] 
};

function renderizarPainelDeNiveis() {
    const container = document.getElementById('niveis-ilhas-container');
    if (!container) return;
    const linhas = NIVEIS_ILHAS.niveis.map(n => `
        <tr>
            <td class="nivel-num">${n.nivel}</td>
            <td>${n.descricao}</td>
        </tr>`).join('');
    container.innerHTML = `
        <section class="niveis-painel">
            <h2 class="title-quantico">${NIVEIS_ILHAS.titulo}</h2>
            <div class="niveis-aviso"><strong>⚠ Atenção:</strong> ${NIVEIS_ILHAS.aviso}</div>
            <div class="niveis-tabela-wrapper">
                <table class="niveis-tabela">
                    <thead><tr><th>Nível</th><th>O que representa</th></tr></thead>
                    <tbody>${linhas}</tbody>
                </table>
            </div>
        </section>`;
}

function renderizarIlhasDinamicas() {
    const container = document.getElementById('island-container');
    if (!container || !container.hasAttribute('data-mar')) return;

    const mar = container.getAttribute('data-mar');
    const ilhasDoMar = bancoDeIlhas[mar];

    if (!ilhasDoMar) {
        container.innerHTML = `<p class="sx42">Nenhuma ilha cadastrada neste mar ainda.</p>`;
        return;
    }

    let htmlGerado = "";

    ilhasDoMar.forEach(ilha => {
        htmlGerado += `
            <div class="island-item" data-name="${ilha.nome}" data-faction="${ilha.afiliacaoTexto === '???' ? '' : ilha.afiliacaoClasse}">
                <section class="content-section">
                    <h2 class="title-quantico toggle-title sx43">
                        ${ilha.nome} <span class="nivel-ilha">{NÍVEL ${ilha.nivel}}</span> <span class="toggle-icon">▼</span>
                    </h2>
                    
                    <div class="toggle-content">
                        <p class="sx37"><strong>Afiliação:</strong> <i>${ilha.afiliacaoTexto}</i></p>
                        ${ilha.descricao}
                    </div>
                </section>
                <hr class="sx44">
            </div>
        `;
    });

    container.innerHTML = htmlGerado;

    if (typeof iniciarSistemaDeAbas === 'function') {
        iniciarSistemaDeAbas();
    }
}

function carregarLocaisDeMateriais() {
    const elementosMaterial = document.querySelectorAll('.locais-material');
    if (elementosMaterial.length === 0) return;

    elementosMaterial.forEach(elemento => {
        const materialDesejado = elemento.getAttribute('data-material');
        let ilhasEncontradas = [];

        if (materialDesejado) {
            for (const [ilha, materiais] of Object.entries(recursosDasIlhas)) {
                if (materiais.includes(materialDesejado)) {
                    ilhasEncontradas.push(ilha);
                }
            }
        }

        if (ilhasEncontradas.length > 0) {
            let ilhasOrdenadas = [...new Set(ilhasEncontradas)].sort((a, b) => a.localeCompare(b, 'pt-BR'));
            if (ilhasOrdenadas.length === 1) {
                elemento.textContent = ilhasOrdenadas[0];
            } else {
                let ultimaIlha = ilhasOrdenadas.pop();
                elemento.textContent = ilhasOrdenadas.join(', ') + ' e ' + ultimaIlha;
            }
        } else {
            elemento.textContent = 'Disponibilidade restrita ou desconhecida.';
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    renderizarPainelDeNiveis();
    renderizarIlhasDinamicas();
    iniciarSistemaDeAbas();
    carregarLocaisDeMateriais();

    const toggleAllBtn = document.getElementById('toggle-all-btn');
    if (toggleAllBtn) {
        if (document.querySelector('.calc-floating')) {
            toggleAllBtn.parentElement.style.setProperty('bottom', 'auto', 'important');
            toggleAllBtn.parentElement.style.setProperty('top', '80px', 'important');
        }

        toggleAllBtn.addEventListener('click', () => {
            const secoesFicha = document.querySelectorAll('details.nsf-secao');
            if (secoesFicha.length) {
                const algumaAberta = Array.from(secoesFicha).some(d => d.open);
                secoesFicha.forEach(d => { d.open = !algumaAberta; });
                toggleAllBtn.textContent = algumaAberta ? 'Expandir Tudo' : 'Retrair Tudo';
                return;
            }
            const toggleTitles = document.querySelectorAll('.toggle-title');
            if (!toggleTitles || toggleTitles.length === 0) return;
            const isAllCollapsed = toggleTitles[0] && !toggleTitles[0].classList.contains('collapsed');

            toggleTitles.forEach(title => {
                const content = title.nextElementSibling;
                if (content && content.classList.contains('toggle-content')) {
                    if (isAllCollapsed) {
                        title.classList.add('collapsed');
                        content.classList.add('collapsed');
                    } else {
                        title.classList.remove('collapsed');
                        content.classList.remove('collapsed');
                    }
                }
            });

            toggleAllBtn.textContent = isAllCollapsed ? 'Expandir Tudo' : 'Retrair Tudo';
        });
    }
});

const minerioHp = {
    'Aço Carbono': 2000,
    'Adamantium': 10000,
    'Beskar': 4000,
    'Ferro': 1000,
    'Kairoseki': '???',
    'Mithril': 8000,
    'Rhaastmetal': '???',
    'Unobtainium': 3500,
    'Vibranium': 15000
};

function carregarHpDosMinerios() {
    document.querySelectorAll('.hp-value[data-hp-key]').forEach(el => {
        const key = el.getAttribute('data-hp-key');
        if (minerioHp[key] !== undefined) {
            const val = minerioHp[key];
            if (val === '???') {
                el.textContent = '???';
            } else {
                el.textContent = val.toLocaleString('pt-BR');
            }
        }
    });
}

document.addEventListener('DOMContentLoaded', carregarHpDosMinerios);

const minerioNomes = {
    'aco-carbono': 'Aço Carbono',
    'adamantium': 'Adamantium',
    'beskar': 'Beskar',
    'ferro': 'Ferro',
    'kairoseki': 'Kairoseki',
    'mithril': 'Mithril',
    'Rhaastmetal': 'Rhaastmetal',
    'unobtainium': 'Unobtainium',
    'vibranium': 'Vibranium'
};

const minerioPrices = {
    'aco-carbono': 60000000,
    'adamantium': 500000000,
    'barra-damasco': null,
    'beskar': 300000000,
    'ferro': 40000000,
    'kairoseki': 4000000000,
    'mithril': 400000000,
    'Rhaastmetal': null,
    'unobtainium': 150000000,
    'vibranium': 500000000
};

function formatPriceBR(value) {
    if (value === null || value === undefined) return '—';
    return '฿' + value.toLocaleString('pt-BR');
}

function populateMinerioPrices() {
    document.querySelectorAll('.price-value[data-price-key]').forEach(el => {
        const key = el.getAttribute('data-price-key');
        const val = minerioPrices[key];
        el.textContent = formatPriceBR(val);
    });
}

document.addEventListener('DOMContentLoaded', populateMinerioPrices);

function iniciarSistemaDeAbas() {
    document.querySelectorAll('.toggle-title').forEach(title => {
        const newTitle = title.cloneNode(true);
        title.parentNode.replaceChild(newTitle, title);
        
        newTitle.addEventListener('click', function() {
            this.classList.toggle('collapsed');
            const content = this.nextElementSibling;
            if (content && content.classList.contains('toggle-content')) {
                content.classList.toggle('collapsed');
            }
        });
    });
}

(function() {
    const mineriosDisplay = Object.fromEntries(Object.entries(minerioNomes).filter(([chave]) => chave !== 'Rhaastmetal'));

    function formatNumberInputDisplay(value) {
        if (value == null) return '';
        const v = String(value).replace(/[^0-9,]/g, '');
        if (v === '') return '';
        const partes = v.split(',');
        const temVirgula = partes.length > 1;
        const inteiro = parseInt(partes[0] || '0', 10).toLocaleString('pt-BR');
        if (!temVirgula) return inteiro;
        return inteiro + ',' + partes.slice(1).join('').slice(0, 1);
    }

    function parseFormattedNumber(str) {
        if (!str) return 0;
        let s = String(str).trim();
        s = s.replace(/\./g, '');
        s = s.replace(/,/g, '.');
        let n = parseFloat(s);
        return isNaN(n) ? 0 : n;
    }

    function initCalculadoraMinerios() {
        const container = document.getElementById('calculadora-minerios-container');
        if (!container) return;

        const optionsHTML = Object.keys(mineriosDisplay).map(key => `<option value="${key}">${mineriosDisplay[key]}</option>`).join('');

        container.innerHTML = `
    <div class="calc-floating">
        <div class="calc-title">Calculadora de Minérios ▲</div>

        <div class="input-group">
            <label>Metal Principal</label>
            <select id="calc-metal">` + optionsHTML + `<option value="damasco">Barra Damasco</option><option value="Rhaastmetal">Rhaastmetal</option></select>
        </div>

        <div class="input-group" id="calc-peso-container">
            <label>Quantidade de Lingotes</label>
            <input type="text" id="calc-peso" value="1">
        </div>

        <div id="calc-damasco-container" style="display:none; width: 100%;">
            <div class="input-group sx17">
                <label>Composição 1 (Metal / Lingotes)</label>
                <div class="sx45">
                    <select id="calc-metal1" class="sx46">`+ optionsHTML +`</select>
                    <input type="text" id="calc-peso1" value="1" class="sx47">
                </div>
            </div>
            <div class="input-group">
                <label>Composição 2 (Metal / Lingotes)</label>
                <div class="sx45">
                    <select id="calc-metal2" class="sx46">`+ optionsHTML +`</select>
                    <input type="text" id="calc-peso2" value="1" class="sx47">
                </div>
            </div>
        </div>

        <div class="input-group sx48">
            <label class="sx49"><input type="checkbox" id="calc-ferreiro" class="sx50"> Sou Ferreiro (30% de desconto)</label>
        </div>

        <div class="resultado-nav sx48" id="calc-resultado">Total: ฿0</div>
    </div>
        `;

        const selectMetal = document.getElementById('calc-metal');
        const inputPeso = document.getElementById('calc-peso');
        const damascoContainer = document.getElementById('calc-damasco-container');
        const pesoContainer = document.getElementById('calc-peso-container');
        const selectMetal1 = document.getElementById('calc-metal1');
        const selectMetal2 = document.getElementById('calc-metal2');
        const inputPeso1 = document.getElementById('calc-peso1');
        const inputPeso2 = document.getElementById('calc-peso2');
        const spanResultado = document.getElementById('calc-resultado');
        const chkFerreiro = document.getElementById('calc-ferreiro');

        function formatAndMaintain(e) {
            const el = e.target;
            const formatted = formatNumberInputDisplay(el.value);
            el.value = formatted;
        }

        function calcular() {
            const selecao = selectMetal.value;

            if (selecao === 'Rhaastmetal') {
                pesoContainer.style.display = 'block';
                damascoContainer.style.display = 'none';
                spanResultado.textContent = 'Total: ???';
                spanResultado.style.color = '#ff5252';
                return;
            }

            let valorFinal = 0;
            if (selecao === 'damasco') {
                pesoContainer.style.display = 'none';
                damascoContainer.style.display = 'block';
                const preco1 = (minerioPrices[selectMetal1.value] !== undefined) ? minerioPrices[selectMetal1.value] : 0;
                const preco2 = (minerioPrices[selectMetal2.value] !== undefined) ? minerioPrices[selectMetal2.value] : 0;
                const peso1 = parseFormattedNumber(inputPeso1.value) || 0;
                const peso2 = parseFormattedNumber(inputPeso2.value) || 0;
                valorFinal = (preco1 * peso1) + (preco2 * peso2);
            } else {
                pesoContainer.style.display = 'block';
                damascoContainer.style.display = 'none';
                const preco = (minerioPrices[selecao] !== undefined) ? minerioPrices[selecao] : 0;
                const peso = parseFormattedNumber(inputPeso.value) || 0;
                valorFinal = preco * peso;
            }

            if (chkFerreiro.checked) valorFinal = valorFinal * 0.7;
            spanResultado.style.color = '#4CAF50';
            spanResultado.textContent = 'Total: ฿' + Math.round(valorFinal).toLocaleString('pt-BR') + (chkFerreiro.checked ? ' (com 30% de desconto)' : '');
        }

        selectMetal.addEventListener('change', calcular);
        selectMetal1.addEventListener('change', calcular);
        selectMetal2.addEventListener('change', calcular);
        chkFerreiro.addEventListener('change', calcular);

        [inputPeso, inputPeso1, inputPeso2].forEach(inp => {
            inp.addEventListener('input', function(e) { formatAndMaintain(e); calcular(); });
            inp.value = formatNumberInputDisplay(inp.value);
        });

        calcular();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initCalculadoraMinerios);
    } else {
        initCalculadoraMinerios();
    }
})();

(function() {
    const mineriosEscudo = {};
    Object.entries(minerioNomes).forEach(([chave, nome]) => {
        const preco = minerioPrices[chave];
        mineriosEscudo[nome] = { preco10kg: preco === null ? '???' : preco, hp: minerioHp[nome] };
    });

    function initCalculadoraEscudos() {
        const container = document.getElementById('calculadora-escudos-container');
        if (!container) return;

        const optionsHTML = Object.keys(mineriosEscudo).map(name => `<option value="${name}">${name}</option>`).join('');

        container.innerHTML = `
    <div class="escudo-calc-container">
        <h2 class="escudo-calc-title">Calculadora de Escudos</h2>
        
        <div class="escudo-calc-field">
            <label class="escudo-calc-label">Minério Base</label>
            <select id="calc-escudo-metal" class="escudo-calc-select">` + optionsHTML + `</select>
        </div>

        <div class="escudo-calc-field">
            <label class="escudo-calc-label">Mão de Obra do Ferreiro (%)</label>
            <div class="escudo-calc-input-group">
                <select id="calc-escudo-tipo-taxa" class="escudo-calc-select sx51">
                    <option value="1">Acréscimo (Taxa)</option>
                    <option value="-1">Desconto</option>
                </select>
                <input type="number" id="calc-escudo-taxa" class="escudo-calc-input sx52" min="0" max="25" value="0" placeholder="0 a 25">
            </div>
        </div>

        <div class="escudo-calc-results">
            <div class="escudo-calc-result-item">
                <span class="escudo-calc-result-label">Custo Base:</span>
                <strong id="calc-escudo-base" class="escudo-calc-result-value">฿0</strong>
            </div>
            <div class="escudo-calc-result-item">
                <span class="escudo-calc-result-label">Parte do Ferreiro (Mão de Obra):</span>
                <strong id="calc-escudo-ferreiro" class="escudo-calc-result-value">฿0</strong>
            </div>
            <div class="escudo-calc-result-item total">
                <span class="escudo-calc-result-label">Preço Total a Pagar:</span>
                <strong id="calc-escudo-total" class="escudo-calc-result-value sx53">฿0</strong>
            </div>
            <div class="escudo-calc-result-item sx54">
                <span class="escudo-calc-result-label">HP do Escudo:</span>
                <strong id="calc-escudo-hp" class="escudo-calc-result-value sx55">0</strong>
            </div>
        </div>
    </div>
        `;

        const selectMetal = document.getElementById('calc-escudo-metal');
        const selectTipoTaxa = document.getElementById('calc-escudo-tipo-taxa');
        const inputTaxa = document.getElementById('calc-escudo-taxa');

        const spanBase = document.getElementById('calc-escudo-base');
        const spanFerreiro = document.getElementById('calc-escudo-ferreiro');
        const spanTotal = document.getElementById('calc-escudo-total');
        const spanHp = document.getElementById('calc-escudo-hp');

        function calcular() {
            let taxaVal = parseInt(inputTaxa.value, 10);
            if (isNaN(taxaVal) || taxaVal < 0) {
                taxaVal = 0;
            } else if (taxaVal > 25) {
                taxaVal = 25;
            }
            
            if (inputTaxa.value !== "" && parseInt(inputTaxa.value, 10) > 25) {
                inputTaxa.value = 25;
            } else if (inputTaxa.value !== "" && parseInt(inputTaxa.value, 10) < 0) {
                inputTaxa.value = 0;
            }

            const multiplicador = parseInt(selectTipoTaxa.value, 10);
            const porcentagem = (taxaVal / 100) * multiplicador;

            const minName = selectMetal.value;
            const data = mineriosEscudo[minName];
            
            if (data.hp === '???') {
                spanHp.textContent = '???';
            } else {
                spanHp.textContent = data.hp.toLocaleString('pt-BR');
            }

            if (data.preco10kg === '???') {
                spanBase.textContent = '???';
                spanBase.style.color = '#ff5252';
                spanFerreiro.textContent = '???';
                spanFerreiro.className = 'escudo-calc-result-value';
                spanTotal.textContent = '???';
                spanTotal.style.color = '#ff5252';
            } else {
                const preco8kg = (data.preco10kg / 10) * 8;
                const custoBase = preco8kg * 1.10;
                
                const valorFerreiro = Math.round(custoBase * Math.abs(porcentagem));
                let valorTotal = custoBase;
                
                if (multiplicador > 0) {
                    valorTotal += valorFerreiro;
                } else {
                    valorTotal -= valorFerreiro;
                }

                spanBase.textContent = '฿' + Math.round(custoBase).toLocaleString('pt-BR');
                spanBase.style.color = 'var(--text-color)';
                
                let textFerreiro = '฿' + valorFerreiro.toLocaleString('pt-BR');
                if (taxaVal > 0 && multiplicador > 0) {
                    textFerreiro = '+' + textFerreiro;
                    spanFerreiro.className = 'escudo-calc-result-value positivo';
                } else if (taxaVal > 0 && multiplicador < 0) {
                    textFerreiro = '-' + textFerreiro;
                    spanFerreiro.className = 'escudo-calc-result-value negativo';
                } else {
                    spanFerreiro.className = 'escudo-calc-result-value';
                }
                spanFerreiro.textContent = textFerreiro;

                spanTotal.textContent = '฿' + Math.round(valorTotal).toLocaleString('pt-BR');
                spanTotal.style.color = '#4CAF50';
            }
        }

        selectMetal.addEventListener('change', calcular);
        selectTipoTaxa.addEventListener('change', calcular);
        inputTaxa.addEventListener('input', calcular);
        calcular();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initCalculadoraEscudos);
    } else {
        initCalculadoraEscudos();
    }
})();

(function() {
    const dadosJornal = window.dadosJornalApp || {};
    const datasDisponiveis = Object.keys(dadosJornal).sort();
    let dataAtual = datasDisponiveis.length > 0 ? datasDisponiveis[datasDisponiveis.length - 1] : "2026-05-11";
    let paginaAtual = 0;

    let mesesDisponiveis = [...new Set(datasDisponiveis.map(d => d.substring(0, 7)))].sort();
    if (mesesDisponiveis.length === 0) mesesDisponiveis = ["2026-05"];
    
    let currentMesAno = dataAtual.substring(0, 7);
    let indexMesAtual = mesesDisponiveis.indexOf(currentMesAno);
    if (indexMesAtual === -1) indexMesAtual = Math.max(0, mesesDisponiveis.length - 1);

    let calAno = parseInt(mesesDisponiveis[indexMesAtual].substring(0, 4), 10);
    let calMes = parseInt(mesesDisponiveis[indexMesAtual].substring(5, 7), 10);

    const nomesMeses = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

    function formatarData(dataISO) {
        const partes = dataISO.split('-');
        return parseInt(partes[2], 10) + " de " + nomesMeses[parseInt(partes[1], 10) - 1].toLowerCase() + " de " + partes[0];
    }

    function gerarCalendario(mes, ano) {
        let htmlCal = '<div class="sx56">';
        const diasSemana = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
        
        diasSemana.forEach(d => {
            htmlCal += `<div class="sx57">${d}</div>`;
        });

        const primeiroDia = new Date(ano, mes - 1, 1).getDay();
        const diasNoMes = new Date(ano, mes, 0).getDate();

        for (let i = 0; i < primeiroDia; i++) {
            htmlCal += '<div></div>';
        }

        for (let dia = 1; dia <= diasNoMes; dia++) {
            const strMes = mes < 10 ? '0' + mes : mes;
            const strDia = dia < 10 ? '0' + dia : dia;
            const dataData = `${ano}-${strMes}-${strDia}`;
            const temJornal = dadosJornal[dataData] !== undefined;
            
            let btnStyle = `padding: 10px 0; border-radius: 4px; font-family: 'Comfortaa', sans-serif; font-size: 14px; border: 1px solid var(--sidebar-border); cursor: default; background: var(--bg-color); color: var(--text-color); opacity: 0.5;`;
            
            let classeJornal = "";
            if (temJornal) {
                btnStyle = `padding: 10px 0; border-radius: 4px; font-family: 'Comfortaa', sans-serif; font-size: 14px; font-weight: bold; border: 1px solid #d4af37; background: rgba(212, 175, 55, 0.1); color: #d4af37; cursor: pointer; transition: all 0.3s ease; box-shadow: 0 0 5px rgba(212, 175, 55, 0.3);`;
                classeJornal = "btn-dia-jornal";
            }
            
            if (dataData === dataAtual) {
                btnStyle = `padding: 10px 0; border-radius: 4px; font-family: 'Comfortaa', sans-serif; font-size: 14px; font-weight: bold; border: 1px solid var(--accent-color); background: var(--accent-color); color: var(--sidebar-bg); cursor: default;`;
                classeJornal = "";
            }

            htmlCal += `<button class="btn-cal-dia ${classeJornal}" style="${btnStyle}" data-data="${dataData}">${dia}</button>`;
        }

        htmlCal += '</div>';
        return htmlCal;
    }

    function initSistemaJornal() {
        const container = document.getElementById('jornal-sistema-container');
        if (!container) return;

        container.innerHTML = `

        <div class="jornal-box">
            <div class="sx58">
                <button id="btn-edicao-ant" class="jornal-btn-nav sx59" title="Edição Anterior">◄</button>
                <button id="btn-selecionar-data" class="data-selector-btn sx60"></button>
                <button id="btn-edicao-prox" class="jornal-btn-nav sx59" title="Próxima Edição">►</button>
            </div>
            
            <div id="painel-calendario" class="calendario-panel">
                <div class="cal-header">
                    <button id="btn-cal-ant" class="cal-nav-btn">◄</button>
                    <div id="txt-cal-mesano" class="sx61"></div>
                    <button id="btn-cal-prox" class="cal-nav-btn">►</button>
                </div>
                <div id="calendario-grid"></div>
            </div>

            <div class="jornal-book-container">
                <div id="jornal-imagem-render" class="sx62"></div>
            </div>

            <div class="jornal-nav-container">
                <button id="btn-jornal-ant" class="jornal-btn-nav">◄ Anterior</button>
                <div id="txt-jornal-contador" class="jornal-contador-paginas">Página 1 de X</div>
                <button id="btn-jornal-prox" class="jornal-btn-nav">Próxima ►</button>
            </div>
        </div>
        `;

        const btnSelecionarData = document.getElementById('btn-selecionar-data');
        const btnEdicaoAnt = document.getElementById('btn-edicao-ant');
        const btnEdicaoProx = document.getElementById('btn-edicao-prox');
        const painelCalendario = document.getElementById('painel-calendario');
        const calendarioGrid = document.getElementById('calendario-grid');
        const txtCalMesAno = document.getElementById('txt-cal-mesano');
        const btnCalAnt = document.getElementById('btn-cal-ant');
        const btnCalProx = document.getElementById('btn-cal-prox');
        
        const renderContainer = document.getElementById('jornal-imagem-render');
        const btnAnt = document.getElementById('btn-jornal-ant');
        const btnProx = document.getElementById('btn-jornal-prox');
        const txtContador = document.getElementById('txt-jornal-contador');

        function mostrarAvisoJornal(mensagem) {
            const overlay = document.createElement('div');
            overlay.innerHTML = `
                <div class="sx63">
                    <div class="sx64">
                        <h2 class="sx65">AVISO DO JORNAL</h2>
                        <p class="sx66">${mensagem}</p>
                        <button id="btn-fechar-aviso" class="sx67">OK</button>
                    </div>
                </div>
            `;
            document.body.appendChild(overlay);
            document.getElementById('btn-fechar-aviso').addEventListener('click', () => {
                overlay.remove();
            });
        }

        function checarAvisoTemporada(dataAntiga, novaData) {
            if (!window.avisosJornal) return;
            for (let aviso of window.avisosJornal) {
                if (dataAntiga >= aviso.dataCorte && novaData < aviso.dataCorte) {
                    mostrarAvisoJornal(aviso.msgAntes);
                } else if (dataAntiga < aviso.dataCorte && novaData >= aviso.dataCorte) {
                    mostrarAvisoJornal(aviso.msgDepois);
                }
            }
        }

        function atualizarBotoesNavegacaoMes() {
            if (mesesDisponiveis.length <= 1) {
                btnCalAnt.style.opacity = "0.3";
                btnCalAnt.style.cursor = "not-allowed";
                btnCalProx.style.opacity = "0.3";
                btnCalProx.style.cursor = "not-allowed";
                return;
            }
            if (indexMesAtual <= 0) {
                btnCalAnt.style.opacity = "0.3";
                btnCalAnt.style.cursor = "not-allowed";
            } else {
                btnCalAnt.style.opacity = "1";
                btnCalAnt.style.cursor = "pointer";
            }
            if (indexMesAtual >= mesesDisponiveis.length - 1) {
                btnCalProx.style.opacity = "0.3";
                btnCalProx.style.cursor = "not-allowed";
            } else {
                btnCalProx.style.opacity = "1";
                btnCalProx.style.cursor = "pointer";
            }
        }

        function atualizarGradeCalendario() {
            txtCalMesAno.textContent = `${nomesMeses[calMes - 1]} de ${calAno}`;
            calendarioGrid.innerHTML = gerarCalendario(calMes, calAno);
            atualizarBotoesNavegacaoMes();

            document.querySelectorAll('.btn-dia-jornal').forEach(btn => {
                btn.addEventListener('click', function() {
                    const novaData = this.getAttribute('data-data');
                    if (novaData && dadosJornal[novaData]) {
                        checarAvisoTemporada(dataAtual, novaData);
                        dataAtual = novaData;
                        paginaAtual = 0;
                        atualizarRenderizacao();
                        painelCalendario.classList.remove('show');
                    }
                });
            });
        }

        btnCalAnt.addEventListener('click', () => {
            if (indexMesAtual > 0) {
                indexMesAtual--;
                const novoMesAno = mesesDisponiveis[indexMesAtual];
                calAno = parseInt(novoMesAno.substring(0, 4), 10);
                calMes = parseInt(novoMesAno.substring(5, 7), 10);
                atualizarGradeCalendario();
            }
        });

        btnCalProx.addEventListener('click', () => {
            if (indexMesAtual < mesesDisponiveis.length - 1) {
                indexMesAtual++;
                const novoMesAno = mesesDisponiveis[indexMesAtual];
                calAno = parseInt(novoMesAno.substring(0, 4), 10);
                calMes = parseInt(novoMesAno.substring(5, 7), 10);
                atualizarGradeCalendario();
            }
        });

        function atualizarRenderizacao(direcaoAnimacao = null) {
            btnSelecionarData.textContent = formatarData(dataAtual);
            atualizarGradeCalendario();
            
            const imagens = dadosJornal[dataAtual] || [];
            
            if (imagens.length === 0) {
                renderContainer.innerHTML = `<div class="img-placeholder">Nenhum jornal encontrado para esta data.</div>`;
                btnAnt.disabled = true;
                btnProx.disabled = true;
                txtContador.textContent = "Página 0 de 0";
            } else {
                const imagemSrc = imagens[paginaAtual];
                
                const imgElement = document.createElement('img');
                imgElement.src = imagemSrc;
                imgElement.alt = "Página do Jornal";
                imgElement.className = "jornal-page-image";
                
                imgElement.onerror = function() {
                    imgElement.outerHTML = `<div class="img-placeholder sx68">Imagem não encontrada.<br><br>Avise o <a href="https://wa.link/b6zcmn" target="_blank">ADM Herikliz</a> que a imagem não está aqui, e ele a colocará assim que possível.</div>`;
                };

                if (direcaoAnimacao === 'forward') {
                    imgElement.classList.add('turning-backward');
                    setTimeout(() => imgElement.classList.remove('turning-backward'), 50);
                } else if (direcaoAnimacao === 'backward') {
                    imgElement.classList.add('turning-forward');
                    setTimeout(() => imgElement.classList.remove('turning-forward'), 50);
                }

                renderContainer.innerHTML = '';
                renderContainer.style.flexDirection = 'column';
                renderContainer.style.alignItems = 'center';
                renderContainer.appendChild(imgElement);

                if (window.mensagensRodape && window.mensagensRodape[dataAtual]) {
                    const aviso = document.createElement('div');
                    aviso.style.textAlign = 'center';
                    aviso.style.fontFamily = "'Quantico', sans-serif";
                    aviso.style.color = "var(--accent-color)";
                    aviso.style.marginTop = "20px";
                    aviso.style.marginBottom = "20px";
                    aviso.style.fontSize = "18px";
                    aviso.innerHTML = window.mensagensRodape[dataAtual];
                    renderContainer.appendChild(aviso);
                }

                txtContador.textContent = `Página ${paginaAtual + 1} de ${imagens.length}`;
                btnAnt.disabled = paginaAtual === 0;
                btnProx.disabled = paginaAtual === (imagens.length - 1);
            }

            const idx = datasDisponiveis.indexOf(dataAtual);
            btnEdicaoAnt.disabled = idx <= 0;
            btnEdicaoProx.disabled = idx >= datasDisponiveis.length - 1;
        }

        btnEdicaoAnt.addEventListener('click', function() {
            const idx = datasDisponiveis.indexOf(dataAtual);
            if (idx > 0) {
                const novaData = datasDisponiveis[idx - 1];
                checarAvisoTemporada(dataAtual, novaData);
                dataAtual = novaData;
                paginaAtual = 0;
                
                calAno = parseInt(dataAtual.substring(0, 4), 10);
                calMes = parseInt(dataAtual.substring(5, 7), 10);
                let currentMesAno = dataAtual.substring(0, 7);
                indexMesAtual = mesesDisponiveis.indexOf(currentMesAno) !== -1 ? mesesDisponiveis.indexOf(currentMesAno) : 0;
                
                const imgCurrent = renderContainer.querySelector('.jornal-page-image');
                if (imgCurrent) {
                    imgCurrent.classList.add('turning-backward');
                    setTimeout(() => atualizarRenderizacao('backward'), 300);
                } else {
                    atualizarRenderizacao();
                }
            }
        });

        btnEdicaoProx.addEventListener('click', function() {
            const idx = datasDisponiveis.indexOf(dataAtual);
            if (idx < datasDisponiveis.length - 1) {
                const novaData = datasDisponiveis[idx + 1];
                checarAvisoTemporada(dataAtual, novaData);
                dataAtual = novaData;
                paginaAtual = 0;
                
                calAno = parseInt(dataAtual.substring(0, 4), 10);
                calMes = parseInt(dataAtual.substring(5, 7), 10);
                let currentMesAno = dataAtual.substring(0, 7);
                indexMesAtual = mesesDisponiveis.indexOf(currentMesAno) !== -1 ? mesesDisponiveis.indexOf(currentMesAno) : 0;

                const imgCurrent = renderContainer.querySelector('.jornal-page-image');
                if (imgCurrent) {
                    imgCurrent.classList.add('turning-forward');
                    setTimeout(() => atualizarRenderizacao('forward'), 300);
                } else {
                    atualizarRenderizacao();
                }
            }
        });

        btnSelecionarData.addEventListener('click', function() {
            painelCalendario.classList.toggle('show');
        });

        btnProx.addEventListener('click', function() {
            const imagens = dadosJornal[dataAtual] || [];
            if (paginaAtual < imagens.length - 1) {
                const imgCurrent = renderContainer.querySelector('.jornal-page-image');
                if (imgCurrent) {
                    imgCurrent.classList.add('turning-forward');
                    setTimeout(() => {
                        paginaAtual++;
                        atualizarRenderizacao('forward');
                    }, 300);
                } else {
                    paginaAtual++;
                    atualizarRenderizacao();
                }
            }
        });

        btnAnt.addEventListener('click', function() {
            if (paginaAtual > 0) {
                const imgCurrent = renderContainer.querySelector('.jornal-page-image');
                if (imgCurrent) {
                    imgCurrent.classList.add('turning-backward');
                    setTimeout(() => {
                        paginaAtual--;
                        atualizarRenderizacao('backward');
                    }, 300);
                } else {
                    paginaAtual--;
                    atualizarRenderizacao();
                }
            }
        });

        atualizarRenderizacao();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSistemaJornal);
    } else {
        initSistemaJornal();
    }
})();

function initBountySort() {
    const select = document.getElementById('sort-bounties');
    const grid = document.querySelector('.bounty-grid');
    if (!select || !grid) return;

    if (grid.dataset.vazio && !grid.querySelector('.bounty-card')) {
        const aviso = document.createElement('p');
        aviso.className = 'bounty-empty';
        aviso.textContent = grid.dataset.vazio;
        grid.appendChild(aviso);
        const controles = select.closest('.bounty-controls');
        if (controles) controles.style.display = 'none';
        return;
    }

    function sortCards() {
        const cards = Array.from(grid.querySelectorAll('.bounty-card'));
        const sortType = select.value;

        cards.sort((a, b) => {
            const nameA = a.querySelector('.bounty-name').textContent.trim().toLowerCase();
            const nameB = b.querySelector('.bounty-name').textContent.trim().toLowerCase();
            
            const valStrA = a.querySelector('.bounty-value').textContent.replace(/[^0-9]/g, '');
            const valStrB = b.querySelector('.bounty-value').textContent.replace(/[^0-9]/g, '');
            const valA = parseInt(valStrA, 10) || 0;
            const valB = parseInt(valStrB, 10) || 0;

            if (sortType === 'az') {
                return nameA.localeCompare(nameB);
            } else if (sortType === 'za') {
                return nameB.localeCompare(nameA);
            } else if (sortType === 'val-desc') {
                return valB - valA;
            } else if (sortType === 'val-asc') {
                return valA - valB;
            }
            return 0;
        });

        cards.forEach(card => grid.appendChild(card));
    }

    select.addEventListener('change', sortCards);
    sortCards();
}

if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', initBountySort); } else { initBountySort(); }

function initGallerySort() {
    if (!window.location.pathname.includes('aparencias.html')) return;

    const select = document.getElementById('sort-gallery');
    const grids = document.querySelectorAll('.gallery-grid');
    if (grids.length === 0) return;

    function sortGallery() {
        const sortType = select ? select.value : 'title-az';

        grids.forEach(grid => {
            const items = Array.from(grid.querySelectorAll('.gallery-item'));

            items.sort((a, b) => {
                const titleA = a.querySelector('.gallery-title') ? a.querySelector('.gallery-title').textContent.trim() : '';
                const titleB = b.querySelector('.gallery-title') ? b.querySelector('.gallery-title').textContent.trim() : '';
                
                const subA = a.querySelector('.gallery-subtitle') ? a.querySelector('.gallery-subtitle').textContent.trim() : '';
                const subB = b.querySelector('.gallery-subtitle') ? b.querySelector('.gallery-subtitle').textContent.trim() : '';
                
                const idNodeA = a.querySelector('.gallery-id a');
                const idTextA = idNodeA ? idNodeA.textContent.trim() : (a.querySelector('.gallery-id') ? a.querySelector('.gallery-id').textContent.trim() : '');
                const idNodeB = b.querySelector('.gallery-id a');
                const idTextB = idNodeB ? idNodeB.textContent.trim() : (b.querySelector('.gallery-id') ? b.querySelector('.gallery-id').textContent.trim() : '');

                if (sortType.startsWith('title')) {
                    const isUnknownA = titleA.includes('???');
                    const isUnknownB = titleB.includes('???');

                    if (isUnknownA && !isUnknownB) return 1;
                    if (!isUnknownA && isUnknownB) return -1;
                    
                    if (sortType === 'title-az') return titleA.localeCompare(titleB, 'pt-BR');
                    return titleB.localeCompare(titleA, 'pt-BR');
                }

                if (sortType.startsWith('sub')) {
                    const isUnknownA = subA.includes('???');
                    const isUnknownB = subB.includes('???');
                    const isIaA = subA.replace(/[^A-Za-z]/g, '') === 'IA';
                    const isIaB = subB.replace(/[^A-Za-z]/g, '') === 'IA';
                    const isOcA = subA.replace(/[^A-Za-z]/g, '') === 'OC';
                    const isOcB = subB.replace(/[^A-Za-z]/g, '') === 'OC';

                    const rankA = isUnknownA ? 3 : (isIaA ? 2 : (isOcA ? 1 : 0));
                    const rankB = isUnknownB ? 3 : (isIaB ? 2 : (isOcB ? 1 : 0));
                    
                    if (rankA !== rankB) return rankA - rankB;
                    if (sortType === 'sub-az') return subA.localeCompare(subB, 'pt-BR');
                    return subB.localeCompare(subA, 'pt-BR');
                }

                if (sortType.startsWith('id')) {
                    const getVal = (str) => {
                        const match = str.match(/\d+/);
                        if (!match) return 99999;
                        const num = parseInt(match[0], 10);
                        if (num === 0) return -1;
                        if (num === 9999) return 99998;
                        return num;
                    };

                    const valA = getVal(idTextA);
                    const valB = getVal(idTextB);

                    const rankIdA = valA === -1 ? -1 : (valA === 99999 ? 2 : (valA === 99998 ? 1 : 0));
                    const rankIdB = valB === -1 ? -1 : (valB === 99999 ? 2 : (valB === 99998 ? 1 : 0));

                    if (rankIdA !== 0 || rankIdB !== 0) {
                        if (rankIdA !== rankIdB) return rankIdA - rankIdB;
                    }

                    if (sortType === 'id-desc') return valB - valA;
                    return valA - valB;
                }
                return 0;
            });

            items.forEach(item => grid.appendChild(item));
        });
    }

    if (select) select.addEventListener('change', sortGallery);
    sortGallery();
}

function initGalleryMultipleImages() {
    if (!window.location.pathname.includes('aparencias.html')) return;

    const containers = document.querySelectorAll('.gallery-img-container');
    containers.forEach(container => {
        const images = container.querySelectorAll('img');
        if (images.length > 1) {
            container.style.position = 'relative';

            images.forEach((img, index) => {
                if (index !== 0) img.style.display = 'none';
                img.classList.remove('secundaria');
            });

            const btn = document.createElement('button');
            btn.textContent = 'Alternar';
            btn.className = 'btn-alternar-img';
            container.appendChild(btn);

            let currentIndex = 0;
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                images[currentIndex].style.display = 'none';
                currentIndex = (currentIndex + 1) % images.length;
                images[currentIndex].style.display = 'block';
            });
        }
    });
}

function protegerImagensGaleria() {
    if (!document.querySelector('.gallery-img')) return;
    document.querySelectorAll('.gallery-img').forEach(img => { img.draggable = false; });
    const bloquear = (e) => {
        if (e.target && e.target.closest && e.target.closest('.gallery-img')) e.preventDefault();
    };
    document.addEventListener('contextmenu', bloquear);
    document.addEventListener('dragstart', bloquear);
}

if (document.readyState === 'loading') { 
    document.addEventListener('DOMContentLoaded', () => {
        initGallerySort();
        initGalleryMultipleImages();
        protegerImagensGaleria();
    }); 
} else { 
    initGallerySort(); 
    initGalleryMultipleImages();
    protegerImagensGaleria();
}

(function initGlobalImageCopy() {
    let activeBtns = [];

    document.addEventListener('mouseover', (e) => {
        if (e.target.tagName === 'IMG') {
            if (e.target.closest('.map-container') || e.target.classList.contains('hero-image') || e.target.src.includes('Banner.png') || e.target.naturalWidth < 100) return;
            
            const img = e.target;
            const parent = img.parentElement;
            
            let baseFileName = 'imagem-new-seas';
            if (img.classList.contains('gallery-img')) {
                baseFileName = 'Imagem';
            } else if (img.alt && img.alt.trim() !== '') {
                baseFileName = img.alt.trim();
            } else {
                try {
                    let decodedSrc = decodeURIComponent(img.src);
                    let possibleName = decodedSrc.split('/').pop().split('?')[0];
                    if (possibleName && possibleName.length > 0) {
                        baseFileName = possibleName;
                    }
                } catch(err) {}
            }
            
            let btnCopy = parent.querySelector('.injected-copy-img-btn');
            let btnDownload = parent.querySelector('.injected-download-img-btn');

            if (!btnCopy || !btnDownload) {
                const style = window.getComputedStyle(parent);
                if (style.position === 'static') {
                    parent.style.position = 'relative';
                }
                
                const commonCss = `
                    position: absolute;
                    background: rgba(0, 0, 0, 0.7);
                    color: #fff;
                    border: 1px solid rgba(255,255,255,0.3);
                    border-radius: 6px;
                    padding: 6px 10px;
                    font-size: 12px;
                    font-family: 'Comfortaa', sans-serif;
                    cursor: pointer;
                    opacity: 0;
                    pointer-events: none;
                    transition: opacity 0.2s ease, background 0.2s ease;
                    z-index: 100;
                    backdrop-filter: blur(4px);
                    box-shadow: 0 4px 6px rgba(0,0,0,0.3);
                    white-space: nowrap;
                `;
                
                const triggerFallbackDownload = (btnElement, originalTextBtn) => {
                    fetch(img.src, { mode: 'cors' })
                        .then(res => res.blob())
                        .then(blob => {
                            let finalFileName = baseFileName;
                            let ext = blob.type.split('/')[1];
                            if (ext) {
                                if (ext === 'jpeg') ext = 'jpg';
                                if (ext === 'svg+xml') ext = 'svg';
                                if (!finalFileName.toLowerCase().endsWith('.' + ext)) {
                                    finalFileName = finalFileName.replace(/\.[a-z0-9]+$/i, '') + '.' + ext;
                                }
                            }
                            const url = URL.createObjectURL(blob);
                            const link = document.createElement('a');
                            link.download = finalFileName;
                            link.href = url;
                            document.body.appendChild(link);
                            link.click();
                            document.body.removeChild(link);
                            URL.revokeObjectURL(url);

                            btnElement.innerHTML = '📥 Baixado!';
                            btnElement.style.color = '#2196F3';
                            btnElement.style.borderColor = '#2196F3';
                            
                            setTimeout(() => {
                                btnElement.innerHTML = originalTextBtn;
                                btnElement.style.color = '#fff';
                                btnElement.style.borderColor = 'rgba(255,255,255,0.3)';
                            }, 2000);
                        })
                        .catch(() => {
                            let finalFileName = baseFileName;
                            if (!/\.(png|jpg|jpeg|gif|webp|svg)$/i.test(finalFileName)) {
                                finalFileName += '.png';
                            }
                            const link = document.createElement('a');
                            link.download = finalFileName;
                            link.href = img.src;
                            link.target = '_blank';
                            document.body.appendChild(link);
                            link.click();
                            document.body.removeChild(link);

                            btnElement.innerHTML = '📥 Baixado!';
                            btnElement.style.color = '#2196F3';
                            btnElement.style.borderColor = '#2196F3';
                            
                            setTimeout(() => {
                                btnElement.innerHTML = originalTextBtn;
                                btnElement.style.color = '#fff';
                                btnElement.style.borderColor = 'rgba(255,255,255,0.3)';
                            }, 2000);
                        });
                };

                if (!btnCopy) {
                    btnCopy = document.createElement('button');
                    btnCopy.className = 'injected-copy-img-btn';
                    btnCopy.innerHTML = '📋 Copiar';
                    btnCopy.style.cssText = commonCss;
                    
                    btnCopy.onmouseover = () => { btnCopy.style.background = 'rgba(0, 0, 0, 0.9)'; };
                    btnCopy.onmouseout = () => { btnCopy.style.background = 'rgba(0, 0, 0, 0.7)'; };
                    
                    btnCopy.addEventListener('click', (ev) => {
                        ev.preventDefault();
                        ev.stopPropagation();
                        
                        const originalText = '📋 Copiar';
                        btnCopy.innerHTML = '⏳...';
                        
                        const tryCopy = () => {
                            return fetch(img.src, { mode: 'cors' })
                                .then(res => res.blob())
                                .then(blob => {
                                    return new Promise((resolve, reject) => {
                                        const url = URL.createObjectURL(blob);
                                        const tempImg = new Image();
                                        tempImg.onload = () => {
                                            const canvas = document.createElement('canvas');
                                            canvas.width = tempImg.naturalWidth;
                                            canvas.height = tempImg.naturalHeight;
                                            const ctx = canvas.getContext('2d');
                                            ctx.drawImage(tempImg, 0, 0);
                                            canvas.toBlob(pngBlob => {
                                                URL.revokeObjectURL(url);
                                                if (pngBlob) resolve(pngBlob);
                                                else reject();
                                            }, 'image/png');
                                        };
                                        tempImg.onerror = () => {
                                            URL.revokeObjectURL(url);
                                            reject();
                                        };
                                        tempImg.src = url;
                                    });
                                })
                                .catch(() => {
                                    return new Promise((resolve, reject) => {
                                        const canvas = document.createElement('canvas');
                                        canvas.width = img.naturalWidth;
                                        canvas.height = img.naturalHeight;
                                        const ctx = canvas.getContext('2d');
                                        ctx.drawImage(img, 0, 0);
                                        canvas.toBlob(pngBlob => {
                                            if (pngBlob) resolve(pngBlob);
                                            else reject();
                                        }, 'image/png');
                                    });
                                });
                        };

                        tryCopy().then(pngBlob => {
                            const item = new ClipboardItem({ "image/png": pngBlob });
                            navigator.clipboard.write([item]).then(() => {
                                btnCopy.innerHTML = '✅ Copiado!';
                                btnCopy.style.color = '#00b37e';
                                btnCopy.style.borderColor = '#00b37e';
                                setTimeout(() => {
                                    btnCopy.innerHTML = originalText;
                                    btnCopy.style.color = '#fff';
                                    btnCopy.style.borderColor = 'rgba(255,255,255,0.3)';
                                }, 2000);
                            }).catch(() => {
                                triggerFallbackDownload(btnCopy, originalText);
                            });
                        }).catch(() => {
                            triggerFallbackDownload(btnCopy, originalText);
                        });
                    });
                    
                    parent.appendChild(btnCopy);
                }

                if (!btnDownload) {
                    btnDownload = document.createElement('button');
                    btnDownload.className = 'injected-download-img-btn';
                    btnDownload.innerHTML = '📥 Baixar';
                    btnDownload.style.cssText = commonCss;
                    btnDownload.onmouseover = () => { btnDownload.style.background = 'rgba(0, 0, 0, 0.9)'; };
                    btnDownload.onmouseout = () => { btnDownload.style.background = 'rgba(0, 0, 0, 0.7)'; };
                    
                    btnDownload.addEventListener('click', (ev) => {
                        ev.preventDefault();
                        ev.stopPropagation();
                        
                        const originalText = '📥 Baixar';
                        btnDownload.innerHTML = '⏳...';
                        triggerFallbackDownload(btnDownload, originalText);
                    });
                    
                    parent.appendChild(btnDownload);
                }
            }
            
            btnCopy.style.top = (img.offsetTop + 8) + 'px';
            btnCopy.style.right = (parent.clientWidth - (img.offsetLeft + img.offsetWidth) + 8) + 'px';
            
            btnDownload.style.top = (img.offsetTop + 8) + 'px';
            btnDownload.style.left = (img.offsetLeft + 8) + 'px';
            
            if (activeBtns.length > 0 && activeBtns[0] !== btnCopy) {
                activeBtns.forEach(b => {
                    if (b) {
                        b.style.opacity = '0';
                        b.style.pointerEvents = 'none';
                    }
                });
            }
            
            btnCopy.style.opacity = '1';
            btnCopy.style.pointerEvents = 'auto';
            
            btnDownload.style.opacity = '1';
            btnDownload.style.pointerEvents = 'auto';
            
            activeBtns = [btnCopy, btnDownload];
        }
    });

    document.addEventListener('mouseout', (e) => {
        if (e.target.tagName === 'IMG') {
            const parent = e.target.parentElement;
            let btnC = parent.querySelector('.injected-copy-img-btn');
            let btnD = parent.querySelector('.injected-download-img-btn');
            if (e.relatedTarget !== btnC && e.relatedTarget !== btnD) {
                if (btnC) { btnC.style.opacity = '0'; btnC.style.pointerEvents = 'none'; }
                if (btnD) { btnD.style.opacity = '0'; btnD.style.pointerEvents = 'none'; }
                activeBtns = [];
            }
        } else if (e.target.classList.contains('injected-copy-img-btn') || e.target.classList.contains('injected-download-img-btn')) {
            const parent = e.target.parentElement;
            const img = parent.querySelector('img');
            let btnC = parent.querySelector('.injected-copy-img-btn');
            let btnD = parent.querySelector('.injected-download-img-btn');
            if (e.relatedTarget !== img && e.relatedTarget !== btnC && e.relatedTarget !== btnD && e.relatedTarget !== parent) {
                if (btnC) { btnC.style.opacity = '0'; btnC.style.pointerEvents = 'none'; }
                if (btnD) { btnD.style.opacity = '0'; btnD.style.pointerEvents = 'none'; }
                activeBtns = [];
            }
        }
    });
})();

function updateMedTextareaStats(textarea) {
    if (!textarea) return;
    const wrapper = textarea.closest('.verificador-box');
    if (!wrapper) return;
    let sceneTxt = textarea.value;
    let sChars = sceneTxt.length;
    let sParas = sceneTxt.trim() === "" ? 0 : sceneTxt.split(/\n+/).filter(p => p.trim().length > 0).length;
    const tipoEl = document.getElementById('med-tipo-calculadora');
    const containerTratamento = document.getElementById('med-container-tratamento');
    let minChars = 500;
    if (tipoEl && tipoEl.value === 'tratamento') {
        if (containerTratamento) containerTratamento.style.display = 'grid';
        const ferimentoEl = document.getElementById('med-nivel-ferimento');
        const medicoEl = document.getElementById('med-nivel-medico');
        let baseChars = 600;
        if (ferimentoEl) baseChars = parseInt(ferimentoEl.value) || 600;
        let reduction = 0;
        if (medicoEl) reduction = parseInt(medicoEl.value) || 0;
        minChars = Math.ceil(baseChars * (1 - (reduction / 100)));
    } else {
        if (containerTratamento) containerTratamento.style.display = 'none';
    }
    let charsEl = wrapper.querySelector('.scene-chars');
    let parasEl = wrapper.querySelector('.scene-paras');
    let statusEl = wrapper.querySelector('.scene-status');
    if(charsEl) charsEl.textContent = sChars.toLocaleString('pt-BR');
    if(parasEl) parasEl.textContent = sParas.toLocaleString('pt-BR');
    if(statusEl) {
        if (sChars >= minChars) { 
            statusEl.textContent = "(✔️ Alcançou o mínimo de " + minChars.toLocaleString('pt-BR') + " caracteres)"; 
            statusEl.style.color = "#4caf50"; 
        } else { 
            let faltam = minChars - sChars;
            statusEl.textContent = "(❌ Faltam " + faltam.toLocaleString('pt-BR') + " caracteres)"; 
            statusEl.style.color = "#f44336"; 
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const medTextarea = document.getElementById('med-sceneText');
    if (medTextarea) {
        medTextarea.addEventListener('input', function() {
            updateMedTextareaStats(this);
        });
        updateMedTextareaStats(medTextarea);
    }
    document.querySelectorAll('.auto-calc-med').forEach(select => {
        select.addEventListener('change', () => {
            let textarea = document.getElementById('med-sceneText');
            if (textarea) updateMedTextareaStats(textarea);
        });
    });

    const hakiInput = document.getElementById('haki-rei-pontos');
    const hakiResultado = document.getElementById('haki-rei-alcance');
    if (hakiInput && hakiResultado) {
        hakiInput.addEventListener('input', function(e) {
            let rawValue = this.value.replace(/\D/g, '');
            if (rawValue === '') {
                this.value = '';
                hakiResultado.textContent = "0 m";
                return;
            }
            let pontos = parseInt(rawValue, 10);
            this.value = pontos.toLocaleString('pt-BR');
            let metros = pontos / 10;
            if (metros >= 1000) {
                let km = metros / 1000;
                hakiResultado.textContent = km.toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + " km (" + metros.toLocaleString('pt-BR') + "m)";
            } else {
                hakiResultado.textContent = metros.toLocaleString('pt-BR') + "m";
            }
        });
    }

    const difRei = document.getElementById('dif-haki-rei');
    const difEsp = document.getElementById('dif-espirito');
    if (difRei && difEsp) {
        const difValores = document.getElementById('dif-valores');
        const difAviso = document.getElementById('dif-aviso');
        const difFaixa = document.getElementById('dif-faixa');
        const difNegativa = document.getElementById('dif-negativa');
        const difNumero = typeof BigInt === 'function' ? BigInt : Number;
        const difZero = difNumero(0);
        const difDois = difNumero(2);
        const difQuatro = difNumero(4);
        const difBlocos = Array.from(document.querySelectorAll('[data-dif-min]'))
            .map(el => ({ minimo: difNumero(el.getAttribute('data-dif-min')), el: el }))
            .sort((a, b) => (a.minimo > b.minimo ? -1 : a.minimo < b.minimo ? 1 : 0));

        const difSomenteDigitos = texto => texto.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
        const difComPontos = texto => texto.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
        const difMostrar = valor => (valor < difZero ? '-' : '') + difComPontos((valor < difZero ? -valor : valor).toString());

        const difFormatarCampo = campo => {
            const digitosAntes = campo.value.slice(0, campo.selectionStart).replace(/\D/g, '').length;
            campo.value = difComPontos(difSomenteDigitos(campo.value));
            let posicao = 0;
            let contados = 0;
            while (posicao < campo.value.length && contados < digitosAntes) {
                if (/\d/.test(campo.value.charAt(posicao))) contados++;
                posicao++;
            }
            campo.setSelectionRange(posicao, posicao);
        };

        const difExibirBloco = bloco => {
            bloco.classList.remove('sx117');
            bloco.classList.add('sx31', 'sx210');
            difFaixa.appendChild(bloco);
        };

        const difCalcular = () => {
            const digitosRei = difSomenteDigitos(difRei.value);
            const digitosEsp = difSomenteDigitos(difEsp.value);
            difFaixa.textContent = '';
            if (digitosRei === '' || digitosEsp === '') {
                difValores.hidden = true;
                difAviso.hidden = false;
                return;
            }
            const rei = difNumero(digitosRei);
            const esp = difNumero(digitosEsp);
            const resto = esp % difQuatro;
            const quociente = (esp - resto) / difQuatro;
            const espDividido = resto > difDois ? quociente + difNumero(1) : quociente;
            const diferenca = rei - espDividido;
            document.getElementById('dif-out-rei').textContent = difMostrar(rei);
            document.getElementById('dif-out-esp').textContent = difMostrar(espDividido);
            document.getElementById('dif-out-arred').hidden = resto === difZero;
            document.getElementById('dif-out-dif').textContent = difMostrar(diferenca);
            difValores.hidden = false;
            difAviso.hidden = true;
            if (diferenca < difZero) {
                if (difNegativa && difNegativa.content.firstElementChild) difExibirBloco(difNegativa.content.firstElementChild.cloneNode(true));
                return;
            }
            const faixa = difBlocos.find(b => diferenca >= b.minimo);
            if (faixa) {
                const copia = faixa.el.cloneNode(true);
                copia.removeAttribute('data-dif-min');
                difExibirBloco(copia);
            }
        };

        [difRei, difEsp].forEach(campo => {
            campo.addEventListener('input', () => {
                difFormatarCampo(campo);
                difCalcular();
            });
        });
    }

    const calcHpTotal = document.getElementById('calc-hp-total');
    const calcTipoFerimento = document.getElementById('calc-tipo-ferimento');
    const calcHpLimite = document.getElementById('calc-hp-limite');
    
    function updateHpLimite() {
        if (!calcHpTotal || !calcTipoFerimento || !calcHpLimite) return;
        let rawValue = calcHpTotal.value.replace(/\D/g, '');
        if (rawValue === '') {
            calcHpTotal.value = '';
            calcHpLimite.textContent = '0';
            return;
        }
        let hpTotal = parseInt(rawValue, 10);
        calcHpTotal.value = hpTotal.toLocaleString('pt-BR');
        let multiplicador = parseFloat(calcTipoFerimento.value);
        let hpLimite = Math.floor(hpTotal * multiplicador);
        calcHpLimite.textContent = hpLimite.toLocaleString('pt-BR');
    }

    if (calcHpTotal) calcHpTotal.addEventListener('input', updateHpLimite);
    if (calcTipoFerimento) calcTipoFerimento.addEventListener('change', updateHpLimite);
});

document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('area-restrita')) {

        const textoAniv = document.getElementById('textoAniversario');
        const checkCompartilhou = document.getElementById('checkCompartilhouAniversario');
        const preResultadoAniv = document.getElementById('resultadoAniversario');
        const btnCopiarAniv = document.getElementById('btn-copiar-resultado-aniversario');

        function gerarTextoAniversario() {
            if (!textoAniv || !preResultadoAniv) return;
            const texto = textoAniv.value.trim();

            if (texto === "") {
                preResultadoAniv.style.display = 'none';
                preResultadoAniv.textContent = "";
                return;
            }

            let textoFinal = `${texto}\n\n*Recompensas do Aniversariante:*\n* 2.000 pontos\n* 1.500 pontos em Haki e Akuma no Mi (caso possua)\n* ฿1.000.000.000\n* 2 Vales Navegação`;

            if (checkCompartilhou && checkCompartilhou.checked) {
                textoFinal += `\n\n*Recompensas dos Demais:*\n* 200 pontos\n* 150 pontos em Haki e Akuma no Mi (caso possua)`;
            }

            preResultadoAniv.textContent = textoFinal;
            preResultadoAniv.style.display = 'block';
        }

        if (textoAniv) textoAniv.addEventListener('input', gerarTextoAniversario);
        if (checkCompartilhou) checkCompartilhou.addEventListener('change', gerarTextoAniversario);

        if (btnCopiarAniv) {
            btnCopiarAniv.addEventListener('click', () => {
                if (!preResultadoAniv.textContent) return;
                if (btnCopiarAniv.dataset.copying) return;
                btnCopiarAniv.dataset.copying = "true";
                
                window.copiarTextoUniversal(preResultadoAniv.textContent).then(() => {
                    let originalText = btnCopiarAniv.textContent;
                    let originalBg = btnCopiarAniv.style.backgroundColor;
                    let originalColor = btnCopiarAniv.style.color;

                    btnCopiarAniv.textContent = "Texto Copiado!";
                    btnCopiarAniv.style.backgroundColor = "#4caf50";
                    btnCopiarAniv.style.color = "#fff";
                    
                    setTimeout(() => {
                        btnCopiarAniv.textContent = originalText;
                        btnCopiarAniv.style.backgroundColor = originalBg;
                        btnCopiarAniv.style.color = originalColor;
                        delete btnCopiarAniv.dataset.copying;
                    }, 1000);
                });
            });
        }

        ['eventos', 'recompensas', 'staff', 'coisas-guardadas'].forEach(cat => {
            const selectEl = document.getElementById('select-' + cat);
            if (selectEl) {
                selectEl.addEventListener('change', (e) => {
                    document.querySelectorAll('.category-section-' + cat).forEach(sec => sec.style.display = 'none');
                    const target = document.getElementById('container-' + cat + '-' + e.target.value);
                    if (target) target.style.display = 'block';
                });
            }
        });

        const btnSortearSangue = document.getElementById('btn-sortear-sangue');
        const containerResultadoSangue = document.getElementById('container-resultado-sangue');
        const preResultadoSangue = document.getElementById('resultado-sangue');
        const btnCopiarSangue = document.getElementById('btn-copiar-sangue');

        if (btnSortearSangue) {
            btnSortearSangue.addEventListener('click', () => {
                const tiposSanguineos = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
                const sorteado = tiposSanguineos[Math.floor(Math.random() * tiposSanguineos.length)];
                preResultadoSangue.textContent = "Seu tipo sanguíneo sorteado: " + sorteado;
                preResultadoSangue.style.color = "var(--text-color)";
                containerResultadoSangue.style.display = 'block';
            });

            btnCopiarSangue.addEventListener('click', () => {
                if (!preResultadoSangue.textContent) return;
                if (btnCopiarSangue.dataset.copying) return;
                btnCopiarSangue.dataset.copying = "true";
                
                if (window.copiarTextoUniversal) {
                    window.copiarTextoUniversal(preResultadoSangue.textContent).then(() => {
                        let originalText = btnCopiarSangue.textContent;
                        let originalBg = btnCopiarSangue.style.backgroundColor;
                        let originalColor = btnCopiarSangue.style.color;

                        btnCopiarSangue.textContent = "Texto Copiado!";
                        btnCopiarSangue.style.backgroundColor = "#4caf50";
                        btnCopiarSangue.style.color = "#fff";
                        
                        setTimeout(() => {
                            btnCopiarSangue.textContent = originalText;
                            btnCopiarSangue.style.backgroundColor = originalBg;
                            btnCopiarSangue.style.color = originalColor;
                            delete btnCopiarSangue.dataset.copying;
                        }, 1000);
                    });
                } else {
                    navigator.clipboard.writeText(preResultadoSangue.textContent).then(() => {
                        let originalText = btnCopiarSangue.textContent;
                        let originalBg = btnCopiarSangue.style.backgroundColor;
                        let originalColor = btnCopiarSangue.style.color;

                        btnCopiarSangue.textContent = "Texto Copiado!";
                        btnCopiarSangue.style.backgroundColor = "#4caf50";
                        btnCopiarSangue.style.color = "#fff";
                        
                        setTimeout(() => {
                            btnCopiarSangue.textContent = originalText;
                            btnCopiarSangue.style.backgroundColor = originalBg;
                            btnCopiarSangue.style.color = originalColor;
                            delete btnCopiarSangue.dataset.copying;
                        }, 1000);
                    });
                }
            });
        }

        
        const inputCartazNome = document.getElementById('cartaz-nome');
        const inputCartazRecompensa = document.getElementById('cartaz-recompensa');
        const canvasCartaz = document.getElementById('cartaz-canvas');
        const inputUpload = document.getElementById('cartaz-upload');
        const btnColarImagem = document.getElementById('btn-colar-imagem');
        const inputZoom = document.getElementById('cartaz-zoom');
        const inputImgW = document.getElementById('cartaz-img-w');
        const inputImgH = document.getElementById('cartaz-img-h');
        const lockRatio = document.getElementById('cartaz-lock-ratio');
        const btnCopiarCartaz = document.getElementById('btn-copiar-cartaz');
        const btnBaixarCartaz = document.getElementById('btn-baixar-cartaz');

        if (canvasCartaz) {
            const ctx = canvasCartaz.getContext('2d');
            const templateImg = new Image();
            templateImg.src = 'assets/imagens/Cartazes/Modelo.png';
            
            let customImg = null;
            let customFileName = 'Cartaz';
            let imgX = 0, imgY = 0, drawW = 0, drawH = 0;
            let originalRatio = 1;
            let isDragging = false;
            let startX, startY;

            function drawCartaz() {
                ctx.clearRect(0, 0, canvasCartaz.width, canvasCartaz.height);
                ctx.fillStyle = '#e4d5b7';
                ctx.fillRect(0, 0, canvasCartaz.width, canvasCartaz.height);

                if (customImg) {
                    ctx.drawImage(customImg, imgX, imgY, drawW, drawH);
                }

                if (templateImg.complete) {
                    ctx.drawImage(templateImg, 0, 0, canvasCartaz.width, canvasCartaz.height);
                }

                const nomeRaw = inputCartazNome ? inputCartazNome.value.toUpperCase().trim() : '';
                const nome = nomeRaw.replace(/[\.,]/g, '').replace(/\s+/g, '●');
                let recompensa = inputCartazRecompensa ? inputCartazRecompensa.value : '';
                if (recompensa) recompensa += '–';

                ctx.shadowColor = "rgba(0,0,0,0.2)";
                ctx.shadowOffsetX = 2;
                ctx.shadowOffsetY = 2;
                ctx.fillStyle = "#413633";

                const limiteNomeWidth = (3000 - 282) * (canvasCartaz.width / 3469);
                const limiteRecompensaWidth = (2700 - 550) * (canvasCartaz.width / 3469);

                ctx.textAlign = "center";
                ctx.textBaseline = "middle";

                let fontSizeNome = 72;
                ctx.font = `${fontSizeNome}px 'Playfair Display', serif`;
                while (ctx.measureText(nome).width > limiteNomeWidth && fontSizeNome > 10) {
                    fontSizeNome--;
                    ctx.font = `${fontSizeNome}px 'Playfair Display', serif`;
                }
                ctx.fillText(nome, canvasCartaz.width * 0.5, canvasCartaz.height * 0.750);

                let fontSizeRec = 60;
                ctx.font = `${fontSizeRec}px 'Always In My Heart', 'Times New Roman', serif`;
                while (ctx.measureText(recompensa).width > limiteRecompensaWidth && fontSizeRec > 10) {
                    fontSizeRec--;
                    ctx.font = `${fontSizeRec}px 'Always In My Heart', 'Times New Roman', serif`;
                }
                ctx.fillText(recompensa, canvasCartaz.width * 0.5, canvasCartaz.height * 0.840);
            }

            templateImg.onload = drawCartaz;
            if(document.fonts) document.fonts.ready.then(drawCartaz);

            if (inputCartazNome) inputCartazNome.addEventListener('input', drawCartaz);
            if (inputCartazRecompensa) {
                inputCartazRecompensa.addEventListener('input', (e) => {
                    const digitos = e.target.value.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
                    e.target.value = digitos.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
                    drawCartaz();
                });
            }

            if (inputUpload) {
                inputUpload.addEventListener('change', (e) => {
                    const file = e.target.files[0];
                    if (!file) return;
                    customFileName = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
                    if (!customFileName) customFileName = 'Cartaz';
                    const reader = new FileReader();
                    reader.onload = (ev) => {
                        const img = new Image();
                        img.onload = () => {
                            customImg = img;
                            originalRatio = img.width / img.height;
                            const targetW = canvasCartaz.width * 0.86;
                            const targetH = canvasCartaz.height * 0.56;
                            const targetX = canvasCartaz.width * 0.07;
                            const targetY = canvasCartaz.height * 0.20;
                            const scale = Math.max(targetW / img.width, targetH / img.height);
                            drawW = img.width * scale;
                            drawH = img.height * scale;
                            imgX = targetX + (targetW - drawW) / 2;
                            imgY = targetY + (targetH - drawH) / 2;
                            if (inputZoom) inputZoom.value = scale;
                            if (inputImgW) {
                                inputImgW.value = Math.round(drawW);
                                inputImgW.disabled = false;
                            }
                            if (inputImgH) {
                                inputImgH.value = Math.round(drawH);
                                inputImgH.disabled = false;
                            }
                            drawCartaz();
                        };
                        img.src = ev.target.result;
                    };
                    reader.readAsDataURL(file);
                });
            }

            window.addEventListener('paste', (e) => {
                if (!canvasCartaz || canvasCartaz.offsetParent === null) return;
                const items = (e.clipboardData || e.originalEvent.clipboardData).items;
                for (let index in items) {
                    const item = items[index];
                    if (item.kind === 'file' && item.type.startsWith('image/')) {
                        const blob = item.getAsFile();
                        const reader = new FileReader();
                        reader.onload = (ev) => {
                            const img = new Image();
                            img.onload = () => {
                                customImg = img;
                                originalRatio = img.width / img.height;
                                const targetW = canvasCartaz.width * 0.86;
                                const targetH = canvasCartaz.height * 0.56;
                                const targetX = canvasCartaz.width * 0.07;
                                const targetY = canvasCartaz.height * 0.20;
                                const scale = Math.max(targetW / img.width, targetH / img.height);
                                drawW = img.width * scale;
                                drawH = img.height * scale;
                                imgX = targetX + (targetW - drawW) / 2;
                                imgY = targetY + (targetH - drawH) / 2;
                                if (inputZoom) inputZoom.value = scale;
                                if (inputImgW) inputImgW.value = Math.round(drawW);
                                if (inputImgH) inputImgH.value = Math.round(drawH);
                                drawCartaz();
                            };
                            img.src = ev.target.result;
                        };
                        reader.readAsDataURL(blob);
                        e.preventDefault();
                        break;
                    }
                }
            });

            if (btnColarImagem) {
                btnColarImagem.addEventListener('click', async () => {
                    try {
                        const clipboardItems = await navigator.clipboard.read();
                        for (const clipboardItem of clipboardItems) {
                            const imageTypes = clipboardItem.types.filter(type => type.startsWith('image/'));
                            if (imageTypes.length > 0) {
                                const blob = await clipboardItem.getType(imageTypes[0]);
                                const reader = new FileReader();
                                reader.onload = (ev) => {
                                    const img = new Image();
                                    img.onload = () => {
                                        customImg = img;
                                        originalRatio = img.width / img.height;
                                        const targetW = canvasCartaz.width * 0.86;
                                        const targetH = canvasCartaz.height * 0.56;
                                        const targetX = canvasCartaz.width * 0.07;
                                        const targetY = canvasCartaz.height * 0.20;
                                        const scale = Math.max(targetW / img.width, targetH / img.height);
                                        drawW = img.width * scale;
                                        drawH = img.height * scale;
                                        imgX = targetX + (targetW - drawW) / 2;
                                        imgY = targetY + (targetH - drawH) / 2;
                                        if (inputZoom) inputZoom.value = scale;
                                        if (inputImgW) inputImgW.value = Math.round(drawW);
                                        if (inputImgH) inputImgH.value = Math.round(drawH);
                                        drawCartaz();
                                    };
                                    img.src = ev.target.result;
                                };
                                reader.readAsDataURL(blob);
                                return;
                            }
                        }
                        alert("Nenhuma imagem encontrada na área de transferência.");
                    } catch (err) {
                        alert("Erro ao colar imagem. Verifique se você deu permissão ao navegador ou tente enviar o arquivo manualmente.");
                    }
                });
            }

            if (inputZoom) {
                inputZoom.addEventListener('input', (e) => {
                    if (!customImg) return;
                    const scale = parseFloat(e.target.value);
                    drawW = customImg.width * scale;
                    drawH = customImg.height * scale;
                    if (inputImgW) inputImgW.value = Math.round(drawW);
                    if (inputImgH) inputImgH.value = Math.round(drawH);
                    drawCartaz();
                });
            }

            if (inputImgW) {
                inputImgW.addEventListener('input', (e) => {
                    if (!customImg) return;
                    drawW = parseFloat(e.target.value) || 0;
                    if (lockRatio && lockRatio.checked) {
                        drawH = drawW / originalRatio;
                        if (inputImgH) inputImgH.value = Math.round(drawH);
                    }
                    drawCartaz();
                });
            }

            if (inputImgH) {
                inputImgH.addEventListener('input', (e) => {
                    if (!customImg) return;
                    drawH = parseFloat(e.target.value) || 0;
                    if (lockRatio && lockRatio.checked) {
                        drawW = drawH * originalRatio;
                        if (inputImgW) inputImgW.value = Math.round(drawW);
                    }
                    drawCartaz();
                });
            }

            function getPointerPos(e) {
                const rect = canvasCartaz.getBoundingClientRect();
                const scaleX = canvasCartaz.width / rect.width;
                const scaleY = canvasCartaz.height / rect.height;
                let cx = e.clientX;
                let cy = e.clientY;
                if (e.touches && e.touches.length > 0) {
                    cx = e.touches[0].clientX;
                    cy = e.touches[0].clientY;
                }
                return {
                    x: (cx - rect.left) * scaleX,
                    y: (cy - rect.top) * scaleY
                };
            }

            const startDrag = (e) => {
                isDragging = true;
                const pos = getPointerPos(e);
                startX = pos.x - imgX;
                startY = pos.y - imgY;
                if (e.type === 'touchstart' && e.cancelable) e.preventDefault();
            };
            const onDrag = (e) => {
                if (!isDragging) return;
                const pos = getPointerPos(e);
                imgX = pos.x - startX;
                imgY = pos.y - startY;
                drawCartaz();
                if (e.type === 'touchmove' && e.cancelable) e.preventDefault();
            };
            const endDrag = () => isDragging = false;

            canvasCartaz.addEventListener('mousedown', startDrag);
            canvasCartaz.addEventListener('mousemove', onDrag);
            window.addEventListener('mouseup', endDrag);
            canvasCartaz.addEventListener('touchstart', startDrag, {passive: false});
            canvasCartaz.addEventListener('touchmove', onDrag, {passive: false});
            window.addEventListener('touchend', endDrag);

            if (btnCopiarCartaz) {
                btnCopiarCartaz.addEventListener('click', () => {
                    canvasCartaz.toBlob(blob => {
                        try {
                            const item = new ClipboardItem({ "image/png": blob });
                            navigator.clipboard.write([item]).then(() => {
                                const original = btnCopiarCartaz.textContent;
                                btnCopiarCartaz.textContent = "✅ Copiado!";
                                btnCopiarCartaz.style.backgroundColor = "#4caf50";
                                btnCopiarCartaz.style.color = "#fff";
                                setTimeout(() => {
                                    btnCopiarCartaz.textContent = original;
                                    btnCopiarCartaz.style.backgroundColor = "";
                                    btnCopiarCartaz.style.color = "";
                                }, 2000);
                            }).catch(() => alert('Seu navegador não suporta copiar imagens diretamente. Use o botão de baixar.'));
                        } catch (err) {
                            alert('Erro ao tentar copiar a imagem.');
                        }
                    }, "image/png");
                });
            }

            if (btnBaixarCartaz) {
                btnBaixarCartaz.addEventListener('click', () => {
                    const url = canvasCartaz.toDataURL("image/png");
                    const link = document.createElement("a");
                    let nomeDownload = inputCartazNome && inputCartazNome.value.trim() !== '' ? inputCartazNome.value.trim() : 'Cartaz';
                    link.download = nomeDownload + ".png";
                    link.href = url;
                    link.click();
                    
                    const original = btnBaixarCartaz.textContent;
                    btnBaixarCartaz.textContent = "✅ Baixado!";
                    btnBaixarCartaz.style.backgroundColor = "#2196f3";
                    btnBaixarCartaz.style.color = "#fff";
                    setTimeout(() => {
                        btnBaixarCartaz.textContent = original;
                        btnBaixarCartaz.style.backgroundColor = "";
                        btnBaixarCartaz.style.color = "";
                    }, 2000);
                });
            }
        }

    }
});

function initLinhagensAutomacao() {
    if (!window.location.pathname.includes('linhagens.html') && !window.location.pathname.includes('racas.html')) return;
    
    const vagasHeaders = Array.from(document.querySelectorAll('h4.highlight-text, h5.highlight-text')).filter(h => h.textContent.includes('Vagas'));
    vagasHeaders.forEach(header => {
        let ul = header.nextElementSibling;
        while (ul && ul.tagName !== 'UL' && ul.tagName !== 'H4' && ul.tagName !== 'H5') {
            ul = ul.nextElementSibling;
        }
        
        if (ul && ul.tagName === 'UL') {
            if (ul.dataset.processado === "true") return;
            ul.dataset.processado = "true";

            const allLis = Array.from(ul.querySelectorAll('li'));
            
            const adminLiNode = allLis.find(li => li.classList.contains('vaga-admin'));
            let adminName = '&nbsp;';
            if (adminLiNode) {
                const text = adminLiNode.textContent.trim();
                if (text !== '' && text !== String.fromCharCode(160)) {
                    adminName = text;
                }
            }

            const normalLis = allLis.filter(li => !li.classList.contains('vaga-admin'));
            const totalVagas = normalLis.length;
            const ocupados = [];
            const livres = [];
            
            normalLis.forEach(li => {
                const textoLimpo = li.textContent.trim();
                if (textoLimpo === '' || textoLimpo === String.fromCharCode(160) || li.innerHTML.trim() === '&nbsp;') {
                    livres.push(li);
                } else {
                    ocupados.push(li);
                }
            });
            
            ocupados.sort((a, b) => a.textContent.trim().localeCompare(b.textContent.trim(), 'pt-BR'));
            header.textContent = `Vagas ${ocupados.length}/${totalVagas}:`;
            
            ul.innerHTML = '';
            ocupados.forEach(li => ul.appendChild(li));
            livres.forEach(li => ul.appendChild(li));

            if (adminName !== '&nbsp;') {
                const adminHeader = document.createElement(header.tagName);
                adminHeader.className = header.className;
                adminHeader.classList.add('admin-vaga-rainbow');
                adminHeader.style.cssText = header.style.cssText;
                adminHeader.textContent = `Vaga de ADM:`;
                
                const adminUl = document.createElement('ul');
                adminUl.className = ul.className;
                adminUl.style.cssText = ul.style.cssText;
                
                const adminLi = document.createElement('li');
                if (normalLis.length > 0) {
                    adminLi.className = normalLis[0].className;
                    adminLi.style.cssText = normalLis[0].style.cssText;
                } else {
                    adminLi.style.marginBottom = '8px';
                }
                
                adminLi.innerHTML = adminName; 
                
                adminUl.appendChild(adminLi);
                
                ul.parentNode.insertBefore(adminHeader, ul.nextSibling);
                adminHeader.parentNode.insertBefore(adminUl, adminHeader.nextSibling);
            }
        }
    });
}

function initProcuradosCopy() {
    if (!window.location.pathname.includes('procurados.html') && !window.location.pathname.includes('aparencias.html')) return;
    
    document.querySelectorAll('.bounty-name, .bounty-value, .gallery-title, .gallery-subtitle').forEach(el => {
        const nodes = Array.from(el.childNodes);
        el.innerHTML = '';
        
        let currentWrapper = document.createElement('span');
        currentWrapper.style.position = 'relative';
        currentWrapper.style.display = 'inline-block';

        function attachIconIfNeeded(wrapper) {
            let wText = wrapper.textContent.trim();
            if (wText !== '' && wText !== 'OC' && wText !== 'IA' && wText !== 'Aparência Desconhecida' && wText !== '???') {
                const icon = document.createElement('span');
                icon.className = 'bounty-copy-icon';
                icon.innerHTML = '📋';
                icon.title = 'Copiar';
                icon.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    
                    icon.style.display = 'none';
                    let textToCopy = wrapper.innerText || wrapper.textContent;
                    icon.style.display = '';
                    
                    textToCopy = textToCopy.trim();
                    
                    navigator.clipboard.writeText(textToCopy).then(() => {
                        icon.innerHTML = '✔️';
                        icon.style.color = '#4caf50';
                        setTimeout(() => {
                            icon.innerHTML = '📋';
                            icon.style.color = '';
                        }, 1500);
                    });
                });
                wrapper.appendChild(icon);
            }
        }

        nodes.forEach(node => {
            if (node.nodeName.toLowerCase() === 'br') {
                attachIconIfNeeded(currentWrapper);
                el.appendChild(currentWrapper);
                el.appendChild(node);
                
                currentWrapper = document.createElement('span');
                currentWrapper.style.position = 'relative';
                currentWrapper.style.display = 'inline-block';
            } else {
                currentWrapper.appendChild(node);
            }
        });

        if (currentWrapper.childNodes.length > 0) {
            attachIconIfNeeded(currentWrapper);
            el.appendChild(currentWrapper);
        }
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        initLinhagensAutomacao();
        initMeitosAutomacao();
        initProcuradosCopy();
    });
} else {
    initLinhagensAutomacao();
    initMeitosAutomacao();
    initProcuradosCopy();
}

function initMeitosAutomacao() {
    if (!window.location.pathname.includes('loja-de-meitos.html')) return;
    const headers = Array.from(document.querySelectorAll('h2.title-quantico, h2.toggle-title, h3'));
    headers.forEach(header => {
        const text = header.textContent.toLowerCase();
        let total = null;
        if (text.includes('ryo wazamono') || text.includes('ryō wazamono')) total = 50;
        else if (text.includes('saijo') || text.includes('saijō')) total = 12;
        else if (text.includes('o wazamono') || text.includes('ō wazamono')) total = 21;
        else if (text.includes('wazamono')) total = '??';
        else if (text.includes('classificação') || text.includes('sem classe') || text.includes('outras')) total = '??';
        if (total !== null) {
            let contentDiv = header.nextElementSibling;
            while (contentDiv && !contentDiv.classList.contains('toggle-content') && !contentDiv.classList.contains('box-content') && contentDiv.tagName !== 'DIV') {
                contentDiv = contentDiv.nextElementSibling;
            }
            if (contentDiv) {
                const itemsCount = contentDiv.querySelectorAll('h4').length;
                let counterEl = contentDiv.querySelector('.meito-contador');
                if (!counterEl) {
                    counterEl = document.createElement('p');
                    counterEl.className = 'meito-contador highlight-text';
                    counterEl.style.marginBottom = '15px';
                    contentDiv.insertBefore(counterEl, contentDiv.firstChild);
                }
                counterEl.textContent = `Quantidade: ${itemsCount}/${total}`;
            }
        }
    });
}

window.copiarTextoDoSubmundo = function(botao) {
    const caixa = document.getElementById('caixa-texto-informativa');
    
    if (!caixa) return;
    
    const texto = caixa.innerText;
    
    window.copiarTextoUniversal(texto).then(() => {
        const originalText = botao.textContent;
        const originalBg = botao.style.backgroundColor;
        
        botao.textContent = "Copiado!";
        botao.style.backgroundColor = "#4caf50";
        
        setTimeout(() => {
            botao.textContent = originalText;
            botao.style.backgroundColor = originalBg;
        }, 1500);
    });
};

document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('area-restrita')) {
        const containerBatalha = document.getElementById('admin-generator-batalha');
        if (containerBatalha) {
            const inputs = containerBatalha.querySelectorAll('.batalha-input');
            const boardEl = document.getElementById('resultado-batalha-board');
            const totalEl = document.getElementById('batalha-total');
            const maxEl = document.getElementById('batalha-max');
            const qtdJogadoresInput = document.getElementById('batalha-qtd-jogadores');
            const btnRandomizar = document.getElementById('btn-randomizar-batalha');
            const btnCopiarBatalha = document.getElementById('btn-copiar-batalha');
            const btnCopiarTabela = document.getElementById('btn-copiar-tabela-batalha');
            const btnPreencherAuto = document.getElementById('btn-preencher-auto');
            const containerAuto = document.getElementById('container-auto-porcentagem');
            const inputAutoPerc = document.getElementById('auto-porcentagem');
            const btnAplicarAuto = document.getElementById('btn-aplicar-auto');
            const btnTelaJogador = document.getElementById('btn-tela-jogador');
            const btnCopiarResultadoAtual = document.getElementById('btn-copiar-resultado-atual');

            let boardState = { active: false, started: false, grid: [], revealed: [] };

            const animais = [
                '🐶','🦆','🐭','🐼','🐯','🐸','🐷','🐒','🐔','🦊',
                '🐺','🐴','🦓','🦌','🐮','🐗','🦇','🐻','🐨','🦘',
                '🦡','🐦','🐧','🦅','🦉','🦄','🐲','🦖','🦕','🐢'
            ];
            const emojisColunas = ['1️⃣','2️⃣','3️⃣','4️⃣','5️⃣','6️⃣','7️⃣','8️⃣','9️⃣','🔟','🅰️','🅱️'];
            
            function getMaxConfig() {
                let j = parseInt(qtdJogadoresInput.value, 10) || 7;
                if (j < 2) j = 2;
                if (j > 30) j = 30;

                const baseConfig = {
                    2: { r: 4, c: 6 },
                    3: { r: 6, c: 6 },
                    4: { r: 6, c: 8 },
                    5: { r: 6, c: 10 },
                    6: { r: 8, c: 9 },
                    7: { r: 9, c: 9 },
                    8: { r: 9, c: 10 },
                    9: { r: 9, c: 12 },
                    10: { r: 10, c: 12 }
                };

                if (j <= 10) {
                    let cfg = baseConfig[j];
                    return { r: cfg.r, c: cfg.c, total: cfg.r * cfg.c };
                } else {
                    let linhas = 10 + (j - 10);
                    return { r: linhas, c: 12, total: linhas * 12 };
                }
            }

            const itens = [
                { id: 'rei', emoji: '⚜️', text: 'Rei - 250 pontos e 150M' },
                { id: 'npc50', emoji: '🧑‍🧑‍🧒', text: '50 NPCs Comuns' },
                { id: 'npc100', emoji: '🧑‍🧑‍🧒‍🧒', text: '100 NPCs Comuns' },
                { id: 'esp', emoji: '🚹', text: 'NPC Especial' },
                { id: '25m', emoji: '🪙', text: '25M' },
                { id: '75m', emoji: '💸', text: '75M' },
                { id: '150m', emoji: '💰', text: '150M' },
                { id: 'treino', emoji: '🆓', text: 'Vale Treino' },
                { id: 'redis', emoji: '🆕', text: 'Vale Redistribuição' },
                { id: 'nav', emoji: '🆒', text: 'Vale Navegação' },
                { id: 'linhagem', emoji: '🆙', text: 'Vale Linhagem' },
                { id: 'perde', emoji: '❌', text: 'Perde tudo' },
                { id: 'roubar', emoji: '♻️', text: 'Roubar' },
                { id: 'escuna', emoji: '🚤', text: 'Escuna' },
                { id: 'brigue', emoji: '🛥️', text: 'Brigue' },
                { id: 'caravela', emoji: '🛳️', text: 'Caravela' },
                { id: 'meito', emoji: '🔪', text: 'Meitō' },
                { id: 'zoan', emoji: '🍆', text: 'Zoan' },
                { id: 'para', emoji: '🍑', text: 'Paramecia' }
            ];

            function getValores() {
                let total = 0;
                let list = [];
                inputs.forEach(inp => {
                    let v = parseInt(inp.value, 10) || 0;
                    total += v;
                    if (v > 0) {
                        let itemDef = itens.find(i => i.id === inp.dataset.id);
                        if (itemDef) {
                            for(let i=0; i<v; i++) list.push(itemDef.emoji);
                        }
                    }
                });
                return { total, list };
            }

            function gerarGrid() {
                const cfg = getMaxConfig();
                maxEl.textContent = cfg.total;
                
                const { total, list } = getValores();
                totalEl.textContent = total;
                totalEl.style.color = "var(--text-color)";
                boardEl.style.color = "var(--text-color)";

                let fullList = [...list];
                while (fullList.length < cfg.total) {
                    fullList.push('⭕');
                }

                for (let i = fullList.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [fullList[i], fullList[j]] = [fullList[j], fullList[i]];
                }

                boardState.grid = [];
                boardState.revealed = [];
                
                let headerRow = ['0️⃣'];
                for (let c = 0; c < cfg.c; c++) headerRow.push(emojisColunas[c]);
                boardState.grid.push(headerRow);
                boardState.revealed.push(new Array(cfg.c + 1).fill(true));

                let index = 0;
                for (let r = 0; r < cfg.r; r++) {
                    let row = [animais[r]];
                    let revRow = [true];
                    for (let c = 0; c < cfg.c; c++) {
                        row.push(total === 0 ? '⬛' : fullList[index]);
                        revRow.push(false);
                        index++;
                    }
                    boardState.grid.push(row);
                    boardState.revealed.push(revRow);
                }
            }

            function renderBoard() {
                if (boardState.grid.length === 0) gerarGrid();

                let html = "";
                for (let r = 0; r < boardState.grid.length; r++) {
                    for (let c = 0; c < boardState.grid[r].length; c++) {
                        let emoji = boardState.grid[r][c];
                        let isHidden = boardState.active && r > 0 && c > 0 && !boardState.revealed[r][c];
                        if (isHidden) emoji = '⬛';
                        
                        html += `<span class="batalha-celula" data-r="${r}" data-c="${c}" style="display:inline-block; width:30px; text-align:center; font-size:18px; cursor:${isHidden ? 'pointer' : 'default'};">${emoji}</span>`;
                    }
                    html += "<br>";
                }
                boardEl.innerHTML = html;
            }

            function checkReset() {
                if (boardState.active && boardState.started) {
                    return confirm("O jogo será reiniciado se você alterar a tabela. Deseja continuar?");
                }
                return true;
            }

            function updateTelaJogadorUI() {
                if (boardState.active) {
                    btnTelaJogador.innerHTML = '🛑 Parar Tela do Jogador';
                    btnTelaJogador.style.backgroundColor = '#d32f2f';
                    btnTelaJogador.style.borderColor = '#d32f2f';
                    btnCopiarResultadoAtual.style.display = 'inline-block';
                } else {
                    btnTelaJogador.innerHTML = '👁️ Tela do Jogador';
                    btnTelaJogador.style.backgroundColor = '#2196F3';
                    btnTelaJogador.style.borderColor = '#2196F3';
                    btnCopiarResultadoAtual.style.display = 'none';
                }
            }

            if (qtdJogadoresInput) {
                let oldVal = qtdJogadoresInput.value;
                qtdJogadoresInput.addEventListener('focus', () => oldVal = qtdJogadoresInput.value);
                qtdJogadoresInput.addEventListener('change', () => {
                    if (!checkReset()) {
                        qtdJogadoresInput.value = oldVal;
                        return;
                    }
                    boardState.started = false;
                    boardState.active = false;
                    updateTelaJogadorUI();

                    let val = parseInt(qtdJogadoresInput.value, 10);
                    if (val < 2) qtdJogadoresInput.value = 2;
                    if (val > 30) qtdJogadoresInput.value = 30;
                    
                    const cfg = getMaxConfig();
                    let currentTotal = getValores().total;
                    if (currentTotal > cfg.total) {
                        inputs.forEach(inp => inp.value = ''); 
                    }
                    gerarGrid();
                    renderBoard();
                });
            }

            inputs.forEach(inp => {
                let oldVal = inp.value;
                inp.addEventListener('focus', () => oldVal = inp.value);
                inp.addEventListener('change', () => {
                    if (!checkReset()) {
                        inp.value = oldVal;
                        return;
                    }
                    boardState.started = false;
                    boardState.active = false;
                    updateTelaJogadorUI();

                    const cfg = getMaxConfig();
                    let totalOthers = 0;
                    inputs.forEach(other => {
                        if (other !== inp) {
                            totalOthers += parseInt(other.value, 10) || 0;
                        }
                    });
                    
                    let maxAllowed = cfg.total - totalOthers;
                    if (maxAllowed < 0) maxAllowed = 0;
                    
                    let val = parseInt(inp.value, 10);
                    if (!isNaN(val)) {
                        if (val > maxAllowed) {
                            inp.value = maxAllowed;
                        } else if (val < 0) {
                            inp.value = 0;
                        }
                    }
                    
                    gerarGrid();
                    renderBoard();
                });
            });

            btnRandomizar.addEventListener('click', () => {
                if (!checkReset()) return;
                boardState.started = false;
                boardState.active = false;
                updateTelaJogadorUI();
                gerarGrid();
                renderBoard();
            });

            btnCopiarBatalha.addEventListener('click', () => {
                if (btnCopiarBatalha.dataset.copying) return;
                
                let boardText = boardState.grid.map((row, r) => row.map((emoji, c) => {
                    if (boardState.active && r > 0 && c > 0 && !boardState.revealed[r][c]) {
                        return '⬛';
                    }
                    return emoji;
                }).join('')).join('\n');
                
                window.copiarTextoUniversal(boardText).then(() => {
                    let orig = btnCopiarBatalha.textContent;
                    btnCopiarBatalha.textContent = "✅ Copiado!";
                    btnCopiarBatalha.style.background = "#4caf50";
                    btnCopiarBatalha.style.color = "#fff";
                    btnCopiarBatalha.dataset.copying = "true";
                    setTimeout(() => {
                        btnCopiarBatalha.textContent = orig;
                        btnCopiarBatalha.style.background = "";
                        btnCopiarBatalha.style.color = "";
                        delete btnCopiarBatalha.dataset.copying;
                    }, 1500);
                });
            });

            btnCopiarTabela.addEventListener('click', () => {
                if (btnCopiarTabela.dataset.copying) return;
                
                let tabela = "";
                inputs.forEach(inp => {
                    let v = parseInt(inp.value, 10) || 0;
                    if (v > 0) {
                        let itemDef = itens.find(i => i.id === inp.dataset.id);
                        if (itemDef) {
                            tabela += itemDef.emoji + " " + itemDef.text + "\n";
                        }
                    }
                });
                if (tabela === "") {
                    tabela = "Nenhum item adicionado à tabela.";
                } else {
                    tabela += "⭕ Espaço em branco";
                }

                window.copiarTextoUniversal(tabela).then(() => {
                    let orig = btnCopiarTabela.textContent;
                    btnCopiarTabela.textContent = "✅ Copiado!";
                    btnCopiarTabela.style.background = "#4caf50";
                    btnCopiarTabela.style.color = "#fff";
                    btnCopiarTabela.dataset.copying = "true";
                    setTimeout(() => {
                        btnCopiarTabela.textContent = orig;
                        btnCopiarTabela.style.background = "";
                        btnCopiarTabela.style.color = "";
                        delete btnCopiarTabela.dataset.copying;
                    }, 1500);
                });
            });

            if (btnPreencherAuto) {
                btnPreencherAuto.addEventListener('click', () => {
                    containerAuto.style.display = containerAuto.style.display === 'none' ? 'block' : 'none';
                });
            }

            if (btnAplicarAuto) {
                btnAplicarAuto.addEventListener('click', () => {
                    if (!checkReset()) return;
                    boardState.started = false;
                    boardState.active = false;
                    updateTelaJogadorUI();

                    let perc = parseInt(inputAutoPerc.value, 10);
                    if (isNaN(perc) || perc < 1) perc = 1;
                    if (perc > 100) perc = 100;

                    const cfg = getMaxConfig();
                    const totalSlots = cfg.total;
                    let targetFill = Math.floor(totalSlots * (perc / 100));

                    inputs.forEach(inp => inp.value = '');

                    if (targetFill <= 0) {
                        gerarGrid();
                        renderBoard();
                        return;
                    }

                    let counts = {
                        rei: 0, npc50: 0, npc100: 0, esp: 0,
                        '25m': 0, '75m': 0, '150m': 0,
                        treino: 0, redis: 0, nav: 0, linhagem: 0,
                        perde: 0, roubar: 0,
                        escuna: 0, brigue: 0, caravela: 0,
                        meito: 0, zoan: 0, para: 0
                    };

                    let originalTarget = Math.floor(totalSlots * (perc / 100));

                    for (let id in counts) {
                        if (targetFill > 0) {
                            counts[id] = 1;
                            targetFill--;
                        }
                    }

                    let qtd5Perc = Math.floor(originalTarget * 0.05);
                    if (qtd5Perc < 1 && originalTarget >= 20) qtd5Perc = 1;

                    let extraPerdeRoubar = Math.max(0, qtd5Perc - 1);

                    if (extraPerdeRoubar > 0) {
                        let toAddPerde = Math.min(extraPerdeRoubar, targetFill);
                        counts['perde'] += toAddPerde;
                        targetFill -= toAddPerde;
                    }
                    if (extraPerdeRoubar > 0) {
                        let toAddRoubar = Math.min(extraPerdeRoubar, targetFill);
                        counts['roubar'] += toAddRoubar;
                        targetFill -= toAddRoubar;
                    }

                    if (targetFill > 0) {
                        const weights = [
                            { id: '25m', w: 20 },
                            { id: 'npc50', w: 20 },
                            { id: 'escuna', w: 15 },
                            { id: '75m', w: 10 },
                            { id: 'npc100', w: 10 },
                            { id: 'brigue', w: 8 },
                            { id: '150m', w: 5 },
                            { id: 'caravela', w: 4 },
                            { id: 'esp', w: 1.5 },
                            { id: 'treino', w: 1.5 },
                            { id: 'redis', w: 1.5 },
                            { id: 'nav', w: 1.5 },
                            { id: 'linhagem', w: 1.5 }
                        ];

                        let totalWeight = weights.reduce((sum, item) => sum + item.w, 0);
                        let currentRem = targetFill;

                        for (let item of weights) {
                            let share = Math.floor(currentRem * (item.w / totalWeight));
                            if (share > targetFill) share = targetFill;
                            counts[item.id] += share;
                            targetFill -= share;
                        }

                        let weightIndex = 0;
                        while (targetFill > 0) {
                            counts[weights[weightIndex].id]++;
                            targetFill--;
                            weightIndex = (weightIndex + 1) % weights.length;
                        }
                    }

                    for (let id in counts) {
                        if (counts[id] > 0) {
                            let inp = document.querySelector(`.batalha-input[data-id="${id}"]`);
                            if (inp) inp.value = counts[id];
                        }
                    }

                    gerarGrid();
                    renderBoard();
                });
            }

            if (btnTelaJogador) {
                btnTelaJogador.addEventListener('click', () => {
                    if (boardState.active) {
                        if (boardState.started) {
                            if (!confirm("Isso irá encerrar o modo tela do jogador e revelar tudo. Continuar?")) return;
                        }
                        boardState.active = false;
                        boardState.started = false;
                    } else {
                        boardState.active = true;
                        boardState.started = false;
                        if (boardState.revealed.length === 0) gerarGrid();
                        for (let r = 1; r < boardState.revealed.length; r++) {
                            for (let c = 1; c < boardState.revealed[r].length; c++) {
                                boardState.revealed[r][c] = false;
                            }
                        }
                    }
                    updateTelaJogadorUI();
                    renderBoard();
                });
            }

            function syncBoardFromInputs() {
                if (!boardState.active || boardState.grid.length === 0) return;
                
                for (let r = 1; r < boardState.revealed.length; r++) {
                    for (let c = 1; c < boardState.revealed[r].length; c++) {
                        boardState.revealed[r][c] = false;
                    }
                }
                
                const rows = document.querySelectorAll('.batalha-jogador-emojis');
                rows.forEach(input => {
                    let str = input.value;
                    let parts = str.split(';').map(s => s.trim()).filter(s => s);
                    for (let pt of parts) {
                        let r = -1, c = -1;
                        for (let i = 0; i < animais.length; i++) {
                            if (pt.includes(animais[i])) r = i + 1;
                        }
                        for (let i = 0; i < emojisColunas.length; i++) {
                            if (pt.includes(emojisColunas[i])) c = i + 1;
                        }
                        if (r !== -1 && c !== -1 && boardState.revealed[r] && boardState.revealed[r][c] !== undefined) {
                            boardState.revealed[r][c] = true;
                        }
                    }
                });
                
                renderBoard();
            }

            function resolveCoords(str) {
                let parts = str.split(';').map(s => s.trim()).filter(s => s);
                let res = [];
                for (let pt of parts) {
                    let r = -1, c = -1;
                    for (let i = 0; i < animais.length; i++) {
                        if (pt.includes(animais[i])) r = i + 1;
                    }
                    for (let i = 0; i < emojisColunas.length; i++) {
                        if (pt.includes(emojisColunas[i])) c = i + 1;
                    }
                    
                    let emoji = pt;
                    if (r !== -1 && c !== -1 && boardState.grid[r] && boardState.grid[r][c]) {
                        emoji = boardState.grid[r][c];
                    }
                    
                    if (emoji === '❌') {
                        res = [];
                    } else if (emoji !== '⭕') {
                        res.push(emoji); 
                    }
                }
                return res.join('');
            }

            if (btnCopiarResultadoAtual) {
                btnCopiarResultadoAtual.addEventListener('click', () => {
                    if (btnCopiarResultadoAtual.dataset.copying) return;

                    let txt = "";
                    for (let r = 0; r < boardState.grid.length; r++) {
                        for (let c = 0; c < boardState.grid[r].length; c++) {
                            let emoji = boardState.grid[r][c];
                            if (boardState.active && r > 0 && c > 0 && !boardState.revealed[r][c]) {
                                emoji = '⬛';
                            }
                            txt += emoji;
                        }
                        txt += "\n";
                    }
                    txt += "\n";

                    const rows = containerJogadoresBatalha.querySelectorAll('.batalha-jogador-row');
                    let count = 1;
                    rows.forEach(row => {
                        let nome = row.querySelector('.batalha-jogador-nome').value.trim();
                        if (nome) {
                            let coords = row.querySelector('.batalha-jogador-emojis').value.trim();
                            let emjs = resolveCoords(coords);
                            txt += `${count}. ${nome}: ${emjs}\n`;
                            count++;
                        }
                    });

                    window.copiarTextoUniversal(txt.trim()).then(() => {
                        let orig = btnCopiarResultadoAtual.textContent;
                        btnCopiarResultadoAtual.textContent = "✅ Copiado!";
                        btnCopiarResultadoAtual.style.background = "#4caf50";
                        btnCopiarResultadoAtual.dataset.copying = "true";
                        setTimeout(() => {
                            btnCopiarResultadoAtual.textContent = orig;
                            btnCopiarResultadoAtual.style.background = "#9C27B0";
                            delete btnCopiarResultadoAtual.dataset.copying;
                        }, 1500);
                    });
                });
            }

            boardEl.addEventListener('click', (e) => {
                if (!boardState.active) return;
                const cell = e.target.closest('.batalha-celula');
                if (!cell) return;
                
                const r = parseInt(cell.dataset.r);
                const c = parseInt(cell.dataset.c);
                if (r === 0 || c === 0 || boardState.revealed[r][c]) return;

                const rows = Array.from(document.querySelectorAll('.batalha-jogador-row'));
                const jogadores = rows.map((row, i) => ({
                    idx: i,
                    nome: row.querySelector('.batalha-jogador-nome').value.trim(),
                    input: row.querySelector('.batalha-jogador-emojis')
                })).filter(j => j.nome !== "");

                const coordName = animais[r-1] + emojisColunas[c-1];

                const modalHtml = `
                <div id="batalha-modal-jogadores" class="sx69">
                    <div class="sx70">
                        <h3 class="sx71">Para quem vai a coordenada ${coordName}?</h3>
                        <div class="sx72">
                            ${jogadores.length > 0 ? jogadores.map(j => `<button class="btn-selecionar-jog sx73" data-idx="${j.idx}">${j.nome}</button>`).join('') : '<p class="sx74">Nenhum jogador na lista.</p>'}
                        </div>
                        <div class="sx75">
                            <input type="text" id="novo-jogador-nome-modal" placeholder="Ou digite o nome..." class="sx76">
                            <button id="btn-add-jog-modal" class="btn-admin sx77">➕ Dar</button>
                        </div>
                        <button id="btn-cancelar-modal-jog" class="btn-clear-admin sx78">Cancelar</button>
                    </div>
                </div>`;

                document.body.insertAdjacentHTML('beforeend', modalHtml);

                document.querySelectorAll('.btn-selecionar-jog').forEach(btn => {
                    btn.addEventListener('click', function() {
                        const idx = parseInt(this.dataset.idx);
                        const targetInput = rows[idx].querySelector('.batalha-jogador-emojis');
                        
                        let currentVal = targetInput.value.trim();
                        if (currentVal && !currentVal.endsWith(';')) currentVal += '; ';
                        targetInput.value = currentVal + coordName;

                        boardState.revealed[r][c] = true;
                        boardState.started = true;
                        syncBoardFromInputs();
                        renderBoard();

                        document.getElementById('batalha-modal-jogadores').remove();
                    });
                });

                document.getElementById('btn-add-jog-modal').addEventListener('click', () => {
                    const novoNome = document.getElementById('novo-jogador-nome-modal').value.trim();
                    if (!novoNome) return;

                    const containerJogadoresBatalha = document.getElementById('container-batalha-jogadores');
                    const newRow = document.createElement('div');
                    newRow.className = 'batalha-jogador-row';
                    newRow.classList.add('sx58');
                    newRow.innerHTML = `
                        <button class="btn-mover-cima-jogador btn-admin sx79" title="Mover para cima">⬆️</button>
                        <button class="btn-mover-baixo-jogador btn-admin sx79" title="Mover para baixo">⬇️</button>
                        <input type="text" class="batalha-jogador-nome sx80" placeholder="Nome do Jogador">
                        <input type="text" class="batalha-jogador-emojis sx81" placeholder="Emojis (Exemplo: 🪙🆒🆕🆓💸)" value="${coordName}">
                        <button class="btn-roubar-jogador btn-admin sx82" title="Usar Roubar">♻️</button>
                        <button class="btn-remover-jogador-batalha btn-clear-admin sx83">❌</button>
                    `;
                    newRow.querySelector('.batalha-jogador-nome').value = novoNome;
                    containerJogadoresBatalha.appendChild(newRow);

                    boardState.revealed[r][c] = true;
                    boardState.started = true;
                    syncBoardFromInputs();
                    renderBoard();

                    document.getElementById('batalha-modal-jogadores').remove();
                });

                document.getElementById('btn-cancelar-modal-jog').addEventListener('click', () => {
                    document.getElementById('batalha-modal-jogadores').remove();
                });
            });

            gerarGrid();
            renderBoard();

            const containerJogadoresBatalha = document.getElementById('container-batalha-jogadores');
            const btnAddJogadorBatalha = document.getElementById('btn-add-jogador-batalha');
            const btnCopiarResultadosJogadores = document.getElementById('btn-copiar-resultados-jogadores');

            if (btnAddJogadorBatalha && containerJogadoresBatalha) {
                btnAddJogadorBatalha.addEventListener('click', () => {
                    const row = document.createElement('div');
                    row.className = 'batalha-jogador-row';
                    row.classList.add('sx58');
                    row.innerHTML = `
                        <button class="btn-mover-cima-jogador btn-admin sx79" title="Mover para cima">⬆️</button>
                        <button class="btn-mover-baixo-jogador btn-admin sx79" title="Mover para baixo">⬇️</button>
                        <input type="text" class="batalha-jogador-nome sx80" placeholder="Nome do Jogador">
                        <input type="text" class="batalha-jogador-emojis sx81" placeholder="Emojis (Exemplo: 🪙🆒🆕🆓💸)">
                        <button class="btn-roubar-jogador btn-admin sx82" title="Usar Roubar">♻️</button>
                        <button class="btn-remover-jogador-batalha btn-clear-admin sx83">❌</button>
                    `;
                    containerJogadoresBatalha.appendChild(row);
                });
            }

            if (containerJogadoresBatalha) {
                containerJogadoresBatalha.addEventListener('click', (e) => {
                    const row = e.target.closest('.batalha-jogador-row');
                    if (!row) return;

                    if (e.target.closest('.btn-remover-jogador-batalha')) {
                        row.remove();
                        if (typeof syncBoardFromInputs === 'function') syncBoardFromInputs();
                    } else if (e.target.closest('.btn-mover-cima-jogador')) {
                        const prev = row.previousElementSibling;
                        if (prev && prev.classList.contains('batalha-jogador-row')) {
                            row.parentNode.insertBefore(row, prev);
                        }
                    } else if (e.target.closest('.btn-mover-baixo-jogador')) {
                        const next = row.nextElementSibling;
                        if (next && next.classList.contains('batalha-jogador-row')) {
                            row.parentNode.insertBefore(next, row);
                        }
                    } else if (e.target.closest('.btn-roubar-jogador')) {
                        const isActive = boardState.active;
                        
                        function parseTokens(str) {
                            if (isActive) {
                                return str.split(';').map(s => s.trim()).filter(s => s);
                            } else {
                                let val = str;
                                let validos = ['⚜️','🧑‍🧑‍🧒‍🧒','🧑‍🧑‍🧒','🚹','🪙','💸','💰','🆓','🆕','🆒','🆙','❌','♻️','🚤','🛥️','🛳️','🔪','🍆','🍑'];
                                let tokens = [];
                                while (val.length > 0) {
                                    let achou = false;
                                    for (let v of validos) {
                                        if (val.startsWith(v)) {
                                            tokens.push(v);
                                            val = val.slice(v.length);
                                            achou = true;
                                            break;
                                        }
                                    }
                                    if (!achou) {
                                        let charLen = val.codePointAt(0) > 0xFFFF ? 2 : 1;
                                        tokens.push(val.slice(0, charLen));
                                        val = val.slice(charLen);
                                    }
                                }
                                return tokens;
                            }
                        }

                        function resolveSingle(pt) {
                            if (!isActive) return pt;
                            let r = -1, c = -1;
                            for (let i = 0; i < animais.length; i++) {
                                if (pt.includes(animais[i])) r = i + 1;
                            }
                            for (let i = 0; i < emojisColunas.length; i++) {
                                if (pt.includes(emojisColunas[i])) c = i + 1;
                            }
                            if (r !== -1 && c !== -1 && boardState.grid[r] && boardState.grid[r][c]) {
                                return boardState.grid[r][c];
                            }
                            return pt;
                        }

                        function getInv(tokens) {
                            let inv = [];
                            for (let i = 0; i < tokens.length; i++) {
                                let res = resolveSingle(tokens[i]);
                                if (res === '❌') {
                                    inv = [];
                                } else if (res !== '⭕' && res !== '') {
                                    inv.push({ token: tokens[i], resolved: res, index: i });
                                }
                            }
                            return inv;
                        }

                        let thiefInput = row.querySelector('.batalha-jogador-emojis');
                        let thiefTokens = parseTokens(thiefInput.value);
                        let thiefInv = getInv(thiefTokens);

                        let thiefItem = thiefInv.find(i => i.resolved === '♻️');
                        if (!thiefItem) {
                            alert('Você não tem nenhum ♻️ válido neste momento.');
                            return;
                        }

                        const allRows = Array.from(document.querySelectorAll('.batalha-jogador-row'));
                        let targets = [];
                        allRows.forEach(r => {
                            if (r === row) return;
                            let nome = r.querySelector('.batalha-jogador-nome').value.trim() || 'Desconhecido';
                            let inp = r.querySelector('.batalha-jogador-emojis');
                            let tks = parseTokens(inp.value);
                            let inv = getInv(tks);
                            
                            let stealableInv = inv.filter(item => item.resolved !== '♻️');

                            if (stealableInv.length > 0) {
                                targets.push({ row: r, nome: nome, input: inp, tokens: tks, inv: stealableInv });
                            }
                        });

                        if (targets.length === 0) {
                            alert('Nenhum outro jogador possui itens válidos para serem roubados neste momento.');
                            return;
                        }

                        const mapNomes = {
                            '⚜️': 'Rei', '🧑‍🧑‍🧒‍🧒': '100 NPCs', '🧑‍🧑‍🧒': '50 NPCs', '🚹': 'NPC Especial', '🪙': '25M', '💸': '75M', '💰': '150M',
                            '🆓': 'Treino', '🆕': 'Redistribuição', '🆒': 'Navegação', '🆙': 'Linhagem', '♻️': 'Roubar', '🚤': 'Escuna', '🛥️': 'Brigue', '🛳️': 'Caravela', '🔪': 'Meitō', '🍆': 'Zoan', '🍑': 'Paramecia'
                        };

                        const modal1 = document.createElement('div');
                        modal1.classList.add('sx69');
                        modal1.innerHTML = `
                            <div class="sx70">
                                <h3 class="sx71">De quem você quer roubar?</h3>
                                <div class="sx84">
                                    ${targets.map((t, i) => `<button class="btn-escolher-alvo sx73" data-idx="${i}">${t.nome} (${t.inv.length} ${t.inv.length === 1 ? 'item' : 'itens'})</button>`).join('')}
                                </div>
                                <button id="btn-cancelar-roubo" class="btn-clear-admin sx78">Cancelar</button>
                            </div>
                        `;
                        document.body.appendChild(modal1);

                        document.getElementById('btn-cancelar-roubo').addEventListener('click', () => modal1.remove());

                        modal1.querySelectorAll('.btn-escolher-alvo').forEach(btn => {
                            btn.addEventListener('click', function() {
                                modal1.remove();
                                let target = targets[parseInt(this.dataset.idx)];
                                
                                const modal2 = document.createElement('div');
                                modal2.classList.add('sx69');
                                modal2.innerHTML = `
                                    <div class="sx70">
                                        <h3 class="sx71">O que deseja roubar de ${target.nome}?</h3>
                                        <div class="sx84">
                                            ${target.inv.map((item, i) => {
                                                let nomeDoItem = mapNomes[item.resolved] || item.resolved;
                                                let displayStr = isActive ? `${item.token} (${nomeDoItem})` : nomeDoItem;
                                                return `<button class="btn-escolher-item sx73" data-idx="${i}">${item.resolved} ${displayStr}</button>`;
                                            }).join('')}
                                        </div>
                                        <button id="btn-cancelar-item" class="btn-clear-admin sx78">Cancelar</button>
                                    </div>
                                `;
                                document.body.appendChild(modal2);

                                document.getElementById('btn-cancelar-item').addEventListener('click', () => modal2.remove());

                                modal2.querySelectorAll('.btn-escolher-item').forEach(btnItem => {
                                    btnItem.addEventListener('click', function() {
                                        let selectedInvItem = target.inv[parseInt(this.dataset.idx)];
                                        
                                        target.tokens.splice(selectedInvItem.index, 1);
                                        target.input.value = isActive ? target.tokens.join('; ') : target.tokens.join('');
                                        
                                        let oldThiefToken = thiefTokens[thiefItem.index];
                                        thiefTokens[thiefItem.index] = selectedInvItem.token;
                                        thiefInput.value = isActive ? thiefTokens.join('; ') : thiefTokens.join('');
                                        
                                        let allRows = Array.from(document.querySelectorAll('.batalha-jogador-row'));
                                        let namelessRow = allRows.find(r => r.querySelector('.batalha-jogador-nome').value.trim() === "");
                                        
                                        if (!namelessRow) {
                                            const containerJogadoresBatalha = document.getElementById('container-batalha-jogadores');
                                            namelessRow = document.createElement('div');
                                            namelessRow.className = 'batalha-jogador-row';
                                            namelessRow.classList.add('sx58');
                                            namelessRow.innerHTML = `
                                                <button class="btn-mover-cima-jogador btn-admin sx79" title="Mover para cima">⬆️</button>
                                                <button class="btn-mover-baixo-jogador btn-admin sx79" title="Mover para baixo">⬇️</button>
                                                <input type="text" class="batalha-jogador-nome sx80" placeholder="Nome do Jogador" value="">
                                                <input type="text" class="batalha-jogador-emojis sx81" placeholder="Emojis (Exemplo: 🪙🆒🆕🆓💸)" value="">
                                                <button class="btn-roubar-jogador btn-admin sx82" title="Usar Roubar">♻️</button>
                                                <button class="btn-remover-jogador-batalha btn-clear-admin sx83">❌</button>
                                            `;
                                            containerJogadoresBatalha.appendChild(namelessRow);
                                        }

                                        let namelessInput = namelessRow.querySelector('.batalha-jogador-emojis');
                                        let currentNamelessVal = namelessInput.value.trim();
                                        if (isActive) {
                                            if (currentNamelessVal && !currentNamelessVal.endsWith(';')) currentNamelessVal += '; ';
                                            namelessInput.value = currentNamelessVal + oldThiefToken;
                                        } else {
                                            namelessInput.value = currentNamelessVal + oldThiefToken;
                                        }
                                        
                                        modal2.remove();
                                        if (isActive && typeof syncBoardFromInputs === 'function') {
                                            syncBoardFromInputs();
                                        }
                                    });
                                });
                            });
                        });
                    }
                });

                containerJogadoresBatalha.addEventListener('input', (e) => {
                    if (e.target.classList.contains('batalha-jogador-emojis')) {
                        if (boardState.active) {
                            let val = e.target.value;
                            val = val.replace(/[, \.\-]+/g, '; ');
                            val = val.replace(/;+/g, ';');
                            val = val.replace(/; ;/g, '; ');
                            e.target.value = val;
                            syncBoardFromInputs();
                        } else {
                            let val = e.target.value.replace(/👑/g, '⚜️');
                            let validos = ['⚜️','🧑‍🧑‍🧒‍🧒','🧑‍🧑‍🧒','🚹','🪙','💸','💰','🆓','🆕','🆒','🆙','❌','♻️','🚤','🛥️','🛳️','🔪','🍆','🍑'];
                            let resultado = '';
                            while (val.length > 0) {
                                let achou = false;
                                for (let v of validos) {
                                    if (val.startsWith(v)) {
                                        resultado += v;
                                        val = val.slice(v.length);
                                        achou = true;
                                        break;
                                    }
                                }
                                if (!achou) {
                                    let charLen = val.codePointAt(0) > 0xFFFF ? 2 : 1;
                                    val = val.slice(charLen);
                                }
                            }
                            e.target.value = resultado;
                        }
                    }
                });
            }

            if (btnCopiarResultadosJogadores) {
                btnCopiarResultadosJogadores.addEventListener('click', () => {
                    if (btnCopiarResultadosJogadores.dataset.copying) return;
                    
                    const rows = containerJogadoresBatalha.querySelectorAll('.batalha-jogador-row');
                    let resultados = [];
                    
                    const mapRecompensas = [
                        { e: '⚜️', m: 150000000, p: 250 },
                        { e: '🧑‍🧑‍🧒‍🧒', n: 100 },
                        { e: '🧑‍🧑‍🧒', n: 50 },
                        { e: '🚹', id: 'especial', s: 'NPC Especial', pl: 'NPCs Especiais' },
                        { e: '🪙', m: 25000000 },
                        { e: '💸', m: 75000000 },
                        { e: '💰', m: 150000000 },
                        { e: '🆓', id: 'treino', s: 'Vale Treino', pl: 'Vales Treino' },
                        { e: '🆕', id: 'redis', s: 'Vale Redistribuição', pl: 'Vales Redistribuição' },
                        { e: '🆒', id: 'nav', s: 'Vale Navegação', pl: 'Vales Navegação' },
                        { e: '🆙', id: 'linhagem', s: 'Vale Linhagem', pl: 'Vales Linhagem' },
                        { e: '❌', reset: true },
                        { e: '♻️', id: 'roubar', s: 'Roubar', pl: 'Roubar' },
                        { e: '🚤', id: 'escuna', s: 'Escuna', pl: 'Escunas' },
                        { e: '🛥️', id: 'brigue', s: 'Brigue', pl: 'Brigues' },
                        { e: '🛳️', id: 'caravela', s: 'Caravela', pl: 'Caravelas' },
                        { e: '🔪', id: 'meito', s: 'Meitō', pl: 'Meitōs' },
                        { e: '🍆', id: 'zoan', s: 'Zoan', pl: 'Zoans' },
                        { e: '🍑', id: 'para', s: 'Paramecia', pl: 'Paramecias' }
                    ];

                    rows.forEach(row => {
                        let nome = row.querySelector('.batalha-jogador-nome').value.trim();
                        let emojisStr = row.querySelector('.batalha-jogador-emojis').value.trim();
                        if (!nome) return;
                        
                        if (typeof boardState !== 'undefined' && boardState.active) {
                            emojisStr = resolveCoords(emojisStr);
                        } else {
                            emojisStr = emojisStr.replace(/⭕/g, ''); 
                        }

                        let money = 0;
                        let points = 0;
                        let npcs = 0;
                        let counts = {};

                        let i = 0;
                        while (i < emojisStr.length) {
                            let found = false;
                            for (let m of mapRecompensas) {
                                if (emojisStr.startsWith(m.e, i)) {
                                    found = true;
                                    if (m.reset) {
                                        money = 0;
                                        points = 0;
                                        npcs = 0;
                                        counts = {};
                                    } else {
                                        if (m.m) money += m.m;
                                        if (m.p) points += m.p;
                                        if (m.n) npcs += m.n;
                                        if (m.id) counts[m.id] = (counts[m.id] || 0) + 1;
                                    }
                                    i += m.e.length;
                                    break;
                                }
                            }
                            if (!found) {
                                let charLen = emojisStr.codePointAt(i) > 0xFFFF ? 2 : 1;
                                i += charLen;
                            }
                        }
                        
                        let items = [];
                        if (npcs > 0) items.push(`${npcs.toLocaleString('pt-BR')} ${npcs === 1 ? 'NPC Comum' : 'NPCs Comuns'}`);
                        if (points > 0) items.push(`${points.toLocaleString('pt-BR')} ${points === 1 ? 'ponto' : 'pontos'}`);
                        
                        for (let m of mapRecompensas) {
                            if (m.id && counts[m.id] > 0) {
                                let qtd = counts[m.id];
                                if (qtd === 1) {
                                    if (m.id === 'roubar') items.push(`1x Roubar`);
                                    else items.push(m.s);
                                } else {
                                    if (m.id === 'roubar') items.push(`${qtd}x Roubar`);
                                    else items.push(`${qtd} ${m.pl}`);
                                }
                            }
                        }
                        
                        items.sort((a, b) => a.localeCompare(b, 'pt-BR'));
                        
                        let partes = [];
                        if (money > 0) {
                            partes.push(money.toLocaleString('pt-BR'));
                        }
                        partes = partes.concat(items);
                        
                        let strRecompensas = partes.length > 0 ? `[${partes.join(' | ')}]` : "[Nenhuma Recompensa]";
                        
                        resultados.push({
                            nome: nome,
                            texto: `- *${nome}:* ${strRecompensas}`
                        });
                    });

                    if (resultados.length === 0) return;

                    resultados.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
                    
                    const textoCopiar = ('*RECOMPENSAS DA BATALHA NAVAL:*\n' + resultados.map(r => r.texto).join('\n'))
                        .replace(/฿?(\d{1,3}(?:\.\d{3}){2,})/g, '฿$1');

                    window.copiarTextoUniversal(textoCopiar).then(() => {
                        let orig = btnCopiarResultadosJogadores.textContent;
                        btnCopiarResultadosJogadores.textContent = "✅ Copiado!";
                        btnCopiarResultadosJogadores.style.background = "#4caf50";
                        btnCopiarResultadosJogadores.style.color = "#fff";
                        btnCopiarResultadosJogadores.dataset.copying = "true";
                        setTimeout(() => {
                            btnCopiarResultadosJogadores.textContent = orig;
                            btnCopiarResultadosJogadores.style.background = "";
                            btnCopiarResultadosJogadores.style.color = "";
                            delete btnCopiarResultadosJogadores.dataset.copying;
                        }, 1500);
                    });
                });
            }
        }
    }
});

function corrigirCaracterCaron(raiz) {
    const IGNORAR = /^(SCRIPT|STYLE|OPTION|TEXTAREA|TITLE)$/;
    const walker = document.createTreeWalker(raiz || document.body, NodeFilter.SHOW_TEXT, null, false);
    const nos = [];
    let no;
    while ((no = walker.nextNode())) {
        const pai = no.parentNode;
        if (!pai || IGNORAR.test(pai.nodeName)) continue;
        if (pai.classList && pai.classList.contains('caron-fix')) continue;
        if (/[\u01CE\u030C\u02C7]/.test(no.nodeValue)) nos.push(no);
    }
    nos.forEach((textNode) => {
        const frag = document.createDocumentFragment();
        const partes = textNode.nodeValue.split(/(a?[\u030C\u02C7]|\u01CE)/);
        partes.forEach((parte, idx) => {
            if (idx % 2 === 1) {
                const span = document.createElement('span');
                span.className = 'caron-fix';
                span.classList.add('sx90');
                span.textContent = '\u01CE';
                frag.appendChild(span);
            } else if (parte) {
                frag.appendChild(document.createTextNode(parte));
            }
        });
        textNode.parentNode.replaceChild(frag, textNode);
    });
}
document.addEventListener("DOMContentLoaded", () => corrigirCaracterCaron());

document.addEventListener('DOMContentLoaded', () => {
    const box = document.getElementById('admin-generator-missao-narrada');
    if (!box) return;

    const fmt = (n) => n.toLocaleString('pt-BR');

    const RANKS = {
        E:   { pts: 500,  merito: 1, ber: 100000000, an: { pts: 300, merito: 1, ber: 50000000,  ego: ['ZAYIN'] } },
        D:   { pts: 1000, merito: 1, ber: 150000000, an: { pts: 250, merito: 1, ber: 50000000,  ego: ['ZAYIN', 'TETH'] } },
        C:   { pts: 1500, merito: 2, ber: 200000000, an: { pts: 500, merito: 1, ber: 50000000,  ego: ['TETH'] } },
        B:   { pts: 2000, merito: 2, ber: 250000000, an: { pts: 500, merito: 2, ber: 100000000, ego: ['TETH', 'WAW'] } },
        A:   { pts: 2500, merito: 3, ber: 300000000, an: { pts: 500, merito: 2, ber: 100000000, ego: ['WAW'] } },
        S:   { pts: 3000, merito: 3, ber: 300000000, an: { pts: 250, merito: 2, ber: 50000000,  ego: ['WAW'] } },
        SS:  { pts: 4000, merito: 3, ber: 300000000, an: { pts: 250, merito: 2, ber: 50000000,  ego: ['WAW'] } },
        SSS: { pts: 4500, merito: 3, ber: 300000000, an: { pts: 250, merito: 2, ber: 50000000,  ego: ['WAW', 'ALEPH'] } },
        L:   { pts: 5000, merito: 5, ber: 350000000, an: { pts: 0,   merito: 0, ber: 0,            ego: ['WAW', 'ALEPH'] },
               permissao: 'Permissão para interagir com todos os equipamentos E.G.O. ALEPH ou menor.' }
    };

    const ORGS = {
        governo: {
            nome: 'Governo Mundial', rotulo: 'AIGIS',
            niveis: ['AIGIS 1 ou 2', 'AIGIS 3, 4 ou 5', 'AIGIS 6', 'AIGIS 7', 'AIGIS 8 (menor)', 'AIGIS 8 (maior)', 'AIGIS 9 (menor)', 'AIGIS 9 (maior)', 'AIGIS 0']
        },
        marinha: {
            nome: 'Marinha', rotulo: 'Classe',
            niveis: ['3ª Classe (menor)', '3ª Classe (maior)', '2ª Classe (menor)', '2ª Classe (maior)', '1ª Classe (menor)', '1ª Classe (maior)', 'Classe Especial (menor)', 'Classe Especial (maior)', 'Confidencial']
        },
        vpr: {
            nome: 'VPR', rotulo: 'Rank',
            niveis: ['RANK E', 'RANK D', 'RANK C', 'RANK B', 'RANK A', 'RANK S', 'RANK SS', 'RANK SSS', 'RANK L']
        }
    };
    const ORDEM = ['E', 'D', 'C', 'B', 'A', 'S', 'SS', 'SSS', 'L'];

    const selOrg = document.getElementById('mn-org');
    const selNivel = document.getElementById('mn-nivel');
    const lblNivel = document.getElementById('mn-nivel-label');
    const chkAnom = document.getElementById('mn-anormalidade');
    const egoBox = document.getElementById('mn-ego-box');
    const selEgo = document.getElementById('mn-ego');
    const contJog = document.getElementById('mn-jogadores');
    const btnAdd = document.getElementById('mn-btn-add-jogador');
    const btnRem = document.getElementById('mn-btn-rem-jogador');
    const inpNarr = document.getElementById('mn-num-narradores');
    const contNarr = document.getElementById('mn-nomes-narradores');
    const pre = document.getElementById('mn-resultado');
    const btnCopiar = document.getElementById('mn-copiar');

    function montarNiveis() {
        const org = ORGS[selOrg.value];
        const idx = selNivel.selectedIndex >= 0 ? selNivel.selectedIndex : 0;
        selNivel.innerHTML = '';
        ORDEM.forEach((rk, i) => {
            const o = document.createElement('option');
            o.value = rk;
            o.textContent = org.niveis[i];
            selNivel.appendChild(o);
        });
        selNivel.selectedIndex = idx;
        lblNivel.textContent = org.rotulo === 'Rank' ? 'Rank da Missão' : (org.rotulo === 'AIGIS' ? 'AIGIS da Missão' : 'Classe da Missão');
    }

    function ajustarAnormalidade() {
        const ehVpr = selOrg.value === 'vpr';
        chkAnom.closest('.admin-checkbox-group').style.display = ehVpr ? '' : 'none';
        if (!ehVpr) chkAnom.checked = false;
    }

    function montarEgo() {
        const rank = RANKS[selNivel.value];
        const anterior = selEgo.value;
        if (!chkAnom.checked) { egoBox.style.display = 'none'; return; }
        egoBox.style.display = 'block';
        selEgo.innerHTML = '';
        rank.an.ego.forEach((n) => {
            const o = document.createElement('option');
            o.value = n; o.textContent = n;
            selEgo.appendChild(o);
        });
        if (rank.an.ego.includes(anterior)) selEgo.value = anterior;
    }

    function montarNarradores() {
        let qtd = parseInt(inpNarr.value, 10);
        if (isNaN(qtd) || qtd < 1) qtd = 1;
        const estilo = "width: 100%; padding: 12px; border: 1px solid var(--sidebar-border); border-radius: var(--border-radius); background-color: var(--sidebar-bg); color: var(--text-color); font-family: 'Comfortaa', sans-serif;";
        if (qtd === 1) {
            contNarr.innerHTML = '<div class="input-group"><label for="mn-nome-narrador-1">Nome do Narrador</label><input type="text" id="mn-nome-narrador-1" class="mn-nome-narrador" placeholder="Nome do Narrador"></div>';
        } else {
            let h = '';
            for (let i = 1; i <= qtd; i++) {
                h += '<div class="sx33">' +
                    '<div class="input-group sx34"><label for="mn-nome-narrador-' + i + '">Nome do Narrador ' + i + '</label><input type="text" id="mn-nome-narrador-' + i + '" class="mn-nome-narrador" placeholder="Nome do Narrador"></div>' +
                    '<div class="input-group sx35"><label for="mn-qtd-narracoes-' + i + '">Narrações Feitas</label><input type="number" id="mn-qtd-narracoes-' + i + '" class="mn-qtd-narracoes sx85" value="1" min="1"></div>' +
                    '</div>';
            }
            contNarr.innerHTML = h;
        }
        contNarr.querySelectorAll('input').forEach((el) => el.addEventListener('input', gerar));
        gerar();
    }

    function ligarJogador(row) {
        row.querySelectorAll('input').forEach((el) => {
            el.addEventListener('input', gerar);
            el.addEventListener('change', gerar);
        });
    }

    function gerar() {
        const orgKey = selOrg.value;
        const org = ORGS[orgKey];
        const rank = RANKS[selNivel.value];
        const anom = chkAnom.checked;

        const pts = rank.pts + (anom ? rank.an.pts : 0);
        const merito = rank.merito + (anom ? rank.an.merito : 0);
        const ber = rank.ber + (anom ? rank.an.ber : 0);

        const jogadores = [];
        contJog.querySelectorAll('.mn-jogador-row').forEach((row) => {
            let nome = row.querySelector('.mn-nome-jogador').value.trim();
            if (nome === '') nome = 'Nome do Personagem';
            jogadores.push({
                nome,
                haki: row.querySelector('.mn-haki').checked,
                akuma: row.querySelector('.mn-akuma').checked,
                is40k: row.querySelector('.mn-40k').checked
            });
        });
        if (jogadores.length === 0) jogadores.push({ nome: 'Nome do Personagem', haki: false, akuma: false, is40k: false });

        const extra = Math.floor(pts / 2);
        let maiorPts = 0;
        let texto = '```Recompensas pela Missão [' + org.nome + ']:\n';
        const blocos = [];

        const contato = ' Fale com O Eixo para mais informações.';

        jogadores.forEach((j) => {
            let total = pts;
            if (j.haki) total += extra;
            if (j.akuma) total += extra;
            if (total > maiorPts) maiorPts = total;

            let b = 'Recompensas do Jogador (' + j.nome + '):\n';
            if (j.is40k) {
                b += 'Pontos Livres: ' + fmt(total) + '\n';
            } else {
                b += 'Pontos de Atributo: ' + fmt(pts) + '\n';
                if (j.haki) b += 'Pontos de Haki: ' + fmt(extra) + '\n';
                if (j.akuma) b += 'Pontos de Akuma no Mi: ' + fmt(extra) + '\n';
            }
            b += 'Berries: ฿' + fmt(ber) + '\n';
            b += 'Méritos: ' + merito;
            if (org === ORGS.vpr && rank.permissao) b += '\n' + rank.permissao + contato;
            if (anom) b += '\nNovos Equipamentos E.G.O. ' + (selEgo.value || rank.an.ego[0]) + ' desbloqueados.' + contato;
            blocos.push(b);
        });
        texto += blocos.join('\n\n');

        let qtd = parseInt(inpNarr.value, 10);
        if (isNaN(qtd) || qtd < 1) qtd = 1;
        const narradores = [];
        let totalNarr = 0;
        for (let i = 1; i <= qtd; i++) {
            const elNome = document.getElementById('mn-nome-narrador-' + i);
            let nome = elNome ? elNome.value.trim() : '';
            if (nome === '') nome = qtd === 1 ? 'Narrador' : 'Narrador ' + i;
            const elQtd = document.getElementById('mn-qtd-narracoes-' + i);
            let n = elQtd ? parseInt(elQtd.value, 10) : 1;
            if (isNaN(n) || n < 1) n = 1;
            totalNarr += n;
            narradores.push({ nome, n });
        }

        narradores.forEach((nr) => {
            const pc = nr.n / totalNarr;
            const p1 = Math.floor((maiorPts / 2) * pc);
            const b1 = Math.floor((ber / 2) * pc);
            const p2 = Math.floor(maiorPts * pc);
            const b3 = Math.floor(ber * pc);
            texto += '\n\nRecompensas da Narração (' + nr.nome + '):\nPode escolher entre\n';
            texto += '- ' + fmt(p1) + (p1 === 1 ? ' ponto livre' : ' pontos livres') + ' e ฿' + fmt(b1) + '\n';
            texto += '- ' + fmt(p2) + (p2 === 1 ? ' ponto livre' : ' pontos livres') + '\n';
            texto += '- ฿' + fmt(b3);
        });

        texto += '```';
        pre.textContent = texto;
    }

    selOrg.addEventListener('change', () => { montarNiveis(); ajustarAnormalidade(); montarEgo(); gerar(); });
    selNivel.addEventListener('change', () => { montarEgo(); gerar(); });
    chkAnom.addEventListener('change', () => { montarEgo(); gerar(); });
    selEgo.addEventListener('change', gerar);
    inpNarr.addEventListener('input', montarNarradores);

    const primeira = contJog.querySelector('.mn-jogador-row');
    const modelo = primeira.cloneNode(true);
    ligarJogador(primeira);
    btnAdd.addEventListener('click', () => {
        const nova = modelo.cloneNode(true);
        nova.querySelector('.mn-nome-jogador').value = '';
        nova.querySelectorAll('input[type="checkbox"]').forEach((c) => c.checked = false);
        contJog.appendChild(nova);
        ligarJogador(nova);
        gerar();
    });
    btnRem.addEventListener('click', () => {
        const linhas = contJog.querySelectorAll('.mn-jogador-row');
        if (linhas.length > 1) { linhas[linhas.length - 1].remove(); gerar(); }
    });

    btnCopiar.addEventListener('click', () => {
        if (!pre.textContent || btnCopiar.dataset.copying) return;
        btnCopiar.dataset.copying = 'true';
        window.copiarTextoUniversal(pre.textContent).then(() => {
            const t = btnCopiar.textContent, bg = btnCopiar.style.backgroundColor, cor = btnCopiar.style.color;
            btnCopiar.textContent = 'Texto Copiado!';
            btnCopiar.style.backgroundColor = '#4caf50';
            btnCopiar.style.color = '#fff';
            setTimeout(() => {
                btnCopiar.textContent = t;
                btnCopiar.style.backgroundColor = bg;
                btnCopiar.style.color = cor;
                delete btnCopiar.dataset.copying;
            }, 1000);
        });
    });

    montarNiveis();
    ajustarAnormalidade();
    montarEgo();
    montarNarradores();
});

document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('bingo-grid');
    if (!grid) return;

    const pre = document.getElementById('bingo-cartela-texto');
    const aviso = document.getElementById('bingo-aviso-repetidos');
    const btnRand = document.getElementById('bingo-btn-randomizar');
    const btnLimpar = document.getElementById('bingo-btn-limpar');
    const btnCopiar = document.getElementById('bingo-btn-copiar');

    const estiloCelula = "width: 100%; padding: 10px 0; text-align: center; font-family: 'Quantico', monospace; font-size: 18px; border: 1px solid var(--sidebar-border); border-radius: var(--border-radius); background-color: var(--sidebar-bg); color: var(--text-color); box-sizing: border-box;";
    const celulas = [];
    for (let i = 0; i < 25; i++) {
        const el = document.createElement('input');
        el.type = 'text';
        el.inputMode = 'numeric';
        el.maxLength = 2;
        el.placeholder = 'x';
        el.setAttribute('style', estiloCelula);
        el.addEventListener('input', () => {
            el.value = el.value.replace(/\D/g, '').slice(0, 2);
            atualizarCartela();
        });
        el.addEventListener('blur', () => {
            if (el.value.length === 1) el.value = '0' + el.value;
            atualizarCartela();
        });
        grid.appendChild(el);
        celulas.push(el);
    }

    const valor = (el) => el.value === '' ? '' : el.value.padStart(2, '0');

    function atualizarCartela() {
        const vals = celulas.map(valor);
        const cont = {};
        vals.forEach(v => { if (v) cont[v] = (cont[v] || 0) + 1; });
        let repetido = false;
        celulas.forEach((el, i) => {
            const rep = vals[i] && cont[vals[i]] > 1;
            if (rep) repetido = true;
            el.style.borderColor = rep ? '#f44336' : '';
        });
        aviso.style.display = repetido ? 'block' : 'none';

        const linhas = [];
        for (let r = 0; r < 5; r++) {
            const linha = vals.slice(r * 5, r * 5 + 5).map(v => v || 'x');
            linhas.push('║ ' + linha.join(' ║ ') + ' ║');
        }
        pre.textContent = '```╔════╦════╦════╦════╦════╗\n' + linhas.join('\n') + '\n╚════╩════╩════╩════╩════╝```';
    }

    btnRand.addEventListener('click', () => {
        const todos = Array.from({ length: 100 }, (_, i) => i);
        for (let i = todos.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [todos[i], todos[j]] = [todos[j], todos[i]];
        }
        const escolhidos = todos.slice(0, 25);
        celulas.forEach((el, i) => { el.value = String(escolhidos[i]).padStart(2, '0'); });
        atualizarCartela();
    });

    btnLimpar.addEventListener('click', () => {
        celulas.forEach(el => { el.value = ''; });
        atualizarCartela();
    });

    btnCopiar.addEventListener('click', () => {
        if (btnCopiar.dataset.copying) return;
        btnCopiar.dataset.copying = 'true';
        window.copiarTextoUniversal(pre.textContent).then(() => {
            const t = btnCopiar.textContent, bg = btnCopiar.style.backgroundColor, cor = btnCopiar.style.color;
            btnCopiar.textContent = 'Texto Copiado!';
            btnCopiar.style.backgroundColor = '#4caf50';
            btnCopiar.style.color = '#fff';
            setTimeout(() => {
                btnCopiar.textContent = t;
                btnCopiar.style.backgroundColor = bg;
                btnCopiar.style.color = cor;
                delete btnCopiar.dataset.copying;
            }, 1000);
        });
    });

    atualizarCartela();

    const btnUm = document.getElementById('bingo-btn-sortear-um');
    const btnTodos = document.getElementById('bingo-btn-sortear-todos');
    const btnReiniciar = document.getElementById('bingo-btn-reiniciar');
    const elUltimo = document.getElementById('bingo-ultimo-num');
    const elContagem = document.getElementById('bingo-contagem');
    const elLista = document.getElementById('bingo-sorteados');
    const CHAVE = 'bingo-sorteados';

    let sorteados = [];
    try {
        const salvo = JSON.parse(sessionStorage.getItem(CHAVE) || '[]');
        if (Array.isArray(salvo)) sorteados = salvo.filter(n => Number.isInteger(n) && n >= 0 && n <= 99);
    } catch (e) { sorteados = []; }

    const dois = (n) => String(n).padStart(2, '0');
    const restantes = () => {
        const saiu = new Set(sorteados);
        return Array.from({ length: 100 }, (_, i) => i).filter(n => !saiu.has(n));
    };
    const guardar = () => { try { sessionStorage.setItem(CHAVE, JSON.stringify(sorteados)); } catch (e) {} };

    function desenhar() {
        const falta = 100 - sorteados.length;
        elUltimo.textContent = sorteados.length ? dois(sorteados[sorteados.length - 1]) : '--';
        elContagem.textContent = sorteados.length;
        elLista.innerHTML = '';
        sorteados.forEach((n, i) => {
            const chip = document.createElement('span');
            const ultimo = i === sorteados.length - 1;
            chip.textContent = dois(n);
            chip.style.cssText = "font-family: 'Quantico', monospace; font-size: 18px; padding: 6px 10px; border-radius: 6px; border: 1px solid " + (ultimo ? 'var(--accent-color)' : 'var(--sidebar-border)') + "; background: var(--sidebar-bg); color: " + (ultimo ? 'var(--accent-color)' : 'var(--text-color)') + "; font-weight: " + (ultimo ? 'bold' : 'normal') + ";";
            elLista.appendChild(chip);
        });

        if (falta === 0) {
            btnUm.textContent = 'Todos os números já saíram';
        } else if (sorteados.length === 0) {
            btnUm.textContent = 'Sortear o Primeiro Número';
        } else if (falta === 1) {
            btnUm.textContent = 'Sortear o Último Número';
        } else {
            btnUm.textContent = 'Sortear o Próximo Número';
        }
        btnUm.disabled = falta === 0;
        btnTodos.disabled = falta === 0;
        btnUm.style.opacity = btnTodos.style.opacity = falta === 0 ? '0.5' : '';
        btnUm.style.cursor = btnTodos.style.cursor = falta === 0 ? 'not-allowed' : '';
    }

    btnUm.addEventListener('click', () => {
        const rest = restantes();
        if (rest.length === 0) return;
        sorteados.push(rest[Math.floor(Math.random() * rest.length)]);
        guardar();
        desenhar();
    });

    btnTodos.addEventListener('click', () => {
        const rest = restantes();
        for (let i = rest.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [rest[i], rest[j]] = [rest[j], rest[i]];
        }
        sorteados = sorteados.concat(rest);
        guardar();
        desenhar();
    });

    btnReiniciar.addEventListener('click', () => {
        if (sorteados.length > 0 && !confirm('Reiniciar o sorteio? Todos os números sorteados serão apagados.')) return;
        sorteados = [];
        guardar();
        desenhar();
    });

    desenhar();
});

document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-mapa-rotas]').forEach(btn => {
        btn.addEventListener('click', () => {
            const img = document.getElementById(btn.dataset.mapaRotas);
            if (!img) return;
            if (img.src.includes('Rota')) {
                img.src = btn.dataset.mapaBase;
                btn.innerHTML = '🗺️Mostrar Rotas';
            } else {
                img.src = btn.dataset.mapaRota;
                btn.innerHTML = '🗺️Esconder Rotas';
            }
        });
    });

    document.querySelectorAll('[data-copiar-submundo]').forEach(btn => {
        btn.addEventListener('click', () => window.copiarTextoDoSubmundo(btn));
    });

    const btnRelatorio = document.querySelector('.btn-copy-relatorio');
    if (btnRelatorio) btnRelatorio.addEventListener('click', () => window.copiarRelatorio(btnRelatorio));
    const btnLimpar = document.querySelector('.calc-floating .btn-clear');
    if (btnLimpar) btnLimpar.addEventListener('click', () => window.limparQuadrados());

    document.querySelectorAll('#pontos-atuais').forEach(el => el.addEventListener('input', () => formatarEVerificar(el)));
    document.querySelectorAll('.tipo-feito, #tipo-desejado').forEach(el => el.addEventListener('change', verificarTrabalho));

    const aniversario = document.getElementById('textoAniversario');
    if (aniversario) {
        aniversario.addEventListener('input', () => {
            aniversario.style.height = 'auto';
            aniversario.style.height = aniversario.scrollHeight + 'px';
        });
    }

    const btnImagem = document.getElementById('btn-escolher-imagem');
    const uploadCartaz = document.getElementById('cartaz-upload');
    if (btnImagem && uploadCartaz) btnImagem.addEventListener('click', () => uploadCartaz.click());
});
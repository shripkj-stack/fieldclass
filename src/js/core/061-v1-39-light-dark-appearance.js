/* ===================== v1.39: light / dark appearance ===================== */
/* The choice is a property of this browser (localStorage), not of the workspace, so it is not part of backups. Printing and exported files always use the light design. */
const FC_THEME_KEY='fieldclass_theme';
function fcThemePref(){try{const v=localStorage.getItem(FC_THEME_KEY);return v==='dark'||v==='system'?v:'light'}catch(e){return 'light'}}
function fcThemeIsDark(){const p=fcThemePref();return p==='dark'||(p==='system'&&!!window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches)}
function fcThemeApply(){const d=fcThemeIsDark();document.documentElement.dataset.theme=d?'dark':'light';const b=document.getElementById('themeBtn');if(b){b.textContent=d?'☀️':'🌙';const t=d?'Switch to light mode':'Switch to dark mode';b.title=t;b.setAttribute('aria-label',t);b.setAttribute('aria-pressed',String(d))}const m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',d?'#0b1320':'#14243b')}
function fcThemeSet(p){try{localStorage.setItem(FC_THEME_KEY,p)}catch(e){}fcThemeApply();if(current==='settings')settings()}
function fcThemeToggle(){fcThemeSet(fcThemeIsDark()?'light':'dark')}
function fcThemeCardHTML(){const p=fcThemePref(),o=[['light','☀️ Light'],['dark','🌙 Dark'],['system','💻 Match this computer']];
 return `<div class="card"><h3 class="paneltitle">Appearance</h3><p class="paneldesc">Dark mode is easier on the eyes in the evening or in the field at dusk. Charts keep a white background so they look as they will when exported or printed.</p><div class="fcseg" role="radiogroup" aria-label="Appearance">${o.map(([v,l])=>`<label class="fcsegopt"><input type="radio" name="fcTheme" value="${v}" ${p===v?'checked':''} onchange="fcThemeSet(this.value)"> ${l}</label>`).join('')}</div><p class="muted" style="font-size:11.5px;margin:8px 0 0">Saved in this browser only. The 🌙 button in the top bar switches quickly.</p></div>`}
(function fcThemeInit(){fcThemeApply();try{const mq=matchMedia('(prefers-color-scheme: dark)');const f=()=>{if(fcThemePref()==='system')fcThemeApply()};mq.addEventListener?mq.addEventListener('change',f):mq.addListener(f)}catch(e){}})();


function settings(){settingsBase();safetyCardFill();fcStep('fcSampleSettingsCard');fcStep('pfSettingsCard');fcStep('fcEraseSettingsButton');fcStep('fcProtSettingsCard')}

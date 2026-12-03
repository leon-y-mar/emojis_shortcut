{
const $=id=>document.getElementById(id);
const grid=$('grid'),q=$('q');
// Puente a Tauri (withGlobalTauri). Sin Tauri (navegador) cae a la web API.
const T=window.__TAURI__;
const api=T&&{
  copy:t=>T.clipboardManager.writeText(t),
  hide:()=>T.window.getCurrentWindow().hide(),
  onShow:cb=>T.event.listen('shown',cb)
};
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');

// Una sola pasada: todos los botones + índice de búsqueda precalculado.
const items=[];
let html='';
for(const [,name,s] of SETS){
  const cat=norm(name);
  for(const e of s.split(' ')){
    items.push({e,hay:norm(KW[e]||'')+' '+cat});
    html+=`<button class="e" data-i="${items.length-1}" aria-label="${e}">${e}</button>`;
  }
}
grid.innerHTML=html;
const btns=grid.children;

// Recientes: se reordenan al frente (sin cabeceras ni texto extra).
let recent=[];try{recent=JSON.parse(localStorage.getItem('emo-recent')||'[]')}catch{}
const byEmoji=new Map(items.map((it,i)=>[it.e,i]));
const pinRecent=()=>{
  const f=document.createDocumentFragment();
  for(const e of recent){const i=byEmoji.get(e);if(i!==undefined)f.append(btns[i])}
  grid.prepend(f);
};
pinRecent();

const copy=async(e)=>{
  if(api)return api.copy(e);
  try{await navigator.clipboard.writeText(e)}catch{}
};
const close=()=>api?api.hide():(q.value='',filter());

let raf=0;
const filter=()=>{
  cancelAnimationFrame(raf);
  raf=requestAnimationFrame(()=>{
    const t=norm(q.value.trim()).split(/\s+/).filter(Boolean);
    for(const b of btns)b.hidden=!!t.length&&!t.every(w=>items[b.dataset.i].hay.includes(w));
    grid.scrollTop=0;
  });
};
q.addEventListener('input',filter);

const pick=(b,keep)=>{
  const e=items[b.dataset.i].e;
  copy(e);
  recent=[e,...recent.filter(x=>x!==e)].slice(0,16);
  try{localStorage.setItem('emo-recent',JSON.stringify(recent))}catch{}
  b.classList.add('ok');
  setTimeout(()=>{b.classList.remove('ok');pinRecent();if(!keep)close()},120);
};

grid.addEventListener('click',ev=>{const b=ev.target.closest('.e');if(b)pick(b,ev.shiftKey)});
q.addEventListener('keydown',ev=>{
  if(ev.key==='Enter'){const f=grid.querySelector('.e:not([hidden])');if(f)pick(f,ev.shiftKey)}
});
$('x').onclick=close;
addEventListener('keydown',ev=>{if(ev.key==='Escape'){q.value?(q.value='',filter()):close()}});

// Al mostrarse la ventana: limpiar y enfocar el buscador.
if(api)api.onShow(()=>{q.value='';filter();q.focus()});
else q.focus();
}

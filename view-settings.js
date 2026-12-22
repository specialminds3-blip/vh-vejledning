function vhValidColor(value){return typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value)}
function vhColorEditor(root,initial,defaultColor){
 const input=root.querySelector('input[type=color]');
 const buttons=[...root.querySelectorAll('button[data-color]')];
 const palette=root.querySelector('.vh-palette'),preview=root.querySelector('.vh-preview'),label=root.querySelector('.vh-current-text');
 function set(value){
  value=vhValidColor(value)?value.toLowerCase():'';
  root.dataset.value=value;
  input.value=value||defaultColor;
  for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.color===value));
  palette.dataset.selected=String(!!value&&!buttons.some(b=>b.dataset.color===value));
  preview.style.backgroundColor=value||defaultColor;
  label.textContent=value==='#ffffff'?'Hvid':value==='#000000'?'Sort':value?'Valgt farve':'Standardbaggrund';
 }
 for(const b of buttons)b.onclick=()=>set(b.dataset.color);
 input.oninput=input.onchange=()=>set(input.value);
 const reset=root.querySelector('.vh-color-reset');if(reset)reset.onclick=()=>set('');
 set(initial);
}

const VH_VIEW_ID='vejledning', VH_VIEW_DEFAULT='#f0f4f8', VH_VIEW_PORTAL_KEY='aes-portal-settings-v1',
 VH_VIEW_LOCAL_KEY='vh-view-local-v1:'+VH_VIEW_ID;
function vhViewOrientation(v){return ['default','portrait','landscape'].includes(v)?v:'default'}
function vhViewRecord(){
 try{
  const portal=JSON.parse(localStorage.getItem(VH_VIEW_PORTAL_KEY));
  const app=Array.isArray(portal?.apps)?portal.apps.find(a=>{
   try{const u=new URL(a.url,location.href);return u.origin===location.origin&&u.pathname.split('/')[1]==='vh-'+VH_VIEW_ID}catch{return false}
  }):null;
  if(app)return {portal,app};
 }catch{}
 return null;
}
function vhReadView(){
 let saved=vhViewRecord()?.app;
 if(!saved)try{saved=JSON.parse(localStorage.getItem(VH_VIEW_LOCAL_KEY))}catch{}
 return {orientation:vhViewOrientation(saved?.orientation),background:vhValidColor(saved?.background)?saved.background.toLowerCase():''};
}
function vhViewPaint(){
 const view=vhReadView(),root=document.documentElement;
 const color=view.background||VH_VIEW_DEFAULT;
 const rgb=color.slice(1).match(/../g).map(x=>parseInt(x,16));
 // WCAG relative luminance: choose black/dark or white with stronger contrast.
 const lin=rgb.map(n=>{n/=255;return n<=.04045?n/12.92:Math.pow((n+.055)/1.055,2.4)});
 const lum=lin[0]*.2126+lin[1]*.7152+lin[2]*.0722;
 root.style.setProperty('--vh-view-bg',color);
 root.style.setProperty('--vh-view-fg',view.background?(lum>.179?'#000000':'#ffffff'):'#244b5a');
 root.dataset.vhCustomBackground=view.background?'true':'false';
}
function vhViewOpen(){
 const v=vhReadView();document.getElementById('vhViewResult').textContent='';
 document.getElementById('vhViewDetails').open=false;
 document.getElementById('vhViewDirection').value=v.orientation;
 document.getElementById('vhViewHint').textContent=window.parent===window?
 'Retningen gælder, når appen åbnes fra Vores Hverdag. Ved direkte åbning følger appen enhedens skærmretning.':
 'Skærmretningen synkroniseres med portalens samlede oversigt.';
 vhColorEditor(document.getElementById('viewColor'),v.background,VH_VIEW_DEFAULT);
}
function vhViewSave(){
 const view={orientation:vhViewOrientation(document.getElementById('vhViewDirection').value),background:document.getElementById('viewColor').dataset.value||''};
 const record=vhViewRecord();
 if(record){
  record.app.orientation=view.orientation;
  if(vhValidColor(view.background))record.app.background=view.background;else delete record.app.background;
  localStorage.setItem(VH_VIEW_PORTAL_KEY,JSON.stringify(record.portal));
 }else localStorage.setItem(VH_VIEW_LOCAL_KEY,JSON.stringify(view));
 vhViewPaint();
 if(window.parent!==window)window.parent.postMessage({type:'VH_VIEW_CHANGED'},location.origin);
}
vhViewPaint();
window.addEventListener('storage',e=>{if(e.key===VH_VIEW_PORTAL_KEY||e.key===VH_VIEW_LOCAL_KEY)vhViewPaint()});


if(document.getElementById('vhSaveView')){
 vhViewOpen();
 document.getElementById('vhSaveView').onclick=()=>{
 const status=document.getElementById('vhViewResult');
 try{vhViewSave();status.textContent='Visningsindstillinger gemt.'}
 catch(e){status.textContent='Kunne ikke gemme. Prøv igen.'}
};
}

/* Admin light / dark. Follows the device until the admin picks one; the pick is kept in this browser. */
(()=>{
const KEY="oyo_admin_theme",root=document.documentElement,mq=matchMedia("(prefers-color-scheme: dark)");
const saved=()=>{try{return localStorage.getItem(KEY)}catch(e){return null}};
const apply=t=>{root.dataset.theme=t;
 const b=document.getElementById("themeBtn");
 if(b){const l=t==="dark"?"Switch to light mode":"Switch to dark mode";b.title=l;b.setAttribute("aria-label",l)}};
const current=()=>saved()||(mq.matches?"dark":"light");
apply(current());
mq.addEventListener("change",()=>apply(current()));
addEventListener("storage",e=>{if(e.key===KEY)apply(current())});
document.addEventListener("DOMContentLoaded",()=>{apply(root.dataset.theme);
 document.getElementById("themeBtn")?.addEventListener("click",()=>{
  const t=root.dataset.theme==="dark"?"light":"dark";
  try{localStorage.setItem(KEY,t)}catch(e){}
  apply(t)})});
})();
/* iPhones only show the pressed state when a touch listener exists */
document.addEventListener("touchstart",()=>{},{passive:true});

'use strict';
const one=s=>document.querySelector(s);
const many=s=>Array.from(document.querySelectorAll(s));
const title='The Coffin of Andy and Leilei';
const home=one('link[rel=canonical]').href;
const translatable=[];
for (const [data,attr] of [['en',''],['label','aria-label'],['alt','alt']]) {
  for(const el of many('[data-'+data+']')) {
    const pt=attr?el.getAttribute(attr):el.textContent;
    translatable.push(en=>{
      const text=en?el.dataset[data]:pt;
      if(attr)el.setAttribute(attr,text);
      else el.textContent=text;
    });
  }
}
let english=false;
function language(en){
  english=en;
  document.documentElement.lang=en?'en':'pt-BR';
  document.title=title+(en?' — Fan mod':' — Mod de fãs');
  translatable.forEach(run=>run(en));
  for(const button of many('[data-lang]'))button.setAttribute('aria-pressed',String((button.dataset.lang==='en')===en));
  one('#status').textContent='';
  if(location.protocol==='https:'||location.protocol==='http:'){
    const dest=new URL(location.href);
    if(en)dest.searchParams.set('lang','en');
    else dest.searchParams.delete('lang');
    dest.hash='';
    if(dest.href!==location.href)history.replaceState(null,'',dest);
  }
}
language(new URLSearchParams(location.search).get('lang')==='en');
for(const b of many('[data-lang]'))b.onclick=()=>language(b.dataset.lang==='en');
for(const modal of many('dialog')){
  modal.querySelector('.close').onclick=()=>modal.close();
  modal.addEventListener('click',e=>{
    const box=modal.getBoundingClientRect();
    if(e.target===modal&&(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom))modal.close();
  });
}
one('#details').onclick=()=>one('#release').showModal();
let timer;
one('#share').onclick=async()=>{
  const url=home+(english?'?lang=en':'');
  if(navigator.share&&matchMedia('(pointer: coarse)').matches){
    try{await navigator.share({title,url});return}
    catch(e){if(e.name==='AbortError')return}
  }
  try{
    await navigator.clipboard.writeText(url);
    const msg=one('#status');
    msg.textContent=english?'Link copied.':'Link copiado.';
    clearTimeout(timer);
    timer=setTimeout(()=>{msg.textContent=''},3400);
  }catch{
    const input=one('#url');
    input.value=url;
    one('#copy').showModal();
    input.focus();input.select();
  }
};

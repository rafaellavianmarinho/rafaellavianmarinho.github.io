// Animações do site. Sem este arquivo, tudo continua visível e funcionando.
(function(){
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const todos=s=>[...document.querySelectorAll(s)];

// toca uma animação de classe uma vez e limpa no fim
function toca(e,c,ms){
  if(calmo||e.classList.contains(c))return;
  e.classList.add(c);setTimeout(()=>e.classList.remove(c),ms);
}

// usado pelo filtro da página de projetos: os cartões deslizam para o novo lugar
window.desliza=function(muda){
  if(calmo||!document.startViewTransition)return muda();
  const a=todos('.grid article');
  a.forEach(x=>x.style.viewTransitionName='c-'+x.id);
  const t=document.startViewTransition(muda),limpa=()=>{if(vez===minha)a.forEach(x=>x.style.viewTransitionName='')};
  const minha=++vez;t.ready.catch(()=>{});t.finished.then(limpa,limpa);
};
let vez=0;

// entre páginas: a capa do cartão vira a abertura do case, e volta
function marca(url,t){
  if(!t||!url)return;
  const p=new URL(url).pathname.split('/').pop();
  const a=todos('article a').find(x=>x.getAttribute('href')===p&&x.querySelector('img'));if(!a)return;
  const i=a.querySelector('img'),r=i.getBoundingClientRect();
  if(!r.width||r.bottom<0||r.top>innerHeight)return;
  i.style.viewTransitionName='capa';
  const limpa=()=>{i.style.viewTransitionName=''};t.finished.then(limpa,limpa);
}
addEventListener('pageswap',e=>marca(e.activation&&e.activation.entry&&e.activation.entry.url,e.viewTransition));
addEventListener('pagereveal',e=>{const n=window.navigation&&navigation.activation;marca(n&&n.from&&n.from.url,e.viewTransition)});

document.addEventListener('DOMContentLoaded',function(){
  const mouse=matchMedia('(hover:hover)').matches;

  // a flecha que sublinha o convite no fim dos cases
  todos('.fim a.n').forEach(a=>a.insertAdjacentHTML('beforeend','<svg class="sublinha" viewBox="215 545 825 90" aria-hidden="true"><path class="tr" pathLength="1" d="M250 604C420 582 560 618 720 598S930 580 1000 588M962 558L1004 588L966 622M250 604L224 582M274 600L250 578M252 606L230 628M276 602L254 624" fill="none" stroke="#e5ae52" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"></path></svg>'));

  // capas
  const cards=todos('[data-m]'),mexe=c=>toca(c,'on',3050);
  cards.forEach(c=>{
    const adianta=()=>{if(c.dataset.capa){new Image().src=c.dataset.capa;c.removeAttribute('data-capa')}};
    c.addEventListener('pointerenter',e=>{adianta();if(e.pointerType==='mouse')mexe(c)});
    c.addEventListener('focusin',()=>{adianta();if(c.querySelector(':focus-visible'))mexe(c)});
  });

  // azulejos
  const az=todos('.az');
  az.forEach(a=>['pointerenter','click'].forEach(t=>a.addEventListener(t,()=>toca(a,'go',1150))));

  if(calmo||!window.IntersectionObserver)return;
  const fotos=todos('.moldura');fotos.forEach(f=>f.classList.add('espera'));
  const olha=new IntersectionObserver(l=>l.forEach(e=>{
    if(!e.isIntersecting)return;
    const x=e.target;olha.unobserve(x);
    if(x.matches('.moldura')){x.classList.remove('espera');toca(x,'play',1500)}
    else if(x.matches('.az'))setTimeout(()=>toca(x,'go',1150),az.indexOf(x)*90);
    else if(x.matches('[data-m]'))mexe(x);
    else x.classList.add('on');
  }),{threshold:.6});
  [...fotos,...az,...(mouse?[]:[...cards,...todos('.fim a.n')])].forEach(x=>olha.observe(x));
});
})();

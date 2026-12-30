const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const image = (pic,alt='',cls='') => `<img loading="lazy" class="${cls}" src="images/${pic}.webp" alt="${alt}">`;
const price = n=>fa(n)+' <small>تومان</small>';
const stored = key=>{try{return JSON.parse(localStorage.getItem('86.'+key))}catch{return null}};
const saved = new Set((stored('saved')||[]).filter(byId));
const cart = new Map((stored('cart')||[]).filter(([id,n])=>byId(id)&&Number.isInteger(n)&&n>0));
const home = $('#home');
const input = $('.search input');
const suggest = $('.suggest');
const menu = $('#dropdown');
let toastTimer;
function notify(msg) {
  const toast=$('#toast');
  toast.textContent=msg;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>toast.classList.remove('visible'),2200);
}
function sync() {
  $('#cart-n').textContent=fa([...cart.values()].reduce((a,b)=>a+b,0));
  $('#saved-n').hidden=!saved.size;
  $('#saved-n').textContent=fa(saved.size);
  $$('[data-like]').forEach(btn=>btn.setAttribute('aria-pressed',saved.has(btn.dataset.like)));
  try {
    localStorage.setItem('86.saved',JSON.stringify([...saved]));
    localStorage.setItem('86.cart',JSON.stringify([...cart]));
  } catch { notify('امکان ذخیره‌سازی در این مرورگر وجود ندارد'); }
}

async function refreshRate() {
  const gold=$('#gold'), asof=$('#asof');
  try {
    if(location.hostname.endsWith('.github.io') || location.protocol==='file:' || document.documentElement.hasAttribute('data-static')){
      gold.textContent='مشاهده نرخ روز';
      asof.textContent='نسخه نمایشی';
      return;
    }
    const res=await fetch('/api/gold',{signal:AbortSignal.timeout(10000)});
    if(!res.ok) throw Error();
    const {toman,time,stale}=await res.json();
    if(!(toman>0 && time>0)) throw Error();
    const format = opts=>new Date(time).toLocaleString('fa-IR',{timeZone:'Asia/Tehran',...opts});
    const live=!stale && Date.now()-time<20*60000 && time<=Date.now();
    gold.textContent=fa(toman)+' تومان';
    asof.textContent=(stale?'آخرین نرخ ':'')+format(live?{hour:'2-digit',minute:'2-digit'}:{day:'numeric',month:'long',year:'numeric'});
    $('.live').classList.toggle('active',live);
  } catch {
    $('.live').classList.remove('active');
    gold.textContent='مشاهده نرخ روز';
    asof.textContent='اتصال برقرار نشد';
  }
}
refreshRate();
setInterval(()=>{if(!document.hidden) refreshRate()},60000);

$$('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
const categoryLinks=categories.map(c=>`<a href="#products/${c.key}">${c.title}</a>`).join('');

$('.cat-items').innerHTML=categories.map(c=>`
  <a href="#products/${c.key}" class="${c.key}"><span class="disc">${image(c.cover)}</span>${c.title}</a>`).join('');
$('.scenes').innerHTML=banners.map(([pic,title,desc,cta,id,pos],i)=>`
  <div class="scene ${i?'':'current'}" ${i?'inert':''}>
    <img class="campaign" style="--pos:${pos}%" fetchpriority="${i?'auto':'high'}" src="images/${pic}.webp" alt="">
    <div class="message">
      <div class="eyebrow" dir="ltr">${icon('star',13)} 86 GOLD GALLERY ${icon('star',13)}</div>
      <${i?'h2':'h1'}>${title}</${i?'h2':'h1'}>
      <p>${desc}</p>
      <a class="primary" href="#products/${id}">${cta}${icon('arrow',21)}</a>
    </div>
  </div>`).join('');
$('.dots').innerHTML=banners.map((b,i)=>`<button aria-label="بنر ${fa(i+1)}" aria-pressed="${!i}" data-index="${i}"></button>`).join('');

function favorite(p) {
  return `<button class="favorite" aria-label="علاقه‌مندی، ${p.name}" aria-pressed="${saved.has(p.id)}" data-like="${p.id}">${icon('heart')}</button>`;
}
function cost(p) {
  return `<div class="cost">${p.discount?`<del>${fa(p.price)}</del>`:''}${price(p.total)}</div>`;
}
function card(p) {
  return `<article class="card ${p.key}">
    <a class="open-product" href="#product/${p.id}">
      <span class="product-photo">${image(p.pic)}${p.discount?`<b class="badge">${fa(p.discount)}٪</b>`:''}</span>
      <span class="name">${p.name}</span><span class="weight">${fa(p.weight)} گرم ${!p.available?'· ناموجود':!p.fee?'· بدون اجرت':''}</span>${cost(p)}
    </a>${favorite(p)}</article>`;
}
function rail(id) {
  const blog=id==='magazine';
  const [title,list] = blog ? ['مجله ۸۶',articles] : lists[id];
  const cards=blog?articles.map(([pic,t],i)=>`<a class="article" href="#article/${i}">${image(pic)}<strong>${t}</strong><span>مطالعه مقاله ${icon('arrow',17)}</span></a>`):list.map(card);
  return `<section class="rail reveal ${blog?'blog':''}" id="${id}" aria-label="${title}">
    <div class="wrap">
      <div class="rail-heading row">
        <h2>${icon(id==='deals'?'percent':'star',22)}${title}</h2>
        <div class="row switches">
          <a class="more" href="${blog?'#magazine':'#products/'+id}">${blog?'همه مقالات':'مشاهده همه'} ${icon('left',16)}</a>
          <button class="round" data-step="-1" aria-label="قبلی">${icon('right',17)}</button>
          <button class="round" data-step="1" aria-label="بعدی">${icon('left',17)}</button>
        </div>
      </div>
      <div class="window"><div class="track">${cards.join('')}</div></div>
    </div></section>`;
}
function promo(id,pic,title,body,cta){
  return `<a href="#products/${id}" class="promo ${id}">${image(pic)}<div><h3>${title}</h3><p>${body}</p><span>${cta} ${icon('arrow',17)}</span></div></a>`;
}
$('#collections').innerHTML=rail('latest')+`
  <section class="wrap promos reveal" aria-label="پیشنهادهای گالری">
   <div class="window"><div class="track">
    ${promo('wedding','gor21','برای یک عمر کنار هم','حلقه‌های عروس و داماد','انتخاب حلقه')}
    ${promo('coin','pay1000','پس‌انداز با طلا','سکه‌های گرمی برای پس‌اندازهای کوچک','مشاهده سکه‌ها')}
    ${promo('necklace','zg59_1','همراه هر روز تو','گردنبندهای ظریف و سبک','دیدن گردنبندها')}
    ${promo('pendant','ana30','هدیه‌ای از دل','یک قلب کوچک برای کسی که دوستش داری','دیدن پلاک‌ها')}
   </div></div>
   <div class="row switches">
    <button class="round" data-step="-1" aria-label="پیشنهاد قبلی">${icon('right',17)}</button>
    <button class="round" data-step="1" aria-label="پیشنهاد بعدی">${icon('left',17)}</button>
   </div>
  </section>` + rail('deals') + rail('free') + rail('bracelet') +
  '<div id="guide-slot"></div>' + rail('necklace') + rail('ring') +
  `<section class="wrap feature reveal">
    ${image('zg76_2')}
    <div><h2>هدیه‌ای به سلیقهٔ او</h2><p>برای انتخاب هدیه، از بودجه‌ات شروع کن.</p>
    <div class="choices">
      <a href="#products/all?max=20000000">تا ۲۰ میلیون</a>
      <a href="#products/all?min=20000000&max=50000000">۲۰ تا ۵۰ میلیون</a>
      <a href="#products/all?min=50000000">بالای ۵۰ میلیون تومان</a>
    </div></div>
  </section>` + rail('pendant') + rail('coin') + rail('chain') +
  `<section class="wrap editorial reveal">
    ${promo('earring','zg21_2','گوشواره‌های روزمره','از میخی تا حلقه‌ای','انتخاب گوشواره')}
    <a class="promo size-guide" href="#article/0">${image('zg7_2')}<div><h3>اندازهٔ حلقه‌ات را می‌دانی؟</h3><span>راهنمای سایز ${icon('arrow',17)}</span></div></a>
  </section>` + rail('earring') + rail('wedding');
$('#guide-slot').replaceWith($('.guides'));
$('#journal').innerHTML=rail('magazine');
$$('.center-title').forEach(el=>el.innerHTML='<span>'+icon('star',14)+'</span>'+el.textContent+'<span>'+icon('star',14)+'</span>');
sync();

// Only advance visible carousels. Restart the two-second interval after a gesture.
const observer=new IntersectionObserver(entries=>{
  for(const entry of entries) {
    entry.target.onScreen=entry.isIntersecting;
    if(entry.isIntersecting) entry.target.classList.add('shown');
  }
});
$$('.reveal,.hero').forEach(el=>observer.observe(el));
const scenes=$$('.scene'), dots=$$('.dots button');
let active=0;
function showBanner(i) {
  active=(i+scenes.length)%scenes.length;
  scenes.forEach((s,j)=>{
    s.inert=j!==active;
    s.classList.toggle('current',j===active);
    dots[j].setAttribute('aria-pressed',j===active);
  });
}
function shift(track,direction) {
  if(track.busy) return;
  const step=Math.abs(track.children[0].offsetLeft-track.children[1].offsetLeft);
  if(!step || track.scrollWidth<=track.clientWidth+1) return;
  track.busy=true;
  const forward=direction>0;
  if(!forward) track.prepend(track.lastElementChild);
  const a=track.animate([{transform:'translateX('+(forward?0:step)+'px)'},{transform:'translateX('+(forward?step:0)+'px)'}],
    {duration:420,easing:'cubic-bezier(.22,.65,.3,1)'});
  a.onfinish=()=>{
    if(forward)track.append(track.firstElementChild);
    track.busy=false;
  };
}
$$('.hero,.rail,.promos').forEach(el=>{
  const isHero=el.classList.contains('hero');
  const move=step=>isHero?showBanner(active+step):shift($('.track',el),step);
  let hold=false,start,timer;
  function restart(){
    clearInterval(timer);
    timer=setInterval(()=>{
      if(el.onScreen && !document.hidden && !home.hidden && (isHero || !hold) && !el.querySelector(':focus-visible') && !start) move(1);
    },2000);
  }
  restart();
  el.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(!button)return;
    if(button.dataset.step)move(Number(button.dataset.step));
    if(button.dataset.index!==undefined)showBanner(+button.dataset.index);
    restart();
  });
  const area=isHero?el:$('.window',el);
  if(!isHero) {
    area.addEventListener('pointerenter',e=>hold=e.pointerType==='mouse');
    area.addEventListener('pointerleave',()=>hold=false);
  }
  area.addEventListener('touchstart',e=>start=e.touches[0],{passive:true});
  area.addEventListener('touchcancel',()=>start=null);
  area.addEventListener('touchend',e=>{
    if(!start)return;
    const dx=e.changedTouches[0].clientX-start.clientX;
    if(Math.abs(dx)>40 && Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-start.clientY)) move(Math.sign(dx));
    start=null;
    restart();
  });
});

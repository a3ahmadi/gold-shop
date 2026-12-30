const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const image = (pic,alt='',cls='') => `<img loading="lazy" class="${cls}" src="images/${pic}.webp" alt="${alt}">`;
const price = n=>fa(n)+' <small>تومان</small>';
const insta = 'https://www.instagram.com/86.gold/';
const external = (url,text)=>`<a class="primary" target="_blank" rel="noopener" href="${url}">${text} ${icon('arrow')}</a>`;
const stored = key=>{try{return JSON.parse(localStorage.getItem('86.'+key))}catch{return null}};
const saved = new Set((stored('saved')||[]).filter(byId));
const cart = new Map((stored('cart')||[]).filter(([id,n])=>byId(id)&&Number.isInteger(n)&&n>0));
const modal = $('dialog');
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
    if(location.protocol==='file:') throw Error();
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
const categoryLinks=categories.map(c=>`<a href="#${c.key}">${c.title}</a>`).join('');
menu.innerHTML=categoryLinks+'<button data-list="all">همه محصولات</button>';
$('.cat-items').innerHTML=categories.map(c=>`
  <a href="#${c.key}" class="${c.key}"><span class="disc">${image(c.cover)}</span>${c.title}</a>`).join('');
$('.scenes').innerHTML=banners.map(([pic,title,desc,cta,id,pos],i)=>`
  <div class="scene ${i?'':'current'}" ${i?'inert':''}>
    <img class="campaign" style="--pos:${pos}%" fetchpriority="${i?'auto':'high'}" src="images/${pic}.webp" alt="">
    <div class="message">
      <div class="eyebrow" dir="ltr">${icon('star',13)} 86 GOLD GALLERY ${icon('star',13)}</div>
      <${i?'h2':'h1'}>${title}</${i?'h2':'h1'}>
      <p>${desc}</p>
      <a class="primary" href="#${id}">${cta}${icon('arrow',21)}</a>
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
    <button class="open-product" data-product="${p.id}">
      <span class="product-photo">${image(p.pic)}${p.discount?`<b class="badge">${fa(p.discount)}٪</b>`:''}</span>
      <span class="name">${p.name}</span><span class="weight">${fa(p.weight)} گرم</span>${cost(p)}
    </button>${favorite(p)}</article>`;
}
function rail(id) {
  const blog=id==='magazine';
  const [title,list] = blog ? ['مجله ۸۶',articles] : lists[id];
  const cards=blog?articles.map(([pic,t],i)=>`<button class="article" data-article="${i}">${image(pic)}<strong>${t}</strong><span>مطالعه مقاله ${icon('arrow',17)}</span></button>`):list.map(card);
  return `<section class="rail reveal ${blog?'blog':''}" id="${id}" aria-label="${title}">
    <div class="wrap">
      <div class="rail-heading row">
        <h2>${icon(id==='deals'?'percent':'star',22)}${title}</h2>
        <div class="row switches">
          <button class="more" data-list="${id}">${blog?'همه مقالات':'مشاهده همه'} ${icon('left',16)}</button>
          <button class="round" data-step="-1" aria-label="قبلی">${icon('right',17)}</button>
          <button class="round" data-step="1" aria-label="بعدی">${icon('left',17)}</button>
        </div>
      </div>
      <div class="window"><div class="track">${cards.join('')}</div></div>
    </div></section>`;
}
function promo(id,pic,title,body,cta){
  return `<a href="#${id}" class="promo ${id}">${image(pic)}<div><h3>${title}</h3><p>${body}</p><span>${cta} ${icon('arrow',17)}</span></div></a>`;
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
  </section>`+['deals','bracelet','necklace','ring','pendant','coin','chain','earring','wedding'].map(rail).join('');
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
      if(el.onScreen && !document.hidden && !modal.open && !hold && !el.querySelector(':focus-visible') && !start) move(1);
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

const body=$('.modal-body');
function openPanel(title,content,wide=false) {
  $('#modal-title').textContent=title;
  body.innerHTML=content;
  modal.classList.toggle('wide',wide);
  if(!modal.open) modal.showModal();
  modal.scrollTop=0;
  $('.modal-head button').focus({preventScroll:true});
}
const note='<p class="note">مدل‌ها، وزن‌ها و قیمت‌ها نمونه‌اند. موجودی و قیمت روز را از گالری بپرسید.</p>';
const empty=message=>`<div class="empty">${icon('gem',40)}<p>${message}</p><button class="primary" data-list="all">دیدن محصولات ${icon('arrow')}</button></div>`;
let currentView='';
function listing(id,custom) {
  currentView=id;
  if(id==='magazine')return openPanel('مجله ۸۶','<div class="article-list">'+$('.blog .track').innerHTML+'</div>',true);
  const [title,list] = custom || (id==='saved'?['علاقه‌مندی‌ها',[...saved].map(byId)]:lists[id]);
  openPanel(title,list.length?note+'<div class="catalog">'+list.map(card).join('')+'</div>':
    empty(id==='saved'?'هنوز محصولی را به علاقه‌مندی‌ها اضافه نکرده‌اید.':'محصولی با این مشخصات پیدا نشد.'),true);
}
function details(p) {
  const back=modal.open&&currentView && currentView!=='magazine'?'<button class="back" data-do="back">'+icon('right',16)+'بازگشت به فهرست</button>':'';
  openPanel(p.name,`${back}<div class="detail ${p.key}">
    <div class="product-photo">${image(p.pic,p.name)}${favorite(p)}</div>
    <div><p>کد محصول <bdi>${p.id}</bdi></p>
    <p>وزن نمونه <b>${fa(p.weight)} گرم</b></p><p>عیار <b>۱۸</b></p>
    ${cost(p)}${note}
    <button class="primary" data-add="${p.id}">${icon('bag')}افزودن به سبد خرید</button>
    <button class="text-btn" data-do="contact">استعلام از گالری ${icon('arrow',17)}</button></div></div>`,true);
}
function basket() {
  currentView='';
  let total=0;
  const items=[...cart].map(([id,qty])=>{
    const p=byId(id);
    total+=p.total*qty;
    return `<div class="cart-row"><button data-product="${id}" class="row">${image(p.pic)}<span>${p.name}<small><bdi>${id}</bdi></small></span></button>
      <div class="quant row"><button data-add="${id}" aria-label="افزایش تعداد">${icon('plus',15)}</button>${fa(qty)}<button data-remove="${id}" aria-label="کاهش تعداد">${icon('minus',15)}</button></div><b>${price(p.total*qty)}</b></div>`;
  }).join('');
  openPanel('سبد خرید',!cart.size?empty('سبد خرید شما خالی است.'):items+
    `<div class="summary row">جمع تقریبی <strong>${price(total)}</strong></div>${note}
    <button class="primary" data-do="inquiry">آماده‌سازی پیام استعلام ${icon('arrow')}</button>`);
}
const contactLinks=`<div class="contacts">${external(insta,'اینستاگرام گالری')}${external('https://t.me/gold86admin','گفتگو در تلگرام')}</div>`;
const info={
  contact:['مشاوره خرید','کد مدل و سایز دلخواهتان را برای گالری بفرستید تا قیمت و موجودی بررسی شود.'],
  address:['نشانی گالری','نشانی و ساعت مراجعه حضوری هنوز تأیید نشده است. لطفاً پیش از مراجعه با گالری هماهنگ کنید.'],
  shipping:['ارسال و تعویض','شرایط ارسال و تعویض ممکن است بسته به محل تحویل و سفارشی بودن قطعه متفاوت باشد. پیش از خرید شرایط دقیق را از گالری بپرسید.'],
  follow:['پیگیری سفارش','اگر از طریق گالری خرید کرده‌اید، کد سفارش را در همان گفتگو برای پشتیبانی بفرستید.'],
  terms:['شرایط استفاده و حریم خصوصی','این نسخه برای مشاهدهٔ مدل‌هاست. قیمت‌ها و مشخصات کالاها نمونه‌اند. سبد خرید و علاقه‌مندی‌ها فقط در همین مرورگر ذخیره می‌شوند. استعلام از طریق پیام‌رسان انتخابی شما انجام می‌شود و سایت اطلاعات بانکی دریافت نمی‌کند.']
};
const normalize = str=>str.toLowerCase().replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[۰-۹]/g,n=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(n)).replace(/[\s\u200c-]/g,'');
function found(){
  const q=normalize(input.value);
  return products.filter(p=>normalize(p.name+p.id).includes(q)||normalize(categories.find(c=>c.key===p.key).title).includes(q));
}
function autoComplete(){
  const results=found();
  suggest.hidden=false;
  suggest.innerHTML=input.value.trim()?results.slice(0,4).map(p=>`<button type="button" data-product="${p.id}">${image(p.pic)}${p.name}</button>`).join('')+
    (results.length?`<button class="text-btn">دیدن ${fa(results.length)} نتیجه ${icon('arrow',16)}</button>`:'<p>مدلی پیدا نشد. نام دسته را جستجو کنید.</p>'):
    '<p>دسته‌های محبوب</p><div>'+categoryLinks+'</div>';
}
function search(){
  suggest.hidden=true;
  listing('search',['نتایج جستجو',found()]);
}
input.addEventListener('focus',autoComplete);
input.addEventListener('input',autoComplete);
$('.search').onsubmit=e=>{e.preventDefault();search()};
function toggleMenu(open){
  menu.hidden=!open;
  $('[data-do="cats"]').setAttribute('aria-expanded',open);
}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){toggleMenu(false);suggest.hidden=true}
});
document.addEventListener('focusin',e=>{
  if(!e.target.closest('.search')) suggest.hidden=true;
  if(!e.target.closest('.cat-menu')) toggleMenu(false);
});
modal.addEventListener('close',()=>currentView='');
document.addEventListener('click',async e=>{
  if(e.target===modal){
    const box=modal.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)modal.close();
  }
  const btn=e.target.closest('button,a');
  if(!e.target.closest('.search')||e.target.closest('.suggest'))suggest.hidden=true;
  if(!e.target.closest('[data-do="cats"]')) toggleMenu(false);
  if(!btn)return;
  if(btn.getAttribute('href')?.startsWith('#'))modal.close();
  const {do:action,list,product,like,add,remove,article}=btn.dataset;
  if(list)return listing(list);
  if(product)return details(byId(product));
  if(article!==undefined){
    const [pic,title,...paragraphs]=articles[article];
    return openPanel(title,image(pic,'','cover')+paragraphs.map(p=>'<p>'+p+'</p>').join('')+'<button class="text-btn" data-list="magazine">همه مقالات '+icon('arrow',17)+'</button>');
  }
  if(like){
    if(saved.has(like))saved.delete(like); else saved.add(like);
    sync();
    if(currentView==='saved'&&btn.closest('.catalog')) listing('saved');
  }
  if(add||remove){
    const id=add||remove;
    const n=(cart.get(id)||0)+(add?1:-1);
    if(n>0)cart.set(id,n);else cart.delete(id);
    sync();
    basket();
  }
  if(info[action]){
    const [title,text]=info[action];
    openPanel(title,'<p>'+text+'</p>'+contactLinks);
  }
  switch(action){
    case 'back': currentView==='search'?search():listing(currentView);break;
    case 'cats': toggleMenu(menu.hidden);break;
    case 'menu': {
      const links = $$('nav > a,nav > button').filter(el=>!['#wedding','#coin'].includes(el.hash)).map(el=>el.outerHTML).join('');
      openPanel('منوی گالری','<div class="mobile-links">'+categoryLinks+links+'<a href="#faq">سوالات متداول</a><button data-do="contact">مشاوره خرید</button><button data-list="all">همه محصولات</button><button data-do="profile">حساب کاربری</button></div>');
      break;
    }
    case 'close':modal.close();break;
    case 'cart':basket();break;
    case 'saved':listing('saved');break;
    case 'profile': openPanel('حساب کاربری','<p>به عنوان مهمان از گالری دیدن می‌کنید. انتخاب‌های شما در این مرورگر ذخیره می‌شود.</p><div class="mobile-links"><button data-do="saved">علاقه‌مندی‌ها</button><button data-do="cart">سبد خرید</button><button data-do="follow">پیگیری سفارش</button></div>');break;
    case 'inquiry':{
      const lines=[...cart].map(([id,n])=>byId(id).name+' ('+id+') × '+fa(n));
      openPanel('استعلام از گالری','<p>متن زیر را کپی کنید و در پیام‌رسان دلخواهتان برای گالری بفرستید.</p><textarea aria-label="متن پیام" readonly rows="6"></textarea><button class="text-btn" data-do="copy">کپی متن</button>'+contactLinks);
      $('textarea').value=['سلام، لطفاً قیمت و موجودی مدل‌های زیر را اعلام کنید.',...lines].join('\n');
      break;
    }
    case 'copy':
      try { await navigator.clipboard.writeText($('textarea').value);btn.textContent='کپی شد'; }
      catch { $('textarea').select();btn.textContent='متن را کپی کنید'; }
      break;
  }
});

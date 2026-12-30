const page = $('#page');
const escapeText = text => String(text ?? '').replace(/[&<>"']/g, c =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const normalize = str => str.toLowerCase().replace(/ي/g,'ی').replace(/ك/g,'ک')
  .replace(/[۰-۹]/g,n=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(n)).replace(/[\s\u200c-]/g,'');
const itemCategory = product => categories.find(c=>c.key===product.key);
const orders = stored('orders') || [];
let profile = stored('profile') || {};
let route, id, params;
const information = {
  about:['درباره ما','گالری طلا و جواهر ۸۶','از پلاک‌های سبک و دستبندهای ظریف تا حلقه‌های ازدواج، در گالری ۸۶ می‌توانید مدل‌ها را با توجه به وزن، رنگ و بودجه‌تان کنار هم ببینید.','تازه‌ترین کارهای گالری را در صفحهٔ 86.gold دنبال کنید.'],
  contact:['تماس با ما','ارتباط با گالری ۸۶','برای مشاورهٔ انتخاب مدل و سایز، نام یا کد محصول را در اینستاگرام گالری بفرستید.','برای پیگیری خریدهای این سایت به سفارش‌های من بروید.'],
  address:['نشانی گالری','مراجعهٔ حضوری','برای دریافت نشانی و هماهنگی زمان مراجعه، با گالری ۸۶ در ارتباط باشید.'],
  shipping:['ارسال و تعویض','تحویل سفارش','در نسخهٔ نمایشی می‌توانید تحویل حضوری یا ارسال را انتخاب کنید. هزینهٔ نمونه پیش از ثبت سفارش در خلاصهٔ خرید دیده می‌شود.','زمان تحویل و شرایط تعویض پس از تأیید گالری در این صفحه درج می‌شود.'],
  terms:['شرایط استفاده و حریم خصوصی','نسخهٔ نمایشی','اطلاعات پروفایل، نشانی‌ها، سبد و سفارش‌ها در مرورگر همین دستگاه ذخیره می‌شوند. با پاک کردن داده‌های سایت این اطلاعات حذف می‌شوند.','برای تست از اطلاعات فرضی استفاده کنید. پرداخت و ارسال در نسخهٔ نمایشی شبیه‌سازی می‌شوند.']
};
const mobileLinks = [
  ['top','home','خانه'],['search','search','جستجو'],['up','up','بالا'],
  ['cart','bag','سبد خرید'],['account','user','حساب من']
];
$('#mobile-nav').innerHTML=mobileLinks.map(([key,symbol,title])=>
  `<a href="#${key}">${icon(symbol,21)}${title}</a>`).join('');
const navLinks = [
  ['top','صفحه اصلی'],['products/all','محصولات'],['categories','دسته‌بندی‌ها'],
  ['orders','سفارش‌های من'],['contact','تماس با ما']
];
function navItems(links){
  return links.map(([url,label])=>`<a href="#${url}">${label}</a>`).join('');
}

menu.innerHTML='<a href="#categories">دسته‌بندی‌ها</a><a href="#products/all">همه محصولات</a>'+categoryLinks;
$('#mobile-nav').insertAdjacentHTML('afterend',
  '<div id="mobile-links" class="mobile-links wrap" hidden>'+navItems(navLinks)+
  '<a href="#free">بدون اجرت</a><a href="#latest">جدیدترین‌ها</a><a href="#deals">تخفیف‌های ویژه</a><a href="#about">درباره ما</a><a href="#magazine">مجله ۸۶</a><a href="#faq">سوالات متداول</a><a href="#saved">علاقه‌مندی‌ها</a></div>');
const mobileMenu=$('.mobile-links');
const actions={profile:'account',follow:'orders',saved:'saved',cart:'cart'};
function linkButtons(root){
  for(const button of $$('button[data-list],button[data-do],button[data-article]',root)){
    const {list,do:action,article}=button.dataset;
    if(['menu','cats'].includes(action)) continue;
    const url=list?'products/'+list:article!==undefined?'article/'+article:actions[action]||action;
    const a=document.createElement('a');
    a.href='#'+url;
    a.className=button.className;
    a.innerHTML=button.innerHTML;
    if(button.ariaLabel)a.ariaLabel=button.ariaLabel;
    button.replaceWith(a);
  }
}
linkButtons(document);
function closeMenus(){
  menu.hidden=mobileMenu.hidden=suggest.hidden=true;
  $$('[aria-expanded]', $('header')).forEach(el=>el.ariaExpanded='false');
}
function matchesQuery(p,q){
  return normalize(p.name+p.id+itemCategory(p).title).includes(normalize(q));
}
function autoComplete(){
  const q=input.value.trim();
  const results=products.filter(p=>matchesQuery(p,q));
  suggest.innerHTML=q?results.slice(0,4).map(p=>`<a href="#product/${p.id}">${image(p.pic)}${p.name}</a>`).join('')+
    (results.length?`<button>دیدن ${fa(results.length)} نتیجه ${icon('arrow',16)}</button>`:'<p>مدلی پیدا نشد</p>'):
    '<p>دسته‌های محبوب</p><div>'+categoryLinks+'</div>';
  suggest.hidden=false;
}
input.addEventListener('focus',autoComplete);
input.addEventListener('input',autoComplete);
$('.search').onsubmit=e=>{
  e.preventDefault();
  input.blur();
  closeMenus();
  go('products/all?q='+encodeURIComponent(input.value.trim()));
};
const blank = message=>`<div class="empty">${icon('gem',36)}<p>${message}</p><a class="primary" href="#products/all">مشاهدهٔ محصولات ${icon('arrow')}</a></div>`;
const crumb=(title,parent='')=>`<div class="crumb"><a href="#top">خانه</a>${icon('left',14)}${parent}${escapeText(title)}</div>`;
function field(name,title,value='',type='text',attributes=''){
  return `<label>${title}<input type="${type}" name="${name}" value="${escapeText(value)}" ${attributes}></label>`;
}
function options(pairs,choice){
  return pairs.map(([key,label])=>`<option value="${key}" ${key===choice?'selected':''}>${label}</option>`).join('');
}
function catalogue(){
  if(!Object.hasOwn(lists,id))id='all';
  const [title,source]=lists[id];
  const get=key=>params.get(key)||'';
  const low=Number(get('min'))||0, high=get('max')===''?Infinity:Number(get('max'));
  const light=Number(get('from'))||0, heavy=get('to')===''?Infinity:Number(get('to'));
  const rows=source.filter(p=>matchesQuery(p,get('q')) && p.total>=low && p.total<=high &&
    p.weight>=light && p.weight<=heavy && ['color','key','size','karat'].every(k=>!get(k)||String(p[k])===get(k)) &&
    (!get('free')||!p.fee) && (!get('sale')||p.discount) && (!get('stock')||p.available));
  const order=get('sort');
  const compare={
    cheap:(a,b)=>a.total-b.total, expensive:(a,b)=>b.total-a.total,
    light:(a,b)=>a.weight-b.weight, heavy:(a,b)=>b.weight-a.weight,
    discount:(a,b)=>b.discount-a.discount, fee:(a,b)=>a.fee-b.fee
  };
  if(Object.hasOwn(compare,order))rows.sort(compare[order]);
  if(order==='latest'||order==='popular'){
    const rank=lists[order][1];
    rows.sort((a,b)=>(rank.indexOf(a)+1||100)-(rank.indexOf(b)+1||100));
  }
  function select(key,label,values){
    return `<label>${label}<select name="${key}">${options([['','همه'],...values],get(key))}</select></label>`;
  }
  function range(a,b,title){
    const attrs='inputmode="decimal" maxlength="18" pattern="[0-9۰-۹٠-٩.,٬٫]+"';
    return `<fieldset><legend>${title}</legend><div class="pair">${field(a,'از',get(a),'text',attrs)}${field(b,'تا',get(b),'text',attrs)}</div></fieldset>`;
  }
  const sizes=[...new Set(source.map(p=>p.size).filter(Boolean))].sort((a,b)=>a-b);
  const filters=Object.keys(Object.fromEntries(params)).filter(k=>k!=='sort');
  const reset='#products/'+id;
  const flags=[['stock','فقط کالاهای موجود'],['free','بدون اجرت'],['sale','تخفیف‌دار']];
  return crumb(title)+`<div class="row heading"><h1>${get('q')?'نتایج «'+escapeText(get('q'))+'»':title}</h1><span>${fa(rows.length)} محصول</span></div>
    <div class="browse">
      <form class="filters box" id="filters" aria-label="فیلترهای محصولات">
        <div class="row"><strong>فیلترها</strong><a href="${reset}">حذف همه</a></div>
        ${field('q','نام یا کد محصول',get('q'),'search','maxlength="80"')}
        ${categories.some(c=>c.key===id)?'<a href="#products/all">تغییر دسته در همه محصولات</a>':select('key','دسته‌بندی',categories.map(c=>[c.key,c.title]))}
        ${range('min','max','قیمت (تومان)')}${range('from','to','وزن (گرم)')}
        <div class="pair">${select('color','رنگ طلا',['زرد','رزگلد','سفید'].map(c=>[c,c]))}
          ${select('karat','عیار',[['18','۱۸ عیار']])}</div>
        ${sizes.length?select('size','سایز حلقه یا طول به سانتی‌متر',sizes.map(n=>[String(n),fa(n)])):''}
        ${flags.map(([key,label])=>`<label class="tick"><input type="checkbox" name="${key}" ${get(key)?'checked':''}>${label}</label>`).join('')}
        <div class="apply-row"><button type="button" class="collapse" data-filter>بستن</button><button class="primary">اعمال فیلترها</button></div>
      </form>
      <div class="results">
        <div class="row sorting">
          <button data-filter aria-controls="filters" aria-expanded="false">${icon('filter')} فیلتر ${filters.length?fa(filters.length):''}</button>
          <select aria-label="مرتب‌سازی" id="sort">${options([['','ترتیب پیش‌فرض'],['popular','پرفروش‌ترین'],['latest','جدیدترین'],['cheap','ارزان‌ترین'],['expensive','گران‌ترین'],['light','سبک‌ترین'],['heavy','سنگین‌ترین'],['fee','کم‌اجرت‌ترین'],['discount','بیشترین تخفیف']],order)}</select>
          ${filters.length?`<a href="${reset}">حذف فیلترها</a>`:''}
        </div>
        ${rows.length?`<div class="catalog">${rows.map(card).join('')}</div>`:`<div class="empty">محصولی با این مشخصات پیدا نشد.<br><a href="${reset}">حذف فیلترها</a></div>`}
      </div>
    </div>`;
}
function productPage(p){
  const c=itemCategory(p);
  const attributes=[
    ['کد محصول','<bdi>'+p.id+'</bdi>'],['وزن',fa(p.weight)+' گرم'],['عیار',fa(p.karat)],
    ['رنگ طلا',p.color],['اجرت ساخت',p.fee?fa(p.fee)+' درصد':'بدون اجرت']
  ];
  if(p.size)attributes.push(['ring','wedding'].includes(p.key)?['سایز حلقه',fa(p.size)]:['طول',fa(p.size)+' سانتی‌متر']);
  return crumb(p.name,`<a href="#products/${p.key}">${c.title}</a>${icon('left',14)}`)+
    `<div class="detail ${p.key}">
      <product-gallery data-id="${p.id}"></product-gallery>
      <div class="item-info"><h1>${p.name}</h1>
      <div class="buy-line">${cost(p)}
      ${p.available?`<button class="primary" data-add="${p.id}">${icon('bag')}افزودن به سبد خرید</button>`:'<strong>ناموجود</strong>'}
      </div>
      <dl class="specs">
        ${attributes.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}
      </dl>
      <p class="note">وزن و قیمت این مدل برای خرید آزمایشی است.</p>
      <a class="text-btn" href="#products/${p.key}">همه مدل‌های ${c.title} ${icon('arrow',17)}</a>
      </div></div><h2>مدل‌های مشابه</h2><div class="catalog">${lists[p.key][1].filter(x=>x!==p).slice(0,4).map(card).join('')}</div>`;
}

const demo='<p class="demo">خرید آزمایشی است. اطلاعات فرضی وارد کنید. مبلغی از حساب شما کسر نمی‌شود.</p>';
const money = v=>fa(v)+' تومان';
const cartItems = ()=>[...cart].map(([key,qty])=>({product:byId(key),qty}));
function amount(items){
  return items.reduce((sum,{product,qty})=>sum+product.total*qty,0);
}
function summary(items,delivery=0){
  const subtotal=amount(items);
  const saving=items.reduce((sum,{product,qty})=>sum+(product.price-product.total)*qty,0);
  return `<div class="summary">
    <p class="row">قیمت کالاها <span>${money(subtotal+saving)}</span></p>
    ${saving?`<p class="row">تخفیف <span>${money(saving)}</span></p>`:''}
    <p class="row">هزینه ارسال <span id="delivery">${delivery?money(delivery):'رایگان'}</span></p>
    <p class="row">مبلغ نهایی <b id="total">${money(subtotal+delivery)}</b></p>
  </div>`;
}
function lineItems(items,edit=false){
  return items.map(({product:p,qty})=>`<div class="cart-row">
    <a class="row" href="#product/${p.id}">${image(p.pic)}
      <span>${p.name}<small>${fa(p.weight)} گرم · ${p.color} ${p.size?(['ring','wedding'].includes(p.key)?' · سایز '+fa(p.size):' · '+fa(p.size)+' سانتی‌متر'):''}</small></span></a>
    ${edit?`<div class="qty row">
      <button data-add="${p.id}" aria-label="افزایش تعداد">${icon('plus',15)}</button>
      ${fa(qty)}<button data-minus="${p.id}" aria-label="کاهش تعداد">${icon('minus',15)}</button>
      <button data-delete="${p.id}" aria-label="حذف کالا">${icon('close',16)}</button></div>`:'× '+fa(qty)}
    <b>${money(p.total*qty)}</b></div>`).join('');
}
function basket(){
  const items=cartItems();
  if(!items.length)return blank('سبد خرید شما خالی است');
  const valid=items.every(item=>item.product.available);
  return `<div class="purchase"><section>${lineItems(items,true)}</section>
    <aside class="box">${summary(items)}${valid?'<a class="primary" href="#checkout">ادامه خرید و ثبت سفارش '+icon('arrow')+'</a>':'لطفاً کالاهای ناموجود را حذف کنید.'}</aside></div>`;
}
function buyerFields(){
  return field('first','نام',profile.first,'text','required maxlength="40" pattern=".*\\S.*"')+
    field('last','نام خانوادگی',profile.last,'text','required maxlength="55" pattern=".*\\S.*"')+
    field('phone','شماره همراه',profile.phone,'tel','dir="ltr" required placeholder="09120000000" pattern="[0۰][9۹][0-9۰-۹]{9}"');
}
function addressFields(){
  return field('city','شهر',profile.city,'text','maxlength="60" pattern=".*\\S.*"')+
    field('postal','کد پستی',profile.postal,'tel','dir="ltr" pattern="[۰-۹0-9]{10}" placeholder="۱۰ رقم"')+
    `<label class="full">نشانی گیرنده<textarea name="address" minlength="8" maxlength="400" rows="3">${escapeText(profile.address)}</textarea></label>`;
}
const deliveryFee=150000;
function checkout(){
  const items=cartItems();
  if(!items.length||items.some(x=>!x.product.available))return basket();
  return demo+`<form id="checkout" class="purchase">
    <section class="box">
      <h2>مشخصات گیرنده</h2><div class="fields">${buyerFields()}</div>
      <h2>شیوهٔ تحویل</h2>
      <label class="tick"><input type="radio" name="method" value="send" checked>ارسال به نشانی · ${money(deliveryFee)}</label>
      <label class="tick"><input type="radio" name="method" value="pickup">تحویل از گالری · رایگان</label>
      <div class="fields" id="destination">${addressFields()}</div>
    </section>
    <aside class="box"><h2>مرور سفارش</h2>${lineItems(items)}${summary(items,deliveryFee)}
      <button class="primary">پرداخت آزمایشی و ثبت سفارش</button>
      <a class="text-btn" href="#cart">ویرایش سبد خرید</a></aside></form>`;
}
function saveLocal(key,data){
  try{
    localStorage.setItem('86.'+key,JSON.stringify(data));
    return true;
  }catch{
    notify('ذخیره‌سازی در مرورگر انجام نشد');
    return false;
  }
}
function submitOrder(data){
  if(route!=='checkout'||!cart.size || [...cart.keys()].some(key=>!byId(key).available))return;
  const items=[...cart];
  const order={code:'86-'+Date.now().toString().slice(-9),items,time:Date.now(),state:'paid',buyer:data,
    delivery:data.method==='send'?deliveryFee:0};
  if(!saveLocal('orders',[order,...orders]))return;
  orders.unshift(order);
  cart.clear();
  sync();
  go('order/'+order.code);
}
const accountTabs=[['account','اطلاعات حساب'],['orders','سفارش‌های من'],['addresses','نشانی من'],['saved','علاقه‌مندی‌ها']];
function orderHistory(){
  const status=params.get('status')||'', days=Number(params.get('days'))||0;
  const query=params.get('code')||'';
  const visible=orders.filter(o=>(!status||status===o.state)&&(!days||Date.now()-o.time<=days*86400000)&&normalize(o.code).includes(normalize(query)));
  return `<form id="history" class="fields">
    ${field('code','شماره سفارش',query,'search')}
    <label>وضعیت<select name="status">${options([['','همه'],['paid','پرداخت آزمایشی'],['cancelled','لغو شده']],status)}</select></label>
    <label>زمان<select name="days">${options([['','همه زمان‌ها'],['7','۷ روز گذشته'],['30','۳۰ روز گذشته'],['90','۳ ماه گذشته'],['365','یک سال گذشته']],String(days))}</select></label>
    <button class="primary">جستجو</button></form>
    ${visible.map(o=>`<a class="order-line" href="#order/${o.code}">
      <span>سفارش <bdi>${o.code}</bdi><small>${new Date(o.time).toLocaleDateString('fa-IR')}</small></span>
      <span>${o.state==='paid'?'پرداخت آزمایشی':'لغو شده'}<small>${money(amount(orderItems(o))+o.delivery)}</small></span>${icon('left')}</a>`).join('') || '<p class="empty">سفارشی برای نمایش وجود ندارد.</p>'}`;
}
function orderItems(order){
  return order.items.map(([key,qty])=>({product:byId(key),qty}));
}
function orderView(order){
  const buyer=order.buyer;
  const items=orderItems(order);
  return `<h2>${order.state==='paid'?'سفارش آزمایشی ثبت شد':'سفارش لغو شد'}</h2>
    <p>کد پیگیری <bdi>${order.code}</bdi> · ${new Date(order.time).toLocaleString('fa-IR')}</p>
    <p>${escapeText(buyer.first+' '+buyer.last)} · ${buyer.method==='pickup'?'تحویل حضوری':escapeText(buyer.city+'، '+buyer.address)}</p>
    ${lineItems(items)}${summary(items,order.delivery)}
    <div class="choices"><a href="#orders">همه سفارش‌ها</a>
    ${order.state==='paid'?'<button data-cancel>لغو سفارش آزمایشی</button>':''}</div>`;
}
function accountView(){
  let content;
  if(route==='orders') content=orderHistory();
  if(route==='order') content=orderView(orders.find(o=>o.code===id));
  if(route==='account'||route==='addresses'){
    const personal=route==='account';
    content=demo+`<form class="fields" id="personal">${personal?buyerFields()+
      field('birthday','تاریخ تولد شمسی',profile.birthday,'text','placeholder="۱۳۷۰/۰۱/۰۱" maxlength="10"')+
      '<label>جنسیت<select name="gender">'+options([['','انتخاب کنید'],['f','زن'],['m','مرد']],profile.gender)+'</select></label>':addressFields()}
      <button class="primary">ذخیره تغییرات</button></form>`;
  }
  if(route==='saved') content=saved.size?'<div class="catalog">'+[...saved].map(key=>card(byId(key))).join('')+'</div>':blank('هنوز مدلی را به علاقه‌مندی‌ها اضافه نکرده‌اید.');
  const current=route==='order'?'orders':route;
  return `<div class="account-grid">
    <aside class="box"><strong>${icon('user',24)} ${escapeText(profile.first||'حساب من')}</strong>
      <div class="tabs">${accountTabs.map(([key,label])=>`<a class="${current===key?'selected':''}" href="#${key}">${label}</a>`).join('')}</div>
    </aside>
    <section class="box"><h1>${accountTabs.find(([key])=>key===current)[1]}</h1>${content}</section>
  </div>`;
}

function renderPage(){
  const titles={
    categories:'دسته‌بندی محصولات',cart:'سبد خرید',checkout:'تکمیل خرید',
    saved:'علاقه‌مندی‌ها',account:'حساب کاربری',addresses:'نشانی من',
    order:'جزئیات سفارش',orders:'سفارش‌های من',magazine:'مجله ۸۶'
  };
  if(route==='products')return catalogue();
  if(route==='product'&&byId(id))return productPage(byId(id));
  if(route==='order'&&!orders.some(o=>o.code===id))return blank('سفارش در این مرورگر پیدا نشد.');
  if(route==='order'||accountTabs.some(([key])=>key===route))return accountView();
  if(route==='article'&&/^\d+$/.test(id)&&articles[id]){
    const [pic,title,...paragraphs]=articles[id];
    return `<article class="reading">${crumb('مجله ۸۶')}<h1>${title}</h1>${image(pic,title,'cover')}${paragraphs.map(p=>'<p>'+p+'</p>').join('')}<a class="text-btn" href="#magazine">همهٔ مقالات ${icon('arrow')}</a></article>`;
  }
  if(Object.hasOwn(information,route)){
    const [title,heading,...body]=information[route];
    return `<section class="reading">${crumb(title)}<h1>${heading}</h1>
      ${image(route==='about'?'zg19_2':'zg127_1','','cover')}
      ${body.map(p=>'<p>'+p+'</p>').join('')}
      <div class="choices"><a class="primary" href="https://www.instagram.com/86.gold/" target="_blank" rel="noopener">${icon('instagram')} 86.gold</a>
      <a href="#orders">پیگیری سفارش</a><a href="#faq">سوالات متداول</a></div></section>`;
  }
  const heading=titles[route];
  if(!Object.hasOwn(titles,route))return blank('این صفحه پیدا نشد.');
  let html='';
  switch(route){
    case 'cart': html=basket();break;
    case 'checkout': html=checkout();break;
    case 'categories':
      html='<div class="cat-items">'+$('.categories .cat-items').innerHTML+'</div><div class="choices">'+
        navItems([['products/all','همه محصولات'],['free','بدون اجرت'],['deals','تخفیف‌های ویژه'],['popular','پرفروش‌ترین‌ها']])+'</div>';
      break;
    case 'magazine': html='<div class="article-list">'+$('.blog .track').innerHTML+'</div>';break;
  }
  return crumb(heading)+'<h1>'+heading+'</h1>'+html;
}
function go(path){
  scrollPositions.delete(path);
  if(location.hash==='#'+path)render();
  else location.hash=path;
}
const shortcuts={latest:'products/latest',deals:'products/deals',free:'products/free',popular:'products/popular'};
const scrollPositions=new Map();
let currentHash='';
history.scrollRestoration='manual';
function render(){
  const hash=location.hash.slice(1)||'top';
  const [path,query]=hash.split('?');
  [route,id='']= (Object.hasOwn(shortcuts,path)?shortcuts[path]:path).split('/');
  params=new URLSearchParams(query);
  if(['search','up','main'].includes(route))route='top';
  closeMenus();
  $('dialog[open]',page)?.close();
  home.hidden=!['top','faq'].includes(route);
  page.hidden=!home.hidden;
  if(!page.hidden){
    page.innerHTML=renderPage();
    linkButtons(page);
  }else page.replaceChildren();
  document.title=page.hidden?'طلا و جواهر ۸۶ | گالری آنلاین':( $('h1',page)?.textContent||'فروشگاه')+' | طلا و جواهر ۸۶';
  sync();
  if(route==='checkout'||route==='addresses')changeDelivery();
  input.value=params.get('q')||'';
  currentHash=hash;
  const inAccount=accountTabs.some(([key])=>key===route)||route==='order';
  const activeTab=page.hidden?'top':inAccount?'account':route;
  $$('#mobile-nav a,.shop-tabs a,nav>a').forEach(a=>a.classList.toggle('selected',a.hash==='#'+activeTab||a.hash==='#'+path));
  if(route==='faq')$('#faq').scrollIntoView({behavior:'instant'});
  else window.scrollTo({top:scrollPositions.get(hash)||0,behavior:'instant'});
  if(path==='search')input.focus();
  if(path==='main')$('#main').focus();
  if(route==='faq')$('.faq summary').focus({preventScroll:true});
}
function changeDelivery(){
  const destination=$('#destination');
  if(destination){
    const pickup=$('[value="pickup"]').checked;
    destination.hidden=pickup;
    const delivery=pickup?0:deliveryFee;
    $('#delivery').textContent=delivery?money(delivery):'رایگان';
    $('#total').textContent=money(amount(cartItems())+delivery);
  }
  $$('#destination :is(input,textarea),#personal :is([name=city],[name=postal],textarea)').forEach(el=>{
    el.disabled=!!destination?.hidden;
    el.required=!el.disabled;
  });
}
function findUrl(base,data){
  const values=new URLSearchParams();
  for(const [key,value] of data)if(value.trim())values.set(key,value.trim());
  go(base+(values.size?'?'+values:''));
}
page.addEventListener('change',e=>{
  if(e.target.name==='method')changeDelivery();
  if(e.target.name==='key' && e.target.form?.id==='filters'){
    const size=$('[name=size]',e.target.form);
    if(size)size.value='';
  }
  if(e.target.id==='sort'){
    params.set('sort',e.target.value);
    findUrl('products/'+id,params);
  }
});
page.addEventListener('submit',e=>{
  e.preventDefault();
  const form=e.target;
  const data=new FormData(form);
  if(form.id==='filters'){
    for(const key of ['min','max','from','to']){
      const value=normalize(data.get(key))
        .replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d))
        .replace(/[٬,]/g,'').replace('٫','.');
      if(value && !Number.isFinite(Number(value))){
        notify('عدد را به صورت صحیح یا اعشاری وارد کنید');
        form.elements.namedItem(key).focus();
        return;
      }
      data.set(key,value);
    }
    for(const [a,b] of [['min','max'],['from','to']]){
      if(data.get(b)&&Number(data.get(a))>Number(data.get(b))){
        const lower=data.get(a);
        data.set(a,data.get(b));
        data.set(b,lower);
      }
    }
    if(location.hash.startsWith('#products/'))scrollPositions.delete(currentHash);
    data.set('sort',$('#sort').value);
    findUrl('products/'+id,data);
  }
  if(form.id==='history')findUrl('orders',data);
  if(form.id==='personal'){
    const next={...profile,...Object.fromEntries(data)};
    if(saveLocal('profile',next)){
      profile=next;
      render();
      notify('تغییرات ذخیره شد');
    }
  }
  if(form.id==='checkout'){
    const buyer=Object.fromEntries(data);
    if(buyer.method==='send' && buyer.address.trim().length<8){
      $('[name=address]').focus();
      notify('نشانی را کامل وارد کنید');
      return;
    }
    submitOrder(buyer);
  }
});
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  closeMenus();
  if($('#filters.expanded'))$('.collapse').click();
});
document.addEventListener('click',e=>{
  const button=e.target.closest('button,a');
  if(!e.target.closest('.search')||e.target.closest('.suggest'))suggest.hidden=true;
  if(!e.target.closest('.cat-menu')){menu.hidden=true;$('[data-do="cats"]').ariaExpanded='false'}
  if(!e.target.closest('.mobile-links,.mobile-menu')){mobileMenu.hidden=true;$('.mobile-menu').ariaExpanded='false'}
  if(!button||e.metaKey||e.ctrlKey||e.shiftKey)return;
  const {do:action,like,add,minus,delete:remove}=button.dataset;
  if(action==='menu'||action==='cats'){
    const panel=action==='cats'?menu:mobileMenu;
    panel.hidden=!panel.hidden;
    button.ariaExpanded=String(!panel.hidden);
  }
  if(button.hash && button.origin===location.origin){
    closeMenus();
    if(button.hash==='#faq' && route==='faq'){
      e.preventDefault();
      $('#faq').scrollIntoView();
    }else if(button.hash==='#up'){
      e.preventDefault();
      window.scrollTo({top:0,behavior:'smooth'});
    }else if(button.hash==='#search'){
      e.preventDefault();
      input.focus();
      autoComplete();
    }else if(button.hash===location.hash){
      e.preventDefault();
      window.scrollTo({top:0,behavior:'smooth'});
    }else{
      scrollPositions.set(currentHash,scrollY);
      scrollPositions.delete(button.hash.slice(1));
    }
  }
  if(like){
    if(saved.has(like))saved.delete(like);else saved.add(like);
    sync();
    if(route==='saved')render();
  }
  if(add||minus||remove){
    const key=add||minus||remove;
    if(!byId(key)?.available&&add)return;
    const n=(cart.get(key)||0)+(add?1:-1);
    if(remove||n<=0)cart.delete(key);else cart.set(key,n);
    sync();
    if(route==='cart')render();
    else go('cart');
  }
  if(button.hasAttribute('data-filter')){
    const form=$('#filters');
    const expanded=form.classList.toggle('expanded');
    $('.sorting [data-filter]').setAttribute('aria-expanded',String(expanded));
    if(form.classList.contains('expanded'))form.scrollIntoView({behavior:'instant',block:'start'});
    else $('.sorting').scrollIntoView({behavior:'instant',block:'start'});
  }
  if(button.hasAttribute('data-cancel')){
    const order=orders.find(o=>o.code===id);
    order.state='cancelled';
    if(saveLocal('orders',orders))render();
    else order.state='paid';
  }
});
window.addEventListener('hashchange',render);
render();

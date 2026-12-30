// The gallery is mounted only on product routes. All views share the same selection.
function productViews(product) {
  const {pic,key}=product;
  if(key==='coin'){
    const src='images/'+pic+'.webp';
    return [{src,label:'بسته‌بندی'},{src:'images/gallery/'+pic+'.webp',label:'نمای نزدیک سکه'}];
  }
  const count=['g64','a0','a69','a33'].includes(pic)?2:3;
  return Array.from({length:count},(_,i)=>({
    src:'images/gallery/'+pic+'-'+i+'.webp',
    label:i?'نمای '+fa(i+1):'نمای اصلی',
    studio:!i
  }));
}

class ProductGallery extends HTMLElement {
  connectedCallback(){
    const product=byId(this.dataset.id);
    const views=productViews(product);
    const count=views.length;
    const label=i=>product.name+'، '+views[i].label;
    const controls=`
      <button class="photo-prev" data-turn="-1" aria-label="عکس قبلی">${icon('right',19)}</button>
      <button class="photo-next" data-turn="1" aria-label="عکس بعدی">${icon('left',19)}</button>`;
    const previews=views.map((view,i)=>`
      <button data-photo="${i}" aria-label="${label(i)}" aria-pressed="${!i}">
        <img alt="" src="${view.src}" draggable="false">
      </button>`).join('');
    this.innerHTML=`
      <div class="photo-stage">
        <button class="photo-open" aria-label="بزرگ‌نمایی عکس ${product.name}" aria-haspopup="dialog">
          <img alt="${label(0)}" src="${views[0].src}" draggable="false" fetchpriority="high">
          <span>${icon('zoom',18)} بزرگ‌نمایی</span>
        </button>
        ${favorite(product)}${controls}
      </div>
      <div class="thumbs">${previews}</div>
      <dialog class="viewer" aria-label="گالری ${product.name}">
        <div class="viewer-bar">
          <button data-dismiss aria-label="بستن گالری" autofocus>${icon('close',24)}</button>
          <strong>${product.name}</strong><bdi aria-live="polite"></bdi>
        </div>
        <div class="lens">
          <div class="surface"><img draggable="false" alt=""></div>
          ${controls}
        </div>
        <div class="zoom-tools">
          <button data-zoom="out" aria-label="کوچک‌نمایی">${icon('minus')}</button>
          <button data-zoom="reset" aria-label="بازگشت به اندازهٔ اولیه"></button>
          <button data-zoom="in" aria-label="بزرگ‌نمایی">${icon('plus')}</button>
        </div>
        <div class="thumbs">${previews}</div>
      </dialog>`;

    const dialog=$('.viewer',this);
    const opener=$('.photo-open',this);
    const stage=$('.surface',dialog);
    const large=$('img',stage);
    const preview=$('img',opener);
    let current=0,zoom=1,x=0,y=0;
    let start,swiped=false;
    const limit=(v,bound)=>Math.max(-bound,Math.min(v,bound));

    function paint(){
      const width=stage.clientWidth, height=stage.clientHeight;
      const ratio=Math.min(width/large.naturalWidth,height/large.naturalHeight);
      const fitWidth=large.naturalWidth*ratio||width;
      const fitHeight=large.naturalHeight*ratio||height;
      x=limit(x,Math.max(0,fitWidth*zoom-width)/2);
      y=limit(y,Math.max(0,fitHeight*zoom-height)/2);
      large.style.transform=`translate(${x}px,${y}px) scale(${zoom})`;
      stage.classList.toggle('magnified',zoom>1);
      $('[data-zoom="reset"]',dialog).textContent=fa(Math.round(100*zoom))+'٪';
      $('[data-zoom="out"]',dialog).disabled=zoom<=1;
      $('[data-zoom="in"]',dialog).disabled=zoom>=5;
    }
    function scaleAt(value,point,previous=point){
      const box=stage.getBoundingClientRect();
      const cx=box.left+box.width/2,cy=box.top+box.height/2;
      point??={x:cx,y:cy};
      previous??=point;
      const next=Math.max(1,Math.min(value,5));
      // Keep the detail under the cursor or the midpoint of the two fingers.
      x=point.x-cx-(previous.x-cx-x)*next/zoom;
      y=point.y-cy-(previous.y-cy-y)*next/zoom;
      zoom=next;
      paint();
    }
    const show=i=>{
      current=(i+count)%count;
      const view=views[current];
      for(const img of [preview,large]){
        if(img.getAttribute('src')!==view.src)img.src=view.src;
        img.alt=label(current);
        img.classList.toggle('studio',!!view.studio);
      }
      $$('[data-photo]',this).forEach(btn=>btn.setAttribute('aria-pressed',+btn.dataset.photo===current));
      $('bdi',dialog).textContent=fa(current+1)+' / '+fa(count);
      zoom=1;
      x=y=0;
      paint();
    };
    large.onload=paint;
    show(0);
    this.onclick=e=>{
      const btn=e.target.closest('button');
      if(!btn)return;
      if(btn===opener){
        if(swiped && e.detail){swiped=false;return}
        dialog.showModal();
        paint();
      }else if(btn.hasAttribute('data-dismiss'))dialog.close();
      else if(btn.dataset.turn)show(current+Number(btn.dataset.turn));
      else if(btn.hasAttribute('data-photo'))show(Number(btn.dataset.photo));
      else if(btn.dataset.zoom){
        const scale={reset:1,in:zoom*1.5,out:zoom/1.5};
        scaleAt(scale[btn.dataset.zoom]);
      }
    };
    // Some mobile browsers suppress the next synthetic click after a pinch or drag.
    this.addEventListener('touchend',event=>{
      const control=event.target.closest('button');
      if(!control||control.disabled||event.touches.length||!event.cancelable)return;
      if(control===opener && swiped){
        event.preventDefault();
        swiped=false;
        return;
      }
      const touch=event.changedTouches[0];
      if(!control.contains(document.elementFromPoint(touch.clientX,touch.clientY)))return;
      event.preventDefault();
      control.click();
    },{passive:false});
    this.onkeydown=e=>{
      if(e.key==='ArrowRight')show(current-1);
      if(e.key==='ArrowLeft')show(current+1);
      if(dialog.open && (e.key==='+'||e.key==='-'))scaleAt(zoom*(e.key==='+'?1.5:1/1.5));
    };
    dialog.onclose=()=>show(current);
    stage.onwheel=e=>{
      e.preventDefault();
      scaleAt(zoom*Math.exp(-e.deltaY*.002),e);
    };
    this.resize=new ResizeObserver(()=>{if(dialog.open)paint()});
    this.resize.observe(stage);
    wireGestures(stage,{
      zoomed:()=>zoom>1,
      tap:point=>scaleAt(zoom>1?1:2.5,point),
      pan:(from,to)=>scaleAt(zoom,to,from),
      pinch:(ratio,from,to)=>scaleAt(zoom*ratio,to,from),
      swipe:delta=>show(current+delta)
    });
    opener.onpointerdown=e=>{
      if(e.button!==0)return;
      start=e;
      swiped=false;
      opener.setPointerCapture(e.pointerId);
    };
    opener.onpointerup=e=>{
      if(!start)return;
      const dx=e.x-start.x;
      if(Math.abs(dx)>35 && Math.abs(dx)>Math.abs(e.y-start.y)){
        show(current+Math.sign(dx));
        swiped=true;
      }
      start=null;
    };
    opener.onpointercancel=()=>start=null;
  }
  disconnectedCallback(){
    this.resize.disconnect();
  }
}

function wireGestures(stage,actions){
  const fingers=new Map();
  let tapStart;
  function geometry(){
    const [a,b]=fingers.values();
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,distance:Math.hypot(a.x-b.x,a.y-b.y)};
  }
  stage.onpointerdown=e=>{
    if(e.button!==0)return;
    stage.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId,e);
    tapStart=fingers.size===1?e:null;
  };
  stage.onpointermove=e=>{
    const last=fingers.get(e.pointerId);
    if(!last)return;
    const before=fingers.size===2?geometry():null;
    fingers.set(e.pointerId,e);
    if(before?.distance){
      const after=geometry();
      actions.pinch(after.distance/before.distance,before,after);
    }else if(fingers.size===1 && actions.zoomed()){
      actions.pan(last,e);
    }
  };
  stage.onpointerup=e=>{
    fingers.delete(e.pointerId);
    if(!tapStart)return;
    const dx=e.x-tapStart.x,dy=e.y-tapStart.y;
    tapStart=null;
    if(Math.hypot(dx,dy)<8)actions.tap(e);
    else if(!actions.zoomed() && Math.abs(dx)>35 && Math.abs(dx)>Math.abs(dy))actions.swipe(Math.sign(dx));
  };
  stage.onpointercancel=e=>{
    fingers.delete(e.pointerId);
    tapStart=null;
  };
}
customElements.define('product-gallery',ProductGallery);

// Segmented control: slides the white thumb under the chosen button and calls pick(value).
function segment(el,pick){
  const t=document.createElement('i'),bs=[...el.querySelectorAll('button')];el.prepend(t);
  const move=()=>{const b=bs.find(b=>b.getAttribute('aria-pressed')==='true');t.style.width=b.offsetWidth+'px';t.style.transform=`translateX(${b.offsetLeft}px)`};
  let live=false;t.style.transition='none';
  const set=v=>{bs.forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));move();pick(v)};
  bs.forEach(b=>b.onclick=()=>{if(!live){live=true;t.offsetWidth;t.style.transition=''}set(b.dataset.v)});new ResizeObserver(move).observe(el);move();return set}

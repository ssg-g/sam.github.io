// Minimal audio toggle (optional)
let audioOn = false;
const soundToggle = document.getElementById('soundToggle');
if (soundToggle) soundToggle.addEventListener('click', () => {
  audioOn = !audioOn;
  soundToggle.textContent = audioOn ? 'Sound On' : 'Sound Off';
  soundToggle.setAttribute('aria-pressed', String(audioOn));
});

// Smooth scroll/open
document.querySelectorAll('.cta[data-target]').forEach(btn=>{
  btn.addEventListener('click', e=>{
    const t = document.querySelector(btn.dataset.target);
    if (t) t.scrollIntoView({behavior:'smooth', block:'start'});
  });
});

// Chapter navigation + Flip reveal
const spines = document.getElementById('spines');
const pages = document.querySelectorAll('.page');
let current = document.getElementById('prologue');
current.classList.add('active');

spines.addEventListener('click', e=>{
  const spine = e.target.closest('.spine'); if (!spine) return;
  const id = spine.dataset.chapter;
  const page = document.getElementById(id);
  if (!page) return;
  if (page.dataset.locked === 'true') { pulseLocked(spine); return; }
  switchTo(page);
});
function switchTo(next){
  const state = Flip.getState('.page.active');
  current.classList.remove('active');
  next.classList.add('active');
  current = next;
  Flip.from(state, {duration:.6, ease:'power2.inOut', absolute:true});
}

// Pulse locked
function pulseLocked(el){
  gsap.fromTo(el, {scale:1}, {scale:1.04, yoyo:true, repeat:1, duration:.12, ease:'power1.inOut'});
}

// Prologue puzzle (acrostic RAVEN)
document.querySelector('[data-action="check-prologue"]').addEventListener('click', ()=>{
  const val = document.getElementById('prologue-code').value.trim().toUpperCase();
  if (val === 'RAVEN') {
    unlock('herworld');
    confetti();
  } else toast('Almost—look at the first letters.');
});

// Her World cipher (A1Z26 → RAIN)
document.querySelector('[data-action="check-herworld"]').addEventListener('click', ()=>{
  const val = document.getElementById('herworld-code').value.trim().toUpperCase();
  if (val === 'RAIN') {
    unlock('moments');
    confetti();
  } else toast('Try A=1, B=2…');
});

// Letters Caesar +3 (BPLORJXH → EPILOGUE)
document.querySelector('[data-action="check-letters"]').addEventListener('click', ()=>{
  const val = document.getElementById('letters-code').value.trim().toUpperCase();
  if (val === 'EPILOGUE') {
    unlock('map');
    confetti();
  } else toast('Shift each letter forward by 3.');
});

// Drawer toggle
const drawerToggle = document.querySelector('.drawer-toggle');
const drawer = document.querySelector('.drawer');
drawerToggle.addEventListener('click', ()=>{
  const open = drawer.classList.toggle('open');
  drawerToggle.setAttribute('aria-expanded', String(open));
  drawer.setAttribute('aria-hidden', String(!open));
});

// Memory Map pins
document.querySelectorAll('.pin').forEach(pin=>{
  pin.addEventListener('click', ()=>{
    if (pin.dataset.key === 'firstdate') {
      unlock('letters');
      toast('A perfect beginning.');
    } else {
      toast('A sweet place, but not the first.');
    }
  });
});

// Unlock helper
function unlock(id){
  const spine = document.querySelector(`.spine[data-chapter="${id}"]`);
  const page = document.getElementById(id);
  if (!spine || !page) return;
  page.dataset.locked = 'false';
  spine.removeAttribute('aria-disabled');
  gsap.fromTo(spine, {outline:'2px solid transparent'}, {outline:'2px solid var(--wine)', duration:.4, clearProps:'all'});
}

// Toast + confetti
function toast(msg){
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  Object.assign(el.style, {position:'fixed',bottom:'20px',left:'50%',transform:'translateX(-50%)',
    background:'#14151a',color:'#fff',border:'1px solid #2a2c31',padding:'10px 14px',borderRadius:'10px',zIndex:9999});
  document.body.appendChild(el);
  setTimeout(()=>gsap.to(el,{autoAlpha:0,y:10,duration:.6,onComplete:()=>el.remove()}),1400);
}
function confetti(){
  const N = 18;
  for (let i=0;i<N;i++){
    const p = document.createElement('div');
    p.className = 'petal-confetti';
    document.body.appendChild(p);
    const x = innerWidth/2, y = innerHeight/3;
    gsap.set(p,{position:'fixed',left:x,top:y,width:8,height:12,background:'var(--wine)',borderRadius:'50% 50% 60% 60%',opacity:.9});
    gsap.to(p,{x:gsap.utils.random(-120,120), y:gsap.utils.random(80,220), rotation:gsap.utils.random(-40,40),
      autoAlpha:0, duration:gsap.utils.random(0.8,1.6), ease:'power2.out', onComplete:()=>p.remove()});
  }
}

// Petal Hunt using Draggable + hitTest
const petals = gsap.utils.toArray('.petal');
const target = document.getElementById('heart-target');
let placed = 0;

petals.forEach((el,i)=>{
  gsap.set(el,{x:20 + i*90, y:40 + (i%2)*60});
  Draggable.create(el, {
    type:'x,y', edgeResistance:0.65, inertia:true,
    onDrag:function(){
      this.hit = this.hit || false;
      if (this.hit) return;
      if (this.hitTest(target, '50%')) {
        this.hit = true;
        placed++;
        gsap.to(el,{x:target.offsetLeft + (i*10 - 20), y:target.offsetTop + (i*10 - 10), duration:.4, ease:'power2.out'});
        el.style.pointerEvents='none';
        if (placed===petals.length){
          toast('The rose is complete.');
          unlock('epilogue');
          confetti();
        }
      }
    }
  });
});
document.querySelector('[data-action="reset-petals"]').addEventListener('click', ()=>{
  placed=0;
  petals.forEach((el,i)=>{ el.style.pointerEvents='auto'; gsap.set(el,{x:20 + i*90, y:40 + (i%2)*60}); el.hit=false; });
});

// Progressive unlock defaults
unlock('prologue'); // ensure visible
// Accessibility: prefers-reduced-motion
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (reduce){
  gsap.globalTimeline.timeScale(0.7);
}

// Buttons are drawn as inline SVG, so they stay sharp at any size.
const rect = (x,y,w,h,r) => `M${x+r},${y}h${w-2*r}a${r},${r} 0 0 1 ${r},${r}v${h-2*r}a${r},${r} 0 0 1 ${-r},${r}h${2*r-w}a${r},${r} 0 0 1 ${-r},${-r}v${2*r-h}a${r},${r} 0 0 1 ${r},${-r}z`;

function gear(){
  const pts = [];
  for (let i=0;i<8;i++){
    [[-20,68],[-11,70],[-8,91],[8,91],[11,70],[20,68]].forEach(([a,r])=>{
      const t=(i*45+a-90)*Math.PI/180;
      pts.push(`${(r*Math.cos(t)).toFixed(1)},${(r*Math.sin(t)).toFixed(1)}`);
    });
  }
  return `M${pts.join('L')}Z M-45,0a45,45 0 1 0 90,0a45,45 0 1 0 -90,0z`;
}

const ICONS = {
  play:'M-51,-56C-51,-75 -32,-86 -16,-77L66,-29C82,-20 82,4 66,13L-16,60C-32,69 -51,58 -51,40Z',
  stop:rect(-64,-72,128,128,25),
  pause:rect(-64,-72,46,128,9)+rect(19,-72,46,128,9),
  menu:[-72,-24,24].map(y=>rect(-64,y,128,33,9)).join(''),
  settings:gear(),
  restart:'M-81,-37H-62C-45,-80 -4,-100 35,-89C75,-78 90,-40 86,-5C82,35 55,68 19,76C-2,80 -6,50 12,46C37,40 55,18 55,-8C54,-40 30,-62 0,-62C-18,-62 -37,-53 -46,-37H-29Q-16,-35 -22,-23L-56,37Q-64,47 -72,37L-107,-23Q-113,-36 -99,-37Z',
  close:'M-73,-63L-54,-82L-1,-29L53,-82L72,-63L19,-9L72,44L53,63L-1,10L-54,63L-73,44L-20,-9Z',
  confirm:'M-102,1L-82,-18Q-77,-22 -71,-18L-29,23L70,-76Q76,-81 82,-76L101,-57Q106,-51 101,-45L-15,71Q-29,84 -43,71L-102,13Q-107,7 -102,1Z',
  music:'M0,-69Q3,-79 13,-76L48,-62Q68,-51 65,-30L19,-48L4,39C1,57 -19,68 -39,63C-57,58 -68,42 -65,27C-61,8 -39,-1 -14,7Z'
};

// [name, icon, extra options]; order matches the artwork
const BUTTONS = [
  ['Play','play'],['Stop','stop'],['Pause','pause'],['Menu','menu'],
  ['Settings','settings'],['Restart','restart'],['Close','close'],['Confirm','confirm'],
  ['Music','music',{toggle:true}],['Round button','',{toggle:true}],['Long button','',{wide:true,toggle:true}],
  ['Music (pressed)','music',{toggle:true,on:true}],['Round button (pressed)','',{toggle:true,on:true}],['Long button (pressed)','',{wide:true,toggle:true,on:true}]
];

function draw(i, icon, wide){
  const W = wide?832:378, id='b'+i;
  const face = dy => rect(28,20+dy,W-56,322,161);
  const bubbles = `<g fill="#56788f"><circle cx="${W-163}" cy="55" r="11"/><path d="M${W-144},62q4,-13 21,-4t17,16q-3,6 -21,1t-17,-13z"/>${wide?'<circle cx="158" cy="55" r="11"/><circle cx="135" cy="61" r="7"/>':''}</g>`;
  return `<svg viewBox="0 0 ${W} 397" aria-hidden="true">
  <defs><clipPath id="${id}c"><path d="${face(0)}"/></clipPath></defs>
  <path d="${rect(0,18,W,378,189)}" fill="#6b6b6b"/>
  <g class="cap">
    <path class="ring" d="${rect(5,5,W-10,368,184)}" fill="#202e39" stroke="#fff" stroke-width="10"/>
    <g clip-path="url(#${id}c)">
      <path d="${face(0)}" fill="#56788f"/><path d="${face(16)}" fill="url(#face)"/>
      <path d="${face(0)}${face(-25)}" clip-rule="evenodd" fill-rule="evenodd" fill="#202e39" opacity=".35"/>
      <g class="down-face">
        <path d="${face(0)}" fill="#56788f"/><path d="${face(-16)}" fill="url(#face)"/>
        <path d="${face(0)}${face(25)}" fill-rule="evenodd" fill="#202e39" opacity=".35"/>
        <path d="${face(0)}${face(50)}" fill-rule="evenodd" fill="#202e39" opacity=".25"/>
      </g>
    </g>
    ${bubbles}
    ${icon?`<g transform="translate(${W/2},189)"><g class="icon"><g class="spin"><path d="${ICONS[icon]}" fill="none" stroke="#202e39" stroke-width="16" stroke-linejoin="round"/><path d="${ICONS[icon]}" fill="url(#ink)" fill-rule="evenodd"/></g></g></g>`:''}
  </g></svg>`;
}

document.body.insertAdjacentHTML('afterbegin',`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="face" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#3f586d"/><stop offset="1" stop-color="#2e414f"/></linearGradient>
<linearGradient id="ink" gradientUnits="userSpaceOnUse" x1="0" y1="-100" x2="0" y2="100"><stop offset=".46" stop-color="#fff"/><stop offset=".46" stop-color="#d9d9d9"/></linearGradient></defs></svg>`);

let audio, muted = false;
function click(){
  if (muted) return;
  try{
    audio = audio || new (window.AudioContext||window.webkitAudioContext)();
    const o=audio.createOscillator(), g=audio.createGain(), t=audio.currentTime;
    o.frequency.setValueAtTime(520,t); o.frequency.exponentialRampToValueAtTime(180,t+.08);
    g.gain.setValueAtTime(.2,t); g.gain.exponentialRampToValueAtTime(.001,t+.1);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t+.1);
  }catch(e){}
}

const board=document.getElementById('board'), status=document.getElementById('status');
const playback=[];
BUTTONS.forEach(([name,icon,opt={}],i)=>{
  const b=document.createElement('button');
  b.type='button'; b.className='btn'+(opt.wide?' wide':'');
  b.setAttribute('aria-label',name.replace(' (pressed)',''));
  if(opt.toggle) b.setAttribute('aria-pressed',!!opt.on);
  b.innerHTML=draw(i,icon,opt.wide);
  board.appendChild(b);
  if(['play','stop','pause'].includes(icon)) playback.push(b);

  const hold=()=>b.classList.add('held'), release=()=>b.classList.remove('held');
  b.addEventListener('pointerdown',hold);
  ['pointerup','pointerleave','pointercancel','blur','keyup'].forEach(e=>b.addEventListener(e,release));
  b.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter')hold()});

  let turns=0;
  b.addEventListener('click',()=>{
    let msg=name.replace(' (pressed)','')+' clicked';
    if(opt.toggle){
      const on=b.getAttribute('aria-pressed')!=='true';
      b.setAttribute('aria-pressed',on);
      msg=name.replace(' (pressed)','')+(on?' pressed in':' released');
      if(name==='Music'){ muted=on; msg=on?'Click sound off':'Click sound on'; }
    }
    if(playback.includes(b)) playback.forEach(p=>p.classList.toggle('selected',p===b));
    if(icon==='settings'||icon==='restart'){
      turns+=icon==='restart'?-360:180;
      b.querySelector('.spin').style.transform=`rotate(${turns}deg)`;
    }
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    status.textContent=msg; click();
  });
});

const canvas = document.querySelector('canvas'), ctx = canvas.getContext('2d');
const control = document.querySelector('.field button');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const {sin,cos,PI} = Math;
let seed=41;
function rand(){ seed=seed*16807%2147483647; return seed/2147483647 }
// Each strand follows a slightly different inclined orbit.
const colors = getComputedStyle(document.documentElement);
const ink = colors.getPropertyValue('--ink').trim();
const blue = colors.getPropertyValue('--blue').trim();
const dust = Array.from({length:45000}, (_,i)=>{
  const angle = rand()*2*PI;
  const band = (i%38)/37;
  const scatter = rand()**5;
  const offset = band + (rand()-.5)*(.002 + .59*scatter);
  const extent = .255 + offset*.692;
  const lift = (rand()-.5) * (.001 + .68*scatter);
  const alpha = (.42 + rand()*.58)*(1-.72*scatter);
  return {angle, extent, lift, alpha, size: .63 + rand()*.84};
});
dust.sort((a,b)=>b.extent-a.extent);
let size,paused=motion.matches,visible=false,frame,last=0,time=0;
function draw(){
  ctx.clearRect(-1000,-1000,2000,2000);
  let inner = false;
  ctx.fillStyle = ink;
  for (const p of dust){
    const {angle,extent,lift,alpha,size} = p;
    if(!inner && extent<.55){inner=true;ctx.fillStyle=blue}
    const t = angle + time/(.4+extent);
    const phase = 7.7*extent + t - time*.32;
    const wave = sin(2*phase);
    const r = extent * (1 + .064*wave);
    const x = r*cos(t);
    const y = r*sin(t);
    const z = lift + .17*wave * (1-extent*.45);
    ctx.globalAlpha = alpha * (.80+.19*cos(t+1));
    ctx.fillRect(x*390,(y*.68+z*.86)*390, size, size);
  }
}
function loop(now){
  if(now-last>48){time+=Math.min(now-last,70)*.000105;last=now;draw()}
  frame=requestAnimationFrame(loop);
}
function update(){
  cancelAnimationFrame(frame);
  control.classList.toggle('paused',paused);
  control.setAttribute('aria-label',paused?'Play animation':'Pause animation');
  if(visible&&!paused)frame=requestAnimationFrame(loop);
}
new ResizeObserver(()=>{
  const ratio=Math.min(devicePixelRatio,2);
  canvas.width=canvas.clientWidth*ratio;canvas.height=canvas.clientHeight*ratio;
  size=Math.min(canvas.width/930,canvas.height/830);
  ctx.translate(canvas.width*.5,canvas.height*.47);ctx.rotate(-.49);ctx.scale(size,size);
  draw();
}).observe(canvas);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(canvas);
control.hidden=false;
control.onclick=()=>{paused=!paused;update()};
motion.onchange=()=>{paused=motion.matches;update()};

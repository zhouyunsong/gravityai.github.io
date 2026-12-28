const canvas = document.querySelector('canvas'), ctx = canvas.getContext('2d');
const control = document.querySelector('.field button');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const {sin,cos,PI} = Math;
let seed=41;
function rand(){ seed=seed*16807%2147483647; return seed/2147483647 }
const dust = Array.from({length:48000},(_,i)=>{
  const a=2*PI*rand(), b=2*PI*(i%64)/64+.34*sin(3*a)+a;
  const scatter=rand()**8, r=.265+(rand()-.5)*.009+scatter*.47;
  return [a, r*cos(b), r*sin(b), rand()*1.4+.38,scatter];
});
let size,paused=motion.matches,visible=false,frame,last=0,time=0;
function draw(){
  ctx.clearRect(-1000,-1000,2000,2000);
  ctx.fillStyle='#131511';
  for(const [a,u,v,s,scatter] of dust){
    const t=a+time, k=1+.31*sin(2*t+.7)+.17*cos(3*t);
    const r=.61+u*k+.052*sin(3*t+time);
    const x=r*cos(t), y=r*sin(t), z=v*k+.105*sin(2*t-.4)+.08*cos(t);
    ctx.globalAlpha=(.86-.58*scatter)*(.78+.21*sin(t));
    ctx.fillRect(x*350,(y*.66+z*.87)*350,s,s);
  }
}
function loop(now){
  if(now-last>48){time+=Math.min(now-last,70)*.000075;last=now;draw()}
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
  ctx.translate(canvas.width*.5,canvas.height*.47);ctx.rotate(-.47);ctx.scale(size,size);
  draw();
}).observe(canvas);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(canvas);
control.hidden=false;
control.onclick=()=>{paused=!paused;update()};
motion.onchange=()=>{paused=motion.matches;update()};

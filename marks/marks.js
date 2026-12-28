const designs = [
  ['Capture', 'A graphite arc wraps around a blue G, tightening as it falls inward.'],
  ['Offset', 'A displaced blue mass pulls the opening of the G down toward it.'],
  ['Deflection', 'Two parallel paths bend beneath the weight of a sphere.'],
  ['Gravity well', 'Three contours narrow toward the bottom of a deep well.'],
  ['Lensing', 'A band of light curves around a hidden mass.'],
  ['Suspension', 'A sphere hangs just above two curved surfaces.'],
  ['Tides', 'The bands stretch toward the lower edge of a tilted sphere.'],
  ['Periapsis', 'A blue body passes close to the inside edge of its orbit.'],
  ['Convergence', 'A wide plane draws down to a single point.'],
  ['Equilibrium', 'A sphere rests above two folds that yield under its weight.']
];
const grid = document.querySelector('.grid');
const swatches = document.querySelectorAll('[data-tone]');
const idFor = index => String(index+1).padStart(2,'0');
const pathFor = index => idFor(index)+'.svg?v=3';
const raw = [];
let chosenTone = palette;

function render() {
  const index = Math.max(0, designs.findIndex((_,i) => location.hash === '#'+idFor(i)));
  const id = idFor(index);
  const pair = palettes[chosenTone];
  setColors(pair);
  for (const button of swatches) button.setAttribute('aria-pressed', button.dataset.tone===chosenTone);
  const url = i => raw[i] ? svgURL(tintMark(raw[i],pair)) : pathFor(i);
  for (const [i,button] of [...grid.children].entries()) {
    button.setAttribute('aria-pressed',i===index);
    button.querySelector('img').src = url(i);
  }
  document.querySelectorAll('header img,.display img,.sizes img').forEach(img=>img.src=url(index));
  const dark = document.querySelector('.reverse img');
  dark.src = raw[index] ? svgURL(tintMark(raw[index],['#F6F8FF',pair[2]])) : pathFor(index);
  document.querySelector('link[rel=icon]').href=url(index);
  document.querySelector('h2').textContent=id+' / '+designs[index][0];
  document.querySelector('.selection p').textContent=designs[index][1];
  document.querySelector('.colors').innerHTML=pair.slice(0,2).map(color =>
    '<span style="--a:'+color+'">'+color+'</span>').join('');
  const download=document.querySelector('#download');
  download.href=url(index);
  download.download='GravityAI-'+id+'-'+chosenTone+'.svg';
  document.querySelector('#try').href='../?mark='+id+'&tone='+chosenTone;
  history.replaceState(null,'','?tone='+chosenTone+'#'+id);
}
swatches.forEach(button=>{
  const name=button.dataset.tone;
  button.style.setProperty('--a',palettes[name][0]);
  button.style.setProperty('--b',palettes[name][1]);
  button.onclick=()=>{chosenTone=name;render()};
});
designs.forEach(([name],i)=>{
  const id=idFor(i);
  const button=document.createElement('button');
  button.setAttribute('aria-label',id+' '+name);
  button.innerHTML='<span>'+id+'</span><img alt="">';
  button.onclick=()=>{
    history.replaceState(null,'','#'+id);
    render();
  };
  grid.append(button);
});
window.addEventListener('hashchange',render);
render();
Promise.allSettled(designs.map(async (_,i)=>{raw[i]=await readMark(pathFor(i))})).then(render);

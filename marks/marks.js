const names = ['Velocity','Aperture','Slingshot','Vortex','Echo','Facet','Infall','Eclipse','Fold','Lens'];
const grid = document.querySelector('.grid');
const idFor = index => String(index+1).padStart(2,'0');

function select(index) {
  const id = idFor(index), file = id+'.svg';
  for(const [i,button] of [...grid.children].entries()) {
    button.setAttribute('aria-pressed',i===index);
  }
  document.querySelectorAll('header img,section img').forEach(img=>img.src=file);
  document.querySelector('link[rel=icon]').href=file;
  document.querySelector('h2').textContent=id+' / '+names[index];
  const download=document.querySelector('#download');
  download.href=file;
  download.download='GravityAI-'+id+'.svg';
  document.querySelector('#try').href='../?mark='+id;
  history.replaceState(null,'','#'+id);
}

names.forEach((name,i)=>{
  const id=idFor(i);
  const button=document.createElement('button');
  button.setAttribute('aria-label',id+' '+name);
  button.innerHTML='<span>'+id+'</span><img src="'+id+'.svg" alt="">';
  button.onclick=()=>select(i);
  grid.append(button);
});
function fromHash(){
  const index=names.findIndex((_,i)=>'#'+idFor(i)===location.hash);
  select(index<0?0:index);
}
window.addEventListener('hashchange',fromHash);
fromHash();

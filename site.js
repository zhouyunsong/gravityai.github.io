// A preview URL only changes the mark for this page view.
const mark = new URLSearchParams(location.search).get('mark');
if (/^(0[1-9]|10)$/.test(mark)) {
  const file = 'marks/' + mark + '.svg?v=3';
  const apply = url => {
    document.querySelectorAll('.brand img').forEach(img => img.src = url);
    document.querySelector('link[rel=icon]').href = url;
  };
  apply(file);
  setColors(palettes[palette]);
  if (palette !== 'cobalt') {
    readMark(file).then(svg => apply(svgURL(tintMark(svg, palettes[palette])))).catch(() => apply(file));
  }
  const back = document.createElement('a');
  back.className = 'preview';
  back.href = 'marks/?tone=' + palette + '#' + mark;
  back.textContent = '← All marks  /  ' + mark;
  document.body.append(back);
}

const clips = {
  cutting: ['Paper cutting', 'Real robot · 2×', 'Two robotic hands cut red paper with scissors'],
  bottle: ['Bottle uncapping', 'Real robot · 2×', 'One hand steadies a bottle while the other unscrews its cap'],
  pipette: ['Micropipetting', 'Real robot · 2×', 'A robotic hand operates a micropipette while the other holds a tube'],
  bapl: ['Fruit sorting', 'Real robot · 20×', 'The left and right hands move a pear and an orange into a bowl'],
  survey: ['Contact control', 'Simulation', 'A walking humanoid and a hand turning a ball show how contact guides motion']
};
const video = document.querySelector('video');
const choices = document.querySelector('.clips');
const projects = [...document.querySelectorAll('.projects button')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let current = 'cutting';
let autoPlayNext = !reduced.matches && !navigator.connection?.saveData;

function playClip() {
  autoPlayNext = false;
  video.play().catch(() => {}); // Browsers can require a tap. Native controls stay available.
}

function loadClip(key) {
  const [title, kind, description] = clips[key];
  current = key;
  video.parentElement.dataset.kind = key;
  video.poster = 'media/' + key + '.jpg';
  video.src = 'media/' + key + '.mp4';
  video.setAttribute('aria-label', description);
  document.querySelector('.player figcaption').textContent = title + '  /  ' + kind;
  for (const button of choices.children) {
    button.setAttribute('aria-pressed', button.dataset.clip === key);
  }
  const bounds = video.getBoundingClientRect();
  if (bounds.top < 0 || bounds.top > window.innerHeight - bounds.height * .5) {
    video.scrollIntoView({block:'center', behavior:'instant'});
  }
  playClip();
}

for (const button of choices.children) {
  button.addEventListener('click', () => loadClip(button.dataset.clip));
}
for (const button of projects) {
  button.addEventListener('click', () => {
    const mobile = matchMedia('(max-width:760px)').matches;
    const opening = mobile || button.getAttribute('aria-expanded') === 'false';
    for (const other of projects) {
      const expanded = opening && other === button;
      other.setAttribute('aria-expanded', expanded);
      document.getElementById(other.getAttribute('aria-controls')).hidden = !expanded;
    }
    if (!opening) return;
    choices.hidden = button !== projects[0];
    if (choices.hidden || !choices.querySelector('[data-clip="'+current+'"]')) {
      loadClip(button.dataset.clip);
    }
  });
}

// Start lazily, and respect a visitor who pauses with the built-in controls.
new IntersectionObserver(([entry]) => {
  if (entry.intersectionRatio >= .25 && autoPlayNext) playClip();
  if (!entry.isIntersecting && !video.paused) {
    const bounds = video.getBoundingClientRect();
    if (bounds.top < innerHeight && bounds.bottom > 0) return;
    autoPlayNext = !reduced.matches;
    video.pause();
  }
}, {threshold:[0,.25]}).observe(video);
reduced.onchange = () => {
  if (reduced.matches) {
    autoPlayNext = false;
    video.pause();
  }
};

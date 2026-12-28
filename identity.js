// The inks in the original SVGs correspond to the first pair.
const palettes = {
  cobalt: ['#252A32', '#1743A0', '#8FADFF'],
  marine: ['#555C66', '#073769', '#85C5F8'],
  indigo: ['#13161B', '#363CAB', '#ABAFFF']
};
const tone = new URLSearchParams(location.search).get('tone');
const palette = Object.hasOwn(palettes, tone) ? tone : 'cobalt';
const svgURL = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
const tintMark = (svg, [ink, blue]) => svg
  .replaceAll(palettes.cobalt[0], ink)
  .replaceAll(palettes.cobalt[1], blue);

function setColors([ink, blue]) {
  document.documentElement.style.setProperty('--ink', ink);
  document.documentElement.style.setProperty('--blue', blue);
}

async function readMark(file) {
  const response = await fetch(file);
  if (!response.ok) throw new Error(file);
  return response.text();
}

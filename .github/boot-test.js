/* Prueba de arranque: carga index.html como lo hace el WebView
   (scripts en <head>, sin ejecutar antes el body) y comprueba que
   la pantalla realmente se pinta. Falla el build si hay pantalla vacía. */
const { JSDOM } = require('jsdom');
const fs = require('fs');
const path = require('path');
const A = 'GDLearn/app/src/main/assets/';

let html = fs.readFileSync(path.join(A, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
if (!scripts.length) throw new Error('index.html no referencia ningún script');

for (const src of scripts) {
  const code = fs.readFileSync(path.join(A, src), 'utf8');
  html = html.replace('<script src="' + src + '"></script>', () => '<script>\n' + code + '\n</script>');
}

const errors = [];
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'file:///android_asset/index.html' });
dom.window.addEventListener('error', e => errors.push(e.error ? e.error.message : e.message));

const fail = m => { console.error('FALLO: ' + m); process.exit(1); };

setTimeout(() => {
  const d = dom.window.document;
  const app = d.getElementById('app');
  if (errors.length) fail('errores JS al arrancar: ' + errors.join(' | '));
  if (!app) fail('no existe #app');
  if (app.innerHTML.length < 500) fail('#app está prácticamente vacío (' + app.innerHTML.length + ' chars)');
  if (!dom.window.COURSE || dom.window.COURSE.length !== 24) fail('COURSE debería tener 24 lecciones, tiene ' + (dom.window.COURSE && dom.window.COURSE.length));
  const txt = app.textContent;
  if (!/GDScript Fácil/.test(txt)) fail('la portada no se pintó');
  if (d.getElementById('boot')) fail('el aviso de carga no se retiró');

  // navegar a una lección
  dom.window.location.hash = '#/leccion/1';
  setTimeout(() => {
    if (errors.length) fail('errores al navegar: ' + errors.join(' | '));
    if (!/Lección 1/.test(app.textContent)) fail('la lección 1 no se pintó');
    console.log('ARRANQUE OK · portada y lección 1 pintadas · ' + app.innerHTML.length + ' chars');
    process.exit(0);
  }, 300);
}, 800);

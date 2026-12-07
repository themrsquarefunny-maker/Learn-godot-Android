/* =========================================================================
   GDScript Fácil · motor de la app
   - Router por hash (#/ruta)
   - Render de lecciones (teoría línea a línea, comparativas, quiz)
   - Progreso en localStorage
   ========================================================================= */
(function () {
  'use strict';

  /* #app se busca en cada uso: este script puede cargarse desde <head>,
     cuando el <body> todavía no existe. Nunca usar un nodo capturado
     al inicio sin comprobar que no es null. */
  function root() { return document.getElementById('app'); }
  function requireRoot() { return document.getElementById('app') || document.body; }
  var LS_KEY = 'gdf.progress.v2';
  var LS_LAST = 'gdf.last.v2';

  /* ---------- almacenamiento ---------- */
  function progress() {
    try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}') || {}; }
    catch (e) { return {}; }
  }
  function saveProgress(p) {
    try { localStorage.setItem(LS_KEY, JSON.stringify(p)); } catch (e) {}
  }
  function isDone(id) { return !!progress()[id]; }
  function markDone(id, score, total) {
    var p = progress();
    p[id] = { score: score, total: total, date: Date.now() };
    saveProgress(p);
  }
  function doneCount(prefix) {
    var p = progress(), n = 0;
    for (var k in p) { if (p.hasOwnProperty(k) && k.indexOf(prefix) === 0) n++; }
    return n;
  }
  function setLast(id) { try { localStorage.setItem(LS_LAST, id); } catch (e) {} }
  function getLast() { try { return localStorage.getItem(LS_LAST) || ''; } catch (e) { return ''; } }

  /* ---------- utilidades DOM ---------- */
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }

  /* ---------- resaltado de GDScript ----------
     Resaltado ligero y seguro: se construye texto, nunca HTML del usuario. */
  var KW = ['extends', 'class_name', 'func', 'var', 'const', 'signal', 'enum', 'static', 'return',
    'if', 'elif', 'else', 'for', 'while', 'match', 'break', 'continue', 'pass', 'and', 'or', 'not',
    'in', 'is', 'as', 'null', 'true', 'false', 'await', 'super', 'self', 'assert', 'preload', 'load',
    'breakpoint', 'class', 'onready'];
  var TYPES = ['int', 'float', 'bool', 'String', 'StringName', 'Vector2', 'Vector2i', 'Vector3', 'Color',
    'Array', 'Dictionary', 'Node', 'Node2D', 'Node3D', 'PackedScene', 'Callable', 'Signal', 'Texture2D',
    'Timer', 'Tween', 'Rect2', 'Control', 'CharacterBody2D', 'Area2D', 'void'];

  function esc(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function hl(src) {
    var out = '';
    var i = 0, n = src.length;
    while (i < n) {
      var c = src[i];
      // comentario
      if (c === '#') {
        var j = src.indexOf('\n', i); if (j < 0) j = n;
        out += '<span class="cm">' + esc(src.slice(i, j)) + '</span>';
        i = j; continue;
      }
      // string
      if (c === '"' || c === "'") {
        var q = c, k = i + 1;
        while (k < n && src[k] !== q) { if (src[k] === '\\') k++; k++; }
        k = Math.min(k + 1, n);
        out += '<span class="st">' + esc(src.slice(i, k)) + '</span>';
        i = k; continue;
      }
      // anotación
      if (c === '@') {
        var m = /^@[A-Za-z_0-9]+/.exec(src.slice(i));
        if (m) { out += '<span class="an">' + esc(m[0]) + '</span>'; i += m[0].length; continue; }
      }
      // número
      if (/[0-9]/.test(c) && !/[A-Za-z_]/.test(src[i - 1] || '')) {
        var num = /^[0-9][0-9_]*(\.[0-9][0-9_]*)?([eE][+-]?[0-9]+)?/.exec(src.slice(i));
        if (num) { out += '<span class="nm">' + esc(num[0]) + '</span>'; i += num[0].length; continue; }
      }
      // identificador
      if (/[A-Za-z_]/.test(c)) {
        var w = /^[A-Za-z_][A-Za-z_0-9]*/.exec(src.slice(i))[0];
        var next = src[i + w.length] || '';
        if (KW.indexOf(w) >= 0) out += '<span class="kw">' + esc(w) + '</span>';
        else if (TYPES.indexOf(w) >= 0) out += '<span class="tp">' + esc(w) + '</span>';
        else if (next === '(') out += '<span class="fn">' + esc(w) + '</span>';
        else out += esc(w);
        i += w.length; continue;
      }
      out += esc(c); i++;
    }
    return out;
  }
  function code(src, block) {
    var pre = el('pre');
    pre.innerHTML = hl(String(src));
    return pre;
  }
  function inlineCode(html) {
    var s = el('span');
    s.innerHTML = html;
    return s;
  }
  /* Lista con texto que puede incluir <code>, <b>, <i> (contenido propio y controlado).
     Usamos innerHTML solo aquí, nunca con datos externos. */
  function htmlList(items) {
    var ul = el('ul');
    (items || []).forEach(function (x) {
      var li = document.createElement('li');
      li.innerHTML = x;
      ul.appendChild(li);
    });
    return ul;
  }

  /* ---------- cabecera / navegación ---------- */
  function topBar(title, sub, backTo) {
    var wrap = el('div', 'nav');
    if (backTo) {
      var b = el('button', 'back', '←');
      b.setAttribute('data-go', backTo);
      b.onclick = function () { go(backTo); };
      wrap.appendChild(b);
    }
    var t = el('div');
    t.appendChild(el('h1', null, title));
    if (sub) t.appendChild(el('div', 'crumb', sub));
    wrap.appendChild(t);
    return wrap;
  }
  function go(path) {
    if (location.hash === '#' + path) { render(); }
    else { location.hash = '#' + path; }
    window.scrollTo(0, 0);
  }
  function linkBtn(label, path, cls) {
    var b = el('button', 'btn ' + (cls || ''), label);
    b.onclick = function () { go(path); };
    return b;
  }

  /* ---------- secciones (partes del curso) ---------- */
  function part(id) {
    return (window.PARTS || []).filter(function (x) { return x.id === id; })[0];
  }
  function lessonsOf(partId) {
    return (window.COURSE || []).filter(function (x) { return x.part === partId; })
      .sort(function (a, b) { return a.id - b.id; });
  }
  function lessonDone(partId) {
    return lessonsOf(partId).filter(function (x) { return isDone('c' + x.id); }).length;
  }

  /* ---------- búsqueda ---------- */
  function norm(s) {
    return String(s).toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  function searchScore(item, words) {
    if (!words.length) return 0;
    var hay = norm([item.t, item.kw || '', item.sum || '', item.cat || ''].join(' '));
    var s = 0;
    words.forEach(function (w) {
      if (hay.indexOf(w) >= 0) s += (norm(item.t).indexOf(w) >= 0 ? 3 : 1);
    });
    return s;
  }

  /* =======================================================================
     VISTA: inicio
     ======================================================================= */
  function viewHome() {
    var APP = requireRoot();
    clear(APP);
    var head = el('div', 'top');
    head.appendChild(el('div', 'logo', 'GD'));
    var t = el('div');
    t.appendChild(el('h1', null, 'GDScript Fácil'));
    t.appendChild(el('p', 'sub', 'Curso de Godot 4 · teoría clara + práctica'));
    head.appendChild(t);
    APP.appendChild(head);

    var crs = window.COURSE || [];
    var done = doneCount('c');
    var infos = window.INFO || [];

    // progreso global + continuar
    var card = el('div', 'card');
    var pc = Math.round(done / Math.max(1, crs.length) * 100);
    card.appendChild(el('div', null, 'Progreso del curso: ' + done + ' de ' + crs.length + ' lecciones (' + pc + '%)'));
    var pr = el('div', 'progress'); var pi = el('i'); pi.style.width = pc + '%'; pr.appendChild(pi);
    card.appendChild(pr);
    var lastId = getLast();
    var last = crs.filter(function (x) { return 'c' + x.id === lastId; })[0];
    if (last) {
      var cont = el('button', 'btn prim', 'Continuar: ' + last.t);
      cont.onclick = function () { go('/leccion/' + last.id); };
      card.appendChild(cont);
    } else if (crs.length) {
      var next = crs.filter(function (x) { return !isDone('c' + x.id); }).sort(function (a, b) { return a.id - b.id; })[0];
      if (next) {
        var start = el('button', 'btn prim', 'Empezar: lección ' + next.id + ' · ' + next.t);
        start.onclick = function () { go('/leccion/' + next.id); };
        card.appendChild(start);
      }
    }
    APP.appendChild(card);

    // buscador
    var input = el('input', 'search');
    input.placeholder = 'Buscar: botón, señal, instanciar, match…';
    input.setAttribute('aria-label', 'Buscar');
    APP.appendChild(input);
    var hint = el('p', 'hint', 'Escribe una palabra (ej. "botón", "señal", "nodo") y se filtran las lecciones.');
    APP.appendChild(hint);

    // resultado de búsqueda unificado
    var results = el('div');
    APP.appendChild(results);

    // rejilla de acceso rápido (las 4 partes se generan solas)
    var quick = el('div', 'grid');
    var quickItems = [{ t: '📚 Curso completo', d: crs.length + ' lecciones', p: '/curso' }];
    (window.PARTS || []).forEach(function (p) {
      var n = lessonsOf(p.id).length;
      quickItems.push({ t: '📖 ' + p.t.replace('Parte ', 'Parte '), d: n + ' lecciones · ' + lessonDone(p.id) + '/' + n, p: '/parte/' + p.id });
    });
    quickItems = quickItems.concat([
      { t: '🧪 Laboratorio', d: 'Monta un juego en 6 fases', p: '/lab' },
      { t: '🎛️ ¿Qué es un nodo?', d: 'Escena, árbol y orden', p: '/info/nodos' },
      { t: '⚖️ ¿En qué nodo va el script?', d: 'Main vs función', p: '/info/main-vs-func' },
      { t: '🐞 Errores típicos', d: 'Los fallos más comunes', p: '/info/errores' },
      { t: '📱 Toque y Android', d: 'Botones, multitáctil, 60 fps', p: '/info/toque' },
      { t: '⌨️ Referencia rápida', d: 'Chuleta de GDScript', p: '/info/referencia' },
      { t: '📝 Apéndice', d: 'Ejercicios y respuestas', p: '/info/apendice' }
    ]);
    quickItems.forEach(function (q) {
      var b = el('button', 'btn');
      var tt = el('div', 't', q.t);
      b.appendChild(tt); b.appendChild(el('div', 'd', q.d));
      b.onclick = function () { go(q.p); };
      quick.appendChild(b);
    });
    APP.appendChild(quick);

    // FAQ: preguntas que todo el mundo hace al empezar
    var faq = el('div', 'card');
    faq.appendChild(el('h2', null, 'Preguntas frecuentes'));
    [
      ['¿Script en Main o en el nodo?', 'Cada nodo lleva su propio comportamiento; Main solo coordina. La lección 21 lo explica con el mismo ejemplo resuelto de las dos formas.'],
      ['¿Por qué mi @onready vale null?', 'Casi siempre es una ruta mal escrita o un nodo que no existe en la escena. Revisa la guía "Errores típicos", punto 3.'],
      ['¿Por qué 5 / 2 me da 2?', 'Son dos enteros: GDScript hace división entera. Escribe 5 / 2.0 o float(5) / 2 (lección 3).'],
      ['¿Godot 3 o Godot 4?', 'Este curso es de Godot 4.x. Si seguiste tutoriales viejos, revisa "Errores típicos": cambian onready→@onready, export→@export, connect, yield→await e instance→instantiate.'],
      ['¿Puedo aprender desde el móvil?', 'Sí: toda la teoría y la práctica están aquí. Para escribir código necesitas Godot en PC; el flujo habitual es leer aquí y probar en casa.']
    ].forEach(function (f) {
      var d = el('div');
      d.style.margin = '10px 0';
      d.appendChild(el('b', null, f[0]));
      d.appendChild(el('p', null, f[1]));
      faq.appendChild(d);
    });
    APP.appendChild(faq);

    // rutas de aprendizaje
    var routes = el('div', 'card soft');
    routes.appendChild(el('h2', null, '¿Por dónde empiezo?'));
    [
      ['Nunca he programado', 'Empieza por las lecciones 1-8. Dedica una lección al día: lee la teoría, haz el quiz y repite el código en Godot.'],
      ['Ya programo en otro lenguaje', 'Haz las lecciones 1-18 rápido (fijándote en lo distinto de GDScript) y usa la referencia como chuleta. Las de señales, @onready y orden de llamadas son las más importantes.'],
      ['Sé Godot 3 y vengo a Godot 4', 'Ve directo a "Main vs función", "Errores típicos" y las lecciones de señales, exportación y await. Casi todo lo que falla viene de ahí.']
    ].forEach(function (r) {
      var d = el('div');
      d.appendChild(el('b', null, r[0]));
      d.appendChild(el('p', null, r[1]));
      d.style.margin = '8px 0';
      routes.appendChild(d);
    });
    APP.appendChild(routes);

    // info
    var infoCard = el('div', 'card');
    infoCard.appendChild(el('h2', null, 'Guías de referencia'));
    infos.forEach(function (x) {
      var b = el('button', 'btn');
      b.appendChild(el('div', 't', x.icon + ' ' + x.t));
      b.appendChild(el('div', 'd', x.sum));
      b.onclick = function () { go('/info/' + x.id); };
      infoCard.appendChild(b);
    });
    APP.appendChild(infoCard);

    // ajustes
    var settings = el('div', 'card soft');
    settings.appendChild(el('h3', null, 'Progreso'));
    var row = el('div', 'row');
    var reset = el('button', 'btn', 'Reiniciar progreso');
    reset.onclick = function () {
      if (confirm('¿Borrar el progreso guardado en este dispositivo?')) {
        saveProgress({});
        alert('Progreso borrado.');
        render();
      }
    };
    row.appendChild(reset);
    settings.appendChild(row);
    APP.appendChild(settings);

    APP.appendChild(el('footer', null, 'Contenido basado en la documentación oficial de Godot 4.x (docs.godotengine.org).\nHecho para aprender en el móvil o en el PC.'));

    /* buscador: filtra y ordena */
    function search() {
      var words = norm(input.value).split(/\s+/).filter(function (w) { return w.length >= 2; });
      clear(results);
      if (!words.length) { quick.classList.remove('hidden'); return; }
      quick.classList.add('hidden');
      var hits = [];
      crs.forEach(function (x) {
        var s = searchScore(x, words);
        if (s > 0) hits.push({ s: s, t: x.t, p: '/leccion/' + x.id, d: 'Lección ' + x.id + ' · ' + x.sum, done: isDone('c' + x.id) });
      });
      infos.forEach(function (x) {
        var s = searchScore(x, words);
        if (s > 0) hits.push({ s: s, t: x.t, p: '/info/' + x.id, d: x.sum, done: false });
      });
      // el laboratorio y las fases también participan
      var labScore = searchScore({ t: 'Laboratorio: juego paso a paso', kw: 'laboratorio taller juego practica proyecto fases', sum: 'Proyecto guiado en 6 fases' }, words);
      if (labScore > 0) hits.push({ s: labScore, t: 'Laboratorio: juego paso a paso', p: '/lab', d: 'Proyecto guiado en 6 fases', done: false });
      hits.sort(function (a, b) { return b.s - a.s; });
      if (!hits.length) {
        results.appendChild(el('p', 'hint', 'Sin resultados. Prueba con: var, señal, botón, nodo, instanciar, match.'));
        return;
      }
      results.appendChild(el('p', 'hint', hits.length + ' resultado(s)'));
      hits.forEach(function (h) {
        var b = el('button', 'btn');
        b.appendChild(el('div', 't', (h.done ? '✓ ' : '') + h.t));
        b.appendChild(el('div', 'd', h.d));
        b.onclick = function () { go(h.p); };
        results.appendChild(b);
      });
    }
    input.oninput = search;
    input.onkeydown = function (e) { if (e.key === 'Enter') search(); };
  }

  /* =======================================================================
     VISTA: una parte del curso (teoría agrupada)
     ======================================================================= */
  function viewPart(id) {
    var APP = requireRoot();
    var p = part(id);
    clear(APP);
    if (!p) { viewCourse(); return; }
    var ls = lessonsOf(id);
    var done = lessonDone(id);
    APP.appendChild(topBar(p.t, done + ' de ' + ls.length + ' lecciones completadas', '/curso'));
    if (p.intro) {
      var intro = el('div', 'card soft');
      intro.appendChild(el('p', null, p.intro));
      var pr = el('div', 'progress'); var pi = el('i');
      pi.style.width = Math.round(done / Math.max(1, ls.length) * 100) + '%'; pr.appendChild(pi);
      intro.appendChild(pr);
      APP.appendChild(intro);
    }
    ls.forEach(function (x) {
      var b = el('button', 'btn');
      var tt = el('div', 't');
      tt.appendChild(el('span', 'icon', String(x.id)));
      tt.appendChild(el('span', null, x.t));
      if (isDone('c' + x.id)) tt.appendChild(el('span', 'chk', '✓'));
      if (x.touch) tt.appendChild(el('span', 'badge touch', 'táctil'));
      b.appendChild(tt);
      b.appendChild(el('div', 'd', x.sum));
      b.onclick = function () { go('/leccion/' + x.id); };
      APP.appendChild(b);
    });
    var nav = el('div', 'row');
    nav.style.marginTop = '16px';
    var parts = window.PARTS || [];
    var i = parts.indexOf(p);
    if (parts[i - 1]) {
      var pb = el('button', 'btn', '← ' + parts[i - 1].t);
      pb.onclick = function () { go('/parte/' + parts[i - 1].id); };
      nav.appendChild(pb);
    }
    if (parts[i + 1]) {
      var nb = el('button', 'btn', parts[i + 1].t + ' →');
      nb.onclick = function () { go('/parte/' + parts[i + 1].id); };
      nav.appendChild(nb);
    }
    APP.appendChild(nav);

    // repaso rápido de toda la parte
    var extra = el('div', 'card');
    extra.appendChild(el('h3', null, 'Al terminar esta parte deberías saber…'));
    var ul = el('ul');
    ls.forEach(function (x) { ul.appendChild(el('li', null, x.t + ' — ' + x.sum)); });
    extra.appendChild(ul);
    APP.appendChild(extra);
    APP.appendChild(linkBtn('← Volver al curso', '/curso', 'menu'));
  }

  /* =======================================================================
     VISTA: lista del curso
     ======================================================================= */
  function viewCourse() {
    var APP = requireRoot();
    clear(APP);
    APP.appendChild(topBar('Curso completo', (window.COURSE || []).length + ' lecciones · teoría + práctica', '/'));
    var crs = window.COURSE || [];
    var parts = (window.PARTS || []);
    parts.forEach(function (part) {
      var h = el('h2', null, part.t);
      h.style.marginTop = '20px';
      APP.appendChild(h);
      if (part.intro) APP.appendChild(el('p', 'hint', part.intro));
      var done = lessonDone(part.id);
      var total = lessonsOf(part.id).length;
      APP.appendChild(el('p', 'hint', done + ' / ' + total + ' completadas · toca el título de la parte para verla agrupada'));
      var hb = el('button', 'btn', '📖 ' + part.t + ' →');
      hb.onclick = function () { go('/parte/' + part.id); };
      APP.appendChild(hb);
      lessonsOf(part.id).forEach(function (x) {
        var b = el('button', 'btn');
        var tt = el('div', 't');
        tt.appendChild(el('span', 'icon', String(x.id)));
        tt.appendChild(el('span', null, x.t));
        if (isDone('c' + x.id)) tt.appendChild(el('span', 'chk', '✓'));
        if (x.touch) tt.appendChild(el('span', 'badge touch', 'táctil'));
        b.appendChild(tt);
        b.appendChild(el('div', 'd', x.sum));
        b.onclick = function () { go('/leccion/' + x.id); };
        APP.appendChild(b);
      });
    });
    var b = linkBtn('← Volver al inicio', '/', 'menu');
    b.style.marginTop = '18px';
    APP.appendChild(b);
  }

  /* =======================================================================
     VISTA: lección
     ======================================================================= */
  function viewLesson(id) {
    var APP = requireRoot();
    var crs = window.COURSE || [];
    var les = crs.filter(function (x) { return String(x.id) === String(id); })[0];
    clear(APP);
    if (!les) {
      APP.appendChild(topBar('Lección no encontrada', 'La lección ' + id + ' no existe', '/curso'));
      APP.appendChild(linkBtn('Ver el curso', '/curso', 'prim'));
      return;
    }
    setLast('c' + les.id);
    var idx = crs.indexOf(les);
    var prev = crs[idx - 1], next = crs[idx + 1];
    var total = (les.q || []).length;

    APP.appendChild(topBar('Lección ' + les.id + ': ' + les.t, les.sum, '/curso'));

    // teoría
    APP.appendChild(el('h2', null, 'Teoría'));
    APP.appendChild(el('p', 'hint', 'Cada bloque es una línea (o un trozo pequeño) de código, con lo que hace y por qué se escribe así.'));
    (les.lines || []).forEach(function (L, n) {
      var card = el('div', 'line');
      card.appendChild(code(L[0]));
      var exp = el('div', 'exp');
      exp.innerHTML = '<b>Línea ' + (n + 1) + ':</b> ' + L[1];
      if (L[2]) exp.innerHTML += '<span class="why">💡 ' + L[2] + '</span>';
      card.appendChild(exp);
      APP.appendChild(card);
    });

    // bloque completo
    if (les.full) {
      APP.appendChild(el('h3', null, 'El script completo'));
      APP.appendChild(el('p', 'hint', 'Así se ve todo junto. Cópialo en un script .gd y ejecútalo en Godot para verlo funcionar.'));
      APP.appendChild(code(les.full));
    }

    // comparación (dos formas de hacer lo mismo)
    (les.compare || []).forEach(function (c) {
      APP.appendChild(el('h3', null, c.t));
      if (c.intro) {
        var cp = el('p');
        cp.innerHTML = c.intro;
        APP.appendChild(cp);
      }
      var wrap = el('div', c.side ? 'choose two' : 'cmp');
      c.items.forEach(function (it) {
        var card = el('div', 'card');
        var h4 = el('h4');
        if (it.tag) { var d = el('span', 'dot'); d.style.background = it.color || '#4da3ff'; h4.appendChild(d); }
        h4.appendChild(el('span', null, it.h));
        card.appendChild(h4);
        if (it.p) {
          var pEl = el('p');
          pEl.innerHTML = it.p;
          card.appendChild(pEl);
        }
        if (it.code) card.appendChild(code(it.code));
        if (it.good) card.appendChild(el('p', 'good', '✔ ' + it.good));
        if (it.bad) card.appendChild(el('p', 'bad', '✘ ' + it.bad));
        wrap.appendChild(card);
      });
      APP.appendChild(wrap);
    });

    // "para qué sirve / cómo funciona / otras formas"
    ['uso', 'como', 'otras'].forEach(function (k) {
      var b = les[k];
      if (!b) return;
      var t = { uso: '¿Para qué sirve?', como: '¿Cómo funciona por dentro?', otras: 'Otras formas de hacerlo' }[k];
      APP.appendChild(el('h3', null, t));
      APP.appendChild(htmlList(b));
    });

    // notas
    (les.notes || []).forEach(function (n) {
      var cls = n[0] === 'warn' ? 'warn' : n[0] === 'tip' ? 'tip' : n[0] === 'err' ? 'err' : 'note';
      var lab = { warn: 'Cuidado', tip: 'Truco', err: 'Error típico', note: 'Nota' }[n[0]] || 'Nota';
      var d = el('div', cls);
      d.appendChild(el('b', null, lab));
      var span = document.createElement('span');
      span.innerHTML = n[1];
      d.appendChild(span);
      APP.appendChild(d);
    });

    if (les.extra) {
      APP.appendChild(el('h3', null, 'Recuerda'));
      APP.appendChild(htmlList(les.extra));
    }

    // quiz
    if (total) {
      APP.appendChild(el('h2', null, 'Práctica'));
      APP.appendChild(el('p', 'hint', 'Responde todas las preguntas. Al final verás la puntuación y el porqué de cada respuesta.'));
      APP.appendChild(quiz(les));
    } else {
      var b = el('button', 'btn prim', 'Marcar como leída');
      b.onclick = function () {
        markDone('c' + les.id, 0, 0);
        alert('Lección marcada como completada.');
        go('/curso');
      };
      APP.appendChild(b);
    }

    // navegación
    var navRow = el('div', 'row');
    navRow.style.marginTop = '18px';
    if (prev) {
      var pb = el('button', 'btn', '← ' + prev.t);
      pb.onclick = function () { go('/leccion/' + prev.id); };
      navRow.appendChild(pb);
    }
    if (next) {
      var nb = el('button', 'btn', 'Siguiente: ' + next.t + ' →');
      nb.onclick = function () { go('/leccion/' + next.id); };
      navRow.appendChild(nb);
    }
    APP.appendChild(navRow);
  }

  /* ---------- motores de quiz ---------- */
  function quiz(les) {
    var box = el('div');
    var qs = les.q || [];
    var state = { i: 0, score: 0, answered: false };

    function draw() {
      clear(box);
      if (state.i >= qs.length) return drawEnd();
      var q = qs[state.i];
      var type = (q.length >= 4 && typeof q[1] === 'object' && q[1]) ? 'mc' : 'code';
      var card = el('div', 'qbox');
      var pr = el('div', 'progress'); var pi = el('i');
      pi.style.width = Math.round(state.i / qs.length * 100) + '%'; pr.appendChild(pi);
      card.appendChild(pr);
      card.appendChild(el('div', 'meta', 'Pregunta ' + (state.i + 1) + ' de ' + qs.length));
      var qtxt = document.createElement('div');
      qtxt.className = 'q';
      qtxt.textContent = q[0];
      card.appendChild(qtxt);

      var fb = el('div');

      if (type === 'mc') {
        var opts = q[1], correct = q[2], why = q[3], extra = q[4];
        var btns = [];
        opts.forEach(function (o, oi) {
          var b = el('button', 'opt');
          var mk = el('span', 'mk', 'ABCDE'[oi] + ')');
          b.appendChild(mk);
          b.appendChild(document.createTextNode(' ' + o));
          b.onclick = function () {
            if (state.answered) return;
            state.answered = true;
            btns.forEach(function (x, xi) {
              x.disabled = true;
              if (xi === correct) x.classList.add('correct');
            });
            if (oi === correct) {
              state.score++;
              fb.className = 'fb ok';
              fb.innerHTML = '<b>✓ ¡Correcto!</b> ' + why;
            } else {
              b.classList.add('wrong');
              fb.className = 'fb no';
              fb.innerHTML = '<b>✘ No exactamente.</b> La correcta es <b>' + 'ABCDE'[correct] + ') ' + esc(opts[correct]) + '</b>. ' + why;
            }
            if (extra) {
              var e2 = el('span', 'extra');
              e2.innerHTML = extra;
              fb.appendChild(e2);
            }
            card.appendChild(fb);
            var nx = el('button', 'btn prim', state.i + 1 >= qs.length ? 'Ver resultado →' : 'Siguiente →');
            nx.onclick = function () { state.i++; state.answered = false; draw(); };
            card.appendChild(nx);
            nx.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          };
          btns.push(b);
          card.appendChild(b);
        });
      } else {
        // respuesta de código o texto abierto: autoevaluación
        var answer = q[1], codeSrc = q[2], why2 = q[3];
        var det = el('div', 'card soft');
        det.appendChild(el('p', 'hint', 'Intenta resolverlo tú primero. Después compara con la solución.'));
        var sol = el('div', 'hidden');
        sol.appendChild(code(codeSrc));
        var btnSee = el('button', 'btn', '👁 Ver solución y explicación');
        btnSee.onclick = function () {
          btnSee.remove();
          det.appendChild(sol);
          sol.classList.remove('hidden');
          if (answer) {
            var pp = el('p');
            var bStrong = el('b', null, 'Respuesta esperada:');
            pp.appendChild(bStrong);
            pp.appendChild(el('br'));
            var ansPre = el('pre');
            ansPre.textContent = answer;
            pp.appendChild(ansPre);
            det.appendChild(pp);
          }
          if (why2) {
            var whyp = el('p', 'hint');
            whyp.innerHTML = why2;
            det.appendChild(whyp);
          }
          var okRow = el('div', 'row');
          var ok = el('button', 'btn ok', 'Lo tenía bien ✓');
          var no = el('button', 'btn warn', 'Necesito repasarlo');
          ok.onclick = function () {
            state.score++;
            state.i++;
            state.answered = false;
            draw();
          };
          no.onclick = function () {
            state.i++;
            state.answered = false;
            draw();
          };
          okRow.appendChild(ok); okRow.appendChild(no);
          det.appendChild(okRow);
        };
        card.appendChild(btnSee);
        card.appendChild(det);
      }
      box.appendChild(card);
    }

    function drawEnd() {
      clear(box);
      var card = el('div', 'qbox');
      card.appendChild(el('h3', null, 'Resultado: ' + state.score + ' / ' + qs.length));
      var good = state.score === qs.length;
      card.appendChild(el('p', 'score', good ? '¡Perfecto! Dominas esta lección.' : 'Repasa las líneas donde fallaste y vuelve a intentarlo cuando quieras.'));
      var pct = Math.round(state.score / qs.length * 100);
      var pr = el('div', 'progress'); var pi = el('i'); pi.style.width = pct + '%'; pr.appendChild(pi);
      card.appendChild(pr);
      markDone('c' + les.id, state.score, qs.length);
      var row = el('div', 'row');
      var again = el('button', 'btn', '🔁 Repetir práctica');
      again.onclick = function () { state = { i: 0, score: 0, answered: false }; draw(); };
      row.appendChild(again);
      row.appendChild(linkBtn('Volver al curso', '/curso', 'prim'));
      card.appendChild(row);
      var idx = (window.COURSE || []).map(function (x) { return String(x.id); }).indexOf(String(les.id));
      var nx = (window.COURSE || [])[idx + 1];
      if (nx) {
        var b = el('button', 'btn', 'Siguiente lección: ' + nx.t + ' →');
        b.onclick = function () { go('/leccion/' + nx.id); };
        card.appendChild(b);
      }
      box.appendChild(card);
    }

    draw();
    return box;
  }

  /* =======================================================================
     VISTA: guía de referencia (/info/id)
     ======================================================================= */
  function viewInfo(id) {
    var APP = requireRoot();
    var info = (window.INFO || []).filter(function (x) { return x.id === id; })[0];
    clear(APP);
    if (!info) {
      APP.appendChild(topBar('Guía no encontrada', id, '/'));
      return;
    }
    APP.appendChild(topBar(info.t, info.sum, '/'));
    var body = el('div');
    body.innerHTML = info.body;
    APP.appendChild(body);
    // código dentro del HTML de las guías
    Array.prototype.forEach.call(body.querySelectorAll('pre'), function (pre) {
      pre.innerHTML = hl(pre.textContent);
    });
    APP.appendChild(linkBtn('← Volver', '/', 'menu'));
  }

  /* =======================================================================
     VISTA: laboratorio
     ======================================================================= */
  function viewLab() {
    var APP = requireRoot();
    clear(APP);
    APP.appendChild(topBar('Laboratorio', 'Monta un juego completo paso a paso', '/'));
    var lab = document.createElement('div');
    lab.innerHTML = window.LAB_HTML || '';
    APP.appendChild(lab);
    Array.prototype.forEach.call(lab.querySelectorAll('pre'), function (pre) {
      pre.innerHTML = hl(pre.textContent);
    });
    APP.appendChild(linkBtn('← Volver', '/', 'menu'));
  }

  /* =======================================================================
     Router
     ======================================================================= */
  function render() {
    var h = (location.hash || '#/').replace(/^#/, '');
    if (h === '' || h === '/') return viewHome();
    var m;
    if ((m = /^\/leccion\/(.+)$/.exec(h))) return viewLesson(m[1]);
    if (h === '/curso') return viewCourse();
    if ((m = /^\/parte\/(.+)$/.exec(h))) return viewPart(m[1]);
    if ((m = /^\/info\/(.+)$/.exec(h))) return viewInfo(m[1]);
    if (h === '/lab') return viewLab();
    viewHome();
  }

  window.addEventListener('hashchange', function () { render(); window.scrollTo(0, 0); });

  /* Arranque: si este script se ejecuta desde <head>, el <body> y #app
     pueden no existir todavía. Esperamos a que el DOM esté listo
     (DOMContentLoaded) y solo entonces pintamos. */
  function boot() {
    if (boot.done) return;
    if (!document.getElementById('app')) return;   // el body aún no está
    boot.done = true;
    try {
      render();
    } catch (err) {
      // Nunca dejar la pantalla vacía: enseñar el error.
      var app = document.getElementById('app');
      if (app) {
        app.innerHTML = '<div style="padding:24px">' +
          '<h2 style="color:#ffc857">Error al dibujar la pantalla</h2>' +
          '<pre style="white-space:pre-wrap;color:#ff6b6b"></pre></div>';
        app.querySelector('pre').textContent = String(err && err.stack || err);
      }
      throw err;
    }
    var splash = document.getElementById('boot');
    if (splash && splash.parentNode) splash.parentNode.removeChild(splash);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
  window.addEventListener('load', boot);
})();

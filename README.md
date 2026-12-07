# GDScript Fácil · aprender Godot 4 desde el móvil

Aplicación Android **offline** (WebView + contenido propio) que enseña GDScript de Godot 4.x
en español, con teoría línea a línea, comparativas, ejercicios y un laboratorio guiado.

Todo el contenido está basado en la **documentación oficial de Godot 4.x**
(<https://docs.godotengine.org>) y en su guía de estilo y de organización de escenas.

## Qué incluye

- **Curso de 24 lecciones** agrupadas en 4 partes:
  1. Fundamentos del lenguaje (variables, tipos, operadores, condicionales, bucles, funciones).
  2. Datos y control (arrays, diccionarios, strings, enums y `match`).
  3. Programar en Godot (nodos, orden de `_ready`/`_process`, `@onready`, `@export`,
     entrada, señales, botones).
  4. Arquitectura y dispositivos (mantener presionado / táctil, instanciar escenas,
     `await`, grupos y autoload, **¿script en Main o en el nodo de la función?**,
     pausa, tipado y avisos, guardado en `user://` y exportación a Android).
- **Cada lección** trae: teoría con cada línea explicada (**qué hace, por qué y qué error se comete**),
  el script completo, comparativas de "formas de hacerlo", para qué sirve, cómo funciona por dentro,
  trampas típicas y práctica (test + ejercicios de código autoevaluables).
- **Guías de referencia**:
  - Qué es un nodo/escena y el orden exacto de ejecución.
  - **¿En qué nodo va el script?** (Main vs. nodo de la función) con el mismo ejemplo en dos estilos.
  - 17 errores típicos de Godot 4 (con síntoma, causa y solución).
  - Toque, botones táctiles y rendimiento en Android.
  - Chuleta de referencia rápida de GDScript.
  - Apéndice con soluciones y glosario.
- **Laboratorio**: un mini-juego completo en 6 fases (variables → funciones → menú con señales →
  jugador con física y botones táctiles → balas y colisiones → puntuación, pausa y récord guardado).
- Progreso y lección actual guardados en el propio dispositivo, buscador y navegación anterior/siguiente.

## Estructura del proyecto

```
GDLearn/                                  Proyecto Android (Gradle)
  app/src/main/
    assets/
      index.html                          Punto de entrada de la app
      css/app.css                         Estilos (tema oscuro, móvil primero)
      js/course1.js                       24 lecciones (parte 1)
      js/course2.js                       24 lecciones (partes 3)
      js/course3.js                       24 lecciones (parte 4)
      js/info.js                          Guías de referencia
      js/lab.js                           Laboratorio guiado
      js/app.js                           Motor: router, teoría, quiz, progreso
      js/android-bridge.js                Botón atrás de Android ↔ historial de la app
    java/com/gdlearn/MainActivity.kt       WebView que carga los assets
    res/                                  Icono adaptativo, tema y textos
.github/workflows/build.yml               Compila el APK en cada push
```

## Compilar

### Opción A · GitHub Actions (sin instalar nada)

Cada push compila el APK de debug y lo deja como artefacto descargable
(`Actions → Build APK → Artifacts → GDScript-Facil-APK`).

### Opción B · En local

Requisitos: JDK 17, Android SDK (compileSdk 34) y Gradle 8.9.

```bash
cd GDLearn
gradle assembleDebug
# APK: app/build/outputs/apk/debug/app-debug.apk
adb install app/build/outputs/apk/debug/app-debug.apk
```

### Probar el contenido en el navegador

La app es HTML puro: abre `GDLearn/app/src/main/assets/index.html`
(o sírvelo con `python3 -m http.server` dentro de `assets/`).

## Cómo añadir o editar lecciones

- Las lecciones están en `js/course1.js`, `js/course2.js` y `js/course3.js`.
- Formato de una lección:

```js
{
  id: 7, part: 'p2',
  t: 'Título', sum: 'Resumen corto', kw: 'palabras clave',
  lines: [ ['código', 'explicación HTML', 'extra opcional'], ... ],
  full: `script completo`,
  compare: [ { t: 'título', items: [ { h, p, code, good, bad, color } ] } ],
  uso: [...], como: [...], otras: [...],
  notes: [ ['warn'|'tip'|'err'|'note', 'texto'], ... ],
  q: [
    ['pregunta', ['opción A','opción B','opción C','opción D'], 1, 'explicación'],
    ['ejercicio de código', 'respuesta esperada', 'solución con código', 'explicación']
  ]
}
```

- Los `<pre>` de las guías y del laboratorio se resaltan automáticamente.

## Si la app se abre en negro

Ese síntoma viene de la web, no de Android. Pasos de diagnóstico:

1. Conecta el teléfono por USB y ejecuta `adb logcat -s GDLearn`. Cada
   mensaje de la consola de JavaScript aparece ahí con archivo y línea.
2. En el propio emulador/navegador del teléfono abre
   `https://appassets.gdlearn/index.html` (no se puede: es un origen
   interno) o, más sencillo, prueba el contenido en el navegador con
   `python3 -m http.server` dentro de `app/src/main/assets`.
3. Si la web carga bien, el problema es del WebView: revisa que
   "Android System WebView" esté actualizado.

Desde esta versión la app ya no se queda en negro: si el contenido no
carga, muestra el mensaje de error en pantalla y el CI ejecuta una prueba
de arranque (`.github/boot-test.js`) en cada build que falla si la portada
sale vacía.

Errores ya corregidos que provocaban este síntoma:

- `app.js` capturaba `#app` desde `<head>` (el `<body>` aún no existía).
- Comentarios `<!-- ... --bg ... -->` en `res/values/*.xml`: AAPT2 rechaza
  `--` dentro de un comentario XML y `mergeDebugResources` fallaba.

## Fuentes

- Documentación oficial de Godot 4.x: <https://docs.godotengine.org/en/stable/>
- GDScript basics, static typing, style guide, scene organization, idling/physics processing,
  custom signals, pausing games, saving games y class reference (`@GlobalScope`, `Node`,
  `SceneTree`, `CharacterBody2D`, `BaseButton`, `TouchScreenButton`, `Tween`, `Array`, etc.)

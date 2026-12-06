/* =========================================================================
   Guías de referencia ("info"). Cada entrada:
   { id, t, icon, sum, kw, cat, body (HTML con <pre> que el motor resalta) }
   ========================================================================= */
window.INFO = [

/* ------------------------------------------------------------------ */
{
  id: 'nodos',
  t: 'Qué es un nodo y una escena',
  icon: '🎛️',
  sum: 'El árbol de escena, el orden en que se ejecutan las cosas',
  kw: 'nodo escena arbol scene tree padre hijo main root ready enter_tree process',
  cat: 'arquitectura',
  body: `
<p>Godot no se programa "dibujando pantallas": se programa <b>uniendo nodos</b>. Entender esto es el 80% de no perderse.</p>

<h3>La idea</h3>
<ul>
<li><b>Nodo</b>: una pieza con una función concreta (<code>Sprite2D</code> dibuja, <code>CharacterBody2D</code> colisiona, <code>Button</code> recibe clics...). Un nodo hace una cosa.</li>
<li><b>Escena</b>: un árbol de nodos guardado en un archivo <code>.tscn</code> con un <b>nodo raíz</b>. Ejemplo: <code>Player.tscn</code> = raíz <code>Player</code> → hijos <code>Sprite2D</code>, <code>CollisionShape2D</code>, <code>Camera2D</code>.</li>
<li><b>Árbol de escena</b>: cuando corres el juego, todas las escenas cargadas forman un único árbol bajo <code>/root</code>. Ese árbol es el <code>SceneTree</code>.</li>
</ul>

<h3>El árbol "en juego"</h3>
<pre>/root  (Window / Viewport, siempre existe)
└── Main          ← la escena principal de tu proyecto
    ├── Jugador   ← instancia de Player.tscn
    ├── Enemigos
    │   ├── Enemigo1
    │   └── Enemigo2
    └── UI
        ├── Puntos
        └── BotonIr</pre>

<div class="note"><b>Clave</b>Un nodo hijo siempre "pertenece" a su padre. Si mueves, ocultas o borras el padre, sus hijos se mueven, se ocultan o se borran con él.</div>

<h3>Orden en que se llama a las funciones (esto explica casi todos los bugs)</h3>
<p>Cuando un nodo entra al árbol, Godot no ejecuta todo a la vez. El orden exacto es:</p>
<ol class="steps">
<li><b>_enter_tree()</b> del padre, luego el de los hijos. Aquí los nodos ya están en el árbol, pero <b>los hijos aún no están listos</b>.</li>
<li><b>_ready()</b> de abajo hacia arriba: primero los hijos, y al final el padre. Por eso un padre, en su <code>_ready</code>, ya puede leer a sus hijos.</li>
<li><b>_process(delta)</b> / <b>_physics_process(delta)</b> en bucle, en orden de árbol.</li>
</ol>
<pre>extends Node2D

func _enter_tree() -> void:
    print("enter_tree: ", name)   # el padre primero

func _ready() -> void:
    print("ready: ", name)        # los hijos primero</pre>
<div class="warn"><b>Cuidado</b>Si en <code>_init()</code> o en una variable normal intentas acceder a un hijo con <code>$Hijo</code>, da <code>null</code>: ese hijo todavía no existe en el árbol. Usa <code>@onready</code> o hazlo en <code>_ready()</code>.</div>

<h3>Rutas de nodo</h3>
<table class="scroll"><tr><th>Escribes</th><th>Significa</th></tr>
<tr><td><code>$Boton</code></td><td>hijo directo llamado <code>Boton</code></td></tr>
<tr><td><code>$UI/Boton</code></td><td>hijo <code>UI</code> y dentro <code>Boton</code></td></tr>
<tr><td><code>$"../Jugador"</code></td><td>hermano: sube al padre y baja a <code>Jugador</code></td></tr>
<tr><td><code>%Boton</code></td><td>nodo único (marcado "Access as Unique Name"), sin importar dónde esté</td></tr>
<tr><td><code>get_node_or_null("Hijo")</code></td><td>igual que <code>$Hijo</code> pero devuelve <code>null</code> en vez de un error si no existe</td></tr>
</table>
<p><code>$</code> es un atajo de <code>get_node()</code>. En Godot 4 se prefiere <code>@onready var boton: Button = $Boton</code> antes que llamar a <code>get_node</code> mil veces dentro del código.</p>

<h3>Cada script "vive" en un nodo</h3>
<p>Un script es una etiqueta pegada a <b>un nodo</b>. Ese nodo es <code>self</code>. Todas las variables y funciones del script son de ese nodo, y solo se pueden llamar desde él (o desde otros con una referencia).</p>
<pre>extends Node2D
# Este script es la "mente" del nodo donde lo pegaste.

func _ready() -> void:
    # $ es un hijo de ESTE nodo, no de la escena en general
    $Luces.visible = true</pre>
<div class="tip"><b>Truco</b>Para saber en qué nodo está un script: en el editor, el nodo tendrá un icono de "documento". Si seleccionas otro nodo, la pestaña del script muestra el nombre del nodo dueño.</div>
`
},

/* ------------------------------------------------------------------ */
{
  id: 'main-vs-func',
  t: '¿Script en el nodo Main o en el nodo de la función?',
  icon: '⚖️',
  sum: 'El error de arquitectura más común al empezar',
  kw: 'main script nodo padre hijo centralizar arquitectura acoplar funcion boton refactor',
  cat: 'arquitectura',
  body: `
<p>Es la duda típica: <i>"¿pongo el código del botón en el script de <code>Main</code> o en el script del propio botón?"</i>. Respuesta corta: <b>el código va en el nodo que es dueño de ese comportamiento</b>, y <code>Main</code> solo coordina.</p>

<h3>Ejemplo: un botón que suma puntos</h3>
<div class="cmp two">
  <div class="card">
    <h4><span class="dot" style="background:#ff6b6b"></span>Todo en Main (malo)</h4>
    <p class="bad">Main conoce el botón, el texto, la vida y el juego entero.</p>
<pre># Main.gd
extends Node2D

@onready var boton = $UI/Boton
@onready var puntos_label = $UI/Puntos
var puntos := 0

func _ready() -> void:
    boton.pressed.connect(_on_boton)

func _on_boton() -> void:
    puntos += 1
    puntos_label.text = "Puntos: " + str(puntos)</pre>
    <p class="bad">Problemas: si mueves el botón a otra escena, Main se rompe. Si el juego crece, <code>Main</code> acaba con 800 líneas y nadie lo entiende. No puedes reutilizar el botón en otro juego.</p>
  </div>
  <div class="card">
    <h4><span class="dot" style="background:#3ddc84"></span>Cada cosa en su nodo (bueno)</h4>
    <p class="good">El botón sabe lo del botón; Main solo decide qué hacer con los puntos.</p>
<pre># Boton.gd  (pegado al nodo Button)
extends Button

signal pulsado   # aviso: "me pulsaron"

func _ready() -> void:
    pressed.connect(_emitir)

func _emitir() -> void:
    pulsado.emit()</pre>
<pre># Main.gd  (pegado al nodo raíz Main)
extends Node2D

var puntos := 0

@onready var boton: Button = $UI/Boton
@onready var puntos_label: Label = $UI/Puntos

func _ready() -> void:
    # Main escucha al botón, pero NO lo controla
    boton.pulsado.connect(_on_boton_pulsado)

func _on_boton_pulsado() -> void:
    puntos += 1
    puntos_label.text = "Puntos: %d" % puntos</pre>
    <p class="good">El botón es reutilizable en cualquier escena. Main no sabe cómo es el botón por dentro, solo recibe su señal.</p>
  </div>
</div>

<h3>Regla práctica para decidir</h3>
<table class="scroll"><tr><th>Pregunta</th><th>Dónde va</th></tr>
<tr><td>¿Es "cómo funciona el botón / jugador / enemigo"?</td><td>En el script de ese nodo</td></tr>
<tr><td>¿Es "qué pasa cuando el jugador muere" a nivel de partida?</td><td>En <code>Main</code> (gestor de la escena)</td></tr>
<tr><td>¿Necesito el valor de puntos en una etiqueta y en una tienda?</td><td>Una sola fuente de verdad (Main, un autoload o un recurso) y los demás escuchan con señales</td></tr>
<tr><td>¿Necesito llamar a una función de un hijo desde Main?</td><td>Sí se puede (llamar hacia abajo), pero <b>mejor</b> que el hijo emita una señal (avisar hacia arriba)</td></tr>
</table>

<div class="note"><b>La regla de oro de Godot</b><b>Llamar hacia abajo, avisar hacia arriba</b>: el padre puede llamar funciones de sus hijos (<code>$Jugador.reiniciar()</code>), pero los hijos no deberían llamar al padre; para eso emiten una señal y el padre la escucha. Así puedes reutilizar un hijo en 20 escenas distintas sin cambios.</div>

<h3>¿Y cuándo sí pongo todo en Main?</h3>
<p>Cuando el nodo <b>es</b> el juego y no se reutiliza: el script de la pantalla de menú, el nivel, el gestor de partida. Es correcto que el nivel orqueste a sus hijos. Lo incorrecto es meter lógica interna de un hijo (su animación, su daño, su estado) dentro del nivel.</p>

<div class="warn"><b>Error típico</b>Poner un script en el nodo raíz que hace de "super script" y que, a la vez, se pega también a otros nodos. Si un mismo archivo .gd se pega a varios nodos con nombres distintos, acabarás con bugs de rutas (<code>null</code> en <code>@onready</code>). Un archivo, un tipo de nodo.</div>
<div class="warn"><b>Error típico</b>Crear <code>Boton.gd</code> y poner <code>extends Node</code> cuando el nodo real es un <code>Button</code>. Siempre declara <code>extends</code> con el tipo del nodo dueño: <code>extends Button</code>, <code>extends CharacterBody2D</code>...</div>

<h3>Checklist rápido</h3>
<ul>
<li>¿Mi script tiene más de 300 líneas? Probablemente hay 2-3 nodos pidiendo su propio script.</li>
<li>¿Uso <code>get_parent()</code> desde un hijo? Rediseña: mejor una señal.</li>
<li>¿Usé <code>get_node("../../..")</code>? Ruta frágil: la escena se rompe al mover cosas. Usa sig
nales o <code>%Nodo</code>.</li>
<li>¿Un script está pegado a más de un nodo de distinto tipo? Sepáralo.</li>
</ul>
`
},

/* ------------------------------------------------------------------ */
{
  id: 'errores',
  t: 'Errores típicos en Godot 4',
  icon: '🐞',
  sum: 'Qué falla, por qué falla y cómo se arregla',
  kw: 'error errores null onready connect signal export instance yield get_node collision missing',
  cat: 'debug',
  body: `
<p>Estos son los fallos que aparecen una y otra vez. Si no te funciona algo, mira aquí primero.</p>

<h3>1. <code>onready</code> sin <code>@</code></h3>
<div class="err"><b>Error típico</b><code>onready var boton = $Boton</code> en Godot 4 ya no es válido: en Godot 4 las anotaciones llevan <code>@</code>.</div>
<pre># Mal
onready var boton = $Boton

# Bien
@onready var boton: Button = $Boton</pre>

<h3>2. Conectar señales con la sintaxis de Godot 3</h3>
<pre># Mal (Godot 3)
boton.connect("pressed", self, "_on_boton_pressed")

# Bien (Godot 4)
boton.pressed.connect(_on_boton_pressed)</pre>
<p><b>Sin paréntesis</b> en el nombre de la función: pasas la función, no su resultado. Si escribes <code>_on_boton_pressed()</code> la llamas en ese instante y conectas lo que devuelva (normalmente nada).</p>
<div class="warn"><b>Cuidado</b>Si la función receptora recibe parámetros que la señal no envía, obtendrás un error al emitirse. Usa <code>.bind(valor)</code> para añadir datos extra: <code>boton.pressed.connect(_on_boton.bind("rojo"))</code>.</div>

<h3>3. <code>null</code> en una referencia <code>@onready</code></h3>
<div class="err"><b>Error típico</b><code>Invalid get index 'text' (on base: 'null instance')</code></div>
<p>Casi siempre es una ruta mal escrita o un hijo que no existe. Comprueba:</p>
<ul>
<li>El nombre exacto (mayúsculas incluidas): <code>$Boton</code> ≠ <code>$boton</code>.</li>
<li>Que sea hijo directo: <code>$Boton</code> solo busca entre los hijos inmediatos; si está dentro de <code>UI</code> es <code>$UI/Boton</code>.</li>
<li>Que ese nodo esté en la escena <b>actual</b>, no en otra.</li>
</ul>
<pre># Depura la ruta imprimiendo lo que hay
print(get_children())          # nombres de tus hijos reales
print(get_node_or_null("Boton"))  # null si falla, sin romper</pre>

<h3>4. <code>instance()</code> en vez de <code>instantiate()</code></h3>
<pre># Mal (Godot 3)
var bala = BALA.instance()

# Bien (Godot 4)
var bala = BALA.instantiate()
add_child(bala)</pre>
<p>Y recuerda: <code>instantiate()</code> crea el nodo pero <b>no</b> lo mete en la escena. Hasta que no hagas <code>add_child()</code>, no existe visualmente, no ejecuta <code>_ready</code> y no colisiona.</p>

<h3>5. <code>export</code> sin <code>@</code></h3>
<pre># Mal
export var velocidad = 300

# Bien
@export var velocidad: float = 300.0
@export_range(0, 1000, 10) var velocidad: float = 300.0</pre>
<div class="warn"><b>Cuidado</b>No pongas <code>@onready</code> y <code>@export</code> en la misma variable: el valor exportado del Inspector se sobrescribe con el valor por defecto del código al ejecutar. Si necesitas las dos cosas, separa la configuración (export) de la referencia (onready).</div>

<h3>6. Dividir enteros y esperar decimales</h3>
<div class="err"><b>Error típico</b><code>5 / 2</code> da <code>2</code>, no <code>2.5</code>.</div>
<pre>print(5 / 2)      # 2
print(5 / 2.0)    # 2.5
print(5.0 / 2)    # 2.5
print(5 % 2)      # 1 (resto)</pre>

<h3>7. Comparar floats con <code>==</code></h3>
<p>Los decimales no se guardan exactos. Compara con tolerancia:</p>
<pre>if abs(vida_actual - vida_max) &lt; 0.01:
    print("casi lleno")

# o mejor
if is_equal_approx(vida_actual, vida_max):
    print("iguales")</pre>

<h3>8. Mover en <code>_process</code> un cuerpo físico</h3>
<div class="err"><b>Error típico</b>El personaje atraviesa paredes o vibra.</div>
<p>Los cuerpos con colisión se mueven en <code>_physics_process</code>, no en <code>_process</code>. Y no multiplican <code>velocity</code> por <code>delta</code> (movimiento ya lo hace internamente):</p>
<pre>extends CharacterBody2D

func _physics_process(delta: float) -> void:
    if not is_on_floor():
        velocity.y += 980.0 * delta   # gravedad sí lleva delta
    velocity.x = Input.get_axis("izquierda", "derecha") * 300.0
    move_and_slide()                  # SIN delta</pre>

<h3>9. Olvidar que <code>_ready</code> solo se ejecuta una vez</h3>
<p>Si quitas un nodo del árbol y lo vuelves a añadir, <code>_ready</code> <b>no</b> se repite. Usa <code>request_ready()</code> antes de reinsertarlo, o reinicia el estado a mano. Para volver a empezar la escena entera: <code>get_tree().reload_current_scene()</code>.</p>

<h3>10. Emitir una señal que nadie escucha (o escuchar a quien no existe)</h3>
<p>Una señal emitida sin conexiones no da error: simplemente no pasa nada. Y si conectas dos veces el mismo <code>Callable</code>, da error <code>Signal 'x' is already connected</code>. Solución:</p>
<pre>if not boton.pressed.is_connected(_on_boton):
    boton.pressed.connect(_on_boton)</pre>

<h3>11. Usar <code>yield</code> (Godot 3) en vez de <code>await</code></h3>
<pre># Mal
yield(get_tree().create_timer(1.0), "timeout")

# Bien
await get_tree().create_timer(1.0).timeout</pre>

<h3>12. Confundir <code>position</code> (local) con <code>global_position</code></h3>
<p><code>position</code> es relativa al padre; <code>global_position</code> es respecto al mundo. Si comparas la posición de dos nodos con padres distintos, usa <code>global_position</code>.</p>

<h3>13. <code>queue_free()</code> y seguir usando el nodo</h3>
<div class="err"><b>Error típico</b><code>Attempt to call function on a previously freed instance</code></div>
<p><code>queue_free()</code> no borra al instante: lo marca para borrar al final del frame. Si después accedes a él en el mismo frame puede seguir vivo, pero en el siguiente ya no. Guarda referencias con cuidado o comprueba <code>is_instance_valid(ref)</code>.</p>

<h3>14. Nombres de archivo y clase con espacios o tildes</h3>
<p>Usa <code>snake_case</code> en archivos (<code>mi_boton.gd</code>) y <code>PascalCase</code> solo en <code>class_name</code> (<code>MiBoton</code>). Evita tildes, ñ y espacios en nombres de archivos, nodos y recursos: en Android o al exportar a otras plataformas acaban en problemas.</p>

<h3>15. No saber en qué orden se ejecuta tu código</h3>
<p>Si dos scripts imprimen cosas y el orden te sorprende, revisa el árbol. <code>_ready</code> va de hijos a padres; <code>_enter_tree</code> de padres a hijos; <code>_process</code> en orden de árbol y se puede forzar con <code>process_priority</code>. Ver la guía "Qué es un nodo".</p>

<h3>16. "¿Por qué mi <code>@export</code> no aparece en el Inspector?"</h3>
<ul>
<li>El script no está guardado o no está pegado al nodo que seleccionaste.</li>
<li>Escribiste <code>export</code> sin <code>@</code>.</li>
<li>Declaraste el tipo de forma incompatible (p. ej. <code>@export var x: Variant</code>).</li>
<li>Estás mirando otro nodo de la escena.</li>
</ul>

<h3>17. Esperar que el código del editor se ejecute en el juego</h3>
<p>Los scripts con <code>@tool</code> se ejecutan también en el editor. Si no lo tienen, solo corren cuando el juego está en marcha. Un <code>@tool</code> mal puesto puede romper el editor: si eso pasa, ábrelo desde un editor de texto y quita la primera línea.</p>
`
},

/* ------------------------------------------------------------------ */
{
  id: 'toque',
  t: 'Toque, botones y rendimiento en Android',
  icon: '📱',
  sum: 'Diseñar para dedos, no para ratón',
  kw: 'android táctil tactil toque touch botón boton mousedown multitouch vibración vibrate fps resolucion safe area',
  cat: 'android',
  body: `
<p>Godot 4 exporta a Android con un clic, pero un juego hecho para ratón se siente mal en el móvil. Estas son las diferencias importantes.</p>

<h3>1. Un dedo no es un clic (aunque Godot lo finja)</h3>
<p>Por defecto, Godot convierte cada toque en un clic de ratón para que <code>Button</code> funcione. Eso está bien para menús, pero:</p>
<ul>
<li>Un <code>Button</code> solo entiende <b>un puntero a la vez</b>: si pulsas dos botones de movimiento a la vez, puede que solo uno responda.</li>
<li>Para juego en tiempo real con varios dedos usa <code>TouchScreenButton</code> (nodo 2D), que sí es multitáctil.</li>
</ul>
<pre># TouchScreenButton: ideal para cruceta y botón de salto
extends Node2D

@onready var btn_saltar: TouchScreenButton = $Saltar

func _ready() -> void:
    btn_saltar.pressed.connect(_saltar)

func _saltar() -> void:
    print("salto")</pre>
<p>En el Inspector de <code>TouchScreenButton</code> asigna <code>texture_normal</code>, una <code>shape</code> (círculo o rectángulo) y, si quieres, una <code>action</code> (una acción del Input Map) para no programar nada: se comporta como un botón del mando.</p>
<div class="warn"><b>Cuidado</b><code>TouchScreenButton</code> emite <code>pressed</code> y <code>released</code> (no <code>button_down</code>/<code>button_up</code>, que son de <code>Button</code>). Y como es un nodo 2D, no se estira con la pantalla: para HUD usa un <code>CanvasLayer</code> y colócalos respecto a esquinas, o mejor, dibuja el HUD con <code>Control</code>.</div>

<h3>2. Detectar el dedo en cualquier parte de la pantalla</h3>
<pre>func _input(event: InputEvent) -> void:
    if event is InputEventScreenTouch:
        if event.pressed:
            print("dedo ", event.index, " tocó en ", event.position)
        else:
            print("dedo ", event.index, " soltó")
    if event is InputEventScreenDrag:
        print("dedo ", event.index, " arrastra a ", event.position)</pre>
<div class="note"><b>Nota</b><code>event.index</code> identifica el dedo (0, 1, 2...). Con eso puedes mover al personaje con el dedo 0 y disparar con el 1. <code>InputEventScreenDrag.relative</code> te da el desplazamiento desde el frame anterior.</div>

<h3>3. Arrastrar el personaje con el dedo</h3>
<pre>extends Node2D

@export var velocidad_seguimiento := 10.0
var destino: Vector2
var siguiendo := false

func _input(event: InputEvent) -> void:
    if event is InputEventScreenTouch and event.index == 0:
        siguiendo = event.pressed
        destino = event.position
    if event is InputEventScreenDrag and event.index == 0:
        destino = event.position

func _process(delta: float) -> void:
    if siguiendo:
        # suaviza el movimiento hacia el dedo
        global_position = global_position.lerp(destino, velocidad_seguimiento * delta)</pre>
<div class="warn"><b>Cuidado</b>Si el juego está escalado (stretch), <code>event.position</code> está en coordenadas de la ventana, no del mundo. Usa <code>get_global_mouse_position()</code> para posición en el mundo 2D, o <code>get_canvas_transform().affine_inverse() * event.position</code>.</div>

<h3>4. Tamaño de pantalla y relación de aspecto</h3>
<p>En <b>Proyecto → Ajustes → Display → Window</b>:</p>
<table class="scroll"><tr><th>Ajuste</th><th>Qué hace</th></tr>
<tr><td><code>Viewport Width/Height</code></td><td>Resolución "de diseño" del juego (ej. 720×1280 vertical)</td></tr>
<tr><td><code>Stretch Mode = canvas_items</code></td><td>Escala la UI y el juego manteniendo proporciones (lo normal para 2D)</td></tr>
<tr><td><code>Stretch Aspect = expand</code></td><td>Rellena toda la pantalla; verás más o menos mundo según el móvil (bueno para plataformas)</td></tr>
<tr><td><code>Stretch Aspect = keep</code></td><td>Mantiene proporción con barras negras si hace falta</td></tr>
</table>
<div class="warn"><b>Cuidado</b>Con <code>expand</code> no asumas una altura fija: un móvil 20:9 muestra más. Para la UI usa <b>anclas</b> (<code>Control</code> con anchors al 100%) o <code>Container</code>, nunca posiciones fijas en píxeles.</div>

<h3>5. Zonas seguras (notch y barra de gestos)</h3>
<pre>func _ready() -> void:
    # Rect2i con la zona libre de notch y de barra de gestos (Android/iOS)
    var area_segura: Rect2i = DisplayServer.get_display_safe_area()
    # Tamaño real de la pantalla del dispositivo
    var pantalla: Vector2i = DisplayServer.screen_get_size()
    print("zona segura: ", area_segura)
    print("pantalla: ", pantalla)</pre>
<p>En Android, dibuja botones lejos del borde inferior y de la cámara frontal. <code>DisplayServer.get_display_safe_area()</code> existe en Android/iOS y te da el rectángulo libre de notch. También puedes ajustar el margen de la UI con <code>DisplayServer.get_display_cutouts()</code>.</p>

<h3>6. Volver atrás (botón del sistema)</h3>
<p>Por defecto, pulsar "atrás" en Android cierra el juego (ajuste <code>application/config/quit_on_go_back</code>). Para que vuelva al menú:</p>
<pre>func _notification(what: int) -> void:
    if what == NOTIFICATION_WM_GO_BACK_REQUEST:
        # aquí decides: pausa, menú, confirmación...
        get_tree().change_scene_to_file("res://Menu.tscn")</pre>
<p>También puedes desactivar <code>quit_on_go_back</code> en Ajustes del proyecto y manejar tú el evento.</p>

<h3>7. Vibración (opcional)</h3>
<pre>if OS.has_feature("mobile"):
    Input.vibrate_handheld(80)   # 80 ms</pre>
<p>En Android, para que funcione hace falta el permiso <code>VIBRATE</code> en el preset de exportación.</p>

<h3>8. Rendimiento: lo que de verdad importa en 2D móvil</h3>
<ul>
<li><b>60 fps estables</b> antes que gráficos: mide con el Monitor del Debugger (FPS, tiempo de frame, objetos).</li>
<li>Reutiliza: instanciar y liberar cientos de nodos por frame cuesta. Ten un pool o recicla balas.</li>
<li>Evita <code>get_node()</code> dentro de <code>_process</code>: guarda referencias con <code>@onready</code>.</li>
<li>No crees objetos (Vectors, Arrays) dentro de bucles de miles de iteraciones si puedes evitaras.</li>
<li>Para cosas simples (muchos enemigos, balas) considera dibujar con <code>MultiMesh</code> o reducir lógica: GDScript no es C++.</li>
<li>No compares en fps si puedes medir milisegundos de frame.</li>
</ul>
<div class="tip"><b>Truco</b>Prueba en el móvil real desde el principio. Un juego con 200 nodos que va a 60 fps en escritorio puede ir a 25 en un gama media. Y mide antes de optimizar: el Monitor del depurador te dice si el problema son los fps, los objetos o los scripts.</div>

<h3>9. Exportar sin morir en el intento</h3>
<ol class="steps">
<li>Instala <b>Android Studio</b> o al menos el <b>Android SDK</b> + <b>build-tools</b> + <b>JDK 17</b>.</li>
<li>En Godot: <b>Editor → Configuración del editor → Exportar → Android</b>: pon la ruta del SDK y crea un <b>keystore</b> (debug sirve para probar).</li>
<li>En <b>Proyecto → Exportar → Añadir… → Android</b>: elige el keystore y genera el <code>.apk</code>.</li>
<li>Firmas el APK (el de debug vale para tus test) y lo instalas con <code>adb install juego.apk</code>.</li>
</ol>
<div class="warn"><b>Cuidado</b>No publiques en Google Play con el keystore de debug: guarda tu keystore de release y su contraseña en un sitio seguro. Si lo pierdes, no podrás actualizar tu app.</div>
`
},

/* ------------------------------------------------------------------ */
{
  id: 'referencia',
  t: 'Referencia rápida de GDScript',
  icon: '⌨️',
  sum: 'Chuleta para tener a mano',
  kw: 'referencia chuleta cheat sheet sintaxis var print array dictionary string math input',
  cat: 'referencia',
  body: `
<h3>Estructura de un script</h3>
<pre>extends Node2D          # tipo del nodo dueño
class_name MiNodo       # opcional: hace visible el tipo en todo el proyecto

signal algo_paso(dato)  # señales
const MAXIMO := 100     # constantes
@export var vida: int = 10   # aparecen en el Inspector
var velocidad := 200.0  # variables
@onready var lbl: Label = $Label  # listo cuando _ready

func _ready() -> void:
    pass

func _process(delta: float) -> void:
    pass</pre>
<div class="warn"><b>Orden recomendado (guía de estilo oficial)</b>señales → enums → constantes → variables exportadas → variables normales → @onready → métodos virtuales → métodos propios. Se lee de arriba a abajo y evita usar algo antes de declararlo.</div>

<h3>Variables y tipos</h3>
<pre>var entero := 10            # int
var decimal := 2.5          # float (necesita punto)
var texto := "hola"         # String
var activo := true          # bool
var lista := [1, 2, 3]      # Array
var nota := {"mate": 9}     # Dictionary
var nada = null             # nulo

# con tipo explícito
var puntos: int = 0
var nivel: String = "fácil"
const GRAVEDAD: float = 980.0</pre>
<table class="scroll"><tr><th>Tipo</th><th>Ejemplo</th><th>Nota</th></tr>
<tr><td>int</td><td>42</td><td>número entero</td></tr>
<tr><td>float</td><td>3.14</td><td>siempre con punto decimal</td></tr>
<tr><td>bool</td><td>true / false</td><td></td></tr>
<tr><td>String</td><td>"texto"</td><td>comillas dobles o simples</td></tr>
<tr><td>Vector2</td><td>Vector2(3, 5)</td><td>posición/dirección en 2D</td></tr>
<tr><td>Array</td><td>[1, "a", true]</td><td>puede mezclar tipos</td></tr>
<tr><td>Dictionary</td><td>{"clave": valor}</td><td>pares clave-valor</td></tr>
<tr><td>null</td><td>null</td><td>sin valor; nada</td></tr>
<tr><td>Color</td><td>Color(1, 0, 0)</td><td>rojo (y transparencia)</td></tr>
<tr><td>NodePath</td><td>^"Hijo/Boton"</td><td>ruta a un nodo</td></tr>
</table>

<h3>Operadores</h3>
<pre>a + b   a - b   a * b   a / b   a % b
a == b  a != b  a &lt; b   a &gt; b  a &lt;= b  a &gt;= b
a and b   a or b   not a
x in lista        # ¿está dentro?
texto + "otro"    # concatenar strings
n ** 2            # potencia</pre>
<div class="warn"><b>Cuidado</b><code>5 / 2</code> da <code>2</code> (división entera). Usa <code>5.0 / 2</code> para <code>2.5</code>. Para el resto de floats existe <code>fmod()</code>.</div>

<h3>Condicionales</h3>
<pre>if vida &lt;= 0:
    morir()
elif vida &lt; 30:
    print("herido")
else:
    print("bien")

# ternario: valor = A si condición else B
var color = "rojo" if vida &lt; 20 else "verde"</pre>

<h3>Bucles</h3>
<pre>for i in range(5):        # 0 1 2 3 4
    print(i)

for nombre in ["Ana", "Luis"]:
    print(nombre)

for clave in {"a": 1, "b": 2}:   # recorre CLAVES
    print(clave)

var i := 0
while i &lt; 3:
    i += 1</pre>

<h3>Funciones</h3>
<pre>func sumar(a: int, b: int = 0) -> int:
    return a + b

func saludar(nombre := "mundo") -> void:
    print("Hola ", nombre)

var r := sumar(2, 3)     # 5
saludar()                # Hola mundo</pre>
<p><code>-> void</code> significa "no devuelve nada". Si devuelve, pon el tipo (<code>-> int</code>, <code>-> Vector2</code>).</p>

<h3>Strings</h3>
<pre>var nombre := "Ana"
var s := "Hola " + nombre           # concatenar
var f := "Hola %s, tienes %d años" % [nombre, 30]
var g := "Hola {0}".format([nombre])
print(s.to_upper())                 # ANA
print("a,b,c".split(","))           # ["a","b","c"]
print(str(42) + " años")            # convertir número a texto</pre>

<h3>Arrays</h3>
<pre>var a := [10, 20, 30]
a.append(40)          # añadir al final
a.insert(0, 5)        # insertar en posición
a.erase(20)           # borrar por valor
a.remove_at(0)        # borrar por índice
print(a.size())       # cantidad
print(a[0])           # primer elemento
print(a.has(30))      # true
a.sort()              # ordenar
for x in a: print(x)</pre>
<p>Los índices empiezan en <strong>0</strong>. Un array de 3 elementos tiene índices 0, 1 y 2; <code>a[3]</code> da error.</p>

<h3>Dictionaries</h3>
<pre>var d := {"oro": 50, "vida": 3}
print(d["oro"])              # 50
d["vida"] = 2                # modificar
d["magia"] = 10              # añadir
print(d.has("oro"))          # true
print(d.get("mana", 0))      # 0 si no existe
print(d.keys())              # ["oro","vida","magia"]
for k in d:
    print(k, " = ", d[k])</pre>

<h3>Matemáticas</h3>
<pre>abs(-5)            # 5
min(3, 8)          # 3
max(3, 8)          # 8
clamp(15, 0, 10)   # 10
round(2.6)         # 3
floor(2.9)         # 2
ceil(2.1)          # 3
sqrt(16)           # 4
pow(2, 3)          # 8
randi_range(1, 6)  # entero aleatorio
randf()            # float entre 0 y 1
lerp(0, 10, 0.5)   # 5 (interpolar)</pre>

<h3>Vector2 (2D)</h3>
<pre>var p := Vector2(100, 50)
p.x  p.y
p + Vector2(10, 0)     # mover
p.length()             # distancia al origen
p.normalized()         # dirección de longitud 1
p.distance_to(Vector2.ZERO)
p.lerp(Vector2(0, 0), 0.1)
Vector2.ZERO  Vector2.UP  Vector2.DOWN  Vector2.LEFT  Vector2.RIGHT</pre>
<p>En 2D, la Y crece hacia <strong>abajo</strong>: <code>Vector2.UP</code> es <code>(0, -1)</code>.</p>

<h3>Entrada</h3>
<pre># teclado
if Input.is_action_pressed("ui_right"):   # mantenida
    pass
if Input.is_action_just_pressed("ui_accept"):  # solo el frame que baja
    pass

# evento
func _input(event: InputEvent) -> void:
    if event.is_action_pressed("saltar"):
        pass

# vector de dirección con 4 acciones
var dir := Input.get_vector("izquierda", "derecha", "arriba", "abajo")</pre>

<h3>Nodos y escenas</h3>
<pre>@onready var hijo: Label = $Hijo
@onready var unico: Button = %Boton   # nodo único
var escena := preload("res://Bala.tscn")
var bala := escena.instantiate()
add_child(bala)
bala.global_position = global_position   # después de add_child
bala.queue_free()                        # borrar (al final del frame)
get_tree().change_scene_to_file("res://Nivel2.tscn")
get_tree().reload_current_scene()        # reiniciar el nivel</pre>

<h3>Grupos y autoload</h3>
<pre>add_to_group("enemigos")
if is_in_group("enemigos"):
    print("soy enemigo")
get_tree().get_nodes_in_group("enemigos")     # Array de nodos
get_tree().call_group("enemigos", "pausar")   # llamar a todos

# Autoload: Ajustes del proyecto → Globals → Autoload
Puntuacion.sumar(10)   # se accede por el nombre del singleton</pre>

<h3>Pausa y temporizadores</h3>
<pre>get_tree().paused = true
# en el nodo que debe seguir vivo:
process_mode = Node.PROCESS_MODE_ALWAYS

await get_tree().create_timer(1.5).timeout   # esperar sin bloquear
$Timer.start(2.0)                            # nodo Timer
$Timer.timeout.connect(_al_terminar)</pre>

<h3>Guardar datos</h3>
<pre>const RUTA := "user://partida.json"

# guardar
var f := FileAccess.open(RUTA, FileAccess.WRITE)
f.store_string(JSON.stringify({"puntos": 10, "nivel": 2}))

# cargar
if FileAccess.file_exists(RUTA):
    var f2 := FileAccess.open(RUTA, FileAccess.READ)
    var datos = JSON.parse_string(f2.get_as_text())

# ajustes simples con ConfigFile
var cfg := ConfigFile.new()
cfg.set_value("audio", "volumen", 0.8)
cfg.save("user://config.cfg")</pre>

<h3>Señales</h3>
<pre>signal vida_cambiada(nueva: int)   # declarar
vida_cambiada.emit(50)             # emitir
boton.pressed.connect(_al_pulsar)  # conectar
boton.pressed.disconnect(_al_pulsar)
await get_tree().create_timer(1.0).timeout  # esperar 1 segundo</pre>

<h3>Avisos frecuentes en el editor</h3>
<table class="scroll"><tr><th>Aviso</th><th>Qué significa</th></tr>
<tr><td>UNUSED_VARIABLE</td><td>una variable que no usas; bórrala o usa <code>_</code></td></tr>
<tr><td>UNSAFE_PROPERTY_ACCESS</td><td>acceso sin tipo: añade tipo a la variable</td></tr>
<tr><td>INTEGER_DIVISION</td><td>estás dividiendo enteros y perderás decimales</td></tr>
<tr><td>SHADOWED_VARIABLE</td><td>una variable tapa a otra con el mismo nombre</td></tr>
<tr><td>STANDALONE_EXPRESSION</td><td>una expresión que no hace nada (suele ser <code>algo == 3</code> en vez de <code>if</code>)</td></tr>
</table>

<h3>Fragmentos listos para copiar</h3>
<pre># Contar cuántos enemigos quedan
print(get_tree().get_nodes_in_group("enemigos").size())

# Aleatorio entre dos enteros (incluidos)
var n := randi_range(1, 6)

# Esperar dos segundos sin bloquear el juego
await get_tree().create_timer(2.0).timeout

# Mover un nodo suavemente hacia un punto
position = position.lerp(destino, 0.1)

# Girar mirando la dirección del movimiento
rotation = velocity.angle()</pre>
`
},

/* ------------------------------------------------------------------ */
{
  id: 'apendice',
  t: 'Apéndice: soluciones y glosario',
  icon: '📝',
  sum: 'Respuestas de los ejercicios y palabras clave',
  kw: 'soluciones respuestas glosario apéndice apendice ejercicios final',
  cat: 'extra',
  body: `
<h3>Soluciones de los ejercicios del Laboratorio</h3>
<p><b>Fase 1 · ¿Cuánto vale?</b></p>
<pre>var vida := 100
vida -= 30          # 70
print(vida)         # imprime 70</pre>

<p><b>Fase 2 · Función que devuelve</b></p>
<pre>func calcular_daño(ataque: int, defensa: int) -> int:
    return max(1, ataque - defensa)

print(calcular_daño(10, 3))   # 7
print(calcular_daño(2, 5))    # 1 (nunca 0 ni negativo)</pre>

<p><b>Fase 3 · Menú con señales</b></p>
<pre>extends Control

signal jugar_pedido

func _ready() -> void:
    $VBox/Jugar.pressed.connect(_on_jugar)
    $VBox/Salir.pressed.connect(_on_salir)

func _on_jugar() -> void:
    jugar_pedido.emit()

func _on_salir() -> void:
    get_tree().quit()</pre>

<p><b>Fase 4 · Mantener pulsado para mover</b></p>
<pre>extends CharacterBody2D

@export var velocidad := 220.0
var direccion := 0.0

func _ready() -> void:
    # TouchScreenButton emite pressed / released (no button_down / button_up)
    $UI/FlechaIzq.pressed.connect(func() -> void: direccion = -1.0)
    $UI/FlechaIzq.released.connect(func() -> void: direccion = 0.0)
    $UI/FlechaDer.pressed.connect(func() -> void: direccion = 1.0)
    $UI/FlechaDer.released.connect(func() -> void: direccion = 0.0)
    $UI/Salto.pressed.connect(_saltar)

func _saltar() -> void:
    if is_on_floor():
        velocity.y = -420.0

func _physics_process(delta: float) -> void:
    if not is_on_floor():
        velocity.y += 980.0 * delta
    velocity.x = direccion * velocidad
    move_and_slide()</pre>
<p class="mini">Si usas nodos <code>Button</code> de UI en vez de <code>TouchScreenButton</code>, cambia <code>pressed</code>/<code>released</code> por <code>button_down</code>/<code>button_up</code>.</p>

<p><b>Fase 5 · Instanciar balas</b></p>
<pre>extends Node2D

@export var escena_bala: PackedScene
@export var intervalo := 0.4
var puede_disparar := true

func _process(delta: float) -> void:
    if Input.is_action_pressed("disparar") and puede_disparar:
        var bala := escena_bala.instantiate()
        add_child(bala)                          # primero al árbol
        bala.global_position = global_position   # luego al mundo
        puede_disparar = false
        await get_tree().create_timer(intervalo).timeout
        puede_disparar = true</pre>

<p><b>Fase 6 · Guardar puntuación máxima</b></p>
<pre>const RUTA := "user://record.cfg"

func guardar_record(puntos: int) -> void:
    var f := ConfigFile.new()
    f.set_value("partida", "record", puntos)
    f.save(RUTA)

func cargar_record() -> int:
    var f := ConfigFile.new()
    if f.load(RUTA) != OK:
        return 0
    return int(f.get_value("partida", "record", 0))</pre>

<h3>Glosario</h3>
<table class="scroll">
<tr><th>Término</th><th>Qué es</th></tr>
<tr><td>Nodo</td><td>pieza básica del juego (dibuja, colisiona, recibe input...).</td></tr>
<tr><td>Escena</td><td>árbol de nodos guardado en un <code>.tscn</code> con nodo raíz.</td></tr>
<tr><td>Árbol de escena</td><td>todos los nodos vivos del juego, bajo <code>/root</code>.</td></tr>
<tr><td>Script</td><td>archivo <code>.gd</code> pegado a un nodo; es su "cerebro".</td></tr>
<tr><td>Señal</td><td>aviso que un objeto emite; otros se conectan para reaccionar.</td></tr>
<tr><td>@onready</td><td>inicializa la variable cuando el nodo ya está listo (en <code>_ready</code>).</td></tr>
<tr><td>@export</td><td>muestra la variable en el Inspector para editarla sin tocar el código.</td></tr>
<tr><td>Singleton / autoload</td><td>nodo global disponible desde cualquier script (ver Ajustes del proyecto).</td></tr>
<tr><td>PackedScene</td><td>escena "empaquetada" lista para instanciar.</td></tr>
<tr><td>delta</td><td>tiempo en segundos desde el frame anterior; sirve para que la velocidad no dependa del framerate.</td></tr>
<tr><td>_process</td><td>se llama cada frame dibujado; para animaciones y lógica visual.</td></tr>
<tr><td>_physics_process</td><td>se llama a ritmo fijo (60/s por defecto); para física y colisiones.</td></tr>
<tr><td>Callable</td><td>referencia a una función (lo que pasas a <code>connect</code>).</td></tr>
<tr><td>await</td><td>pausa la función hasta que ocurra una señal, sin bloquear el juego.</td></tr>
<tr><td>void</td><td>tipo de función que no devuelve nada.</td></tr>
<tr><td>fps</td><td>fotogramas por segundo; en móvil busca 60 estables.</td></tr>
</table>

<h3>Fin</h3>
<p>Has visto variables, tipos, condiciones, bucles, funciones, señales, nodos, orden de ejecución, botones, táctil, exportación a Android y los errores más habituales. El siguiente paso no es leer más: <b>hacer un juego pequeño y acabarlo</b>.</p>
<div class="tip"><b>Reto final</b>Haz un juego que quepa en una pantalla: un personaje que esquiva obstáculos durante 30 segundos, con pantalla de inicio, puntuación y "has perdido". Publica el APK para ti. Ese proyecto vale más que 50 tutoriales.</div>
`
}
];

/* =========================================================================
   Curso · Parte 4: temporizadores, grupos, escenas, pausa y Android
   (lecciones 19-24)
   ========================================================================= */
window.COURSE.push(

/* ================================================================= 19 */
{
  id: 19, part: 'p4',
  t: 'Temporizadores y await',
  sum: 'Esperar sin congelar el juego: Timer, create_timer y corrutinas',
  kw: 'timer temporizador await esperar timeout corrutina create_timer one_shot',
  lines: [
    ['await get_tree().create_timer(1.5).timeout',
     '<code>await</code> pausa <b>esta función</b> hasta que ocurra algo, sin bloquear el resto del juego. Aquí espera 1.5 segundos.',
     'El juego sigue corriendo: el jugador se mueve, los enemigos viven. Solo se detiene esta función.'],
    ['print("pasaron 1.5 segundos")',
     'Esta línea se ejecuta cuando termina la espera.',
     'await convierte la función en una <b>corrutina</b>: se puede pausar y reanudar.'],
    ['@onready var timer: Timer = $Timer',
     'Un nodo <b>Timer</b> hace lo mismo pero desde el editor: tiene wait_time, one_shot y la señal timeout.',
     'Es útil cuando quieres verlo en la escena y pararlo con <code>timer.stop()</code>.'],
    ['func _ready() -> void:\n    timer.timeout.connect(_on_timeout)',
     'El Timer emite <code>timeout</code> cada vez que termina. Con one_shot = true, solo una vez.',
     'Con autostart = true empieza solo al entrar en la escena.'],
    ['func _on_timeout() -> void:\n    print("¡Timer!")',
     'La función reacciona al final de cada cuenta. Si one_shot es false, se repite.',
     'Aquí puedes reiniciar el tiempo cambiando wait_time antes de que vuelva a empezar.'],
    ['timer.start(2.0)',
     'También puedes iniciarlo por código, con un tiempo concreto (en segundos).',
     'Útil para efectos variables: esperar más según la dificultad.'],
    ['func _process(delta: float) -> void:\n    contador += delta',
     'La tercera forma: acumular tiempo a mano en el bucle. Más control, más código.',
     'Si necesitas precisión extrema o muchas cuentas simultáneas, esta es la más flexible.'],
    ['    if contador >= 1.0:\n        contador = 0.0\n        hacer_algo()',
     'Al llegar al tiempo objetivo, ejecutas la acción y reinicias el contador.',
     'Ojo: si el frame dura más que el intervalo, puedes perder cuentas. Para esos casos, resta en vez de poner 0.']
  ],
  full:
`extends Node2D

@onready var timer: Timer = $Timer
var contador := 0.0

func _ready() -> void:
    timer.timeout.connect(_on_timeout)
    _esperar_y_avisar()
    timer.start(2.0)

func _esperar_y_avisar() -> void:
    await get_tree().create_timer(1.5).timeout
    print("Pasaron 1.5 s (await)")

func _on_timeout() -> void:
    print("Timeout del nodo Timer")

func _process(delta: float) -> void:
    contador += delta
    if contador >= 5.0:
        contador -= 5.0
        print("Han pasado 5 s (contador)")`,
  compare: [
    {
      t: 'Tres formas de esperar',
      items: [
        { h: 'await create_timer', p: 'La más corta. Ideal para secuencias dentro de una función.', code: 'await get_tree().create_timer(1.0).timeout\nprint("listo")', good: 'Secuencias: "espera, aparece, espera, explota".', color: '#3ddc84' },
        { h: 'Nodo Timer', p: 'Visible en la escena, configurable, se puede parar y consultar.', code: 'timer.wait_time = 1.0\ntimer.one_shot = true\ntimer.timeout.connect(_f)\ntimer.start()', good: 'Cuando el editor o el diseñador deben verlo.', color: '#4da3ff' },
        { h: 'Contador con delta', p: 'Control total, pero tú gestionas el tiempo.', code: 'contador += delta\nif contador > 1.0:\n    contador = 0.0\n    _f()', good: 'Varios temporizadores a la vez o lógica compleja.', color: '#ffc857' }
      ]
    },
    {
      t: 'await vs bucle bloqueante',
      items: [
        { h: 'Bucle que espera (malo)', code: 'while true:\n    pass   # ¡congela el juego!', bad: 'El hilo principal se bloquea: la pantalla no responde.', color: '#ff6b6b' },
        { h: 'await (bueno)', code: 'while true:\n    await get_tree().create_timer(1.0).timeout\n    print("tick")', good: 'Espera sin bloquear el resto del juego.', color: '#3ddc84' }
      ]
    }
  ],
  uso: [
    'Hacer secuencias: "espera 1 s, muestra cartel, espera 2 s, carga escena".',
    'Cadencia de disparo, regeneración de vida, aparición de enemigos.',
    'Efectos temporales: parpadeo de daño, invulnerabilidad breve.',
    'Esperas en animaciones sin bloquear la partida.'
  ],
  como: [
    'await guarda el punto de la función y devuelve el control al motor; al llegar la señal, continúa.',
    'El temporizador de create_timer cuenta con el reloj del juego, que se detiene si pausas con get_tree().paused (salvo process_always).',
    'Un nodo Timer tiene process_callback: puede contar en _process o en _physics_process.'
  ],
  otras: [
    'Puedes hacer await de <b>cualquier señal</b>: <code>await boton.pressed</code>, <code>await animacion.animation_finished</code>.',
    'Para esperar un frame: <code>await get_tree().process_frame</code>.',
    'Para esperar el final de un tween: <code>await tween.finished</code>.'
  ],
  notes: [
    ['err', 'No uses await dentro de _physics_process para esperar entre disparos: se irá acumulando una corrutina por llamada. Usa una variable de cadencia.'],
    ['warn', 'Si el nodo se libera mientras la función está en await, al reanudar puede dar error de instancia liberada. Comprueba <code>is_instance_valid(self)</code> si es delicado.'],
    ['tip', 'await no hace el código "más lento": solo lo pausa hasta la señal.'],
    ['note', 'En Godot 3 esto era <code>yield</code>. En Godot 4 se usa await con el nombre de la señal al final.']
  ],
  extra: [
    'create_timer acepta un segundo parámetro: process_always (false por defecto, se detiene en pausa).',
    'Puedes guardar un tween/timer en variable para cancelarlo después.',
    'Los Timer con wait_time menor de 0.05 s no son precisos: mide con el frame real.'
  ],
  q: [
    ['¿Qué hace await get_tree().create_timer(2.0).timeout?', ['Congela el juego 2 s', 'Pausa esa función 2 s sin bloquear el juego', 'Crea un nodo Timer', 'Espera al jugador'], 1, 'Solo se pausa la función: el juego sigue.'],
    ['¿Qué señal emite un Timer al terminar?', ['pressed', 'timeout', 'finished', 'tick'], 1, 'timeout es la señal del Timer.'],
    ['Si one_shot es true, el Timer...', ['se repite para siempre', 'se ejecuta una sola vez', 'no funciona', 'se pausa'], 1, 'Con one_shot solo hay una cuenta.'],
    ['¿En Godot 3 cómo se hacía esta espera?', ['await', 'yield', 'wait', 'sleep'], 1, 'yield fue reemplazado por await en Godot 4.']
  ]
},

/* ================================================================= 20 */
{
  id: 20, part: 'p4',
  t: 'Grupos, autoload y cambio de escena',
  sum: 'Lo global en Godot: grupos, singletons y saltar entre pantallas',
  kw: 'grupo group autoload singleton global cambio escena change_scene jugador game_manager',
  lines: [
    ['add_to_group("enemigos")',
     '<code>add_to_group("enemigos")</code> etiqueta el nodo como parte de un grupo. Sirve para encontrarlo y afectar a todos a la vez.',
     'Se puede añadir desde el editor (pestaña Nodo → Grupos) o por código.'],
    ['get_tree().get_nodes_in_group("enemigos")',
     'Devuelve un array con todos los nodos vivos del grupo.',
     'Si quitas y añades nodos, el grupo se actualiza solo: no hay que mantener listas a mano.'],
    ['for enemigo in get_tree().get_nodes_in_group("enemigos"):',
     'Recorre a todos los enemigos para hacer lo mismo: pausarlos, matarlos, avisarles.',
     'Es una forma de comunicación "por etiqueta" sin referencias directas.'],
    ['    enemigo.queue_free()',
     'Aquí los elimina a todos. Cuida cuándo lo haces: borrar mientras el árbol está procesando puede necesitar call_deferred.'],
    ['get_tree().call_group("enemigos", "pausar")',
     'Llama a la función "pausar" de todos los nodos del grupo que la tengan. Ignora a los que no.',
     'Muy útil para acciones masivas en una línea.'],
    ['# Project Settings → Globals → Autoload',
     'Un <b>autoload</b> (singleton) es una escena/script que existe siempre, por encima de todos los cambios de escena. Se accede por su nombre desde cualquier script.',
     'Perfecto para puntuación, configuración, sonido y estado global de la partida.'],
    ['Puntuacion.sumar(10)',
     'Se usa el nombre del autoload como si fuera un nodo global. No hace falta get_node.',
     'El autoload no se destruye al cambiar de escena: los datos sobreviven.'],
    ['get_tree().change_scene_to_file("res://Nivel2.tscn")',
     'Sustituye la escena actual por otra. Es la forma estándar de cambiar de nivel o de menú a juego.',
     'La escena anterior se destruye: guarda antes lo que quieras conservar (en un autoload o en user://).']
  ],
  full:
`extends Node2D
## Script de un nivel.

func _ready() -> void:
    # registrar el grupo de jugadores
    add_to_group("jugador")

func matar_enemigos() -> void:
    for enemigo in get_tree().get_nodes_in_group("enemigos"):
        enemigo.queue_free()
    print("Enemigos restantes: ",
        get_tree().get_nodes_in_group("enemigos").size())

func pasar_de_nivel() -> void:
    # el autoload Puntuacion guarda datos entre escenas
    Puntuacion.sumar(100)
    get_tree().change_scene_to_file("res://Nivel2.tscn")`,
  compare: [
    {
      t: 'Comunicar nodos: tres herramientas',
      items: [
        { h: 'Señales', p: 'Para avisos de un nodo a sus oyentes. Lo más limpio y desacoplado.', code: 'boton.pressed.connect(_on_pressed)', good: 'Un emisor, varios receptores, sin referencias cruzadas.', color: '#3ddc84' },
        { h: 'Grupos', p: 'Para localizar/afectar a muchos nodos con una etiqueta.', code: 'get_tree().call_group("enemigos", "pausar")', good: 'Acciones masivas y búsquedas por tipo.', color: '#4da3ff' },
        { h: 'Autoload', p: 'Para estado global que sobrevive a cambios de escena.', code: 'Puntuacion.puntos += 10', good: 'Datos compartidos entre pantallas.', color: '#b48cff' }
      ]
    },
    {
      t: 'Guardar datos entre escenas',
      items: [
        { h: 'Con autoload', p: 'Rápido y vivo mientras el juego corre. Para datos de la sesión.', code: '# Autoload: Estado.gd\nextends Node\nvar puntos := 0', good: 'Puntuación, vida, nivel actual.', color: '#3ddc84' },
        { h: 'En disco (user://)', p: 'Sobrevive incluso a cerrar la app. Para partidas guardadas y récords.', code: 'var f := FileAccess.open("user://save.dat", FileAccess.WRITE)\nf.store_var(datos)', good: 'Persistencia real.', color: '#ffc857' }
      ]
    }
  ],
  uso: [
    'Marcar enemigos, monedas y jugadores con grupos para encontrarlos sin rutas.',
    'Guardar puntos y configuración en un autoload entre escenas.',
    'Cambiar de menú a juego, de nivel a nivel, de juego a game over.',
    'Aplicar acciones en masa: pausar todos los enemigos, activar todas las luces.'
  ],
  como: [
    'Un autoload es un nodo hijo de /root que se crea antes que la escena principal y nunca se elimina al cambiar de escena.',
    'Los grupos son listas manejadas por el SceneTree: no hay que mantenerlas.',
    'change_scene_to_file descarga la escena actual y carga la nueva al final del frame.'
  ],
  otras: [
    'Puedes comprobar si un nodo está en un grupo: <code>is_in_group("enemigos")</code>.',
    'Para pruebas: <code>get_tree().reload_current_scene()</code> reinicia el nivel.',
    'Para un cambio de escena con transición: carga antes con <code>ResourceLoader.load_threaded_request</code> y muestra una pantalla de carga.'
  ],
  notes: [
    ['warn', 'No abuses del autoload como cajón de sastre: si todo es global, todo depende de todo y se vuelve inmantenible.'],
    ['err', 'Llamar change_scene_to_file desde _ready de la escena actual puede ser problemático; hazlo con call_deferred o desde un input.'],
    ['tip', 'Puedes previsualizar el autoload como cualquier escena y editarlo en el editor.'],
    ['note', 'El orden de carga de los autoloads es el de la lista en Ajustes del proyecto.']
  ],
  extra: [
    'Los grupos son solo etiquetas de nodos: para colisiones se usan las capas y máscaras de física, que son otra cosa.',
    'Un autoload puede ser una escena completa (con UI, música, etc.).',
    'Los datos guardados en user:// en Android están en el almacenamiento privado de la app.'
  ],
  q: [
    ['¿Qué hace add_to_group("enemigos")?', ['Crea un enemigo', 'Etiqueta el nodo en un grupo', 'Cambia de escena', 'Lo hace inmortal'], 1, 'Los grupos permiten encontrarlo y afectarlo en masa.'],
    ['¿Cómo se accede a un autoload llamado Puntuacion?', ['get_node("Puntuacion")', 'Puntuacion.sumar(10)', 'global.Puntuacion', 'autoload.Puntuacion'], 1, 'El autoload está disponible como un nombre global.'],
    ['¿Qué pasa con un autoload al cambiar de escena?', ['Se borra', 'Se reinicia', 'Se mantiene vivo', 'Se duplica'], 2, 'Sobrevive a los cambios: por eso guarda datos globales.'],
    ['Para cambiar de nivel se usa:', ['load_scene()', 'change_scene_to_file()', 'set_scene()', 'goto()'], 1, 'get_tree().change_scene_to_file(ruta) cambia la escena actual.']
  ]
},

/* ================================================================= 21 */
{
  id: 21, part: 'p4',
  t: '¿Script en Main o en el nodo de la función?',
  sum: 'La decisión de arquitectura más importante al empezar',
  kw: 'main script arquitectura padre hijo acoplar funcion organizar centralizar refactor',
  lines: [
    ['extends Node2D\n## Main: solo coordina',
     'El nodo <b>Main</b> es el director de orquesta de la escena: conoce a sus hijos y les pide cosas. No debería saber cómo funcionan por dentro.',
     'Sirve para "qué pasa cuando el jugador muere": cosas de la partida, no del personaje.'],
    ['@onready var jugador := $Jugador',
     'Main obtiene referencia a sus hijos con @onready. Puede llamarles funciones: llamar hacia abajo.',
     'Si un hijo cambia de escena interna, Main no se rompe, porque solo usa su interfaz pública.'],
    ['    jugador.morir()',
     'Main puede pedirle al jugador que haga algo propio del jugador (reiniciarse, curarse). Lo que <b>no</b> debe hacer es mover su sprite o tocar sus colliders.',
     'Llamar hacia abajo está bien; lo peligroso es el abajo que sabe cosas del de arriba.'],
    ['extends CharacterBody2D\n## Jugador: dueño de su comportamiento',
     'El script del jugador vive pegado al nodo Jugador. Gestiona su movimiento, su vida, su animación y emite señales cuando algo importante ocurre.',
     'Si copies este nodo a otra escena, sigue funcionando: es reutilizable.'],
    ['signal murio',
     'El jugador avisa con una señal cuando muere. No llama a Main directamente: no sabe que Main existe.',
     'Avisar hacia arriba con señales es la regla de oro.'],
    ['func _ready() -> void:\n    $BarraVida.max_value = vida_max',
     'El jugador se encarga de sus propios hijos (barra, sprite, colisión). Nadie más debería tocar sus hijos internos.',
     'Esto mantiene encapsulado el nodo: su interior es privado.'],
    ['# En Main:\njugador.murio.connect(_on_jugador_muio)',
     'Main escucha esa señal y decide qué hacer a nivel de partida: pausar, mostrar game over, reiniciar nivel.',
     'El jugador no necesita saber qué se hace después. Solo avisa.'],
    ['func _on_jugador_muio() -> void:\n    get_tree().paused = true',
     'La reacción global es responsabilidad de quien gestiona la escena: Main.',
     'Si hay que sumar puntos, igual: el jugador avisa, Main decide; o un autoload de puntuación.']
  ],
  full:
`# ===== Archivo 1: Main.gd (pegado al nodo raíz Main) =====
# ===== Archivo 2: Jugador.gd (pegado al nodo Jugador) =====
extends Node2D

@onready var jugador: CharacterBody2D = $Jugador
@onready var ui: Control = $UI

func _ready() -> void:
    jugador.murio.connect(_on_jugador_murio)
    jugador.vida_cambiada.connect(_on_vida_cambiada)

func _on_jugador_murio() -> void:
    # lógica de PARTIDA, aquí es donde tiene sentido
    ui.mostrar_game_over()
    get_tree().paused = true

func _on_vida_cambiada(nueva: int) -> void:
    ui.actualizar_barra(nueva)

# ---- Jugador.gd (pegado al nodo Jugador) ----
extends CharacterBody2D

signal murio
signal vida_cambiada(nueva: int)

@export var vida_max := 100
var vida := 100

@onready var sprite: Sprite2D = $Sprite2D
@onready var barra: ProgressBar = $BarraVida

func _ready() -> void:
    vida = vida_max
    barra.max_value = vida_max
    barra.value = vida

func recibir_dano(cantidad: int) -> void:
    vida = max(0, vida - cantidad)
    vida_cambiada.emit(vida)
    barra.value = vida
    _parpadeo()
    if vida == 0:
        murio.emit()

func _parpadeo() -> void:
    sprite.modulate = Color.RED
    await get_tree().create_timer(0.1).timeout
    sprite.modulate = Color.WHITE`,
  compare: [
    {
      t: 'El mismo botón, en dos sitios',
      items: [
        { h: 'Código del botón en Main', p: 'Main conoce la ruta exacta y el comportamiento del botón. Si el botón cambia, Main se rompe.', code: '# Main.gd\n@onready var b := $UI/Menu/Jugar\n\nfunc _ready() -> void:\n    b.pressed.connect(_on_jugar)\n\nfunc _on_jugar() -> void:\n    # ...', bad: 'Escenas acopladas y Main gigante.', color: '#ff6b6b' },
        { h: 'Código del botón en el menú', p: 'El menú gestiona sus botones y avisa con una señal. Main (o quien lo use) reacciona.', code: '# Menu.gd\nsignal jugar_pedido\n\nfunc _ready() -> void:\n    %Jugar.pressed.connect(_on_jugar)\n\nfunc _on_jugar() -> void:\n    jugar_pedido.emit()', good: 'El menú es reutilizable y Main no depende de su interior.', color: '#3ddc84' }
      ]
    },
    {
      t: 'Regla de decisión rápida',
      items: [
        { h: '¿Es de la partida?', p: 'Pausa, fin de nivel, cargar siguiente escena, game over.', code: '# Main / Nivel', good: 'Coordina a todos.', color: '#4da3ff' },
        { h: '¿Es de un objeto concreto?', p: 'Moverse, disparar, curarse, animarse.', code: '# Jugador / Enemigo / Bala', good: 'El nodo es dueño de sí mismo.', color: '#3ddc84' }
      ]
    }
  ],
  uso: [
    'Decidir dónde pegar cada script al organizar una escena nueva.',
    'Evitar el "script Main de 1000 líneas" que todo el mundo acaba odiando.',
    'Reutilizar escenas (un enemigo, un menú) en varios niveles.',
    'Refactorizar un proyecto que ya empezó mal: separar por responsabilidades.'
  ],
  como: [
    'Godot no obliga a nada: puedes poner todo en Main. Pero pagarás el precio en mantenimiento.',
    'La regla "llamar hacia abajo, avisar hacia arriba" (call down, signal up) es lo que recomienda la documentación de organización de escenas.',
    'Cada script debe tener una responsabilidad clara y un nombre que la describa.'
  ],
  otras: [
    'Puedes usar un autoload como gestor global (GameManager) para cosas que sobreviven a escenas.',
    'Si dos hermanos necesitan hablarse, que hable el padre: mediación.',
    'Los @export de nodos son otra forma de inyectar referencias sin rutas fijas.'
  ],
  notes: [
    ['warn', 'No uses get_parent() desde un hijo para llamar al padre. Si te hace falta, probablemente debería ser una señal.'],
    ['err', 'Pegar un mismo .gd a tipos de nodo distintos acaba en bugs de null en @onready.'],
    ['tip', 'Antes de añadir código a Main, pregúntate: "si este nodo se copia a otra escena, ¿seguiría funcionando?" Si la respuesta es sí, el código va en el nodo.'],
    ['note', 'La guía de estilo recomienda ordenar el script: señales, constantes, variables, @onready, métodos virtuales y métodos propios.']
  ],
  extra: [
    'Un script puede cubrir varios nodos si son del mismo tipo: útil para enemigos idénticos.',
    'La UI suele ser "tonta": recibe datos y emite intenciones; no decide lógica de juego.',
    'Si Main necesita muchos @onready, quizá la escena tiene demasiadas responsabilidades.'
  ],
  q: [
    ['¿Dónde va la lógica de "mostrar game over" cuando muere el jugador?', ['En el jugador', 'En Main (gestor de la escena)', 'En la bala', 'En el autoload siempre'], 1, 'Es una decisión de partida: Main coordina.'],
    ['¿Cómo avisa un hijo a su padre?', ['Llamando a get_parent()', 'Con una señal', 'Cambiando variables globales', 'Con un print'], 1, 'Las señales desacoplan: avisar hacia arriba.'],
    ['¿Qué significa "llamar hacia abajo, avisar hacia arriba"?', ['El padre llama a hijos; los hijos emiten señales al padre', 'Todo en Main', 'Nadie se comunica', 'Los hijos llaman al padre'], 0, 'Es la regla oficial de organización de escenas.'],
    ['Si un script tiene 600 líneas y gestiona 5 nodos, deberías...', ['Dejarlo', 'Dividirlo en scripts por nodo', 'Hacerlo autoload', 'Borrarlo'], 1, 'Un script por responsabilidad.'],
    ['En el script del Jugador, declara una señal murio y emítela cuando la vida llegue a 0 (escribe las líneas clave).',
     'signal murio ... if vida == 0: murio.emit()',
     'signal murio\n\nfunc recibir_dano(cantidad: int) -> void:\n    vida = max(0, vida - cantidad)\n    if vida == 0:\n        murio.emit()',
     'El hijo avisa con una señal; Main se conecta y decide qué hacer a nivel de partida.']
  ]
},

/* ================================================================= 22 */
{
  id: 22, part: 'p4', touch: true,
  t: 'Pausa, game over y estados del juego',
  sum: 'Detener el mundo sin romper la interfaz',
  kw: 'pausa paused process_mode game over estado reiniciar reload',
  lines: [
    ['get_tree().paused = true',
     'Pausa todo el árbol: la física se detiene, _process y _physics_process dejan de llamarse en los nodos pausables, y las señales de colisión paran.',
     'La UI que quieras que siga funcionando debe estar configurada con process_mode especial.'],
    ['$UI/Pausa.process_mode = Node.PROCESS_MODE_WHEN_PAUSED',
     '<code>PROCESS_MODE_WHEN_PAUSED</code> hace que ese nodo (y sus hijos) siga procesando solo cuando el juego está pausado.',
     'Es lo normal para el menú de pausa: botones de reanudar y salir.'],
    ['$UI/Pausa.process_mode = Node.PROCESS_MODE_ALWAYS',
     '<code>PROCESS_MODE_ALWAYS</code> procesa siempre: pausado o no. Útil para música, animaciones de fondo y controles de pausa.',
     'PROCESS_MODE_PAUSABLE (por defecto) procesa solo cuando NO está pausado.'],
    ['func _unhandled_input(event: InputEvent) -> void:',
     'Para detectar la tecla de pausa aunque la UI esté enfocada. Si el propio nodo debe funcionar pausado, recuerda ponerle ALWAYS.',
     'El botón "atrás" de Android y la tecla Esc pueden usar ui_cancel.'],
    ['    if event.is_action_pressed("pausa"):',
     'Aquí alternamos la pausa. Cuidado: si el nodo está pausado, no recibe input; por eso el nodo del script debe ser ALWAYS.',
     'Alternativa: gestionar la pausa desde un autoload, que nunca se pausa por defecto (revisa su process_mode).'],
    ['    get_tree().paused = not get_tree().paused',
     'El not invierte el estado: si estaba pausado, despausa; si no, pausa. Una sola línea para el toggle.',
     'Puedes guardar el estado en una variable propia si necesitas más lógica.'],
    ['    $UI/MenuPausa.visible = get_tree().paused',
     'Mostrar u ocultar el menú según el estado.',
     'Mejor que setear visible a mano: usa una función y así siempre coincide.'],
    ['get_tree().reload_current_scene()',
     'Para el game over: reinicia la escena actual desde cero. No pausa el árbol; si estaba pausado, despausa antes.',
     'Otra opción: <code>get_tree().change_scene_to_file("res://Menu.tscn")</code>.']
  ],
  full:
`extends CanvasLayer
## Script pegado al CanvasLayer de la UI (process_mode = Always).
## Así la interfaz funciona aunque el juego esté pausado.

@onready var menu_pausa: Control = $MenuPausa
@onready var game_over: Control = $GameOver

func _ready() -> void:
    process_mode = Node.PROCESS_MODE_ALWAYS
    menu_pausa.process_mode = Node.PROCESS_MODE_WHEN_PAUSED
    menu_pausa.hide()
    game_over.hide()
    $MenuPausa/BtnReanudar.pressed.connect(_reanudar)

func _unhandled_input(event: InputEvent) -> void:
    if event.is_action_pressed("pausa"):
        _alternar_pausa()

func _alternar_pausa() -> void:
    var nuevo := not get_tree().paused
    get_tree().paused = nuevo
    menu_pausa.visible = nuevo

func _reanudar() -> void:
    get_tree().paused = false
    menu_pausa.hide()

func mostrar_game_over() -> void:
    get_tree().paused = true
    game_over.show()`,
  compare: [
    {
      t: 'process_mode: quién sigue vivo en pausa',
      items: [
        { h: 'PAUSABLE (por defecto)', p: 'Solo funciona con el juego en marcha.', code: 'enemigo, jugador, balas', good: 'Todo lo que debe congelarse.', color: '#4da3ff' },
        { h: 'WHEN_PAUSED', p: 'Solo funciona cuando el árbol está pausado.', code: 'menú de pausa, botón reanudar', good: 'Interfaz que aparece al pausar.', color: '#b48cff' },
        { h: 'ALWAYS', p: 'Funciona siempre.', code: 'música, animación de fondo, gestor de pausa', good: 'Lo que nunca debe detenerse.', color: '#3ddc84' }
      ]
    },
    {
      t: 'Dos formas de reiniciar',
      items: [
        { h: 'reload_current_scene()', p: 'Vuelve a empezar la escena actual desde cero.', code: 'get_tree().paused = false\nget_tree().reload_current_scene()', good: 'Reintentar el mismo nivel.', color: '#3ddc84' },
        { h: 'change_scene_to_file()', p: 'Carga otra escena distinta (menú o siguiente nivel).', code: 'get_tree().change_scene_to_file("res://Menu.tscn")', color: '#ffc857' }
      ]
    }
  ],
  uso: [
    'Menú de pausa con reanudar y salir.',
    'Congelar el juego al perder, mostrando puntuación.',
    'Pausas automáticas al perder foco en el móvil (opcional).',
    'Modo "cámara lenta" (con Engine.time_scale) en vez de pausa total.'
  ],
  como: [
    'SceneTree.paused corta física y procesamiento de los nodos PAUSABLE; los ALWAYS y WHEN_PAUSED siguen.',
    'El input también respeta process_mode: un nodo pausable no recibe _input mientras el árbol está pausado.',
    'El propio autoload está fuera de la escena; revisa su process_mode si debe responder a pausas.'
  ],
  otras: [
    'Para cámara lenta: <code>Engine.time_scale = 0.3</code>. Afecta a delta y a la física.',
    'Pausa solo un subárbol: cambia process_mode o usa grupos en vez de pausar el árbol completo.',
    'Para pausar automáticamente al salir de la app: <code>NOTIFICATION_APPLICATION_FOCUS_OUT</code>.'
  ],
  notes: [
    ['err', 'Si al pausar no puedes despausar, tu script de pausa está en un nodo PAUSABLE. Ponlo en ALWAYS.'],
    ['warn', 'Ojo con los temporizadores en pausa: <code>create_timer()</code> sigue contando por defecto (process_always = true). Si quieres que se detenga, pasa <code>false</code> como segundo parámetro.'],
    ['tip', 'Antes de pausar, oculta el cursor o cambia el estado visual: un juego pausado sin feedback parece colgado.'],
    ['note', 'En Android, el botón atrás dispara NOTIFICATION_WM_GO_BACK_REQUEST; ahí puedes pausar en vez de salir.']
  ],
  extra: [
    'Puedes mostrar un contador 3, 2, 1 tras reanudar usando await.',
    'PauseMode en el Inspector equivale a process_mode por código.',
    'Los tweens también respetan la pausa salvo que se configure lo contrario.'
  ],
  q: [
    ['¿Qué propiedad pausa el árbol?', ['get_tree().stop', 'get_tree().paused', 'Engine.pause', 'Node.freeze'], 1, 'SceneTree.paused congela el juego.'],
    ['¿Qué process_mode debe tener el menú de pausa?', ['PAUSABLE', 'WHEN_PAUSED o ALWAYS', 'DISABLED', 'INHERIT'], 1, 'Debe seguir respondiendo con el juego pausado.'],
    ['¿Qué hace reload_current_scene()?', ['Pausa', 'Reinicia la escena actual', 'Cierra el juego', 'Borra la escena'], 1, 'Vuelve a cargar la escena desde cero.'],
    ['Un nodo PAUSABLE mientras el árbol está pausado...', ['sigue funcionando', 'deja de procesar', 'se borra', 'se duplica'], 1, 'PAUSABLE solo procesa sin pausa.']
  ]
},

/* ================================================================= 23 */
{
  id: 23, part: 'p4',
  t: 'Tipos, avisos y errores del editor',
  sum: 'Leer lo que Godot te dice y escribir código tipado y limpio',
  kw: 'tipo warning aviso error unsafe unused shadowed compilador debug tipado',
  lines: [
    ['var vida: int = 100',
     'El tipado estático permite que el editor detecte errores <b>antes</b> de ejecutar. Si luego haces <code>vida = "hola"</code>, te avisa.',
     'También mejora el autocompletado: Godot sabe qué métodos tiene cada variable.'],
    ['@onready var jugador: CharacterBody2D = $Jugador',
     'Tipar la referencia hace que puedas escribir <code>jugador.</code> y ver todos sus métodos y propiedades. Sin tipo, solo ves las de Node.',
     'Es la razón por la que los tutoriales serios tipan todo.'],
    ['func calcular(a: int, b: int) -> int:',
     'Tipos en parámetros y retorno: la función documenta su contrato. Si devuelves otra cosa, error.',
     'El aviso UNSAFE_METHOD_ACCESS desaparece cuando los tipos son conocidos.'],
    ['if event is InputEventKey:',
     'El operador <code>is</code> comprueba el tipo en tiempo de ejecución. Después de comprobarlo, puedes usar sus propiedades específicas.',
     'Es la versión GDScript de "esto puede ser de varios tipos".'],
    ['var enemigo := cuerpo as Enemigo',
     '<code>as</code> convierte a un tipo. Si no era válido, devuelve null (no lanza error).',
     'Muy usado al recibir parámetros de señales: conviertes a tu clase y compruebas null.'],
    ['var _ignorado := 5',
     'Los nombres que empiezan por guion bajo indican que no se usan fuera de su ámbito o que no se usan aún.',
     'Evita avisos UNUSED_VARIABLE cuando el valor no se lee.'],
    ['# El editor subraya amarillo: es un aviso, no un error',
     'Amarillo = aviso (el código funciona, pero puede ser un fallo). Rojo = error (no compila).',
     'Los avisos se configuran por proyecto en Ajustes → Debug → GDScript. Conviértelos en errores si quieres disciplina total.'],
    ['assert(vida <= 100, "vida fuera de rango")',
     '<code>assert</code> comprueba una condición solo en modo debug. Si falla, el juego se pausa en el depurador.',
     'No pongas código con efectos secundarios dentro de assert: en release se elimina.']
  ],
  full:
`class_name Jugador
extends CharacterBody2D

## Datos de combate del jugador.
@export var vida_max: int = 100
@export_range(0, 100) var defensa: int = 10

var vida: int = 0

func _ready() -> void:
    vida = vida_max
    assert(vida <= vida_max, "La vida inicial no puede superar la máxima")

func recibir_dano(cantidad: int, fuente: Node = null) -> void:
    if cantidad < 0:
        push_warning("Daño negativo: se ignora")
        return
    vida = max(0, vida - max(1, cantidad - defensa))
    if fuente is CharacterBody2D:
        print("Daño de un cuerpo: ", fuente.name)`,
  compare: [
    {
      t: 'Sin tipos vs con tipos',
      items: [
        { h: 'Sin tipos (dinámico)', p: 'Escribes menos, pero el autocompletado es pobre y los errores aparecen en ejecución.', code: 'var jugador = $Jugador\njugador.saltar()\n# error solo al ejecutar si no existe saltar()', bad: 'Bugs que aparecen en el peor momento.', color: '#ff6b6b' },
        { h: 'Con tipos (estático)', p: 'Más teclas, pero el editor detecta casi todo y autocompleta todo.', code: 'var jugador: CharacterBody2D = $Jugador\njugador.saltar()  # el editor lo comprueba antes de ejecutar', good: 'Errores tempranos y autocompletado completo.', color: '#3ddc84' }
      ]
    },
    {
      t: 'Error vs aviso',
      items: [
        { h: 'Rojo: error', p: 'El script no compila o no se ejecuta. Hay que arreglarlo para poder correr.', code: 'func f() -> int:\n    return "hola"   # error de tipo', color: '#ff6b6b' },
        { h: 'Amarillo: aviso', p: 'Funciona, pero hay algo sospechoso. Muchos avisos son bugs futuros.', code: 'var vida = 10\n# UNUSED_VARIABLE si nunca la usas', color: '#ffc857' }
      ]
    }
  ],
  uso: [
    'Detectar errores de tipo al escribir, no al jugar.',
    'Mejorar autocompletado y documentación del código.',
    'Leer el panel de errores del depurador con seguridad.',
    'Usar is/as al trabajar con bases de datos de nodos o señales.'
  ],
  como: [
    'GDScript es gradualmente tipado: puedes tipar solo donde importa.',
    'El analizador revisa el script al guardarlo y subraya en el editor.',
    'En tiempo de ejecución, los tipos se comprueban si están declarados (error si no coincide).'
  ],
  otras: [
    'Puedes activar "Text Editor → Completion → Add Type Hints" en Ajustes del editor para que te añada tipos automáticamente.',
    'Las conversiones explícitas: <code>float(x)</code>, <code>int(y)</code>, <code>str(z)</code>.',
    'Los <code>class_name</code> permiten usar tu tipo en cualquier script del proyecto.'
  ],
  notes: [
    ['warn', 'UNSAFE_* no es un error, pero indica que Godot no puede garantizar tipos. Tipar lo resuelve.'],
    ['err', 'No uses assert para validar datos del jugador en producción: en release desaparece.'],
    ['tip', 'Pulsa F8 en el editor para detectar todos los errores del proyecto de una vez.'],
    ['note', 'Los avisos se pueden convertir en errores por proyecto: estricto y limpio.']
  ],
  extra: [
    'class_name registra tu script como tipo global: <code>var j: Jugador</code>.',
    'Los <code>##</code> son comentarios de documentación que salen en la ayuda del editor.',
    'El depurador (F5 → Debugger) muestra la pila de llamadas y permite pausar el juego.'
  ],
  q: [
    ['¿Qué permite el tipado estático?', ['Más líneas', 'Errores detectados antes de ejecutar', 'Pausar el juego', 'Cambiar el color'], 1, 'El analizador avisa en el editor.'],
    ['¿Qué hace el operador is?', ['Asigna', 'Comprueba el tipo en tiempo de ejecución', 'Crea un nodo', 'Es una señal'], 1, 'if x is Node2D: comprueba el tipo.'],
    ['¿Qué devuelve as si la conversión falla?', ['0', 'false', 'null', 'Error'], 2, 'as devuelve null si no puede convertir.'],
    ['¿Cuándo se ejecuta assert?', ['Siempre', 'Solo en debug', 'Solo en release', 'Nunca'], 1, 'En release se elimina del código.']
  ]
},

/* ================================================================= 24 */
{
  id: 24, part: 'p4', touch: true,
  t: 'Guardar datos y exportar a Android',
  sum: 'Persistencia con user://, ajustes de pantalla y APK',
  kw: 'guardar user fileaccess json configfile android export apk pantalla stretch',
  lines: [
    ['const RUTA := "user://partida.json"',
     '<code>user://</code> es la carpeta escribible de la app. En Android vive en el almacenamiento privado del juego y sobrevive a cerrar la app.',
     'Nunca intentes escribir en res://: dentro del APK es de solo lectura.'],
    ['FileAccess.file_exists(RUTA)',
     'Comprueba si el archivo ya existe antes de leerlo. Es la primera protección contra "jugador nuevo".',
     'Si no existe, empiezas con los valores por defecto.'],
    ['var f := FileAccess.open(RUTA, FileAccess.WRITE)',
     '<code>FileAccess.open</code> abre el archivo para escribir. Devuelve un FileAccess (o null si falla).',
     'WRITE borra el contenido anterior; READ lo abre para leer.'],
    ['f.store_string(JSON.stringify(datos))',
     'Convierte el Dictionary a texto JSON y lo escribe. Así el guardado es legible y tolerante a cambios.',
     'JSON.stringify(datos, "\\t") para dejarlo bonito.'],
    ['var texto := f.get_as_text()',
     'Al leer, traes todo el contenido como texto.',
     'Luego lo parseas con <code>JSON.parse_string(texto)</code> para recuperar el Dictionary.'],
    ['var datos = JSON.parse_string(texto)',
     'Devuelve el Dictionary (o null si el texto está mal). Comprueba siempre antes de usar.',
     'JSON convierte números a float: para puntos enteros, haz <code>int(datos["puntos"])</code>.'],
    ['Project Settings → Display → Window',
     'Aquí configuras la resolución de diseño, el modo de estirado (canvas_items) y el aspecto (expand o keep).',
     'Para móvil, pon una resolución vertical u horizontal y prueba en varios tamaños.'],
    ['Proyecto → Exportar → Android',
     'Aquí generas el APK. Necesitas el SDK de Android, JDK 17 y un keystore (puede ser el de debug para probar).',
     'Para publicar, usa un keystore de release y guárdalo: sin él no podrás actualizar la app.']
  ],
  full:
`extends Node
## Autoload "Datos" para guardar la partida.

const RUTA := "user://partida.json"

var puntos := 0
var nivel := 1
var mejor := 0

func guardar() -> void:
    var datos := {
        "puntos": puntos,
        "nivel": nivel,
        "mejor": mejor,
    }
    var f := FileAccess.open(RUTA, FileAccess.WRITE)
    if f == null:
        push_error("No se pudo abrir para escribir: " + RUTA)
        return
    f.store_string(JSON.stringify(datos, "\t"))

func cargar() -> void:
    if not FileAccess.file_exists(RUTA):
        return
    var f := FileAccess.open(RUTA, FileAccess.READ)
    if f == null:
        push_error("No se pudo abrir para leer")
        return
    var texto := f.get_as_text()
    var datos = JSON.parse_string(texto)
    if datos == null:
        push_warning("Partida corrupta: se ignora")
        return
    puntos = int(datos.get("puntos", 0))
    nivel = int(datos.get("nivel", 1))
    mejor = int(datos.get("mejor", 0))`,
  compare: [
    {
      t: 'JSON vs ConfigFile vs store_var',
      items: [
        { h: 'JSON', p: 'Legible, estándar, ideal para diccionarios anidados.', code: 'f.store_string(JSON.stringify(datos))', good: 'Partidas y datos de juego.', color: '#3ddc84' },
        { h: 'ConfigFile', p: 'INI con secciones y valores; muy simple para ajustes.', code: 'cfg.set_value("audio", "volumen", 0.8)\ncfg.save("user://config.cfg")', good: 'Opciones y preferencias.', color: '#4da3ff' },
        { h: 'store_var', p: 'Guarda tipos nativos de Godot (Vectors, nodos de recursos...). No es legible.', code: 'f.store_var(mi_vector)', good: 'Datos específicos de Godot.', color: '#b48cff' }
      ]
    },
    {
      t: 'Aspecto de pantalla en móvil',
      items: [
        { h: 'expand', p: 'Rellena todo mostrando más o menos juego según el móvil.', code: 'Stretch Aspect: expand', good: 'Plataformas y juegos con fondo continuo.', color: '#3ddc84' },
        { h: 'keep', p: 'Mantiene la proporción con barras negras si hace falta.', code: 'Stretch Aspect: keep', good: 'Puzzles y juegos con rejilla fija.', color: '#ffc857' }
      ]
    }
  ],
  uso: [
    'Guardar puntuación máxima, progreso y opciones.',
    'Recuperar la partida al abrir de nuevo la app.',
    'Ajustar el juego a pantallas de iPhone, tablet y Android.',
    'Generar el APK para instalarlo o compartirlo.'
  ],
  como: [
    'user:// apunta a una carpeta privada del juego en cada plataforma.',
    'JSON.stringify y JSON.parse_string convierten de Dictionary a texto y viceversa.',
    'El exportador empaqueta recursos y scripts y firma el APK con tu keystore.'
  ],
  otras: [
    'Puedes cifrar el guardado con <code>FileAccess.open_encrypted_with_pass</code> (mejor para datos sensibles).',
    'Para datos muy complejos: guarda un Resource propio con <code>ResourceSaver.save</code>.',
    'Antes de exportar: prueba con "Ejecutar en remoto" para ver el juego en el móvil al instante.'
  ],
  notes: [
    ['err', 'Escribir en res:// en Android falla (es de solo lectura). Usa siempre user://.'],
    ['warn', 'JSON convierte todos los números a float: convierte a int al cargar lo que necesites entero.'],
    ['tip', 'Guarda con frecuencia pero no cada frame: en escrituras, pon un temporizador de 5-10 s o guarda solo al terminar el nivel.'],
    ['note', 'En Ajustes del editor → Exportar → Android debes configurar la ruta del SDK antes de poder exportar.']
  ],
  extra: [
    'El APK de debug sirve para probar; el de release para publicar.',
    'El nombre de la app, el icono y el paquete se configuran en el preset de exportación.',
    'Si tu juego no pesa, prueba también la exportación a Web: útil para compartir un enlace.'
  ],
  q: [
    ['¿Qué ruta es escribible en todas las plataformas?', ['res://', 'user://', 'file://', 'root://'], 1, 'user:// es la carpeta privada de la app.'],
    ['¿Con qué se pasa un Dictionary a texto?', ['str()', 'JSON.stringify()', 'print()', 'to_dict()'], 1, 'JSON.stringify convierte a JSON.'],
    ['¿Qué necesitas para exportar a Android?', ['Solo Godot', 'SDK de Android y un keystore', 'Wi-Fi', 'Un iPhone'], 1, 'El exportador necesita el SDK, JDK y keystore.'],
    ['¿Qué conversión hay que hacer al cargar números de JSON?', ['A String', 'A int si los necesitas enteros', 'A bool', 'Ninguna'], 1, 'JSON devuelve floats: conviértelos con int().']
  ]
}

);

/* =========================================================================
   Curso · Parte 3: programar en Godot (lecciones 11-18)
   ========================================================================= */
window.COURSE.push(

/* ================================================================= 11 */
{
  id: 11, part: 'p3',
  t: 'Nodos, escenas y árbol de escena',
  sum: 'La base de todo Godot: qué es un nodo, una escena y el árbol',
  kw: 'nodo node escena scene arbol tree padre hijo raiz root main instancia',
  lines: [
    ['extends Node2D',
     'Un <b>nodo</b> es una pieza con una función concreta: dibujar (Sprite2D), colisionar (CharacterBody2D), mostrar texto (Label), recibir clics (Button).',
     'Un script se pega a un nodo y le da comportamiento. Sin script, el nodo sigue funcionando (dibuja, colisiona...), solo que no tiene lógica propia.'],
    ['extends CharacterBody2D',
     'Ejemplo de otro nodo: el jugador. Cada nodo elige qué "personalidad" tiene.',
     'No existe un nodo "juego". El juego es la combinación de nodos en un árbol.'],
    ['@onready var sprite = $Sprite2D',
     'Los nodos se organizan en <b>padres e hijos</b>. <code>$Sprite2D</code> busca un hijo directo con ese nombre.',
     'El nodo padre mueve, oculta y libera a sus hijos juntos: si borras al padre, los hijos desaparecen.'],
    ['    sprite.modulate = Color.RED',
     'Puedes cambiar propiedades de los hijos desde el script del padre. Aquí el hijo Sprite2D se tiñe de rojo.',
     'Esa es la ventaja del árbol: el padre controla a sus hijos; los hijos no deberían controlar al padre.'],
    ['func _ready() -> void:',
     'Cuando un nodo entra al árbol, Godot llama a sus funciones virtuales. _ready se ejecuta cuando el nodo y sus hijos ya están listos.',
     'El orden es de abajo hacia arriba: primero los hijos, después el padre.'],
    ['    print("Listo: ", name)',
     '<code>name</code> es el nombre del nodo dueño del script. Sirve para saber qué nodo está ejecutando el código.',
     'Es la mejor forma de comprobar que el script está pegado donde crees.'],
    ['var escena = preload("res://Bala.tscn")',
     'Una <b>escena</b> es un árbol de nodos guardado en un archivo .tscn con un nodo raíz. Se puede instanciar muchas veces.',
     'preload carga el archivo al compilar; load lo carga en tiempo de ejecución.'],
    ['    var bala = escena.instantiate()\n    add_child(bala)',
     '<code>instantiate()</code> crea una copia de la escena, pero aún no está en el juego. <code>add_child()</code> la mete como hija.',
     'Hasta el add_child no hay _ready, no colisiona y no se ve.']
  ],
  full:
`extends Node2D
## Este script está pegado al nodo raíz de la escena.

@onready var enemigos := $Enemigos

var escena_enemigo := preload("res://Enemigo.tscn")

func _ready() -> void:
    print("Escena lista: ", name)

    # instanciar dos enemigos dentro del contenedor
    for i in 2:
        var enemigo := escena_enemigo.instantiate()
        enemigo.position = Vector2(100 + i * 120, 200)
        enemigos.add_child(enemigo)

    print("Hijos de Enemigos: ", enemigos.get_child_count())`,
  compare: [
    {
      t: 'Nodo vs escena vs escena instanciada',
      items: [
        { h: 'Nodo', p: 'Pieza individual dentro de un árbol vivo.', code: 'Sprite2D\nCharacterBody2D\nLabel', color: '#4da3ff' },
        { h: 'Escena (.tscn)', p: 'Un árbol guardado en un archivo con nodo raíz. Plantilla reutilizable.', code: 'res://Jugador.tscn\n  Jugador (CharacterBody2D)\n    Sprite2D\n    CollisionShape2D', color: '#b48cff' },
        { h: 'Instancia', p: 'Una copia viva de una escena, ya dentro del árbol de juego.', code: 'var j := preload("res://Jugador.tscn").instantiate()\nadd_child(j)', good: 'Puedes tener 100 copias del mismo jugador/enemigo.', color: '#3ddc84' }
      ]
    },
    {
      t: 'Acceder a un nodo: $ vs get_parent()',
      items: [
        { h: 'Hacia abajo: $', p: 'Desde el padre hacia sus hijos. Preferido.', code: '@onready var boton := $UI/Boton', good: 'Rutas claras y autocompletadas.', color: '#3ddc84' },
        { h: 'Hacia arriba: get_parent()', p: 'Desde el hijo hacia el padre. Suele indicar un mal diseño.', code: 'get_parent().sumar_punto()', bad: 'Acopla el hijo a un padre concreto: no lo puedes reutilizar.', color: '#ff6b6b' }
      ]
    }
  ],
  uso: [
    'Componer el juego con piezas reutilizables: jugador, enemigos, balas, UI.',
    'Guardar partes como escenas para instanciarlas en distintos niveles.',
    'Localizar y modificar nodos por ruta desde el script.',
    'Conocer el orden de _ready para inicializar sin errores.'
  ],
  como: [
    'Al abrir el juego, Godot carga la escena principal y la cuelga de /root.',
    'Cada escena instanciada se convierte en un subárbol de nodos vivos.',
    'Las funciones virtuales (_enter_tree, _ready, _process...) las llama el motor en momentos concretos; tú solo las escribes.'
  ],
  otras: [
    'preload para rutas fijas conocidas al compilar; load para rutas dinámicas.',
    'Para nodos que siempre están en la escena (UI), usa el editor en vez de crear por código.',
    'Puedes cambiar de escena principal con <code>get_tree().change_scene_to_file("res://Nivel2.tscn")</code>.'
  ],
  notes: [
    ['warn', 'Un nodo solo se puede tener UN padre. Si haces add_child de un nodo que ya está en el árbol, se mueve de padre, no se duplica.'],
    ['err', 'Nombres con tildes o espacios en nodos: evítalos. Usa PascalCase en nodos (Jugador, BarraVida) y sin caracteres raros.'],
    ['tip', 'En el editor, arrastra un nodo con Ctrl pulsado al script para que Godot escriba el $Ruta por ti.'],
    ['note', 'Cada nodo tiene un icono de tipo. Si no sabes qué es un nodo, pulsa F1 con él seleccionado y lee su ayuda.']
  ],
  extra: [
    'El nodo raíz de la escena principal se llama habitualmente Main y suele ser Node2D o Control.',
    'Los nodos de interfaz (Control, Button, Label) viven mejor dentro de un CanvasLayer para que no se muevan con la cámara.',
    'Puedes pausar todo el árbol con get_tree().paused = true (lección 23).'
  ],
  q: [
    ['¿Qué hace instantiate()?', ['Borra la escena', 'Crea una copia de la escena pero no la añade al árbol', 'Añade un hijo', 'Guarda la escena'], 1, 'Crea el nodo; falta add_child() para que entre en el juego.'],
    ['¿Qué pasa al borrar un nodo padre?', ['Nada, los hijos siguen', 'Los hijos también se borran', 'Los hijos se mueven a /root', 'Da error'], 1, 'un padre borra todos sus descendientes.'],
    ['¿Qué función se ejecuta después de que los hijos estén listos?', ['_init', '_ready', '_process', '_enter_tree'], 1, '_ready se llama de hijos a padres: el padre sabe que sus hijos ya existen.'],
    ['¿Qué operador accede a un hijo directo?', ['$', '%', '@', '&'], 0, '$Hijo es get_node("Hijo").']
  ]
},

/* ================================================================= 12 */
{
  id: 12, part: 'p3',
  t: 'El ciclo de vida del nodo: _ready, _process, _input',
  sum: 'Cuándo se ejecuta cada función y por qué importa muchísimo',
  kw: 'ready process physics_process input enter_tree exit_tree delta ciclo vida order orden',
  lines: [
    ['func _init() -> void:',
     '<code>_init()</code> es lo primero que se ejecuta al crear el nodo, incluso antes de entrar al árbol. Aquí <b>no</b> puedes usar <code>$Hijo</code>: no existe todavía.',
     'Se usa para inicializar datos puros (contadores, listas), no para buscar nodos.'],
    ['func _enter_tree() -> void:',
     '<code>_enter_tree()</code> se llama cuando el nodo entra al árbol, de padres a hijos. Los hijos aún no están listos.',
     'Poco usado; existe para casos muy concretos (registros, avisos al árbol).'],
    ['func _ready() -> void:',
     '<code>_ready()</code> es el mejor sitio para inicializar: el nodo y todos sus hijos ya existen. Se llama de <b>hijos a padres</b>.',
     'Se ejecuta una sola vez (salvo que uses request_ready). Aquí conectas señales, lees @onready, etc.'],
    ['    print("nodo listo: ", name)',
     'Si quieres comprobar el orden, imprime en _enter_tree y en _ready del padre y del hijo: verás la secuencia exacta.',
     'Es la mejor forma de entender Godot: verlo con tus ojos.'],
    ['func _process(delta: float) -> void:',
     '<code>_process()</code> se ejecuta en <b>cada fotograma dibujado</b>. <code>delta</code> es el tiempo desde el frame anterior (ej. 0.016 s a 60 fps).',
     'Úsalo para lo visual: animaciones, suavizados, contadores de tiempo. Nada físico con colisiones.'],
    ['func _physics_process(delta: float) -> void:',
     '<code>_physics_process()</code> se ejecuta a ritmo fijo (60 veces por segundo por defecto), independiente de los fps. Es el lugar de la física y el movimiento con colisiones.',
     'delta aquí es constante (1/60 s). Por eso move_and_slide no depende del framerate.'],
    ['func _input(event: InputEvent) -> void:',
     '<code>_input()</code> recibe todos los eventos de entrada (tecla, toque, ratón) antes que la interfaz. Para acciones de juego es mejor _unhandled_input.',
     'Si usas _input para teclas, ten cuidado de no consumir eventos que necesita la UI.'],
    ['func _exit_tree() -> void:',
     'Se llama cuando el nodo sale del árbol o se libera. Sirve para guardar datos, desconectar señales o limpiar listas.',
     'Después de esto el nodo puede desaparecer: no accedas a hijos.']
  ],
  full:
`extends Node2D

func _init() -> void:
    print("1. _init (nodo creado, sin árbol)")

func _enter_tree() -> void:
    print("2. _enter_tree (ya en el árbol)")

func _ready() -> void:
    print("3. _ready (todo listo, ideal para iniciar)")

func _process(delta: float) -> void:
    # se ejecuta cada frame: cuidado con imprimir aquí
    pass

func _physics_process(delta: float) -> void:
    pass

func _input(event: InputEvent) -> void:
    if event.is_action_pressed("ui_accept"):
        print("4. _input: pulsaste aceptar")

func _exit_tree() -> void:
    print("5. _exit_tree (saliendo)")`,
  compare: [
    {
      t: '_process vs _physics_process vs fijo por temporizador',
      items: [
        { h: '_process', p: 'Cada frame. Velocidad variable según el dispositivo. Usa delta.', code: 'func _process(delta: float) -> void:\n    contador += delta', good: 'Animaciones, efectos, UI.', color: '#ffc857' },
        { h: '_physics_process', p: 'Ritmo fijo (60/s). Movimiento con colisiones y física.', code: 'func _physics_process(delta: float) -> void:\n    velocity.x = dir * 200.0\n    move_and_slide()', good: 'Jugador, enemigos, cualquier cuerpo con colisión.', color: '#3ddc84' },
        { h: 'Timer / await', p: 'No es cada frame: espera un tiempo exacto.', code: 'await get_tree().create_timer(1.0).timeout\nprint("pasó 1 s")', good: 'Apariciones, esperas, animaciones temporizadas.', color: '#4da3ff' }
      ]
    },
    {
      t: 'Cuándo va el código',
      items: [
        { h: 'Mal: mover física en _process', code: 'func _process(delta):\n    position += velocity * delta', bad: 'Se atravesarán paredes o vibrará.', color: '#ff6b6b' },
        { h: 'Bien: física en _physics_process', code: 'func _physics_process(delta):\n    velocity.y += 980.0 * delta\n    velocity.x = Input.get_axis("izquierda", "derecha") * 300.0\n    move_and_slide()', good: 'La física se calcula en su paso correcto.', color: '#3ddc84' }
      ]
    }
  ],
  uso: [
    'Inicializar en _ready; actualizar cada frame en _process; físicas en _physics_process.',
    'Leer input del jugador y de la UI en funciones diferentes.',
    'Guardar y limpiar en _exit_tree.',
    'Medir tiempos con delta sin depender de los fps.'
  ],
  como: [
    'El motor tiene dos bucles: el de dibujo (_process) y el de física (_physics_process).',
    '_process puede ir a 30, 60 o 144 fps; _physics_process siempre a la misma velocidad.',
    'Cada nodo decide si tiene _process: si no la defines, no gasta tiempo en esa llamada.'
  ],
  otras: [
    'Puedes activar/desactivar el procesamiento: <code>set_process(false)</code>, <code>set_physics_process(false)</code>.',
    'Se puede cambiar el orden con <code>process_priority</code> (menor número = antes).',
    'Para esperar sin bloquear: <code>await get_tree().process_frame</code> o un Timer.'
  ],
  notes: [
    ['err', 'No imprimas dentro de _process sin condición: la consola recibirá 60 mensajes por segundo y el juego irá lento.'],
    ['warn', 'No hagas trabajo pesado en _process si se puede hacer solo cuando cambia algo (buscar nodos, get_node repetido, recorrer arrays enormes).'],
    ['tip', 'Si dos cosas se mueven a distinta velocidad entre dispositivos, estás olvidando multiplicar por delta.'],
    ['note', '_ready no se repite si el nodo sale y vuelve a entrar al árbol. Para reiniciar estado, hazlo explícitamente.']
  ],
  extra: [
    'Los nombres de las funciones virtuales, con guion bajo delante, indican "las llama el motor".',
    'Para lógica de UI, _gui_input en los controles; para acciones de juego, _unhandled_input.',
    'Puedes pausar todo con get_tree().paused y excluir ciertos nodos con process_mode.'
  ],
  q: [
    ['¿Qué función se ejecuta una vez cuando el nodo está listo?', ['_process', '_ready', '_physics_process', '_exit_tree'], 1, '_ready se llama cuando el nodo y sus hijos existen.'],
    ['¿Dónde se mueve un cuerpo con colisión?', ['_ready', '_process', '_physics_process', '_init'], 2, 'La física se mueve en el paso de física, a ritmo fijo.'],
    ['¿Qué es delta?', ['Un nodo', 'El tiempo desde el frame anterior', 'La vida', 'Una señal'], 1, 'delta es el tiempo transcurrido, en segundos.'],
    ['¿En qué función NO puedes usar $Hijo?', ['_ready', '_process', '_init', '_physics_process'], 2, 'En _init el nodo aún no está en el árbol: sus hijos no existen.'],
    ['Escribe la firma (y el cuerpo mínimo) de la función donde va el movimiento con colisiones de un CharacterBody2D.',
     'func _physics_process(delta: float) -> void:',
     'extends CharacterBody2D\n\nfunc _physics_process(delta: float) -> void:\n    velocity.y += 980.0 * delta\n    velocity.x = Input.get_axis("izquierda", "derecha") * 300.0\n    move_and_slide()',
     'La física va en _physics_process a ritmo fijo. move_and_slide() usa la velocidad y no se multiplica por delta.']
  ]
},

/* ================================================================= 13 */
{
  id: 13, part: 'p3',
  t: 'Scripts: @onready, @export y rutas de nodo',
  sum: 'Conectar el código con la escena del editor sin escribir rutas frágiles',
  kw: 'onready export ruta node path reference inspector referencia var preload unique',
  lines: [
    ['@onready var boton: Button = $Boton',
     '<code>@onready</code> retrasa la asignación hasta _ready. Así el nodo ya existe cuando buscas <code>$Boton</code>.',
     'Sin @onready la variable se inicializa antes de entrar al árbol y da null. Es el error número uno de principiantes.'],
    ['@onready var label: Label = %Puntos',
     'El <code>%</code> busca un <b>nodo único</b>: da igual dónde esté en la escena. Se activa con clic derecho → Access as Unique Name (o poniendo % delante del nombre).',
     'Es la forma más robusta: si mueves el nodo de sitio, sigue funcionando.'],
    ['@onready var jugador: Node2D = $"../Jugador"',
     'Con <code>$"../Jugador"</code> subes un nivel al padre y bajas al hermano Jugador. Las comillas son necesarias porque la ruta tiene <code>..</code>.',
     'Las rutas con .. son frágiles: si cambias la jerarquía se rompen. Úsalas solo para escenas pequeñas.'],
    ['@export var velocidad: float = 300.0',
     '<code>@export</code> hace que la variable aparezca en el <b>Inspector</b>, donde puedes ajustarla sin tocar código. Cada instancia de la escena guarda su propio valor.',
     'Es la forma recomendada de configurar escenas reutilizables: enemigos más rápidos, cajas que resisten más...'],
    ['@export_range(0, 1000, 10) var velocidad: float = 300.0',
     '<code>@export_range</code> añade un rango al control del Inspector: mínimo, máximo y paso. Existen <code>@export_enum</code>, <code>@export_file</code>, etc.',
     'Evita valores imposibles: un slider es más seguro que escribir a mano.'],
    ['@export var escena_bala: PackedScene',
     'Puedes exportar <b>escenas y nodos</b>, no solo números. PackedScene es la escena "empaquetada" lista para instanciar.',
     'Arrastra el .tscn en el Inspector o asígnalo al crear la escena. Si no lo asignas, será null y <code>instantiate()</code> fallará.'],
    ['@export var sonido: AudioStream',
     'También se exportan recursos: sonidos, texturas, materiales, scripts... Todo lo que sea un Resource.',
     'Ventaja: diseñas la escena sin abrir código; el código queda genérico.'],
    ['var escena = preload("res://Bala.tscn")',
     'preload carga el recurso cuando se compila el script. Para rutas fijas es lo más rápido y seguro.',
     'Si la ruta no existe, el editor te lo marca antes de ejecutar.']
  ],
  full:
`extends CharacterBody2D

const VELOCIDAD_BASE := 200.0

@export_range(50, 1000, 10) var velocidad: float = 300.0
@export var fuerza_salto: float = 420.0
@export var escena_bala: PackedScene

var balas_disparadas := 0

@onready var sprite: Sprite2D = $Sprite2D
@onready var etiqueta: Label = %Etiqueta

func _ready() -> void:
    # aquí los nodos ya existen
    print("velocidad de esta instancia: ", velocidad)
    sprite.modulate = Color.WHITE
    etiqueta.text = "Listo"

func _physics_process(delta: float) -> void:
    velocity.x = Input.get_axis("ui_left", "ui_right") * velocidad
    move_and_slide()

func disparar() -> void:
    if escena_bala == null:
        push_warning("Falta asignar escena_bala en el Inspector")
        return
    var bala := escena_bala.instantiate()
    bala.global_position = global_position
    add_child(bala)
    balas_disparadas += 1`,
  compare: [
    {
      t: 'Tres formas de obtener un nodo desde el script',
      items: [
        { h: 'Ruta directa $', p: 'Rápida y clara para hijos.', code: '@onready var b := $Boton', bad: 'Se rompe si cambias la ruta.', color: '#ffc857' },
        { h: 'Nodo único %', p: 'Independiente de la posición en la escena.', code: '@onready var b := %Boton', good: 'La más robusta para UI y nodos importantes.', color: '#3ddc84' },
        { h: '@export + arrastrar', p: 'Lo asigna el diseñador en el Inspector, sin tocar código.', code: '@export var b: Button', good: 'Ideal para escenas reutilizables.', color: '#4da3ff' }
      ]
    },
    {
      t: '@export en el código vs valor fijo',
      items: [
        { h: 'Valor fijo', code: 'var velocidad := 300.0', bad: 'Para cambiarlo hay que editar el script y afecta a todas las instancias.', color: '#ff6b6b' },
        { h: 'Exportado', code: '@export var velocidad: float = 300.0', good: 'Cada escena tiene su valor, ajustable sin programar.', color: '#3ddc84' }
      ]
    }
  ],
  uso: [
    'Guardar referencias a hijos y no llamar a $ dentro de _process.',
    'Configurar enemigos, plataformas y objetos distintos con la misma escena.',
    'Asignar escenas, sonidos y texturas desde el Inspector.',
    'Evitar rutas frágiles usando nodos únicos.'
  ],
  como: [
    'El orden real de inicialización es: valores por defecto → _init → valores exportados → @onready → _ready.',
    '@onready guarda el resultado una vez; repetir $Boton en cada frame es más lento y más feo.',
    '%Nodo usa el nombre único registrado por el escenario: si dos nodos tienen el mismo, solo vale el primero.'
  ],
  otras: [
    'También existe <code>get_node_or_null("Ruta")</code>: devuelve null en lugar de error si no existe.',
    'Para nodos creados por código (balas) usa export de PackedScene y no busques rutas.',
    'Si exportar y @onready en la misma variable no funciona bien: exporta y añade @onready para la referencia del nodo, o simplemente asigna en _ready.'
  ],
  notes: [
    ['err', 'Menos conocido pero grave: <code>@onready @export</code> en la misma línea sobreescribe el valor exportado. Sepáralos siempre.'],
    ['warn', 'Si el nodo no está en la escena al momento de @onready, la variable queda null aunque lo crees después. Crea los nodos antes o asígnalos más tarde.'],
    ['tip', 'Los @export no aparecen en el Inspector hasta que guardas el script y seleccionas el nodo dueño.'],
    ['note', 'Los nombres de nodos únicos empiezan por % en el árbol: puedes verlos de un vistazo.']
  ],
  extra: [
    'Puedes exportar con categorías: <code>@export_group("Movimiento")</code>.',
    'Si un recurso es compartido, editarlo en una instancia afecta a todas; usa duplicate() si necesitas copia propia.',
    'Un script puede tener docenas de @export: agrupa para que el Inspector sea legible.'
  ],
  q: [
    ['¿Por qué se usa @onready?', ['Para cargar más rápido', 'Para que la referencia se asigne cuando el nodo ya existe', 'Para exportar al Inspector', 'Para crear señales'], 1, 'Se inicializa justo antes de _ready, cuando los hijos existen.'],
    ['¿Qué hace @export?', ['Hace privada la variable', 'La muestra en el Inspector para editarla sin código', 'Crea una constante', 'La guarda en disco'], 1, '@export expone la variable en el Inspector.'],
    ['¿Qué significa %Boton?', ['Una variable global', 'Un nodo único de la escena', 'Un nodo del padre', 'Un comentario'], 1, '% accede a un nodo marcado como único.'],
    ['Si no asignas un @export de tipo PackedScene, vale:', ['una escena vacía', 'null', '0', 'error de compilación'], 1, 'Será null: compruébalo antes de usarlo.']
  ]
},

/* ================================================================= 14 */
{
  id: 14, part: 'p3',
  t: 'Entrada: teclado, ratón y acciones',
  sum: 'Leer teclas, usar el Input Map y moverte con Input.get_vector',
  kw: 'input entrada teclado raton mouse acción action inputmap is_action_pressed get_vector just_pressed',
  lines: [
    ['if Input.is_action_pressed("ui_right"):',
     '<code>is_action_pressed()</code> devuelve true mientras la acción está mantenida. Es lo que usas para moverte mientras pulsas.',
     '"ui_right" es una acción integrada del proyecto (flecha derecha y, según el proyecto, el stick del mando). Mejor crea tus propias acciones con nombres claros.'],
    ['if Input.is_action_just_pressed("saltar"):',
     '<code>is_action_just_pressed()</code> solo es true en el frame en que empieza a pulsarse. Ideal para saltar o disparar una vez.',
     'Si usas is_action_pressed para saltar, saltarás cada frame mientras mantengas.'],
    ['Input.is_action_just_released("cargar")',
     'La versión "just_released" detecta el momento de soltar. Se usa para disparos cargados o para acelerar al soltar.',
     'Es lo contrario de just_pressed.'],
    ['var dir := Input.get_vector("izq", "der", "arriba", "abajo")',
     '<code>get_vector</code> devuelve un Vector2 con la dirección normalizada (longitud máxima 1). Resuelve el problema de mover en diagonal más rápido.',
     'El orden es: negativo X, positivo X, negativo Y, positivo Y. En 2D la Y crece hacia abajo, por eso "arriba" es la acción negativa del eje Y.'],
    ['func _input(event: InputEvent) -> void:',
     '<code>_input</code> recibe cada evento (pulsación, toque, movimiento de ratón) antes que nadie. Puedes comprobar tipos con <code>is</code>.',
     'Se usa para eventos puntuales, atajos o cosas que no encajan en acciones.'],
    ['    if event.is_action_pressed("pausa"):',
     'Los eventos también saben si corresponden a una acción. Y aquí <code>event.is_action_pressed</code> es un método de InputEvent, distinto de <code>Input.is_action_pressed</code>.',
     'La diferencia: una es sobre el evento concreto, otra sobre el estado global en ese momento.'],
    ['func _unhandled_input(event: InputEvent) -> void:',
     '<code>_unhandled_input</code> recibe solo los eventos que la interfaz no consumió. Es la función recomendada para acciones de juego.',
     'Así, si el jugador pulsa un botón de menú, el personaje no salta al mismo tiempo.'],
    ['    var mouse_pos := get_global_mouse_position()',
     'Para saber dónde está el ratón o el dedo en coordenadas del mundo 2D. <code>event.position</code> está en coordenadas de pantalla.',
     'En 3D usarías un rayo desde la cámara (project_ray_origin/normal).']
  ],
  full:
`extends CharacterBody2D

const VELOCIDAD := 300.0
const FUERZA_SALTO := 500.0
const GRAVEDAD := 980.0

func _physics_process(delta: float) -> void:
    # movimiento horizontal: acciones mantenidas
    var dir := Input.get_axis("izquierda", "derecha")
    velocity.x = dir * VELOCIDAD

    # gravedad
    if not is_on_floor():
        velocity.y += GRAVEDAD * delta

    # salto: solo en el frame que se pulsa
    if Input.is_action_just_pressed("saltar") and is_on_floor():
        velocity.y = -FUERZA_SALTO

    move_and_slide()

func _unhandled_input(event: InputEvent) -> void:
    if event.is_action_pressed("pausa"):
        print("pausa solicitada")
        get_tree().paused = not get_tree().paused`,
  compare: [
    {
      t: '¿Dónde leo el input?',
      items: [
        { h: 'En _process / _physics_process', p: 'Para estados continuos: mantener para mover, mantener para cargar.', code: 'var dir := Input.get_axis("izq", "der")', good: 'Movimiento y acciones mantenidas.', color: '#3ddc84' },
        { h: 'En _input / _unhandled_input', p: 'Para eventos puntuales: una tecla rara, un gesto, una pausa.', code: 'if event.is_action_pressed("saltar"):\n    saltar()', good: 'Acciones de un solo momento.', color: '#4da3ff' },
        { h: 'Con señales de UI', p: 'Botones, sliders y menús ya emiten señales: no necesitas _input.', code: 'boton.pressed.connect(_on_pressed)', good: 'Menús y componentes de interfaz.', color: '#b48cff' }
      ]
    },
    {
      t: '¿Qué acción usar?',
      items: [
        { h: 'Acciones integradas (ui_*)', p: 'Sirven para menús y prototipos rápidos.', code: 'ui_left, ui_right, ui_accept, ui_cancel', color: '#ffc857' },
        { h: 'Tus propias acciones', p: 'En Ajustes del proyecto → Input Map. Nombres claros y remapeables.', code: 'izquierda, derecha, saltar, disparar, pausa', good: 'Puedes cambiar teclas/tacto sin tocar código.', color: '#3ddc84' }
      ]
    }
  ],
  uso: [
    'Mover al personaje con teclado, mando o botones en pantalla usando las mismas acciones.',
    'Saltar, disparar, interactuar con acciones puntuales.',
    'Pausar, abrir menú y leer atajos.',
    'Saber la posición del ratón/dedo en el mundo.'
  ],
  como: [
    'El Input Map asocia nombres de acción a teclas, botones de mando y gestos.',
    'En cada frame, el motor actualiza el estado de las acciones; tú consultas is_action_pressed.',
    'get_axis devuelve -1, 0 o 1 según la diferencia entre acciones negativas y positivas.'
  ],
  otras: [
    'Puedes añadir acciones por código con <code>InputMap.add_action("saltar")</code> y <code>InputMap.action_add_event(...)</code>.',
    'Para móvil multitáctil, TouchScreenButton (lección 17) es la solución de juego.',
    'Para teclas concretas sin acción: <code>event is InputEventKey and event.keycode == KEY_SPACE</code>.'
  ],
  notes: [
    ['warn', 'Si usas is_action_pressed para saltar sin comprobar is_on_floor, podrás saltar en el aire.'],
    ['err', 'Usar ui_* en un juego con botones en pantalla puede chocar con la navegación del teclado de la UI. Crea acciones propias.'],
    ['tip', 'En Input Map añade varias teclas a la misma acción: así funciona con flechas, WASD y mando sin cambiar código.'],
    ['note', 'La entrada de texto (LineEdit) consume los eventos de teclado: usa _unhandled_input para el juego.']
  ],
  extra: [
    'Input.is_action_pressed acepta un segundo parámetro exact_match para ignorar modificadores.',
    'Input.get_vector aplica una zona muerta: ideal para joysticks.',
    'Puedes simular acciones en tests con Input.action_press/action_release.'
  ],
  q: [
    ['¿Qué función devuelve true solo el frame que se pulsa?', ['is_action_pressed', 'is_action_just_pressed', 'is_action_released', 'get_vector'], 1, 'just_pressed solo el frame de inicio.'],
    ['¿Qué devuelve Input.get_vector("izq","der","arr","aba") si no se pulsa nada?', ['null', 'Vector2(0,0)', 'Vector2(0,1)', 'Error'], 1, 'Vector cero cuando no hay entrada.'],
    ['¿Cuál es la función recomendada para acciones de juego?', ['_input', '_unhandled_input', '_process', '_gui_input'], 1, '_unhandled_input evita eventos ya usados por la UI.'],
    ['¿Dónde se configuran las acciones?', ['En el script', 'Ajustes del proyecto → Input Map', 'En el Inspector del jugador', 'En el tema'], 1, 'Input Map asigna entradas a nombres.']
  ]
},

/* ================================================================= 15 */
{
  id: 15, part: 'p3',
  t: 'Señales: signal, emit y connect',
  sum: 'Comunicar nodos sin acoplarlos, el patrón central de Godot',
  kw: 'señal signal emit connect observer evento avisar comunicación bind one_shot disconnect',
  lines: [
    ['signal vida_cambiada(nueva: int)',
     '<code>signal</code> declara una señal: un aviso que este script puede emitir. El paréntesis son los datos que viajan con el aviso (su firma).',
     'Convención: nombre en pasado, como si ya hubiera ocurrido (vida_cambiada, enemigo_muerto, boton_pulsado).'],
    ['var vida := 100',
     'El estado normal del nodo. La señal no lleva la vida "por sí sola": hay que enviarla explícitamente al emitir.',
     'La señal es solo el aviso; los datos son opcionales.'],
    ['func recibir_dano(cantidad: int) -> void:',
     'Función normal del nodo que modifica su estado. Aquí es donde el jugador "recibe" daño.',
     'La señal se emite al final, cuando el estado ya está actualizado.'],
    ['    vida = max(0, vida - cantidad)',
     'Bajamos la vida pero nunca por debajo de 0. max(a, b) devuelve el mayor.',
     'Es mejor terminar el cambio antes de emitir, para que quien escuche lea el valor definitivo.'],
    ['    vida_cambiada.emit(vida)',
     '<code>emit()</code> envía el aviso en ese instante a todos los conectados, con <code>vida</code> como dato.',
     'El que emite no sabe (ni le importa) quién escucha. Eso es desacoplar.'],
    ['func _ready() -> void:',
     'Conectamos las señales al iniciar la escena.',
     'Una señal puede conectarse a la misma función o a distintas; también desde el editor (pestaña Nodo → Señales).'],
    ['    vida_cambiada.connect(_on_vida_cambiada)',
     '<code>connect()</code> dice: cuando llegue este aviso, llama a esta función. Se pasa el nombre sin paréntesis (un Callable).',
     'Si pones paréntesis, la llamas en el momento y conectas su resultado (null): casi nunca es lo que quieres.'],
    ['func _on_vida_cambiada(nueva: int) -> void:',
     'La función receptora debe aceptar exactamente los mismos parámetros que emite la señal (o más si usas bind).',
     'El prefijo _on_ es convención, no obligación.']
  ],
  full:
`extends Node2D
## Script del jugador: emite la señal, no dibuja la barra.

signal vida_cambiada(nueva: int)
signal murio

var vida := 100
const MAX_VIDA := 100

func _ready() -> void:
    vida_cambiada.connect(_on_vida_cambiada)
    murio.connect(_on_murio)

func recibir_dano(cantidad: int) -> void:
    vida = max(0, vida - cantidad)
    vida_cambiada.emit(vida)
    if vida == 0:
        murio.emit()

func curar(cantidad: int) -> void:
    vida = min(MAX_VIDA, vida + cantidad)
    vida_cambiada.emit(vida)

func _on_vida_cambiada(nueva: int) -> void:
    print("Vida ahora: ", nueva)

func _on_murio() -> void:
    print("El jugador murió")`,
  compare: [
    {
      t: 'Llamada directa vs señal',
      items: [
        { h: 'Llamada directa (acoplada)', p: 'El jugador necesita saber que existe la barra y cómo se llama.', code: '@onready var barra := $"../UI/Barra"\n\nfunc recibir_dano(n: int) -> void:\n    vida -= n\n    barra.value = vida', bad: 'Si no hay barra, error. Si hay tres oyentes, tres líneas.', color: '#ff6b6b' },
        { h: 'Señal (desacoplada)', p: 'El jugador avisa; cualquiera puede escuchar sin que el jugador lo sepa.', code: 'signal vida_cambiada(nueva: int)\n\nfunc recibir_dano(n: int) -> void:\n    vida -= n\n    vida_cambiada.emit(vida)', good: 'Añadir un oyente nuevo no toca el jugador.', color: '#3ddc84' }
      ]
    },
    {
      t: 'Dónde conecto',
      items: [
        { h: 'Por código en _ready', p: 'Explícito y visible: sabes qué escucha qué.', code: 'vida_cambiada.connect(_on_vida_cambiada)', good: 'Recomendado para aprender y depurar.', color: '#4da3ff' },
        { h: 'Desde el editor', p: 'Pestaña Nodo → Señales → doble clic: Godot crea la función y la conexión.', code: '# (aparece en el .tscn, no en el .gd)', good: 'Rápido para UI; la conexión no se ve en el script.', color: '#b48cff' }
      ]
    }
  ],
  uso: [
    'Avisar cambios de estado: vida, puntos, munición, nivel completado.',
    'Conectar la UI con el juego sin que el juego sepa de la UI.',
    'Recibir eventos de nodos del motor: botón pulsado, área tocada, timer terminado.',
    'Desacoplar sistemas grandes: sonido, logros, guardado automático.'
  ],
  como: [
    'Una señal es un Callable por conexión: puede haber cero, uno o cien oyentes.',
    'Al emitir, Godot llama a todas las funciones conectadas inmediatamente (salvo CONNECT_DEFERRED).',
    'El nodo emisor no recibe respuesta de los oyentes: las señales no devuelven valores.'
  ],
  otras: [
    'Añadir datos extra al conectar: <code>boton.pressed.connect(_on_pulsa.bind("rojo"))</code>; la función recibe "rojo" como último parámetro.',
    'Conectar una sola vez: <code>connect(f, CONNECT_ONE_SHOT)</code>.',
    'Evitar doble conexión: <code>if not s.is_connected(f): s.connect(f)</code>. Desconectar: <code>s.disconnect(f)</code>.',
    'Las señales del motor (area_entered, body_entered, timeout, pressed...) funcionan igual que las tuyas.'
  ],
  notes: [
    ['err', 'Conectar con paréntesis: <code>s.connect(_f())</code> llama a _f y pasa su resultado. Debe ser <code>s.connect(_f)</code>.'],
    ['warn', 'Si la función receptora tiene otros parámetros que la señal no envía, obtendrás "Invalid argument amount". Usa .bind().'],
    ['tip', 'Si una señal no hace nada, imprime dentro del receptor: puede que nunca se emita o que conectes tarde (después de que ocurra).'],
    ['note', 'Las señales son el patrón Observer: el emisor publica y los oyentes se suscriben.']
  ],
  extra: [
    'Puedes comprobar conexiones con <code>signal_name.get_connections()</code>.',
    'Conectar a un lambda es válido: <code>boton.pressed.connect(func(): print("hola"))</code>.',
    'Las señales se pueden conectar entre nodos distintos de la escena creando la referencia.'
  ],
  q: [
    ['vida_cambiada.emit(50) hace:', ['Conectar la señal', 'Enviar el aviso con el valor 50', 'Crear la señal', 'Detener la señal'], 1, 'emit envía; connect escucha.'],
    ['Para escuchar una señal se usa:', ['emit', 'connect', 'signal', 'func'], 1, 'connect enlaza la señal con una función.'],
    ['¿Qué pasa si emites una señal sin conexiones?', ['Error', 'Nada, el aviso se pierde', 'Se conecta sola', 'Se repite'], 1, 'No hay error: simplemente nadie escucha.'],
    ['La función conectada debe llevar paréntesis en connect():', ['Sí', 'No, solo el nombre', 'Solo si devuelve algo', 'Solo en Godot 3'], 1, 'Se pasa el Callable, sin llamarlo.']
  ]
},

/* ================================================================= 16 */
{
  id: 16, part: 'p3',
  t: 'Botones: pressed, toggled y señales de UI',
  sum: 'Hacer que la interfaz funcione sin pelear con el ratón ni el táctil',
  kw: 'boton button pressed toggled click clic ui control señal interaccion',
  lines: [
    ['@onready var boton: Button = $Boton',
     'Referencia al botón con @onready. $Boton es hijo directo del nodo dueño del script.',
     'Si el botón está dentro de un contenedor, la ruta cambia: $Panel/VBox/Boton. Mejor usa %Nodo único.'],
    ['func _ready() -> void:',
     'Conectamos la señal de pulsación al iniciar. Es lo habitual en menús y HUD.',
     'Alternativa: conectar desde la pestaña Nodo del editor sin escribir código.'],
    ['    boton.pressed.connect(_on_boton_pressed)',
     '<code>pressed</code> se emite cuando el clic/toque termina sobre el botón (acción completa). Es la señal más usada.',
     'Se emite cada vez que se pulsa: 1 clic, 1 llamada.'],
    ['func _on_boton_pressed() -> void:',
     'La función no recibe parámetros: <code>pressed</code> no envía datos.',
     'Si necesitas saber qué botón fue, conecta cada uno a su función o usa bind.'],
    ['    print("Click")',
     'Aquí iría la acción real: abrir menú, cambiar escena, comprar, disparar...',
     'Prototipo rápido: imprime y comprueba que la conexión funciona.'],
    ['    boton.toggled.connect(_on_boton_toggled)',
     '<code>toggled</code> es otra señal: se emite cuando el botón cambia de estado activado/desactivado. Requiere <b>Toggle Mode</b> marcado en el Inspector.',
     'Recibe un bool: true si quedó activado, false si se apagó.'],
    ['func _on_boton_toggled(presionado: bool) -> void:',
     'El parámetro indica el nuevo estado del interruptor.',
     'Se usa para opciones on/off: música, pantalla completa, modo difícil...'],
    ['    print("Estado: ", presionado)',
     'Aquí aplicarías el estado: <code>AudioServer.set_bus_mute(0, not presionado)</code>.',
     'La UI cambia el estado visual sola; tú aplicas el efecto.']
  ],
  full:
`extends Control
## Script del menú: pegado al nodo raíz de la escena de UI.

@onready var jugar: Button = %Jugar
@onready var sonido: CheckButton = %Sonido
@onready var nombre: LineEdit = %Nombre

func _ready() -> void:
    jugar.pressed.connect(_on_jugar)
    sonido.toggled.connect(_on_sonido)
    nombre.text_submitted.connect(_on_nombre)

func _on_jugar() -> void:
    print("Empezar partida como ", nombre.text)
    get_tree().change_scene_to_file("res://Nivel1.tscn")

func _on_sonido(activo: bool) -> void:
    AudioServer.set_bus_mute(0, not activo)
    print("Sonido activo: ", activo)

func _on_nombre(texto: String) -> void:
    print("Nombre elegido: ", texto)`,
  compare: [
    {
      t: 'pressed vs button_down vs toggled',
      items: [
        { h: 'pressed', p: 'Un clic completo. Abrir menú, jugar, comprar.', code: 'boton.pressed.connect(_accion)', good: 'La opción normal.', color: '#3ddc84' },
        { h: 'button_down / button_up', p: 'Momentos de pulsar y soltar, sin esperar a completar el clic.', code: 'boton.button_down.connect(_bajo)\nboton.button_up.connect(_subo)', good: 'Para mantener pulsado (lección 17).', color: '#4da3ff' },
        { h: 'toggled', p: 'Cambio de estado de un interruptor (con Toggle Mode).', code: 'boton.toggled.connect(_cambio)', good: 'Opciones on/off.', color: '#b48cff' }
      ]
    },
    {
      t: 'Dónde va el código del botón',
      items: [
        { h: 'Todo en el menú (raíz)', p: 'El menú orquesta sus botones: es su trabajo.', code: 'func _ready():\n    %Jugar.pressed.connect(_on_jugar)', good: 'Correcto para un menú: el padre coordina a sus hijos.', color: '#3ddc84' },
        { h: 'Todo en Main del juego', p: 'Main conoce la UI, el jugador y el nivel: demasiadas cosas.', code: '# Main.gd\n@onready var jugar := $UI/Menu/Jugar\njugar.pressed.connect(...)', bad: 'Main acaba gigante y nadie lo reutiliza.', color: '#ff6b6b' }
      ]
    }
  ],
  uso: [
    'Menús, botones de jugar/salir, ajustes, pausa.',
    'Interruptores (música on/off) con toggled.',
    'Formularios con LineEdit y botones de confirmar.',
    'Botones con atajos de teclado mediante Shortcut.'
  ],
  como: [
    'El botón detecta el clic/toque, cambia su estado visual y emite pressed al soltar dentro.',
    'Puedes deshabilitarlo con <code>disabled = true</code>; entonces no emite señales.',
    'En el Inspector, <b>Action Mode</b> decide si el clic se considera al soltar o al pulsar.'],
  otras: [
    'Conectar desde el editor: Nodo → Señales → doble clic y Godot crea la función.',
    'Para botones que se mantienen con varios dedos (juego), usa TouchScreenButton (lección 17).',
    'Para deshabilitar temporalmente: <code>boton.disabled = true</code>.'
  ],
  notes: [
    ['warn', 'Si el botón no responde, revisa el <code>mouse_filter</code> de los controles de encima: un panel transparente puede estar tapándolo.'],
    ['err', 'Llamar <code>_on_boton_pressed()</code> dentro de connect en vez de pasar la referencia: se ejecuta al conectar y no queda conectado.'],
    ['tip', 'En el editor, Ctrl+arrastra el botón al script genera automáticamente la función conectada a pressed.'],
    ['note', 'CheckButton, CheckBox y Button con Toggle Mode emiten toggled.']
  ],
  extra: [
    'Para botones de juego en pantalla usa TouchScreenButton, no Button.',
    'Los controles deben ir dentro de un CanvasLayer para no moverse con la cámara.',
    'Puedes navegar con teclado/mando usando focus y ui_up/ui_down.'
  ],
  q: [
    ['¿Qué señal se emite al completar un clic?', ['pressed', 'toggled', 'ready', 'button_up'], 0, 'pressed indica el clic completo.'],
    ['Para un interruptor on/off se usa:', ['pressed', 'toggled', 'timeout', 'entered'], 1, 'toggled emite el nuevo estado bool.'],
    ['¿Qué propiedad debe estar activa para que funcione toggled?', ['disabled', 'toggle_mode', 'flat', 'action_mode'], 1, 'Toggle Mode convierte el botón en interruptor.'],
    ['En un menú, ¿dónde es correcto poner las conexiones?', ['En Main del juego', 'En el script del menú (raíz de la UI)', 'En el jugador', 'En un autoload'], 1, 'El menú es dueño de sus botones: su script coordina.'],
    ['Conecta el botón $Boton a la función _on_pulsado (una sola línea).',
     '$Boton.pressed.connect(_on_pulsado)',
     'func _ready() -> void:\n    $Boton.pressed.connect(_on_pulsado)\n\nfunc _on_pulsado() -> void:\n    print("pulsado")',
     'Se pasa el nombre de la función sin paréntesis: es un Callable, no una llamada.']
  ]
},

/* ================================================================= 17 */
{
  id: 17, part: 'p4', touch: true,
  t: 'Mantener presionado y botones táctiles',
  sum: 'Banderas + button_down/button_up + TouchScreenButton para móvil',
  kw: 'mantener presionado hold button_down button_up touch touchscreen táctil tactil móvil mover dirección',
  lines: [
    ['var presionado := false',
     'Una <b>bandera</b> (bool) que recuerda si el botón está siendo mantenido. Es estado, y el estado va en una variable.',
     'Se enciende al pulsar y se apaga al soltar.'],
    ['@onready var boton: Button = $Boton',
     'Referencia al botón que se mantiene. Con @onready, ya existe al conectar.',
     'En móvil, este Button responde a un dedo. Para varios a la vez, TouchScreenButton.'],
    ['func _ready() -> void:',
     'Conectamos las señales de inicio y fin de pulsación.',
     'Estas señales se emiten aunque el clic no se complete: son los instantes exactos.'],
    ['    boton.button_down.connect(_bajar)',
     '<code>button_down</code> se emite en el instante en que se empieza a pulsar (sin esperar a soltar).',
     'Aquí encendemos la bandera.'],
    ['    boton.button_up.connect(_subir)',
     '<code>button_up</code> se emite al soltar, aunque el dedo/ratón se haya ido fuera del botón.',
     'Aquí apagamos la bandera: fundamental para que no se quede "pegada".'],
    ['func _bajar() -> void:\n    presionado = true',
     'Al tocar, encendemos la bandera. Es una acción de un instante: no se repite cada frame.',
     'Ojo: se podría llamar varias veces si el usuario pulsa rápido; no pasa nada, sigue true.'],
    ['func _subir() -> void:\n    presionado = false',
     'Al soltar, apagamos la bandera. Si el dedo se levanta fuera del botón, button_up también se emite.',
     'Si el juego pierde el foco, puede que no llegue: añade seguridad en _notification o al pausar.'],
    ['func _process(delta):\n    if presionado:\n        print("agarrado")',
     'Mientras la bandera esté encendida, la acción se ejecuta <b>cada frame</b>. Así funciona "mantener presionado".',
     'Para velocidad constante: <code>velocity.x = 200.0 * delta</code> (en física) o usa un valor por segundo.']
  ],
  full:
`extends Control
## Script del HUD táctil. Los TouchScreenButton van DENTRO de este
## Control y escriben en las acciones del Input Map; el jugador solo
## lee las acciones, como si fuera un mando.

@onready var btn_izq: TouchScreenButton = $Izquierda
@onready var btn_der: TouchScreenButton = $Derecha
@onready var btn_salto: TouchScreenButton = $Salto

func _ready() -> void:
    # al pulsar/soltar, se activan o desactivan las acciones
    btn_izq.action = "izquierda"
    btn_der.action = "derecha"
    btn_salto.action = "saltar"

# ---- jugador.gd (pegado al CharacterBody2D) ----
# extends CharacterBody2D
#
# @export var velocidad := 260.0
# @export var gravedad := 980.0
# @export var fuerza_salto := -480.0
#
# func _physics_process(delta: float) -> void:
#     if not is_on_floor():
#         velocity.y += gravedad * delta
#
#     var dir := Input.get_axis("izquierda", "derecha")
#     velocity.x = dir * velocidad
#
#     if Input.is_action_just_pressed("saltar") and is_on_floor():
#         velocity.y = fuerza_salto
#
#     move_and_slide()`,
  compare: [
    {
      t: 'Button vs TouchScreenButton',
      items: [
        { h: 'Button (UI)', p: 'Un solo puntero, pensado para menús. Con el ajuste emulate_mouse_from_touch del proyecto, el toque cuenta como clic.', code: '@onready var b: Button = %Saltar\nb.pressed.connect(_saltar)', good: 'Menús, opciones, pantalla de pausa.', color: '#4da3ff' },
        { h: 'TouchScreenButton', p: 'Nodo 2D multitáctil: dos dedos pueden pulsar dos botones a la vez. Le asignas una <code>action</code> del Input Map.', code: '@onready var b: TouchScreenButton = $Izquierda\nb.action = "izquierda"', good: 'Cruceta, salto y disparo simultáneos. Ojo: sus señales son pressed/released, no button_down/button_up.', color: '#3ddc84' }
      ]
    },
    {
      t: 'Dos formas de "mantener"',
      items: [
        { h: 'Bandera + _process', p: 'Clara y flexible: el estado queda en variables y decides qué hacer cada frame.', code: 'var pulsado := false\n# button_down → true, button_up → false\nif pulsado:\n    mover(delta)', good: 'Lo más entendible para aprender.', color: '#3ddc84' },
        { h: 'is_pressed() del TouchScreenButton', p: 'El propio nodo te dice si sigue pulsado; no hace falta bandera.', code: 'if btn_izq.is_pressed():\n    velocity.x -= velocidad', good: 'Menos código, directo.', color: '#b48cff' },
        { h: 'Acción del Input Map', p: 'Asigna una action al TouchScreenButton y consulta la acción como si fuera un mando.', code: 'btn.action = "izquierda"\nif Input.is_action_pressed("izquierda"):\n    mover()', good: 'Unifica teclado, mando y táctil: el jugador no cambia.', color: '#ffc857' }
      ]
    }
  ],
  uso: [
    'Mover al personaje con botones en pantalla (cruceta).',
    'Cargar un disparo o una barra mientras se mantiene.',
    'Acelerar o frenar mientras se mantiene pulsado.',
    'Agarrar y arrastrar objetos: bandera activada al bajar, desactivada al subir.'
  ],
  como: [
    'button_down y button_up son eventos puntuales; la bandera convierte esos eventos en un estado continuo.',
    'El _process se encarga de aplicar el estado cada frame, lo que produce el efecto de mantener.',
    'En modo táctil, emular ratón desde el toque permite usar Button, pero solo con un dedo.'
  ],
  otras: [
    'En vez de Print, aplica el efecto en _physics_process si es movimiento con colisión.',
    'Para acciones mantenidas que no sean mover, usa <code>Input.is_action_pressed()</code> con acciones del Input Map.',
    'Las lambdas acortan las conexiones: <code>btn.button_down.connect(func(): activo = true)</code>.'
  ],
  notes: [
    ['warn', 'Si el dedo se levanta fuera del botón o el juego pierde foco, la bandera puede quedarse encendida. Añade un reinicio al pausar o al perder foco.'],
    ['err', 'Usar solo pressed y mover dentro del receptor te da un solo paso, no movimiento continuo.'],
    ['tip', 'Para depurar: muestra las banderas en pantalla con un Label.'],
    ['note', 'En móvil, haz los botones grandes (mínimo 48x48 px) y déjalos lejos de los bordes.']
  ],
  extra: [
    'TouchScreenButton tiene <code>visibility_mode</code> para mostrarse solo en táctil.',
    'Puedes asignar textura normal y pulsada para dar feedback.',
    'Con dos TouchScreenButton puedes detectar dos dedos simultáneos (multitouch real).'
  ],
  q: [
    ['¿Qué señal se emite justo al empezar a pulsar?', ['pressed', 'button_down', 'button_up', 'toggled'], 1, 'button_down es el inicio de la pulsación.'],
    ['¿Qué señal se emite al soltar?', ['button_down', 'button_up', 'pressed', 'timeout'], 1, 'button_up es el final.'],
    ['¿Qué hace falta además de button_down/button_up para mantener una acción?', ['Nada', 'Una bandera y una función que la consulte cada frame', 'Dos botones', 'Un Timer'], 1, 'El estado se guarda en una variable y se aplica en _process/_physics_process.'],
    ['¿Qué nodo permite pulsar dos botones a la vez con dos dedos?', ['Button', 'Label', 'TouchScreenButton', 'TouchScreenButton y Button'], 2, 'TouchScreenButton es multitáctil.']
  ]
},

/* ================================================================= 18 */
{
  id: 18, part: 'p4', touch: true,
  t: 'Instanciar escenas y conectar al crearlas',
  sum: 'Balas, enemigos y objetos creados con código (y sin fugas de conexiones)',
  kw: 'instanciar instantiate packedscene bala enemigo spawn add_child conectar bind dispose',
  lines: [
    ['var escena_bala := preload("res://Bala.tscn")',
     '<code>preload</code> carga la escena al compilar el script. La variable contiene una <b>PackedScene</b>, una plantilla (no un nodo vivo).',
     'La ruta empieza en res://, la raíz del proyecto.'],
    ['@export var escena_enemigo: PackedScene',
     'Alternativa más flexible: asignas la escena desde el Inspector, sin tocar código.',
     'Úsalo cuando varias instancias del script deban disparar cosas distintas.'],
    ['func _crear_bala() -> void:',
     'Una función que agrupa la creación. El nombre dice lo que hace.',
     'Se puede llamar al pulsar un botón, al hacer clic o desde _process.'],
    ['    var bala := escena_bala.instantiate()',
     'Crea una copia nueva y viva de la escena, pero todavía <b>fuera del árbol</b>: no se ve, no colisiona, no ejecuta _ready.',
     'Puedes configurarla antes de añadirla: posición, dirección, color...'],
    ['    add_child(bala)',
     'Primero entra en el árbol: ya existe para Godot, se ejecuta su _ready y empieza a procesar.',
     'Si la añades antes de colocar, el resto de ajustes se aplican sobre un nodo vivo y son más fiables.'],
    ['    bala.global_position = global_position',
     'Ahora sí: con la bala ya dentro del árbol, <code>global_position</code> copia la posición del que dispara en coordenadas de mundo.',
     'Si prefieres configurarla antes de añadirla, usa <code>position</code> (local) y añádela al mismo padre.'],
    ['    bala.rotation = rotation',
     'Aquí configuras propiedades del nodo ya vivo. <code>rotation</code> es una propiedad de Node2D que la bala hereda.',
     'Para variables propias de tu script de bala (velocidad, daño), usa la misma idea: <code>bala.velocidad = 800.0</code>.'],
    ['    bala.area_entered.connect(_on_bala_toca.bind(bala))',
     'Conecta una señal en el momento de crearla. <code>bind</code> añade datos extra que la señal no envía.',
     '<code>_on_bala_toca(area, bala)</code> recibirá primero el parámetro de la señal y luego el bind.'],
    ['    bala.queue_free()',
     'Borra la bala de forma segura al terminar el frame. Es la forma correcta de eliminar nodos.',
     'Nunca uses free() mientras la señal pueda seguir ejecutándose en el mismo frame.']
  ],
  full:
`extends Node2D
## Nodo "Arma" que dispara balas.

@export var escena_bala: PackedScene
@export var cadencia := 0.35

var puede_disparar := true

func _process(delta: float) -> void:
    if Input.is_action_pressed("disparar") and puede_disparar:
        _disparar()

func _disparar() -> void:
    if escena_bala == null:
        return
    var bala := escena_bala.instantiate()
    add_child(bala)
    bala.global_position = global_position
    bala.area_entered.connect(_on_bala_toca.bind(bala))

    puede_disparar = false
    await get_tree().create_timer(cadencia).timeout
    puede_disparar = true

func _on_bala_toca(area: Area2D, bala: Node2D) -> void:
    print("impacto en ", area.name)
    if is_instance_valid(bala):
        bala.queue_free()`,
  compare: [
    {
      t: 'preload vs load vs @export',
      items: [
        { h: 'preload', p: 'Se resuelve al compilar. Ruta fija conocida. Error temprano si no existe.', code: 'const BALA := preload("res://Bala.tscn")', good: 'Lo más rápido y seguro para escenas fijas.', color: '#3ddc84' },
        { h: 'load', p: 'Se carga en tiempo de ejecución: útil si la ruta depende de una variable.', code: 'var ruta := "res://Nivel%d.tscn" % nivel\nvar e = load(ruta)', color: '#ffc857' },
        { h: '@export', p: 'Asignada desde el Inspector: el diseñador puede cambiarla sin editar código.', code: '@export var escena_bala: PackedScene', good: 'Lo más flexible para escenas reutilizables.', color: '#4da3ff' }
      ]
    },
    {
      t: 'Borrar balas: el problema de las fugas',
      items: [
        { h: 'Sin límite', p: 'Cada bala vive para siempre y el juego pierde fps.', code: 'var bala = BALA.instantiate()\nadd_child(bala)', bad: 'La escena se llena de balas invisibles.', color: '#ff6b6b' },
        { h: 'queue_free al salir de pantalla', p: 'Se borra cuando ya no se ve.', code: 'func _process(delta):\n    position.x += 600 * delta\n    if position.x > 900:\n        queue_free()', good: 'Limpia lo que ya no sirve.', color: '#3ddc84' }
      ]
    }
  ],
  uso: [
    'Disparar balas, lanzar granadas, generar enemigos.',
    'Crear objetos recogibles, partículas, monedas.',
    'Generar grupos de enemigos con patrones.',
    'Crear UI dinámica (todas las cartas de un inventario).'
  ],
  como: [
    'PackedScene guarda el árbol original; instantiate() lo copia en memoria como nodos vivos.',
    'Cada nueva instancia tiene su propio estado: variables, scripts, señales.',
    'Al añadir al árbol se dispara _ready y el nodo pasa a procesar y colisionar.'
  ],
  otras: [
    'Si creas y borras mucho (balas, partículas), considera un "pool": reaprovechar nodos en lugar de crear/liberar.',
    'Para generar en posiciones: usa un Marker2D o <code>position = Vector2(randf_range(0, 500), 0)</code>.',
    'Si quieres que cada bala viva independiente, cuélgala del padre: <code>get_parent().add_child(bala)</code>.'
  ],
  notes: [
    ['err', 'Instanciar sin add_child: la bala nunca aparece y no hace nada.'],
    ['warn', 'Si usas bind con un nodo que puede liberarse, comprueba <code>is_instance_valid()</code> antes de usarlo.'],
    ['tip', 'Para depurar cuántos nodos vivos hay, el Monitor del Debugger muestra los objetos.'],
    ['note', 'Las balas con Area2D detectan con area_entered los Area2D y con body_entered los cuerpos físicos.']
  ],
  extra: [
    'Puedes conectar la señal desde la escena de la bala en su propio _ready (más limpio que conectar al crearla).',
    'Los Timers y create_timer son la forma de dosificar efectos especiales sin bloquear.',
    'Ojo con crear TODOs los nodos al inicio: a veces es mejor bajo demanda.'
  ],
  q: [
    ['¿Qué función crea el nodo desde una PackedScene?', ['load()', 'instantiate()', 'add_child()', 'preload()'], 1, 'instantiate() crea el nodo.'],
    ['¿Cuándo empieza a existir en el juego?', ['Tras instantiate()', 'Tras add_child()', 'Tras preload()', 'Tras queue_free()'], 1, 'Hasta add_child no está en el árbol ni se dibuja.'],
    ['¿Qué hace queue_free()?', ['Libera al instante', 'Marca para liberar al final del frame', 'Oculta el nodo', 'Recarga la escena'], 1, 'Es diferido y seguro.'],
    ['¿Para qué se usa .bind() en una señal?', ['Para desconectar', 'Para añadir parámetros extra a la función conectada', 'Para duplicar la señal', 'Para pausar'], 1, 'bind añade datos al final de los argumentos de la función.'],
    ['Crea una bala desde la escena exportada escena_bala y colócala en la posición del nodo (3 líneas).',
     'var bala := escena_bala.instantiate()\nadd_child(bala)\nbala.global_position = global_position',
     'func _disparar() -> void:\n    if escena_bala == null:\n        return\n    var bala := escena_bala.instantiate()\n    add_child(bala)\n    bala.global_position = global_position',
     'instantiate() crea, add_child() la mete en el árbol y después ya puedes usar global_position.']
  ]
}

);

/* =========================================================================
   Curso · Parte 1: fundamentos del lenguaje (lecciones 1-10)
   Cada lección: teoría línea a línea, script completo, comparativas,
   para qué sirve, cómo funciona, otras formas, notas y práctica.
   ========================================================================= */
window.PARTS = [
  { id: 'p1', t: 'Parte 1 · Fundamentos del lenguaje', intro: 'Sin saber esto no se entiende nada de lo demás. Son las piezas con las que se escribe cualquier script.' },
  { id: 'p2', t: 'Parte 2 · Datos y control', intro: 'Guardar muchos datos, tomar decisiones y repetir cosas.' },
  { id: 'p3', t: 'Parte 3 · Programar en Godot', intro: 'El motor: nodos, orden de ejecución, señales y todo lo que hace especial a Godot.' },
  { id: 'p4', t: 'Parte 4 · Arquitectura y dispositivos', intro: 'Dónde va cada script, cómo se comunican los nodos y cómo se comporta en Android.' }
];

window.COURSE = [

/* ================================================================== 1 */
{
  id: 1, part: 'p1',
  t: 'Tu primer script: la estructura',
  sum: 'extends, print, comentarios y el nodo dueño del script',
  kw: 'primer script extends print comentario nodo attach gdscript estructura',
  lines: [
    ['extends Node2D',
     'Todo script empieza declarando <b>qué tipo de nodo extiende</b>. Aquí dice: "este script es un Node2D". El nodo al que pegas el script tiene que ser de ese tipo (o un hijo suyo, como Sprite2D).',
     'Si el nodo es un Button, aquí debe decir <code>extends Button</code>. Si no coincide, Godot te avisa al pegar el script.'],
    ['# Un comentario empieza con almohadilla',
     'Los comentarios son para humanos: Godot los ignora. Sirven para explicar el <i>porqué</i> de una línea, no el <i>qué</i>.',
     'Con <code>##</code> (doble) escribes documentación que aparece en el inspector y en la ayuda del script.'],
    ['func _ready() -> void:',
     '<code>_ready()</code> es una función especial: Godot la llama sola una vez, cuando el nodo ya está dentro de la escena. <code>-&gt; void</code> significa "no devuelve ningún valor".',
     'La sangría de la línea siguiente (4 espacios o un tabulador) marca qué está dentro de la función. En GDScript la sangría es sintaxis: si está mal, hay error.'],
    ['    print("¡Hola, Godot!")',
     '<code>print()</code> escribe en la consola (panel <b>Salida</b>). Es tu herramienta número uno para comprobar que el código pasa por donde crees.',
     'Con comas puedes imprimir varias cosas: <code>print("vida:", 10)</code>. Ojo: <code>print</code> no añade espacios por sí solo; usa <code>prints()</code> si los quieres.'],
    ['func _process(delta: float) -> void:',
     'Otra función especial: se ejecuta <b>cada fotograma</b>. <code>delta</code> es el tiempo (en segundos) que tardó el fotograma anterior.',
     'Por eso <code>_process</code> sirve para animar y <code>_ready</code> para inicializar. Más adelante verás <code>_physics_process</code>.'],
    ['    pass',
     '<code>pass</code> es "no hacer nada". Se usa cuando una función está vacía y no quieres que Godot se queje de que falta contenido.',
     'Lo normal es borrarlo en cuanto escribas código dentro.']
  ],
  full:
`extends Node2D
## Primer script: se ejecuta al arrancar la escena.

func _ready() -> void:
    print("¡Hola, Godot!")
    print("Este script está en el nodo: ", name)

func _process(delta: float) -> void:
    pass`,
  compare: [
    {
      t: '¿Dónde va este script?',
      intro: 'Un script no es un archivo suelto: se pega a un nodo y se convierte en su "cerebro".',
      side: true,
      items: [
        { h: 'Script en el nodo raíz', p: 'El nodo Main controla la escena entera. Aquí imprimirá "Main".', code: 'extends Node2D\n\nfunc _ready() -> void:\n    print(name)   # Main', good: 'Ideal para la lógica global de la escena.', color: '#3ddc84', tag: 1 },
        { h: 'Script en un nodo hijo', p: 'Si lo pegas al nodo Jugador, <code>name</code> será "Jugador" y podrá tocar sus propios hijos.', code: 'extends CharacterBody2D\n\nfunc _ready() -> void:\n    print(name)   # Jugador', good: 'Ideal para el comportamiento de ese nodo.', color: '#4da3ff', tag: 1 }
      ]
    }
  ],
  uso: [
    'Punto de entrada de cualquier comportamiento: qué hacer al aparecer, qué hacer cada frame.',
    'Probar rápido con print si un nodo existe y si su _ready se ejecuta.',
    'Separar la lógica de cada nodo en su propio archivo .gd.'
  ],
  como: [
    'Godot compila el archivo .gd y lo asocia al nodo seleccionado al pulsar "Attach Script".',
    'Cuando ese nodo entra al árbol de escena, el motor busca funciones conocidas (_ready, _process...) y las llama en el momento adecuado.',
    'El script puede leer y modificar las propiedades del nodo dueño directamente: position, visible, name...'
  ],
  otras: [
    'Puedes crear el script desde el menú contextual del nodo → Attach Script, o arrastrando un .gd existente sobre el nodo.',
    'Un mismo .gd puede pegarse a varios nodos del mismo tipo (útil para enemigos repetidos), pero no a tipos distintos.',
    'Separar la lógica en escenas reutilizables suele ser mejor que un script enorme.'
  ],
  notes: [
    ['warn', 'La sangría es obligatoria. Cada bloque dentro de <code>func</code>, <code>if</code>, <code>for</code>... lleva un nivel más. Mezclar tabuladores y espacios rompe scripts.'],
    ['tip', 'Guarda el script con Ctrl+S y ejecuta con F5. Si no ves la consola, ábrela en <b>Salida</b> (abajo del editor).'],
    ['err', 'Error típico: pegar un script <code>extends Node2D</code> a un <code>Button</code>. Godot lo permite a veces, pero muchas propiedades no existirán. Usa el tipo correcto.']
  ],
  extra: [
    'El nombre del archivo en snake_case: <code>mi_jugador.gd</code>.',
    'Puedes tener varios scripts por escena: uno por nodo.',
    'El nodo que tiene el script se llama "nodo dueño" (owner).'
  ],
  q: [
    ['¿Qué palabra indica de qué tipo de nodo es el script?', ['func', 'extends', 'var', 'print'], 1, 'extends declara el tipo base del nodo dueño.'],
    ['¿Qué función escribe un mensaje en la consola?', ['print', 'return', 'signal', 'await'], 0, 'print() escribe en el panel Salida.'],
    ['¿Cuántas veces se ejecuta _ready() normalmente?', ['Cada frame', 'Una vez al entrar en la escena', 'Nunca', 'Cada segundo'], 1, '_ready se llama una vez, cuando el nodo y sus hijos ya existen.', 'Si sacas el nodo del árbol y lo vuelves a meter, no se repite.'],
    ['¿Qué significa -> void?', ['Que devuelve un texto', 'Que no devuelve nada', 'Que es privada', 'Que es una señal'], 1, 'void = sin valor de retorno.']
  ]
},

/* ================================================================== 2 */
{
  id: 2, part: 'p1',
  t: 'Variables, constantes y tipos',
  sum: 'var, const, := y por qué escribir el tipo te ahorra errores',
  kw: 'variable var const tipo tipado entero float string bool null inferencia',
  lines: [
    ['var vida = 100',
     '<code>var</code> crea una variable: una caja con nombre donde guardas un dato que puede cambiar. Aquí el tipo se deduce (int, entero).',
     'A esto se le llama inferencia: Godot mira el valor y decide el tipo.'],
    ['var nombre: String = "Ana"',
     'Con <code>: String</code> fijas el tipo a mano: solo aceptará texto. Si intentas guardar un número, el editor te avisa <b>antes</b> de ejecutar.',
     'El tipado estático ayuda al autocompletado y a detectar errores temprano.'],
    ['var velocidad := 5.5',
     '<code>:=</code> significa "deduce el tipo y bloquéalo". Aquí será float (número con decimales) y ya no podrás meterle un texto.',
     'Diferencia clave: <code>=</code> con tipo declarado o inferido al compilar; <code>:=</code> obliga a inferir del valor.'],
    ['const MAX_VIDA := 100',
     '<code>const</code> es una constante: su valor no cambia nunca mientras el juego corre. Por convención va en MAYÚSCULAS.',
     'Úsala para valores repetidos (gravedad, velocidad máxima, nombres de grupos).'],
    ['var activo = false',
     'Un <b>bool</b> solo puede ser <code>true</code> o <code>false</code>. Es el tipo de los interruptores: está encendido o no.',
     'Se usa muchísimo para banderas: "¿está saltando?", "¿el juego está pausado?".'],
    ['var sin_valor = null',
     '<code>null</code> significa "ningún valor". Es útil cuando el dato real llegará después (por ejemplo, una referencia a un nodo que crearás).',
     'Con <code>:=</code> y <code>null</code> Godot se queja porque no hay tipo que deducir: escribe <code>var x = null</code> o el tipo explícito.'],
    ['vida = vida - 10',
     'Sin <code>var</code> no creas nada: <b>modificas</b> lo que ya existe. Se lee "vida es igual a vida menos 10".',
     'Atajo equivalente: <code>vida -= 10</code>. También existen <code>+=</code>, <code>*=</code>, <code>/=</code>.'],
    ['MAX_VIDA = 120',
     'Esto da <b>error</b>: no puedes reasignar una constante. Godot te protege de cambiarla por accidente.',
     'Si necesitas que cambie, no era una constante: usa una variable.']
  ],
  full:
`extends Node2D

const MAX_VIDA := 100
const NOMBRE_JUEGO := "Aventura"

var vida := MAX_VIDA
var nombre: String = "Ana"
var velocidad := 5.5
var activo: bool = false
var objetivo = null

func _ready() -> void:
    print(NOMBRE_JUEGO)
    print("Vida inicial: ", vida)   # 100
    vida -= 30
    print("Vida ahora: ", vida)     # 70
    activo = true
    print("Activo: ", activo)`,
  compare: [
    {
      t: 'Las cuatro formas de declarar (y cuándo usar cada una)',
      intro: 'Las cuatro son válidas. La diferencia es cuánto sabe Godot de tu intención.',
      items: [
        { h: 'Sin tipo: var x = 10', p: 'Godot deduce el tipo del valor, pero no lo exige en el resto del código.', code: 'var puntos = 10\npuntos = "diez"  # permitido (pero mala idea)', bad: 'Errores que aparecen tarde, en tiempo de ejecución.', color: '#ffc857' },
        { h: 'Inferido con :=', p: 'Deduce del valor y fija el tipo. Es lo más cómodo en el día a día.', code: 'var puntos := 10\npuntos = "diez"  # error en el editor', good: 'Rápido de escribir y seguro.', color: '#3ddc84' },
        { h: 'Tipo explícito : int', p: 'Lo más claro cuando el valor inicial no representa el tipo (o empiezas en 0/null).', code: 'var puntos: int = 0\nvar jefe: Node2D = null', good: 'Documenta la intención y funciona con null.', color: '#4da3ff' },
        { h: 'Constante const', p: 'Valor fijo, conocido al compilar. Se escribe en MAYÚSCULAS.', code: 'const GRAVEDAD := 980.0', good: 'Imposible de modificar por error; se cambia en un sitio.', color: '#b48cff' }
      ]
    }
  ],
  uso: [
    'Guardar el estado del juego: vida, puntos, munición, nivel, si está pausado.',
    'Dar nombres legibles a números mágicos que aparecen en el código.',
    'Compartir valores entre funciones del mismo script.'
  ],
  como: [
    'Cada variable de un script es una propiedad del nodo dueño: puedes verla en el Inspector si la marcas con @export.',
    'Godot inicializa las variables antes de _ready, y las @onready justo en _ready.',
    'Las variables locales (dentro de una función) viven solo mientras esa función se ejecuta; las del script viven mientras el nodo exista.'
  ],
  otras: [
    'Puedes declarar varias en una línea, aunque se lee peor: <code>var a = 1; var b = 2</code>.',
    'Para constantes de configuración que quieras tocar sin abrir código, usa <code>@export</code> (lección 14).',
    'En tipos de datos grandes (Arrays, Dictionary) el tipado también existe: <code>Array[int]</code>.'
  ],
  notes: [
    ['warn', 'Los decimales se escriben con punto: <code>5.0</code>, no <code>5,0</code>. Si escribes <code>-&gt; float</code> y devuelves <code>5</code> (int), el editor lo convierte, pero sé explícito.'],
    ['tip', 'Pulsa Ctrl y pasa el ratón por encima de una variable: Godot te muestra su tipo y su valor actual al depurar.'],
    ['err', 'Error clásico: <code>var vida = 100</code> y luego <code>vida = "mucho"</code>. El tipo ya era int y Godot te lo impide.'],
    ['note', 'Los nombres van en snake_case: <code>vida_maxima</code>, no <code>VidaMaxima</code>. Las constantes en MAYÚSCULAS.']
  ],
  extra: [
    'El tipo Variant es "cualquier cosa": es lo que tienes cuando no declaras tipo.',
    'Una variable de tipo Node puede ser null: compruébalo con <code>if nodo != null</code> o <code>if is_instance_valid(nodo)</code>.'
  ],
  q: [
    ['var vida := 100\nvida -= 30\n¿Cuánto vale vida?', ['30', '70', '100', 'Error'], 1, '100 - 30 = 70. El atajo -= resta y guarda.'],
    ['¿Cuál NO se puede cambiar después?', ['var', 'const', 'var con :=', 'Una variable local'], 1, 'const crea una constante: reasignarla da error.'],
    ['¿Qué tipo tiene velocidad := 2.5?', ['int', 'float', 'String', 'bool'], 1, '2.5 es un número con decimales: float.'],
    ['¿Cuál es la forma más segura de declarar un contador que empieza en 0?', ['var n', 'var n = 0', 'var n: int = 0', 'const n = 0'], 2, 'Tipo explícito: no hay ambigüedad y acepta 0 sin deducir mal.']
  ]
},

/* ================================================================== 3 */
{
  id: 3, part: 'p1',
  t: 'Operadores, números y matemáticas',
  sum: 'Sumar, comparar, dividir sin perder decimales y usar las funciones matemáticas',
  kw: 'operador suma resta division modulo comparacion matematicas clamp lerp abs random',
  lines: [
    ['var suma = 3 + 4 * 2',
     'Los operadores funcionan como en matemáticas: primero <code>*</code> y <code>/</code>, luego <code>+</code> y <code>-</code>. Aquí: 3 + 8 = 11.',
     'Usa paréntesis si dudas: <code>(3 + 4) * 2</code> = 14.'],
    ['print(5 / 2)',
     'Esto imprime <b>2</b>, no 2.5. Si los dos números son enteros (int), GDScript hace división entera y descarta los decimales.',
     'Es la causa número uno de "mi daño/velocidad sale mal". Solución: <code>5 / 2.0</code> o <code>float(5) / 2</code>.'],
    ['print(5.0 / 2)',
     'Con un solo float en la operación, el resultado es float: <b>2.5</b>.',
     'Regla práctica: en fórmulas de velocidad, vida, porcentajes... pon siempre al menos un decimal.'],
    ['print(7 % 3)',
     'El <code>%</code> es el <b>resto</b> de la división: 7 entre 3 es 2 y sobra 1, así que imprime 1. No confundir con el % de los textos.',
     'Se usa para saber si un número es par (<code>n % 2 == 0</code>) o para ciclar valores.'],
    ['var mayor = 10 > 3',
     'Los comparadores devuelven <b>bool</b>: <code>&gt;</code> mayor, <code>&lt;</code> menor, <code>&gt;=</code>, <code>&lt;=</code>, <code>==</code> igual, <code>!=</code> distinto.',
     'Ojo: para comparar se usa <code>==</code> (dos iguales). Un solo <code>=</code> asigna.'],
    ['var esta_dentro = 5 &gt; 1 and 5 &lt; 10',
     '<code>and</code> exige que se cumplan las dos condiciones; <code>or</code> pide al menos una; <code>not</code> invierte. Se pueden usar los símbolos <code>&amp;&amp;</code>, <code>||</code>, <code>!</code>, pero la guía oficial prefiere las palabras.',
     'Los paréntesis ayudan: <code>(a and b) or c</code>.'],
    ['var p = clamp(vida, 0, 100)',
     '<code>clamp()</code> limita un valor entre un mínimo y un máximo. Si vida es 130, devuelve 100; si es -5, devuelve 0.',
     'Perfecto para que la vida nunca se salga de rango sin escribir ifs.'],
    ['var v = lerp(0.0, 10.0, 0.5)',
     '<code>lerp()</code> interpola: devuelve el valor intermedio. Con 0.5 da 5.0. Con 0 da 0.0 y con 1 da 10.0.',
     'Se usa para suavizar movimientos, fundidos de color y animaciones manuales.']
  ],
  full:
`extends Node2D

func _ready() -> void:
    print("Entera: ", 5 / 2)        # 2
    print("Decimal: ", 5.0 / 2)     # 2.5
    print("Resto: ", 7 % 3)         # 1

    var vida := 130
    vida = clamp(vida, 0, 100)
    print("Vida limitada: ", vida)  # 100

    var t := 0.5
    print("Interpolado: ", lerp(0.0, 10.0, t))  # 5.0

    var es_par := 8 % 2 == 0
    print("¿8 es par? ", es_par)    # true

    print("Aleatorio 1-6: ", randi_range(1, 6))`,
  compare: [
    {
      t: 'int vs float: por qué importa',
      items: [
        { h: 'Todo entero', p: 'Rápido, exacto, pero pierde decimales al dividir.', code: 'var velocidad := 10\nvar tiempo := 3\nprint(velocidad * tiempo)   # 30\nprint(velocidad / 3)        # 3 (¡no 3.33!)', bad: 'Los decimales se truncan en silencio.', color: '#ff6b6b' },
        { h: 'Mezcla con float', p: 'Cuando hay movimiento o porcentajes, usa float.', code: 'var velocidad := 10.0\nvar tiempo := 3.0\nprint(velocidad / 3.0)      # 3.3333', good: 'Resultados reales.', color: '#3ddc84' }
      ]
    },
    {
      t: 'Formas de limitar un valor',
      items: [
        { h: 'Con if', p: 'Funciona, pero es más código y más fácil de olvidar un caso.', code: 'if vida > 100:\n    vida = 100\nif vida < 0:\n    vida = 0', color: '#ffc857' },
        { h: 'Con clamp', p: 'Una línea, sin ramas y sin errores.', code: 'vida = clamp(vida, 0, 100)', good: 'Más legible y menos propenso a fallos.', color: '#3ddc84' }
      ]
    }
  ],
  uso: [
    'Calcular daño, vida, puntuación, probabilidades, porcentajes de barra.',
    'Tomar decisiones con comparadores dentro de if y while.',
    'Aleatoriedad justa: randi_range() para enteros, randf() para decimales.',
    'Suavizar movimientos y colores con lerp().'
  ],
  como: [
    'Los enteros son exactos; los floats tienen precisión limitada (por eso nunca compares floats con ==).',
    'Las operaciones se evalúan según precedencia; ante la duda, paréntesis.',
    'clamp, min, max, abs, round, floor, ceil, sqrt y pow son funciones globales, sin prefijo de objeto.'
  ],
  otras: [
    'Para comparar floats: <code>is_equal_approx(a, b)</code> o <code>abs(a - b) &lt; 0.001</code>.',
    'Para redondear a un paso (por ejemplo, de 5 en 5): <code>snapped(valor, 5.0)</code>.',
    'Para ángulos, recuerda que <code>sin()</code> y <code>cos()</code> trabajan en radianes; convierte con <code>deg_to_rad()</code>.'
  ],
  notes: [
    ['err', 'Comparar floats con <code>==</code> falla de forma impredecible. Usa tolerancia.'],
    ['warn', '<code>%</code> solo funciona con enteros. Para el resto de floats existe <code>fmod()</code>.'],
    ['tip', 'Para depurar un cálculo, imprime los operandos por separado antes del resultado: casi siempre uno de ellos no es lo que creías.']
  ],
  extra: [
    'randi_range(a, b) incluye ambos extremos; randf_range(a, b) también los aproxima.',
    'PI y TAU son constantes globales: 3.14159... y 6.28318...',
    'En 2D, la Y crece hacia abajo; tenlo en cuenta al sumar o restar a la posición.'
  ],
  q: [
    ['print(9 / 2) imprime:', ['4.5', '4', '5', 'Error'], 1, 'Ambos son int: división entera. Para 4.5 usa 9 / 2.0.'],
    ['¿Qué devuelve clamp(150, 0, 100)?', ['0', '100', '150', '50'], 1, 'clamp limita al máximo.'],
    ['¿Cuál compara igualdad?', ['=', '==', ':=', '=>'], 1, '== compara; = asigna.'],
    ['¿Qué hace 7 % 2?', ['3.5', '1', '2', '7'], 1, 'El resto de 7 entre 2 es 1. Sirve para saber si es impar.'],
    ['Para interpolar entre 0 y 100 a mitad de camino:', ['clamp(0,100,0.5)', 'lerp(0, 100, 0.5)', 'max(0,100)', 'round(0.5)'], 1, 'lerp(a, b, t) devuelve el punto t entre a y b.'],
    ['Escribe una línea que limite la variable vida para que nunca baje de 0 ni pase de 100.',
     'vida = clamp(vida, 0, 100)',
     'vida = clamp(vida, 0, 100)',
     'clamp(valor, mínimo, máximo) devuelve el valor dentro del rango, sin escribir dos if.']
  ]
},

/* ================================================================== 4 */
{
  id: 4, part: 'p1',
  t: 'Condicionales: if, elif, else',
  sum: 'Que el código decida solo, con condiciones claras y sin anidar de más',
  kw: 'if elif else condicional condicion booleano and or not ternario comparar',
  lines: [
    ['if vida <= 0:',
     'Un <code>if</code> ejecuta el bloque de dentro <b>solo si la condición es true</b>. Termina en dos puntos y lo de dentro va con sangría.',
     'La condición es cualquier expresión que dé true o false.'],
    ['    morir()',
     'Esto solo pasa cuando la vida llega a 0 o menos. Si la vida es 5, esta línea no se ejecuta.',
     'Las funciones se llaman con paréntesis: <code>morir()</code>.'],
    ['elif vida < 30:',
     '<code>elif</code> (else if) se comprueba <b>solo si el if anterior fue false</b>. Puedes encadenar tantos como quieras.',
     'Es importante el orden: si pones primero <code>vida &lt; 30</code>, un jugador muerto también entraría ahí. De lo más grave a lo menos.'],
    ['    print("estado crítico")',
     'Un bloque puede tener varias líneas, todas con la misma sangría.',
     'Cuando termine, el flujo sigue después de todo el if/elif/else.'],
    ['else:',
     '<code>else</code> cubre "todo lo demás": se ejecuta solo si ninguna condición anterior se cumplió.',
     'Sin else, si nada coincide simplemente no pasa nada.'],
    ['    print("todo bien")',
     'El else no lleva condición: no se escribe <code>else (x)</code>.',
     'Un if sin else también es válido y muy común.'],
    ['var color = "rojo" if vida < 20 else "verde"',
     'El <b>ternario</b> es un if de una línea que devuelve un valor: "A si condición, si no B".',
     'Úsalo solo cuando mejore la lectura. Para lógica compleja, if normal.'],
    ['if activo and not pausado:',
     'Puedes combinar condiciones con <code>and</code> (las dos), <code>or</code> (alguna) y <code>not</code> (niega).',
     'Se leen de izquierda a derecha y paran en cuanto el resultado es seguro (cortocircuito).']
  ],
  full:
`extends Node2D

var vida := 100
var pausado := false
var activo := true

func _ready() -> void:
    vida = 25
    revisar_estado()
    vida = 0
    revisar_estado()

func revisar_estado() -> void:
    if vida <= 0:
        print("Has muerto")
    elif vida < 30:
        print("¡Cuidado! Vida baja")
    else:
        print("Todo bien")

    var color := "rojo" if vida < 20 else "verde"
    print("Indicador: ", color)

    if activo and not pausado:
        print("El juego sigue")`,
  compare: [
    {
      t: 'La misma decisión, dos estilos',
      items: [
        { h: 'Anidado: difícil de leer', code: 'if vida > 0:\n    if vida < 30:\n        print("baja")\n    else:\n        print("bien")\nelse:\n    print("muerto")', bad: 'Cada nivel añade sangría y cuesta seguirlo.', color: '#ff6b6b' },
        { h: 'Plano: if / elif / else', code: 'if vida <= 0:\n    print("muerto")\nelif vida < 30:\n    print("baja")\nelse:\n    print("bien")', good: 'Se lee de arriba a abajo, sin escaleras.', color: '#3ddc84' }
      ]
    },
    {
      t: 'if largo vs match (avance)',
      intro: 'Cuando comparas una misma variable contra muchos valores exactos, <code>match</code> (lección 10) queda mejor.',
      items: [
        { h: 'Cadena de elif', code: 'if estado == "inicio":\n    ...\nelif estado == "juego":\n    ...\nelif estado == "fin":\n    ...', color: '#ffc857' },
        { h: 'Con match', code: 'match estado:\n    "inicio":\n        ...\n    "juego":\n        ...\n    "fin":\n        ...', good: 'Más corto y sin repetir el nombre.', color: '#3ddc84' }
      ]
    }
  ],
  uso: [
    'Decidir qué pasa según la vida, los puntos, el estado del juego.',
    'Validar datos antes de usarlos: si el nodo es null, no hacer nada.',
    'Controlar el flujo de menús con una variable de estado.'
  ],
  como: [
    'Godot evalúa la condición; si es true ejecuta el bloque y salta el resto de la cadena.',
    'Los valores que cuentan como false son: false, 0, 0.0, "", null (y contenedores vacíos en algunos contextos). Cualquier otra cosa es true.',
    'El cortocircuito evita errores: en <code>if nodo and nodo.visible</code>, si nodo es null no se evalúa la segunda parte.'
  ],
  otras: [
    'Un <code>if</code> de una sola línea se puede escribir así: <code>if vivo: print("sigo")</code>, aunque la guía de estilo prefiere bloque.',
    'Para muchas opciones de un mismo valor, usa match (lección 10).',
    'Para "hacer algo mientras se cumpla", usa while (lección 5).'
  ],
  notes: [
    ['err', 'No pongas <code>==</code> dentro del if para comparar con true: <code>if activo:</code> ya es correcto; <code>if activo == true</code> es redundante.'],
    ['warn', 'Ojo con el orden: si la primera condición es muy amplia, las siguientes nunca se ejecutan.'],
    ['tip', 'Saca condiciones complejas a variables con nombre: <code>var puede_saltar := en_suelo and not pausado</code>. Después <code>if puede_saltar:</code>.'],
    ['note', 'La guía oficial prefiere <code>and</code>, <code>or</code> y <code>not</code> frente a <code>&amp;&amp;</code>, <code>||</code> y <code>!</code>.']
  ],
  extra: [
    'El operador <code>in</code> comprueba pertenencia: <code>if "oro" in inventario:</code>.',
    '<code>is</code> comprueba el tipo: <code>if event is InputEventKey:</code>.'
  ],
  q: [
    ['vida = 0\nif vida <= 0:\n    print("muerto")\nelif vida < 30:\n    print("baja")\n¿Qué imprime?', ['muerto', 'baja', 'nada', 'Error'], 0, 'La primera condición ya se cumple y las demás se saltan.'],
    ['¿Qué operador exige que se cumplan las dos condiciones?', ['or', 'and', 'not', 'in'], 1, 'and exige ambas.'],
    ['¿Qué forma es el ternario correcto?', ['if x then "a" else "b"', '"a" if x else "b"', 'x ? "a" : "b"', 'if x: "a" else: "b"'], 1, 'En GDScript: valor_si_true if condicion else valor_si_false.'],
    ['¿Cuál sería false en un if?', ['1', '"hola"', 'null', 'Vector2(1,1)'], 2, 'null cuenta como false.']
  ]
},

/* ================================================================== 5 */
{
  id: 5, part: 'p1',
  t: 'Bucles: for y while',
  sum: 'Repetir sin copiar y pegar, y saber cuándo parar',
  kw: 'bucle for while range iterar repetir break continue array',
  lines: [
    ['for i in range(5):',
     'Un <code>for</code> repite el bloque una vez por cada elemento de una colección. <code>range(5)</code> genera 0,1,2,3,4 (cinco números, sin contar el 5).',
     'El nombre <code>i</code> es la variable del bucle: cambia en cada vuelta.'],
    ['    print(i)',
     'Imprime 0, 1, 2, 3 y 4, cada uno en una línea.',
     'Si escribes <code>range(1, 5)</code> empieza en 1 y llega hasta 4. <code>range(0, 10, 2)</code> va de 2 en 2.'],
    ['for nombre in ["Ana", "Luis"]:',
     'No siempre hace falta range: puedes recorrer directamente un array y recibir cada valor.',
     'Es más legible porque no necesitas índices.'],
    ['    print("Hola ", nombre)',
     'Se ejecuta dos veces, una por nombre.',
     'La variable del bucle es local: al terminar el for ya no existe fuera.'],
    ['var i = 0',
     'El <code>while</code> repite mientras una condición sea true. Antes hay que preparar la variable que la controla.',
     'A diferencia de for, tú decides cuándo termina.'],
    ['while i < 3:',
     'Mientras <code>i</code> sea menor que 3, entra al bloque. Si nunca cambias i, se repite para siempre y el juego se congela.',
     'Godot te avisa con el editor colgado o el depurador pausado.'],
    ['    i += 1',
     'Cambia la variable de control para que la condición algún día sea false.',
     'Aquí: 0, 1, 2 y al llegar a 3 sale del bucle.'],
    ['    if i == 1:\n        continue',
     '<code>continue</code> salta a la siguiente vuelta sin ejecutar el resto del bloque. <code>break</code> sale del bucle por completo.',
     'Se usan para casos especiales, pero abusar de ellos hace el flujo difícil de seguir.']
  ],
  full:
`extends Node2D

func _ready() -> void:
    # recorrer un rango
    for i in range(3):
        print("vuelta ", i)      # 0, 1, 2

    # recorrer un array
    for nombre in ["Ana", "Luis"]:
        print("Hola ", nombre)

    # while controlado
    var vidas := 3
    while vidas > 0:
        print("Vidas: ", vidas)
        vidas -= 1
    print("Game over")

    # break y continue
    for n in range(10):
        if n == 2:
            continue          # se salta el 2
        if n == 5:
            break             # se detiene en 5
        print("n = ", n)`,
  compare: [
    {
      t: 'for vs while',
      items: [
        { h: 'for: sabes cuántos elementos hay', code: 'for enemigo in enemigos:\n    enemigo.atacar()', good: 'Ideal para listas, arrays y rangos.', color: '#3ddc84' },
        { h: 'while: no sabes cuántas vueltas serán', code: 'while not objetivo_visible():\n    esperar_un_frame()\n    await get_tree().process_frame', good: 'Ideal cuando la condición manda.', color: '#4da3ff' }
      ]
    },
    {
      t: 'Recorrer un array: dos formas',
      items: [
        { h: 'Por valor', code: 'for fruta in ["pera", "uva"]:\n    print(fruta)', good: 'Simple cuando no necesitas la posición.', color: '#3ddc84' },
        { h: 'Por índice', code: 'var frutas := ["pera", "uva"]\nfor i in frutas.size():\n    print(i, " = ", frutas[i])', good: 'Necesario si vas a modificar el array.', color: '#ffc857' }
      ]
    }
  ],
  uso: [
    'Crear filas de enemigos, monedas, cartas o niveles.',
    'Recorrer inventarios y listas de nodos.',
    'Repetir un cálculo hasta que se cumpla una condición.',
    'Esperar de forma controlada (aunque para esperar tiempo es mejor await).'
  ],
  como: [
    'range(n) no crea un array de verdad: es eficiente y se usa igual.',
    'Puedes recorrer un String letra a letra, un Dictionary (recibes las claves) y un array.',
    'Cada vuelta ejecuta el bloque entero; al terminar, vuelve arriba a comprobar la condición.'
  ],
  otras: [
    'Para esperar tiempo sin bloquear: <code>await get_tree().create_timer(1.0).timeout</code> (no un while infinito).',
    'Puedes anidar bucles (for dentro de for) para rejillas, pero vigila el rendimiento.',
    'En arrays existe <code>for i in array.size():</code> para modificar valores por índice.'
  ],
  notes: [
    ['err', 'Bucle infinito: olvidar cambiar la variable del while. Si el editor se cuelga, cierra la ventana de juego y revisa la condición.'],
    ['warn', '<code>range(5)</code> llega hasta 4, no hasta 5. Es el error de "me falta una fila" más común.'],
    ['tip', 'Si solo necesitas un número de veces, <code>for i in 5:</code> también funciona en Godot 4 y equivale a range(5).']
  ],
  extra: [
    'break y continue solo afectan al bucle más interno en el que están.',
    'Un for sobre un array no permite añadir elementos al array mientras lo recorres con seguridad.',
    'Para bucles de física usa _physics_process, no while.'
  ],
  q: [
    ['¿Qué números imprime for i in range(3)?', ['1, 2, 3', '0, 1, 2', '0, 1, 2, 3', '3'], 1, 'range(3) empieza en 0 y para antes de 3.'],
    ['¿Qué hace break dentro de un bucle?', ['Salta esta vuelta', 'Sale del bucle', 'Reinicia el bucle', 'Pausa el juego'], 1, 'break termina el bucle por completo.'],
    ['¿Qué hace continue?', ['Sale del bucle', 'Salta a la siguiente vuelta', 'Borra el bucle', 'Vuelve al inicio del script'], 1, 'continue ignora el resto del bloque en esa vuelta.'],
    ['Un while cuya condición nunca deja de cumplirse...', ['Se ejecuta una vez', 'Se salta', 'Se repite para siempre', 'Da error de sintaxis'], 2, 'Es un bucle infinito: el juego se congela.']
  ]
},

/* ================================================================== 6 */
{
  id: 6, part: 'p1',
  t: 'Funciones: parámetros, retorno y alcance',
  sum: 'Empaquetar código, devolver resultados y no repetir nada',
  kw: 'func funcion parametro argumento return void alcance scope local global static',
  lines: [
    ['func saludar(nombre: String) -> void:',
     '<code>func</code> define una función: un bloque con nombre que se ejecuta cuando tú lo llamas. <code>nombre</code> es un <b>parámetro</b>: un dato que entra.',
     'El tipo se escribe después de ":". No es obligatorio, pero evita errores.'],
    ['    print("Hola ", nombre)',
     'Esto ocurre cada vez que alguien llama a la función con un nombre.',
     'La función no devuelve nada, por eso el retorno es void.'],
    ['func sumar(a: int, b: int = 0) -> int:',
     'Recibe dos enteros. <code>b: int = 0</code> es un valor por defecto: si no pasas b, vale 0. <code>-&gt; int</code> promete devolver un entero.',
     'Los parámetros con defecto van siempre después de los obligatorios.'],
    ['    return a + b',
     '<code>return</code> devuelve el resultado y termina la función en ese punto. Quien llame recibe ese valor.',
     'Si la función promete int, todos los caminos deben devolver un int.'],
    ['func _ready() -> void:',
     'Función virtual de Godot: la llama el motor al empezar. Aquí llamamos a nuestras funciones.',
     'El orden de lectura es: primero se definen, luego se llaman en _ready.'],
    ['    saludar("Ana")',
     'Al llamar, los datos entre paréntesis son los <b>argumentos</b>. El orden importa: el primero va a <code>nombre</code>.',
     'La función se ejecuta entera y después sigue el código de _ready.'],
    ['    var r := sumar(2, 3)',
     'Guardamos en r lo que devuelve la función: 5. Sin <code>return</code>, r sería null.',
     'Truco: Ctrl+clic sobre una función te lleva a su definición.'],
    ['    var x := 10',
     'Variable <b>local</b>: solo existe dentro de esta función. Otra función no la ve.',
     'Las variables declaradas arriba del script (miembro) las ven todas las funciones.']
  ],
  full:
`extends Node2D

var vida := 100            # variable de miembro: la ve todo el script

func saludar(nombre: String) -> void:
    print("Hola ", nombre)

func sumar(a: int, b: int = 0) -> int:
    return a + b

func curar(cantidad: int) -> void:
    vida += cantidad
    vida = clamp(vida, 0, 100)
    print("Vida: ", vida)

func _ready() -> void:
    saludar("Ana")
    var r := sumar(2, 3)
    print("Resultado: ", r)     # 5
    curar(20)
    curar(50)                    # se limita a 100

    var local := 99
    print(local)                 # solo existe aquí dentro`,
  compare: [
    {
      t: 'Función que imprime vs función que devuelve',
      items: [
        { h: 'Imprime y no devuelve', p: 'Sirve para mostrar, no para reutilizar el cálculo.', code: 'func doble(n: int) -> void:\n    print(n * 2)', bad: 'Si otro script necesita el valor, no puede obtenerlo.', color: '#ffc857' },
        { h: 'Devuelve con return', p: 'El cálculo se puede usar en cualquier sitio.', code: 'func doble(n: int) -> int:\n    return n * 2\n\nvar x := doble(4)  # 8', good: 'Reutilizable y comprobable.', color: '#3ddc84' }
      ]
    },
    {
      t: '¿Dónde va cada cosa?',
      items: [
        { h: 'Variable local', p: 'Declarada dentro de una función. Nace y muere con ella.', code: 'func contar() -> void:\n    var contador := 0\n    contador += 1', color: '#ffc857' },
        { h: 'Variable de miembro', p: 'Declarada arriba del script. Vive mientras el nodo exista y la ven todas las funciones.', code: 'var contador := 0\n\nfunc contar() -> void:\n    contador += 1', good: 'Necesaria para guardar estado entre llamadas.', color: '#3ddc84' }
      ]
    }
  ],
  uso: [
    'Evitar repetir código: escribes una vez y llamas mil.',
    'Dividir un problema grande en partes con nombre claro.',
    'Devolver cálculos para usarlos en otro sitio (daño, distancias, costes).',
    'Reaccionar a eventos con funciones conectadas a señales (lección 15).'
  ],
  como: [
    'Definir una función no la ejecuta: solo la prepara. Se ejecuta al llamarla con ().',
    'Al llamarla, el flujo salta a la función, corre su bloque y vuelve al punto de llamada.',
    'Las funciones de un script son métodos del nodo: otro script puede llamarlas si tiene una referencia (<code>$Nodo.curar(10)</code>).'
  ],
  otras: [
    'Funciones virtuales del motor: _ready, _process, _input, _physics_process... no las llames tú, las llama Godot.',
    'Puedes declarar funciones <code>static</code> que no dependen del nodo; se llaman <code>MiClase.mi_funcion()</code>.',
    'Los <b>lambdas</b> son funciones sin nombre: <code>var f := func(x): return x * 2</code>. Se usan para callbacks cortos.'
  ],
  notes: [
    ['err', 'Llamar a una función antes de que exista el nodo: si está en otro script, primero necesitas la referencia.'],
    ['warn', 'No confundas definir con llamar: <code>saludar</code> es la función; <code>saludar("Ana")</code> la ejecuta.'],
    ['tip', 'Una función debería hacer una sola cosa. Si tiene 60 líneas y un nombre con "y", pártela en dos.'],
    ['note', 'Convención: funciones y variables en snake_case, y las "privadas" con guion bajo delante: <code>_calcular()</code>.']
  ],
  extra: [
    'Una función sin return devuelve null (si el tipo es Variant) o el valor por defecto del tipo.',
    'Puedes devolver varios valores empaquetados en un Array o Dictionary.',
    'El parámetro <code>delta</code> de _process es un float con el tiempo del frame.'
  ],
  q: [
    ['¿Qué palabra devuelve un resultado de la función?', ['print', 'return', 'func', 'emit'], 1, 'return entrega el valor y termina la función.'],
    ['sumar(2, 3) con func sumar(a, b): return a + b devuelve:', ['23', '5', '6', 'null'], 1, 'Suma numérica: 5.'],
    ['¿Qué significa -> void?', ['Devuelve texto', 'No devuelve nada', 'Es privada', 'Es estática'], 1, 'void = sin valor de retorno.'],
    ['Una variable declarada dentro de una función...', ['la ven todas', 'solo existe en esa función', 'es global', 'no se puede usar'], 1, 'Es local: su alcance es la función.'],
    ['¿Cuál es un parámetro con valor por defecto?', ['a: int', 'b: int = 0', '-> int', 'func f()'], 1, 'b vale 0 si no se pasa.'],
    ['Escribe una función que reciba la vida y el daño y devuelva la vida resultante, sin bajar nunca de 0.',
     'func aplicar_dano(vida: int, dano: int) -> int: return max(0, vida - dano)',
     'func aplicar_dano(vida: int, dano: int) -> int:\n    return max(0, vida - dano)\n\nfunc _ready() -> void:\n    print(aplicar_dano(100, 30))   # 70\n    print(aplicar_dano(10, 50))    # 0',
     'max(0, ...) se queda con el mayor de los dos: si el resultado sería negativo, devuelve 0.']
  ]
},

/* ================================================================== 7 */
{
  id: 7, part: 'p2',
  t: 'Arrays: listas de datos',
  sum: 'Guardar muchos valores, recorrerlos y no salirse del índice',
  kw: 'array lista indice append erase sort size push_back inventario',
  lines: [
    ['var inventario = ["espada", "poción"]',
     'Un <b>Array</b> es una lista ordenada. Los corchetes encierran los elementos separados por comas. Puede mezclar tipos, aunque lo normal es que sean del mismo.',
     'Aquí hay 2 elementos; las posiciones (índices) son 0 y 1.'],
    ['print(inventario[0])',
     'Se accede por índice entre corchetes. El primero es <b>0</b>, no 1: imprime "espada".',
     'Pedir un índice que no existe da error en tiempo de ejecución: comprueba <code>size()</code>.'],
    ['inventario.append("escudo")',
     '<code>append()</code> añade al final. Ahora hay 3 elementos y el índice 2 es "escudo".',
     'También existe <code>push_back()</code>; append es el nombre más moderno.'],
    ['inventario.erase("poción")',
     'Borra <b>por valor</b>: busca la primera "poción" y la quita. En Godot 3 esto era <code>remove()</code>.',
     'Para borrar por posición se usa <code>remove_at(1)</code>.'],
    ['print(inventario.size())',
     '<code>size()</code> devuelve la cantidad de elementos. Un array vacío tiene size 0 y su último índice es size - 1.',
     'No es una propiedad, es una función: lleva paréntesis.'],
    ['for objeto in inventario:',
     'Recorrer el array con for te da cada elemento, sin preocuparte por índices.',
     'Si necesitas el índice (para modificar), usa <code>for i in inventario.size():</code>.'],
    ['inventario.sort()',
     'Ordena alfabéticamente (o numéricamente) en el mismo array. <code>reverse()</code> invierte el orden.',
     'Para ordenar con criterio propio existe <code>sort_custom()</code>.'],
    ['var lista: Array[String] = []',
     'Un array <b>tipado</b>: solo aceptará Strings. Godot avisa si metes otra cosa.',
     'Se escribe igual con <code>var nums: Array[int] = [1, 2]</code>.']
  ],
  full:
`extends Node2D

var inventario: Array[String] = ["espada", "poción"]

func _ready() -> void:
    print("Primero: ", inventario[0])
    print("Cantidad: ", inventario.size())

    inventario.append("escudo")
    inventario.insert(0, "mapa")
    print(inventario)                 # [mapa, espada, poción, escudo]

    inventario.erase("poción")
    print(inventario)                 # [mapa, espada, escudo]

    for objeto in inventario:
        print("Llevas: ", objeto)

    print("¿Tienes espada? ", inventario.has("espada"))

    inventario.sort()
    print("Ordenado: ", inventario)`,
  compare: [
    {
      t: 'Array vs lista de nodos',
      items: [
        { h: 'Array de datos simples', p: 'Para nombres, números, configuraciones. No son nodos.', code: 'var nombres := ["Ana", "Luis"]', color: '#4da3ff' },
        { h: 'Grupo de nodos reales', p: 'Cuando son nodos de la escena, mejor grupos o get_children().', code: 'for enemigo in get_tree().get_nodes_in_group("enemigos"):\n    enemigo.queue_free()', good: 'Se mantienen solos al crear/borrar nodos.', color: '#3ddc84' }
      ]
    },
    {
      t: 'Borrar: por valor o por índice',
      items: [
        { h: 'erase(valor)', p: 'Busca y elimina ese valor. Falla en silencio si no está.', code: 'lista.erase("poción")', color: '#ffc857' },
        { h: 'remove_at(índice)', p: 'Elimina la posición exacta. Úsalo cuando recorres con índice.', code: 'lista.remove_at(1)', good: 'Más predecible si conoces la posición.', color: '#3ddc84' }
      ]
    }
  ],
  uso: [
    'Inventarios, listas de niveles, nombres de jugadores, historial de mensajes.',
    'Guardar varios enemigos o puntos de aparición para elegir uno al azar.',
    'Recoger datos y procesarlos después (puntuaciones, objetos recogidos).'
  ],
  como: [
    'El array mantiene el orden de inserción y crece automáticamente al añadir.',
    'Los índices van de 0 a size()-1; fuera de ese rango es error.',
    'Al pasarlo a una función, se pasa la referencia: los cambios dentro afectan al mismo array.'
  ],
  otras: [
    'Para listas que crecen y decrecen mucho por los extremos: <code>pop_back()</code>, <code>pop_front()</code>.',
    'Para datos de tamaño fijo y muy eficientes: <code>PackedInt32Array</code>, <code>PackedVector2Array</code>...',
    'Para pares clave-valor, un Dictionary (lección 8) es mejor que dos arrays paralelos.'
  ],
  notes: [
    ['err', 'Error clásico: <code>lista[lista.size()]</code>. El último índice válido es <code>size() - 1</code>.'],
    ['warn', 'Recorrer con for y borrar elementos dentro del bucle puede saltarse elementos. Recorre al revés o recoge y borra después.'],
    ['tip', '<code>inventario.pick_random()</code> devuelve un elemento al azar. <code>inventario.shuffle()</code> mezcla el array.'],
    ['note', 'Si el array está dentro de una constante con <code>const</code>, el contenido sí se puede modificar: const solo impide reasignar el array completo.']
  ],
  extra: [
    'Los arrays se imprimen enteros con print y son fáciles de inspeccionar.',
    '<code>duplicate()</code> crea una copia; si no, dos variables apuntan al mismo array.',
    'Métodos útiles: has, find, count, filter, map, reduce, slice.'
  ],
  q: [
    ['¿Cuál es el índice del primer elemento?', ['1', '0', 'size()', '-1'], 1, 'Los índices empiezan en 0.'],
    ['var a := [10, 20, 30]\n¿Qué es a[2]?', ['10', '20', '30', 'Error'], 2, 'Índices 0, 1 y 2: el tercero es 30.'],
    ['¿Qué método añade al final?', ['add()', 'append()', 'push()', 'insert()'], 1, 'append() añade al final.'],
    ['¿Qué devuelve ["a","b"].size()?', ['1', '2', '3', '0'], 1, 'Dos elementos.'],
    ['¿Cómo se borra la posición 1?', ['erase(1)', 'remove_at(1)', 'delete(1)', 'pop(1)'], 1, 'remove_at borra por índice; erase borra por valor.']
  ]
},

/* ================================================================== 8 */
{
  id: 8, part: 'p2',
  t: 'Dictionaries: datos con nombre',
  sum: 'Pares clave-valor, la estructura más útil para datos de juego',
  kw: 'dictionary diccionario clave valor hash guardar datos stats config',
  lines: [
    ['var stats = {"vida": 100, "ataque": 15}',
     'Un <b>Dictionary</b> guarda pares <b>clave: valor</b> entre llaves. La clave puede ser texto, número o casi cualquier cosa, y cada clave es única.',
     'Se usa como una ficha: en vez de recordar "el índice 0 es la vida", escribes stats["vida"].'],
    ['print(stats["vida"])',
     'Accedes por clave entre corchetes. Devuelve 100.',
     'Si la clave no existe, da error en tiempo de ejecución (por eso existe get, abajo).'],
    ['stats["vida"] = 80',
     'Si la clave existe, la modifica. Si no existe, la <b>crea</b>. Así se añaden datos.',
     'No hay append: asignar ya añade.'],
    ['stats["mana"] = 50',
     'Añade la clave "mana" con valor 50 sin tocar las demás.',
     'El orden de inserción se conserva al recorrerlo.'],
    ['print(stats.get("defensa", 0))',
     '<code>get(clave, por_defecto)</code> devuelve el valor o, si no existe, el valor por defecto que le pases (aquí 0). Es la forma segura de leer.',
     'Con <code>stats.get("defensa")</code> sin segundo parámetro devuelve null.'],
    ['print(stats.has("vida"))',
     '<code>has()</code> comprueba si la clave existe: true o false. Úsalo antes de acceder o usa get().',
     'También sirve el operador <code>in</code>: <code>if "vida" in stats:</code>.'],
    ['for clave in stats:',
     'Al recorrer un Dictionary con for recibes las <b>claves</b>, no los valores.',
     'Dentro: <code>print(clave, " = ", stats[clave])</code> para ver ambos.'],
    ['var d: Dictionary[String, int] = {}',
     'Desde Godot 4.4 hay diccionarios tipados: la clave es String y el valor int. Mejor autocompletado y menos errores.',
     'Un diccionario vacío se crea con <code>{}</code>.']
  ],
  full:
`extends Node2D

var heroe := {
    "nombre": "Ana",
    "vida": 100,
    "ataque": 15,
}

func _ready() -> void:
    print(heroe["nombre"])          # Ana
    print(heroe.get("mana", 0))     # 0 (no existe)

    heroe["vida"] = 80
    heroe["mana"] = 50

    if heroe.has("mana"):
        print("mana: ", heroe["mana"])

    for clave in heroe:
        print(clave, " = ", heroe[clave])

    print("Claves: ", heroe.keys())
    print("Valores: ", heroe.values())`,
  compare: [
    {
      t: 'Array vs Dictionary',
      items: [
        { h: 'Array (lista ordenada)', p: 'Acceso por posición numérica.', code: 'var datos := ["Ana", 100, 15]\nvar nombre := datos[0]   # ¿qué era el 0?', bad: 'Hay que recordar qué índice es cada cosa.', color: '#ffc857' },
        { h: 'Dictionary (ficha con nombres)', p: 'Acceso por nombre, legible y autoexplicativo.', code: 'var datos := {"nombre": "Ana", "vida": 100}\nvar nombre := datos["nombre"]', good: 'Se entiende al leerlo y es fácil de ampliar.', color: '#3ddc84' }
      ]
    },
    {
      t: 'Leer de forma segura',
      items: [
        { h: 'Acceso directo', p: 'Rápido, pero revienta si la clave no está.', code: 'var oro := inventario["oro"]', bad: 'Invalid access to key "oro" si falta.', color: '#ff6b6b' },
        { h: 'get con valor por defecto', p: 'Siempre devuelve algo utilizable.', code: 'var oro := inventario.get("oro", 0)', good: 'Sin errores, ideal al cargar partidas antiguas.', color: '#3ddc84' }
      ]
    }
  ],
  uso: [
    'Fichas de personaje: vida, ataque, nombre, nivel.',
    'Configuraciones: dificultad, colores, rutas de escenas.',
    'Inventario por cantidades: {"poción": 3, "llave": 1}.',
    'Guardar datos de partida y respuestas de una API/JSON.'
  ],
  como: [
    'Internamente es una tabla hash: buscar por clave es rápido aunque haya miles.',
    'Las claves son únicas: asignar dos veces la misma clave actualiza, no duplica.',
    'Se pueden anidar: un valor puede ser otro Dictionary o un Array.'
  ],
  otras: [
    'Para datos que no cambian, declara el diccionario como <code>const</code>.',
    'JSON se convierte a Dictionary al cargar: <code>JSON.parse_string(texto)</code>.',
    'Si necesitas ordenar por clave: <code>claves.sort()</code> y luego recorres las claves ordenadas.'
  ],
  notes: [
    ['err', 'No uses <code>stats["no_existe"]</code> sin comprobar: da error. Usa <code>get()</code> o <code>has()</code>.'],
    ['warn', 'Las claves distinguen mayúsculas: "Vida" y "vida" son claves distintas. Mantén una convención.'],
    ['tip', 'Para mostrar un diccionario bonito en consola: <code>print(JSON.stringify(dict, "  "))</code>.'],
    ['note', 'En el Inspector puedes exportar un Dictionary con <code>@export var config: Dictionary</code>.']
  ],
  extra: [
    'Métodos útiles: keys(), values(), erase(clave), merge(otro), duplicate().',
    'Un Dictionary vacío en un if cuenta como false en algunos contextos: usa <code>is_empty()</code> para no depender de eso.',
    'Los diccionarios se pasan por referencia: si lo modificas dentro de una función, cambia fuera.'
  ],
  q: [
    ['var d := {"vida": 100}\n¿Cómo se lee la vida?', ['d.vida()', 'd["vida"]', 'd.vida', 'd[0]'], 1, 'Se accede por la clave entre corchetes (también d.vida funciona en Godot 4, pero lo estándar es []).'],
    ['¿Qué devuelve d.get("mana", 0) si no existe?', ['null', '0', 'Error', 'false'], 1, 'Devuelve el valor por defecto indicado: 0.'],
    ['Al recorrer un Dictionary con for recibes:', ['los valores', 'las claves', 'los índices', 'nada'], 1, 'for clave in dict recorre las claves.'],
    ['¿Cómo se añade una clave nueva?', ['append()', 'insert()', 'asignando d["nueva"] = 1', 'add_key()'], 2, 'Asignar una clave inexistente la crea.']
  ]
},

/* ================================================================== 9 */
{
  id: 9, part: 'p2',
  t: 'Strings y formato de texto',
  sum: 'Unir textos, meter números en frases y formatear como un profesional',
  kw: 'string texto formato format concatenar split join to_upper str numero',
  lines: [
    ['var nombre = "Ana"',
     'Un <b>String</b> es texto entre comillas. Con comillas simples o dobles: <code>"hola"</code> y <code>\'hola\'</code> son iguales.',
     'Si el texto lleva comillas dentro, escápalas: <code>"Ella dijo \\"hola\\""</code>.'],
    ['var saludo = "Hola " + nombre',
     'El <code>+</code> une (concatena) textos. Solo funciona con strings: <code>"vida: " + 100</code> da error.',
     'Por eso hay que convertir números con <code>str()</code> o usar formato.'],
    ['print("Vida: " + str(100))',
     '<code>str()</code> convierte cualquier valor a texto. Es la forma explícita y clara.',
     'Al revés: <code>"42".to_int()</code> convierte texto a número.'],
    ['print("Vida: %d" % 100)',
     'El operador <code>%</code> rellena plantillas: <code>%d</code> entero, <code>%s</code> texto, <code>%f</code> decimal. Es la forma más cómoda.',
     'Con varios valores se pasan en un array: <code>"%s tiene %d" % [nombre, 100]</code>.'],
    ['print("%.2f" % 3.14159)',
     'El <code>.2f</code> muestra 2 decimales: 3.14. Muy útil para barras de vida y puntuaciones.',
     'Otros: <code>%03d</code> rellena con ceros (007), <code>%-10s</code> alinea a la izquierda.'],
    ['var partes = "a,b,c".split(",")',
     '<code>split()</code> parte un texto por un separador y devuelve un array: ["a","b","c"].',
     'Al revés, <code>",".join(partes)</code> une un array en un texto.'],
    ['print(nombre.to_upper())',
     'Los strings tienen métodos: to_upper, to_lower, strip_edges (quita espacios de los extremos), contains, replace...',
     'El método va después del punto y con paréntesis.'],
    ['if nombre.begins_with("A"):',
     'Comprobar prefijos con <code>begins_with()</code>, sufijos con <code>ends_with()</code> y contenido con <code>contains()</code>.',
     'Son más legibles que buscar posiciones a mano.']
  ],
  full:
`extends Node2D

func _ready() -> void:
    var nombre := "Ana"
    var puntos := 1250
    var vida := 78.456

    print("Hola " + nombre)                     # concatenación
    print("Puntos: " + str(puntos))
    print("Puntos: %d" % puntos)                # 1250
    print("%s tiene %d puntos" % [nombre, puntos])
    print("Vida: %.1f%%" % vida)                # 78.5%

    var etiqueta := "Nivel %02d" % 3
    print(etiqueta)                              # Nivel 03

    var csv := "espada,escudo,poción"
    var objetos := csv.split(",")
    for o in objetos:
        print(o.to_upper())

    print(objetos.size())                        # 3
    print(", ".join(objetos))                    # espada, escudo, poción`,
  compare: [
    {
      t: 'Tres formas de meter un número en un texto',
      items: [
        { h: 'Concatenar con str()', p: 'Explícito, sencillo para una sola variable.', code: 'var s := "Vida: " + str(80)', good: 'Fácil de leer.', color: '#4da3ff' },
        { h: 'Formato con %', p: 'Lo más compacto y permite decimales y relleno.', code: 'var s := "Vida: %d" % 80\nvar d := "%.2f" % 3.14159', good: 'Recomendado para mensajes y puntuaciones.', color: '#3ddc84' },
        { h: 'String.format()', p: 'Plantillas con nombres, útil para textos largos traducidos.', code: 'var s := "Vida: {0}".format([80])\nvar t := "{n} puntos".format({"n": 80})', color: '#b48cff' }
      ]
    }
  ],
  uso: [
    'Mostrar puntuación, vida, tiempo y mensajes en la interfaz.',
    'Construir rutas de archivo: "res://niveles/nivel_%d.tscn" % n.',
    'Leer datos de texto (CSV, configuración) y mostrarlos.',
    'Validar entradas: comprobar si un texto está vacío, si empieza por algo...'
  ],
  como: [
    'Los strings son inmutables: los métodos devuelven uno nuevo, no modifican el original.',
    'Cada carácter ocupa una posición: "hola"[0] es "h".',
    'El formato con % es muy rápido y no necesita conversiones previas.'
  ],
  otras: [
    'Para textos de varios renglones: <code>"""línea 1\nlínea 2"""</code>.',
    'Para comparar sin distinguir mayúsculas: <code>a.to_lower() == b.to_lower()</code>.',
    'Para traducir la UI: <code>tr("HOLA")</code> con los archivos de traducción del proyecto.'
  ],
  notes: [
    ['err', '"texto" + 5 da error. Convierte primero: <code>"texto" + str(5)</code>.'],
    ['warn', 'Ojo con %: <code>%d</code> espera un entero. Si le pasas un float, lo trunca. Usa <code>%f</code> o <code>%.2f</code>.'],
    ['tip', 'Los nombres de nodos y archivos no deberían llevar tildes ni espacios; los textos que ve el jugador sí, por supuesto.'],
    ['note', 'La guía oficial prefiere comillas dobles salvo que las simples ahorren escapes.']
  ],
  extra: [
    'Métodos muy usados: length, substr, find, replace, strip_edges, is_empty, to_int, to_float.',
    'Un string vacío "" es false en una condición: <code>if not texto:</code>.',
    'Para depurar objetos complejos: <code>print(var_to_str(objeto))</code> o simplemente print(objeto).'
  ],
  q: [
    ['¿Cuál es correcto para "Vida: " + 100?', ['"Vida: " + 100', '"Vida: " + str(100)', '"Vida: " % 100', 'str("Vida: ") + 100'], 1, 'Hay que convertir el número a texto con str().'],
    ['"%.1f" % 3.14159 muestra:', ['3', '3.1', '3.14', '314'], 1, 'Un decimal: 3.1.'],
    ['¿Qué devuelve "a,b,c".split(",")?', ['"a b c"', '["a","b","c"]', '3', '["abc"]'], 1, 'Devuelve un array con las partes.'],
    ['¿Cuál convierte texto "42" a número?', ['int("42")', '"42".to_int()', 'Ambas', 'Ninguna'], 2, 'int("42") y "42".to_int() funcionan.']
  ]
},

/* ================================================================== 10 */
{
  id: 10, part: 'p2',
  t: 'Enums y match: decisiones ordenadas',
  sum: 'Estados con nombre y un "switch" más potente que el de otros lenguajes',
  kw: 'enum match switch estado case patron coincidir rango guard',
  lines: [
    ['enum Estado { IDLE, CORRER, SALTAR }',
     '<code>enum</code> crea un conjunto de nombres con valores enteros (IDLE=0, CORRER=1, SALTAR=2). Se usa para estados y opciones fijas.',
     'El nombre del enum va en PascalCase y sus miembros en MAYÚSCULAS, según la guía oficial.'],
    ['var estado: Estado = Estado.IDLE',
     'Declaras una variable de ese tipo y le asignas un valor con nombre. Mucho más claro que guardar 0, 1 o 2.',
     'El editor te autocompleta los valores posibles.'],
    ['match estado:',
     '<code>match</code> es como un switch, pero sin <code>case</code>, sin <code>break</code> y sin caídas accidentales al siguiente caso.',
     'Solo entra en el primer patrón que encaje; los demás se ignoran.'],
    ['    Estado.IDLE:',
     'Cada línea con el patrón y dos puntos. El bloque de dentro lleva sangría.',
     'Puedes comparar contra varios patrones separados por comas: <code>Estado.CORRER, Estado.SALTAR:</code>.'],
    ['        print("quieto")',
     'Se ejecuta solo si estado == Estado.IDLE.',
     'A diferencia de otros lenguajes, no hace falta break.'],
    ['    _:',
     'El guion bajo es el "cualquier otro caso": el <code>default</code> de otros lenguajes.',
     'Suele ir al final y conviene ponerlo siempre para no dejar casos sin cubrir.'],
    ['        print("otro estado")',
     'Cubre lo no contemplado. Si mañana añades un estado nuevo, no se quedará sin hacer nada.',
     'Aquí podrías imprimir un aviso para detectar estados olvidados.'],
    ['match rango:\n    0, 1, 2:\n        print("bajo")',
     '<code>match</code> también compara contra listas de valores, rangos con <code>..</code>, arrays y diccionarios con patrones.',
     'Ejemplo de rango: <code>0..10: print("entre 0 y 10")</code>.']
  ],
  full:
`extends Node2D

enum Estado { IDLE, CORRER, SALTAR, CAER }

var estado: Estado = Estado.IDLE

func _ready() -> void:
    cambiar_estado(Estado.SALTAR)
    cambiar_estado(Estado.CORRER)
    cambiar_estado(Estado.CAER)
    decidir_dificultad(35)

func cambiar_estado(nuevo: Estado) -> void:
    estado = nuevo
    match estado:
        Estado.IDLE:
            print("Estoy quieto")
        Estado.CORRER, Estado.SALTAR:
            print("En movimiento")
        Estado.CAER:
            print("Cayendo")
        _:
            print("Estado desconocido")

func decidir_dificultad(porcentaje: int) -> void:
    match porcentaje:
        0..30:
            print("Fácil")
        31..70:
            print("Normal")
        71..100:
            print("Difícil")
        _:
            print("Valor fuera de rango")`,
  compare: [
    {
      t: 'if en cadena vs match',
      items: [
        { h: 'Con if/elif', p: 'Funciona, pero repite la variable y es más largo.', code: 'if estado == Estado.IDLE:\n    print("quieto")\nelif estado == Estado.CORRER:\n    print("corro")\nelif estado == Estado.SALTAR:\n    print("salto")', color: '#ffc857' },
        { h: 'Con match', p: 'Más corto, sin repetir y sin break.', code: 'match estado:\n    Estado.IDLE:\n        print("quieto")\n    Estado.CORRER:\n        print("corro")\n    Estado.SALTAR:\n        print("salto")', good: 'Mejor cuando comparas un mismo valor contra varios.', color: '#3ddc84' }
      ]
    },
    {
      t: 'Los números con nombre',
      items: [
        { h: 'Números sueltos', p: 'Difícil de leer y de recordar. Un 1 despistado rompe todo.', code: 'var estado := 1\nif estado == 2:\n    print("saltando")', bad: '¿Qué es 2? Hay que ir a otro sitio a averiguarlo.', color: '#ff6b6b' },
        { h: 'Enum', p: 'El nombre dice el significado y el editor autocompleta.', code: 'enum Estado { IDLE, CORRER, SALTAR }\nvar estado := Estado.SALTAR\nif estado == Estado.SALTAR:\n    print("saltando")', good: 'Se lee solo y no hay números mágicos.', color: '#3ddc84' }
      ]
    }
  ],
  uso: [
    'Máquina de estados de un personaje: idle, correr, saltar, atacar, herido.',
    'Estados del juego: menú, jugando, pausa, game over.',
    'Tipo de arma, dificultad, dirección de mirada.',
    'Reaccionar a teclas o acciones con match.'
  ],
  como: [
    'Los enums son enteros por debajo: puedes compararlos, guardarlos y usarlos como índice.',
    'match es más estricto que ==: <code>1</code> no coincide con <code>1.0</code>.',
    'El primer patrón que coincide gana; no hay "fallthrough" como en C.'
  ],
  otras: [
    '@export var estado: Estado en el Inspector aparece como lista desplegable de opciones.',
    'Puedes asignar valores propios: <code>enum Estado { IDLE = 10, CORRER = 20 }</code>.',
    'match admite guardas: <code>var x when x &gt; 0:</code> para condiciones extra.'
  ],
  notes: [
    ['warn', 'Olvidar el <code>_</code> deja casos sin manejar en silencio. Añádelo al final (aunque sea con un print de aviso).'],
    ['err', 'No confundas el nombre del enum con sus valores: se usa <code>Estado.IDLE</code>, no <code>Estado.IDLE()</code>.'],
    ['tip', 'Usa enums en lugar de strings para estados: un typo en "correrr" no lo detecta el editor; un enum sí.'],
    ['note', 'En Godot los enums con nombre son diccionarios: puedes hacer <code>Estado.keys()</code> para listar opciones.']
  ],
  extra: [
    'Los valores empiezan en 0 y suman 1 si no los defines.',
    'Para usar un enum en otro script, decláralo con un <code>class_name</code> en un archivo separado o accede como <code>MiScript.Estado.IDLE</code>.',
    'match también funciona con strings, arrays y diccionarios.'
  ],
  q: [
    ['¿Qué valores tienen enum Estado { IDLE, CORRER, SALTAR }?', ['1,2,3', '0,1,2', 'IDLE,CORRER,SALTAR como texto', 'Aleatorios'], 1, 'Sin valores propios empiezan en 0.'],
    ['En match, el caso por defecto es:', ['default:', 'else:', '_:', 'any:'], 2, 'El guion bajo coincide con todo.'],
    ['¿Necesitas break dentro de match?', ['Sí, en cada caso', 'No', 'Solo al final', 'Depende del tipo'], 1, 'match no cae al siguiente caso: no necesita break.'],
    ['¿Cuál es más seguro para estados?', ['Strings', 'Números', 'Enum', 'Booleans'], 2, 'El enum evita erratas y da autocompletado.']
  ]
}

];

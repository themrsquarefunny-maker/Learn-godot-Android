/* Laboratorio: proyecto guiado en 6 fases.
   Se inyecta como HTML y el motor resalta los <pre>. */
window.LAB_HTML = `
<p>Un proyecto pequeño completo, dividido en fases. Hazlo en orden: cada fase añade una idea nueva y la anterior sigue funcionando. Al terminar tendrás un mini-juego con menú, jugador, enemigos, puntuación y récord guardado.</p>

<div class="note"><b>Cómo usar el laboratorio</b>Abre Godot, crea un proyecto vacío y ve haciendo cada fase. No copies sin leer: la explicación de cada bloque es la lección. Si algo falla, revisa la guía "Errores típicos".</div>

<h2>Fase 1 · Tu primer script y las variables</h2>
<p><b>Objetivo:</b> entender dónde vive el código y ver la diferencia entre <code>var</code>, <code>:=</code> y <code>const</code>.</p>
<ol class="steps">
<li>Crea una escena nueva con nodo raíz <code>Node2D</code> y llámala <code>Main</code>.</li>
<li>Selecciona el nodo Main y pulsa <b>Attach Script</b>. Nombre: <code>main.gd</code>.</li>
<li>Escribe esto y ejecuta con F5.</li>
</ol>
<pre>extends Node2D
## Script del nodo Main: solo coordina.

const MAX_VIDA := 100

var vida := MAX_VIDA
var nombre := "Jugador"

func _ready() -> void:
    print("Hola, ", nombre)
    vida -= 30
    print("Vida: ", vida)          # 70
    print("Vida máxima: ", MAX_VIDA)</pre>
<p><b>Qué observar:</b> <code>MAX_VIDA</code> no cambia nunca; <code>vida</code> sí. El <code>print</code> con comas separa los valores. <code>_ready</code> se ejecuta una vez, al entrar en la escena.</p>

<h2>Fase 2 · Funciones que devuelven valores</h2>
<p><b>Objetivo:</b> dejar de repetir código y devolver resultados con <code>return</code>.</p>
<pre>extends Node2D

func calcular_dano(ataque: int, defensa: int) -> int:
    # al menos 1 de daño, aunque la defensa sea enorme
    return max(1, ataque - defensa)

func _ready() -> void:
    print(calcular_dano(10, 3))   # 7
    print(calcular_dano(2, 5))    # 1</pre>
<p><b>Qué observar:</b> <code>-&gt; int</code> promete que devuelve un entero, y <code>return</code> lo entrega. <code>max()</code> evita daño 0 o negativo.</p>
<div class="warn"><b>Error típico</b>Si declaras <code>-&gt; int</code> y hay un camino sin <code>return</code>, Godot te marca error en el editor. Toda rama debe devolver algo.</div>

<h2>Fase 3 · Menú con botones y señales</h2>
<p><b>Objetivo:</b> practicar <code>@onready</code>, <code>pressed</code> y señales propias. <b>Nada de esto va en Main</b>: va en el script del menú.</p>
<ol class="steps">
<li>Crea una escena <code>Menu</code> con raíz <code>Control</code>.</li>
<li>Dentro: un <code>VBoxContainer</code> con dos <code>Button</code>: <code>Jugar</code> y <code>Salir</code>.</li>
<li>Pega el script al <b>nodo raíz Menu</b> (el Control), no a los botones.</li>
</ol>
<pre>extends Control
## Este script es la mente del menú, no de los botones.

signal jugar_pedido   # aviso hacia arriba: "quiero jugar"

func _ready() -> void:
    $VBox/Jugar.pressed.connect(_on_jugar)
    $VBox/Salir.pressed.connect(_on_salir)

func _on_jugar() -> void:
    jugar_pedido.emit()

func _on_salir() -> void:
    get_tree().quit()</pre>
<p><b>Qué observar:</b> el menú no sabe qué pasa al jugar; solo avisa con una señal. Quien lo use decide. Eso es acoplamiento bajo.</p>

<h2>Fase 4 · Jugador con física y botones táctiles</h2>
<p><b>Objetivo:</b> mover un <code>CharacterBody2D</code> en <code>_physics_process</code> y controlarlo con botones que se pueden mantener presionados.</p>
<ol class="steps">
<li>Crea <code>Jugador.tscn</code>: raíz <code>CharacterBody2D</code>.</li>
<li>Hijos: <code>Sprite2D</code> (o ColorRect), <code>CollisionShape2D</code> (RectangleShape2D) y un <code>Camera2D</code> opcional.</li>
<li>Añade un <code>Node2D</code> con dos <code>TouchScreenButton</code> para izquierda/derecha (o usa <code>Button</code> dentro de un CanvasLayer y la variante comentada).</li>
<li>Pega el script a la <b>raíz Jugador</b>.</li>
</ol>
<p>Primero crea tres acciones en <b>Ajustes del proyecto → Input Map</b>: <code>izquierda</code>, <code>derecha</code> y <code>saltar</code> (asigna teclas para poder probar en PC). Después, en cada <code>TouchScreenButton</code>, pon en el Inspector su propiedad <code>action</code> con el nombre de la acción.</p>
<pre>extends CharacterBody2D
## El jugador solo lee acciones: da igual teclado, mando o táctil.

@export var velocidad := 220.0
@export var fuerza_salto := -420.0
@export var gravedad := 980.0

func _physics_process(delta: float) -> void:
    if not is_on_floor():
        velocity.y += gravedad * delta

    # -1, 0 o 1 según izquierda/derecha
    velocity.x = Input.get_axis("izquierda", "derecha") * velocidad

    if Input.is_action_just_pressed("saltar") and is_on_floor():
        velocity.y = fuerza_salto

    move_and_slide()</pre>
<p><b>Qué observar:</b> el jugador no sabe si el salto viene de una tecla, un mando o un botón táctil: solo lee la acción. <code>velocity</code> no se multiplica por <code>delta</code>: <code>move_and_slide()</code> ya lo aplica. La gravedad sí lleva <code>delta</code>.</p>
<div class="warn"><b>Cuidado</b>Los <code>TouchScreenButton</code> emiten <code>pressed</code> y <code>released</code> (no <code>button_down</code>/<code>button_up</code>, que son de <code>Button</code>). Asignándoles una <code>action</code> ni siquiera hay que conectar señales.</div>
<div class="warn"><b>Cuidado</b>No muevas el cuerpo en <code>_process</code> ni con <code>position += ...</code>: atravesará paredes. Física en <code>_physics_process</code>.</div>

<h2>Fase 5 · Enemigos, balas y colisiones</h2>
<p><b>Objetivo:</b> instanciar escenas en tiempo de ejecución y reaccionar a colisiones con señales.</p>
<ol class="steps">
<li>Crea <code>Bala.tscn</code>: raíz <code>Area2D</code> con <code>CollisionShape2D</code> y un <code>Sprite2D</code>.</li>
<li>Script en la raíz Bala (no en el sprite):</li>
</ol>
<pre>extends Area2D

@export var velocidad := 600.0

func _ready() -> void:
    # body_entered recibe los cuerpos físicos que toquen el área
    body_entered.connect(_al_tocar)
    # se autodestruye a los 2 s para no acumular basura
    await get_tree().create_timer(2.0).timeout
    queue_free()

func _physics_process(delta: float) -> void:
    global_position.x += velocidad * delta

func _al_tocar(cuerpo: Node2D) -> void:
    if cuerpo.is_in_group("enemigos"):
        cuerpo.queue_free()
        queue_free()</pre>
<p><b>Recuerda:</b> marca <code>add_to_group("enemigos")</code> en el script del enemigo (o desde la pestaña Nodo → Grupos) para que la comprobación funcione.</p>
<p>Y quien dispara es el jugador, que es el dueño del arma:</p>
<pre>@export var escena_bala: PackedScene

func _disparar() -> void:
    var bala := escena_bala.instantiate()
    add_child(bala)                          # primero entra al árbol
    bala.global_position = global_position   # luego se coloca en el mundo</pre>
<p><b>Qué observar:</b> <code>instantiate()</code> crea; <code>add_child()</code> lo mete en el juego. El área detecta al enemigo con <code>body_entered</code>. La bala se borra sola con <code>await</code> + <code>queue_free()</code>.</p>
<div class="warn"><b>Cuidado</b>Si la bala es <code>Area2D</code> y el enemigo es <code>CharacterBody2D</code> (que es un cuerpo), usa <code>body_entered</code>. Si el enemigo es otra <code>Area2D</code>, usa <code>area_entered</code>.</div>

<h2>Fase 6 · Puntuación, pausa y récord guardado</h2>
<p><b>Objetivo:</b> estado global de partida, pausa y guardar datos en el móvil.</p>
<p><b>Puntuación en Main (aquí sí es su sitio):</b></p>
<pre>extends Node2D

var puntos := 0

@onready var label: Label = $UI/Puntos

func sumar_punto() -> void:
    puntos += 1
    label.text = "Puntos: %d" % puntos</pre>
<p><b>Pausa (en un CanvasLayer de UI):</b> pega este script al nodo <code>CanvasLayer</code> de la interfaz y pon su <code>process_mode</code> en <b>Always</b> en el Inspector. Hasta ahí llegan los nodos de UI sin congelarse.</p>
<pre>extends CanvasLayer

func _unhandled_input(event: InputEvent) -> void:
    if event.is_action_pressed("ui_cancel"):
        get_tree().paused = not get_tree().paused
        $MenuPausa.visible = get_tree().paused</pre>
<p>El nodo que gestiona la pausa debe poder recibir input con el árbol pausado: por eso ese CanvasLayer va en <b>Always</b>. El menú de pausa, dentro, puede ir en <b>When Paused</b>.</p>
<p><b>Récord guardado (funciona en Android):</b></p>
<pre>const RUTA := "user://record.cfg"

func guardar_record(nuevo: int) -> void:
    var cfg := ConfigFile.new()
    cfg.set_value("partida", "record", nuevo)
    cfg.save(RUTA)             # user:// es escribible en todas las plataformas

func leer_record() -> int:
    var cfg := ConfigFile.new()
    if cfg.load(RUTA) != OK:
        return 0
    return int(cfg.get_value("partida", "record", 0))</pre>
<div class="warn"><b>Cuidado</b>No guardes en <code>res://</code>: dentro del APK es de solo lectura. Usa <code>user://</code>, que en Android apunta al almacenamiento privado de la app.</div>

<h2>Reto final</h2>
<ul>
<li>Añade una pantalla de "Has perdido" con la puntuación y un botón de reintentar.</li>
<li>Haz que la dificultad suba con el tiempo (más velocidad, más enemigos).</li>
<li>Exporta el APK y pruébalo en tu móvil. Ajusta tamaño de botones y prueba con dos dedos a la vez.</li>
</ul>
<div class="tip"><b>Regla de oro</b>Un proyecto pequeño terminado enseña más que diez empezados. Termínalo, publícalo y luego mejora.</div>
`;

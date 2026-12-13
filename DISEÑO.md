# MATHERHAPERS — Documento de diseño (v0.1)

Juego de lucha 2D estilo arcade de los 90, protagonizado por nuestro grupo de amigos.

## 1. Idea de arranque (Fase 1)
- **1 jugador vs CPU**, combates 1 contra 1, al mejor de 3 rondas, 60 segundos por ronda.
- **Todos los personajes desbloqueados** desde el principio para poder probarlos todos.
- Eliges tu luchador y tu rival (o rival aleatorio) y la dificultad de la CPU (Fácil / Normal / Difícil).
- Al abrir el juego eliges **Jugar en MÓVIL** (botones en pantalla) o **Jugar en PC** (teclado o mando).
- Los personajes de esta fase son **de prueba** (dibujados por código). Más adelante se sustituyen por los avatares de los amigos.

## 2. Distribución: gratis, sin tiendas
| Opción | Coste | Veredicto |
|---|---|---|
| **Web-app instalable (PWA) en GitHub Pages** | **0 €** | ✅ Elegida |
| App Store de iPhone | 99 $/año + revisión de Apple | ❌ |
| Google Play | 25 $ pago único | ❌ (no hace falta) |
| APK de Android enviado a mano | 0 € | Opcional más adelante (solo Android) |

Cómo lo reciben los amigos: se les manda **un enlace** (por ejemplo `https://TU_USUARIO.github.io/matherhapers`).
- **iPhone:** abrir el enlace en Safari → Compartir → "Añadir a pantalla de inicio".
- **Android:** abrir en Chrome → "Instalar aplicación".
- **PC:** abrir en el navegador (también se puede instalar).

Una vez instalado tiene icono, se abre a pantalla completa y funciona **sin internet**. Cada vez que actualicemos el juego, a todos les llega solo.

## 3. Controles
| Acción | PC (teclado) | Móvil (pantalla) | Mando |
|---|---|---|---|
| Moverse | A / D o ← → | Cruceta izquierda | Stick / cruceta |
| Saltar | W, ↑ o Espacio | Cruceta arriba | Stick arriba |
| Agacharse | S o ↓ | Cruceta abajo | Stick abajo |
| Bloquear | Mantener hacia atrás (agachado bloquea golpes bajos) | Igual | Igual |
| Puñetazo | J o Z | Botón **P** | X / □ |
| Patada | K o X | Botón **K** | A / ✕ |
| Especial (proyectil) | L o C | Botón **★** | B / ○ |
| Pausa | Esc o P | Botón ❚❚ | Start |

## 4. Reglas de combate
- Golpes **altos** (en el aire): se bloquean de pie. Golpes **bajos** (agachado): se bloquean agachado. Golpes **medios**: de cualquier forma.
- El bloqueo quita un poco de vida ("chip").
- La patada baja tumba al rival.
- Un único proyectil a la vez por luchador. Dos proyectiles que chocan se anulan.
- Si se acaba el tiempo, gana quien tenga más vida.

## 5. Estadísticas de cada personaje
Cada luchador tiene: **velocidad, fuerza, salto, vida** y un **especial** con su color y velocidad. Están en `js/config.js`: añadir un amigo es copiar un bloque y cambiar los valores.

## 6. Hoja de ruta
1. **Fase 1 (esta):** núcleo jugable vs CPU, menús, móvil/PC e instalable.
2. **Fase 2:** avatares pixel art de cada amigo (a partir de sus fotos), nombres, colores y poderes propios.
3. **Fase 3:** escenarios, música y efectos de sonido propios, pantalla de victoria con frase de cada uno.
4. **Fase 4:** online 1vs1 con código de sala, cada uno desde su casa (gratis, WebRTC).
5. **Opcional:** APK de Android.

## 7. Estructura técnica
HTML5 + JavaScript puro, sin dependencias ni instalación. Se dibuja en un canvas de 480×270 escalado en pixel art.
```
index.html            pantallas y menús
css/style.css         estilos, controles táctiles
js/config.js          nombre del juego y personajes  ← aquí se editan los luchadores
js/input.js           teclado, táctil y mando
js/audio.js           sonidos sintetizados (sin archivos)
js/render.js          dibujo de luchadores, escenario y HUD
js/fighter.js         física, ataques, estados
js/ai.js              cerebro de la CPU
js/game.js            rondas, golpes, bucle del juego
js/ui.js              menús y navegación
manifest.webmanifest  + sw.js   → instalable y sin conexión
```
Para probar en el PC basta con abrir `index.html` con doble clic.

## 8. Fase 2 (v0.2) — los colegas
**Luchadores** (caras recortadas de `jugadores/` → `img/caras/`):

| Luchador | Alter ego | Ataque secreto |
|---|---|---|
| Nacho | — (súper saiyan) | ATAQUE PENE (censurado, 4 golpes) |
| Javi | EL MIRA (gafas negras) | ¿CONOCES A JAVITO? (te parte en dos) |
| Alex | GEMELOS MURGIA (sale Víctor) | MIRADA ACERO AZUL (láser doble) |
| Víctor | GEMELOS MURGIA (sale Alex) | MIRADA ACERO AZUL |
| Marc | CUÉLLAR | ATAQUE CASTOR (el castor te muerde) |
| Laio | — | METRALLETAS (se esquivan agachándose) |
| Óscar | XOSKI (cuernos) | MODO DIABLO (torbellino por la pista) |
| Elías | — | EL ÚLTIMO PITI (quita la mitad de la vida + humo) |
| David | — | COMBO DEL MALOTE *(provisional)* |
| Eduardo | — | LLUVIA DE BIRRAS *(provisional)* |

**Modo súper:** 4 golpes seguidos sin recibir daño → transformación (20 s). Con ★ / L se lanza el ataque secreto. Recibir un golpe antes de llegar a 4 pone la racha a cero.

**Mundos:** 20 huecos. 5 abiertos (Callejón del Eixample, La Terraza, El Parque, Parque de las Pirámides, No se lo digas a papá). Cada 2 victorias se abre el siguiente: El Topxic, La Bolsa, Sagrada Família, Cines Diagonal, El Campo. Los otros 10, por diseñar.


## 9. Fase 3 (v0.3): LACOMA, caras y ropa
- **LACOMA** es el luchador nº 11. Su ataque secreto provisional es *Sonrisa deslumbrante* (destello que marea al rival y le da 3 golpes).
- **Caras según la acción:** cada foto tiene una versión normal, una de golpe (tinte rojo) y una de K.O. (gris). Encima se dibujan cejas de cómic (enfado al pegar, preocupación al bloquear, dolor al recibir), ojos en X en el K.O. y estrellitas al caer. Nacho y Eduardo tienen una foto distinta para la victoria.
- **Dos ropas por luchador:** TRAJE y CALLE (chándal, sudadera, camiseta o rayas). Se eligen en la selección (botón ROPA, o Q/E en el PC). En un espejo, la CPU lleva la otra ropa.

## 10. Fase 4 (v0.4): acabado arcade (gráficos propios)
Inspirado en los juegos de lucha arcade de los 2000, sin usar material de ningún juego existente.
- **Animación:** el cuerpo se aplasta al aterrizar, se estira al saltar y al pegar, y los golpes dejan una estela en arco. Al ir rápido, o transformado y en movimiento, aparecen siluetas residuales.
- **Efectos:** chispas de golpe según la fuerza (ligero, fuerte, súper), rombo azul al bloquear, anillo celeste en el parry, polvo al aterrizar y al caer, carteles de ¡PARRY! y ¡CONTRA!.
- **Cámara:** hace zoom en la transformación, en el arranque del ataque secreto y en el K.O. Durante el secreto el fondo se oscurece y salen líneas de velocidad.
- **Parry:** tocar hacia delante (o abajo para golpes bajos) hasta 10 fotogramas antes del impacto anula el golpe y da +1 de racha. No funciona contra ataques secretos. La CPU lo hace a veces en Normal y más en Difícil.
- **Contraataque:** pegar al rival mientras arranca su ataque hace un 25 % más de daño.
- **Interfaz:** barras de vida con marco metálico, inclinadas y con daño residual en rojo; placa con el nombre; medidor de RACHA de 4 casillas (arcoíris y temporizador cuando estás transformado); reloj metálico; contador de golpes grande.
- **Escenarios:** público en los laterales que anima con los golpes fuertes y el K.O., transeúntes por el fondo (alguno mirando el móvil) y pájaros en los parques.

## 11. Fase 5 (v0.5): estilo recortable con caras reales
Personajes de papel recortado con la cabeza de foto grande, como en las series de animación con recortables. Estilo propio, sin personajes de ninguna serie.
- **Caras recortadas de nuevo** a 192 px (antes 128), con niveles automáticos suaves, un poco de enfoque y borde difuminado. Siguen saliendo de `jugadores/`, que no se publica.
- **Rig de cara** (`FACE_RIG` en config.js): posición de ojos y boca de cada foto.
  - **Boca:** al hablar o gritar, la mandíbula (un trozo de la propia foto) baja a saltos y deja ver el hueco con dientes y lengua.
  - **Ojos:** parpadean cada pocos segundos. Al recibir un golpe o al transformarse se agrandan; al bloquear se cierran.
  - Si la foto lleva gafas de sol (Nacho, Elías), no parpadea.
  - Las cejas, los ojos en X y las gafas de El Mira se colocan sobre los ojos reales de cada foto.
- **Cuerpos de papel:** relleno plano con borde oscuro, torso de campana, manoplas con pulgar, zapatos ovalados, cabeza grande sin cuello y sombra de recorte. Se mantienen las dos ropas (traje con solapas y botones, camiseta a rayas, chándal con cremallera y franjas, sudadera con bolsillo y capucha, camiseta).
- **Animación a saltos** al andar y en reposo, al estilo de los recortables. Los golpes siguen siendo fluidos para que se lean bien.
- **Hablan:**
  - Al empezar la ronda el jugador suelta una frase y la CPU le contesta.
  - El ganador presume.
  - Con los golpes fuertes a veces se quejan ("¡Ay!").
  - En la transformación y en el ataque secreto gritan.
  - La boca se mueve con cualquier bocadillo, también los de los ataques secretos.
- **Menú:** la vista previa del luchador parpadea y mueve la boca al seleccionarlo.

## 12. v0.6: el móvil, bien
- **Sin zoom accidental:** todos los elementos usan `touch-action: manipulation` y el juego y los mandos `none`. Por código se bloquean el doble toque, el pellizco (Safari ignora `user-scalable=no`) y el menú de pulsación larga.
- **Pantalla completa sin bandas:** el lienzo se adapta a la forma de la pantalla. En móviles alargados se recorta un poco de cielo (alto visible `GAME.VH`, de 206 a 270) en lugar de dejar franjas negras. En PC (16:9) se ve igual que antes.
- **Más nítido:** la resolución interna se elige según la densidad de la pantalla (×2 a ×3) y los retratos de los menús tienen más píxeles.
- **Cámara en el móvil:** se acerca hasta ×1,14 cuando los luchadores están cerca para que se vean más grandes.
- **Mandos táctiles:** más pequeños, translúcidos y pegados a las esquinas. La pausa queda justo debajo del reloj.
- **Menús compactos** en pantallas bajas (menos de 430 px de alto): todo cabe sin cortarse y, si hiciera falta, se desplaza.
- **iPhone:** aviso para añadirlo a la pantalla de inicio, que es la única forma de pantalla completa en Safari. En Android se pide pantalla completa y horizontal al pulsar JUGAR.

## 13. v0.7: acabado visual de cine (`js/fx.js`)
- **Brillo (bloom):** los neones, farolas y ventanas iluminadas desprenden luz. Se calcula en una copia pequeña de la imagen y se suma encima.
- **Color de cine por escenario:** cada mundo tiene su tinte (cálido de tarde, neón en la discoteca, azul en La Bolsa) y viñeta en los bordes (`STAGE_LOOK`).
- **Luz y atmósfera:** neblina en el horizonte, el suelo se oscurece hacia delante, rayos de luz y motas de polvo en los escenarios de día, reflejo de neón en los mojados.
- **Luchadores con volumen:** degradado de luz en el torso, brazos y piernas con luz y sombra, cabeza con relieve y contorno de luz del color del escenario.
- **Sombras suaves** de dos capas (difusa y de contacto) y **reflejo** de los luchadores en el suelo de los escenarios mojados.
- **Rendimiento:** `FX.perf()` mide los fotogramas y, si el móvil va justo, baja solo la calidad (`FX.q` 2→1→0: primero reflejos, luego bloom, rayos y polvo).

## 14. v0.8: 10 mundos nuevos con mucho más detalle
- **Herramientas nuevas (`js/stages2.js`, objeto `S2`):** fachadas con plantas, ventanas con marco, reflejo de cielo, persianas y balcones de hierro; escaparates con toldo; aceras en perspectiva con losas, juntas, manchas y grietas; bordillos con cara superior y frontal; calzada con asfalto, rayas y alcantarillas; coches, plátanos con hojas con volumen, farolas, bancos, bolardos y transeúntes. La luz viene de la izquierda y las sombras caen a la derecha.
- **Mundos (`js/stages3.js` y `js/stages4.js`):** Colegio Maristas, Paseo de Sant Joan (con el Arc de Triomf), El Snack, La Discoteca, Parque de la Ciutadella, Playa de la Barceloneta, Montjuïc, Las Ramblas, Barri Gòtic y Passeig de Gràcia.
- **Animación (`js/stages5.js`, `STAGE_ANIM`):** coches que pasan, rayos y ecualizador de la discoteca, agua de la cascada, olas y brillos del mar, cabinas del teleférico, llama de los faroles, neón parpadeante. También el ambiente de luz (`STAGE_LOOK`) y la gente (`STAGE_LIFE`) de cada mundo.
- **Desbloqueo:** ahora hay 10 mundos abiertos desde el principio (los 5 de siempre y los 5 primeros nuevos). Los otros se abren ganando combates, de 2 en 2.
- **Memoria en el móvil:** solo se guardan en caché los 3 últimos fondos, y las miniaturas se dibujan directamente pequeñas y escalonadas.

## 15. v0.9: caras recortadas por el contorno real y gestos
- **Recorte:** cada foto se recorta siguiendo el contorno de la cabeza (pelo, orejas, mandíbula), sin fondo, con el borde ajustado al color real y suavizado. Todas se alinean igual (ojos en horizontal, mismo tamaño de cara) y se iguala el color de piel entre las fotos de la misma persona. Se guardan en `img/caras/*.webp` (256px, unos 12 KB cada una).
- **Varias fotos por personaje** (`config.js`): `face` normal, `faceLaugh` boca abierta o risa, `faceAlt` otro ángulo, `faceWin` al ganar. `FACE_RIG` guarda ojos, boca, barbilla, punto más alto y color de piel de cada foto.
- **Gestos** (`faceExpression`): al hablar baja la mandíbula y en los golpes de voz salta a la foto de risa; al pegar grita con la foto de boca abierta; al bloquear se aparta (otro ángulo o ojos cerrados); quieto respira y a veces mira a otro lado o se ríe; al ganar alterna sus fotos. Cada cambio de foto da un pequeño salto, como un recortable.
- **Unida al cuerpo:** cuello corto del color de su piel con la sombra de la barbilla, borde oscuro de recortable, sombra, volumen y luz de contorno del escenario.
- **Golpeado y K.O.** se tiñen en el momento (rojo / gris) en vez de ser archivos aparte.
- **v0.9.1:** las caras de David, Laio y Elías (fotos muy pequeñas) se rehacen ampliando por pasos (x2 con limpieza de ruido y enfoque) y con color corregido: a David se le quita el reflejo azul del cielo en el pelo, sin tocar los ojos ni la cara.

## 16. v0.10: música por mundo (techno, electrónica y rock)
- **Sin archivos ni derechos de autor:** `js/music.js` toca la música en directo con WebAudio. Cada mundo tiene su canción, que sale siempre igual de su semilla (`MUSIC_STAGE`: estilo, tempo, tono y escala).
- **Techno** (Discoteca, Pirámides, Topxic, La Bolsa, Montjuïc, Gòtic): bombo a negras, palmas, bajo rodante con filtro que se abre y se cierra, acordes cortos con eco y arpegio.
- **Electrónica** (Terraza, Parque, Sant Joan, Ciutadella, Cines, Barceloneta, Gràcia y el menú): bajo a contratiempo, acordes largos que "respiran" con el bombo, arpegios y melodía.
- **Rock** (Callejón, Papá, Maristas, Snack, Sagrada Família, El Campo, Ramblas): batería, bajo en corcheas, guitarra distorsionada (rasgueo apagado en la estrofa, acordes abiertos en el estribillo) y solo.
- **Estructura de 16 compases:** entrada, parte completa, parón y subida con redoble. Se anima más (`Music.heat`) en el asalto decisivo, con poca vida o con el súper.
- Suena más bajo en la pausa, vuelve a la del menú al acabar, y se puede quitar con **MÚSICA: SÍ/NO** en el menú y en la pausa (se recuerda).

## 17. v0.11: música electrónica nueva (techno y tech house)
- Se quita el rock: ahora **todo es electrónica**, con 7 estilos y un tema distinto en cada una de las 20 pantallas y en el menú (tempo, tono, escala y patrones propios).
  - **Tech house con mucho groove** (Callejón, Terraza, Snack, Barceloneta, Ramblas y menú): swing, bajo sincopado, shaker, congas y voces cortadas.
  - **Minimal** (Parque, La Bolsa, Gràcia): bombo profundo, clics y pitidos.
  - **Techno de pista** (Maristas, Discoteca, Gòtic): bombo con retumbe, ride y riff hipnótico.
  - **Acid** (Pirámides, Topxic): línea de bajo con filtro resonante.
  - **Techno melódico** (Sant Joan, Sagrada Família, Montjuïc): arpegios y pads.
  - **Hard groove** (Papá, El Campo): toms, congas, cencerro y acorde en bucle.
  - **Dub techno** (Ciutadella, Cines): acordes con mucho eco.
- **Mezcla más nítida:** grupos separados (bombo, batería, bajo, sintes) con compresión por el bombo, ecualización final (menos sub, más brillo), reverb y eco ping-pong en estéreo, y limitador.
- **Trucos de DJ:** cada tema entra con el filtro cerrado y se abre; tema de 64 compases (entrada, groove, melodía, parón, subida con ruido y redoble, silencio y drop con golpe); cambio de tema con cola de eco; en la pausa se cierra el filtro.
- Medido sin altavoz en los 21 temas: graves entre el 47 y el 66 % de la energía, agudos entre el 2 y el 8 %, el mismo volumen en todos y sin saturar.

## 18. v0.12.0 — Un golpe propio por luchador

De pie, mantén la dirección hacia el rival y pulsa **P en móvil, J o Z en teclado, X o □ en mando**. Al cambiar de lado también cambia la dirección. Sin avanzar se conserva el puñetazo normal. Agachado o en el aire se mantienen los golpes anteriores.

| Luchador | Golpe | Cuándo usarlo |
|---|---|---|
| Nacho | Barbazo | Al acercarse, para empujar al rival |
| Javi | El portazo | Para abrir espacio con un golpe amplio |
| Alex | Rayo Murgia | Para llegar pronto a media distancia |
| Víctor | Gancho azul | Para interceptar a un rival que salta cerca |
| Marc | Tala troncos | De cerca, para derribar |
| Laio | Visto y no visto | Para adelantarse a un golpe lento |
| David | El vacile | Para atacar desde lejos sin avanzar apenas |
| Eduardo | Última ronda | Cuando el rival falla y hay tiempo para derribarlo |
| Elías | Cortahúmos | Para mantener la distancia sin dar un paso |
| Óscar | Carga roja | Para cerrar el mayor hueco con una zancada |
| Lacoma | Sonrisa fugaz | Para atacar rápido con un gancho corto |

- Todos son golpes medios. Admiten bloqueo y parry. La CPU elige el golpe según la distancia y el alcance. Se conservan los proyectiles y los secretos.
- La tabla SIGNATURES de js/config.js controla avance, alcance, daño, tiempos, empuje y trayectoria. Las poses de preparación y contacto se calculan al cargar. La estela usa el color del especial.
- La selección muestra el nombre y el botón. Se evita que una queja al recibir un golpe tape la frase del atacante.
- Pruebas locales en Edge a 1280×720, 812×375 y 660×300 con teclado, multitáctil simulado y recarga sin conexión. Se comprobaron los 11 golpes en ambas direcciones, bloqueo, parry, fallo por distancia y puños normales y agachados. Pendientes el mando físico y las pruebas de rendimiento e instalación en móviles reales.
- Simulador habitual de 220 combates y prueba adicional de 660 en difícil contra difícil, tres veces por pareja y lado, ambas con 0 errores. En la tanda adicional final, de 120 combates por personaje, Eduardo ganó 81, Nacho 77, Víctor 72, Alex 70, David 67, Javi 63, Marc 62, Lacoma 52, Laio 46, Elías 38 y Óscar 30. Hubo dos empates. Conviene revisar el equilibrio con jugadores humanos antes de cambiar los atributos generales.

## 19. v0.13.0 — Sombras, detalle y música desde el primer toque

- La sombra proyectada sigue los brazos, piernas, cabeza y torso. Se acorta en los escenarios de neón y pierde intensidad al saltar. Los zapatos tienen sombras de contacto. Si el móvil baja a calidad mínima, se mantienen las sombras suaves originales.
- Ropa con pliegues, solapas, bolsillo, botones, luz de contorno y sombra bajo la barbilla. Puños con relieve, pantalones ajustados al tobillo y zapatos con suela y reflejos. Se conservan las fotos originales recortadas.
- Los 20 escenarios ganan textura de suelo y contraste. Los suelos mojados reflejan luces fragmentadas. El Callejón suma guirnaldas, toldos, sombra de edificios y luz de atardecer. Los balcones del Eixample tienen macetas y sombras. El público tiene caras, detalles de ropa y sombras.
- La música empieza tras una interacción con la página si está activada. El bombo y el bajo entran desde el inicio, acompañados por un motivo de cuatro compases. El filtro se abre antes y sube el nivel de la música de 0,38 a 0,53 antes del compresor y del limitador. Se respeta el silencio elegido en el menú y la pausa.
- Pruebas en Edge a 660×300, 812×375 y 1280×720. Se midió la salida de música del menú y del Callejón, separada de los efectos. También se comprobó el silencio, la carga de los 20 fondos y la recarga sin conexión. Pendientes la escucha en altavoces reales y la medición de fluidez en móviles físicos.

## 20. v0.14.0 — Mateo y Gala

- El selector tiene dos filas de siete casillas para 13 personajes y la opción aleatoria. Los dos recortes WebP de 256 px se incluyen en la caché sin conexión.
- Mateo, hijo de Alex, tiene los atributos más altos, dos ataques por salto, el golpe Trueno y el proyectil Eco azul. Su Súper Grito emite ondas azules.
- Gala tiene el golpe Pirueta y el proyectil Chispa rosa. Su Súper Abrazo la acerca al rival y desata una lluvia de corazones.
- Con cuatro puntos de racha, ★ o L activa el súper. Ambos hacen un único impacto del 80 % de la vida máxima rival, redondeado al entero más próximo, sin multiplicadores de fuerza. Si al rival le queda menos, hay K.O. Se conserva la invulnerabilidad al levantarse.
- Cuando participa uno de los dos peques, Nacho usa Onda Naranja y Javi Fiesta Sorpresa. En los demás combates se conservan sus secretos habituales.
- Pruebas locales con 220 combates y 0 errores. En Edge se comprobaron 104 casos de daño por resolución (ambos poderes, 13 rivales, ambos lados y dos niveles de vida) a 660×300, 812×375 y 1280×720. Se verificaron también los retratos sin conexión, el teclado y el táctil simulado. Falta medir el rendimiento en teléfonos reales.

## 21. v0.15.0 — Gala y los ataques secretos

- Nuevo recorte de Gala a partir de su foto frontal. La restauración con IA reconstruye detalles del rostro y del pelo. Se ajustan los ojos, la boca y la posición de la barbilla. El original privado no cambia.
- El selector y el medidor de racha completo muestran el nombre del súper. Los proyectiles normales siguen disponibles antes de la transformación.
- Alex y Víctor aparecen juntos como Los Murguia. El gemelo se separa y se eleva durante Mirada Acero Azul. Los rayos siguen la posición de sus ojos.
- Marc se transforma en Cuella y lanza Ataque Castor. Laio tiene Ataque Metralleta, Elías Ataque Piti, Eduardo Ataque Birra y Nacho mantiene Ataque Pene censurado. En combates con Mateo o Gala, Nacho conserva Onda Naranja y Javi Fiesta Sorpresa.
- Súper Grito y Súper Abrazo conservan el 80 % de daño. Los demás ataques mantienen su funcionamiento.
- Pruebas locales con 220 combates y 0 errores. Los 13 súper se ejecutaron en Edge a 660×300, 812×375 y 1280×720. En cada tamaño se comprobaron 104 casos de daño de los peques y la carga sin conexión. No se probó en teléfono físico.

## 22. v0.16.0 — Música de lucha y público reactivo

- Los 20 escenarios están abiertos desde la primera partida. Las victorias se conservan.
- Cuatro frases de sintetizador se alternan con los temas de los escenarios. El ritmo de combate sube a 136–148 BPM y la melodía gana una octava de apoyo en los momentos de tensión.
- Los espectadores miran al luchador activo. Saltan y aplauden ante golpes fuertes, combos, parries, súper y victorias. Abuchean al tercer bloqueo consecutivo o tras siete segundos sin contacto. El público tiene sonido sintetizado y una pausa entre reacciones.
- Más detalle en el follaje, las palmeras y el estadio. Sombra moteada en parques, texturas, luz ambiental y reflejos de las fachadas en el suelo mojado.
- 220 combates simulados sin errores. Se probaron los 20 escenarios en Edge a 660×300, 812×375 y 1280×720, la señal de música, las reacciones por golpe, inactividad, bloqueos y parry, y la recarga sin conexión. Pendientes teléfono físico y escucha con altavoces reales.

## 23. v0.17.0 — Oleadas y clasificación

- En **Oleadas** eliges un luchador y su ropa. Juegas un asalto de 60 segundos por rival, con vida completa al empezar. Si ganas, pasas automáticamente al siguiente. No hay límite. Los 12 rivales y los 20 mundos rotan en ciclos aleatorios sin repetir hasta agotar cada grupo.
- Oleadas 1 y 2 en fácil, 3 y 4 en normal, desde la quinta en difícil. Cada cinco aparece un jefe con 25 puntos de vida adicionales. Tras la quinta, la vida de los rivales aumenta en dos puntos por oleada hasta un máximo de 40 adicionales.
- La derrota, el empate o terminar desde la pausa llevan a la clasificación. Se muestra la última oleada alcanzada, también si se pierde. La pausa permite continuar o terminar. El combate normal mantiene su revancha y sus dos rondas para ganar.
- Se cuentan impactos efectivos durante el asalto. Los proyectiles y los impactos de los súper están incluidos en el total y aparecen también en la columna de especiales. No suman fallos, bloqueos, parries ni daño residual de humo.
- Nombre de hasta 16 caracteres. Las 100 mejores partidas se guardan en este navegador en mh_waves_v1. El orden es mayor oleada, más golpes dados y menos recibidos. Los nombres no se envían a ningún servidor.
- Pruebas con resultados forzados hasta la oleada 41 y 220 combates normales sin errores. En Edge a 660×300, 812×375 y 1280×720 se verificaron cinco oleadas, jefe, estadísticas, registro por nombre, persistencia al recargar, desempate, retirada, retorno al modo normal y recarga sin conexión. Pendiente móvil físico.

## 24. v0.18.0 — Menú de Oleadas y tabla de posiciones

- Oleadas tiene un botón propio en el menú principal. Abre una pantalla con el récord local, las reglas y accesos para elegir luchador, consultar la tabla o volver al menú.
- Cada vuelta incluye a los 12 rivales. Al perder se muestra el luchador, la última oleada y las estadísticas junto al campo de nombre y el botón Guardar. En PC se puede escribir directamente y pulsar Intro.
- La tabla y el récord leen la misma clasificación local de la versión anterior. Los nombres se conservan al volver a abrir el juego con el mismo navegador y perfil mientras se mantengan los datos del sitio.
- Los toques rápidos entre controles de menú ya no se descartan como doble toque. Se mantiene la protección contra zoom sobre el combate.
- Pruebas en Edge a 660×300, 812×375 y 1280×720. Se simularon cuatro victorias y una derrota con Víctor, guardado de nombre, recarga, lectura del récord, desempate, salida desde pausa y vuelta al juego normal. 220 combates simulados sin errores. Pendiente probar en un móvil físico.

## v0.19.0 — Alex y Víctor por separado

- Alex usa Tiembla labio. Los labios vibran, emiten ondas y hacen temblar todo el lienzo. El impacto resta el 20 % de la vida máxima del rival, redondeado al punto más cercano.
- Mirada acero azul es exclusiva de Víctor. Ambos conservan su propio nombre y aparecen solos durante la transformación.
- Pruebas locales en Edge a 660×300, 812×375 y 1280×720. Ambos ataques comprobados y 220 combates simulados sin errores.

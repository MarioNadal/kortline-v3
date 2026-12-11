# Changelog · Kortline

Todos los cambios notables del proyecto se documentan aquí.
Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) · Versionado según [SemVer](https://semver.org/lang/es/).

## [Sin publicar] · kortline-v3 · Marcador para familias con apartados: jugadas, estadísticas y jugadoras (B-PUBLIC3, dev.135, 2026-12-11)

Mario, al verlo funcionar: *"muy pocos datos y muy cutres... podrían salir muchas cosas mejor, empezando por las jugadas, y tener varios apartados"*. Sobre las jugadoras eligió **"dorsal y nombre"**.

> ⚠️ **Antes de fusionar: publicar `firestore.rules`** (el marcador admite ahora los campos `plays`, `fouls`, `tm`, `stats`, `players` y `logo`). Si la app nueva llega antes que las reglas, el marcador para familias deja de actualizarse (la ventana 📡 lo avisa con "permission-denied"). El resto de la app no se ve afectado.

### Cambiado

- **`marcador.html` rediseñado**:
  - **Cabecera fija** con el marcador grande, el cuarto y el reloj, que corre solo en el móvil de la familia. El nombre del equipo ya no se parte por la mitad: la letra se ajusta para que quepa.
  - **Partido**: parciales por cuarto con el total, faltas del cuarto de cada equipo (con BONUS), tiempos muertos de la mitad y las últimas 4 jugadas.
  - **Jugadas**: las últimas 40, la más reciente arriba, con cuarto y minuto, quién («#7 Unai»), qué («+2 Canasta», «Tiros libres 1/2», «Tiempo muerto», cambios…) y cómo queda el marcador. Las canastas van resaltadas.
  - **Estadísticas**: los dos equipos frente a frente (tiros de 2, triples y libres con %, rebotes ofensivos y defensivos, asistencias, robos, tapones, pérdidas y faltas), con barras.
  - **Jugadoras**: las nuestras que han jugado, con puntos, rebotes, asistencias y faltas, ordenadas por puntos y con un punto verde en las que están en pista.
- **Escudo del club** en la esquina superior izquierda (Mario: *"el logo del club en una esquina"*). Es el que se sube en Ajustes, reducido una sola vez a 96×96 (unos 5 KB) para no cargar cada actualización. Las reglas solo aceptan una imagen pequeña (menos de 20 KB) y la página solo muestra imágenes válidas. Sin escudo en Ajustes, no sale nada.
- **Lo que se publica**: de **nuestras jugadoras, dorsal y nombre corto** (el mismo de la app, por ejemplo «#4 Unai» o «#4 Unai P.»; nunca el apellido completo). **Del rival, solo el dorsal y el nombre del club.** El marcador de cada jugada solo se muestra si cuadra con el marcador real; si se corrigió algo a mano, no se inventa.
- **Mismo número de escrituras que antes**: es el mismo documento, que se actualiza en los mismos momentos, solo con más datos (unos 4 KB).
- Si el marcador lo publica una app sin actualizar, la página enseña solo lo que tiene (marcador y parciales).

### Por dentro

- Se abrió como dev.130 sobre la dev.129. Al juntarlo con `main` (dev.130 a dev.134) pasa a ser la dev.135; el código no chocaba, solo el número de versión y el CHANGELOG.

### Probado

- `public_payload_rich.test.js` (nuevo, 13 aserciones): orden de las jugadas, dorsal y nombre corto, marcador tras cada jugada, nada de nombres del rival ni apellidos completos, cuartos, estadísticas de los dos equipos, jugadoras y si están en pista, faltas y tiempos muertos, que no se invente el marcador si no cuadra, y tamaño.
- `season_match_stats.test.js`: en 460 jugadas en directo, el marcador de la última jugada publicada coincide siempre con el real.
- `calendar_requests_public.test.js`: los campos publicados se comparan ahora con los que permite **el propio `firestore.rules`**, para que nunca se desincronicen.
- En Chromium (iPhone 13), con los datos de un partido jugado en la app: las 4 pestañas sin desplazamiento lateral ni errores.

## [Sin publicar] · kortline-v3 · Racha sin justificadas y barra del riesgo FEB (B-STREAK1 + B-FEB2, dev.134, 2026-12-02)

Mario: la racha de faltas está bien que cuente solo las no justificadas. En el riesgo FEB, el mínimo del 75% se mantiene aunque las faltas sean justificadas, *"pero me gustaría que el entrenador pueda ver cuánto ha asistido en verde, en gris lo justificado y en rojo lo no asistido, para que sepa por qué esa persona no llega"*.

### Cambiado

- **Racha de faltas**: una falta justificada **ya no corta la racha**, se salta. Antes, falta → justificada → falta daba una racha de 1; ahora da 2. Venir, aunque sea tarde, sí la corta. Pantalla, informes y Excel usan el mismo cálculo; el Excel antes no tenía en cuenta las lesiones.

### Añadido

- **Barra del % en Estadísticas** partida en colores: 🟢 vino (también tarde), ⚪ falta justificada y 🔴 falta sin justificar, con una raya en el mínimo (75%).
  - Si alguien está por debajo, debajo de la barra sale el motivo: *"4 vino · 4 justificadas · 0 sin justificar · de 8 · mínimo 75%"*.
  - El % del riesgo FEB **no cambia**: la justificada sigue contando como no venir.
- Las alertas del informe interno (WhatsApp y PDF) también dicen cuántas faltas son justificadas y cuántas no.
- La ayuda de "Riesgo FEB" explica los colores de la barra.

## [Sin publicar] · kortline-v3 · Pruebas a fondo: semana de entrenador, casos raros y varios partidos (dev.133, 2026-12-02)

Mario: *"haz más pruebas de manera más exhaustiva del día a día del entrenador y haz también de cosas raras, tanto de la parte de asistencia como del marcador, pruebas con varios partidos, ya que cambiamos todo el sistema y ahora igual cosas que iban bien ya no"*.

### Corregido

- **Prórroga en un partido por cuartos (sin directo)**: al pulsar "+ Prórroga" la app creaba por dentro un directo vacío. Desde ese momento el partido **quedaba bloqueado como si estuviera en directo**: no se podían meter estadísticas a mano y el resultado de la prórroga no se veía bien en el detalle, el PDF ni el texto para compartir. Ahora la prórroga se guarda en el propio partido. Los partidos que ya tuvieran ese directo vacío **se arreglan solos al abrir la app**, sin perder el resultado.
- **Ventanas del directo que salían en otra pantalla**: la ventana de fin de cuarto, la pregunta de "¿prórroga?" y la de fin de partido llegan con un pequeño retraso. Si en ese momento ya te habías ido del directo (al detalle del partido, a otro partido…), aparecían encima de esa otra pantalla. Ahora solo salen si sigues en ese mismo directo.
- **Cambiar un partido de "por cuartos" a "resultado final"**: el editor enseñaba solo el 1er cuarto (p. ej. 12:10), pero el resultado seguía sumando los cuatro (58:51). Ahora los cuartos se juntan en el resultado final al guardar: mismo total y mismo resultado.

### Pruebas nuevas

- **Semana de un entrenador** (e2e, móvil): dos equipos, de lunes a viernes con las flechas de fecha. Incluye corregir el lunes desde el miércoles, una lesión a mitad de semana, un alta el jueves y comprobar que mirar días sin tocar nada no crea entrenos. También entra una entrenadora que solo puede ver uno de los equipos. Informe semanal, Estadísticas, PDF y Excel se comparan con una cuenta hecha aparte.
- **Siete partidos seguidos en la misma temporada** (e2e):
  - en directo, con recarga de la app a mitad de partido;
  - empate con prórroga, en directo y por cuartos;
  - resultado final;
  - borrar uno;
  - pasar a directo uno con estadísticas a mano;
  - un 40-0.

  Después de cada partido se comprueban victorias, derrotas y puntos de cada jugadora en Estadísticas y exportaciones.
- **Casos raros de asistencia**: pretemporada, alta a mitad de temporada, lesión, entreno sorpresa en un día sin horario, dos equipos el mismo día, cancelar un día con voluntario, vacaciones que cruzan de mes, puntual con el nombre en minúsculas, borrar una sesión o una jugadora con historial, y solo lectura.
- **Casos raros del marcador**: la prórroga por cuartos y su arreglo al cargar, las ventanas con retraso y el cambio de modo.
- Las pruebas del directo reintentan una vez cuando una ventana con retraso aparece justo al pulsar (era el test, no la app).
- CI: `ws` (librería que solo usan los tests, vía jsdom) actualizada para quitar el aviso de seguridad de `npm audit`. No afecta a la app.

## [Sin publicar] · kortline-v3 · Puntuales sin % y cancelar voluntarios/tecnificaciones (B-GUEST13 + B-CANCEL2, dev.132, 2026-12-02)

Mario: *"los puntuales no deben de tener porcentaje de asistencia ya que sólo se cuenta cuando van y no los demás entrenamientos, siempre va a ser 100%"* y *"las tecnificaciones y entrenamientos voluntarios también pueden ser canceladas"*.

### Cambiado

- **Puntuales sin porcentaje**: en Estadísticas, WhatsApp, PDF y Excel ya no sale su %, sino **cuántos entrenos han venido** (y los opcionales, si los hay). Siguen en su bloque aparte, sin contar en la media ni en el riesgo FEB.

### Añadido

- **Cancelar voluntarios y tecnificaciones**, igual que un entreno oficial: 🚫 en su tarjeta de Hoy o "Cancelar…" al final de su pase de lista, con motivo, nota y "también los días siguientes" según su horario fijo.
  - Una sesión opcional cancelada no suma en el contador de opcionales de nadie. La lista que hubiera no se borra y **↩️ Deshacer** la recupera.
  - Se ve en Hoy, en el pase de lista, en Historial (bloque "🚫 Cancelados", marcada como tecnificación o voluntario) y en los informes. El **📤 Avisar** manda el aviso para las familias.
  - El calendario .ics ya no incluye las sesiones opcionales canceladas.

### Corregido (revisión completa de la app)

- **Historial y tarjeta de Hoy contaban a los puntuales en el %**: un día 8/10 de la plantilla salía al 82% (con la puntual), mientras WhatsApp e informes decían 80%. Ahora todo dice lo mismo.
- **Estadísticas por cuartos sin directo**: al cambiar de pestaña (Q1 → Q2) o añadir una prórroga sin pulsar "Guardar", **se perdía lo escrito**. Ahora se guarda al cambiar, y "Cerrar" con cambios pide un segundo toque para descartarlos.
- **Directo en vertical**: la barra flotante del reloj tapaba el botón "Sub" de la última jugadora del banquillo, incluso bajando del todo.
- El CI falló porque la copia `test/` no estaba regenerada.

### Por dentro

- Mismo campo `_cancelled` en la clave de la sesión opcional (`equipo_fecha_opt` / `_opt_tec`). Una escritura por día cancelado; no hay colecciones nuevas.

### Probado

- `cancel_optional_and_guest_pct.test.js` (nuevo, 23 aserciones).
- Nueva prueba en Chromium `e2e/coach_day.e2e.js` (36 comprobaciones): un día de entrenador completo, desde pasar lista hasta los informes y un partido por cuartos, contra un cálculo independiente.
- `e2e/live_game` y `e2e/live_landscape`: ahora pulsan "Iniciar" en el descanso entre cuartos (fallaban por eso, no por la app). Pasan en móvil y tablet.

## [Sin publicar] · kortline-v3 · Cancelar entrenos y PDF/Excel sin salir de la app (B-CANCEL1 + B-NORELOAD1, dev.131, 2026-12-01)

Mario: *"poner opción de cancelar o suspender entrenamientos en casos diversos, por ejemplo no hay jugadores suficientes, o como esta semana que el polideportivo no estaba disponible por las elecciones"* y *"al sacarlas a PDF o WhatsApp no quiero que recargue todo el cacharro, que se sale por un momento; quiero una recarga limpia, en toda la aplicación"*.

### Añadido

- **Cancelar un entreno** (🚫 en la tarjeta de Hoy o "Cancelar este entreno" al final del pase de lista):
  - Motivo: 👥 faltan jugadores · 🏟️ pista no disponible · 🌧️ tiempo o fuerza mayor · 📅 festivo o vacaciones · ❔ otro, y una nota opcional (p. ej. "elecciones").
  - **Varios días de una vez**: "Cancelar también los días siguientes, hasta…" cancela los días de entreno del horario del equipo hasta esa fecha.
  - Un día cancelado **no cuenta para nadie**: ni en el %, ni en el riesgo FEB, ni en las rachas, gráficas, informes o convocatorias.
  - Si ya se había pasado lista, **no se borra**; solo deja de contar. **↩️ Deshacer** la recupera tal cual.
  - Se ve en Hoy (con la hora tachada, sin "Toca pasar lista"), en el pase de lista (aviso en lugar de la lista), en **Historial** (bloque "🚫 Cancelados") y en los informes de semana, mes y temporada (sección "Entrenos cancelados", en PDF y WhatsApp).
  - **📤 Avisar**: el WhatsApp (y el PDF) del día cancelado es un aviso para las familias con el motivo.
  - El calendario para el móvil (.ics) ya no incluye los entrenos cancelados.
  - Solo quien puede editar el equipo puede cancelar.

### Cambiado

- **PDF y Excel sin salir de la app** (en toda la aplicación: informes, partidos, KPIs, estadísticas del partido). En el móvil se abre el menú de compartir del sistema por encima de la app (WhatsApp, Guardar en Archivos…). En el ordenador se descarga sin cambiar de página.
- **Ventanas sin "rebote"**: una ventana que se repinta (por ejemplo, cambiar Día/Semana/Mes/Temporada en Informes) ya no vuelve a subir desde abajo como si se cerrara y se abriera. La de Informes además conserva el scroll.

### Por dentro

- Datos: `S.sessions[equipo_fecha]._cancelled = {reason, note, at}`. Es una escritura por día cancelado y no hay colecciones nuevas. `_teamSessionEntries()` deja fuera los cancelados salvo que se pida `{includeCancelled:true}`.

### Probado

- `cancel_training.test.js` (nuevo, 21 aserciones): cancelar con y sin lista pasada, varios días según el horario, nada cuenta en los informes, aviso para familias, PDF, pantallas de Hoy, pase de lista e Historial, deshacer, solo lectura, la ventana de informes que no se vuelve a crear y el PDF guardado sin salir de la página.

## [Sin publicar] · kortline-v3 · Informes de asistencia unificados, puntuales aparte y permisos editar/ver (B-REPORT1 + B-ROLES3, dev.130, 2026-12-01)

Mario: *"los puntuales cuentan igual que los del equipo real... gente con un 100% con 44 entrenamientos y gente con 1 al mismo nivel; quiero ver primero el equipo y los puntuales más abajo"*, *"cúrrate mucho los informes de asistencia en PDF y WhatsApp, temporada, mes, semanal y diario, porque ahora son distintos"* y *"si puede editar ya puede ver; las dos casillas a la vez crean conflicto"*.

### Cambiado

- **Puntuales aparte.** En Estadísticas (Tabla), en todos los informes y en el Excel, la plantilla va primero y los puntuales en su propia sección al final. **No cuentan** en la asistencia media del equipo, en el riesgo FEB ni en las rachas (tampoco en las tarjetas de equipo ni en las gráficas).
- **Un solo informe de asistencia** para día, semana, mes y temporada, en **PDF** y **WhatsApp**, con las mismas secciones y en el mismo orden: cabecera (club, equipo, categoría, entrenadores y periodo) → resumen → plantilla ordenada por % → puntuales → día a día (o mes a mes en la temporada) → partidos → avisos (uso interno) → lesiones, incidencias y MVP.
  - PDF nuevo, claro y para imprimir: tarjetas de resumen, barras de % con la raya del umbral y colores verde/ámbar/rojo.
  - Versión **uso interno** (motivos, notas, valoraciones, avisos) o **para familias** (sin nada de eso), en PDF y en texto.
  - Botón **📄 Informes · PDF y WhatsApp** en Estadísticas (sustituye a "PDF" e "Informe del mes"), y PDF del día y de la semana en Compartir.
- El % se calcula igual en todas partes (pantalla y los cuatro informes). El informe del mes antes no contaba las justificadas en el total; ahora sí, como la pantalla.
- **"Semanal" = semana natural** (de lunes a domingo). Antes eran los últimos 7 entrenamientos, que eran casi tres semanas.
- **Permisos (superadmin):** un equipo no puede estar a la vez en "edita" y en "ve en solo lectura". Si edita, la casilla de ver se bloquea ("ya lo edita"), y al revés. Al guardar se limpia lo que ya estuviera duplicado.

### Corregido

- Con un mes elegido en Estadísticas, la asistencia a partidos sumaba los de toda la temporada; ahora solo los de ese mes.

### Probado

- `att_reports.test.js` (nuevo, 63 aserciones): puntuales fuera de la media y al final, semana natural, misma estructura en los 4 periodos, familias sin datos internos, los 8 PDF (4 periodos × 2 versiones) sin tablas fuera de página, pantalla de Estadísticas y casillas de permisos.
- Ajustados a la regla nueva: `attendance_addedat`, `guests_optional_sessions`, `injury_attendance_bug`, `month_report_and_requests` y `season_simulation`.

## [Sin publicar] · kortline-v3 · Directo en horizontal: mesa de anotación con los dos equipos (B-LIVELS1, dev.129, 2026-11-24)

Mario, tras ver un vídeo de una app de mesa de anotación: *"creo que me equivoqué intentándolo hacer en vertical... hay que hacerlo en horizontal"*. Eligió la **opción A** (los dos equipos, uno a cada lado), que salga **en horizontal por defecto en móvil y tablet** sin quitar el vertical, y para el rival: *"un cuadrado grande para el equipo, o los jugadores si se puede, pero el equipo siempre"*.

### Añadido

- **Mesa de anotación en horizontal** (al girar el móvil o la tablet en el directo):
  - **Izquierda, tu equipo**: cabecera con nombre, faltas del cuarto (aviso a la 4.ª y BONUS a la 5.ª) y marcador; **banquillo en fila** (tocar un dorsal = hacer un cambio) y **los 5 en pista grandes**, con dorsal, nombre, puntos y faltas. ⇄ en cada una para cambiarla.
  - **Derecha, el rival**: si se lleva su plantilla (5 o más), sus 5, su banquillo **y siempre un cuadrado de equipo**; si no, **un cuadrado grande de equipo**, que ahora permite anotarle de todo (puntos, fallos, rebotes, faltas…) y no solo +/−.
  - **Centro**: periodo, reloj (tocar para corregir), ▶/⏸, T.M., ajustar reloj, 📊 estadísticas, 📡 marcador para familias, 🏁 terminar; y **todas las acciones a la vista**: +1/+2/+3, fallos, rebotes, asistencia, robo, tapón, pérdida y las faltas (con el reglamento FIBA 2026-27 si el partido lo usa). Abajo, la última jugada con **↶ Deshacer**.
  - Se toca la jugadora (o el equipo) y luego la acción. Sin nadie elegido, la acción pregunta "¿Quién?" como siempre.
  - Jugando **fuera**, el rival (local) va a la izquierda.
  - **Modo ver**: se ve el partido, sin poder anotar.
- **En vertical** el directo pide **"Gira el móvil"**, con **"Seguir en vertical"** para quien no quiera (se recuerda en ese móvil). La pantalla vertical de siempre sigue igual.

### Por dentro (para no romper nada)

- No hay lógica nueva de partido: cada toque llama a las mismas funciones que ya existían (`_pickActionFor`, `liveAction`, `liveTeamAction`, cambios, tiempos muertos, reloj). Faltas, tiros libres, descalificaciones y su cambio obligatorio, cadenas de asistencia y rebote, mapa de tiro, bonus, cuartos y prórrogas funcionan igual.
- Arreglado por el camino: con el mapa de tiro activo, el tiro del **rival** se guarda en el rival aunque la pantalla se repinte mientras se elige la zona.
- Al girar ya no se abre sola la tabla de estadísticas a pantalla completa (📊 sigue a mano).

### Probado

- `live_landscape.test.js` (nuevo, 31 aserciones): estructura, jugadora → acción (con la pregunta de asistencia), acción sin jugadora (pregunta "¿quién?"), cuadrado del rival (puntos, falta → nuestros tiros libres), nuestra antideportiva → tiros libres del rival, rival con plantilla (5 + banquillo + cuadrado de equipo), jugando fuera, reglamento 2026-27, modo solo equipo, mapa de tiro del rival, modo ver, y el aviso "Gira el móvil" / "Seguir en vertical".
- `e2e/live_landscape.e2e.js` (nuevo): partido completo de 4 cuartos **pulsando los botones reales de la mesa horizontal** en iPhone, Android y iPad, con todas las comprobaciones tras cada jugada (marcador = puntos de las jugadoras, 5 en pista, nada negativo, sin desplazar la pantalla), resumen y las 7 exportaciones.
- Las pruebas de siempre (vertical) simulan ahora un móvil en vertical, como cuando se escribieron, y en Chromium eligen "Seguir en vertical".

## [Sin publicar] · kortline-v3 · Tiros libres tras descalificación/lesión, marcador para familias y retoques (B-TLDQ1 + B-PUBLIC2 + B-SYNCCHIP2, dev.128, 2026-11-24)

Mario, tras usarla en partidos reales: *"Unai tenía que tirar tiros libres pero es expulsado por técnica: debe ser cambiado primero y el que entra tira los tiros libres; y eso puede pasar también si se ha lesionado"*, *"el enlace del marcador, cuando lo pasas la gente no lo ve"*, *"cambios pendientes de subir con una nube, eso no quiero que le salga al usuario"*, *"añadir al calendario está centrado y los demás alineados a la izquierda"*.

### Corregido

- **B-TLDQ1 · tiradora descalificada o lesionada.** Regla FIBA: si quien tiene que tirar los tiros libres es descalificado o se lesiona, los tira quien entra por él. Antes, con los tiros libres en pausa para anotar la técnica, el cambio forzoso esperaba a que se cerraran los tiros libres: tiraba el descalificado y el cambio salía después. Ahora:
  - un tiro libre **en pausa** ya no retrasa el cambio por descalificación: sale al momento;
  - si la tiradora sale de pista (descalificada, o la cambias por lesión con los tiros libres en pausa), **los tiros libres pasan a quien entra**, con aviso ("🎯 Iker tirará los tiros libres (sustituye a Unai)"), y los puntos se le apuntan a ella;
  - si no queda nadie en el banquillo, se pregunta quién tira entre las que siguen en pista;
  - una ventana de tiros libres **abierta** (sin pausa) sigue funcionando como antes.
- **B-PUBLIC2 · marcador para familias.** Comprobado contra la base de datos real: la página de las familias **sí** puede leer el marcador (las reglas lo permiten) y los campos que envía la app coinciden exactamente con los que permiten las reglas. Lo que fallaba era que nadie sabía si el marcador había llegado a la nube, y la familia que entraba antes de tiempo leía "Este marcador ya no está disponible" y cerraba. Ahora:
  - la ventana del entrenador dice **"✅ Las familias ya lo pueden ver"** después de **comprobarlo leyendo de la nube**, o "⚠️ Todavía no ha llegado (motivo)" si falla; en ese caso avisa una vez, lo apunta en el registro de errores y lo reintenta solo;
  - botón **"👀 Verlo como las familias"**;
  - la página de las familias dice **"⏳ Esperando al marcador… aparecerá aquí solo"** en vez de "ya no está disponible" mientras no haya llegado nada, y avisa si tarda en conectar.
- **B-SYNCCHIP2:** fuera el aviso "☁️ Cambios pendientes de subir". La sincronización es la misma de siempre.
- **Equipo:** el botón "Añadir al calendario" ya tiene el mismo estilo que los de al lado (texto a la izquierda y flecha ›).

### Probado

- `tl_shooter_dq_injury.test.js` (nuevo, 21 aserciones): descalificación con los tiros libres en pausa, lesión, descalificación antes de elegir tiradora, banquillo agotado, un cambio que no afecta a la tiradora, ventana sin pausa como antes y el caso real completo (2ª técnica anotada con el botón del directo).
- `public_publish_status.test.js` (nuevo, 7 aserciones, con una nube simulada): éxito comprobado, fallo con el motivo y registro de errores, y recuperación sola.
- La página `marcador.html` se ha cargado contra el **Firestore real** (solo lectura, con un marcador que no existe): conecta sin errores de permisos y muestra "Esperando al marcador…".

## [Sin publicar] · kortline-v3 · Puntuales en voluntarios y tecnificaciones (B-GUEST11 + B-GUEST12, dev.127, 2026-11-13)

Mario: *"las puntuales en la tecnificación, fuera del entrenamiento, en el Hoy, en el resumen no salen, por lo menos no las cuenta como presentes, y debería. Puede haber muchos errores de eso, haz muchas pruebas y arréglalo"*.

### Corregido

- **B-GUEST11 · la tarjeta de TECNIFICACIÓN en Hoy contaba a los puntuales equivocados.** Buscaba a los puntuales con la marca del voluntario también en la tecnificación, así que **no contaba a los puntuales que sí vinieron a la tecnificación** (ni los de "categoría inferior") y **sí contaba como presentes a los del voluntario**, que no habían ido. Que a veces cuadrase era casualidad, porque un error tapaba al otro.
- **B-GUEST12 · informe del mes: voluntarios y tecnificaciones de más.** No comprobaba si la persona era de esa sesión: un puntual de otro día, o una jugadora dada de alta después, salía como presente en **todas** las sesiones opcionales del mes (sin marca cuenta como presente por defecto). Se ha arreglado en la función común (`_optAttendedIn`), así que vale para el informe, el contador 🙋 de la plantilla y el historial.

### Probado

- `guests_optional_sessions.test.js` (nuevo, 31 aserciones): entreno, voluntario y tecnificación **el mismo día**, cada uno con un número distinto de puntuales (para que un error no quede tapado por otro). Se comprueba para cada sesión: tarjeta de Hoy (presentes y ausentes), pase de lista, texto de WhatsApp, contadores de voluntario y tecnificación, % oficial, reutilizar un puntual de "Más frecuentes" otro día, traer a una jugadora de categoría inferior, quitar un puntual solo de una sesión, tecnificación con solo puntuales, alta de hoy que no suma sesiones anteriores, informe del mes e historial. Se ha comprobado que **falla con el código anterior** y pasa con el arreglo.
- En Chromium (iPhone 13), como un usuario: Hoy → tecnificación → Pasar lista → "+ Invitado puntual" → volver a Hoy. La tarjeta de tecnificación marca 6 presentes (5 + la puntual) y la de voluntario no se toca.

## [Sin publicar] · kortline-v3 · Temporadas y estadísticas de partidos (B-SEASON5 + B-PJ1 + B-STATSEMPTY1, dev.126, 2026-11-13)

Mario: *"haz muchas más pruebas del marcador en vivo para poner partidos y algo de temporadas con las estadísticas de los partidos y todo de jugadores"*.

### Corregido

- **B-SEASON5 · al archivar la temporada, los partidos se seguían sumando.** La asistencia empezaba de cero, pero las pestañas 🏀 Partidos y 📈 Equipo, sus PDF/Excel y el balance V-D de la lista de partidos seguían contando los partidos de la temporada anterior. Ahora, en cuanto hay una temporada archivada, se ve **la temporada actual** por defecto, con un **selector de temporada** en Partidos y Equipo para consultar las archivadas o todo el historial. El PDF dice qué temporada es. Sin temporadas archivadas, todo queda igual que antes.
- **B-PJ1 · "partidos jugados" contaba a las que no salían del banquillo.** En directo, cada convocada tenía su ficha a cero desde el principio, así que una jugadora que no jugó sumaba PJ y le bajaba la media de puntos por partido. Ahora cuenta solo si jugó minutos o tiene alguna estadística (en pantalla y en las exportaciones).
- **B-STATSEMPTY1 · Estadísticas vacía si no había entrenamientos.** Un equipo con partidos pero sin entrenamientos en la temporada (por ejemplo, justo después de archivar) veía "Solo hay pretemporada" o "Sin sesiones" y no podía consultar sus partidos. Ahora se abre directamente en 🏀 Partidos, con un aviso de que la asistencia saldrá cuando se pase lista.

### Probado

- `season_match_stats.test.js` (nuevo, 26 aserciones): una temporada completa con 5 partidos en directo (460 jugadas, en casa y fuera, con el **marcador para familias activo**), 2 con estadísticas a mano y 1 solo con marcador, repartidos en dos temporadas. Tras **cada jugada** se comprueba que el marcador es la suma de los puntos de las jugadoras, que hay 5 en pista y que el marcador para familias coincide con el directo (con parciales y "Final"), sin nombres. Al final, por jugadora (puntos, tiros de 1/2/3, rebotes, asistencias, robos, tapones, pérdidas y PJ), KPIs de equipo, balance V-D, puntos a favor y en contra, y Excel de partidos, antes y después de archivar, viendo la temporada actual, la archivada y todo el historial. Archivar no borra ningún partido.
- `live_game.e2e.js` (partido completo pulsando los botones reales) con 8 semillas en Pixel 7, iPhone 13, iPhone SE y Galaxy S9+: 0 errores de JavaScript. En la semilla 99, todo el banquillo acabó descalificado y la app dejó correctamente 4 en pista ("sacar sin sustituir", como permite FIBA); la prueba se ha ajustado para aceptar menos de 5 solo en ese caso.

## [Sin publicar] · kortline-v3 · Plantilla con fila limpia + menú (B-ROSTER2, dev.125, 2026-11-13)

Mario eligió la **opción A** de la propuesta de la plantilla.

### Cambiado

- **Plantilla del equipo**: cada jugadora sale en una fila limpia (dorsal, nombre, posición y avisos: 🚑 lesión, ⚠️ nº de incidencias) con un solo botón **⋯**. Al tocar la fila o ⋯ se abre su menú: **✏️ Editar datos · 🚑 Marcar lesión / dar de alta · ⚠️ Incidencias (n) · 🗑 Quitar de la plantilla** (en rojo, y con la misma confirmación de siempre). Se acabaron los cuatro botones por fila y los toques sin querer en la papelera.
- En **Modo ver** no hay menú: la fila solo se lee.

### Probado

- `roster_sheet.test.js` (nuevo, 10 aserciones): fila sin botones sueltos, ⋯ por jugadora, incidencias visibles, opciones del menú, que "Quitar" pide confirmación y no borra sin ella, que "Editar" abre la ficha correcta, y Modo ver sin menú (ni forzándolo).
- En Chromium (iPhone): tocar una jugadora → menú → "Editar datos" abre su ficha.

## [Sin publicar] · kortline-v3 · Guía de instalación, iconos y repaso visual (dev.124, 2026-11-13)

Mario, sobre la revisión: *"1 sí, 3 me parece bien, 4 sí, 5 sí, 6 sí, 7 creo que sí, 8 vale, 9 sí (la papelera no la veo mal), 10 sí: piénsalo para iPhone pero también Android, tablets y algún ordenador aunque sea online"*.

### Añadido

- **📲 Guía de instalación** (`instalar.html`): detecta si es iPhone, iPad, Android (Chrome o Samsung), un ordenador con Chrome/Edge o un Mac con Safari, y enseña **solo sus pasos**, con dibujos de los iconos. En Android y en ordenador sale el botón **Instalar** de un toque. Avisa si se ha abierto dentro de WhatsApp o Instagram, donde no se puede instalar. En ordenador muestra un **QR** para abrirla en el móvil y la opción **"Usar sin instalar"**. Las guías de los demás dispositivos están plegadas debajo. La librería del QR va en el repo (`assets/vendor/qrcode.js`, MIT), sin depender de ningún CDN.
- **Ajustes → "📲 Invitar a un entrenador"**: un mensaje para WhatsApp con el enlace a la guía y los pasos (código del club → nombre → contraseña). **El código del club no va en el mensaje.**
- Los avisos de instalación de iPhone/Android de la app enlazan a la guía ("📖 Ver la guía con dibujos").
- **Aviso "sin subir"** (B-SYNCCHIP1): con internet no se ve nunca. Solo aparece arriba, discreto, si hay cambios de este móvil que llevan más de 8 s sin llegar a la nube (por ejemplo, sin cobertura en el pabellón) y desaparece solo al subir. Es solo un indicador: la sincronización no cambia.
- **Historial por meses** (B-HISTMONTH1): con "Todos los meses", el listado se separa por mes con su cabecera (mes · nº de entrenos · %). La papelera de cada día se mantiene.

### Cambiado

- **Iconos de la app** (B-ICON1): `icon-192.png`/`icon-512.png` seguían con un diseño antiguo ("DRIVELINE"), y era lo que se veía al instalar en **Android y ordenador** (el iPhone ya usaba el logo bueno). Ahora salen del logo actual de Kortline, con versiones "maskable" propias para que Android no deje esquinas oscuras.
- Sin "—" debajo de las jugadoras que no tienen posición (plantilla, estadísticas, convocatoria).
- Hoy: fuera el "·" suelto delante de la hora.
- Partido ya jugado: no ofrece "Iniciar en vivo"; si no se apuntó convocatoria, sale plegada ("Apuntarla"); y el botón verde "Notas guardadas" no aparece si no hay notas.
- Equipos: sin la etiqueta "—" cuando el equipo no tiene categoría.
- Estadísticas: el selector de mes ya no se corta ("30 entr. · 3 part.").
- "Formulario reducido (categoría sin categoría)" → "Formulario reducido".

### Probado

- `review_fixes_124.test.js` (nuevo, 19 aserciones).
- Guía de instalación renderizada en Chromium como iPhone, iPad, Pixel, Samsung, ordenador, Mac e iPhone dentro de WhatsApp: el dispositivo se detecta bien, el QR solo sale en ordenador, sin scroll lateral y sin errores.

## [Sin publicar] · kortline-v3 · Contraseña por entrenador (B-PIN1, dev.123, 2026-11-13)

Mario: *"al cambiar de entrenador que tengas que poner su contraseña y que pueda cambiar un entrenador su contraseña"*.

### Añadido

- **🔑 Contraseña por entrenador**: al elegir el nombre en "¿Quién eres?" (también después de "🔄 Cambiar de entrenador") se pide su contraseña. Quien todavía no tiene la crea en ese momento (mínimo 4 caracteres, repetida). El móvil recuerda a quien ya ha entrado, así que no se pide cada vez que se abre la app.
- **Cambiar mi contraseña** (Ajustes → Tu perfil): pide la actual y la nueva dos veces. Si aún no tienes contraseña, el botón sale en naranja: "Crear mi contraseña (recomendado)".
- **El superadmin la restablece** (Ajustes → Entrenadores → ✏️ → Restablecer), para cuando alguien la olvida. En la lista sale "🔑" o "sin contraseña" junto a cada entrenador.
- Tras 5 intentos fallidos hay que esperar 30 s.
- Solo se guarda la huella (SHA-256 con sal, 2000 vueltas), nunca la contraseña. Editar un entrenador (rol o equipos) no borra su contraseña.

### Límite

Igual que los permisos, es una barrera entre los entrenadores dentro de la app, no de la base de datos: la cuenta de Firebase sigue siendo una única cuenta por club.

### Probado

- `coach_pin.test.js` (nuevo, 20 aserciones): crear, mínimo de caracteres, coincidencia, entrar, contraseña mala, bloqueo y espera, cambiar con la actual, que editar el entrenador no la borre, restablecer (solo el superadmin) y que "Cambiar de entrenador" la vuelva a pedir. SHA-256 comprobado contra el de Node.

## [Sin publicar] · kortline-v3 · Calendario, bandeja de solicitudes y marcador para familias (B-ICS1 + B-REQ2 + B-PUBLIC1, dev.122, 2026-11-13)

Mario: *"Calendario exportable del equipo al calendario del móvil... Bandeja de solicitudes dentro de la app, para que el superadmin apruebe con un toque... Marcador en directo para las familias, con un enlace de solo lectura."*

> ⚠️ **Antes de fusionar: publicar `firestore.rules`** (añade `requests` y `public`). Sin las reglas nuevas, la bandeja y el marcador avisan de que no pueden escribir. El resto de la app no se ve afectado.

### Añadido

- **🗓️ Añadir al calendario** (pantalla del equipo): genera un archivo `.ics` con los entrenos semanales, voluntarios y tecnificaciones, partidos y eventos de las próximas 4/8/12 semanas. Se abre con el calendario del móvil (iPhone y Android). Incluye la zona horaria de Madrid, un UID fijo por evento (reimportar no duplica) y nunca nombres de jugadoras. Solo genera un archivo.
- **📥 Bandeja de solicitudes**: "✋ Pedir un cambio" ahora tiene un botón **📨 Enviar al superadmin**, y WhatsApp/copiar quedan como alternativa. El superadmin ve "📥 N solicitudes pendientes" en Hoy y en Ajustes → Entrenadores, y aprueba o rechaza con un toque. Aprobar un "permiso para editar" se lo concede directamente, con confirmación. El entrenador ve el estado de sus solicitudes. Se guardan en `clubs/{club}/requests`, **fuera del motor de sincronización**, así que un fallo ahí no afecta a asistencia ni partidos.
- **📡 Marcador para familias** (botón en el partido en directo): crea un enlace de solo lectura (`marcador.html?c=…&t=…`, con un token aleatorio de 96 bits) para enviarlo por WhatsApp. La página muestra equipos, marcador, cuarto, reloj y parciales, y se actualiza sola. **No publica nombres de jugadoras.** Solo escribe cuando cambia algo (el reloj corre en el móvil de la familia), así que el coste en Firestore es mínimo. "⏹ Dejar de compartir" borra el documento y el enlace deja de funcionar.

### Reglas de Firestore

- `requests`: solo la cuenta del club; se crean como pendientes con un detalle de 400 caracteres como máximo; solo pasan a aprobada o rechazada y nunca se borran.
- `public`: **lectura sin cuenta de un documento concreto** (nunca listar), escritura solo de la cuenta del club y con campos fijos.

### Probado

- `calendar_requests_public.test.js` (nuevo, 27 aserciones): formato del .ics (CRLF, VTIMEZONE, escapes, UID únicos, horas), flujo de solicitudes (enviar, no duplicar, solo el superadmin aprueba, el permiso se concede, nada entra en el estado sincronizado) y marcador (token, cifras, sin nombres, solo campos permitidos por las reglas, en Modo ver no se puede compartir).
- En Chromium: .ics validado con la librería `icalendar`; bandeja de punta a punta (Laura pide → Mario aprueba → Laura edita); `marcador.html` con un Firestore simulado: en directo, final (VICTORIA) y retirado.
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.122`, `/test/` regenerado (incluye `marcador.html`).

## [Sin publicar] · kortline-v3 · Informe mensual y "Pedir un cambio" (B-MONTH1 + B-REQ1, dev.121, 2026-11-13)

Mario: *"informes mensuales de todo y compara con la posible competencia, cosas que se podrían añadir... como solicitar un entrenador un cambio, pero usable, simple, profesional"*. Comparativa en [`COMPETENCIA_2026-11-13.md`](COMPETENCIA_2026-11-13.md).

### Añadido

- **📆 Informe del mes** (Estadísticas → Tabla): elige el mes y saca un PDF o un texto para WhatsApp con entrenamientos y asistencia media, asistencia por jugadora (presentes, ausentes, tarde, justificadas, % y voluntarios), quién está por debajo del umbral FEB, voluntarios/tecnificaciones, partidos con resultado y máxima anotadora, máximas anotadoras del mes, lesiones, incidencias y MVP. Solo lee datos (`_monthReportData` / `_monthReportText` / `exportMonthReportPDF`).
- **✋ Pedir un cambio** (en el aviso de Modo ver): prepara un mensaje para el superadmin -- permiso para editar el equipo, corregir un dato (con la fecha del pase de lista si se está viendo uno) u otra cosa, con detalle opcional -- y lo envía por WhatsApp o lo copia. No escribe nada en la base de datos.

### Probado

- `month_report_and_requests.test.js` (nuevo, 14 aserciones): cifras del informe (% por jugadora, media, umbral, marcador desde nuestro lado jugando fuera, máxima anotadora, MVP), texto sin roturas, que el informe y la petición no cambian ningún dato.
- En Chromium: el PDF del informe se abrió y sus cifras se compararon a mano con los datos de prueba.
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.121` / `kortline-v3.0.0-dev.121`, `/test/` regenerado.

## [Sin publicar] · kortline-v3 · Revisión a fondo: partido en directo completo y exportaciones abiertas (B-COURT7/8 + B-PDF1, dev.120, 2026-11-13)

Mario: *"haz pruebas tú reales... pruebas los partidos en directo, todo... partidos, estadísticas, exportar"*. Todo en local (Chromium a tamaño móvil, sin Firebase).

### Corregido

- **B-COURT7 · quedaban 6 jugadoras en pista.** Al elegir una jugadora del banquillo para tirar los tiros libres de una falta del rival, se AÑADÍA a la pista sin que saliera nadie (descuadra minutos, +/- y quintetos). Ahora, con 5 en pista, se pregunta "¿Quién sale?" y se hace el cambio completo con `subPlayer()`. Encontrado con la nueva prueba de partido completo.
- **B-COURT8 · cambio del rival sin límite de 5** (el mismo hueco que B-COURT6 cerró en el lado propio).
- **B-PDF1 · emojis convertidos en basura en TODOS los PDF** ("Ø<ßà Casa", "Ø=Þ‘ lesionado", una comilla en vez del ✓ de FEB): las fuentes de jsPDF no tienen emojis. `_safeJsPDF()` limpia el texto de todos los PDF (✓→OK, ⚠→!, →→->; el resto se quita).
- **Exportaciones**: "—" en vez de "0%" cuando no hubo ningún intento (T2%/T3%/TL%/eFG%, y celda vacía en Excel); dorsales de dos cifras ya no se parten en dos líneas en el PDF de temporada.
- **Botones del banquillo en el directo** ("↔ Sub" / "→ Pista") medían 22 px de alto -- se agrandan a 38 px (objetivo de toque cómodo en pleno partido).

### Probado

- **Nueva prueba de partido en directo completo** (`tests/e2e/live_game.e2e.js`): empieza el partido desde Hoy, ~120 jugadas al azar pulsando los botones reales (canastas, fallos, rebotes, asistencias, robos, tapones, pérdidas, faltas de todo tipo con sus tiros libres, rival, cambios, tiempos muertos, deshacer), resuelve cada ventana, pasa los 4 cuartos con el reloj y cierra el partido. Tras CADA jugada comprueba que el marcador = suma de puntos de las jugadoras, 5 en pista sin repetidas ni descalificadas, y ninguna estadística negativa. Varias semillas en Pixel 7 e iPhone SE: 0 descuadres, 0 errores de JavaScript.
- Se descargaron y abrieron las 7 exportaciones (PDF con `pdftotext`, Excel con `openpyxl`): cifras coherentes con el partido (marcador por cuartos, totales, KPIs); 0 caracteres basura tras B-PDF1.
- `dq_guards_tl_shooter.test.js` actualizado (la tiradora del banquillo sustituye a alguien).
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.120` / `kortline-v3.0.0-dev.120`, `/test/` regenerado.

## [Sin publicar] · kortline-v3 · Permisos: lo que no se puede hacer ni se ofrece (B-PERM3, dev.119, 2026-11-13)

Mario, probando roles en `/test/`: *"estaba probando con un entrenador a archivar la temporada y salta el mensaje por debajo, que casi no se ve, y te deja hasta darle al botón... tienes que revisar todo lo que no puede hacer en la app de permisos y avisarle antes y no dejarle"*.

### Corregido

- **Los avisos salían por debajo de las ventanas** (misma capa que los modales): `.toast` pasa a `z-index:100001`, por encima de cualquier ventana o confirmación.
- **Temporadas** (Ajustes): un entrenador ya no ve "Archivar temporada" ni los botones de deshacer/quitar, el campo de inicio de temporada sale desactivado (y `saveClubSettings` tampoco lo cambia aunque se fuerce), y se le explica antes: "🔒 Solo el superadmin o el director deportivo pueden cambiar el inicio de temporada, archivarla o deshacerla".
- **Eliminar equipo**: el botón solo aparece al superadmin (antes lo veía cualquiera con permiso de edición y al final le decía que no).
- **"Limpiar historial de acciones"** en las estadísticas del directo: era un `_confirm` escrito en el propio botón, sin comprobar permiso -- alguien de solo lectura podía borrar el registro de jugadas. Ahora `clearLiveLog()`, protegido y oculto en modo ver.
- **＋ de Hoy**: no aparece si el entrenador no puede editar ningún equipo.

### Probado

- Prueba "mono" de solo lectura ampliada: ahora detecta cualquier botón visible que termine en un aviso "🔒" ("AVISA TARDE"), recorre también Hoy, Equipos, Estadísticas y las pantallas de su propio equipo, confirma los diálogos hasta el final y solo pulsa lo que un dedo puede tocar. Antes de los arreglos: 33 hallazgos (parte eran falsos positivos de la propia prueba, que pulsaba por código botones que en modo ver ya no se pueden tocar -- corregido en la prueba); después: **0** (545 botones).
- `permissions_readonly_guards.test.js` (+19): Ajustes y "Eliminar equipo" por rol (entrenador / director deportivo / superadmin), ＋ de Hoy y capa de los avisos.
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.119` / `kortline-v3.0.0-dev.119`, `/test/` regenerado.

## [Sin publicar] · kortline-v3 · Selector de temporada en Historial (B-SEASON4, dev.118, 2026-11-13)

Mario: *"en historial debería de haber un botón de temporadas archivadas con un selector, porque cuando se junten más temporadas cómo se distingue las archivadas de la actual"*.

### Añadido

- **Selector de temporada arriba del Historial** (solo si hay alguna temporada archivada): "🟢 Temporada actual (desde …)", cada temporada archivada con su nombre y fechas ("📦 2025-2026 (jun 26 – oct 26)", la más reciente primero) y "🗂 Todo el historial". Por defecto, la temporada actual.
- Filtra el listado de entrenamientos, los voluntarios/tecnificaciones, el selector de meses, el número de sesiones y el % medio. Viendo una temporada archivada, el % medio es el de ESA temporada (antes, cualquier fecha fuera de la temporada actual contaba como 0). Aviso naranja "📦 Temporada archivada · sus entrenamientos no cuentan en las estadísticas de la temporada actual".
- Sin temporadas archivadas no aparece nada y se ve todo, como siempre. Si se deshace la temporada que se estaba viendo, vuelve sola a la actual.

### Probado

- `hist_season_selector.test.js` (nuevo, 10 aserciones) + captura en Chromium (iPhone 13).
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.118` / `kortline-v3.0.0-dev.118`, `/test/` regenerado.

## [Sin publicar] · kortline-v3 · Deshacer el archivado de temporada de verdad (B-SEASON3, dev.117, 2026-11-13)

Encontrado al preparar la lista de pruebas de "Archivar temporada" para Mario en `/test/`: quitar una temporada archivada solo quitaba su etiqueta y dejaba la fecha de inicio de temporada adelantada, así que los % de asistencia seguían empezando de cero aunque se "deshiciera" el archivado. Había que corregir la fecha a mano en Ajustes.

### Corregido

- **`deleteArchivedSeason`**: si se quita la ÚLTIMA temporada archivada y la temporada actual empezó justo al día siguiente de su fin, se recupera su fecha de inicio (deshacer de verdad). Quitar una temporada más antigua, o una cuya fecha de inicio se cambió a mano después, sigue quitando solo la etiqueta. El diálogo explica en cada caso qué va a pasar ("↩️ Deshacer archivado" / "🗑 Quitar").
- **Archivar y deshacer temporadas, solo superadmin o director deportivo** cuando hay roles activados (afecta a los % de todos los equipos); un entrenador no puede. Sin roles, como siempre.

### Probado

- `archive_season.test.js` (+7).
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.117` / `kortline-v3.0.0-dev.117`, `/test/` regenerado.

## [Sin publicar] · kortline-v3 · "Modo ver" para equipos sin permiso de edición (B-ROVIEW1, dev.116, 2026-11-12)

Mario: *"cuando alguien no tiene permiso para editar una asistencia o lo que sea le debería aparecer, en vez de pasar lista, todo modo ver... y así con toda la aplicación"*.

### Añadido

- **Etiquetas de solo lectura**: en Hoy, Partidos y detalle del partido, un equipo que solo se puede ver ofrece "👁 Ver asistencia", "👁 Ver partido" y "👁 Ver directo" en vez de "Pasar lista", "Anotar partido", "Empezar partido" o "Continuar en vivo". Un partido sin empezar lleva a su detalle, nunca a iniciarlo.
- **Modo ver en todas las pantallas del equipo** (`_isReadOnlyTeam`, `body.ro-mode`): aviso "👁 Modo ver" arriba, campos de texto de solo lectura y sin botones de editar. La lista de botones a ocultar sale de las mismas acciones protegidas con `_requireEdit` (B-PERM2) más los modales que solo sirven para editar; los que muestran un estado (asistencia, convocado, titular, capitán) se ven pero no se pueden pulsar.
- `_dlsLog` (estadísticas de ejercicios en vivo) también comprueba permiso.

### Probado

- `permissions_readonly_guards.test.js` (+6) y prueba "mono" en modo solo lectura ampliada a ejercicios en vivo, que además comprueba en cada pantalla el aviso de Modo ver y que no se ofrece "Pasar lista / Anotar / Empezar".
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.116` / `kortline-v3.0.0-dev.116`, `/test/` regenerado.

## [Sin publicar] · kortline-v3 · Botón "Cambiar de entrenador" (B-ROLES2, dev.115, 2026-11-12)

Mario, probando permisos en `/test/`: *"¿cómo cierro sesión de entrenador para probar permisos?"*. No había forma de cambiar la identidad elegida en un móvil (solo abriendo la app en otro navegador o en una pestaña privada).

### Añadido

- **Ajustes → Tu perfil en este dispositivo**: con roles activados, muestra "Entras como Nombre · Rol" y el botón **🔄 Cambiar de entrenador** (`switchCoachIdentity`). Tras confirmar, olvida la identidad de este móvil y vuelve a salir "¿Quién eres?". No toca ningún dato del club ni la sesión de Firebase. Sin roles activados el botón no aparece.

### Probado

- `roles_permissions.test.js` (+5).
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.115` / `kortline-v3.0.0-dev.115`, `/test/` regenerado.

## [Sin publicar] · kortline-v3 · Auditoría completa: permisos de solo lectura, Gráficas, copiar y prueba "mono" (B-PERM2 + B-CHART1 + B-DATE1, dev.114, 2026-11-12)

Pedido por Mario: *"hazme una auditoría completa... auditala como un profesional pero también pruébala como un usuario real"*, con la app en uso real. Informe completo en [`AUDITORIA_2026-11-12.md`](AUDITORIA_2026-11-12.md). Todas las pruebas en local, sin tocar ninguna base de datos.

### Corregido

- **B-PERM2 · quien solo podía VER un equipo podía cambiarlo.** Unas 60 acciones de edición guardaban sin comprobar permiso (valoraciones, marcador por cuartos, prórroga, asistencia al partido, y en el directo reloj, cambios, tiempos muertos, tiros libres, deshacer, cambiar de cuarto, terminar...). Cada una empieza ahora con `_requireEdit` (marcadas `B-PERM2`). Sin roles activados no cambia nada.
- **B-PERM2 · solo por abrir un directo ajeno se escribía en el partido**: latido de presencia (aviso falso al anotador real) y resincronización del marcador por cuartos, con lo que el móvil de quien miraba podía subir su copia vieja del partido entero. `save()`, `_checkLivePresence()`, `matchDetail()` y `exitLiveGame()` ya solo escriben si se puede editar el equipo. Un directo sin empezar tampoco se inicia por entrar en solo lectura.
- **B-CHART1 · "Canvas is already in use" en Gráficas** con dos repintados seguidos: `_buildStatsCharts()` destruye siempre las gráficas anteriores.
- **Copiar en Compartir evento / resultado**: usaban el portapapeles sin controlar el fallo; ahora `_copyToClipboard` (con alternativa).
- **B-DATE1 · "Invalid Date"** en la ficha de lesión con fechas vacías: `fdCompact` devuelve "—".
- Quitada una primera definición de `_refreshLiveStatsModal` que nunca se ejecutaba (la tapaba otra con el mismo nombre).

### Probado

- **Nueva prueba "mono"** (`tests/e2e/monkey.e2e.js`, Chromium a tamaño móvil): con una temporada completa de datos pulsa uno por uno todos los botones de 24 pantallas y de las ventanas que abren -- 1.269 botones, 0 errores de JavaScript, 0 textos rotos, nada se sale de pantalla (Pixel 7, iPhone SE, Galaxy S8). En modo `MONKEY_ROLE=entrenador`, un entrenador de solo lectura pulsa 474 botones (con un directo en marcha) sin conseguir cambiar ningún dato.
- `permissions_readonly_guards.test.js` (nuevo, 25 aserciones) fija los casos de B-PERM2 en la suite normal; contra dev.113 fallan 16.
- `user_flow.e2e.js`: 15/15.
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.114` / `kortline-v3.0.0-dev.114`, `/test/` regenerado.

## [Sin publicar] · kortline-v3 · Fix: la asistencia de voluntarios/tecnificaciones salía a 0 en Historial y plantilla + prueba E2E de usuario (B-VOLTECH7, dev.113, 2026-11-10)

Reportado por Mario probando Alevín Femenino en `/test/`: *"sale en un entrenamiento voluntario al pasar lista que 0 asistieron de 15 en el historial y no sale en cada jugador lo del cuadrado morado, y sí que han asistido"*. Pidió además *"revisar absolutamente todo y hacer muchas pruebas también a nivel usuario"*.

**El bug, en una frase**: el pase de lista de una sesión opcional enseña a cada jugadora como "Presente" por defecto (igual que un entreno normal), y la tarjeta de Hoy calculaba su % con ese mismo criterio -- pero el Historial y el contador morado de la plantilla solo sumaban marcas tocadas a mano. Pasando lista "a la manera normal" (tocando solo a las que faltan), las presentes nunca contaban. Reproducido: 13 "Presente" en pantalla y 87% en Hoy, pero "0 asistieron de 15" en el Historial.

### Corregido

- **`_optSessionTouched` / `_optAttendedIn`**: un único criterio para todo lo que cuenta asistencia a sesiones opcionales (Historial, contador 🙋 de la plantilla, `_optionalAttCount`), el mismo que ya usaban el pase de lista y la tarjeta de Hoy: si en esa sesión ya se ha pasado lista, las que no se tocaron cuentan como lo que se ve (presente, o justificada si está lesionada); si nadie ha pasado lista todavía, no cuenta nadie. Arregla también los datos ya guardados (no hace falta migrar nada).
- Puntuales en el contador/Historial de sesiones opcionales: se miran con el día de SU sesión (`_attOnlyActiveOn(p,date,tipo)`).

### Probado

- **Nueva prueba E2E a nivel usuario** (`tests/e2e/user_flow.e2e.js`, Chromium real a tamaño móvil, pulsando botones): crear equipo con entreno + voluntario fijo, añadir 6 jugadoras, pasar lista del voluntario marcando solo a las que faltan, comprobar Hoy (67%), contador morado en la plantilla, Historial ("4 asistieron de 6"), puntual añadido y quitado con ✕, tecnificación desde ＋ con "Confirmar sesión", crear partido, Estadísticas y Compartir sin NaN/undefined, y **0 errores de JavaScript**. 15/15 en Pixel 7, iPhone SE y Galaxy S8.
- `daily_flow_optional_guests.test.js` (+4): el caso exacto de Alevín Femenino (13 de 15, contador por jugadora, 13 cuadrados morados, sesión sin pasar lista no suma).
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.113` / `kortline-v3.0.0-dev.113`, `/test/` regenerado.

## [Sin publicar] · kortline-v3 · Publicación de "Hoy a todo el ancho" (dev.112, 2026-11-10)

La PR #4 se fusionó justo antes de que llegara su último commit ("Hoy a todo el ancho y línea de AHORA que baja sola"), y ese commit además compartía número de versión (dev.111) con lo ya publicado, así que la app instalada nunca lo habría visto como versión nueva. Se publica aquí con su propio número. Contenido: el de B-HOY6 descrito abajo (sin columna de hora, tarjetas a todo el ancho, línea de AHORA que baja sola cada minuto).

- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.112` / `kortline-v3.0.0-dev.112`, `/test/` regenerado.

## [Sin publicar] · kortline-v3 · La app instalada avisa de versiones nuevas aunque esté en segundo plano + "Hoy" ajustado a todos los móviles (B-SWUPD1 + B-HOY6, dev.111, 2026-11-10)

Reportado por Mario justo después de publicar dev.110: *"no me sale la actualización en la app"*. El navegador solo comprueba si hay un `sw.js` nuevo al abrir la app desde cero; una PWA instalada que se deja en segundo plano podía no enterarse de una versión nueva durante días (y el aviso "🔄 Nueva versión disponible" no salía).

### Corregido

- Registro del service worker: `reg.update()` también al volver a la app (`visibilitychange` → visible) y cada 30 min mientras está abierta. Si no hay cambios no descarga nada.
- **B-HOY6 · línea de tiempo de "Hoy" a todo el ancho y en todos los móviles** (Mario: *"queda mucho espacio a la izquierda... que quede perfecto en todos los móviles"* y después *"no hace falta poner la hora [a la izquierda] porque ya sale en los entrenamientos"*). Fuera la columna de hora y el raíl de la izquierda: cada tarjeta ya lleva su hora dentro, y el orden lo dan la propia lista, las barras de tipo y la línea de AHORA. Las tarjetas pasan a empezar a 16 px del borde (antes 94 px) en todos los tamaños.
- **La línea roja "AHORA · HH:MM" baja sola**: `_hoyMinuteTick()` repinta "Hoy" cada minuto, solo si se está viendo el día real, con la app en primer plano y sin ninguna hoja/modal abierta (no interrumpe nada). El temporizador (`_ensureHoyTick`) solo existe mientras "Hoy" está en pantalla y se apaga solo al salir; no arranca bajo jsdom (con un `setInterval` global la suite completa se quedaba sin memoria). Las tarjetas cuya hora ya pasó se atenúan un poco.
- **Fila de recuentos de las tarjetas de Hoy** (%, Pres, Aus, Tard, Just): en móviles estrechos se salía por la derecha y se cortaba "Just". Ahora se ajusta (`.hoy-stats/.hoy-stat`).
- Medido en Chromium con varios dispositivos (320 px a iPad Mini): ningún elemento de la línea de tiempo se sale y no hay scroll horizontal. `daily_flow_optional_guests.test.js` +5 (sin columna de hora, AHORA con hora, repintado por minuto y cuándo NO se repinta).
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.111` / `kortline-v3.0.0-dev.111`, `/test/` regenerado. Suite completa en verde en raíz y `/test/`.

## [Sin publicar] · kortline-v3 · Día a día: voluntario Y tecnificación por equipo, "Hoy" como línea de tiempo, puntuales separados y quitar puntuales (B-VOLTECH5/6 + B-HOY5 + B-GUEST9/10, dev.110, 2026-11-10)

Reportado por Mario probando desde el móvil: *"no puedes borrar un jugador puntual añadido un día de entrenamiento... las tecnificaciones y entrenamientos voluntarios no acaban de funcionar bien, si las pones en el equipo como un entrenamiento más semanal no salen en el horario en el día de hoy..."*, y después: *"puede haber un equipo que tenga entrenamientos voluntarios y tecnificaciones todas las semanas, no puede ser que solo elijas uno"* y *"debe de ser a la hora, que no salga apartado... prefiero una timeline buena para que a la hora se vea que toca eso"*.

### Cambiado

- **B-VOLTECH6 · voluntario y tecnificación son sesiones independientes.** Antes había UNA sesión opcional por equipo y día (`..._opt` con `_optType`). Ahora voluntario = `..._opt` (la clave de siempre) y tecnificación = `..._opt_tec`: un equipo puede tener las dos el mismo día, cada una con su asistencia. `S.attOpt` pasa a `false | "voluntario" | "tecnificacion"` (`true` se sigue entendiendo como voluntario). Helpers: `skO(tid,d,type)`, `_optTypeOf`, `_parseSessSuffix`, `_isOptKey`.
- **B-VOLTECH6 · horario semanal fijo por tipo** (`t.optSchedules = {voluntario:{dia:hora}, tecnificacion:{dia:hora}}`). En "Editar equipo" hay dos bloques (🙋 Voluntario fijo / 🎯 Tecnificación fija) y desaparece el desplegable de tipo -- con él, si se marcaban días sin cambiarlo, el horario se perdía en silencio (B-VOLTECH5, el motivo de que "no salía en Hoy"). El formato antiguo (`t.optSchedule={type,schedule}`) se sigue leyendo (`_optSched`).
- **Migración** (`_migrateLegacyTecSessions`): las tecnificaciones antiguas guardadas en `..._opt` se mueven solas a `..._opt_tec` (al cargar y cuando llegan de la nube de un móvil sin actualizar), sin perder asistencia.
- **B-HOY5 · "Hoy" como línea de tiempo.** Partidos, entrenamientos, voluntarios y tecnificaciones en una sola lista ordenada por hora (hora a la izquierda, punto de color por tipo, lo que no tiene hora al final), con una marca roja **AHORA** viendo el día de hoy. Desaparecen los bloques separados PARTIDOS / ENTRENAMIENTOS / VOLUNTARIOS. El aviso "Próximo entrenamiento / Toca pasar lista" incluye también voluntarios y tecnificaciones. Tras feedback de Mario (*"no separar... con barras/líneas que ponga tecnificación o voluntario y luego vuelva a poner entrenamientos, pero no abajo del todo"*): cada vez que cambia el tipo de actividad se intercala una barra divisoria con su nombre (🏀 PARTIDOS / 🏋️ ENTRENAMIENTOS / 🙋 VOLUNTARIO / 🎯 TECNIFICACIÓN), respetando el orden por hora -- p.ej. ENTRENAMIENTOS → TECNIFICACIÓN → ENTRENAMIENTOS.

### Corregido

- **B-GUEST9 · el puntual de un voluntario/tecnificación se colaba en el entrenamiento normal del día** (contando como "presente por defecto" en el % oficial), y al revés. `attDates` apunta el día de una sesión opcional como `AAAA-MM-DD_opt` / `AAAA-MM-DD_opt_tec` (`_attTok`).

### Añadido

- **B-GUEST10 · "✕ Quitar" en cada puntual del pase de lista** (`removeGuestFromSession`): lo quita solo de esa sesión; si no vino ningún otro día ni está convocado, se borra entero (error de alta). Con confirmación; nunca afecta a la plantilla fija.
- **"Otros equipos en esta tecnificación/sesión"** en el pase de lista de una sesión opcional, para saltar al siguiente equipo sin volver a Hoy.
- ~~Acceso directo en la ficha del equipo~~ -- quitado antes de publicar a petición de Mario (duplicaba el ＋ de Hoy y liaba).

### Probado (jsdom + Chromium)

- `daily_flow_optional_guests.test.js` (nuevo, 31 aserciones): voluntario + tecnificación fijos desde el formulario real, tres tarjetas en orden de hora, barras divisorias por tipo (también repetidas: entreno → tecnificación → entreno), marca AHORA con un partido, migración de datos antiguos, tecnificación de 2 equipos con entreno ya pasado, puntuales separados por sesión, quitar puntual.
- `voluntary_trainings.test.js` y `session_sync_all_teams.test.js` actualizados a la nueva semántica (sesiones independientes, línea de tiempo).
- Captura en Chromium a tamaño iPhone de la línea de tiempo.
- Suite completa: **2027/2027 OK** en raíz y en `/test/`.
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.110` / `kortline-v3.0.0-dev.110`, `/test/` regenerado.

## [Sin publicar] · kortline-v3 · Fix CRÍTICO: la caché local de Firestore se tomaba como la verdad de la nube (B-SYNCSAFE2, dev.109, 2026-11-09)

Reportado por Mario probando dev.108 en `/test/`: *"no me sale nadie en entrenadores"*.

**El bug, en una frase**: con la persistencia offline activada, Firestore entrega primero lo que tenga en la caché del dispositivo (`metadata.fromCache`), que en un móvil nuevo -- o en `/test/`, que con B-LSNS1 empezó con su caché local vacía -- puede ser "el club no existe". dev.108 marcaba ese trozo como conocido y el siguiente envío subía la configuración POR DEFECTO (lista de entrenadores vacía) encima de la real. (dev.107 y anteriores hacían lo mismo en cualquier móvil nuevo, a ciegas.)

### Corregido

- **`_fromServer(snap)` / `_listen(ref,cb)`**: todos los listeners escuchan con `includeMetadataChanges:true` y un trozo solo pasa a "conocido" (`_markSynced`, asistencia/notas) con un snapshot confirmado por el servidor -- nunca con uno de caché.
- **Freno de la lista de entrenadores**: un envío que vacíe `cfg.coaches` en la nube cuando allí había entrenadores se bloquea, salvo que el superadmin quite al último a mano (`confirmDeleteCoach` → `_allowBulkDelete()`).

### Probado (jsdom)

- `sync_safety.test.js` (+5): snapshot de caché "club inexistente" → no se sube nada; respuesta del servidor → llega la lista real sin reenvíos; vaciado por bug bloqueado; vaciado manual autorizado sí se guarda. Contraprueba: contra dev.108 fallan exactamente esas 3 aserciones.
- Mocks de Firestore de 6 tests aceptan `onSnapshot(opciones, cb)`.
- Suite completa: **1996/1996 OK** en raíz y en `/test/`.
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.109` / `kortline-v3.0.0-dev.109`, `/test/` regenerado.

## [Sin publicar] · kortline-v3 · Seguridad CRÍTICA: blindaje de la sincronización, aislamiento /test/, XSS, reglas y backups (B-SYNCSAFE1 + B-LSNS1 + B-XSS2 + B-RULES1 + B-BKP2, dev.108, 2026-11-09)

Auditoría pedida por Mario tras la pérdida de datos del 1-nov: *"revisión muy profesional... hacer muchas pruebas e intentar hackearte"*. B-TOURSYNC1 (dev.104) arregló el disparador concreto de aquel día (el tutorial), pero el motor de sincronización seguía teniendo la misma debilidad de fondo: **cualquier bug que vaciara la memoria se traducía en borrados reales en la nube**, y había otras vías de pérdida/pisado de datos. Todas reproducidas contra dev.107 antes de arreglarlas.

### Corregido (datos)

- **B-SYNCSAFE1 · móvil nuevo pisaba la configuración del club.** `_lastSyncedSnapshot` arrancaba a `null` y el primer `save()` subía TODO a ciegas -- incluido el documento del club con la configuración POR DEFECTO (lista de entrenadores/roles vacía, temporadas...) si el snapshot del club aún no había llegado. Reproducido en dev.107. Ahora la app solo sube un "trozo" (club, equipos, jugadoras de X, asistencia de Y...) después de que la nube le haya dicho qué hay en él (`_markSynced`, `_syncKnown`).
- **B-SYNCSAFE1 · memoria vaciada = borrado en la nube.** Reproducido en dev.107: 15 jugadoras borradas de Firestore al vaciarse `S.players`. Nuevo freno de emergencia: un envío que quiera borrar más de 10 documentos de golpe se bloquea (aviso en pantalla + `errorLogs`), salvo borrar un equipo, que se autoriza explícitamente tras la confirmación escrita (`_allowBulkDelete`).
- **B-SYNCSAFE1 · papelera.** Antes de borrar cualquier documento se guarda copia completa en `clubs/{club}/trash` (ruta, datos, fecha, quién, dispositivo, versión), en el mismo lote que el borrado. Las reglas nuevas la hacen de solo-añadir.
- **B-SYNCSAFE1 · cambios pendientes marcados como subidos.** `_persistLocalCacheOnly()` hacía `_lastSyncedSnapshot=S` entero al recibir cualquier cambio remoto: una asistencia pasada sin cobertura se daba por subida si mientras tanto llegaba un cambio de otro entrenador, y ya nunca subía. Ahora cada listener apunta solo su propio trozo.
- **B-SYNCSAFE1 · más de 500 operaciones.** Firestore rechaza lotes de >500; la sincronización fallaba siempre y se reintentaba en bucle. Ahora va en lotes de ≤400.
- **B-LSNS1 · /test/ y producción compartían localStorage** (mismo origen `marionadal.github.io`, mismas claves `cbj:*`). Abrir la copia de pruebas dejaba sus datos en la caché que luego cargaba la app real (y con los mismos ids, por `copy-prod-to-test.js`). Ahora cualquier club que no sea `cbjaca` usa claves `cbj@<club>:*`; las de producción no cambian. Para los móviles ya contaminados, la primera vez que abren esta versión las sesiones locales que no están en la nube se apartan a `cbj:orphans` (recuperables) en vez de subirse.

### Corregido (seguridad)

- **B-XSS2 · XSS persistente.** Un nombre de jugadora con comilla ejecutaba código al pulsar "justificar" en el móvil de otro entrenador (`openJustModal('id','${esc(name)}')` -- el navegador decodifica `&#39;` antes de ejecutar el JS); lo mismo en los chips de nombre de entrenador; y los nombres de entrenadores del equipo se pintaban sin escapar en Compartir/convocatorias. Además, todo id que llega de Firestore (id de documento y campos `id/pid/capitan/convocados/...`) pasa por `_safeDocId` antes de llegar a ningún `onclick`.
- **B-RULES1 · reglas de Firestore** (`firestore.rules`, **hay que publicarlas a mano**): rutas explícitas en vez de un comodín, solo clubs `cbjaca`/`cbjaca-test`, el documento del club no se puede borrar, `trash` y `errorLogs` de solo-añadir (y `errorLogs` con tamaño acotado).
- **B-BKP2 · backups de menores públicos.** El repo es público y los artifacts de Actions los descarga cualquier usuario de GitHub: la copia JSON iba en claro. Ahora se cifra (AES-256, secreto `BACKUP_PASSPHRASE`; sin él el workflow falla en vez de subir en claro), se ejecuta sola cada día y también incluye la papelera. `scripts/.gitignore` evita commitear `scripts/backups/` (el comentario decía que estaba ignorada, pero no lo estaba).

### Tests

- `sync_safety.test.js` (nuevo, 22 aserciones): móvil nuevo, cambio pendiente + cambio remoto, freno de borrados, borrado de equipo + papelera, 950 documentos en lotes, caché contaminada por /test/, pendiente legítimo tras migrar, espacio de nombres.
- `xss_fuzz.test.js` (nuevo): rellena todos los campos con HTML malicioso, recorre 16 pantallas + modales, y comprueba la neutralización de ids.
- `harness.js`: las librerías CDN se sirven desde `tests/cdn-mirror` (paquete aparte para no mezclar su `npm audit`): sin red fallaban 12 aserciones y 2 archivos sin que hubiera bug. CI lo instala.
- Actualizados a la nueva semántica (sin subida a ciegas): `cloud_sync_first_run`, `cloud_sync_retry`, `tour`. Arreglado el texto desfasado de `match_mode_and_attendance` (el único fallo "preexistente").
- Suite completa: **todo en verde**.
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.108` / `kortline-v3.0.0-dev.108`, `/test/` regenerado.

## [Sin publicar] · kortline-v3 · Añadido: borrar entrenamientos voluntarios/tecnificación desde el Historial (B-VOLTECH4, dev.107, 2026-11-04)

Pedido directo de Mario: *"Se tienen que poder eliminar entrenamientos voluntarios o tecnificaciones desde el historial al igual que el entrenamiento normal, hay que hacer al usuario como debe ser que puede cometer errores siempre, y muchos"*.

**El hueco, en una frase**: desde que B-VOLTECH3 (dev.106) separó las sesiones opcionales en su propia clave (`skO()`), borrar una sesión seguía existiendo solo para el entrenamiento OFICIAL -- `openDeleteConfirm()`/`execDelete()` solo sabían operar sobre `sk()`, y la fila de voluntario/tecnificación en `hist()` no tenía ningún botón de borrar. Una tecnificación creada por error (equipo equivocado, día equivocado, tipo equivocado...) se quedaba ahí para siempre, sin forma de quitarla desde la app.

### Añadido

- **`openDeleteConfirm(teamId,date,isOpt)`** / **`execDelete(teamId,date,isOpt)`**: nuevo 3er parámetro `isOpt` (igual que el resto de la familia de funciones de B-VOLTECH3 -- `_sessKeyFor`, `S.attOpt`), que decide si se borra la clave normal o la opcional. El modal de confirmación (mismo de siempre: doble check + aviso de irreversible) muestra ahora una insignia morada 🙋/🎯 cuando la sesión es voluntaria/tecnificación, para que quede claro qué se va a borrar.
- **`hist()`**: la fila de cada sesión del bloque "🙋 Voluntarios / tecnificación" tiene ahora su propio botón 🗑, igual que las filas del listado oficial de arriba.

### Probado (jsdom)

- `voluntary_trainings.test.js` (ampliado, +9 aserciones): el botón de borrar aparece en ambos listados con el `isOpt` correcto; `openDeleteConfirm(isOpt=true)` identifica la sesión como voluntaria en el modal y pasa `isOpt=true` al botón de confirmar; `execDelete(isOpt=true)` borra solo la clave opcional sin tocar una sesión normal del mismo equipo y día (y viceversa con `isOpt=false`); el guarda de permisos de siempre (`_requireEdit`) sigue aplicando igual para la opcional.
- Revert-sanity-check: con `execDelete()` vuelto a borrar siempre `sk()` sin mirar `isOpt`, fallan exactamente las 2 aserciones que dependen del arreglo (ninguna otra) -- restaurado y reconfirmada la suite entera en verde, también contra `/test/` regenerado.
- Suite completa: **1964/1964 OK** (más el mismo fallo preexistente y ajeno a todo esto, `matchDetail() en modo 'live' sin iniciar`), verificada contra la raíz y regenerada en `/test/`.
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.107` / `kortline-v3.0.0-dev.107` (raíz), regenerado también en `/test/`. Entregado solo a `/test/`, encima de todo lo anterior.

## [Sin publicar] · kortline-v3 · Fix: la tecnificación/voluntario sustituía el entrenamiento normal del día + hora + horario fijo semanal (B-VOLTECH3, dev.106, 2026-11-03)

Bug real reportado por Mario: *"Susituye la tecnificación a entrenamientos de ese día del mismo equipo, eso está mal. Son aparte y estaría bien poder poner la hora y mirar una opción de tenificación o entrenamiento voluntario fijos de algunos equipos"*. Dos decisiones confirmadas con `AskUserQuestion` antes de tocar nada: como mucho **una** sesión opcional aparte del entrenamiento normal por equipo y día (no varias), y sí querer un **horario semanal fijo** (día+hora) para que aparezcan solas en "Hoy" cada semana, igual que el horario normal.

**El bug, en una frase**: desde B-VOLTECH1 (dev.100), una sesión voluntaria/tecnificación vivía bajo la MISMA clave de `S.sessions`/Firestore que el entrenamiento normal del equipo ese día (`sk(tid,fecha)`) -- un único hueco por equipo y día para los dos tipos de sesión, en vez de dos registros de verdad separados.

### Corregido / Añadido

- **`skO(tid,d)`** (nueva clave, `sk(tid,d)+"_opt"`): una sesión opcional vive ahora SIEMPRE bajo su propia clave, distinta de la normal, dentro de la MISMA colección `S.sessions`/"sessions" de Firestore -- sin colección nueva, reutilizando toda la máquina de sincronización/listeners ya probada (`firestore.rules` no necesita ningún cambio: su regla ya cubre cualquier documento a cualquier profundidad dentro de un club). `_teamSessionEntries()` decide si una sesión es opcional por el **sufijo de su clave**, no por el campo `_optType` -- así un día de horario fijo al que todavía no se le ha tocado nada ya cuenta como opcional desde que existe.
- **Migración automática y única** (`load()`): cualquier sesión que viviera bajo el esquema antiguo (clave compartida + `_optType` puesto) se mueve a su propia clave `..._opt` la primera vez que se carga la app con este cambio, sin perder ni un dato -- si no queda ninguna con el esquema viejo, no hace nada.
- **Hora opcional al crear una sesión puntual** desde "Hoy" → "＋" → Voluntario/Tecnificación: nuevo campo de hora en el bottom sheet, guardado como `_time` en la propia sesión opcional. De paso se corrigió un bug menor cazado por el propio test nuevo: `_hoyAddCommitOptional()` borraba el bottom sheet (y con él, el campo de hora, que vive dentro) ANTES de leer su valor, así que la hora introducida se perdía siempre -- ahora se lee primero.
- **Horario semanal fijo por equipo** (`t.optSchedule = {type, schedule}`, mismo formato que `t.schedule`): nuevo bloque en "Editar equipo" (mismo widget de días/horas que el horario normal, con prefijo `-opt`) para marcar qué días de la semana ese equipo tiene voluntario o tecnificación fijo. Un equipo con horario fijo aparece solo en "Hoy" ese día de la semana, en su **propia tarjeta aparte** (morada, nunca mezclada con la normal), aunque todavía no se le haya pasado lista.
- **`hoy()`**: las tarjetas de voluntario/tecnificación (fijas o puntuales) van siempre en un bloque propio ("🙋 VOLUNTARIOS / TECNIFICACIÓN"), separado del de "🏋️ ENTRENAMIENTOS" -- un equipo puede tener las DOS tarjetas el mismo día (normal + opcional), cada una con su propio estado de asistencia, nunca una sola tarjeta mezclada.
- **`S.attOpt`**: nuevo flag de pantalla que dice si `att()`/`share()` (y todo lo que llaman: pase de lista, notas, foto, valoración, confirmar sesión, invitados...) leen/escriben la sesión normal o la opcional -- viaja explícito en cada `navTo('att'/'share', {...})` del código (nunca se deja "el que hubiera antes", para no arrastrar un flag viejo sin querer) y se conserva al navegar atrás/adelante.
- **`hist()`**, **`equiposScreen()`**, **`team()`**, `_dlsActiveRoster()`, `buildInjSourceOptions()`: todos los sitios que ya recorrían `S.sessions` a mano para un equipo se pasaron a usar `_teamSessionEntries()` (el único punto que sabe distinguir normal/opcional) -- antes de este repaso, `equiposScreen()` en concreto habría mezclado tecnificaciones en "Entrenos"/"Asist." y podido mostrar "Invalid Date" en "Último entreno" si la sesión más reciente era opcional.

### Probado (jsdom)

- `voluntary_trainings.test.js` (reescrito por completo, 43 aserciones): el bug real (crear una tecnificación el mismo día no toca ni pisa la asistencia normal ya pasada, y viceversa), multi-equipo real, hora opcional (con y sin valor), cambiar el tipo de una sesión que ya era opcional sin perder su asistencia, aviso morado + botón "Confirmar sesión" en `att()`, `confirmSession()` escribiendo en la clave correcta sin crear de paso la otra, `_optionalAttCount()` como "contador aparte", `hist()` navegando con el `S.attOpt` correcto según la fila, horario fijo semanal apareciendo en "Hoy" sin sesión creada todavía, coexistencia real de tarjeta normal + opcional el mismo día, la migración de `load()` moviendo datos del esquema viejo sin perder nada (en memoria Y en localStorage), y que `equiposScreen()`/`team()`/`_teamSessionEntries()` excluyen lo opcional de las estadísticas oficiales.
- `evt_autosuggest_optional_sessions.test.js` y `hoy_day_navigation.test.js`/`score_and_photo.test.js` (actualizados): adaptados a la clave nueva y a los parámetros explícitos (`attOpt`, tercer argumento de `openPhotoPreview`) que ahora llevan las llamadas reales -- ningún cambio de fondo en lo que comprueban.
- Revert-sanity-check: con `skO()` vuelto a devolver la misma clave que `sk()` (simulando el esquema compartido de antes del fix), fallan exactamente las aserciones que dependen de la separación -- 8 en `voluntary_trainings.test.js`, 1 en `evt_autosuggest_optional_sessions.test.js`, y 3 en `hoy_screen.test.js` (tests YA EXISTENTES de B-HOY2, ajenos a esta función, que empiezan a fallar porque la colisión de claves también duplica la detección de "entrenamiento sorpresa" -- confirma que la separación de claves es estructural, no solo para el test nuevo) -- ninguna otra aserción se ve afectada. Restaurado el fix y reconfirmada la suite entera en verde, también contra `/test/` regenerado.
- Suite completa: **1955/1955 OK** (más el mismo fallo preexistente y ajeno a todo esto, `matchDetail() en modo 'live' sin iniciar`), verificada contra la raíz y regenerada en `/test/`.
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.106` / `kortline-v3.0.0-dev.106` (raíz), regenerado también en `/test/`. Entregado solo a `/test/`, encima de todo lo anterior.
- Pendiente ya descartado: los scripts de backup/restore (`TEAM_SUBCOLLECTIONS`) no necesitan ningún cambio para esta función -- no se introdujo ninguna colección nueva de Firestore, todo vive dentro de la colección "sessions" ya existente.

## [Sin publicar] · kortline-v3 · Fix: faltaba el botón "Confirmar sesión" en entrenamientos voluntarios/tecnificación (B-VOLTECH2, dev.105, 2026-11-03)

Pedido directo de Mario: *"En un entrenamiento voluntario debe de haber un boton para confirmar sesion si han acuddido todos los jugadores, si no no guarda bien. Es igual que en el entrenamiento normal"*.

**El bug, en una frase**: el botón "✅ Confirmar sesión" del pase de lista normal (B-confirm, v1.8.16) decidía si mostrarse mirando solo si `S.sessions[clave]` ya existía como documento -- pero `_hoyAddCommitOptional()` (B-VOLTECH1, dev.100) ya crea ese documento desde el primer momento, con `_optType` puesto, ANTES de pasar lista. Resultado: en un entrenamiento voluntario/tecnificación, ese botón no aparecía NUNCA, aunque ningún jugador tuviera todavía una marca de asistencia real. Si todos asistían y el entrenador no tocaba nada (nada que tocar, todos se ven "presente" por defecto en pantalla), no quedaba ninguna marca explícita guardada -- y `_optionalAttCount()` (el "contador aparte" de B-VOLTECH1) a propósito solo cuenta marcas EXPLÍCITAS para estas sesiones (nunca asume "presente" por defecto, para no inventarse que se celebró un entrenamiento que en realidad nunca se llegó a pasar), así que esos jugadores que sí habían venido no sumaban al contador.

### Corregido

- **`att()`**: la condición que decide si mostrar "✅ Confirmar sesión" (en vez del indicador de autoguardado) ya no mira si el documento de la sesión existe, sino si **algún jugador del roster de ese día ya tiene una marca de asistencia explícita guardada**. Esto corrige el caso de un entrenamiento voluntario/tecnificación recién creado (el fallo que reportó Mario), y de paso corrige el mismo problema "en la sombra" que ya existía también en un entrenamiento NORMAL cuando se escribían notas o ejercicios antes de tocar a cualquier jugador (ahí no se perdía ningún dato real, porque un entrenamiento normal sí asume "presente" por defecto, pero el botón desaparecía igual sin que nadie hubiera confirmado nada).

### Probado (jsdom)

- `voluntary_trainings.test.js` (ampliado, +6 aserciones): justo tras crear un entrenamiento voluntario sin que nadie haya pasado lista, confirma que el botón "✅ Confirmar sesión" aparece; que pulsarlo marca explícitamente "presente" a todo el roster sin perder el `_optType`; que tras confirmar el botón desaparece (indicador de autoguardado, igual que en un entrenamiento normal); y que `_optionalAttCount()` ya cuenta esa asistencia. También cubre el caso del entrenamiento normal con solo notas escritas.
- Revert-sanity-check: con `index.html` vuelto a la versión anterior (mediante `git stash`) y el test nuevo aplicado encima, fallan exactamente las 2 aserciones que dependen del arreglo (ninguna otra) -- reproduciendo el bug real de forma controlada. Restaurado el fix y reconfirmada la suite entera en verde.
- Suite completa: **1931/1931 OK** (más el mismo fallo preexistente y ajeno a todo esto, `matchDetail() en modo 'live' sin iniciar`), verificada contra la raíz y regenerada en `/test/`.
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.105` / `kortline-v3.0.0-dev.105` (raíz), regenerado también en `/test/`. Entregado solo a `/test/`, encima de todo lo anterior.

## [Sin publicar] · kortline-v3 · Fix CRÍTICO: el tutorial guiado podía borrar datos reales de la nube (B-TOURSYNC1, dev.104, 2026-11-01)

Este bloque **no lo pidió Mario como funcionalidad nueva** -- es la causa raíz, encontrada e investigada tras un incidente real de pérdida de datos en producción el 1 de noviembre de 2026, confirmado directamente por Mario mirando en la consola de Firestore ("se ha borrado en real todo lo que no es escuela mixto"). Pidió expresamente: *"revisa cual fue el fallo porque fue al crear un entrenador llamado Mario Nadal y meterme que cambio las cosas de la base de datos"*.

**El bug, en una frase**: el tutorial guiado (B-TOUR1, dev.94) arranca solo en un dispositivo nuevo sin equipos cargados todavía -- justo el momento en que los datos reales del club están llegando de Firestore en segundo plano. Mientras el tutorial estaba abierto, sustituía `S.teams/players/sessions/matches/events` enteros por los del "Equipo Demo", pero los oyentes de Firestore "siempre activos" (jugadoras/partidos/asistencia/notas de TODOS los equipos) nunca se pausaban y seguían escribiendo los datos reales que iban llegando. Al terminar el tutorial, se restauraba a ciegas una foto de "antes" tomada ANTES de que esos datos reales llegaran -- borrándolos de la memoria. El sistema de sincronización, sin embargo, sí se había quedado con el recuerdo de esos datos reales (por eso el nombre de entrenador "Mario Nadal" no tuvo nada que ver: fue solo el guardado normal que, por casualidad, disparó la sincronización justo después). Esa sincronización comparó una memoria "vaciada" contra un recuerdo con datos reales, interpretó la diferencia como un borrado, y lo ejecutó de verdad en la nube -- para todos los equipos excepto Escuela Mixto.

Recuperación de los datos reales perdidos: gestionada aparte con Mario, en directo (herramienta de recuperación dedicada desde el backup de `/test/`), no es parte de este cambio de código.

### Corregido

- **`startTour()`**: el equipo de demo ahora se **añade** a `S.teams/players/matches/events` sin tocar lo que ya hubiera (real o todavía vacío) -- antes los reemplazaba por completo. `S.sessions` ya no se vacía (no hacía falta: `cycleAtt()`/`setAll()` leen y escriben por clave, sin necesitar que esté vacío antes).
- **`_tourEnd()`**: ya no restaura una foto de "antes del tour" para los datos (`teams/players/sessions/matches/events`) -- solo quita las entradas del equipo de demo (`tour-demo-team`), dejando intacto cualquier dato real que haya llegado de la nube mientras el tutorial estaba abierto. Solo se sigue recordando/restaurando la navegación (pantalla/equipo/partido/fecha), que nunca fue el problema.
- **`_runCloudSync()`**: cerrojo extra de última línea -- `if(window._tourActive)return;` al principio de la función, para que ninguna sincronización hacia la nube pueda salir mientras el tutorial tiene datos de demo cargados, sea lo que sea lo que la dispare (un guardado normal ya se cortaba antes en `save()`, pero los listeners de `online`/`visibilitychange` llaman a `_scheduleCloudSync()` directamente, sin pasar por `save()`, y no tenían ningún guarda).

### Probado (jsdom)

- `tour.test.js` (reescrito, 37 aserciones): además de las comprobaciones de siempre (swap de demo, 8 pasos del tour, `_maybeStartTour()`), añade el escenario exacto del incidente real -- un dispositivo nuevo arranca el tour, mientras está abierto "llegan" datos reales (simulando lo que haría un oyente de Firestore: equipo, jugadoras, partido y asistencia escritos directamente en `S`), y se comprueba que esos datos **sobreviven** a `_tourEnd()`. También comprueba que el tutorial replicado manualmente desde Ajustes (club ya en marcha, con datos reales) convive con el de demo sin tocarlos, y que `_runCloudSync()` no escribe nada en la nube mientras `_tourActive` es `true` aunque la memoria y el último estado sincronizado difieran radicalmente.
- Revert-sanity-check: con `index.html` vuelto a la versión anterior al fix (mediante `git stash`) y el `tour.test.js` nuevo aplicado encima, fallan exactamente las 9 aserciones que dependen del arreglo (ninguna otra) -- reproduciendo el bug real de forma controlada. Restaurado el fix y reconfirmada la suite entera en verde.
- Suite completa: **1925/1925 OK** (más el mismo fallo preexistente y ajeno a todo esto, `matchDetail() en modo 'live' sin iniciar`), verificada contra la raíz y regenerada en `/test/`.
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.104` / `kortline-v3.0.0-dev.104` (raíz), regenerado también en `/test/`. Entregado solo a `/test/`, encima de todo lo anterior.

## [Sin publicar] · kortline-v3 · Fix: las estadísticas manuales guardaban mal el %TL/%T2/%T3 (B-MANUALSTATS3, dev.103, 2026-10-31)

Este bloque **no lo pidió Mario** -- salió de la auditoría exhaustiva que él mismo autorizó sobre dev.102 ("hazle pruebas de manera exhaustiva... antes de que pruebe yo"). Es el hallazgo más importante de esa auditoría, así que va primero en este changelog aunque cronológicamente las pruebas que lo encontraron vinieran después del resto.

**El bug, en una frase**: el formulario de estadísticas manuales (tanto el box score completo de Senior como el reducido de dev.102) pide al entrenador los **intentos TOTALES** de cada tiro (p.ej. "3 de 4 tiros libres", igual que se anota en papel o se publica en la web del club) -- pero el resto de la app, en TODOS sus cálculos de porcentaje (KPIs del equipo, pestaña "Partidos" de Stats, exports a PDF/Excel), interpreta ese mismo campo como **FALLOS**, no como intentos totales (convención ya existente desde antes de esta sesión, con un fix histórico de la misma clase de bug fechado 2026-08-02). El formulario guardaba el número tal cual se escribía, sin convertir -- así que cualquier partido anotado a mano mostraba un %TL/%T2/%T3 **inflado por debajo del real** en cuanto se consultaba en Stats o se exportaba. Ejemplo real usado en el test: 3 de 4 tiros libres (75% real) se guardaba como `p1a=4`, y el resto de la app calculaba 3/(3+4)=43% en vez de 75%.

### Corregido

- **`saveManualStatsQuarter(qi)`**: justo después de leer los valores escritos por el entrenador, se convierten los tres campos de "intentos" a fallos antes de guardar -- `p1a = intentos_escritos - p1m`, igual para `p2a`/`p3a` (con un `Math.max(0, ...)` por si alguien escribe un número de aciertos mayor que el de intentos, que no debería pasar pero no debe generar un número negativo). Un único punto de conversión, válido para el box score completo de Senior Y el formulario reducido por igual (ambos pasan por esta misma función) -- así el fix llega automáticamente a KPIs, Stats y las dos exportaciones (PDF/Excel) sin tocar ni un cálculo más.
- **`openManualStatsModal(qi)`**: se añade una leyenda fija bajo el formulario (`M = anotados · I = intentos totales (anotados + fallados, no solo los fallos)`) para que quien lo rellene nunca tenga la duda -- la confusión era exactamente entre "intentos totales" y "solo los fallos", y por ahí fue el bug.

### Probado (jsdom) -- auditoría exhaustiva sobre dev.102, antes de que Mario probara

- `manual_match_stats.test.js` y `manual_match_stats_reduced.test.js`: aserciones de KPIs/almacenamiento recalculadas para el valor correcto (fallos, no intentos), más nuevas aserciones directas de conversión y una verificación de extremo a extremo contra la pantalla REAL de Stats (`stats()` muestra el 75% correcto, nunca el 43% que daría el bug).
- `export_edge_cases.test.js` (ampliado): caso nuevo que ejercita `exportMatchesPDF`/`exportMatchesExcel` directamente contra un partido de estadísticas manuales en categoría reducida, comprobando que la fila que alimenta a ambas exportaciones ya lleva el %TL correcto (75%, no 43%) y el fallo agregado correcto (`p1a===1`, no `4`).
- `manual_match_stats_all_categories.test.js` (nuevo, 45 aserciones -- tarea pendiente de probar TODAS las categorías, no solo Infantil/Senior): recorre una por una Escuela, Benjamín, Alevín, Infantil, Cadete, Junior, 3x3 y Otro, confirmando que todas obtienen el formulario reducido y la columna +/-, y que Senior -- y solo Senior -- obtiene el box score completo sin +/-.
- `manual_match_stats_category_change.test.js` (nuevo, 10 aserciones): un equipo que cambia de categoría A MITAD DE TEMPORADA (Cadete→Senior y Senior→Junior) con partidos ya anotados de antes del cambio -- ningún dato se pierde ni se corrompe, y el formulario que se ofrece (completo/reducido, con/sin +/-) depende siempre de la categoría ACTUAL del equipo, nunca de una "congelada" en el partido viejo. Efecto secundario a tener en cuenta (no es un bug, es la consecuencia lógica del diseño): si un equipo asciende a Senior, sus partidos VIEJOS (anotados como reducido) dejan de mostrar la columna +/- al re-consultarlos, porque esa columna depende de la categoría actual, no de la de cuando se jugó el partido.
- `combined_simulation_dev103.test.js` (nuevo, 22 aserciones): simulación combinada de un club con 2 equipos (uno reducido, uno Senior), roles de entrenador/director deportivo con aislamiento real entre equipos, entrenamientos voluntarios, una temporada antigua archivada de por medio, y partidos manuales reales en ambos formularios -- comprueba que `stats()`, `hist()`, `exportMatchesPDF/Excel` y `exportExcel()` no revientan ni cuelan NaN/porcentajes fuera de rango con todo este histórico mezclado a la vez.
- Revisión de código por patrón (sin hallazgos adicionales): confirmado por lectura que `exportTeamKPIsPDF/Excel` (usan `computeTeamKPIs`) y el único PDF de resumen de partido (`_matchStatsComputed`, ya limitado a partidos en directo por diseño previo) no necesitaban cambios; descartado como falso positivo el sistema de estadísticas de "Contraataque de 11" (mismo nombre de campos `p2m/p2a` pero un modelo de datos totalmente distinto, siempre con seguimiento en directo, nunca tecleado como "intentos totales").
- Revert-sanity-check: quitadas las 3 líneas de conversión en `saveManualStatsQuarter()` -- fallan exactamente las 7 aserciones que dependían del valor convertido (ninguna otra), restauradas y reconfirmada la suite entera en verde.
- Suite completa: **1917/1917 OK** (más el mismo fallo preexistente y ajeno a todo esto, `matchDetail() en modo 'live' sin iniciar`), verificada contra la raíz y regenerada en `/test/`.
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.103` / `kortline-v3.0.0-dev.103` (raíz), regenerado también en `/test/`. Entregado solo a `/test/`, encima de todo lo anterior.

## [Sin publicar] · kortline-v3 · Formulario reducido de estadísticas por categoría + +/- final del partido (B-MANUALSTATS2, dev.102, 2026-10-31)

Ajuste pedido por Mario tras ver entregado el formulario de estadísticas de partido sin directo (dev.101): *"en los infantiles hasta junior solo se apunta minutos, tiros de 2 anotados, tiros de 3 anotados, tiros libres intentados y anotas con el porcentaje y +/- (...) y en el senior si que son muchas cosas"* -- el box score completo de 14 columnas (rebotes, asistencias, robos, tapones, pérdidas, faltas) que se construyó en dev.101 es, en realidad, solo lo que se anota en Senior; el resto de categorías usa un apunte mucho más simple, igual que en papel o en el Swish.

Resuelto con `AskUserQuestion` antes de tocar nada: la categoría del equipo decide qué formulario usar -- **"Todo menos Senior"** usa el reducido (el campo `category` del equipo ya existía, no hace falta nada nuevo que configurar); en el formulario reducido, 2P y 3P son **solo anotados, sin intentos ni %** (a diferencia de los libres, que sí llevan anotados/intentados/%); y el **+/- es un único número final del partido por jugador, NO por cuarto** -- vive aparte del resto del formulario.

### Modificado

- **`openManualStatsModal(qi)`**: las columnas del formulario dependen de `t.category` -- **Senior** sigue viendo el box score completo de siempre (sin cambios); **cualquier otra categoría, incluida la ausencia de categoría**, ve un formulario reducido de 5 columnas (minutos, 2P anotados, 3P anotados, tiros libres anotados/intentados), con una columna extra de **%TL calculado en vivo** mientras se escribe (se muestra "—" si todavía no hay intentos, nunca una división por cero). El resto del flujo (guardar por cuarto, el aviso de puntos sumados vs. marcador oficial, los guardas de permisos) no cambia -- solo cambia qué columnas se piden.
- **`matchDetail()`**: el resumen de puntos/minutos por partido (ya existente de dev.101) añade una columna **+/-** editable, solo para categorías que no sean Senior, con su propio botón "💾 Guardar +/-" independiente de guardar un cuarto.

### Añadido

- **`savePlusMinus()`**: guarda el +/- de cada convocado como un único valor por partido en `m.manualStats.plusMinus={pid:valor}` (puede ser negativo), totalmente aparte de `byQuarter` -- no es una estadística más del cuarto, es un cierre del partido. Mismo guarda de permisos que el resto de mutadores de equipo (`_requireEdit`), y guardar un 0 quita la entrada en vez de dejarla colgada, igual que el resto de la app.

### Probado (jsdom)

- `manual_match_stats.test.js`: la fixture de equipo pasa a tener `category:"Senior"` explícito (es justo lo que ese archivo cubre: el box score completo) -- las 39 aserciones siguen en verde sin ningún otro cambio.
- `roles_and_manual_stats_integration.test.js`: el equipo "senior" de la simulación pasa a tener `category:"Senior"` por el mismo motivo -- las 15 aserciones siguen en verde.
- `manual_match_stats_reduced.test.js` (nuevo, 18 aserciones): formulario reducido para una categoría concreta (Infantil) y para un equipo SIN categoría asignada en absoluto (confirma que "todo menos Senior" incluye también ese caso); que nunca pide los campos del box score completo; %TL en vivo y su caso sin intentos ("—"); que el guardado por cuarto no inventa valores en los campos que no se muestran; que Senior sigue con el formulario completo y SIN la columna +/-; que `savePlusMinus()` guarda positivos y negativos por jugador, no toca `byQuarter`, quita la entrada al guardar 0, y respeta el mismo guarda de permisos que el resto (un entrenador sin acceso de edición no puede guardarlo).
- Revert-sanity-check: forzado `isSenior=true` en los dos sitios -- fallan exactamente las aserciones de "formulario reducido"/"%TL"/"sin columna +/-" (y el resto directamente no puede continuar, porque los campos que esas aserciones necesitan ya no existen en el formulario -- más prueba todavía de que el guarda hace algo real). Quitado el guarda de permisos de `savePlusMinus()` -- falla exactamente esa aserción, ninguna otra. Restaurado ambos y reconfirmada la suite en verde.
- Suite completa: **1831/1831 OK** (más el mismo fallo preexistente y ajeno a todo esto), verificada contra la raíz y regenerada en `/test/`.
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.102` / `kortline-v3.0.0-dev.102` (raíz), regenerado también en `/test/`. Entregado solo a `/test/`, encima de todo lo anterior.

## [Sin publicar] · kortline-v3 · Roles y permisos (entrenador/director deportivo/superadmin) + estadísticas de partido sin directo (B-ROLES1 + B-MANUALSTATS1, dev.101, 2026-10-31)

Proceso completo, pedido explícitamente por Mario junto con el resto de este bloque de trabajo: *"con esto me gustaría hacer una versión de entrenadores, una de superadmin y una de director deportivo con diferentes permisos"* y *"Y me gustaría y esto es casi lo más importante poder anotar las estadisticas de puntos y asi en los partidos no en vivo de cuartos y asi tambien sacarlo del Switsh que tengo als estadisticas y ponerlo ahi para tener en cuenta minutaje posibilidad de lesion juagdores con mas y menos minutos sugerencias y asi"*, con autorización expresa para tomarse el tiempo que hiciera falta ("tómate otra vez 2 horas... o el tiempo que te haga falta, tipo auditoría otra vez").

Diseño resuelto con `AskUserQuestion` en varias rondas antes de tocar código: login eligiendo el nombre de una lista predefinida en Ajustes (no contraseñas nuevas); un entrenador edita solo sus equipos asignados y puede tener equipos adicionales en "solo lectura"; el director deportivo es como un entrenador en su(s) propio(s) equipo(s) (si entrena alguno) y además ve TODOS los demás equipos del club en solo lectura, automáticamente; el superadmin tiene acceso total y además gestiona la lista de entrenadores; el formulario de estadísticas es una caja completa por cuarto (puntos de 1/2/3, rebotes, asistencias, robos, tapones, pérdidas, faltas, minutos); y el minutaje, por ahora, **solo se muestra el dato** -- sin alertas ni sugerencias de lesión todavía (se deja para una fase posterior si Mario lo pide).

### Añadido -- Roles y permisos (B-ROLES1)

- **Modelo de datos**: `S.cfg.coaches=[{id,name,role,teamsEdit,teamsView}]`, con `role` ∈ `entrenador` / `director_deportivo` / `superadmin`. Mientras la lista esté vacía (el caso de todos los clubes existentes hoy, incluido CBJ en producción), **nada cambia** -- el sistema de permisos está desactivado por completo y todo el mundo tiene acceso total, exactamente como ahora. Solo se activa el día que alguien (un superadmin) añade el primer entrenador a la lista.
- **Identificación por dispositivo**: al activarse los permisos, cada dispositivo pide una sola vez "¿quién eres?" (pantalla completa, elige tu nombre de la lista) y lo recuerda localmente (`cbj:currentcoachid`, no se sincroniza entre dispositivos -- cada móvil/tablet se identifica por su cuenta). Si el club cambia los permisos en remoto (por ejemplo te quitan acceso a un equipo), el dispositivo lo nota en el siguiente cambio de la nube y vuelve a comprobar tu acceso al momento.
- **Qué ve cada rol**: pantallas de Equipos, Stats y "Hoy" filtran a los equipos visibles de cada uno (`_canViewTeam`); si fuerzas la URL/navegación a un equipo al que no tienes acceso, `render()` te devuelve a Equipos con un aviso -- no hay forma de "colarse" navegando a mano.
- **Qué puede editar cada rol**: todo lo que modifica datos de un equipo concreto (pase de lista, plantilla, lesiones, partidos, eventos, partido en directo...) comprueba permiso de edición antes de guardar nada (`_requireEdit`/`_canEditTeam`) y avisa con un toast "🔒 ..." si se bloquea. Crear/eliminar/reordenar equipos son acciones de club completo, reservadas al superadmin (editar un equipo YA existente sí lo puede hacer su propio entrenador).
- **Gestión de entrenadores**: nueva sección "👥 Entrenadores y permisos" en Ajustes del club, visible para todos (para que cualquiera vea quién tiene acceso a qué) pero con los controles de añadir/editar/eliminar solo activos para el superadmin. Salvaguarda: nunca se puede guardar una lista no vacía sin al menos un superadmin dentro (para no dejar el club sin nadie que pueda gestionar permisos) -- sí se puede vaciar la lista entera para desactivar los permisos del todo.
- **Decisión de alcance, explícitamente acotada**: solo la nueva sección de gestión de entrenadores está restringida al superadmin -- el resto de la pantalla de Ajustes sigue abierta para todo el mundo igual que siempre, para no quitarle de golpe funcionalidad ya existente a ningún club que decida activar permisos. Si Mario quiere cerrar más secciones de Ajustes a roles concretos más adelante, es un cambio acotado sobre este mismo sistema.

### Añadido -- Estadísticas de partido sin seguimiento en directo (B-MANUALSTATS1)

- **Formulario por cuarto**: desde el detalle de un partido que no se sigue en directo, un botón abre una caja de estadísticas con una fila por jugador convocado y columnas para minutos, tiros de 1/2/3 (anotados/intentados), rebotes ofensivo/defensivo, asistencias, robos, tapones, pérdidas y faltas -- se guarda cuarto a cuarto (incluida alguna prórroga si hace falta) y avisa si los puntos sumados de la caja no coinciden con el marcador oficial de ese cuarto, para pillar errores de transcripción.
- **Integración con Stats sin tocar las pantallas existentes**: nueva función `_matchPlayerStats(m)` que, para un partido sin directo, reconstruye el mismo formato de datos que ya usa un partido SÍ seguido en directo -- así los partidos con estadísticas manuales aparecen automáticamente en los mismos sitios donde ya aparecían los partidos en directo (KPIs del equipo, tabla agregada de "Partidos" en Stats, exports a PDF/Excel), sin duplicar ni un cálculo.
- **Minutaje**: los minutos anotados a mano alimentan la columna de minutos media que ya existe en Stats, y además se añade una pequeña tabla de puntos/minutos por jugador directamente en el detalle del partido, para verlo de un vistazo justo al anotar. Tal como se acordó: solo se muestra el dato, sin alertas de riesgo de lesión por minutaje (fase futura si se pide).
- **Decisión de alcance, explícitamente acotada**: las estadísticas manuales NO se conectan a las pantallas que son específicas del seguimiento en directo (resumen de partido en vivo, mapa de tiros/shot chart) -- esas siguen dependiendo solo de `m.live`, tal cual estaban. Si Mario quiere ese mapa de tiros también para partidos sin directo más adelante, haría falta anotar también la posición de cada tiro, no solo el resultado.
- Guardado protegido igual que el resto de mutadores de equipo: solo quien tiene permiso de edición sobre ese equipo puede abrir el formulario o guardar un cuarto.

### Probado (jsdom)

- `tests/roles_permissions.test.js` (nuevo, 97 aserciones): estado por defecto sin permisos activados, un club de 4 entrenadores con los 3 roles y distintos alcances de equipos, identificación no encontrada, toasts de bloqueo, filtrado de las pantallas de Equipos/Stats/Hoy, redirección de `render()` al navegar a un equipo sin acceso, bloqueo de escritura en decenas de mutadores (asistencia, plantilla, lesiones, partidos, eventos, partido en directo), filtrado del selector de equipos al añadir actividad desde "Hoy", alta/edición/baja de entrenadores con sus salvaguardas, y ciclo de vida completo de la pantalla de identificación.
- `tests/manual_match_stats.test.js` (nuevo, 39 aserciones): estado vacío, apertura/relleno/guardado del formulario, aviso de puntos si no coincide con el marcador oficial, cuartos independientes que se suman bien, aparición en el detalle del partido (chips de cuarto completado + tabla de puntos/minutos) y en la tabla agregada/KPIs de Stats, bloqueo de permisos, y que un partido SÍ seguido en directo no ofrece el formulario manual.
- `tests/roles_and_manual_stats_integration.test.js` (nuevo, 15 aserciones): simulación realista de una semana con 3 equipos y 4 personas (2 entrenadores, 1 director deportivo, 1 superadmin) combinando AMBAS features a la vez -- un entrenador que intenta fisgonear/tocar el equipo de otro (bloqueado en pantalla y forzando `S.teamId` a mano), el director deportivo viendo en solo lectura el equipo de otro entrenador sin poder tocar su asistencia, el director deportivo anotando estadísticas manuales de su propio partido, el mismo intento de fisgoneo contra esas estadísticas, el superadmin viendo todos los equipos y esas mismas estadísticas ya integradas en Stats, y comprobación final de que vaciar la lista de entrenadores devuelve el acceso total a todo el mundo sin que quede ninguna restricción "pegada".
- Los guardas de permisos y los puntos clave de la integración entre ambas features están verificados con revert-sanity-check uno a uno (quitado el guarda/fix concreto, confirmado que fallan EXACTAMENTE las aserciones que lo comprueban, restaurado y reconfirmada la suite en verde).
- Suite completa: **1813/1813 OK** (más el mismo fallo preexistente y ajeno a todo esto, `matchDetail() en modo 'live' sin iniciar`), verificada contra la raíz y regenerada en `/test/`.
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.101` / `kortline-v3.0.0-dev.101` (raíz), regenerado también en `/test/`. Entregado solo a `/test/`, encima de todo lo anterior (hasta la auditoría de dev.100).

## [Sin publicar] · kortline-v3 · Auditoría exhaustiva, "Archivar temporada" y entrenamientos voluntarios/tecnificación (dev.100, 2026-10-31)

Trabajo largo pedido explícitamente por Mario tras entregar B-HOY4: *"quiero que cuando tengas esto perfecto, hagas un analisis exahutivo de la aplicacion que te lleve dos horas o asi con posible bugs de ahora, pruebas como entrenador real haz temporadas, haz para archivar temporadas y posibles mejoras, quiero añadir una posibilidad de tener entrenamientos voluntarios y tecnificaciones (...). Hazme todas las preguntas al principio y luego trabaja dos horas o mucho mucho tiempo"*.

Preguntas resueltas con `AskUserQuestion` antes de empezar a tocar código (las 4 que hacían falta): entrenamientos opcionales llevan un **contador aparte que nunca toca el % oficial**; se crean como un **evento suelto de un día, eligiendo equipo(s)** (mismo mecanismo que "entrenamiento sorpresa"); "archivar temporada" significa **congelar y empezar limpio**; y los bugs que saliera la auditoría se **arreglan ya en `/test/`, con sus tests** (en vez de solo reportarlos).

### Auditoría -- bugs encontrados y corregidos

Todos encontrados por patrón (comparando contra bugs ya arreglados en este mismo código: B-INJ6/B-DLS12/B-GUEST7), verificados a mano leyendo el código real antes de tocar nada (nunca solo confiando en el primer diagnóstico), y cada uno con su propio test que se comprobó **falla exactamente en lo esperado si se revierte el fix** antes de darlo por bueno.

- **B-INJ7 (crítico) -- `applyInjuryToSessions()` borraba lesiones antiguas ya cerradas al dar de alta una lesión nueva del mismo jugador.** La limpieza de marcas "fuera de rango" barría TODO el histórico del equipo sin distinguir a qué episodio de lesión pertenecía cada marca -- dar de alta una lesión nueva meses después (o mover la fecha de una activa) borraba en silencio el "justificado por lesión" ya archivado de un episodio anterior, que volvía a verse como "Presente" por defecto (ni `isInjured()` ni `injuryStart()` miran `injuryHistory`, así que nada lo recuperaba). Asistencia real corrompida sin que el entrenador tocara esas fechas. Fix: nuevo parámetro `prevStartDate` que acota la limpieza al tramo del propio episodio que se está editando.
- **B-ATT8 -- `_flushSess()`/`setAll()` escribían asistencia fantasma sobre puntuales.** El filtro "¿este jugador entrena hoy de verdad?" (nunca un puntual de partido, un puntual de entreno solo su día exacto) ya se aplicaba en todo lo que LEE, pero `_flushSess`/`setAll` (que SIGUE el lista/"Todos presentes") lo pasaban por alto -- ensuciaban Firestore con marcas incorrectas en cada pase de lista de cualquier equipo con puntuales. No se veía mal en pantalla (todo lo que lee ya filtraba), pero era un dato incorrecto real. Fix: nuevo helper `_attRosterFor(tid,date)` usado por ambas.
- **Convocatoria de evento sin filtro de temporada.** `_evtAutoSuggest`/`convRows`/`evtTogglePlayer` construían el % de asistencia que ayuda a sugerir convocados sin el filtro de "inicio de temporada" que ya usan Historial/Stats/exports. Aprovechado para centralizar la construcción de listas de sesiones en un único punto nuevo, `_teamSessionEntries(tid,opts)`, usado ya en 12 sitios distintos del código.
- **B-GUEST8 -- un puntual de entreno (attOnly) se podía colar en la convocatoria de un partido/evento.** `_evtAutoSuggest()` (que rellena la convocatoria en automático al crear un evento) no aplicaba el filtro "un puntual de ENTRENO nunca es convocable a un evento" que sí llevan el resto de funciones del mismo modal -- se colaba invisible en el propio modal (que sí filtra al listar, así que el entrenador nunca lo veía ni podía quitarlo), pero el texto real de WhatsApp de convocatoria (`buildEventoText`) lee la lista completa sin ese filtro, así que su nombre aparecía de verdad en el mensaje enviado al equipo. Encontrado durante la simulación de temporada completa (ver abajo). Fix: mismo filtro que el resto del modal.

### Simulación de temporada completa ("pruebas como entrenador real")

Nuevo `tests/season_simulation_full.test.js`: ~4 meses reales de un equipo (pretemporada + temporada regular con asistencia variada, dos episodios de lesión separados del mismo jugador para reconfirmar B-INJ7 en una línea de tiempo larga, un puntual de partido, un puntual de entreno reutilizado en días concretos, 3 partidos con estadísticas de caja reales, entrenamientos voluntarios de por medio, y llamadas reales a `cycleAtt`/`setAll`/`_flushSess`/`openJustModal`+`saveJust`/`applyInjuryToSessions`/`_evtAutoSuggest`) -- termina llamando a `hist()`, `buildWeeklyText()`, `_buildStatsCharts()` y `exportExcel()` sobre ese histórico real comprobando que no revientan y que no se cuela ningún NaN/undefined ni porcentaje fuera de `[0,100]`.

### Añadido -- "Archivar temporada" (B-SEASON2)

- **`archiveSeason(label,endDate)`**: congela la temporada actual (guarda una "foto" con su label y rango de fechas en `S.cfg.seasons`) y empuja `S.cfg.seasonStart` al día siguiente -- usa el ÚNICO mecanismo que ya existía (`_isDateInSeason`, del que dependen absolutamente todos los agregados de temporada) para que %/riesgo FEB/gráficas/exports empiecen limpios desde ahí, sin tener que tocar ni un solo cálculo más. **No mueve ni borra ningún entrenamiento ni partido real** -- Historial sigue mostrándolo todo exactamente igual que siempre, tal y como ya pasaba con la pretemporada (B-SEASON1).
- **`deleteArchivedSeason(id)`**: por si una temporada se archiva con la fecha o el nombre equivocados -- quita solo la etiqueta, nunca toca los entrenamientos/partidos reales de esas fechas.
- **UI en Ajustes del club** ("🗂 Temporadas"): botón "📦 Archivar temporada actual" (con su propio modal de confirmación, pide nombre y fecha de fin) y listado de temporadas ya archivadas con su rango de fechas y un botón para corregir un archivado hecho por error.

### Añadido -- Entrenamientos voluntarios y tecnificaciones (B-VOLTECH1)

Decisión de arquitectura clave: reutilizar EXACTAMENTE el mismo almacén (`S.sessions`) y TODA la lógica de pase de lista ya existente (`cycleAtt`, `setAll`, `_flushSess`, notas, ejercicios, foto...) sin tocar ni una línea de esa parte -- la más sensible de toda la app -- distinguiendo solo con un nuevo campo `_optType:"voluntario"|"tecnificacion"` en la propia sesión. La exclusión de estas sesiones de todos los agregados oficiales se centraliza en un único punto, `_teamSessionEntries()`, en vez de tener que acordarse de excluirlas en cada cálculo por separado (se descartó a propósito una alternativa con un almacén paralelo -- habría obligado a tocar los mutadores de asistencia, justo lo que Mario no quiere arriesgar).

- **Creación**: dos nuevas opciones en "Añadir actividad" (FAB de "Hoy") -- Entrenamiento voluntario 🙋 y Tecnificación 🎯 -- con selector de equipo(s) EN MÚLTIPLE (una tecnificación suele juntar varias categorías el mismo día), igual que pidió Mario. Salvaguarda: nunca convierte en voluntario/tecnificación un entrenamiento que ya tenía asistencia real tomada hoy (evita cambiar en silencio el significado de datos ya guardados).
- **Pase de lista**: exactamente igual que cualquier entrenamiento (presente/ausente/tarde/justificado), con un aviso morado claro en la pantalla de "Pase de Lista" de que las ausencias ahí no cuentan para el % oficial.
- **Contador aparte** (`_optionalAttCount(p,tid)`): cuenta SOLO marcas explícitas de "presente"/"tarde" (nunca el "presente por defecto" que sí aplica a un entreno oficial obligatorio, para que una sesión opcional creada pero nunca pasada no cuente como "asistieron todos" por defecto). Se ve como una insignia 🙋 junto al nombre de cada jugador en la Plantilla.
- **Visibilidad**: la tarjeta de "Hoy" distingue 🙋 VOLUNTARIO / 🎯 TECNIFICACIÓN de un 🏋️ ENTRENAMIENTO normal de un vistazo; Historial tiene su propio bloque separado "🙋 Voluntarios / tecnificación", claramente distinto del listado oficial de arriba.

### Probado (jsdom)

- Nuevos archivos de test: `injury_new_episode_wipes_old_bug.test.js` (8), `att_roster_filter_bug.test.js` (6), `evt_autosuggest_optional_sessions.test.js` (2), `evt_autosuggest_excludes_attonly_guest.test.js` (3), `season_simulation_full.test.js` (27), `archive_season.test.js` (21), `voluntary_trainings.test.js` (13).
- Los 4 bugs (B-INJ7, B-ATT8, seasonStart en convocatoria, B-GUEST8) y la salvaguarda de B-VOLTECH1 están verificados con revert-sanity-check uno a uno: revertido el fix concreto, confirmado que fallan EXACTAMENTE las aserciones que lo comprueban (ninguna más, ninguna menos), y restaurado antes de seguir.
- Suite completa: **1662/1662 OK** (más el mismo fallo preexistente y ajeno a todo esto -- `match_mode_and_attendance.test.js`), verificada contra la raíz y contra `test/index.html` regenerado con `KORTLINE_TEST_INDEX`.
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.100` / `kortline-v3.0.0-dev.100` (raíz), regenerado también en `/test/`. Entregado solo a `/test/`, encima de todo lo anterior (hasta B-HOY4, dev.99).

## [Sin publicar] · kortline-v3 · Retoques de color y cumpleaños navegados en "Hoy" (B-HOY4, dev.99, 2026-10-31)

Proceso ligero (ajustes visuales + generalizar una función de solo lectura ya existente). Mario, probando B-HOY3 recién entregado: *"Viendo hoy queda muy flojo y en los demas destaca mucho, sería mejor que HOY destacase con el naranja y poner un azul que sea mas discreto que s enote que estas en otro día en azul para otros dias no poner hoy aunbque estes en la paantalla solo el día. Quiero que se vean los cumpoleaños tambien de manera que salgan igual"*.

### Modificado
- **Píldora de navegación ("Viendo hoy" / fecha)**: invertido el esquema de color. **HOY** ahora se destaca con una píldora en naranja (el color de marca, el mismo que se usa para destacar en el resto de la app); cualquier otro día usa un azul deliberadamente discreto (`#60a5fa`) y nunca lleva la palabra "Hoy" -- solo la fecha, tal como pidió Mario. Mismo criterio aplicado también al subtítulo del header (la fecha bajo el nombre del club) y al contador "N HOY" de la esquina (fondo azul en vez de naranja cuando no se está viendo hoy).
- **`_birthdaysOnDate(dateStr)`** (nueva, generaliza la antigua `_todaysBirthdays()`, que se queda como wrapper fino de `_birthdaysOnDate(td())` para no romper nada): el banner de cumpleaños de la pantalla "Hoy" pasa a mirar el día que se está viendo, no siempre el día real de hoy -- pedido explícito de Mario ("quiero que se vean los cumpleaños tambien"). Si se navega a un día pasado que fue el cumpleaños de alguien, el banner sigue apareciendo, con una redacción distinta para no confundir con hoy real ("Cumplió X años ese día" / "Fue su cumpleaños ese día" en vez de "¡Hoy cumple...!"). `playerBirthdayAge(p,refDate)` acepta ahora un día de referencia opcional (por defecto sigue siendo `td()`, así que la llamada ya existente en el pase de lista -- cumpleaños del día real -- no cambia).

### Probado (jsdom)
- `tests/hoy_day_navigation.test.js` ampliado a 37 aserciones (antes 32): la píldora de navegación muestra "HOY" solo viendo hoy real; usa el azul discreto (`#60a5fa`) y nunca la palabra "Hoy" en cualquier otro día; el cumpleaños de un día pasado navegado aparece con la redacción en pasado; el cumpleaños de hoy real sigue con la redacción de siempre; un cumpleaños que NO es del día que se está viendo (ni hoy ni el navegado) no aparece en ningún lado.
- Revert-sanity-check: forzado `_birthdaysOnDate` a ignorar su argumento y mirar siempre `td()` (como antes de este cambio) → fallan exactamente las 2 aserciones que comprueban que el cumpleaños navegado aparece y con la redacción en pasado; las otras 35 siguen en verde; restaurado el fix y reconfirmado.
- Suite completa: **1582/1582 OK** (los 1577 de antes + las 5 aserciones nuevas; más el mismo fallo preexistente y ajeno a todo esto), verificada contra la raíz (dev.99) y contra `test/index.html` regenerado con `KORTLINE_TEST_INDEX`.
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.99` / `kortline-v3.0.0-dev.99` (raíz), regenerado también en `/test/`. Entregado solo a `/test/`, encima de B-HOY3 (dev.98) y todo lo anterior.

## [Sin publicar] · kortline-v3 · Navegación de días en "Hoy" (B-HOY3, dev.98, 2026-10-31)

Proceso completo (toca la pantalla principal de la app y el estado de navegación compartido `S.navStack`). Mario: *"antes de subir esto me gustarñia en lo de el día de hoy en esa pestaña poder ir para adelante y hacias atras, sobretodo me importa hacia atras para comprobar que todos los entrenaientos han sido pasado lista. Oea lo importante es hoy y tiene que aparecer siempre lo primero pero que puedas ir dias atraws y no se si conviene días adelante"*.

Confirmado con `AskUserQuestion` el único punto que el propio Mario marcó como dudoso (el límite hacia adelante): **"Topar en hoy (recomendado)"** -- se puede retroceder sin límite, pero nunca avanzar más allá del día real de hoy (un día futuro no tiene nada que comprobar todavía: nadie ha pasado lista ni se ha jugado el partido). "Hoy" sigue siendo siempre lo primero que se ve al entrar: el día navegado nunca se guarda como preferencia -- se resetea solo al tocar el icono "Hoy" de la barra inferior.

### Añadido
- **Fila de navegación `‹ Viendo hoy / <fecha> ›`** encima del contenido de la pantalla "Hoy": `‹` retrocede un día (sin límite), `›` avanza un día pero se deshabilita visualmente en el propio día de hoy, y aparece un botón "Hoy" de acceso directo en cuanto se está viendo cualquier otro día.
- **`S.hoyDate`** (nuevo campo de estado, `null` por defecto = hoy): guarda el día que se está viendo en la pantalla "Hoy". Se incluye en la pila de `navTo()`/`navBack()` como cualquier otro campo de estado de pantalla (si se navega a otra pantalla y se vuelve atrás, se recupera el día exacto que se estaba viendo).
- **`_hoyShiftDay(delta)`**: desplaza `S.hoyDate` un día hacia adelante/atrás, topando en `null` (hoy) si el resultado sería un día futuro.
- **`_hoyGoToday()`**: resetea `S.hoyDate` a `null` directamente, para el botón "Hoy" de acceso rápido.
- **`_weekdayIdxForDate(dateStr)`**: igual que la ya existente `todayIdx()` pero para una fecha cualquiera -- necesaria para que, al navegar a un día distinto, se siga consultando el horario semanal fijo de ESE día, no siempre el de hoy.

### Modificado
- **`navRoot(screen)`**: al navegar a `'hoy'` (icono de la barra inferior) resetea `S.hoyDate` a `null` siempre, aunque se hubiera quedado navegando por otro día -- "hoy" es el sitio por defecto, nunca donde te quedaste la última vez.
- **`hoy()`**: todo lo que depende del día concreto (horario del día, asistencia, partidos de ese día, y los botones "Pasar lista"/"Editar lista"/📤 Compartir de cada tarjeta) pasa a usar el día que se está viendo en vez de estar fijado siempre al día real de hoy -- corrección crítica: antes esos botones llevaban siempre `date:td()` (hoy real), así que navegar a un día pasado y tocar "Pasar lista" habría tocado silenciosamente la asistencia de HOY en vez de la del día que se estaba viendo. Lo que solo tiene sentido mirando el día real (el aviso de "próximo entrenamiento"/"toca pasar lista ahora", el banner de cumpleaños de hoy, y el botón "+" de actividad sorpresa, cuyo propio texto dice "hoy") se oculta en cualquier día que no sea hoy. El mensaje de "sin actividad" y el contador "N HOY" del header también distinguen si se está viendo hoy o no.

### Probado (jsdom)
- `tests/hoy_day_navigation.test.js` (nuevo, 32 aserciones): vista por defecto = hoy; `_hoyShiftDay(-1)` muestra el entrenamiento/horario de ayer y no el de hoy; se puede retroceder más de un día sin límite; avanzar desde un día pasado vuelve correctamente hacia hoy; tope confirmado -- avanzar desde hoy (una o varias veces) no mueve nada; el botón › aparece `disabled` solo viendo hoy; `_hoyGoToday()` resetea desde cualquier punto; los botones "Pasar/Editar lista" y 📤 Compartir de un día pasado navegan con la fecha de ESE día, nunca con la de hoy real; el aviso de "próximo entrenamiento", el banner de cumpleaños y el botón "+" desaparecen en cualquier día que no sea hoy (con sus controles confirmando que SÍ aparecen viendo hoy); `navRoot('hoy')` resetea siempre `S.hoyDate`; `navTo()`/`navBack()` conservan y restauran correctamente el día navegado al ir a otra pantalla y volver.
- Revert-sanity-check: forzado `S.hoyDate=next` sin el tope en `_hoyShiftDay` (quitando el `(next>=td())?null:next`) → fallan exactamente las 4 aserciones del tope hacia adelante (llegar a null al alcanzar hoy, no superar hoy avanzando una vez, no superarlo avanzando varias veces, botón › sin `disabled`), las otras 28 siguen en verde; restaurado el fix y reconfirmado el patrón exacto antes de seguir.
- Suite completa: **1577/1577 OK** (los 1545 de antes + las 32 nuevas de este test; más el mismo fallo preexistente y ajeno a todo esto -- `match_mode_and_attendance.test.js`, pendiente de revisar aparte), verificada contra la raíz (dev.98) y contra `test/index.html` regenerado con `KORTLINE_TEST_INDEX`.
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.98` / `kortline-v3.0.0-dev.98` (raíz), regenerado también en `/test/` (sin Analytics, como ya quedó decidido). Entregado solo a `/test/` -- junto con B-DLS11 (dev.95), B-INJ6 (dev.96), B-DLS12 (dev.97) y la fusión de Analytics, que ya estaban listos para subir y Mario pidió incluir este cambio antes de hacerlo ("antes de subir esto").

## [Sin publicar] · kortline-v3 · Fusión con Google Analytics (añadido en otro chat) + fix del harness de tests (2026-10-30)

Mario avisó: *"Revisa el repositorio de producción porque le hemos metido en otro chat Google Analytics y me imagino que tendrás que tenerlo en cuenta"*. En otro chat se había subido ya a la raíz de producción (commits `1cce0b2`/`ca33be2`, sin pasar por `/test/`): el SDK `firebase-analytics-compat.js`, `measurementId` en `FIREBASE_CONFIG`, un `firebase.analytics()` dentro de un try/catch en `_fbInit()`, y en `sw.js` un paso directo (sin cachear) para peticiones a `google-analytics.com`/`googletagmanager.com`. Sin ningún `logEvent` propio en ningún sitio -- solo telemetría automática de Google, nada de los datos reales del club (jugadores, asistencia, estadísticas) sale de Firestore por esto.

Revisado antes de fusionar nada: ese cambio traía dos descuidos (ninguno rompía nada, ambos confirmados con Mario antes de tocarlos): el script de `firebase-firestore-compat.js` quedó duplicado (se cargaba dos veces), y `FIREBASE_CONFIG` tenía la clave `appId` repetida con el mismo valor (JS se queda con la última, así que funcionaba, pero era un descuido de copia/pega al insertar las líneas nuevas de Analytics).

### Corregido
- **Duplicados de Analytics limpiados**: un solo `<script src=...firebase-firestore-compat.js>`, una sola clave `appId` en `FIREBASE_CONFIG`. Cero cambio de comportamiento (los valores eran idénticos).
- **`tests/harness.js` -- bug real y grave, descubierto al intentar correr la suite sobre el `index.html` ya con Analytics**: `loadApp()` se quedaba colgado y acababa reventando Node por memoria (OOM) en TODOS los tests, mockeados o no. Causa: a diferencia de `firebase-app/auth/firestore-compat.js` (que bajo jsdom solo se registran en `window.firebase` sin hacer nada más), `firebase-analytics-compat.js` SÍ arranca actividad real en segundo plano en cuanto se ejecuta (inyecta y corre `gtag.js`), y eso bajo jsdom se queda colgado sin salir nunca. Como el script real de Analytics se carga siempre (ni siquiera `loadApp({firebase})` lo quitaba -- eso solo afecta a las 3 etiquetas de `REAL_FIREBASE_SCRIPT_TAGS`), cualquier test que cargara la app -- es decir, la suite entera -- se habría roto a partir de ahora. Fix: `harness.js` quita SIEMPRE la etiqueta `<script>` de Analytics antes de construir el DOM (nueva constante `ANALYTICS_SCRIPT_TAG`, independiente de `opts.firebase`) -- `firebase.analytics()` en `_fbInit()` ya tiene su propio try/catch en el código real, así que sin el script simplemente no hace nada, exactamente como se espera en un test.
- **`scripts/build-test-deploy.sh`**: nuevo paso 4 que quita Analytics (script, `measurementId`, la llamada de inicialización) al regenerar `/test/` -- decisión explícita de Mario (ver pregunta de abajo) para que las pruebas no mezclen datos con las métricas reales del club. `appId` se queda (es el mismo proyecto Firebase, solo cambia `CLUB_ID`).
- **`scripts/.gitignore`**: faltaba (ver entrada de abajo, dev.97) -- creado para que `scripts/backups/` nunca pueda subirse al repo.

Confirmado con `AskUserQuestion` (3 preguntas): limpiar los duplicados de Analytics (sí, recomendado), incluir Analytics en `/test/` (no, recomendado -- así no se mezclan métricas de pruebas con las reales), y seguir ya con la promoción a producción de dev.95+96+97 por encima de este nuevo `index.html` con Analytics (sí).

### Probado (jsdom)
- Suite completa: **1545/1545 OK** (más el mismo fallo preexistente y ajeno a todo este trabajo -- `match_mode_and_attendance.test.js`, confirmado que también falla contra el `index.html` sin tocar de producción, pendiente de revisar aparte), verificada contra la raíz (con Analytics) y contra `test/index.html` (sin Analytics) con `KORTLINE_TEST_INDEX`. Antes del fix de `harness.js`, la suite colgaba/OOMeaba en el primer test, sin excepción.
- `APP_VERSION`/`CACHE_VERSION` en la raíz: `3.0.0-dev.97` (ya incluye B-DLS11/B-INJ6/B-DLS12, ver entradas de abajo) + Analytics. `/test/` regenerado con el mismo dev.97 pero sin Analytics.

## [Sin publicar] · kortline-v3 · Quitar a un jugador de una sesión de ejercicio ya terminada (B-DLS12, dev.97, 2026-10-19)

Proceso completo (toca el almacenamiento real de una sesión de "Ejercicio en vivo" ya guardada en Firestore). Mario reportó: *"En la sesión infantil masculino del 19 de Pichi te he añadido un puntual pero no puedo quitarlo Kilian Pérez quítamelo tú desde la base de datos y hay que hacer algo para que si pasa eso se pueda borrar"*.

Investigado leyendo el código real antes de tocar nada: un jugador puntual añadido a un ejercicio en vivo (Contraataque de 11, Pichi, etc.) solo se podía quitar con el botón ✕ de `_dlsRemoveTemp()` -- pero ese botón vive ÚNICAMENTE en la pantalla de **configuración**, antes de arrancar el ejercicio (`openDlsSetupModal`). En cuanto la sesión se guarda (en curso o terminada), ese botón desaparece y no hay ningún otro sitio en toda la app para corregir un jugador añadido por error -- ni puntual, ni de plantilla fija. Por eso la única forma de arreglar la sesión ya guardada de Mario era tocar Firestore directamente.

### Añadido
- **Columna "✕" en el resumen de una sesión ya TERMINADA** (`_dlsRenderSessionSummary`): un botón por jugador que lo quita de esa sesión concreta -- de `players`, de `stats` y de cualquier entrada suelta en `log` que lo mencionara. El resto de la sesión (los demás jugadores, duración, marcador...) no se toca. Mismo criterio que el botón ya existente "🗑 Borrar esta sesión" (solo aparece si `status==="finished"`, para no interferir con una sesión en curso) y mismo patrón de confirmación (`_confirm`, nombrando al jugador concreto) antes de ejecutar el borrado de verdad.
- **`_dlsConfirmRemovePlayer(drillId,sessionId,pid)`** / **`_dlsRemovePlayerFromSession(drillId,sessionId,pid)`**: funciones nuevas que implementan lo anterior; tras quitar al jugador, el propio resumen se vuelve a abrir solo, ya actualizado, para que se vea al momento que ha desaparecido.

### Pendiente: arreglo puntual fuera de la app, en Firestore
- Para quitar ya mismo a **Kilian Pérez** de la sesión de "Pichi" del equipo Infantil Masculino del 19/10/2026 (dato real ya guardado en `clubs/cbjaca`, de antes de que existiera el botón ✕ de arriba), se entrega un script nuevo de un solo uso (`scripts/remove-drilllive-temp-player.js`): modo búsqueda de solo lectura primero (para confirmar a simple vista el id exacto de la sesión y del jugador), y solo con esos ids exactos + confirmación explícita se borra, con copia de seguridad del documento antes/después. Siguiendo el mismo criterio que el resto de scripts de este repo que tocan Firestore (`backup-club.js`, `replace-test-with-prod.js`...), el PIN del club se escribe SOLO en la propia terminal de Mario (variable de entorno `CLUB_PIN`) y es él quien lo ejecuta -- nunca se ha pasado ni se pasará por este chat. Pendiente de que Mario lo corra.

### Probado (jsdom)
- `tests/dls_remove_player_from_session.test.js` (nuevo, 17 aserciones): el botón no aparece en una sesión en curso; sí aparece uno por jugador (incluido el puntual) en una sesión terminada; pide confirmación nombrando al jugador; cancelar no toca nada; confirmar quita al jugador de `players`/`stats`/`log` sin afectar a los demás jugadores de esa sesión NI a otras sesiones distintas del mismo ejercicio; el resumen se refresca solo tras quitar.
- Revert-sanity-check: forzado `canRemovePlayers=false` → falla exactamente 1 aserción esperada ("hay un botón de quitar por cada jugador"), las demás siguen en verde porque las funciones de borrado no dependen de ese gate visual; restaurado y reconfirmado.
- Suite completa: **1545/1545 OK** (más 1 fallo preexistente y ajeno a este cambio -- `match_mode_and_attendance.test.js`, falla igual contra el `index.html` sin tocar de `main`, pendiente de revisar aparte), verificada contra la raíz y contra `test/index.html` con `KORTLINE_TEST_INDEX`.
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.97` / `kortline-v3.0.0-dev.97` (raíz), regenerado también en `/test/`. Entregado solo a `/test/` -- pendiente de que Mario lo pruebe antes de promocionarlo a producción, junto con B-DLS11 (dev.95) y B-INJ6 (dev.96, ver más abajo) que seguían pendientes de subir.

## [Sin publicar] · kortline-v3 · Bug de datos: dar de alta una lesión pisaba la asistencia real ya marcada (B-INJ6, dev.96, 2026-10-16)

Proceso completo (toca la lógica de backfill de asistencia que se dispara al crear, editar o dar el alta de una lesión -- integridad de datos reales de asistencia). Mario reportó: *"Revisa en la aplicacion se debió de dar de alta a unas jugadores de una lesio y asistieron al entrenamiento y pone asistido y salen comon justificado y com si no huibieran ido es un bug"*.

Confirmado el bug leyendo el código directamente (sin subagente, dado que es un bug de integridad de datos reales de jugadoras menores): `applyInjuryToSessions(tid,pid,startDate,endDate,noteText)` -- la función que rellena hacia atrás "justificado por lesión" en todas las sesiones dentro del rango de fechas de una lesión -- **pisaba SIEMPRE** el valor de cada día dentro del rango con `"excused"` + motivo `"injury"`, sin mirar primero si ese día ya tenía una marca EXPLÍCITA distinta (p.ej. `"present"` porque la jugadora sí fue a entrenar, aunque estuviera de baja ese mismo periodo -- lesiones leves, entrenamiento adaptado, etc.). Se dispara en tres sitios: `saveInjury()` (al crear una lesión nueva o editar una existente) y `confirmInjuryRecovery()` (al dar el alta médica) -- las tres llamadas comparten la misma función y por tanto el mismo bug.

Verificado directamente, función por función (no solo vía subagente), que el resto de la lógica de asistencia relacionada SÍ hacía bien esta comprobación y no tenía el mismo problema: `cycleAtt()` (tocar el estado a mano en el pase de lista) y `_flushSess()` (auto-justificar al confirmar una sesión) solo auto-marcan cuando el día no tiene YA un valor explícito (`if(!sess[pid])`/`if(!cur)`); y `_effAttState()` (usado en Historial/Stats/exports/WhatsApp para contar asistencia) solo cae a "lesionado=justificado" cuando `v===undefined`, es decir, cuando tampoco hay marca explícita. `applyInjuryToSessions()` era la única pieza que no respetaba esa misma regla.

### Corregido
- **`applyInjuryToSessions()`:** ahora, dentro del rango de fechas de la lesión, solo escribe `"excused"`+`"injury"` en un día si ese día no tiene ya ningún valor (`sess[pid]===undefined`), **o** si el valor que tiene es el propio auto-marcado de ESTA MISMA lesión (`"excused"` con motivo `"injury"` -- para poder seguir refrescando la nota si se edita la lesión después). Nunca pisa `"present"`, `"late"`, `"absent"`, ni un `"excused"` con otro motivo de justificación (p.ej. `"personal"`). La limpieza de marcas de lesión que quedan fuera de rango al editar la fecha (parte 1 de la función) no cambia -- sigue intacta.

### Probado (jsdom)
- `tests/injury_backfill_overwrite_bug.test.js` (nuevo, 17 aserciones): día con `"present"` explícito dentro del rango no se pisa ni al crear la lesión, ni al editarla, ni al dar el alta; día con `"late"`/`"absent"` explícito tampoco se pisa; día ya `"excused"` por otro motivo (`"personal"`) mantiene su propio motivo; día SIN marca explícita sigue backfilleándose igual que siempre (sin regresión); el propio auto-marcado de la lesión SÍ puede actualizar su nota al editar; el jugador sano de control nunca se ve afectado.
- Revert-sanity-check: forzado `safeToOverwrite=true` (la condición vieja/con bug) → fallan exactamente las 11 aserciones que comprueban que NO se pisa un día explícito y ninguna otra; restaurado el fix y reconfirmado el patrón exacto antes de seguir.
- Suite completa: **1545/1545 OK** (más el mismo fallo preexistente y ajeno, ver entrada de arriba), verificada contra la raíz y contra `test/index.html` con `KORTLINE_TEST_INDEX`.
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.96` en el momento de este fix -- superado después por dev.97 (ver entrada de arriba), que incluye este mismo cambio.

### ⚠️ Aviso importante: datos ya afectados en producción
Este fix corrige el código para que **a partir de ahora** no vuelva a pasar. Pero no puede "deshacer" solo las sesiones de producción donde esto ya ocurrió: una vez que un día real de asistencia (`"present"`/`"late"`/etc.) quedó sobreescrito a `"excused"`+`"injury"`, ese dato ya no se puede distinguir en el almacenamiento de una justificación por lesión genuina -- ambas se ven exactamente igual. Si Mario recuerda jugadoras/fechas concretas donde esto pasó (asistieron a entrenar estando de baja y ahora salen como justificadas), lo correcto es corregir esas sesiones a mano, un día cada vez, desde el pase de lista de esa fecha (tocando el estado hasta que vuelva a "Presente"/"Tarde"). No se ha tocado ningún dato de producción desde aquí.

## [Sin publicar] · kortline-v3 · Contraataque de 11: asistencia del día, total combinado, orden consistente y arrastre más claro (B-DLS11, dev.95, 2026-10-08)

Proceso completo (toca la lógica compartida del pase de lista y la pantalla en vivo de un ejercicio). Mario, cuatro mejoras sobre "Contraataque de 11" en el mismo mensaje: *"si se añade contraataque de 11 a un entrenamiento debe de usar las personas disponibles en ese entrenamiento. Y además si se ha hecho más de un ejercicio de contraataque de 11 poder ver las estadisticas totales del entrenamiento como en lo de equipo pero solo de ese entrenamiento (porque normalmente hago 2 contraataques de 11 y quiero ver el total, y asi). Luego, el orden de los jugadores dentro del contraataque de 11, tiene que salir igual de ordenado en la pantalla primera y en la pantalla de las estadisticas cuando vas a apuntar una estadistica, sino no tiene sentido ordenarlo. Y quiero que sea más fácil ordenad a los jugadores, que ahora se mueven todos raro de cara al usuario si no se explica o se entiende"*.

Investigado antes de preguntar (con un subagente de investigación dedicado a leer el código, no a implementar): el orden de jugadores YA era por dentro el mismo array (`b.players`) en la configuración y en la captura en vivo -- la sensación de "no coincide" venía de que la configuración es una LISTA vertical (una fila por jugador) y la pantalla en vivo era una REJILLA de varias tarjetas por fila, que además se reflowea entera en cada movimiento al arrastrar.

Confirmado con `AskUserQuestion` (3 preguntas):
1. Jugadores disponibles: **"Premarcar solo presentes, pero mostrar a todos"** -- de entrada solo salen marcados (✓) los presentes/con tarde de ese entrenamiento; el resto se sigue viendo en la lista, sin marcar, por si hay que añadir a alguien a mano.
2. Total del día: **"Dentro del propio día"** -- al abrir el resultado de un entrenamiento con 2+ sesiones terminadas de Contraataque de 11, aparece "Total combinado de hoy" además de poder ver cada sesión suelta.
3. Pantalla en vivo: **"Lista vertical, igual que la configuración"** -- mismo formato de fila (`.conv-row`) que la pantalla donde se eligen/ordenan jugadores antes de empezar.

### Añadido
- **`_attEffectiveState(p,tid,date)`:** extraída de `att()` (antes vivía ahí como función local) -- el mismo cálculo de "¿qué estado tiene este jugador hoy, aunque nadie lo haya tocado todavía?" (presente por defecto, o justificado automático si está lesionado esa fecha), ahora reutilizable. `att()` llama a esta misma función -- cero cambio de comportamiento ahí, es un refactor puro.
- **`openDlsSetupModal()`** premarca ahora solo a quien conste presente o con tarde ese entrenamiento (vía `_attEffectiveState`) -- antes premarcaba a toda la plantilla activa sin mirar la asistencia del día. Quien no conste disponible se sigue mostrando en la lista, sin marcar.
- **Total combinado del día** en `_dlsOpenDaySessionsList()` (el selector que ya aparecía cuando el mismo ejercicio se repite el mismo día): si es "Contraataque de 11" y hay 2+ sesiones terminadas hoy, se añade "Total combinado de hoy" reutilizando tal cual el mismo agregado que ya existía para todo el histórico (`_dlsAggregateB11Html`, B-DLS10) pero alimentado solo con las sesiones de ese día -- mismo componente, nada nuevo que mantener. Solo para Contraataque de 11 (en "Final de partido" sumar marcadores de mini-partidos distintos no tiene el mismo sentido, y Mario no lo pidió para ese tipo).

### Modificado
- **`_dlsLiveCardsHtml()`** y el contenedor `#dls-live-grid`: pasan de una rejilla multi-columna (`display:grid;grid-template-columns:repeat(auto-fill,...)`) a la misma lista vertical de una fila por jugador (`.conv-row`) que ya usa la pantalla de configuración -- de un vistazo se ve que es exactamente el mismo orden, y arrastrar para reordenar se comporta igual en las dos pantallas (ya no se reparte en columnas).
- **`_dlsDragPointerMove()`:** tras cada repintado durante el arrastre (que reconstruye el contenedor entero con `innerHTML=`, destruyendo el nodo marcado), se vuelve a aplicar la clase `.dls-dragging` al nodo nuevo que corresponde al mismo jugador -- antes se perdía en el primer movimiento y, durante casi todo el gesto, ninguna fila quedaba marcada como "la que se mueve", dando la sensación de que todo se reordenaba solo en vez de que se estuviera arrastrando una fila concreta.

### Probado (jsdom)
- `tests/dls11_attendance_and_daytotal.test.js` (nuevo, 31 aserciones): premarcado por asistencia (presente/tarde premarcados, ausente/lesionado-sin-marcar no, los 4 siguen visibles, se puede seguir marcando a mano, y sin asistencia tocada todavía se premarca a todos como antes -- sin regresión); total combinado del día (suma real de dos sesiones para el mismo jugador, sigue listando las sesiones sueltas, con 1 sola sesión sigue yendo directo al resumen, "Final de partido" NO ofrece total); pantalla en vivo como lista vertical (`.conv-row`, ya no `display:grid`) y persistencia de `.dls-dragging` durante todo el arrastre (simulando el gesto con un mock de `elementFromPoint`, igual que permite la lógica ya extraída de B-DLS9).
- Revert-sanity-check (tres roturas independientes, cada una restaurada y reconfirmada): quitado el filtro de asistencia en `openDlsSetupModal` → fallan exactamente las 5 aserciones de premarcado esperadas; quitada la condición `type==="b11"` del total del día → falla exactamente 1 aserción esperada ("Final de partido" sí mostraba total); quitada la reaplicación de `.dls-dragging` tras repintar → falla exactamente 1 aserción esperada. Nada más se rompe en ninguno de los tres casos.
- Suite completa: **1530/1530 OK** (1499 ya existentes + 31 nuevas), verificada contra la raíz y contra `test/index.html` con `KORTLINE_TEST_INDEX`.
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.95` / `kortline-v3.0.0-dev.95` (raíz), regenerado también en `/test/`. Entregado solo a `/test/`, pendiente de que Mario lo pruebe en un entrenamiento real antes de promocionarlo a producción.

## [Publicado] · kortline-v3 · Promoción a producción: lote dev.90→dev.94 (2026-10-07)

Mario, tras probar el tutorial guiado en `/test/`: *"aprobado vamos a subirlo a pro"*.

**Funciones incluidas en este lote** (las cinco, ya documentadas en sus propias entradas más abajo -- van juntas porque todas viven en el mismo `index.html` y nunca se habían promocionado por separado):
- **B-MATCHPDF1** (dev.90): PDF de estadísticas del partido + arreglo real del botón "Copiar stats".
- **B-MATCHPDF2 / B-COPYFIX1** (dev.91): PDF más compacto (cabe en una página) + el mismo arreglo de "Copiar" aplicado a los otros 3 botones de copiar de la app.
- **B-RIVALREB1 / B-LIVEFLOAT1** (dev.92): rebote ofensivo del rival siempre registrable desde los botones R.Ofen/R.Def + panel flotante del reloj (play/pause + tiempo muerto) en el partido en vivo.
- **B-RIVALREB2** (dev.93): la opción "Fue del rival" del rebote pasa de tarjeta a barra destacada, a juego con el patrón ya existente de "Rebote del rival".
- **B-TOUR1** (dev.94): tutorial guiado con datos de prueba en memoria -- recorre las 8 pantallas básicas de la app, arranca solo para un club nuevo o se repite desde Ajustes.

### Entregado para producción (2026-10-07)
La raíz ya estaba en `dev.94`/`CLUB_ID="cbjaca"` con la suite completa en verde (**1499/1499**, verificado una última vez justo antes de esta entrega). Se entregan `index.html`/`sw.js` listos para subir a la **RAÍZ** del repo en GitHub (no a `/test/`) -- reemplazando los que usa de verdad el club (que estaban en dev.89, el último lote promocionado). Pendiente de que Mario confirme haber subido esos dos archivos a la raíz vía la interfaz web de GitHub.
- `APP_VERSION`/`CACHE_VERSION` en la entrega de producción: `3.0.0-dev.94` / `kortline-v3.0.0-dev.94`.
- `/test/` se queda, de momento, en esta misma versión (`kortline-v3-test-dev.94`) -- quedará por delante de producción otra vez en cuanto se empiece a probar la siguiente función nueva ahí.

## [Sin publicar] · kortline-v3 · Tutorial guiado en la app con datos de prueba (B-TOUR1, dev.94, 2026-10-07)

Proceso completo (primer-run global + toca `save()`/listeners de Firestore). Mario, tras pedir primero un manual de usuario completo (entregado por separado como documento), pidió también: *"despues de esto haremos un tutorial en la aplicacion para la primera vez que se abra y para que este en el menu de configuracion explicando lo basico pero de toda la aplicacion"*. Al pedir pensar cómo hacerlo visual: *"piensa como hacer lo otro que te he dicho para la aplicacion que se visual, busca ejemplos. Es un tutorial que visita la apliacion enseñando cada opcion y un poco lo que se peude hacer. Importantisimo que debe tener datos de prueba al principio porque un club no tendra [datos reales]"*.

Investigado antes de construir: comparadas tres librerías de tour guiado -- Intro.js (gratis solo para uso no comercial, descartada por ser la app de un club real), Shepherd.js (más pesada, depende de Floating UI) y **Driver.js** (MIT, sin dependencias, ~20KB) -- elegida Driver.js, verificando su API real (no de memoria) descargando y revisando el propio código minificado de la CDN.

Confirmado con `AskUserQuestion` (2 preguntas):
1. Alcance: **"Lo básico de cada pantalla"** (8 paradas: Hoy, Plantilla, Pasar lista, Convocatoria, Partido en vivo, Resumen/PDF, Estadísticas, Ajustes) -- no botón por botón; el manual de usuario ya entregado queda como referencia para el detalle fino.
2. Datos de muestra: **"Solo en memoria, se borran solos"** -- el equipo "Equipo Demo" (8 jugadoras, un partido ya jugado con estadísticas) vive exclusivamente en el objeto de estado `S` mientras dura el tour, nunca se escribe en localStorage ni en Firestore, y al terminar (o cerrar el tour en cualquier paso) se restauran EXACTAMENTE los datos reales de antes -- vacíos (club nuevo) o no (reproducir el tour en un club ya en marcha).

El tour recorre pantallas REALES navegando con el propio `S` global (igual que haría un entrenador), no capturas ni diapositivas, resaltando con Driver.js el elemento concreto de cada paso.

### Añadido
- **CDN de Driver.js** (`driver.min.css`/`driver.min.js.iife.js` v1.3.1) + tema CSS propio (`.driver-popover*`) con la paleta navy/naranja de Kortline.
- **`_tourDemoBundle()`:** construye el equipo/plantilla/partido de demostración (8 jugadoras con nombres, dorsales y posiciones variadas; un partido ya finalizado contra "CB Ejemplo" con estadísticas realistas por jugadora, parciales por cuarto, faltas y tiempos muertos de ambos equipos) -- todo generado en memoria, con ids (`tour-demo-team`/`tour-demo-match`) que nunca pueden colisionar con datos reales.
- **`_tourSteps(demo)`:** las 8 paradas acordadas, cada una con su `setup()` (navega `S.screen`/`S.teamId`/`S.matchId` a la pantalla correspondiente), el selector del elemento a resaltar, y el texto explicativo.
- **`startTour()`:** hace una copia de `S.screen/teamId/matchId/date/teams/players/sessions/matches/events` (los datos reales de antes), activa `window._tourActive=true`, sustituye esas mismas claves de `S` por el bundle de demo, y arranca Driver.js en el primer paso.
- **`_tourGoTo(demo,i)`:** ejecuta el `setup()` del paso, repinta, y resalta el elemento con los botones Siguiente/Atrás/Cerrar -- si el selector de un paso no resuelve a nada (pantalla distinta, etc.) salta al siguiente paso sin bloquear el resto del tour.
- **`_tourEnd()`:** destruye la instancia de Driver.js, restaura EXACTAMENTE lo que `startTour()` había guardado, marca `cbj:tour_seen` en localStorage (para no repetir el tour solo en este dispositivo) y repinta.
- **`_maybeStartTour()`:** se llama justo tras el login (`_initCloudGate`) -- arranca el tour automáticamente SOLO si el club no tiene ningún equipo creado todavía Y este dispositivo nunca lo ha visto; en cualquier otro caso no hace nada (el botón de Ajustes sigue disponible siempre).
- **Botón "🎓 Ver tutorial"** en Ajustes del club (sección "Acerca de", junto a "🐞 Ver errores recientes") -- permite volver a verlo cuando se quiera, tal y como pidió Mario ("para que este en el menu de configuracion").

### Modificado (guards de seguridad)
- **`save()`:** nuevo guard al principio -- si `window._tourActive` es verdadero, devuelve `true` sin escribir nada en localStorage ni programar sincronización con Firestore. Es la pieza central que hace seguro todo lo demás: aunque cualquier interacción durante el tour llamara a `save()`, los datos de demo nunca llegarían a persistirse.
- **`_attachTeamListeners(tid)`:** mismo guard -- durante el tour no abre listeners de Firestore para el `tid` falso de demo (evita churn inútil contra la nube).
- **`_initCloudGate()`:** tras el login, ahora llama a `_maybeStartTour()`; solo si NO arrancó el tour (devuelve `false`) se muestra directamente el aviso de "¿quién eres?" (`_maybeShowCoachNamePrompt()`) -- si el tour sí arrancó, ese mismo aviso se muestra automáticamente al final (`_tourEnd()` ya lo llama), para no apilar los dos avisos a la vez.

### Probado (jsdom)
- `tests/tour.test.js` (nuevo, 29 aserciones): `startTour()` sustituye `S` por los datos de demo sin tocar los reales y sin que `save()` llame a `lsSet()` ni una vez mientras el tour está activo (comprobado espiando `lsSet()`, no `localStorage.setItem` directamente -- en jsdom ese método está detrás de un Proxy de `Storage` que ignora la sobreescritura); las 8 paradas resuelven su selector a un elemento real tras `_tourGoTo`; `_tourEnd()` restaura referencias EXACTAS (`===`) de `S.teams/players/sessions/matches/events` y la pantalla/equipo/partido/fecha de antes, tanto para un club ya en marcha como para uno nuevo (todo vacío); `_maybeStartTour()` devuelve `false` si ya hay equipos o si `cbj:tour_seen` ya está puesto, y `true` (arrancando el tour tras 400ms) solo para club nuevo + nunca visto.
- Revert-sanity-check (guard de `save()`): forzado el guard de `window._tourActive` en `save()` a `if(false)` → falla exactamente 1 aserción esperada ("save() NO llama a lsSet() ni una sola vez..."), las otras 28 siguen en verde. Restaurado y reconfirmado en verde.
- Suite completa: **1499/1499 OK** (1470 ya existentes + 29 nuevas), verificado contra la raíz y contra `test/index.html` con `KORTLINE_TEST_INDEX`.
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.94` / `kortline-v3.0.0-dev.94` (raíz), regenerado también en `/test/`. Entregado solo a `/test/`, pendiente de que Mario lo pruebe en el móvil (con un club/dispositivo sin tour visto, para ver el arranque automático, y desde Ajustes para la repetición manual) antes de promocionarlo a producción.

## [Sin publicar] · kortline-v3 · La opción "rival" del rebote pasa de tarjeta a barra destacada (B-RIVALREB2, dev.93, 2026-10-06)

Cambio pequeño, proceso ligero (puramente visual, sin tocar el modelo de datos ni la lógica de registro -- una sola pasada de tests, sin revert-sanity-check). Mario, tras probar dev.92: *"antes el rebote defensivo y ofensivo en vez de asi era una barra entera encima de la de saltar parecido que destacaba un pelin mas de la de saltar. Pudes mirarlo y hacerlo asi"*.

Investigado: "la de saltar" es el patrón ya existente en la cadena automática tras un fallo nuestro (`_chainRebound`), donde "🔴 Rebote del rival" ya es una barra completa justo encima de "Sin rebote · Saltar". La tarjeta "🔴 Rival" añadida en dev.92 (dentro de la rejilla de jugadores) no seguía ese mismo patrón visual. Se saca de la rejilla y se convierte en una barra de ancho completo ("🔴 Fue del rival"), colocada justo encima de "Cancelar" con el mismo estilo que ya usa "Rebote del rival" en la otra cadena -- ahora las dos formas de anotar un rebote del rival se ven y se sienten igual.

- Tests: 1 aserción nueva en `tests/live_rebound_rival_and_float.test.js` (comprueba que la barra está fuera de la rejilla y justo encima de "Cancelar"), más ajuste de redacción en las aserciones existentes ("tarjeta" → "barra"/"opción"). Suite completa: **1470/1470 OK** (raíz y `/test/`).
- `APP_VERSION`/`CACHE_VERSION` → `3.0.0-dev.93` (raíz), `kortline-v3-test-dev.93` (`/test/`). Entregado solo a `/test/`.

## [Sin publicar] · kortline-v3 · Rebote ofensivo del rival siempre registrable + panel flotante del reloj (B-RIVALREB1/B-LIVEFLOAT1, dev.92, 2026-10-06)

Proceso completo (toca el partido en vivo). Mario, revisando funciones de partido en vivo, en el mismo mensaje: *"ahora viene mejora grande: los rebotes ofensivos del otro equipo es algo que hay que contar tambien siempre, hay que saberlo siempre hay datos imprescindibles al igual que las faltas o lso tiempos muertos, y el boton del tiempo sobretodo el play y pause no se si los t.m y lo demas tambien hay que hacerlo como boton flotante sino noe s util tener que subir y bajar todo el rato"*.

Investigado antes de preguntar: faltas y tiempos muertos del rival ya tenían un camino "siempre disponible" (`rivalFoulLive()`, `addTimeout('rival')`) sin depender del seguimiento individual del rival. Los rebotes no: la única forma de anotar un rebote del rival era `_pickReboundRival()`, solo alcanzable desde la cadena automática tras un fallo NUESTRO, y solo para el caso defensivo -- nunca el ofensivo, que es justo el dato que Mario señaló como el que faltaba.

Confirmado con `AskUserQuestion` (4 preguntas):
1. Rebotes del rival: Mario, en sus palabras -- *"Al poner rebote ofensivo o rebote defensivo de los botones dar la opcion de que haya sido el rival no hace falta que sea visible en el partido en vivo, de momento"*.
2. Simetría con nuestros propios rebotes ofensivos: *"Lo que te decía antes no hace falta que aperezca en el marcador en vivo la cosa es poder apountarlo siempre desde los botones de rebote donde estan ahora"* -- sin contador visible, solo que se pueda anotar siempre.
3. Alcance del panel flotante: Reloj + Tiempo muerto (recomendado).
4. Posición: Abajo centrado (recomendado).

### Añadido
- **Tarjeta "🔴 Rival"** en el selector "¿Quién?" que aparece al tocar los botones **R.Ofen**/**R.Def** (`openActionPicker`) -- viendo nuestro propio equipo (no en la pestaña de seguimiento individual del rival, donde ya se pregunta por una jugadora rival concreta, más preciso). Permite anotar el rebote del rival sin depender de la cadena automática ni de tener activado el seguimiento individual.
- **`_pickReboundForRival(action)`:** registra el rebote (`ro` u `rd`) en `live.log` sin jugador concreto y acumula en `live.rivalTeamAgg` (el mismo acumulador ya existente del modo "solo equipo", reutilizado en vez de crear un campo nuevo).
- **Panel flotante del reloj** (`live-float-bar`, abajo centrado, encima de la barra de navegación): tiempo restante + botón play/pause (misma `toggleClock()` que la cabecera) + acceso directo a "T.M". Aditivo -- la cabecera original con el reloj completo (editar/rebobinar) sigue intacta, sin tocar.
- `startClock()` (tick de cada segundo) y `toggleClock()` ahora también actualizan los elementos del panel flotante (`live-clock-float`/`live-clock-btn-float`), para que quede sincronizado con la cabecera sea cual sea el botón que se toque.
- En landscape (donde ya se ocultan cabecera/nav para dejar las estadísticas a pantalla completa), el panel flotante también se oculta -- no hay grabación en ese modo.

### Modificado
- `_pickReboundRival()` (la cadena automática de siempre, tras un fallo nuestro) ahora también suma a `live.rivalTeamAgg.rd` -- unifica los dos caminos para anotar un rebote del rival sin jugador concreto bajo el mismo acumulador, sin cambiar su comportamiento de log ya existente.

### Probado (jsdom)
- `tests/live_rebound_rival_and_float.test.js` (nuevo, 27 aserciones): tarjeta "Rival" presente solo para `ro`/`rd` y solo viendo nuestro propio equipo (ausente en asistencia, falta, y en la pestaña Rival); `_pickReboundForRival()` para ofensivo y defensivo (log + acumulación + toast + suma, no reemplaza); `_pickReboundRival()` sigue intacto en su log y ahora también acumula; panel flotante presente con sus controles y la cabecera original sin tocar; `toggleClock()` sincroniza los dos botones de play/pause (cabecera y flotante) al arrancar y al parar.
- Revert-sanity-check (dos roturas independientes, cada una restaurada y reconfirmada): forzado `showRivalCard=false` → fallan exactamente las 3 aserciones de la tarjeta "Rival" esperadas, nada más. Forzado a que `toggleClock()` no actualice el botón flotante → falla exactamente 1 aserción esperada ("el botón flotante TAMBIÉN cambia a ⏸"), nada más.
- Suite completa: **1469/1469 OK** (1442 ya existentes + 27 nuevas), verificado contra la raíz y contra `test/index.html` con `KORTLINE_TEST_INDEX`.
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.92` / `kortline-v3.0.0-dev.92` (raíz), `kortline-v3-test-dev.92` (`/test/`). Entregado solo a `/test/`, pendiente de que Mario lo pruebe en el móvil antes de promocionarlo a producción.

## [Sin publicar] · kortline-v3 · PDF más compacto + fix real del botón "Copiar" (B-MATCHPDF2/B-COPYFIX1, dev.91, 2026-10-06)

Cambio pequeño, proceso ligero (una sola pasada de tests, sin revert-sanity-check). Mario probó dev.90 y pidió dos ajustes:

- **PDF:** quitados los 3 "Destacados del partido" (máximo anotador/mejor +/-/mejor valoración) -- ya se veían en la propia tabla, eran ruido repetido. La tabla sube justo debajo del marcador (antes empezaba en y=108, ahora en y=80), y el salto de página para las estadísticas del rival ahora se calcula según el alto real que necesita en vez de un umbral fijo -- con esto, un partido normal cabe en una sola página.
- **"Copiar stats" seguía sin funcionar** tras el fix de dev.90 (que solo arregló el `ReferenceError` de scope) -- causa real distinta: `navigator.clipboard?.writeText(...).then(...)` sin `.catch()` no avisa de NADA si `navigator.clipboard` no existe en el navegador/PWA (el optional chaining corta toda la cadena en silencio) o si la promesa se rechaza (permiso denegado) -- exactamente indistinguible de "no funciona" desde fuera. Mismo patrón roto en otros 3 botones "📋 Copiar" de la app (asistencia diaria/semanal, convocatoria). Fix: `_copyToClipboard()`, helper único con fallback real a `document.execCommand("copy")`, usado ahora en los 4 sitios.
- Tests: 8 aserciones nuevas en `tests/match_stats_pdf.test.js` (clipboard ausente, promesa rechazada, fallback también fallando). Suite completa: **1442/1442 OK** (raíz y `/test/`).
- `APP_VERSION`/`CACHE_VERSION` → `3.0.0-dev.91` (raíz), `kortline-v3-test-dev.91` (`/test/`). Entregado solo a `/test/`.

## [Sin publicar] · kortline-v3 · PDF de estadísticas del partido + arreglo "Copiar stats" (B-MATCHPDF1, dev.90, 2026-10-06)

Mario: *"Ahroa tenemos que revisar todas las funciones de partidos en vivo. Empezamos por que cuando se acaba un partido y en la propoia vision con un partido finalizado, debemos dacar un pdf con las estadisticas del partido y tiene que ser muy muy chulo a la vez que profesional y que salga todo"*. Añadido durante la aclaración: *"Es importante saber que el boton copiar que hay ahora para copiar las stats no funciona"*.

Confirmado con `AskUserQuestion` (3 preguntas):
1. El botón de PDF hace falta en los dos sitios: en la pantalla de resumen justo al acabar el partido, **y** en el detalle de un partido ya finalizado reabierto desde el historial (este segundo acceso no existía -- se ha creado).
2. Contenido: incluir "Destacados del partido" (máximo anotador, mejor +/-, mejor EFF) y, si se registraron, las estadísticas individualizadas del rival. Sin mapa de tiros.
3. Estilo visual: el mismo que el PDF de asistencia de temporada ya existente (navy/naranja, jsPDF-autotable), no un "póster" distinto.

### Arreglado
- **"📋 Copiar stats" no funcionaba:** el botón llamaba a una función inline que usaba variables (`convP`, `live`) fuera de su scope real -- fallaba en silencio con un `ReferenceError`. Sustituido por una función de verdad, `_copyMatchStats()`.

### Añadido
- **`_matchStatsComputed(m)`:** calcula de forma independiente las filas/totales del equipo y (si `m.rivalStatsEnabled` y hay datos reales) del rival, más los destacados (máximo anotador, mejor +/-, mejor EFF). Fuente de datos compartida entre el copiar-stats arreglado y el nuevo PDF -- deliberadamente no se ha tocado la tabla que ya se ve en pantalla en `matchSummaryScreen()`, para no arriesgar nada ya aprobado y en producción.
- **`exportMatchStatsPDF()`:** nuevo PDF (A4 horizontal) con banda de cabecera, marcador del resultado + cuartos/prórrogas, 3 tarjetas de destacados, tabla completa de estadísticas (18 columnas) con fila de Totales, tabla de estadísticas del rival si hay datos reales, pie con numeración de páginas. Mismo estilo navy/naranja que el PDF de asistencia de temporada.
- **Nuevo botón "📄 Exportar PDF del partido"** en la pantalla de resumen (`matchSummaryScreen()`), junto al de compartir/copiar.
- **Nuevo botón 📊** en `matchDetail()` (solo visible si el partido está finalizado y tuvo seguimiento en vivo) que lleva al resumen/PDF desde el historial -- acceso que antes no existía para partidos ya finalizados reabiertos más tarde.
- Navegación: se añade el flag `S._fromDetail` para que el botón "←" del resumen vuelva al detalle del partido cuando se llega desde ahí, en vez de siempre volver a "Hoy" (comportamiento que se mantiene igual que antes para el flujo normal justo al acabar un partido).

### Probado (jsdom)
- `tests/match_stats_pdf.test.js` (nuevo, 38 aserciones): `_matchStatsComputed()`, activación/desactivación de estadísticas del rival (activado+datos / desactivado / activado-pero-todo-cero), arreglo de `_copyMatchStats()` (no lanza, texto correcto, caso vacío), `exportMatchStatsPDF()` (no lanza con datos completos, nombre de archivo con equipo/rival/fecha, prórrogas, caso sin jsPDF cargado), visibilidad del botón 📊 en matchDetail en las 3 combinaciones relevantes, ida y vuelta de `_fromDetail` en los dos sentidos, botones en pantalla llaman a las funciones correctas.
- Revert-sanity-check (dos roturas independientes, cada una restaurada y reconfirmada): forzado `_matchStatsComputed` a devolver `rows:[]` → fallan exactamente las 2 aserciones esperadas; quitado el bloque del botón 📊 en matchDetail → falla exactamente 1 aserción esperada. Nada más se rompe en ninguno de los dos casos.
- Suite completa: **1434/1434 OK** (1396 ya existentes + 38 nuevas), verificado contra la raíz y contra `test/index.html` con `KORTLINE_TEST_INDEX`.
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.90` / `kortline-v3.0.0-dev.90` -- entregado solo a `/test/` por ahora, pendiente de que Mario lo pruebe en el móvil antes de promocionarlo a producción.

## [Publicado] · kortline-v3 · Promoción a producción: lote dev.88→dev.89 (2026-10-06)

Mario, tras probar en `/test/` y confirmar con `AskUserQuestion` el alcance exacto (las dos funciones juntas, ya que dev.89 incluye dev.88 en el mismo archivo): *"perfecto, subimos a real"*.

**Funciones incluidas en este lote** (ambas ya documentadas en sus propias entradas más abajo):
- **B-MATCHATT3** (dev.88): quita el texto "Presente"/"No convocado" de la convocatoria cuando no hay nada que destacar -- solo un icono discreto "⋯"; la pastilla de color con texto solo aparece con un override real (Ausente/Tarde/Justificado).
- **B-MATCHATT4** (dev.89): los partidos nuevos nacen con toda la plantilla ya convocada (se desmarca a quien no vaya); la asistencia se marca directamente en la propia lista de Convocatoria del detalle del partido, sin depender de abrir "✏️ Editar".

### Entregado para producción (2026-10-06)
La raíz ya estaba en `dev.89`/`CLUB_ID="cbjaca"` con la suite completa en verde (**1396/1396**, verificado una última vez justo antes de esta entrega). Se entregan `index.html`/`sw.js` listos para subir a la **RAÍZ** del repo en GitHub (no a `/test/`) -- reemplazando los que usa de verdad el club (que estaban en dev.87). Pendiente de que Mario confirme haber subido esos dos archivos a la raíz vía la interfaz web de GitHub.
- `APP_VERSION`/`CACHE_VERSION` en la entrega de producción: `3.0.0-dev.89` / `kortline-v3.0.0-dev.89`.
- `/test/` se queda, de momento, en esta misma versión (`kortline-v3-test-dev.89`) -- quedará por delante de producción otra vez en cuanto se empiece a probar la siguiente función nueva ahí.

## [Sin publicar] · kortline-v3 · Convocados por defecto + asistencia directamente en el detalle del partido (B-MATCHATT4, dev.89, 2026-10-06)

Mario, tras probar B-MATCHATT3: *"lo primero es saber si estan convocados o no al partido que en un principio estaran todos, y luego saber de los que estan convocados al partido que son los que les debe contar la asistencia (si no estan convocados no se les puede poner que no han ido) los que estan convocados se les pone lo de ausente, presente justificado o tarde. Y se pone en el detalle del partido ya. La lista con checklists ya no existe"*.

Confirmado con `AskUserQuestion` (2 preguntas, las 2 recomendadas):
1. Los partidos **nuevos** ya nacen con **toda la plantilla convocada** (se desmarca a quien no vaya), en vez de nacer vacíos y tener que ir marcando a cada uno.
2. La asistencia (Ausente/Tarde/Justificado) se marca **directamente en la propia lista de Convocatoria** que ya se ve en el detalle del partido -- ya no depende de abrir el botón "✏️ Editar" (wizard aparte) para nada de esto.

### Añadido
- **`saveMatchMeta()` (creación):** `convocados` ya no nace `[]` -- nace con toda la plantilla activa (excluyendo puntuales de solo entreno, `attOnly`, y con el mismo tope de 12 de FIBA), mismo criterio que el botón "Todos" del wizard (`_convSelectAll`).
- **`_mdConvRowHtml()` / matchDetail():** cada fila de la lista de Convocatoria que ya se ve en el detalle del partido ahora incluye el mismo control de asistencia (icono discreto "⋯" / pastilla de color Ausente·Tarde·Justif.) que antes solo existía dentro del wizard -- pero **solo si el jugador está convocado**: si no está convocado, no tiene sentido poder marcarle que no ha ido a algo a lo que no fue llamado, así que no se le muestra ningún control de asistencia (solo el check, sin marcar).
- **`_mdCycleAtt(pid)`:** cicla el override de asistencia (mismo dato `m.attOverride` que usa el wizard) refrescando solo la fila tocada en matchDetail, sin re-renderizar toda la pantalla.
- **`_attControlBtnHtml(m,pid,fnName)`:** botón de asistencia extraído como helper compartido entre el wizard (`_convRowInner` → `_convCycleAtt`) y matchDetail (`_mdConvRowHtml` → `_mdCycleAtt`) -- mismo look en los dos sitios, solo cambia qué función se llama al tocarlo.
- El wizard (`openConvSetup`/`_convRowInner`) se mantiene sin cambios de comportamiento -- sigue siendo necesario para titulares/capitán, jugadores del rival y el paso previo a seguimiento en vivo, y sigue permitiendo marcar asistencia aunque alguien no esté convocado (caso distinto: "vino pero no fue convocado"). Simplemente ya no es el único sitio donde se puede marcar la asistencia del día a día.

### Probado (jsdom)
- `tests/match_attendance_in_detail.test.js` (nuevo, 18 aserciones): convocados por defecto = toda la plantilla al crear un partido (excluyendo `attOnly`, tope 12 FIBA); el control de asistencia aparece en matchDetail solo para convocados; tocarlo cicla el override sin desconvocar (`event.stopPropagation`) y refresca solo esa fila; el wizard sigue funcionando exactamente igual que antes.
- Revert-sanity-check (dos roturas independientes, cada una restaurada y reconfirmada):
  - Forzado `convocados` por defecto a `[]` al crear un partido → fallan exactamente las 4 aserciones esperadas sobre el convocados por defecto (plantilla completa, exclusión de `attOnly`, tope de 12); el resto sigue en verde.
  - Quitado el control de asistencia de la fila de matchDetail → falla exactamente la aserción esperada ("un convocado SÍ tiene el control de asistencia..."); el test siguiente lanza una excepción controlada al no encontrar el botón (comportamiento esperado, no un fallo silencioso).
- Suite completa: **1396/1396 OK** (1378 ya existentes + 18 nuevas), verificado contra la raíz y contra `test/index.html` con `KORTLINE_TEST_INDEX`.
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.89` / `kortline-v3.0.0-dev.89` (raíz) y `kortline-v3-test-dev.89` (`/test/`, lo único entregado por ahora) -- pendiente de que Mario lo pruebe en el móvil antes de promocionarlo a producción.

## [Sin publicar] · kortline-v3 · Convocatoria más simple: sin texto cuando no hay nada que destacar (B-MATCHATT3, dev.88, 2026-10-06)

Mario probó B-MATCHATT2 (recién promocionado a producción) y pidió simplificar: *"lo que hay ahora de convocatoria que marcas ahora no sairve porque aparecen los no convocados y enotnces no se entiende. O eso o que no haya ningun convocado y se convoquen al darle al boton de editar que no me aprece mal, lo que sea mejor. Mas funcional y se vea mas simple, mejor"*.

El problema: la pastilla de B-MATCHATT2 mostraba el texto "Presente" o "No convocado" en TODAS las filas todo el rato, aunque no hubiera nada especial que contar -- puro ruido visual, porque el check de convocado ya decía lo mismo sin palabras. Confirmado con `AskUserQuestion`: quitar el texto en el caso normal (sin override) y dejar solo un icono pequeño y discreto -- la pastilla de color con texto pasa a aparecer SOLO cuando hay un override real (Ausente/Tarde/Justificado), que es el único caso que de verdad merece destacarse.

### Añadido
- **`_convRowInner()`:** cuando `_matchAttState()` devuelve "present" o "not_called" (caso normal, sin override), ya NO se muestra ninguna pastilla de texto -- en su lugar, un icono discreto "⋯" (siempre tocable, para marcar Ausente/Tarde/Justificado cuando haga falta). La pastilla de color de siempre (roja/ámbar/gris con su texto) sigue apareciendo igual, pero solo cuando SÍ hay un override explícito.
- Texto de ayuda del wizard actualizado ("⋯ para marcar ausente/tarde/justificado" en vez de "toca la pastilla de la derecha").
- Cero cambios en la lógica de datos: `_matchAttState()`, `_matchAttCount()`, `_convCycleAtt()`, `m.attOverride` -- todo igual que en B-MATCHATT2. Esto es puramente un ajuste de qué se pinta en cada caso, no de cómo se calcula la asistencia.

### Probado (jsdom)
- `tests/match_attendance_rollcall.test.js` (actualizado, +1 aserción -> 29 en total): el test de "UI real" ahora comprueba que SIN override no aparece ningún texto ("Presente"/"No convocado"), que el icono discreto sigue ahí y sigue siendo tocable (y sigue sin desconvocar al tocarlo), y que CON un override real la pastilla de color con texto sí aparece, exactamente igual que antes.
- Revert-sanity-check: forzado el control de asistencia a nunca mostrar la pastilla de color (ni con override) → falla exactamente la aserción esperada sobre "Ausente" apareciendo con un override real; restaurado y reconfirmado 29/29.
- Suite completa: **1378/1378 OK** (1377 ya existentes + 1 nueva), verificado contra la raíz y contra `test/index.html` con `KORTLINE_TEST_INDEX`.
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.88` / `kortline-v3.0.0-dev.88` (raíz) y `kortline-v3-test-dev.88` (`/test/`, lo único entregado por ahora) -- pendiente de que Mario lo pruebe en el móvil antes de promocionarlo a producción (donde ya está B-MATCHATT2 con la pastilla "ruidosa", recién subida).

## [Publicado] · kortline-v3 · Promoción a producción: todo el lote dev.82→dev.87 (2026-10-06)

Mario, tras probar en `/test/` toda la tanda acumulada desde la última promoción (dev.81, B-INJ5): *"Esto esta bien, hay que subirlo a produccion"*. Confirmado el alcance exacto con `AskUserQuestion` (todo el lote, no solo la última función) antes de tocar la raíz del repo, dado que esto pasa a afectar a los datos reales del club (incluidos menores).

**Funciones incluidas en este lote** (todas ya documentadas en sus propias entradas más abajo, todas aditivas y retrocompatibles -- ninguna borra ni reinterpreta datos ya existentes):
- **B-MATCHMODE1 + B-MATCHATT1** (dev.82): modo de partido (por cuartos / resultado final / en directo) + los partidos cuentan como asistencia.
- **B-LIVECONFIRM1** (dev.83): aviso de confirmación antes de empezar el seguimiento en vivo por primera vez.
- **B-LIVEBTNMOVE1** (dev.84): el botón de directo se mueve abajo en el partido + accesos rápidos en Partidos/Hoy según el modo.
- **B-LIVECONVGUARD1** (dev.85): al intentar pasar a directo sin convocatoria, se abre la convocatoria ahí mismo en vez de un aviso sin salida.
- **B-CONVONLYLIVE1** (dev.86): la convocatoria solo se abre sola al crear un partido en modo "En directo".
- **B-MATCHATT2** (dev.87): pase de lista completo en la convocatoria (Presente/Ausente/Tarde/Justif. + "No convocado"), no retroactivo.

### Entregado para producción (2026-10-06)
La raíz ya estaba en `dev.87`/`CLUB_ID="cbjaca"` con la suite completa en verde (**1377/1377**, verificado una última vez justo antes de esta entrega). Se entregan `index.html`/`sw.js` listos para subir a la **RAÍZ** del repo en GitHub (no a `/test/`) -- reemplazando los que usa de verdad el club. Pendiente de que Mario confirme haber subido esos dos archivos a la raíz vía la interfaz web de GitHub.
- `APP_VERSION`/`CACHE_VERSION` en la entrega de producción: `3.0.0-dev.87` / `kortline-v3.0.0-dev.87`.
- `/test/` se queda, de momento, en esta misma versión (`kortline-v3-test-dev.87`) -- quedará por delante de producción otra vez en cuanto se empiece a probar la siguiente función nueva ahí.

## [Sin publicar] · kortline-v3 · Pase de lista completo en la convocatoria, con un estado especial "No convocado" (B-MATCHATT2, dev.87, 2026-10-05)

Mario, tras usar B-MATCHATT1 un tiempo: *"Lo de la asistencia a los partidos hay que darle una vuelta porque quiero que sea como en los entrenamientos, porque lo de convocados esta bien pero en un priucnipio estarán todos convocados si acaso podemos poner una opcion de no convocado especial"*.

Diagnóstico: con el modelo de B-MATCHATT1 (dev.82), cualquier convocado contaba simplemente como "presente" y quien no estaba en la convocatoria quedaba fuera del cálculo por completo -- sin ausentes, sin tardanzas, sin justificados, como sí hay en entrenamientos. Y como en categorías base casi toda la plantilla suele acabar convocada, esa asistencia nunca distinguía nada real.

Confirmado con `AskUserQuestion` (3 preguntas, las 3 recomendadas):
1. Pase de lista **completo** para toda la plantilla activa, con los mismos 4 estados que entrenamientos (Presente/Ausente/Tarde/Justif.) + un 5º estado especial **"No convocado"** para quien no entra en la convocatoria de ese partido.
2. "No convocado" **cuenta como asistencia positiva** (como si hubiera venido) -- no penaliza el %.
3. Se marca **dentro de la propia convocatoria** (sin pantalla aparte): cada fila del wizard gana una pastilla de estado, tocable, junto al nombre.

### Añadido
- **`_matchAttState(m,pid)`:** estado efectivo de asistencia de un jugador para un partido -- si hay un override explícito (`m.attOverride[pid]`: "absent"/"late"/"excused") manda ese; si no, se deriva de `m.convocados` ("present" si está, "not_called" si no). `m.convocados` NO cambia de significado ni de lógica -- sigue siendo exactamente la misma lista que ya usan `liveGame()`/titulares/capitán/WhatsApp, sin tocar nada de eso.
- **`_convCycleAtt(pid)`:** cicla el override de un jugador (cualquiera, convocado o no) -- automático → Ausente → Tarde → Justificado → automático. Se puede marcar "Ausente" incluso a alguien que no está en la convocatoria, para distinguir "no fue convocado" de "no vino de verdad".
- **Wizard de convocatoria (`_convRowInner`):** cada fila añade una pastilla de estado (mismos colores que el pase de lista de entrenamientos, + gris para "No convocado"), tocable con `event.stopPropagation()` para no disparar el toggle de convocado al pulsarla.
- **`_matchAttCount(p,tid,sessList)`** (antes `_matchAttCount(p,tid)`, nuevo parámetro `sessList`): si el partido tiene `rollCallAtt:true`, usa el pase de lista completo -- cuenta a TODOS los jugadores ya activos ese día (mismo filtro `_isPlayerActiveOn` que entrenamientos), repartiendo en presente/ausente/tarde/justificado según `_matchAttState()` ("not_called" suma a presente). Si el partido NO tiene `rollCallAtt` (partidos de dev.82-86), sigue el comportamiento legado EXACTO de B-MATCHATT1: solo cuenta quien está en `m.convocados`, siempre como presente, sin expandir al resto de la plantilla -- **no retroactivo**, mismo criterio que ya eligió Mario para `countsForAttendance` en su momento, para no inflar de golpe una asistencia ya registrada.
- **`saveMatchMeta()`:** los partidos nuevos (creados desde esta versión) se estampan con `rollCallAtt:true` además de `countsForAttendance:true`.
- **`_countAttAll()`:** ahora suma también ausentes/tardanzas/justificados de partidos al combinado con entrenamientos (antes solo sumaba presentes/total) -- necesario para que el pase de lista de partidos aporte el mismo detalle que el de entrenamientos.
- Puntuales de entrenamiento (`attOnly`) quedan explícitamente excluidos de `_matchAttCount` (antes solo se excluía `matchOnly`) -- nunca aparecen en la convocatoria, así que no tiene sentido que un partido les compute "no convocado".

### Probado (jsdom)
- `tests/match_attendance_rollcall.test.js` (nuevo, 28 aserciones): un partido nuevo se estampa con `rollCallAtt:true`; `_matchAttState()` deriva correctamente de convocados y respeta el override; `_convCycleAtt()` cicla por los 4 estados y funciona incluso sin estar convocado; `_matchAttCount()` con `rollCallAtt:true` cuenta a toda la plantilla activa (incluyendo "no convocado" como presente) y respeta la fecha de alta del jugador; `_matchAttCount()` SIN `rollCallAtt` (partido legado) se comporta exactamente igual que en B-MATCHATT1; `matchOnly`/`attOnly` siguen excluidos; `_countAttAll()` ya suma ausentes/tardes/justificados de partidos; y la pastilla real del wizard aparece, cicla al tocarla y no interfiere con el toggle de convocado.
- Revert-sanity-check: forzada la rama `rollCallAtt` de `_matchAttCount()` a no entrar nunca (`if(false&&m.rollCallAtt)`) → fallan exactamente las 3 aserciones esperadas sobre el pase de lista completo (no convocado contando como presente, tarde/ausente repartiéndose en sus cubos, y el combinado sumando ausencias); restaurado y reconfirmado 28/28.
- Suite completa: **1377/1377 OK** (1349 ya existentes + 28 nuevas), verificado contra la raíz y contra `test/index.html` con `KORTLINE_TEST_INDEX`.
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.87` / `kortline-v3.0.0-dev.87` (raíz) y `kortline-v3-test-dev.87` (`/test/`, lo único entregado por ahora) -- mismo lote de `/test/` que el resto de esta tanda, pendiente de que Mario lo pruebe en el móvil.

## [Sin publicar] · kortline-v3 · La convocatoria solo se abre sola al crear un partido "En directo" (B-CONVONLYLIVE1, dev.86, 2026-10-05)

Mario, tras probar B-LIVECONVGUARD1: *"vale, entonces si se anota el partido normal no hay que poner la convocatoira anbtes, se hará directamente en el aprtiod. solo se pone la convocatoira para poner antes de ver el detalle del partido si se va a hacer seugimiento en vivo"*.

Antes de este cambio, `saveMatchMeta()` abría SIEMPRE la convocatoria (`openConvSetup()`) justo al crear un partido nuevo, fuera cual fuera el modo elegido (por cuartos, resultado final o en directo) -- contradecía justo esta idea de Mario. Confirmado con `AskUserQuestion`: el wizard automático al crear solo tiene sentido para el modo "En directo" (y ahí, con B-LIVECONVGUARD1 ya en marcha, completarlo con 5+ convocados continúa directo a vivo); en "por cuartos"/"resultado final" se va directo al detalle del partido recién creado, sin convocatoria obligatoria -- se rellena cuando se quiera desde el botón "✏️ Editar" que ya existía ahí.

### Añadido
- **`saveMatchMeta()` (rama de creación):** solo llama a `openConvSetup()` si `matchMode==="live"`. En cualquier otro modo, muestra un toast "✅ Partido creado" (antes no había ningún aviso -- era el propio wizard el que hacía de confirmación visual) y navega directo a `matchDetail()` del partido recién creado.
- Sin cambios en la rama de EDICIÓN de `saveMatchMeta()` (nunca abría la convocatoria automáticamente, siga el modo que siga) ni en ninguna validación de `_convFinish()`/`liveGame()` -- este cambio es solo sobre qué pasa justo al crear un partido nuevo.

### Probado (jsdom)
- `tests/match_create_conv_only_live.test.js` (nuevo, 16 aserciones): crear en modo "por cuartos" y "resultado final" no abre la convocatoria, deja `convocados` vacío, muestra el toast y navega a `matchDetail()`; crear en modo "En directo" sigue abriendo la convocatoria automáticamente como siempre (y sin marcar el pendiente de B-LIVECONVGUARD1, que es cosa solo del guard de `liveGame()`); editar un partido existente -- incluso cambiando su modo a "En directo" -- nunca abre la convocatoria automáticamente, sin cambios respecto a antes.
- Revert-sanity-check: la rama de creación devuelta a llamar siempre a `openConvSetup()` sin condición → fallan exactamente las 5 aserciones esperadas (ausencia del wizard/toast/navegación en los dos modos normales); restaurado y reconfirmado 16/16.
- Suite completa: **1349/1349 OK** (1333 ya existentes + 16 nuevas), verificado contra la raíz y contra `test/index.html` con `KORTLINE_TEST_INDEX`.
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.86` / `kortline-v3.0.0-dev.86` (raíz) y `kortline-v3-test-dev.86` (`/test/`, lo único entregado por ahora) -- mismo lote de `/test/` que B-MATCHMODE1/B-MATCHATT1/B-LIVECONFIRM1/B-LIVEBTNMOVE1/B-LIVECONVGUARD1, pendiente de que Mario lo pruebe en el móvil.

## [Sin publicar] · kortline-v3 · Al intentar pasar a seguimiento en vivo sin convocatoria, se abre la convocatoria ahí mismo en vez de un aviso sin salida (B-LIVECONVGUARD1, dev.85, 2026-10-05)

Mario, tras probar B-LIVEBTNMOVE1: *"si le das a cambiar en vivo y no tiene convocados que va a ser llon normal porque se pone el aprtido y luego ya se convocará entonces peta la aplicacion. Deberíamos pasar la convocatoria que se quede sin seleccionar a nadie y se pasa lista desde fuera o se convoca ya cuando entras al directo, algo asi"*.

Investigación antes de tocar nada: no había ningún crash real de JavaScript reproducible (se probó directamente contra `liveGame()` con 0 convocados, con el flujo completo de confirmación, y con `teamOnlyStats`). El guard que ya existía en `liveGame()` (`!m.live&&!m.teamOnlyStats&&convP.length<5`) sí interceptaba correctamente el caso de convocatoria insuficiente -- pero el aviso que mostraba tenía un botón llamado **"Ir a la convocatoria"** que en realidad **no llevaba a ningún sitio**: solo se cerraba a sí mismo (`_convValidationModal` genérica, pensada para los avisos de `_convFinish()` donde el wizard de convocatoria ya está abierto detrás). El entrenador se quedaba atascado en `matchDetail()` con la convocatoria igual de vacía -- de ahí la sensación de que "peta la aplicación".

Confirmado con `AskUserQuestion`: Mario eligió **"Abrir la convocatoria ahí mismo (recomendado)"** -- justo su segunda idea, "se convoca ya cuando entras al directo" -- en vez de solo arreglar el botón roto, o quitar del todo la exigencia de 5 convocados para ir en directo.

### Añadido
- **`openConvSetup(pendingLiveMid)`:** acepta ahora un argumento opcional con el id del partido, para recordar (`S._pendingLiveAfterConv`) que el wizard se abrió porque se estaba intentando pasar a seguimiento en vivo, y no por un "✏️ Editar" normal ni por el wizard automático de un partido recién creado (esas dos llamadas siguen sin pasar el argumento, así que de paso limpian cualquier pendiente de una llamada anterior que no tuviera que ver).
- **`liveGame()`:** el guard de convocatoria insuficiente ya no muestra el aviso `_convValidationModal` sin salida -- ahora llama directamente a `openConvSetup(m.id)`, abriendo la convocatoria encima de `matchDetail()` para completarla al momento.
- **`_convFinishDeferred()`:** si `S._pendingLiveAfterConv` coincide con el partido actual, en vez de volver a `matchDetail()` continúa DIRECTO a seguimiento en vivo (`navTo('liveGame',{matchId:...})`) -- el entrenador no tiene que volver a pulsar "Cambiar a seguimiento en vivo" una segunda vez. Para cuando se llega aquí, `_convFinish()` ya ha garantizado 5+ convocados (o que el partido es de solo stats de equipo), así que `liveGame()` no vuelve a bloquear. El pendiente se limpia siempre después de leerse.
- **Botón "Saltar — configurar después"** del wizard: ahora también limpia `S._pendingLiveAfterConv` explícitamente -- si el entrenador decide no completar la convocatoria todavía, se queda en `matchDetail()` como siempre, sin forzar nada.
- Sin cambios en `_convValidationModal()` ni en las validaciones de `_convFinish()` (convocatoria insuficiente/sin capitán/sin titulares al pulsar "Listo" dentro del wizard) -- siguen funcionando exactamente igual que antes; el único cambio es qué pasa al intentar entrar en directo desde FUERA del wizard.

### Probado (jsdom)
- `tests/live_conv_guard.test.js` (nuevo, 28 aserciones): `liveGame()` con 0 y con 3 convocados abre el wizard de convocatoria (y ya no el aviso bloqueante) sin inicializar `m.live`, y marca `S._pendingLiveAfterConv`; "Saltar — configurar después" cierra el wizard, se queda en `matchDetail()` y limpia el pendiente; completar la convocatoria (5+, titulares, capitán) y pulsar "Listo" cierra el wizard y continúa DIRECTO a `liveGame` con `m.live` inicializado, limpiando el pendiente después de usarlo; abrir la convocatoria desde "✏️ Editar" (fuera del guard) no deja ningún pendiente y, al pulsar "Listo", se queda en `matchDetail()` como siempre; `teamOnlyStats:true` con 0 convocados sigue bypaseando el guard exactamente igual que antes (B-GUEST1 intacto); y un partido ya en directo no vuelve a disparar el guard aunque su convocatoria quede vacía después.
- Revert-sanity-check: el guard de `liveGame()` devuelto a llamar a la vieja `_convValidationModal` en vez de `openConvSetup(m.id)` → fallan las 6 aserciones esperadas sobre la apertura del wizard/`S._pendingLiveAfterConv` (y la 7ª del mismo bloque, que dependía de que el wizard existiera, lanza su propia excepción al no encontrar el botón de Saltar -- regresión real, tal y como se esperaba); restaurado y reconfirmado 28/28.
- Suite completa: **1333/1333 OK** (1305 ya existentes + 28 nuevas), verificado contra la raíz y contra `test/index.html` con `KORTLINE_TEST_INDEX`.
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.85` / `kortline-v3.0.0-dev.85` (raíz) y `kortline-v3-test-dev.85` (`/test/`, lo único entregado por ahora) -- mismo lote de `/test/` que B-MATCHMODE1/B-MATCHATT1/B-LIVECONFIRM1/B-LIVEBTNMOVE1, pendiente de que Mario lo pruebe en el móvil.

## [Sin publicar] · kortline-v3 · El botón de directo se mueve abajo en el partido + acceso rápido en Partidos/Hoy según el modo (B-LIVEBTNMOVE1, dev.84, 2026-10-05)

Mario, en el mismo hilo de B-MATCHMODE1/B-LIVECONFIRM1: *"vamos a quitar el seguimiento en vivo de la parte de arriba. Solo lo dejamos abajo y en Partidos en la primera pantalla quiero poner el boton de en directo cuandos ea en directo y en la pantalla hoy igual, solo cuando ssea en directo que salga empezar partiod sino que salga lo otro"*. Confirmado con `AskUserQuestion` (3 preguntas, las 3 recomendadas):

1. En la pantalla de partido, el botón de "Seguimiento en vivo" se quita de arriba (junto al badge de resultado) y se deja solo abajo, junto al marcador/modo de partido.
2. En Partidos (lista) y en Hoy, el acceso rápido de "Empezar partido"/"🔴 En directo" solo se ofrece si el partido tiene elegido el modo "En directo" -- en modo por cuartos/resultado final sale "✏️ Anotar partido" en su lugar, para no tentar a saltarse el modo que el entrenador ya eligió a propósito.
3. Ese acceso rápido pasa por el mismo aviso de confirmación de B-LIVECONFIRM1 (dev.83) antes de bloquear el marcador por cuartos -- también desde Hoy, que hasta ahora saltaba directo sin preguntar.

### Añadido
- **`matchDetail()`:** quitado el botón de arriba. Nuevo bloque `liveActionHtml`, colocado justo después del marcador/editor de resultado: "🔴 Continuar en vivo" (ya en directo, sin preguntar -- ahí ya no hay nada que evitar), "🔴 Empezar en directo" (modo "En directo" elegido pero sin iniciar, mismo aviso de B-LIVECONFIRM1), o un botón más discreto "🔴 Cambiar a seguimiento en vivo" (modo "por cuartos"/"resultado final" -- sigue siendo posible escalar a directo en cualquier momento, nunca se ha restringido a nivel de datos, solo se le quita protagonismo visual).
- **`startLiveGameConfirm(mid)`:** ahora acepta un `mid` opcional, para poder llamarse también desde fuera de `matchDetail()` (tarjetas de Partidos/Hoy, donde `S.matchId` todavía no es el de ese partido concreto) -- sin argumento sigue usando `S.matchId` como hasta ahora.
- **`matchList()` (Partidos):** cada tarjeta de partido (mientras no esté finalizado) añade un botón de acceso rápido: "▶ Empezar partido"/"🔴 Continuar en vivo" si el modo es "En directo", o "✏️ Anotar partido" en cualquier otro modo -- llevando directo a `matchDetail()`. Un partido ya en directo (`m.live` existe) conserva su acceso rápido de "Continuar en vivo" aunque no tenga `matchMode` guardado (partidos de antes de B-MATCHMODE1/dev.82), para no perder esa continuidad en partidos ya empezados antes de este cambio.
- **`hoy()`:** el botón que ya existía ("▶ Empezar partido"/"🔴 Continuar partido") ahora solo aparece para partidos en modo "En directo" (o ya en directo, mismo criterio de compatibilidad que en `matchList()`) -- en otro modo sale "✏️ Anotar partido", como ya pasaba cuando `FEATURE_LIVE_GAME` estaba apagado. De paso, el botón de "Empezar partido" pasa a llamar a `startLiveGameConfirm(mid)` en vez de saltar directo a `navTo('liveGame',...)` -- ahora también pide confirmación la primera vez, igual que en `matchDetail()`.

### Probado (jsdom)
- `tests/live_btn_move.test.js` (nuevo, 22 aserciones): el botón de arriba desaparece de la franja del resultado en `matchDetail()`; el botón de abajo existe y aparece DESPUÉS de la sección del marcador, con el texto/comportamiento correcto para los 3 modos y para "ya en directo" (sin confirmación en este último caso); en `matchList()`, el acceso rápido correcto según el modo (incluyendo el caso de compatibilidad de un partido ya en directo sin `matchMode`) y su ausencia total en un partido ya finalizado; en `hoy()`, el mismo criterio por modo y que el botón de "Empezar partido" ya pasa por `startLiveGameConfirm()` en vez de `navTo('liveGame',...)` directo.
- Revert-sanity-check: forzado `quickActionHtml` de `matchList()` a `false` siempre → fallan exactamente las 4 aserciones de acceso rápido en Partidos esperadas; forzada la condición de `hoy()` de vuelta a solo `FEATURE_LIVE_GAME` (ignorando el modo) → fallan exactamente las 2 aserciones de modo "quarters" en Hoy esperadas; restaurado y reconfirmado 1305/1305 en ambos casos.
- Suite completa: **1305/1305 OK** (1283 ya existentes + 22 nuevas), verificado contra la raíz y contra `test/index.html` con `KORTLINE_TEST_INDEX`.
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.84` / `kortline-v3.0.0-dev.84` (raíz) y `kortline-v3-test-dev.84` (`/test/`, lo único entregado por ahora) -- mismo lote de `/test/` que B-MATCHMODE1/B-MATCHATT1/B-LIVECONFIRM1, pendiente de que Mario lo pruebe en el móvil.

## [Sin publicar] · kortline-v3 · Aviso de confirmación antes de empezar el seguimiento en vivo (B-LIVECONFIRM1, dev.83, 2026-10-05)

Mario, tras probar el selector de modo de partido (B-MATCHMODE1, justo abajo): *"pero si le doy a seguimiento en vivo sin querer ya no pudeo hacerlo por cuartos, borro y creo otro o como?"*. Pregunta legítima sobre un hueco real: pulsar "🔴 Seguimiento en vivo" entraba DIRECTAMENTE a la pantalla de directo, que inicializa `m.live` sin ningún aviso -- y en cuanto `m.live` existe, el marcador por cuartos queda bloqueado en solo lectura PARA SIEMPRE en ese partido (sin ningún camino de vuelta atrás ya existente en el código). Un toque accidental en ese botón no tenía ninguna red de seguridad; la única salida real era borrar el partido entero y crear uno nuevo, perdiendo rival/fecha/hora/convocatoria/titulares/capitán ya metidos.

Confirmado con `AskUserQuestion` (ofrecidas 2 opciones no excluyentes: un aviso previo, o además un botón de "cancelar directo" si no se ha anotado nada todavía): Mario eligió explícitamente **solo el aviso previo**.

### Añadido
- Nueva función `startLiveGameConfirm()`: el botón "🔴 Seguimiento en vivo" de `matchDetail()` ya no llama a `navTo('liveGame')` directamente la PRIMERA vez (`!m.live`) -- antes pasa por un diálogo de confirmación (mismo componente `_confirm()` ya usado en el resto de la app, p.ej. al borrar un equipo) que explica que, una vez empezado, el marcador por cuartos quedará bloqueado. Solo al confirmar se navega de verdad y se inicializa `m.live` -- cancelar deja el partido exactamente como estaba, sin tocar nada.
- **Sin cambios para "Continuar en vivo":** si el partido YA tiene `m.live` (se está retomando un directo ya empezado), el botón sigue yendo directo a la pantalla sin preguntar nada de más -- ahí ya no hay nada que se pueda evitar, y seguir preguntando cada vez sería solo ruido.
- Cero cambios en `liveGame()` ni en ninguna otra función del motor de directo -- este fix es puramente "preguntar antes de llamar a lo que ya existía", no una reescritura de la inicialización.

### Probado (jsdom)
- `tests/live_game_start_confirm.test.js` (nuevo, 18 aserciones): sin `m.live`, el diálogo aparece y ni navega ni inicializa nada hasta que se actúa; cancelar no cambia nada; confirmar sí navega a `liveGame` y sí inicializa `m.live` (mismo comportamiento de siempre, solo que ahora pasa por el aviso); con `m.live` ya existente, ni aparece el diálogo ni se pregunta de más; y el HTML real de `matchDetail()` llama a la función correcta según el estado del partido.
- Revert-sanity-check: `startLiveGameConfirm()` forzado de vuelta a saltar directo a `navTo('liveGame')` sin preguntar → la aserción que comprueba que aparece el diálogo falla (y arrastra el resto del mismo bloque al no encontrar el diálogo esperado, como se esperaba de una regresión real); restaurado y reconfirmado 1282/1282.
- Suite completa: **1282/1282 OK** (1264 ya existentes + 18 nuevas), verificado contra la raíz y contra `test/index.html` con `KORTLINE_TEST_INDEX`.
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.83` / `kortline-v3.0.0-dev.83` (raíz) y `kortline-v3-test-dev.83` (`/test/`, lo único entregado por ahora) -- pendiente de que Mario lo pruebe en el móvil antes de promocionarlo a producción, igual que B-MATCHMODE1/B-MATCHATT1 justo abajo (mismo lote de `/test/`, todavía nada de esto en producción).

## [Sin publicar] · kortline-v3 · Modo de partido (por cuartos / resultado final / en directo) + los partidos cuentan como asistencia (B-MATCHMODE1 + B-MATCHATT1, dev.82, 2026-10-05)

Mario, en el apartado de Partidos: *"Hay que poner en la app en el apartado de partidos, poder poner los partido solo normal y si se hacen en directo no se pueden hacer normal solo poniendolo por cuartos o resultado final. No se si hacer un desplegable que de las opciones o como hacerlo de la manera mas profesional porque quiero que cuente como asistencia para los jugadores en la general y en asistencias para los partidos"*. Dos peticiones en una: (1) elegir cómo se anota un partido, con el directo bloqueando la vuelta a "normal" una vez iniciado, y (2) que los partidos cuenten para la asistencia, tanto en la general como en la de partidos. Confirmado con `AskUserQuestion` (4 preguntas) el diseño completo antes de escribir nada de código.

### Añadido
- **Selector de modo de partido**, en el modal de crear/editar partido (`openMatchModal`), con exactamente 3 opciones -- confirmado con Mario, "esos 3 modos (recomendado)":
  - 📝 **Normal · por cuartos**: el grid de cuartos de siempre, con steppers +/- y edición táctil -- sin ningún cambio de comportamiento.
  - 🔢 **Normal · resultado final** (nuevo): un único marcador final (Local/Visitante), sin desglose por cuartos -- pensado para partidos que no se van a seguir cuarto a cuarto, solo anotar el resultado.
  - 🔴 **En directo**: seguimiento en vivo, como siempre.
  - Una vez iniciado el seguimiento en vivo (`m.live` existe), el selector desaparece y se sustituye por un aviso de que el modo ya está fijado en "En directo" -- esto en realidad ya lo garantizaba el bloqueo de solo-lectura que ya tenía `matchDetail()` desde hace tiempo (una vez `m.live` existe, el marcador por cuartos se resincroniza siempre desde el directo y deja de ser editable a mano); el selector solo lo hace explícito desde el modal.
  - El modo se guarda en el nuevo campo `m.matchMode` (`"quarters"`/`"final"`/`"live"`). Un partido ya guardado de antes de este cambio, sin `matchMode`, se trata como `"quarters"` -- cero cambio de comportamiento para todo lo ya existente.
  - En modo "Resultado final", `matchDetail()` muestra un marcador único (reutilizando los mismos `_qStep()`/`_qInlineEdit()` genéricos de siempre, aplicados solo a los índices 0 y 1 de `m.q[]`) en vez del grid de 4+ cuartos. Como `mScore()`/`mResult()`/`mOurScore()`/`mTheirScore()` ya suman TODOS los pares no nulos de `m.q[]`, esto funciona sin tocar ninguna de esas funciones -- el resto de la app (tarjetas de partido, estadísticas de temporada, texto de WhatsApp) ve exactamente el mismo resultado que si se hubiera anotado cuarto a cuarto.
  - En modo "En directo" elegido pero todavía sin iniciar, `matchDetail()` no ofrece ningún editor manual -- solo un aviso que remite al botón de seguimiento en vivo.
  - El campo "⏱ Formato del partido" (número de cuartos + minutos) se mantiene igual para los 3 modos, porque un partido en cualquier modo manual siempre se puede escalar más tarde a seguimiento en vivo, que sí lo usa para inicializarse.
- **Los partidos cuentan como asistencia.** Confirmado con Mario: cualquier jugador convocado (`m.convocados`) cuenta como presente ese día ("Todos los convocados (recomendado)", sin distinguir titular/suplente ni un estado de "no-show" separado), y se mezcla en un **único % combinado** junto con los entrenamientos ("Un solo % mezclado (recomendado)") -- no hay una vista separada de "% de partidos".
  - Nuevos helpers `_matchAttCount(p,tid)` (cuenta partidos que cuentan para un jugador) y `_countAttAll(p,sessList,tid)` (mezcla ese recuento con el de `_countAtt()` de siempre). Los partidos NO se inyectan como pseudo-sesiones en las listas de entrenamientos -- eso trataría un partido como relevante para TODA la plantilla activa ese día, cuando en realidad solo es relevante para quien esté convocado; por eso se cuenta aparte y se suma numéricamente, sin tocar nada de la lógica de entrenamientos.
  - Actualizados los 7 sitios que muestran asistencia general (no específica de un entrenamiento de un día): gráfica de jugadores de Estadísticas, exportación a PDF, exportación a Excel, tarjetas de Equipos, inicio de Estadísticas (multi-equipo), pantalla de Estadísticas/Riesgo FEB, y la barra "Asistencia media" de la Plantilla. Deliberadamente SIN tocar el resumen semanal de WhatsApp ni los sugeridores de convocatoria de "eventos" (otra función distinta, sin relación con `S.matches`) -- no fue lo que se pidió, y habría sido alcance no solicitado.
  - **No retroactivo**: confirmado con Mario, eligiendo explícitamente "Solo de aquí en adelante" (no la opción recomendada de aplicarlo también a partidos ya guardados). El nuevo campo `countsForAttendance:true` se estampa ÚNICAMENTE al CREAR un partido nuevo (`saveMatchMeta`, rama de creación) -- los partidos ya existentes, al no tener este campo, nunca empiezan a contar, ni siquiera si se editan después (la rama de edición conserva los campos no listados vía spread).
  - El puntual de PARTIDO (`matchOnly`) sigue sin contar nada, igual que ya pasaba con los entrenamientos -- sin cambios en ese comportamiento.

### Probado (jsdom)
- `tests/match_mode_and_attendance.test.js` (nuevo, 31 aserciones): el selector de 3 modos existe y por defecto marca "por cuartos", `setMatchModeBtn()` marca el botón elegido, `saveMatchMeta()` persiste el modo elegido y estampa `countsForAttendance:true` SOLO en partidos nuevos; con un partido ya en directo el selector queda bloqueado/oculto y el modo guardado se conserva al editar; en modo "resultado final" `matchDetail()` muestra el marcador único (sin grid de cuartos ni botón de prórroga) y `mScore()`/`mResult()` siguen funcionando igual escribiendo solo en `q[0]`/`q[1]`; en modo "en directo" sin iniciar no hay ningún editor manual; sin `matchMode` (partido antiguo) el grid completo de cuartos sigue intacto; `_matchAttCount()`/`_countAttAll()` mezclan correctamente partidos convocados con entrenamientos, sin afectar a jugadores no convocados; un partido ya guardado sin `countsForAttendance` nunca cuenta (ni editándolo después, comprobado explícitamente); y el puntual de partido (`matchOnly`) sigue sin contar nada.
- Suite completa: **1264/1264 OK** (1233 ya existentes + 31 nuevas), verificado contra la raíz y contra `test/index.html` con `KORTLINE_TEST_INDEX`. Revertido/restaurado a mano `_matchAttCount()` y la selección de `scoreEntryHtml` para confirmar que, rotos a propósito, fallan exactamente las aserciones esperadas (3 y 4 respectivamente) antes de restaurar y reconfirmar 1264/1264.
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.82` / `kortline-v3.0.0-dev.82` (raíz) y `kortline-v3-test-dev.82` (`/test/`, lo único entregado por ahora -- pendiente de que Mario lo pruebe en el móvil antes de promocionarlo a producción).

## [Sin publicar] · kortline-v3 · Marcar/editar lesión directamente desde el pase de lista (B-INJ5, dev.81, 2026-10-01)

Mario, tras ver las novedades recientes: *"y el tema de lesion directamente en pase de lista, podemos hacer lo mismo o parecido al de lesion en el equipo?"* -- hasta ahora el 🚑 del pase de lista era solo informativo (ni siquiera aparecía si el jugador no estaba lesionado ese día); para marcar una lesión nueva o editar/dar de alta una ya activa había que ir a la Plantilla del equipo.

**Primer intento (entregado a `/test/`, corregido antes de llegar a producción):** el icono pasó a ser SIEMPRE visible (gris/rojo) y pulsable. Mario lo probó y pidió un ajuste: *"no, pero que lo de la ambulancia solo salga cuando se pone justificado y lesionado. Y si es asi y toca la ambulancia y actualiza todo entonces se actualiza una lesion del jugador en general para todo"*. Confirmado con `AskUserQuestion` (2 preguntas) el diseño final descrito abajo.

### Añadido
- El icono 🚑 de cada fila del pase de lista aparece ÚNICAMENTE el día en que el estado EFECTIVO de ese jugador es "Justificado" con motivo "Lesionado/a" -- ya sea automático (hay una lesión activa y nadie ha tocado a mano el estado de ese día) o elegido a mano en "+ Motivo". Cualquier otro estado (presente/ausente/tarde, o justificado con otro motivo) no muestra nada -- ni siquiera un jugador con una lesión activa registrada, si ESE día en concreto se le marcó explícitamente otra cosa.
- Tocar el icono abre el mismo `openInjuryModal()` que ya usa la Plantilla -- cero modales ni lógica nuevos. Esto significa que lo que se guarda es la lesión GLOBAL del jugador (`p.injury`), visible después en toda la app (Plantilla, Riesgo FEB, exports), no solo ese día del pase de lista -- "se actualiza para todo", como pidió Mario.
- Si el jugador todavía no tenía ninguna lesión registrada (se justificó a mano ese día como "Lesionado/a" sin tener aún una lesión formal), la fecha de inicio sale precargada con el día que se estaba viendo en el pase de lista -- no con el día de hoy real -- confirmado con Mario: es el día que el propio entrenador acaba de decir que empezó.
- El puntito rojo del dorsal (`injury-dot`) se deja exactamente igual que antes -- sigue atado solo a si hay una lesión activa en esa fecha (`isInjuredOn`), con independencia de si ese día concreto se marcó o no como Justificado+Lesionado. Confirmado con Mario que no se unifica con el nuevo criterio de la ambulancia.

### Probado (jsdom)
- `tests/att_injury_inline.test.js` (reescrito tras el ajuste, 17 aserciones): la ambulancia no sale para un jugador sano y presente, sí sale tanto para el caso automático como para el justificado a mano sin lesión global todavía, no sale si se justifica por otro motivo, no sale si un día con lesión activa se marca explícitamente otra cosa (pero el puntito del dorsal sí sigue saliendo ese día), la fecha se precarga con el día visto al marcar una lesión nueva desde aquí, y lo guardado se ve también desde la Plantilla.
- `tests/injury_recovery_same_day.test.js`: sin cambios de fondo respecto a antes de este bloque -- el ajuste final hace que su comportamiento ya probado (el icono desaparece del todo el mismo día del alta) siga siendo exactamente así.
- Suite completa: **1233/1233 OK**, verificado contra la raíz y contra `test/index.html` con `KORTLINE_TEST_INDEX`.
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.81` / `kortline-v3.0.0-dev.81` (raíz, en mi copia local de trabajo) y `kortline-v3-test-dev.81` (`/test/`, lo único entregado por ahora -- pendiente de que Mario lo pruebe en el móvil antes de promocionarlo a producción).

### Entregado para producción (2026-10-05)
Mario probó B-INJ5 en `/test/` y confirmó: *"probado, vamos a subirlo a real"*. La raíz ya estaba en `dev.81`/`CLUB_ID="cbjaca"` con la suite completa en verde (1233/1233), así que se entregaron `index.html`/`sw.js` listos para subir a la RAÍZ del repo en GitHub (no a `/test/`), junto con el mensaje de WhatsApp actualizado para el equipo. Pendiente de que Mario confirme haber subido esos dos archivos a la raíz vía la interfaz web de GitHub.

## [Publicado] · kortline-v3 · Histórico agregado por ejercicio, con borrado (B-DLS10, dev.80, 2026-09-30)

Tercera y última de las tres funciones pedidas por Mario el mismo día (ver B-DLS9 y B-PLNOTE1 justo abajo para las otras dos): *"las estadisticas se tendran que poder buscar todas juntas en el equipo en catalogo de ejrcicios especificamente en contraataque de 11 haciendfo una suma de todos los dias que se ha hecho el contraataque de 11. Lo que se que se podria borrar alguno si hace falta"*. Confirmado con `AskUserQuestion`: el agregado cubre Contraataque de 11 Y Final de partido, y el borrado tiene que poder hacerse en los dos sitios (desde el propio histórico y desde la vista de resultado de una sesión).

Esto es una **reversión deliberada y confirmada** de la decisión B-DLS8 (dev.72) de quitar este agregado -- pero arrancar/continuar/ver el resultado de HOY se queda exactamente donde B-DLS8 lo puso (el propio día del entrenamiento, pase de lista): esta pantalla nueva es solo consulta del histórico completo (todas las fechas) más borrar, no vuelve a traer ningún control de arrancar/continuar al catálogo.

### Añadido
- Nuevo botón 📊 en cada fila de Contraataque de 11 / Final de partido del Catálogo de ejercicios (`openDlsHistoryModal`) -- un ejercicio normal (sin estadísticas en vivo) no lo tiene, no tendría sentido.
- Arriba del todo, un agregado por jugador de TODAS las sesiones terminadas (de cualquier día): para Contraataque de 11, sesiones jugadas, tiros de 2/3, rebotes, asistencias y la valoración MEDIA por sesión (no la suma, para no premiar solo a quien más veces ha jugado); para Final de partido, partidos jugados, ganados-perdidos-empatados y puntos a favor/en contra -- agregado por JUGADOR, no por "equipo A/B" (un mismo jugador puede jugar en equipos distintos de un mini-partido a otro).
- Debajo, la lista de todas las sesiones guardadas (más reciente primero), cada una tocable para abrir su resumen exacto -- igual que ya podía hacerse desde el resultado del día, pero ahora sin límite a "hoy".
- Borrar una sesión: disponible tanto desde esta lista del histórico como desde dentro del propio resumen de una sesión (se abra desde el día o desde el histórico) -- con confirmación antes de borrar de verdad. Nunca se ofrece para una sesión todavía en curso.

### Probado (jsdom)
- `tests/dls_history.test.js` (nuevo, 35 aserciones): aviso de vacío sin datos, el botón de histórico solo en ejercicios con tipo, el agregado suma bien (verificado a mano cifra a cifra) para los dos tipos, que una sesión en curso nunca se cuela en el agregado ni en la lista ni ofrece borrado, que tocar una sesión del histórico abre su resumen exacto, y el borrado completo (con confirmación) desde los dos sitios pedidos, con el histórico y el recuento repintándose solos tras borrar.
- `tests/dls.test.js` actualizado (1 aserción invertida a propósito, con comentario explicando el motivo): el catálogo ya no puede seguir afirmando que NUNCA ofrece `openDlsHistoryModal` -- ahora sí lo ofrece, a propósito; se conserva la comprobación de que sigue sin ofrecer los controles de arrancar/continuar.

## [Publicado] · kortline-v3 · Reordenar arrastrando a los jugadores en Contraataque de 11 (B-DLS9, dev.79, 2026-09-30)

Segunda de las tres funciones pedidas por Mario el mismo día (ver B-PLNOTE1 justo abajo para la primera): *"dentro del contraataque de 11 poder editar personalizado donde esta cada jugador arrastandolo manteniendolo presionado y que se puedan mover... se guarda la personalizacion para el siguiente"*, con el dorsal visible y confirmado con `AskUserQuestion` que el reordenado se aplica en los dos sitios: la pantalla de configuración y la rejilla en vivo durante el ejercicio.

### Añadido
- Cada jugador, tanto en la pantalla de configuración (antes de arrancar) como en la rejilla de tarjetas en vivo durante el ejercicio, lleva ahora un pequeño tirador (⠿) para arrastrarlo y cambiarlo de sitio -- el resto de cada fila/tarjeta conserva su gesto normal (seleccionar, ver estadísticas), así que no hay ningún choque.
- El orden elegido se guarda **por equipo** (`team.dlsOrder`), así que la próxima vez que se arranque Contraataque de 11 en ese equipo ya sale con el mismo orden -- no hay que rehacerlo cada sesión. Un jugador nuevo que todavía no se haya arrastrado nunca aparece siempre al final, nunca desaparece.
- El selector rápido de "¿quién ha hecho X?" durante el ejercicio hereda el nuevo orden automáticamente sin tocar nada ahí, porque ya usa la misma lista de jugadores de la sesión tal cual (patrón ya existente desde B-DLS5).
- Confirmado (sin necesitar ningún cambio) que el dorsal de cada jugador ya se mostraba, y se sigue mostrando, tanto en la configuración como en la rejilla en vivo.
- De paso, confirmado revisando el código que terminar un Contraataque de 11 ya era una acción totalmente distinta de pausarlo -- una vez terminado, solo se puede arrancar una sesión NUEVA o ver el resultado, nunca reanudar la ya terminada. No hizo falta ningún cambio para este punto del pedido de Mario.

### Probado (jsdom)
- `tests/dls_drag_reorder.test.js` (nuevo, 29 aserciones) -- la lógica de ordenar/aplicar/persistir el orden, que el tirador existe en los dos sitios con los datos correctos, que reordenar en vivo actualiza de verdad la sesión en curso Y lo guarda para la próxima vez, que el selector rápido hereda el nuevo orden sin tocar nada ahí, y una comprobación de seguridad (un orden que no cuadra con los jugadores reales de la sesión no se aplica). El propio gesto de arrastre (posición real en pantalla) no tiene test, igual que el long-press ya existente del teamScore -- un entorno sin layout real (jsdom) no puede reproducir eso de verdad.
- De paso, arreglado un problema de la propia suite de tests (`tests/run-all.js`, sin tocar la app): al ejecutar TODOS los tests juntos, varios arrancan cronómetros reales de "Ejercicios en vivo" que nunca se paran solos dentro del mismo proceso -- la suite combinada se quedaba colgada minutos reales tras terminar e imprimir el resumen. Se añadió una salida explícita al final, igual que ya hacía cada test por su cuenta.

## [Publicado] · kortline-v3 · Comentario privado por jugador en el pase de lista (B-PLNOTE1, dev.78, 2026-09-30)

Primera de las tres funciones que Mario pidió el mismo día: *"en el pase de lista quiero poder poner si mantengo pulsado un comentario indiviudual de ese día del jugador que incluso pueda ser con una nota del día si quiere"*, aclarando que debe ser *"Solo para mi pero se puede incluir en el resumen para entrenadores si es necesario"*.

### Añadido
- En el pase de lista (`att()`), mantener pulsado (≈0.8s) el nombre/información de un jugador abre un cuadro para escribir un comentario privado de ESE día concreto (`openPlayerNoteModal`), guardado como `sess[pid+"_note"]` -- un campo nuevo, sin relación con el motivo de justificación (`_jr`/`_jn`, que solo existe cuando el estado es "Justificado").
- Cuando ya hay un comentario guardado ese día, aparece un pequeño badge 📝 junto al nombre del jugador (con el texto completo como tooltip) que también abre el mismo cuadro para editarlo o quitarlo.
- El comentario es privado por defecto: nunca aparece en el resumen de WhatsApp para "Padres". Si se genera el resumen "Interno" (para entrenadores), sí se incluye, en una sección aparte ("📝 (Interno) Comentarios del día:"), siguiendo el mismo patrón ya existente para la nota general del entrenamiento (`sess._notes`).
- No se incluye en el resumen semanal (`buildWeeklyText`) -- Mario no lo pidió ahí, y un histórico de comentarios diarios de cada jugador no encajaba en ese resumen agregado.

### Probado (jsdom)
- `tests/att_player_note.test.js` (nuevo, 19 aserciones): guardar/editar/quitar el comentario desde el modal, aparición/desaparición del badge, que el comentario de un jugador no afecta a otro, que sale en el resumen Interno con el texto exacto y NUNCA en el de Padres ni en el semanal, y que el resto del pase de lista (`cycleAtt`) sigue funcionando con normalidad.

### Pendiente (mismo pedido de Mario, 2026-09-30) -- ya completado
- Reordenar jugadores en Contraataque de 11 arrastrando: hecho, ver B-DLS9 (dev.79) justo arriba.
- Histórico agregado por ejercicio con borrado: hecho, ver B-DLS10 (dev.80) más arriba -- las tres partes del pedido de Mario de este día ya están implementadas y probadas.

### Subido a producción (2026-10-01)
Las tres funciones de arriba (B-PLNOTE1/dev.78, B-DLS9/dev.79, B-DLS10/dev.80) se subieron primero a `/test/` el 2026-09-30. Mario las probó en el móvil y confirmó que las tres funcionan ("todo okey") el 2026-10-01, y ese mismo día se subió el mismo código a la raíz del repo (producción, `CLUB_ID="cbjaca"`). Suite completa verificada antes de subir: **1216/1216 OK**, contra la raíz.

## [Publicado] · kortline-v3 · Aviso al editar un entrenamiento que no es el de hoy (B-HISTWARN1, dev.77, 2026-09-30)

Mario, justo antes de subir el hotfix de este mismo día, cayó en la cuenta de un caso que le preocupaba: entrar desde Historial a un entrenamiento de OTRO día (no hoy) y cambiar algo ahí sin darse cuenta de que no es el de hoy. Pidió explícitamente: *"yo pondria un mensaje de etas cambiando datos que no son de hoy, pero siempre que no sea un entrenamiento de hoy algo asi"*.

### Añadido
- En el pase de lista (`att()`), cuando la fecha que se está viendo/editando NO es la de hoy, aparece un aviso informativo justo debajo del selector de fecha ("📅 Estás viendo/editando el entrenamiento del [fecha] -- no es el de hoy"). Es solo un aviso -- no bloquea nada ni pide confirmación (no fue lo que pidió Mario), así que no cambia ningún comportamiento de guardado: el autoguardado, la sincronización y todo lo demás siguen exactamente igual.
- El aviso desaparece en cuanto se vuelve al día de hoy (con las flechas del selector de fecha o con el botón "HOY").

### Probado (jsdom)
- `tests/att_not_today_banner.test.js` (nuevo, 6 aserciones): confirma que el aviso NO aparece en el entrenamiento de hoy, que SÍ aparece en cualquier otro día, que seguir editando (`cycleAtt`) no se ve afectado por el aviso, y que desaparece al volver a hoy.
- Suite completa: **1132/1132 OK** (1126 + 6 nuevas), verificado contra la raíz y contra `test/index.html` con `KORTLINE_TEST_INDEX`.
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.77` / `kortline-v3.0.0-dev.77` (raíz, `CLUB_ID="cbjaca"`) y `kortline-v3-test-dev.77` (`/test/`, `CLUB_ID="cbjaca-test"`). Se sube junto con el hotfix de abajo, en el mismo lote a producción y test.

## [Publicado] · kortline-v3 · Hotfix urgente: el arreglo de los puntuales había desaparecido de producción (2026-09-30)

Mario reportó de nuevo "los puntuales en asistencia ahora no aparecen, se pierden en el vacío" — el mismo síntoma que B-GUEST7 (más abajo) ya había arreglado. Investigado a fondo antes de tocar nada: **no era una regresión de código nueva**. Al resolver el incidente del CLUB_ID (producción apuntaba por error al club de pruebas), la reparación consistió en devolver la raíz a la última versión seguramente correcta que teníamos, dev.73 — pero dev.73 es **anterior** a B-GUEST7 (dev.74). Al arreglar el CLUB_ID sin querer se revirtió también el arreglo de los puntuales, que nunca había llegado a subirse a producción como cambio propio. Confirmado leyendo el código realmente publicado (usaba todavía `p.addedAt===fecha` en vez de `_attOnlyActiveOn`) y con la suite de 35 comprobaciones de `guest_att_only.test.js`, que pasa entera contra la versión corregida.

Mario, avisado del motivo exacto, pidió subir todo junto a producción de una vez — dev.74 (B-GUEST7) + dev.75 (B-SYNC2/B-SYNC3/B-SYNC4) + dev.76 (B-TNMERGE1) — en vez de esperar a probar B-TNMERGE1 en el móvil primero, así que esta vez producción y `/test/` se actualizan a la vez con el mismo contenido (dev.76), salvo `CLUB_ID`/`CACHE_VERSION` propios de cada uno.

### Verificado antes de publicar
- Suite completa (1126 comprobaciones) contra la raíz: **1126/1126 OK**.
- Suite completa contra `/test/index.html` (`KORTLINE_TEST_INDEX=test/index.html`): **1126/1126 OK**.
- Diff línea a línea entre raíz y `/test/`: solo difieren `CLUB_ID` (`cbjaca` vs `cbjaca-test`) y `CACHE_VERSION`/nombre de caché — nada de lógica.
- `APP_VERSION` / `CACHE_VERSION`: `3.0.0-dev.76` / `kortline-v3.0.0-dev.76` (raíz, `CLUB_ID="cbjaca"`) y `kortline-v3-test-dev.76` (`/test/`, `CLUB_ID="cbjaca-test"`).

## [Publicado] · kortline-v3 · El botón "Notas de entrenamiento" se quita a favor de lo que ya vive en pase de lista (B-TNMERGE1, 2026-09-24)

Mario, tras probar y aprobar dev.75: "el botón de preparar entrenamiento al lado del pase de lista que no lo usamos nunca, pero los ejercicios y todo dentro del pase de lista me gusta". Aclarado con 3 preguntas (`AskUserQuestion`): quedarse solo con lo que ya había en pase de lista (campo libre de ejercicios + catálogo), conservar de forma sencilla y de solo lectura las pocas notas antiguas ya guardadas, y quitar también el botón de vista semanal en Equipo.

### Cambiado
- Se quita el botón "📝" (notas de entrenamiento) de la tarjeta de cada equipo en "Hoy", junto a "Pasar lista".
- Se quita el botón "NOTAS DE ENTRENAMIENTO" (vista semanal) de la pantalla de Equipo.
- Nada de esto borra datos: `S.trainingNotes` y su sincronización con Firestore siguen exactamente igual que antes; solo desaparece la ENTRADA por botón a la pantalla de escritura, que Mario no usaba.

### Añadido
- Si un día concreto de un equipo ya tenía una nota de entrenamiento guardada de antes (objetivos, foco de la semana, hábitos, contenido técnico/táctico, foto, observaciones por jugador o notas para la próxima sesión), aparece ahora dentro del propio pase de lista de ese día, en una caja de solo lectura ("📝 Nota de entrenamiento guardada de este día") -- para no perder de vista ese puñado de notas ya escritas, sin reabrir la pantalla separada que ya no tiene botón de entrada.

### Probado (jsdom)
- `tests/tnmerge_att_legacy.test.js` (nuevo, 22 aserciones): confirma que "Hoy" y "Equipo" ya no enlazan a la pantalla de notas de entrenamiento, que el resto de botones de Equipo siguen intactos, que la caja de solo lectura no aparece si no hay nota antigua para ese día exacto, que aparece con todos sus campos cuando sí la hay (incluida la foto, tocable para verla en grande), que una nota de otro día no se cuela, que los datos de `S.trainingNotes` no se tocan ni se pierden, y que las funciones de la pantalla antigua (`trainingNoteScreen`, `trainingNotesWeekScreen`, `tn()`) siguen definidas por si hicieran falta más adelante.
- Suite completa: **1126/1126 OK** (1104 + 22 nuevas), verificado contra la raíz y contra `test/index.html` con `KORTLINE_TEST_INDEX`.
- `APP_VERSION`/`CACHE_VERSION`: `3.0.0-dev.76` / `kortline-v3.0.0-dev.76` (root) y `kortline-v3-test-dev.76` (`/test/`).

## [Publicado] · kortline-v3 · Revisión de fiabilidad de la sincronización entre dispositivos (B-SYNC2/B-SYNC3/B-SYNC4, 2026-09-24)

Mario pidió una revisión general en profundidad ("hay bastantes fallos en las sincronizaciones de un dispositivo a otro"), citando dos síntomas: el cumpleaños de una jugadora no salía en "Hoy" si no se entraba al equipo, y la asistencia "a veces cuesta o no llega a otro móvil". Los tres hallazgos de abajo explican ambos síntomas.

### Corregido

- **B-SYNC2** (el bug del cumpleaños, reportado explícitamente). Si cambiabas un dato de un jugador (p. ej. su cumpleaños) sin entrar al equipo, no se actualizaba en otros dispositivos. Causa: desde B-SYNCATT1 (v3.0.0-dev.54), la asistencia y las notas de entrenamiento se escuchan en tiempo real para TODOS los equipos del club a la vez, precisamente para evitar este problema -- pero "jugadoras" y "partidos" se dejaron fuera de ese mecanismo a propósito, bajo la idea de que casi siempre se editan estando dentro de ese equipo. Esa idea dejó de ser cierta en cuanto la pantalla "Hoy" empezó a leer jugadoras (aviso de cumpleaños, B-BDAY1) y partidos (sección "🏀 Partidos") de TODOS los equipos, se estén viendo o no: si un dispositivo no había entrado a un equipo concreto en esa sesión, su copia local de las jugadoras/partidos de ese equipo se quedaba anticuada. Ahora "jugadoras" y "partidos" se escuchan en tiempo real para todos los equipos a la vez, exactamente igual que la asistencia -- "eventos" y "ejercicios" siguen por equipo bajo demanda, porque nada fuera de la propia pantalla del equipo los necesita.
- **B-SYNC4** (muy probablemente la causa principal de "a veces no llega la asistencia a otro móvil", encontrado durante esta revisión, no reportado explícitamente por nadie). `_diffSessions()` -- la función que decide qué asistencia/notas de entrenamiento hay que subir a Firestore en cada sincronización -- solo se defendía de recibir `undefined` al construir la lista de fechas a comparar, pero luego las leía sin esa protección. `_lastSyncedSnapshot` (con qué se compara) arranca en `null` en CADA apertura de la app -- vive solo en memoria, nunca en localStorage -- y sigue en `null` hasta que algo remoto cambie de verdad o hasta que una subida tenga éxito. Si lo primero que hacía un entrenador al abrir la app era pasar lista de un equipo con historial de asistencia ya existente (el caso normal: casi siempre hay historial) y nada había cambiado remotamente desde la última vez, esa primerísima sincronización de la sesión reventaba con un error silencioso (capturado, solo un aviso por consola) -- la asistencia se quedaba a salvo en ESE dispositivo pero nunca llegaba a Firestore, así que ningún otro móvil la veía. Corregido dando a `curSess`/`prevSess` el mismo `||{}` que ya tenía la construcción de claves.
- **B-SYNC3** (red de seguridad para cualquier fallo de sincronización que quede, incluido el propio B-SYNC4 mientras alguien no haya actualizado): antes, si UN intento de sincronización fallaba por el motivo que fuera, el error solo se registraba por consola y no se reintentaba hasta que el entrenador tocase otra cosa en la app. Si cerraba la app justo después de ese fallo (el caso típico: pasar lista y salir del pabellón con mala cobertura), ese cambio podía quedarse sin sincronizar indefinidamente. Ahora un fallo programa un reintento automático (reutilizando el propio mecanismo de espera mínima entre envíos, ~3s), y además se comprueba activamente si hay algo pendiente de subir en cuanto el dispositivo recupera conexión (evento `online`) y en cuanto la app vuelve a primer plano (`visibilitychange`) -- sin depender de que el usuario haga ningún cambio nuevo.

### Probado (jsdom)

- `tests/session_sync_all_teams.test.js` ampliado (10 comprobaciones nuevas, B-SYNC2): listener de jugadoras y de partidos para un equipo NO abierto (antes 0), eventos/ejercicios siguen sin escucharse hasta entrar al equipo, un cumpleaños de hoy de una jugadora de un equipo no abierto aparece en "Hoy" sin entrar a ese equipo, lo mismo para un partido de hoy, y que al borrarse un equipo se cortan también sus listeners nuevos.
- `tests/cloud_sync_first_run.test.js` nuevo (6 comprobaciones, B-SYNC4): reproduce exactamente el escenario real (asistencia ya existente + `_lastSyncedSnapshot` a null) y confirma que la primera sincronización de la sesión ya no revienta y sí llega a Firestore, tanto la asistencia de hoy como la de un día anterior y las notas de entrenamiento; una segunda sincronización sin cambios no reenvía nada de más.
- `tests/cloud_sync_retry.test.js` nuevo (7 comprobaciones, B-SYNC3): un fallo de sincronización se reintenta solo sin que el usuario haga nada más, el evento `online` y `visibilitychange` disparan una comprobación de lo pendiente, y el camino feliz (sin fallos) sigue funcionando igual que antes.
- Los tres fixes se verificaron además revirtiéndolos uno a uno: las comprobaciones nuevas relevantes de cada uno fallan sin su fix correspondiente.
- Suite completa: 1104/1104.
- CACHE_VERSION → `kortline-v3.0.0-dev.75`. APP_VERSION sincronizada.

## [Publicado] · kortline-v3 · Un jugador puntual reutilizado desde "Más frecuentes" desaparecía del pase de lista (B-GUEST7, 2026-09-22)

### Corregido

- **B-GUEST7**. Reportado por Mario (Cadete Masculino, 21/09): al seleccionar jugadores puntuales ya existentes en "🔄 + Invitado puntual" → "Más frecuentes" y pulsar "Añadir seleccionados", su asistencia se guardaba correctamente por dentro, pero el jugador desaparecía sin más del pase de lista de ese día — "se pierden en el vacío". Causa: `_isPlayerActiveOn()` ya decidía correctamente si un puntual de entreno "cuenta" en una fecha dada mirando `p.attDates` (todos los días en los que se ha reutilizado, desde B-GUEST4), pero **tres sitios** que necesitan la misma decisión (el propio pase de lista `att()`, la tarjeta de cada equipo en la pantalla "Hoy", y el resumen de WhatsApp `buildDailyText`) nunca se migraron a esa función centralizada y seguían comparando solo `p.addedAt===fecha` — la fecha de ALTA, que nunca cambia al reutilizar al jugador otro día distinto. En cuanto se reutilizaba un puntual desde "Más frecuentes" (o al volver a escribir su nombre a mano) en un día posterior a su alta, esos tres sitios dejaban de reconocerlo aunque su sesión sí tuviera el dato guardado. Se extrajo un helper único (`_attOnlyActiveOn`, usado también ahora dentro de `_isPlayerActiveOn`) y se corrigieron los tres sitios para usarlo. Retrocompatible: un puntual muy antiguo sin el campo `attDates` sigue funcionando exactamente igual que antes (fallback a `addedAt`).

### Probado (jsdom)

- `tests/guest_att_only.test.js` ampliado (14 comprobaciones nuevas): reproduce el escenario exacto (alta un día, reutilización desde "Más frecuentes" una semana después) y comprueba que el puntual reutilizado aparece en `att()` y en `buildDailyText` del nuevo día, que sigue apareciendo también en su día de alta original, que un día en el que nunca se le añadió sigue sin mostrarlo, y que un puntual legado sin `attDates` mantiene el comportamiento previo (solo su día de alta). Verificado además que, revirtiendo el fix, estas dos comprobaciones fallan — confirma que el test detecta el bug real.
- Suite completa: 1081/1081.
- CACHE_VERSION → `kortline-v3.0.0-dev.74`. APP_VERSION sincronizada.

## [Sin publicar] · kortline-v3 · Un entrenamiento sorpresa con asistencia guardada hoy no aparecía en "Hoy" (B-HOY2, 2026-09-20)

### Corregido

- **B-HOY2**. Reportado por el usuario probando `/test/`: "cuando en un entrenamiento guardas la asistencia de un entrenamiento sorpresa, debe salir en Hoy si ha sido hoy". La app ya tenía el botón "＋ Añadir actividad" → "🏋️ Entrenamiento sorpresa" (fuera del horario semanal fijo del equipo), pero solo abría el pase de lista de ese equipo para hoy — la pantalla "Hoy" seguía construyendo su lista de entrenamientos mirando ÚNICAMENTE el horario semanal fijo (`t.schedule.hasOwnProperty(todayIdx())`), sin comprobar nunca si ya se había guardado una sesión de asistencia para hoy. Un equipo sin hora fija ese día de la semana quedaba invisible en "Hoy" pasara lo que pasara, aunque el entrenador ya hubiera pasado lista de verdad. Ahora `hoy()` incluye también los equipos que, sin estar programados ese día, ya tienen una sesión de asistencia guardada para hoy — se muestran igual que un entrenamiento programado (badge "✓ Pasada", contador "HOY"), siempre al final de la lista (un entrenamiento sorpresa nunca tiene hora fija) y sin duplicarse si el equipo además sí estaba programado. De paso se blindaron dos accesos a `t.schedule[ti]` que asumían que el campo `schedule` siempre existía (cierto para cualquier equipo dado de alta/editado desde entonces, pero no para un dato muy antiguo sin ese campo).

### Probado (jsdom)

- `tests/hoy_screen.test.js` ampliado (7 comprobaciones nuevas): un entrenamiento sorpresa con sesión de hoy aparece en "Hoy" como "✓ Pasada"; sin ninguna sesión guardada no aparece (no hay nada que avisar todavía); un equipo sin el campo `schedule` en absoluto no revienta la pantalla ni con ni sin sesión de hoy; y un equipo ya programado hoy que además tiene sesión guardada no se duplica en la lista.
- Suite completa: 1067/1067.
- CACHE_VERSION → `kortline-v3.0.0-dev.73`. APP_VERSION sincronizada.

## [Sin publicar] · kortline-v3 · Ejercicios en vivo: los controles y resultados pasan a vivir en el día del entrenamiento, no en el catálogo (B-DLS8, 2026-09-20)

### Cambiado

- **B-DLS8**. Un primer intento (historial agregado por ejercicio del catálogo, con informe de temporada por jugador) se probó en `/test/` y el usuario pidió cambiar el planteamiento de raíz: *"el catalogo de ejercicios vamos a dejarlo para explicar ejercicios que se podrian hacer que ya tiene ese equipo [...] mejor en catalogo de ejercicios no, que quede guardado en el dia en el planteamiento de la sesion"*. El Catálogo de ejercicios pasa a ser **solo referencia** (qué ejercicios existen y cómo son, sin que importe si hay varios con el mismo nombre — se puede repetir "Contraataque de 11" las veces que haga falta), y arrancar/continuar/ver el resultado de un ejercicio con estadísticas en vivo pasa a vivir **siempre en el día concreto del entrenamiento** (el pase de lista de esa fecha), archivado por sesión/día. El Catálogo y el picker "Ejercicios de la sesión" pierden todos sus controles de en vivo — solo conservan la insignia de referencia (🎯 EN VIVO / ⏱️ FINAL PARTIDO). El pase de lista del día (`att()`) muestra ahora, para cada ejercicio en vivo adjuntado a ese día, una tarjeta con "🏀 Iniciar en vivo"/"⏱️ Configurar mini-partido" (si no hay nada empezado hoy), "▶ Continuar (mm:ss)" (si hay una sesión de hoy en curso) y "📊 Ver resultado de hoy" (si ya hay al menos una sesión de hoy terminada — abre el resumen directo, o un selector si el mismo ejercicio se repitió el mismo día). El almacenamiento interno no cambia — sigue siendo el mismo `S.drillLive[equipo][ejercicio]` de siempre, con fecha propia por sesión, nunca se borra nada — solo cambia cómo se accede desde la interfaz.

### Probado (jsdom)

- `tests/dls.test.js`: 19 comprobaciones nuevas sustituyen a las del planteamiento descartado — adjuntar un ejercicio al día copiando su tipo, que una sesión de OTRO día no cuente para el día actual, los tres estados de la tarjeta del día (iniciar/continuar/ver resultado), abrir directo con una sola sesión de hoy frente al selector con dos, y el aviso por toast sin sesiones guardadas.
- Suite completa: 1056/1056.
- CACHE_VERSION → `kortline-v3.0.0-dev.72`. APP_VERSION sincronizada.

## [Sin publicar] · kortline-v3 · El tipo de ejercicio rellena solo nombre y categoría (B-DLS6, 2026-09-19)

### Añadido

- **B-DLS6**. Sobre el selector "Tipo de ejercicio" (ver B-DLS3 más abajo): elegir "Contraataque de 11" o "Final de partido" al dar de alta o editar un ejercicio del catálogo rellena solo el nombre y la categoría "de libro" de ese tipo (Ataque/Táctica y Partido/Situaciones respectivamente) — el usuario puede cambiar el nombre después con total libertad, el autorrelleno no se reimpone salvo que se vuelva a elegir un tipo explícitamente. "Tipo de ejercicio" pasa a ser el PRIMER campo del formulario (antes de Nombre y Categoría), para que tenga sentido elegirlo antes de que autorrellene lo demás. Elegir "Normal" no toca nada.

### Probado (jsdom)

- `tests/dls.test.js` ampliado (9 comprobaciones nuevas): el autorrelleno no actúa hasta elegir un tipo, cada tipo rellena su nombre/categoría exactos, el nombre queda editable después, volver a "Normal" no toca nada, y el nuevo orden de campos.
- Suite completa: 1040/1040.
- CACHE_VERSION → `kortline-v3.0.0-dev.70`. APP_VERSION sincronizada.

## [Sin publicar] · kortline-v3 · Ejercicios en vivo: el historial nunca se guardaba de verdad + selector de jugador más rápido (B-DLS4/B-DLS5, 2026-09-19)

### Corregido

- **B-DLS4** — bug real de pérdida de datos. Reportado por el usuario: "deben de guardarse las estadísticas... si no se pierde al cerrar la aplicación". Desde que se introdujo el historial de ejercicios en vivo (`S.drillLive`, B-DLS1), cada acción durante un ejercicio guardaba bien el estado en memoria, pero `save()` nunca escribía esa clave en `localStorage`, `load()` nunca la leía de vuelta al arrancar, y la sincronización con Firestore tampoco la incluía. Todo el historial de "Contraataque de 11"/"Final de partido" vivía única y exclusivamente en la memoria de esa pestaña del navegador — se perdía sin ningún aviso al cerrar la app, refrescar, o recibir cualquier otra sincronización. Corregido en las tres capas (localStorage, sincronización con Firestore por documento — un documento por sesión, mismo patrón que partidos/eventos/ejercicios —, y exclusión del segundero del cronómetro de la comparación de cambios para no disparar una sincronización de más cada segundo).

### Cambiado

- **B-DLS5**. El usuario, tras usar "Contraataque de 11" en un entrenamiento real: "el juego va muy rápido... tienes que encontrar o acordarte de tres nombres en 2 segundos". El selector de "¿quién ha hecho X?" quitaba por completo de la rejilla al jugador no elegible en ese paso concreto, recolocando a todos los demás en cada pregunta encadenada — ahora la rejilla muestra SIEMPRE la plantilla completa de la sesión, en el mismo orden en las 3 preguntas encadenadas, con el jugador excluido atenuado en su sitio de siempre en vez de desaparecer. Tarjetas también más grandes y legibles (más padding, texto más grande).

### Probado (jsdom)

- `tests/drilllive_persistence.test.js` (nuevo, 16 comprobaciones): round-trip guardar → "cerrar app" → recargar, y el aplanado/reconstrucción sin pérdida para la sincronización con Firestore.
- `tests/drilllive_cloud_sync.test.js` (nuevo, 8 comprobaciones, con mock de Firestore): una sesión en vivo se sube de verdad como documento propio, el contenido llega íntegro, y un tick del cronómetro no dispara una sincronización de más.
- `tests/dls.test.js` ampliado (6 comprobaciones nuevas): la rejilla sigue mostrando a los 3 jugadores de la sesión (no solo los elegibles), el excluido es un elemento atenuado no pulsable, el resto sigue pulsable con normalidad, y el aumento de tamaño de fuente/padding.
- Suite completa: 1032/1032.
- CACHE_VERSION → `kortline-v3.0.0-dev.69`. APP_VERSION sincronizada.

## [Sin publicar] · kortline-v3 · "Contraataque de 11" pasa a ser un tipo de ejercicio + nuevo tipo "Final de partido" (B-DLS3, 2026-09-18)

### Añadido

- **B-DLS3**. Dos peticiones del usuario tras probar el rediseño de Ejercicios en vivo (B-DLS2, más abajo): (1) que "Contraataque de 11" deje de ser un checkbox genérico que cualquier ejercicio del catálogo puede activar, y pase a ser un TIPO concreto a elegir ("Normal" / "Contraataque de 11" / "Final de partido"); y (2) un tipo de ejercicio nuevo, **"Final de partido"** — un mini-partido con cuenta atrás configurable en minutos y segundos (para poder fijar situaciones tipo "quedan 2:36") donde uno de los dos equipos puede empezar con una ventaja real (marcador de salida exacto por equipo). Los dos equipos se forman por asignación manual del entrenador (sin reparto automático), con la opción de activar estadísticas individuales completas además del simple marcador — en ese caso el marcador de cada equipo se calcula solo a partir de los puntos reales anotados por sus jugadores, reutilizando tal cual todo el motor ya existente de "Contraataque de 11" (tiros, rebotes, robos, pérdidas, asistencias, tapones, deshacer). Los ejercicios "Contraataque de 11" ya existentes (con el checkbox viejo) siguen funcionando exactamente igual, sin que el usuario tenga que volver a configurarlos.

### Probado (jsdom)

- `tests/dls.test.js` ampliado (40 comprobaciones nuevas, 142 en total): retrocompatibilidad con el checkbox viejo, el selector de tipo y sus insignias, el reparto manual de equipos (asignar/desasignar/cambiar), validación de que ambos equipos necesitan al menos un jugador, modo solo-marcador completo y modo con estadísticas individuales (cálculo correcto del marcador a partir de los tiros reales), y que el historial de varias sesiones de "Final de partido" no se pisa entre sí.
- Suite completa: 1002/1002.
- CACHE_VERSION → `kortline-v3.0.0-dev.68`. APP_VERSION sincronizada.

## [Sin publicar] · kortline-v3 · Fix botón "Añadir" de jugador nuevo tapando el input en Ejercicios en vivo (2026-09-18)

### Corregido

- Reportado por el usuario probando `/test/`: el botón "Añadir" junto al campo "+ jugador nuevo" del setup de un ejercicio en vivo se comía casi todo el ancho de la fila (heredaba `width:100%` de su clase por defecto dentro de un contenedor flex), dejando el input del nombre aplastado e ilegible mientras se escribía. Corregido con `width:auto` explícito, mismo patrón ya usado en otros botones de ancho fijo de la app.

### Probado (jsdom)

- Nueva comprobación en `tests/dls.test.js`: el botón "Añadir" tiene `width:auto` explícito en su estilo.
- Suite completa: 957/957.
- CACHE_VERSION → `kortline-v3.0.0-dev.67`. APP_VERSION sincronizada.

## [Sin publicar] · kortline-v3 · Rediseño completo de "Ejercicios en vivo" (B-DLS2, 2026-09-18)

### Cambiado

- **B-DLS2**. El usuario pidió rehacer el primer intento (B-DLS1, más abajo) porque "está para rellenar muy feo" y quería algo "súper profesional y con la estética de la aplicación". El selector de jugadores (para empezar un ejercicio y para "¿quién ha hecho X?" durante él) pasa a usar el mismo componente visual que la convocatoria de partido. Nuevo campo opcional "Apodo" en la ficha del jugador, y un ajuste fijo por equipo en Ajustes ("Nombre"/"Apodo"/"Apellido") para decidir cómo se muestra durante el ejercicio. Valoración propia del ejercicio (más comedida que la de un partido real: un 2 anotado vale 1 punto, un 3 vale 2, el resto igual que en partidos), con el resumen final ordenado de mayor a menor valoración. Tiros fallados configurables por sesión (registrarlos o no, y si restan a la valoración o no — por defecto se registran pero NO restan). Panel de botones de estadísticas completo y SIEMPRE visible (rebote/robo/asistencia sueltos, además de los ya encadenados tras un tiro/pérdida), para poder anotar algo que no encaje en el flujo automático. Nuevo botón "✕ Cancelar" en mitad de una cadena de preguntas, que deshace TODOS los pasos ya registrados de esa acción concreta (no solo el último, como ya hacía "Deshacer última acción"). El picker de ejercicios de la sesión del día ("Ejercicios de la sesión") pasa también a ofrecer los mismos controles en vivo que ya había en el Catálogo del equipo, no solo desde ahí.

### Probado (jsdom)

- `tests/dls.test.js` reescrito por completo para el nuevo diseño (96 comprobaciones).
- `tests/dls_nickname_settings.test.js` (nuevo, 10 comprobaciones): el campo Apodo de la ficha y el selector de Ajustes del club.
- Suite completa: 956/956.
- CACHE_VERSION → `kortline-v3.0.0-dev.66`. APP_VERSION sincronizada.

## [Sin publicar] · kortline-v3 · Dos bugs reales de "hueco fantasma" al borrar jugadores/equipos (B-DELP1/B-DELT1, 2026-09-17)

### Corregido

- **B-DELP1**. Borrar un jugador solo lo quitaba de la plantilla — nunca de la convocatoria/titulares/capitán de ningún partido, ni de la convocatoria de ningún evento. Como los límites de convocados (12, FIBA) y titulares (5) comprueban el tamaño bruto de esos arrays sin filtrar si el jugador sigue existiendo, un jugador borrado que ya estuviera convocado o de titular dejaba ese hueco ocupado para siempre, sin ninguna pista visual de por qué (la fila fantasma nunca se pinta, así que el hueco "parece" libre pero bloquea añadir a nadie más). Al confirmar el borrado, ahora se limpian esas referencias en TODOS los partidos y eventos del equipo — las estadísticas ya registradas de partidos ya jugados no se tocan. De paso, no se deja borrar a un jugador que esté EN PISTA ahora mismo en un partido en directo (hay que sustituirlo primero).
- **B-DELT1**. Borrar un equipo avisaba de que se borrarían "todos los jugadores, entrenamientos y partidos", pero dejaba huérfanos para siempre los eventos/convocatorias sueltas, el catálogo de ejercicios, su historial de estadísticas en vivo y las notas de entrenamiento diarias — datos que nunca vuelven a aparecer en ningún sitio (los ids de equipo no se reutilizan) pero siguen ocupando espacio real en Firestore/localStorage. Completada la limpieza para que también borre esas 4 estructuras.

### Probado (jsdom)

- `tests/roster_delete_cleanup.test.js` (nuevo, 22 comprobaciones).
- `tests/team_delete_cleanup.test.js` (nuevo, 9 comprobaciones).
- Suite completa: 909/909.
- CACHE_VERSION → `kortline-v3.0.0-dev.65`. APP_VERSION sincronizada.

## [Sin publicar] · kortline-v3 · Fix z-index del modal de fusión de puntuales duplicados + fix real del CI en rojo (B-GUEST6/B-CI2, 2026-09-17)

### Corregido

- **B-GUEST6**. Reportado por el usuario probando `/test/`: al pulsar "Fusionar" en el modal de puntuales duplicados, el diálogo de confirmación real quedaba TAPADO detrás del propio modal de duplicados (z-index invertido) — había que cancelar el modal de duplicados a ciegas para poder confirmar. Corregido bajando su z-index por debajo del de cualquier diálogo de confirmación de la app, igual que el resto de modales normales; corregido preventivamente el mismo fallo latente en el picker de jugador puntual.
- **B-CI2**. Tras B-CI1 (ver `/test/` más abajo, sección de Auditoría/CI) el workflow de GitHub Actions seguía en rojo — un test (`version_and_backup_removal.test.js`) leía `index.html`/`sw.js` de la raíz por su cuenta, en vez de a través del harness compartido, así que en CI (donde la raíz se queda congelada a propósito por debajo de `/test/`) comparaba versiones de dos sitios distintos. Corregido sin tocar ni un byte de `index.html`/`sw.js` — solo el test.

### Probado (jsdom)

- `tests/guest_dupes_zindex.test.js` (nuevo, 10 comprobaciones).
- Suite completa: 878/878 (verificado también dentro de una réplica exacta del estado divergente real de GitHub, con `KORTLINE_TEST_INDEX`, para reproducir fielmente lo que corre CI).
- CACHE_VERSION → `kortline-v3.0.0-dev.64`. APP_VERSION sincronizada.

## [Sin publicar] · kortline-v3 · Fix "dar de alta el mismo día sigue mostrando la ambulancia" + arreglo del CI en rojo (B-INJ4/B-CI1, 2026-09-17)

### Corregido

- **B-INJ4**. Reportado por el usuario: al dar de alta médica a un jugador el MISMO día en que vuelve, la ambulancia/badge de lesionado seguía saliendo ese día en el pase de lista — el rango de la lesión archivada trataba su fecha de fin como inclusiva. Ahora es exclusiva: el propio día del alta se comporta como un día normal en cuanto se pulsa el botón, sin afectar a los días anteriores dentro del rango.
- **B-CI1**. El workflow "Tests" de GitHub Actions salía en rojo en casi todos los pushes recientes (sin ser un bug real de la app) porque los tests siempre cargaban el `index.html` de la raíz del repo, que se queda deliberadamente por detrás de `/test/` mientras algo está en pruebas — cualquier test nuevo para una función que solo existiera en `/test/` reventaba en CI aunque funcionara bien. El harness ahora respeta una variable de entorno para poder validar explícitamente contra `/test/`, que es justo lo que valida el workflow.

### Probado (jsdom)

- `tests/injury_recovery_same_day.test.js` (nuevo, 13 comprobaciones).
- Suite completa: 878/878, verificada con y sin la variable de entorno de CI.
- CACHE_VERSION → `kortline-v3.0.0-dev.63`. APP_VERSION sincronizada.

## [Sin publicar] · kortline-v3 · Cumpleaños de jugadores (B-BDAY1, 2026-09-16)

### Añadido

- **B-BDAY1**. Petición del usuario. Nuevo campo opcional de fecha de nacimiento completa en la ficha del jugador (para poder anunciar la edad exacta que cumple). Aviso decorativo en el pase de lista del equipo el día del cumpleaños, y un aviso agregado de TODOS los equipos del club en la pantalla "Hoy" — a propósito fuera del bloque de "sin actividad hoy", porque si el cumpleaños cae un día sin entreno de ese equipo es precisamente cuando más falta hace que se vea ahí.

### Probado (jsdom)

- `tests/birthday_reminder.test.js` (nuevo, 16 comprobaciones).
- CACHE_VERSION → `kortline-v3.0.0-dev.62`. APP_VERSION sincronizada.

## [Sin publicar] · kortline-v3 · Aviso de vuelta de lesión en el pase de lista (B-INJ3, 2026-09-16)

### Añadido

- **B-INJ3**. Petición del usuario: "que salga un aviso ese día, si quieres dar alta médica o dar otra estimación, y si omite sigue lesionada hasta dar alta médica". Banner en el pase de lista, desde la fecha de vuelta estimada de un jugador lesionado hasta que se actúe (cada día, no solo el día exacto), con tres botones: dar de alta médica, poner una nueva fecha estimada, u omitir por hoy (reaparece al día siguiente si sigue sin resolverse).

### Probado (jsdom)

- `tests/injury_reminder.test.js` (nuevo, 14 comprobaciones).
- CACHE_VERSION → `kortline-v3.0.0-dev.61`. APP_VERSION sincronizada.

## [Sin publicar] · kortline-v3 · Bug real de asistencia con jugadores lesionados + tipo de lesión y vuelta estimada (B-INJ1/B-INJ2, 2026-09-16)

### Corregido

- **B-INJ1/B-INJ2** — bug real reportado en PRODUCCIÓN. Un jugador lesionado y justificado aparecía con 100% de asistencia en Historial en vez de reflejar su baja. El pase de lista pintaba visualmente a un lesionado sin marca explícita como "justificado", pero esa pintura nunca llegaba a guardarse — y el resto de pantallas que cuentan asistencia (Historial, gráficas, exports, resumen de "Hoy", WhatsApp) leían el valor crudo guardado y trataban la ausencia de marca como "presente", sin mirar si el jugador estaba lesionado ese día. Corregido con un único punto de verdad reutilizado en los ~13 sitios que cuentan asistencia.

### Añadido

- Tipo de lesión (con sugerencia automática de duración típica) y fecha de vuelta estimada, editable a mano en cualquier momento, visible en la Plantilla y en Riesgo FEB.

### Probado (jsdom)

- `tests/injury_attendance_bug.test.js` (nuevo, 12 comprobaciones).
- `tests/injury_type_estimate.test.js` (nuevo, 22 comprobaciones).
- CACHE_VERSION → `kortline-v3.0.0-dev.60`. APP_VERSION sincronizada.

## [Sin publicar] · kortline-v3 · Picker de jugador puntual: rediseño + género de equipo + fusión de duplicados (B-GUEST5, 2026-09-16)

### Cambiado

- **B-GUEST5**. Sustituye por completo a un primer intento (checkboxes HTML sencillos, dev.58) que el usuario encontró "soso" y con un flujo distinto al deseado. Nuevo picker unificado con el mismo componente visual que la convocatoria de partido, tanto para jugadores "más frecuentes" como para traer a alguien de categoría inferior — con selección múltiple y un único botón de confirmar. Nuevo campo "Género" en el equipo, usado para filtrar correctamente qué categoría inferior ofrecer. Deduplicación automática por nombre al traer o dar de alta un puntual, para no crear entradas repetidas sin querer.

### Añadido

- Herramienta "🔍 Puntuales duplicados" para fusionar entradas ya duplicadas de antes de que existiera la deduplicación automática, sin perder ningún dato (asistencia, estadísticas de partido, convocatorias).

### Probado (jsdom)

- `tests/guest_picker.test.js` reescrito por completo (80 comprobaciones).
- CACHE_VERSION → `kortline-v3.0.0-dev.59`. APP_VERSION sincronizada.

## [Sin publicar] · kortline-v3 · Estadísticas en vivo del catálogo de ejercicios (B-DLS1, 2026-09-16)

### Añadido

- **B-DLS1**. Petición del usuario: estadísticas en vivo (tiros, rebotes, pérdidas, robos, asistencias, tapones) para cualquier ejercicio del catálogo marcado como "con estadísticas en vivo", lanzables desde Equipo → Catálogo de ejercicios, con cronómetro pausable, deshacer última acción, y confirmación antes de terminar. Historial completo por ejercicio, con fecha propia por sesión, que nunca se borra ni se sobrescribe (ni siquiera si se borra el ejercicio del catálogo).

### Probado (jsdom)

- `tests/dls.test.js` (nuevo, 59 comprobaciones).
- CACHE_VERSION → `kortline-v3.0.0-dev.57`. APP_VERSION sincronizada.

## [Sin publicar] · kortline-v3 · Excluir la pretemporada de las estadísticas de asistencia (2026-09-10)

### Añadido

- **B-SEASON1**. Petición del usuario: los entrenamientos de pretemporada (este año, antes del 14/09) no deben contar en las estadísticas de asistencia. Nueva fecha configurable **"Inicio de temporada"** en Ajustes → Estadísticas y exportación (junto al umbral de riesgo FEB), vacía por defecto (ningún club se ve afectado sin tocarla). A partir de ahí, cualquier entrenamiento anterior a esa fecha sigue registrándose exactamente igual que cualquier otro — pasar lista funciona igual, Historial y la hoja "Sesiones" del Excel siguen mostrando esos días tal cual pasaron — pero deja de contar en los AGREGADOS de temporada: % de asistencia (pantalla Equipo y Estadísticas), riesgo FEB, racha de ausencias, gráficas, informe PDF, hojas "Jugadores"/"Mensual"/"Riesgo FEB" del Excel, resumen semanal por WhatsApp, y el snapshot de asistencia que se congela al marcar una lesión. Nuevo punto único `_isDateInSeason(date)`, aplicado en `_sessForPlayer` (de donde beben `_countAtt` y casi todos los sitios anteriores) y explícitamente en los pocos sitios que no pasan por ahí (`computeInjurySnapshot`, la media mensual de Historial, las gráficas y los exports) — siguiendo el mismo patrón de "punto único" que ya se usó para la fecha de alta del jugador (`_isPlayerActiveOn`, B-GUEST3), para no reabrir el mismo bug de reimplementaciones sueltas que se desincronizan. Si un equipo solo tiene pretemporada registrada todavía, la pantalla Estadísticas lo explica en vez de enseñar una tabla vacía confusa, con acceso directo a Historial.

### Probado (jsdom)

- `tests/season_cutoff.test.js` (nuevo, 20 comprobaciones): sin `seasonStart` configurado no cambia nada (comportamiento de siempre); con el corte activo, `team()`/`stats()`/`hist()` (solo la media del mes, no el día a día)/`computeInjurySnapshot()` excluyen correctamente la pretemporada de sus agregados mientras el registro día a día se mantiene intacto; el aviso de "solo hay pretemporada" en Estadísticas; y el campo de Ajustes se precarga, guarda y permite volver a desactivar el corte (vacío → `null`, no cadena vacía).
- Suite completa: 652/652 en 49 archivos.
- CACHE_VERSION → `kortline-v3.0.0-dev.55`. APP_VERSION sincronizada.

## [Sin publicar] · kortline-v3 · La asistencia de un equipo no visible no llegaba a otros dispositivos hasta entrar en ese equipo (2026-09-10)

### Corregido

- **B-SYNCATT1**. Reportado por el usuario: "al pasar una asistencia de un equipo que no está en la pantalla de hoy [...] hasta que no entro en el equipo no lo recarga en otros dispositivos". La sincronización en tiempo real con Firestore tenía dos niveles: a nivel de club (datos del club y la lista de equipos), un único listener activo siempre desde que se entra en la app; a nivel de equipo (jugadoras, partidos, eventos, ejercicios, **asistencia** y notas de entrenamiento), un listener que solo cubría el equipo que ese dispositivo concreto tuviera abierto en pantalla en ese momento (`S.teamId`), y que se desconectaba y reconectaba a otro equipo cada vez que se navegaba a un equipo distinto (`render()` comparaba `S.teamId` contra el último equipo escuchado). Si el Entrenador A pasaba asistencia de un equipo que el Entrenador B no tenía abierto en su pantalla — de hoy o de cualquier otro día — ese cambio nunca llegaba al dispositivo de B: nada estaba escuchando ese equipo. La pantalla "Hoy" de B parecía "no actualizarse con lo que ponen los demás", aunque en realidad nunca había estado recibiendo esos datos. Se separa la asistencia (`sessions`) y las notas de entrenamiento (`trainingNotes`, mismo mecanismo) del resto de colecciones por equipo: ahora se escuchan para **todos los equipos del club a la vez**, se estén viendo en pantalla o no, con un listener por equipo que se conecta nada más entrar en la app (o nada más darse de alta un equipo nuevo) y se desconecta solo si ese equipo se borra del club — sin esperar a que nadie navegue hasta ahí. El resto de colecciones por equipo (jugadoras, partidos, eventos, ejercicios) se quedan como estaban: por equipo, bajo demanda, ya que se editan casi siempre estando dentro de ese equipo y no era el problema reportado.

### Probado (jsdom)

- `tests/session_sync_all_teams.test.js` (nuevo, 18 comprobaciones): usa un mock mínimo de Firestore inyectado en el harness (`loadApp({firebase})`, nuevo parámetro opcional — quita las etiquetas `<script>` del SDK real de Firebase del HTML antes de cargarlo en jsdom, para no depender de red ni arriesgarse a tocar el proyecto real) para comprobar que, con dos equipos en el club y viendo solo uno de ellos, hay un listener de asistencia conectado para AMBOS equipos; que una asistencia de un día cualquiera escrita en el equipo que no se está viendo llega igualmente a `S.sessions`; que lo mismo ocurre con las notas de entrenamiento; que borrar un equipo del club desconecta su listener de asistencia sin afectar al del otro; y que renderizar/navegar no duplica listeners ya conectados. **Comprobación añadida a petición del usuario** ("puedes probarlo es que antes no lo hacia"): con la pantalla "Hoy" ya renderizada y sin tocar nada, la tarjeta de un equipo que no es el que se está viendo (con entrenamiento programado hoy) pasa sola de "Pendiente" a "✓ Pasada" en cuanto llega la asistencia de ese equipo por el listener — comprobando el HTML real de la pantalla, sin llamar a `render()` a mano ni navegar a "pasar lista". Esta zona no tenía ninguna cobertura de test antes (los 613 tests existentes cargan `index.html` sin `firebase`, en modo local).
- Suite completa: 632/632 en 48 archivos.
- CACHE_VERSION → `kortline-v3.0.0-dev.54`. APP_VERSION sincronizada. Sin cambios en `index.html`/`sw.js` respecto al commit anterior — solo se amplía el test, no hace falta volver a subir el número de build ni regenerar `/test/`.

## [Sin publicar] · kortline-v3 · Dos bugs reales: catálogo de ejercicios no sobrevivía a un refresco offline + picker individual del rival ofrecía nuestra propia plantilla (2026-09-10)

### Corregido

- **B-DRILLSAVE1** (pendiente de la sesión anterior, sin llegar a documentarse en CONTINUATION.md antes de esta). `save()` — la función que vuelca `S` a `localStorage` en cada acción — no incluía la clave `"cbj:drills"`, a diferencia de `load()` y de `_persistLocalCacheOnly()` (el volcado que sí se dispara al recibir cambios de Firestore), que sí la tenían. En la práctica esto era invisible casi siempre porque Firestore reescribe `S.drills` en cuanto sincroniza — pero si un entrenador editaba el catálogo de ejercicios del equipo (`saveDrill`/`deleteDrill`, ambas llaman a `save()`) estando sin cobertura, y refrescaba la página o cerraba la pestaña antes de que la sincronización con la nube llegara a completarse, esa edición se perdía por completo al recargar: `load()` reconstruía `S.drills` desde `localStorage`, que nunca había llegado a recibir el cambio. El resto del estado (equipos, jugadores, sesiones, eventos, notas de entrenamiento...) sí sobrevivía a ese mismo escenario porque sus claves sí estaban en `save()`. Se añade `lsSet("cbj:drills",S.drills)` a `save()`, siguiendo el mismo patrón que ya usan `sessions`/`events`/`trainingNotes`.
- **B-RIVALPICK1** (pendiente de la sesión anterior, sin confirmar; investigado a fondo antes de tocar nada, como se pidió — y resultó ser un bug real, más amplio de lo sospechado). La sospecha era sobre faltas individuales de jugadoras rivales; el bug real afecta a **cualquier** acción individual (puntos, rebotes, asistencias, robos, tapones, pérdidas y faltas), no solo faltas. `openActionPicker()` — el modal "¿Quién?" que se abre al tocar un botón de acción en el partido en vivo — construía su lista de jugadoras siempre a partir de nuestra propia plantilla (`pl(S.teamId)`) y de `m.live.onCourt`, sin mirar nunca `m.live.activeTeam`. Con la plantilla del rival completa (5+, modo de seguimiento individual — el caso con menos de 5 ya estaba cubierto desde dev.38 por el "modo equipo" de B-RIVAL1), estar en la pestaña Rival y tocar cualquier botón de acción abría el picker con **nuestras** jugadoras en pista, nunca con las del rival — cualquier estadística del rival podía acabar apuntada, por error, a una jugadora nuestra. `liveAction()` en sí ya distinguía bien el pid rival una vez elegido (vía `isRivalPid`); el hueco estaba enteramente en qué lista ofrecía el picker. El test de regresión de B-RIVAL1 (`rival_team_mode.test.js`, caso C, "sin regresión") solo comprobaba que el HTML seguía conteniendo la cadena `"openActionPicker("` con plantilla rival completa — nunca comprobó qué jugadoras aparecían dentro. Se corrige `openActionPicker()` para que, cuando `m.live.activeTeam==="rival"`, use `m.rivalPlayers` y `m.live.rivalOnCourt` (con sus stats de `m.live.rivalStats`) en vez de nuestra plantilla — igual criterio que ya usan `rivalCourtCards`/`rivalBenchCards`/`openCourtRivalSubModal` en el resto de esa misma pantalla.

### Probado (jsdom)

- `tests/drills.test.js` ampliado (3 comprobaciones nuevas): `save()` escribe `"cbj:drills"` en `localStorage` con el contenido actual del catálogo, y un `load()` posterior (simulando un refresco de página) recupera un ejercicio guardado que antes del fix se habría perdido.
- `tests/rival_individual_picker.test.js` (16 comprobaciones nuevas): con plantilla rival completa, el picker de una acción de puntos y el de una falta ofrecen jugadoras del rival (y ya no ofrecen ninguna de las nuestras); elegir una jugadora rival desde el picker registra correctamente en `live.rivalStats`/`live.rivalFouls` sin tocar `live.stats`/`live.teamFouls`; y de vuelta en nuestra propia pestaña el picker sigue ofreciendo nuestra plantilla con normalidad (sin regresión).
- Suite completa: 613/613 en 47 archivos.
- CACHE_VERSION → `kortline-v3.0.0-dev.53`. APP_VERSION sincronizada.

## [Sin publicar] · kortline-v3 · Notas de entrenamiento: rediseño de la pantalla tras el primer uso (varios objetivos, tamaños, guardado y compartir) (2026-08-12)

### Cambiado

- Ajustes pedidos por el usuario tras usar la pantalla por primera vez:
  - **Objetivos del día**: pasa de un único campo de texto a una lista — se pueden añadir varios objetivos (uno por línea, con su propio botón para quitarlo), en vez de tener que meterlos todos apretados en una sola frase. Compatible con las notas ya creadas en dev.50/dev.51 (el objetivo antiguo se sigue mostrando como el primero de la lista).
  - **Hábitos trabajados**: el campo de texto para escribir uno nuevo ahora es la parte grande (más aire, letra más grande) y el botón de añadir pasa a ser pequeño y cuadrado — antes ambos ocupaban el mismo tamaño y el foco visual no era el campo de escritura.
  - **Contenido técnico/táctico**: la caja de texto crece de 4 a 7 líneas visibles, para no tener que hacer scroll constantemente al escribir el planteamiento de la sesión.
  - **Foto del planteamiento**: pasa de una caja grande a un botón compacto con miniatura (menos protagonismo, ya que se espera que se use poco).
  - **Notas para la próxima sesión**: crece de 2 a 4 líneas visibles, mismo motivo que el contenido técnico.
  - Los dos textareas grandes (contenido y próxima sesión) ahora también se pueden estirar a mano si hace falta más espacio.
  - **Guardado**: el autoguardado (igual que en el resto de la app) ahora se indica de forma permanente ("💾 Autoguardado" / "✓ Guardado" al detectar un cambio), no solo con un aviso que aparecía y desaparecía. Se dispara también al tocar un hábito, añadir/quitar un objetivo o una observación y al subir una foto — antes solo se veía al escribir texto.
  - **Compartir**: nuevo botón 📤 en la cabecera para compartir la nota por WhatsApp (o guardarla en el portapapeles), con objetivos, foco de la semana, hábitos, contenido, observaciones y notas para la próxima sesión — mismo mecanismo (`shareText()`) que ya usa el resto de la app para compartir asistencia y resultados.

### Probado (jsdom)

- `tests/training_notes.test.js` ampliado a 50 comprobaciones (14 nuevas): varios objetivos por sesión (añadir, quitar, orden), migración en caliente de notas antiguas con el campo `objetivo` singular, y el nuevo `buildTrainingNoteText()`/`_tnShare()` para compartir.
- Suite completa: 595/595 en 49 archivos.
- CACHE_VERSION → `kortline-v3.0.0-dev.52`. APP_VERSION sincronizada.

## [Sin publicar] · kortline-v3 · Notas de entrenamiento: hábitos de texto libre en vez de lista fija (2026-08-11)

### Cambiado

- Ajuste pedido por el usuario tras probar la funcionalidad de "Notas de entrenamiento" (arriba): la checklist de hábitos ya no es una lista fija de la app (puntualidad, actitud...). Ahora son hábitos de baloncesto de texto libre que cada club define sobre la marcha (rebote, bote, 1c1, comunicación defensiva...), pensados para escribirse la primera vez y reutilizarse después.
  - Nuevo campo "+ nuevo hábito" para añadir uno propio en cualquier momento (también con Enter).
  - Sugerencias automáticas: al abrir una sesión se muestran como chips rápidos los hábitos usados en sesiones anteriores del mismo equipo (más recientes primero, sin duplicados), para no tener que volver a escribirlos si se repiten. Si aún no hay ninguno guardado, se explica que hay que añadir el primero.
  - La vista semanal muestra ahora los hábitos tal cual se escribieron (hasta 3 + contador), en vez de los iconos fijos de antes.
  - `S.trainingNotes[...].habitos` pasa de ser un mapa de booleanos por id fijo a un array de strings; sin migración de datos porque la funcionalidad se publicó hace apenas unas horas (dev.50) y no hay notas reales creadas todavía con el formato antiguo.

### Probado (jsdom)

- `tests/training_notes.test.js` ampliado a 36 comprobaciones (7 nuevas): añadir/quitar hábitos de texto libre, añadir uno nuevo desde el input, sugerencias ordenadas por sesión más reciente y sin colarse desde la propia fecha, y que la vista semanal muestra el texto del hábito.
- Suite completa: 581/581 en 49 archivos.
- CACHE_VERSION → `kortline-v3.0.0-dev.51`. APP_VERSION sincronizada.

## [Sin publicar] · kortline-v3 · Notas de entrenamiento: planificación estructurada de la sesión, independiente de pasar asistencia (2026-08-11)

### Añadido

- **Notas de entrenamiento** (pedido por el usuario): hasta ahora, el único registro de lo planteado en un entrenamiento era subir una foto. Se añade una entidad nueva y completamente independiente de la asistencia — no se mezclan ni dependen la una de la otra, tal y como se pidió — pensada para rellenarse por la mañana, antes de ir al pabellón, en menos de 2 minutos.
  - Nueva pantalla diaria por equipo y fecha con: objetivo del día, foco de la semana (se sugiere solo, si ya se rellenó en otra sesión de la misma semana natural lunes-domingo), checklist visual de hábitos trabajados (puntualidad, actitud, comunicación, esfuerzo, respeto, trabajo en equipo — chips de un toque), contenido técnico/táctico en texto libre, foto del planteamiento (se mantiene, ya no como único campo), observaciones vinculadas a un jugador/a concreto, y notas para la próxima sesión.
  - Nueva vista semanal por categoría: agrupa las notas de todos los días de la semana, muestra solo los días en que el equipo entrena (o que ya tienen nota), con navegación semana anterior/siguiente y un aviso destacado del foco de la semana.
  - Accesible desde "Hoy" (icono 📝, se pone ✅ en verde si ya está rellena) y desde la ficha de equipo ("📝 NOTAS DE ENTRENAMIENTO").
  - Visible para todos los entrenadores asignados a esa categoría, con el mismo guardado automático (autoguardado con debounce, sin botón "guardar"), sincronización en la nube entre entrenadores y funcionamiento offline (localStorage) que ya usa el resto de la app. Colección propia en Firestore (`trainingNotes`), separada de `sessions`.
  - Se atribuye automáticamente al entrenador que la rellena (mismo nombre de dispositivo que ya se usa en el resto de la app).

### Probado (jsdom)

- `tests/training_notes.test.js` (29 comprobaciones nuevas): independencia total respecto a la asistencia (crear una nota no toca `S.sessions` y viceversa), checklist de hábitos, observaciones por jugador/a, atribución automática al entrenador, el foco de la semana se hereda solo dentro de la misma semana natural (no se cuela de una semana a otra), helpers de cálculo de semana, ambas pantallas renderizan sin excepción e incluyen todos los campos pedidos (incluyendo el aviso explícito de que es independiente de pasar lista), la vista semanal muestra solo los días de entrenamiento reales, sincronización a Firestore como colección propia, y persistencia offline en localStorage.
- Suite completa: 574/574 en 49 archivos.
- CACHE_VERSION → `kortline-v3.0.0-dev.50`. APP_VERSION sincronizada.

## [Sin publicar] · kortline-v3 · Nuevo reglamento FIBA 2026-27 (opcional, por partido) + fix de robustez "6ª jugadora en pista" (2026-08-10)

### Añadido

- **B-FIBA26**: soporte para el nuevo reglamento FIBA vigente desde el 1 de octubre de 2026 (verificado contra el reglamento oficial OBR 2026, Art. 36-39). Cambios reales de este reglamento:
  - La falta antideportiva desaparece. La sustituyen la **disruptiva** (Art. 37 — frena un contraataque, para el reloj al final de un cuarto, etc. — cuenta como falta de equipo pero **nunca** descalifica) y la **flagrante** (Art. 38 — contacto violento/excesivo — sí descalifica a las 2, como antes la antideportiva).
  - La falta técnica se divide en **categoría 1** (comportamiento grave: faltar al respeto, provocar, fingir falta — cuenta para la descalificación) y **categoría 2** (administrativa: retrasar el juego, colgarse del aro — no cuenta para la descalificación, pero sí se sigue cargando como falta de jugador para el límite general de 5, Art. 36.3.1).
  - Nuevo interruptor **"⚖️ Reglamento FIBA 2026-27"** al crear o editar un partido, apagado por defecto — actívalo solo cuando tu competición confirme que ya juega con este reglamento. Con el interruptor apagado (el caso de todos los partidos existentes y de cualquier partido nuevo mientras no lo actives), todo funciona exactamente igual que hasta ahora, sin ningún cambio de comportamiento.
  - Con el interruptor activado: el panel de faltas del partido en vivo pasa de 4 a 6 botones (Personal / Técnica cat.1 / Técnica cat.2 / Disruptiva / Flagrante / Descalificante), tanto en modo individual como en modo "solo equipo". `_isDQ()` (descalificación), `_totalFouls()` (contador visible de faltas) y el aviso de "a una falta de la descalificación" entienden los nuevos tipos, junto con el resto de la maquinaria de faltas (faltas de equipo/bonus, tiros libres por defecto, deshacer una acción del historial).
  - **Aviso importante**: FIBA publicará las interpretaciones oficiales de este reglamento en septiembre de 2026 — algún detalle fino podría matizarse. Antes de activar el interruptor para un partido real, confirma con tu federación/competición que ya juega bajo estas reglas.

### Corregido

- **B-COURT6** (revisión de robustez, mismo patrón que B-ADV2): el botón "→ Pista" para que un jugador del banquillo entre directamente (cuando hay hueco) solo comprobaba el límite de 5 en pista **en el render** del botón, no dentro de `subPlayer()` en sí. Un doble toque antes de repintar (tablet lenta en la cancha) podía dejar 6 jugadoras "en pista" a la vez, corrompiendo minutos jugados y +/-. Ahora `subPlayer()` también lo comprueba internamente, igual que ya hacía con jugadores descalificados (B-ADV2).

### Probado (jsdom)

- `tests/fiba2026_rules.test.js` (26 comprobaciones nuevas): umbrales de descalificación con los 6 tipos de falta (incluyendo que las disruptivas nunca descalifican y que las técnicas cat.2 sí cuentan para el límite general de 5), el panel de faltas en vivo ofrece los botones correctos con el interruptor activado/desactivado, y registro de faltas en vivo de extremo a extremo.
- `tests/court_max5.test.js` (3 comprobaciones nuevas).
- Suite completa: 545/545 en 48 archivos.
- CACHE_VERSION → `kortline-v3.0.0-dev.49`. APP_VERSION sincronizada.

## [Sin publicar] · kortline-v3 · Aviso de "a una falta de la descalificación" desalineado tras el fix de B-DQ5 (2026-08-10)

### Corregido

- Continuación directa de B-DQ5 (arriba). El aviso en vivo de "un jugador está a una falta de la descalificación" solo comprobaba `st.foul===4` (4 faltas personales puras) — con el criterio de `_isDQ()` ya corregido para descalificar también por 5 faltas combinando personales con técnicas/antideportivas, ese aviso se quedó desalineado: un jugador con 3 personales + 1 técnica está igual de cerca de la descalificación que uno con 4 personales puras, pero no recibía ningún aviso.
  - Nuevo helper `_foulTroubleMsg(st)`, compartido por la rama de nuestro equipo y la del rival (antes cada una repetía su propia condición — el mismo patrón de "misma lógica copiada dos veces" que ya ha aparecido varias veces en este proyecto). Con 4 faltas personales puras mantiene el aviso de siempre ("4ª falta personal"); con una mezcla que suma 4, avisa con un texto genérico ("4 faltas en total (a una de la descalificación)").

### Probado (jsdom)

- `tests/foul_trouble_warning.test.js` (8 comprobaciones nuevas).
- Suite completa: 516/516 en 46 archivos.
- CACHE_VERSION → `kortline-v3.0.0-dev.48`. APP_VERSION sincronizada.

## [Sin publicar] · kortline-v3 · Bug real de reglamento: la descalificación por 5 faltas no sumaba técnicas/antideportivas a las personales (2026-08-10)

### Corregido

- **B-DQ5** (pedido por el usuario: revisar la app con criterio de entrenador y las reglas reales de baloncesto, no solo de código). `_isDQ()` -- la función que decide si un jugador está descalificado y debe salir obligatoriamente de la pista -- comprobaba el límite de "5 faltas" mirando solo `st.foul` (faltas personales a solas). Por reglamento FIBA (Art. 36.3.1: *"By a player, a technical foul shall be charged as a player foul and shall count as one of the team fouls"*; Art. 40.1: *"A player who has committed 5 fouls ... must leave the game"*), una falta técnica se carga como una falta más de jugador — cuenta igual que una personal para ese límite de 5, no aparte. Lo mismo con las antideportivas. Así que un jugador con, por ejemplo, **4 personales + 1 técnica (5 faltas en total)** no se marcaba como descalificado: podía seguir en pista, e incluso se le podía dejar tirar sus propios tiros libres, sin ningún aviso — cuando por reglamento ya debería haber sido sustituido de forma obligatoria.
  - El propio comentario del código en `liveAction()` ("v1.6.13 · B-47: descalificación considera personales + técnicas + antideportivas + descalificantes") ya documentaba esta intención — `_isDQ()` no llegaba a cumplirla en el caso mixto.
  - Se añade `(foul+ftech+funsport)>=5` como nueva vía de descalificación, junto a las ya existentes (5 personales puras, 2 técnicas, 2 antideportivas, 1 técnica + 1 antideportiva, 1 descalificante directa) — todas siguen funcionando igual, esta es puramente aditiva.
  - Auditado también: el umbral de bonus por faltas de equipo (5ª falta de equipo, incluyendo técnicas/antideportivas) y los límites de tiempos muertos (2 en la 1ª mitad, 3 en la 2ª, 1 por prórroga) — ambos ya estaban implementados correctamente según las reglas FIBA vigentes, no requerían cambios.
  - **Aviso para el usuario, no un bug de esta app:** FIBA ha publicado cambios de reglamento para la temporada 2026-27 (vigentes desde el 1 de octubre de 2026) que eliminan la categoría "falta antideportiva" y la sustituyen por "falta disruptiva" y "falta flagrante". Si la liga en la que juega CB Jaca adopta estas reglas, el modelo de tipos de falta de la app (`funsport` = antideportiva) quedaría desactualizado — conviene decidir, antes de esa fecha, si hace falta adaptarlo.

### Probado (jsdom)

- `tests/dq_combined_fouls.test.js` (12 comprobaciones nuevas): confirma que el caso mixto (4 personales + 1 técnica, o 4 personales + 1 antideportiva) ahora descalifica correctamente, que 4 faltas mixtas en total NO descalifican todavía, que los 6 umbrales que ya funcionaban siguen funcionando exactamente igual (regresión), y una comprobación de extremo a extremo registrando faltas reales en vivo hasta que se abre el modal de sustitución forzosa.
- Suite completa: 508/508 en 45 archivos.
- CACHE_VERSION → `kortline-v3.0.0-dev.47`. APP_VERSION sincronizada.

## [Sin publicar] · kortline-v3 · Bug real: reasignar una acción del historial ofrecía TODA la plantilla, no solo los convocados (2026-08-10)

### Corregido

- **B-REASSIGN1** (reportado por el usuario: "al mover una acción del historial, por ejemplo quien ha anotado un tiro libre, en vez de los convocados o los disponibles en ese momento en el partido usa toda la plantilla"). `openReassignLogModal()` (el picker `↔ Reasignar acción` del historial del partido en vivo) construía la lista de jugadores a los que se puede reasignar una acción con `pl(S.teamId)` sin filtrar — toda la plantilla del equipo, incluidos jugadores que ni siquiera están convocados a ESE partido. Es el único picker de la pantalla de partido en vivo que no seguía este criterio: `openCourtSubModal`, `openSubModal`, `openOurFoulTLModal` y el panel de sustituciones de tiempo muerto (`_buildTmOverlay`) ya restringen correctamente a `m.convocados`. Se alinea `openReassignLogModal` con ese mismo criterio.
  - Auditados también el resto de pickers de jugador de la pantalla de partido en vivo (selector de acción `¿Quién?`, cadena de asistencia/rebote, sustituciones, panel de tiempo muerto, tiros libres nuestros/del rival, resumen de fin de partido): todos ya restringían correctamente a en pista o convocados. `openReassignLogModal` era el único con el bug.
  - El MVP de la semana (`openMvpModal`/`openMvpNewModal`) sí usa deliberadamente toda la plantilla — no es una acción de un partido concreto, es un reconocimiento semanal del equipo, así que no aplica el mismo criterio.

### Probado (jsdom)

- `tests/reassign_log_convocados.test.js` (6 comprobaciones nuevas): con un equipo de 6 jugadoras pero solo 5 convocadas a un partido, el picker de reasignar incluye a las convocadas y excluye a la no convocada; verificado también que revirtiendo el fix el test detecta la regresión (falla exactamente en esa comprobación). La reasignación en sí (mover estadísticas y actualizar el pid del log) sigue funcionando igual que antes.
- Suite completa: 467/467 en 43 archivos.
- CACHE_VERSION → `kortline-v3.0.0-dev.46`. APP_VERSION sincronizada.

## [Sin publicar] · kortline-v3 · Fix de redacción: el modal de tiros libres a nuestro favor presuponía que iba a haber tiro (2026-08-10)

### Corregido

- **B-TLWORD1** (reportado por el usuario: "en la parte de tiros libres nuestros cuando es una falta no puede ser tiros libres nuestros ya que luego te da la opción de Sin TL, tendrá que ser un quien recibió la falta... y luego ya vemos si hay tiros libres"). El modal que aparece cuando el **rival** nos comete una falta se titulaba `🏀 Tiros libres nuestros` y preguntaba `¿quién tira?` — dando por hecho que iba a haber tiros libres — pero el propio modal ofrece el botón `Sin TL` (0 tiros libres), que es el resultado más habitual en una falta personal sin bonus. Contradicción entre el título/pregunta y la propia opción que se ofrece.
  - Se reencuadra la pregunta: título `🏀 Falta a nuestro favor`, subtítulo `— ¿quién la recibió?`, y el botón de confirmar deshabilitado pasa de `Selecciona un tirador` a `Selecciona quién recibió la falta`. Ahora primero se identifica quién recibió la falta y después, con los botones `Sin TL / 1 TL / 2 TL / 3 TL`, se resuelve si hay tiro o no.
  - Mismo cambio de título en la variante de modo "solo equipo" (`openOurTeamOnlyFoulTLModal`, sin selección de jugador individual).
  - No se ha tocado la lógica de `confirmOurTL()`: ya registraba correctamente la "Falta Recibida" (`frecv`) del jugador seleccionado tanto con 0 TL como con más, mostraba el aviso "sin tiros libres" en 0 TL, y abría el modal granular de tiro a tiro solo cuando `TL>0` — esto era puramente un problema de redacción/framing, no de comportamiento.
  - No se ha tocado `openFoulTLModal()` (tiros libres del **rival**, cuando **nosotros** cometemos la falta) — ya usa una redacción más neutra (`🏀 Tiros libres` / `¿a quién le tiran?`) y no fue lo reportado.

### Probado (jsdom)

- `tests/foul_tl_wording.test.js` (13 comprobaciones nuevas): el modal ya no contiene "Tiros libres nuestros" / "¿quién tira?" / "Selecciona un tirador" en ninguna de las dos variantes (individual y solo-equipo), sí contiene la nueva redacción, y `confirmOurTL()` sigue registrando `frecv` y decidiendo abrir o no el modal de tiro exactamente igual que antes tanto con 0 como con 2 TL.
- Suite completa: 461/461 en 42 archivos.
- CACHE_VERSION → `kortline-v3.0.0-dev.45`. APP_VERSION sincronizada.

## [Sin publicar] · kortline-v3 · Bug real: desactivar datos del rival podía dejarte atascado en su pestaña (2026-08-08)

### Corregido

- **B-RIVAL2** (reportado por el usuario: "el equipo rival no es el tuyo, es el otro, aunque el equipo rival sea el local... si quito los datos del rival solo me deja hacer los del local, y no es así, es los de tu equipo aunque sea visitante"). Dos causas:
  1. `_buildLiveStatsHtml()` (modal 📊 de stats) y `openLandscapeStats()` (vista a pantalla completa en horizontal) calculaban "¿está el rival activado?" a partir de si **ya había jugadores rivales en la plantilla** (`m.rivalPlayers.length>0`), no del interruptor **"Registrar datos del rival"** (`m.rivalStatsEnabled`) — así que en cuanto se añadía plantilla rival (imprescindible para poder anotarle), desactivar el interruptor después ya no tenía ningún efecto visible en esos dos sitios. Se unifica: la única fuente de verdad es `m.rivalStatsEnabled`, igual que ya usaba correctamente el resto de la pantalla de partido en vivo.
  2. Si el entrenador estaba viendo/anotando al **rival** (`live.activeTeam='rival'`) y **después** desactivaba el interruptor, los botones para volver a "nuestro equipo" dependen de que el rival esté activado — así que desaparecían junto con él, dejando la pantalla **atascada** mostrando (y anotando) al rival, sin ninguna forma de volver al equipo propio. Jugando fuera de casa, el rival es "el local" en el marcador, así que esto se sentía como "solo me deja hacer las estadísticas del local" — exactamente lo que describió el usuario. Ahora, en cuanto se detecta que el rival ya no está activado, `activeTeam` se normaliza de vuelta a `"our"` automáticamente (nunca se pierde ningún dato ya registrado, ni del rival ni propio — solo se corrige a qué lado se sigue anotando de aquí en adelante).
- Auditados también los otros 3 ajustes de partido que pueden tocarse a mitad de partido (individual/equipo, mapa de tiros, tipo de jugada): **no** presentan el mismo problema — en todos los sitios donde se usan (`m.teamOnlyStats`, `m.shotChart`, `m.trackPlayType`) se lee siempre el valor actual del partido, nunca una copia obsoleta ni un cálculo alternativo basado en si ya hay datos. No se ha tocado nada ahí.

### Probado (jsdom)

- `tests/rival_toggle_off.test.js` (6 comprobaciones nuevas): jugando fuera, con seguimiento de rival activo y `activeTeam='rival'`, desactivar el interruptor hace que `_buildLiveStatsHtml` deje de reportar `rivalEnabled` aunque la plantilla rival siga cargada, y que al re-renderizar el partido en vivo `activeTeam` vuelva a `"our"` y no se ofrezca ningún botón para volver a `"rival"` (no hace falta, ya no hay dos lados que elegir).
- Suite completa: 448/448 en 41 archivos.
- CACHE_VERSION → `kortline-v3.0.0-dev.44`. APP_VERSION sincronizada.


## [Sin publicar] · kortline-v3 · Partido en vivo: marcador manual de solo lectura, orden Local/Visitante en los selectores, y dos bugs de faltas del rival (2026-08-08)

### Corregido

- **B-LIVESYNC1** (reportado por el usuario): "cuando un partido se inicia en vivo no sé si se debería poder tocar el marcador normal... cuando uno gana como visitante y toca cualquier punto se pone derrota, esto está fatal". Causa raíz confirmada: `matchDetail()` solo sincronizaba el marcador manual (`m.q`) desde el partido en vivo (`live.qScores`) **una vez**, la primera vez que se abría esa pantalla con el marcador manual vacío — a partir de ahí quedaba **congelado** en esa foto, aunque el partido en vivo siguiera avanzando en otra pantalla. Si luego se volvía a `matchDetail()` y se tocaba cualquier "+"/"−", se estaba editando esa foto vieja, no el partido real — así que un equipo que iba perdiendo en el momento de la foto podía seguir viendo "Derrota" mucho después de haber remontado y ganado de verdad. Con seguimiento en vivo iniciado, el marcador por cuartos ahora se **resincroniza siempre** desde el partido en vivo (nunca una foto vieja) y pasa a ser **de solo lectura** — sin steppers ni edición táctil, con un aviso explicando que se edita desde 🔴 Seguimiento en vivo. Los partidos sin seguimiento en vivo (anotados a mano de principio a fin) conservan la edición de siempre, sin cambios.
- **B-TOGGLE1** (reportado por el usuario): los 4 selectores de "a qué equipo le estoy anotando" dentro del partido en vivo — el toggle grande equipo/rival, las pestañas de la tabla de stats inline, el modal 📊 de stats, y la vista a pantalla completa en horizontal — ponían siempre nuestro equipo primero (izquierda), sin importar el campo. Ahora siguen el mismo criterio ya acordado con el usuario para el resto de la pantalla (marcador, cuartos): Local siempre primero — jugando fuera, el rival (que es local) aparece primero/izquierda y nuestro equipo segundo/derecha.
- **B-FOULBTN1** (bug previo a esta sesión, no introducido por B-QSCORE2/B-BONUS2 — confirmado por diff de esos commits): el botón +/- manual para sumar faltas de equipo al rival a mano se mostraba siempre, incluso con seguimiento individual del rival activo — a diferencia del +/- manual del marcador del rival, que correctamente solo aparece sin seguimiento individual. Con jugadores rivales registrados, las faltas ya se anotan jugador a jugador desde el panel de acciones; tener también visible el botón manual invitaba a sumar una falta de equipo sin atribuirla a nadie, descuadrando las estadísticas individuales del rival frente al total de faltas de equipo. Ahora sigue el mismo criterio que el marcador.
- **B-BONUS3** (bug previo a esta sesión): la insignia de cabecera "BONUS" solo avisaba de nuestras propias faltas de equipo (el rival tira libres a partir de la 5ª); no había ningún aviso persistente para cuando es el **rival** el que llega a 5 faltas de equipo (nosotros tirando libres a partir de ahí) — solo existía un aviso puntual dentro del modal al anotar esa falta concreta. Se añade la insignia "BONUS A FAVOR" en la cabecera, simétrica a la existente.

### Probado (jsdom)

- `tests/live_score_readonly.test.js` (11 comprobaciones nuevas): reproduce el escenario exacto del bug (visitante remontando en vivo) y confirma que el resultado ya no se queda pegado a una foto vieja; confirma que no hay steppers ni edición táctil con seguimiento en vivo; confirma que sin seguimiento en vivo todo sigue exactamente igual que antes.
- `tests/live_team_order.test.js` (16 comprobaciones nuevas): los 4 selectores ponen nuestro equipo primero en casa y al rival primero fuera, en ambos casos.
- `tests/rival_foul_manual.test.js` (7 comprobaciones nuevas): el +/- manual de faltas del rival desaparece con seguimiento individual activo y sigue disponible sin él; la insignia "BONUS A FAVOR" aparece con 5 faltas de equipo del rival y no antes; la insignia "BONUS" propia sigue funcionando sin regresión; ambas pueden convivir.
- Suite completa: 442/442 en 40 archivos.
- CACHE_VERSION → `kortline-v3.0.0-dev.43`. APP_VERSION sincronizada.


## [Sin publicar] · kortline-v3 · Marcador en vivo: máximo 4 bolos de falta de equipo, como un marcador real (2026-08-08)

### Corregido

- **B-BONUS2** (reportado por el usuario): el marcador de la pantalla de partido en vivo pintaba **5 bolos** (círculos) de faltas de equipo por lado y periodo, pero un marcador de pabellón real solo tiene **4 luces** de falta — el equipo entra en "situación de bonus" nada más cometer la 4ª falta de equipo (a partir de ahí, cualquier falta siguiente del equipo se penaliza con 2 tiros libres; esto ya lo calculaba bien `openFoulTLModal`, cubierto desde antes por `tests/bonus_badge.test.js`). Con 5 bolos en pantalla, el quinto se rellenaba justo cuando el equipo ya estaba en bonus, dando la falsa impresión de que el bonus "empezaba" en la falta número 5 en vez de estar ya activo desde la 4ª — exactamente la confusión que describió el usuario. Ahora se pintan siempre 4 bolos: se van rellenando con normalidad hasta el 4º (que se pone en ámbar, avisando de que la *siguiente* falta ya es tiro libre) y, a partir de la 5ª falta en adelante, los 4 quedan en rojo (bonus activo) — sin añadir un 5º bolo que no existe físicamente en un marcador real. No cambia ningún cálculo de tiros libres ni de la insignia de texto "BONUS" (`teamFouls>=5`), que ya eran correctos — solo el número de círculos dibujados.

### Probado (jsdom)

- `tests/bonus_dots.test.js` (8 comprobaciones nuevas): con 0, 2, 4, 5, 7 y 10 faltas de equipo se pintan siempre exactamente 4 bolos (nunca 5); con 4 faltas los 4 bolos están en ámbar; con 5+ faltas los 4 bolos están en rojo.
- Suite completa: 408/408 en 37 archivos.
- CACHE_VERSION → `kortline-v3.0.0-dev.42`. APP_VERSION sincronizada.


## [Sin publicar] · kortline-v3 · Cuartos manuales vuelven a orden Local/Visitante real, igual que el marcador (2026-08-08)

### Corregido

- **B-QSCORE2** (decisión explícita del usuario, tras aclarar B-STATSLOC1): la sección de anotación manual por cuartos en el detalle de partido llevaba desde B-QSCORE1 (dev.34) el criterio "arriba siempre nuestro equipo, abajo siempre el rival" — pensado para no confundirse al anotar en directo, pero distinto del orden Local/Visitante real que ya usa el marcador de arriba (`scoreboardHtml`). Preguntado explícitamente si prefería que las estadísticas copiaran el orden real del marcador (Local siempre primero, sea quien sea) o que su equipo estuviera siempre a la izquierda, el usuario eligió lo primero. Se deshace el criterio de B-QSCORE1: las cajas de cada cuarto vuelven a ir en orden real **Local / Visitante**, con los mismos colores que usa el marcador (`homeColor`/`awayColor`) — jugando fuera, el rival (local) vuelve a aparecer arriba y nuestro equipo abajo, exactamente como ya ocurre en el marcador. El título de la sección, que decía "(Nosotros / Rival)" desde B-STATSLOC1 (dev.39), vuelve a decir **"(Local / Visitante)"** — y esta vez sin contradicción, porque es literalmente lo que se ve.
- No afecta a las etiquetas Local/Visitante del marcador de arriba (que ya funcionaban bien y no se han tocado), ni a los textos de WhatsApp de resultado (que mantienen su propio criterio "nuestro equipo primero", pensado para mensajes al propio equipo, no para el acta).

### Probado (jsdom)

- `tests/qscore_order.test.js` (10 comprobaciones, reescrito completo): en casa el primer stepper sigue siendo local/nosotros (sin cambio visual); jugando fuera el primer stepper pasa a ser el índice local (ahora el rival, antes nosotros); el valor mostrado arriba jugando fuera es el del rival (antes el nuestro); el título de la sección vuelve a decir "(Local / Visitante)" en ambos casos y ya no queda el título intermedio "(Nosotros / Rival)"; las cajas llevan `title="Local"` / `title="Visitante"`.
- Suite completa: 400/400 en 36 archivos.
- CACHE_VERSION → `kortline-v3.0.0-dev.41`. APP_VERSION sincronizada.


## [Sin publicar] · kortline-v3 · Plantilla ordenada (puntuales aparte) + nombres completos en el marcador en vivo (2026-08-08)

### Corregido

- **B-ROSTER1** (reportado por el usuario): la pantalla "Plantilla" (dentro de Equipo) mezclaba jugadores fijos y puntuales/invitados en una única lista ordenada solo por dorsal — un puntual con dorsal bajo (o sin dorsal) podía intercalarse en mitad de la plantilla fija, dificultando ver de un vistazo quién es del equipo de verdad, aunque cada fila ya llevara su etiqueta morada "🔄 PUNTUAL". Ahora se pintan en dos bloques: la plantilla fija arriba (por dorsal, como siempre), y — solo si existe alguno — un segundo bloque de puntuales/invitados debajo, bajo un separador con contador ("🔄 Puntuales / invitados (N)"), también ordenado por dorsal dentro de su propio bloque.
- **B-FULLNAME1** (reportado por el usuario): el marcador de la pantalla de partido en vivo cortaba el nombre de cualquier equipo (nuestro o el rival) a 12 caracteres + "…" por JavaScript, sin importar si el nombre real cabía perfectamente en pantalla — con nombres de club largos (habitual en categorías inferiores) el resultado era ilegible y dificultaba saber quién era quién, justo lo que reportó el usuario ("deben salir los nombres completos... si no no se entiende bien"). El contenedor ya llevaba `overflow:hidden` + `text-overflow:ellipsis` + `white-space:nowrap`, así que se ha quitado el corte fijo en JS: ahora se muestra el nombre completo siempre que quepa, y es el propio CSS el que recorta visualmente con "…" solo si de verdad no hay espacio (con `title` añadido para poder ver el nombre completo si el navegador lo recorta). No toca la asignación de qué lado (izquierda/derecha) le corresponde a cada equipo, que sigue como estaba.

### Probado (jsdom)

- `tests/roster_order.test.js` (12 comprobaciones nuevas): los fijos van primero por dorsal, el separador de puntuales aparece después de todos los fijos (nunca intercalado), cuenta correctamente el número de puntuales, un puntual con dorsal más bajo que todos los fijos no se cuela arriba, no aparece separador vacío si no hay puntuales, y no aparece el mensaje de "plantilla vacía" si solo hay puntuales.
- `tests/live_scoreboard_fullname.test.js` (5 comprobaciones nuevas): nombres largos (nuestro y rival) aparecen completos en el marcador en vivo tanto jugando en casa como fuera, ya no se corta a 11-12 caracteres, y el contenedor conserva el recorte por CSS como red de seguridad.
- Suite completa: 400/400 en 36 archivos.
- CACHE_VERSION → `kortline-v3.0.0-dev.40`. APP_VERSION sincronizada.


## [Sin publicar] · kortline-v3 · Bug real: titulo de cuartos prometia orden Local/Visitante que no cumplia (2026-08-08)

### Corregido

- **B-STATSLOC1** (reportado por el usuario): "Cuando tu equipo es Visitante en el marcador sale bien pero en las estadisticas sale al reves, siempre primero tu equipo". En el detalle de partido (`matchDetail()`), el marcador de arriba (`scoreboardHtml`) ya etiqueta y ordena correctamente Local/Visitante según `m.location` (esto viene de antes y funciona bien). Pero justo debajo, la sección de anotación manual por cuartos llevaba el título **"Marcador por cuartos (Local / Visitante)"**, mientras que las cajas de esa misma sección van SIEMPRE en orden **Nosotros / Rival** — a propósito, desde el fix de B-QSCORE1 (dev.34), para que anotar en directo sea más rápido sin tener que pensar en quién es local cada partido. El título nunca se actualizó tras aquel cambio, así que jugando fuera de casa el usuario veía el marcador correcto arriba (rival primero, por ser el local) y justo debajo un título que decía "(Local / Visitante)" sobre unas cajas que en realidad mostraban su propio equipo primero — la contradicción exacta que reportó como "sale al revés". No había ningún dato mal calculado ni mal guardado: el orden de las cajas siempre fue intencional (ver test `qscore_order.test.js`), el problema era solo que el título prometía un orden distinto al real. Corregido el título a **"Marcador por cuartos (Nosotros / Rival)"**, que ahora sí describe lo que se ve, tanto jugando en casa como fuera.

### Probado (jsdom)

- `tests/qscore_order.test.js` (4 comprobaciones nuevas, extendiendo la suite existente de B-QSCORE1): el título ya no contiene el texto "Local / Visitante" (ni en casa ni fuera) y sí contiene "Nosotros / Rival", coincidiendo con el orden real de las cajas en ambos escenarios.
- Suite completa: 383/383 en 34 archivos.
- CACHE_VERSION → `kortline-v3.0.0-dev.39`. APP_VERSION sincronizada.


## [Sin publicar] · kortline-v3 · Bug real: acciones del rival se podían apuntar al equipo propio (2026-08-08)

### Corregido

- **B-RIVAL1** (reportado por el usuario): en el marcador en vivo, si el rival no tenía plantilla registrada (o tenía menos del mínimo de 5 jugadores que exige FIBA para un quinteto), al cambiar a la pestaña **Rival** la app seguía ofreciendo el panel de acciones **individuales** ("¿Quién?"), que solo conoce la plantilla propia — así que una canasta o falta del rival se podía acabar apuntando por error a uno de nuestros jugadores. Ahora, en cuanto el lado que se está viendo (nuestro/rival) no llega a 5 jugadores registrados, esa pestaña pasa a **modo equipo** genérico (mismo mecanismo ya usado y probado para "solo estadísticas de equipo"), que sí respeta correctamente a qué lado pertenece cada acción. Cubre tanto el caso de 0 jugadores del rival como el de plantilla parcial (1-4).
- El resumen de estadísticas en vivo (panel lateral y modal 📊) mostraba "Sin jugadores del rival registrados" en este caso, **aunque sí hubiera estadísticas de equipo registradas** — ahora muestra la tabla agregada (puntos, faltas, tiros...) igual que ya hacía para el modo "solo equipo" global.
- **No es una regresión de un bug anterior**: si el rival tiene su plantilla completa (5+ jugadores), el seguimiento individual por jugador sigue funcionando exactamente igual que antes.

### Probado (jsdom)

- `tests/rival_team_mode.test.js` (17 comprobaciones nuevas): rival sin jugadores y con plantilla parcial (3/5) fuerzan modo equipo y atribuyen correctamente al marcador/estadísticas del RIVAL sin tocar las nuestras; rival con plantilla completa (5+) conserva el modo individual sin regresión; nuestro propio equipo (siempre ≥5 convocados) nunca se ve afectado; el resumen de stats en vivo refleja el agregado en vez de decir "sin jugadores".
- Suite completa: 379/379 en 34 archivos.
- CACHE_VERSION → `kortline-v3.0.0-dev.38`. APP_VERSION sincronizada.


## [Sin publicar] · kortline-v3 · Bug real: puntual de entrenamiento se quedaba como plantilla fija (2026-08-08)

### Corregido

- **B-GUEST3** (reportado por el usuario): un jugador puntual añadido desde el pase de lista de un **entrenamiento** (mode="att" en el modal "🔄 Jugador puntual") prometía en el propio texto del modal *"No se queda en la plantilla fija — solo para este entrenamiento"*, pero en la práctica se guardaba exactamente igual que un jugador normal de plantilla, sin ninguna distinción. Efecto real: aparecía en el pase de lista de **todos los entrenamientos siguientes** (contando como "presente" por defecto en sesiones a las que nunca fue), y también era convocable a **partidos y eventos**, para los que nunca se dio de alta. Es el mismo bug que B-GUEST2 (dev.33) pero en el sentido contrario — aquel arregló los puntuales de partido colándose en entrenamientos; este arregla los puntuales de entrenamiento colándose en el resto de la temporada.
- Los puntuales de entrenamiento llevan ahora `attOnly:true` y cuentan **solo el día exacto** para el que se dieron de alta (`addedAt`), no "desde ese día en adelante" como un alta real a media temporada. Quedan excluidos de: el pase de lista de cualquier otro día, la tarjeta "Hoy" de otros días, el resumen diario/semanal de WhatsApp de otros días, y de toda convocatoria de partidos y eventos (wizard de convocatoria, botón "Todos"). Siguen contando con normalidad, igual que antes, en las estadísticas de asistencia del día concreto para el que se les dio de alta.
- Corregido también un desajuste de fecha en el propio alta: `addedAt` se guardaba con la fecha real de "hoy" (`td()`) en vez de con la fecha de la sesión que se estaba pasando lista (`S.date`) — si un entrenador añadía el puntual pasando lista de un día atrasado (flujo habitual), el puntual podía llegar a desaparecer incluso del día para el que se le dio de alta. Ahora usa `S.date`.
- **Deuda técnica de paso**: la comprobación "¿este jugador ya estaba de alta en esta fecha?" estaba reimplementada suelta en 6 sitios distintos del archivo (gráficas de Stats, historial, resumen semanal de WhatsApp, exportación a Excel — 3 veces). Se centralizó en una única función `_isPlayerActiveOn(jugador, fecha, sesiones)` y se reemplazaron las 6 copias — exactamente el patrón de bug que `CONTINUATION.md` señala como el más caro de esta app (una copia se corrige y las demás se quedan desincronizadas).

### Probado (jsdom)

- `tests/guest_att_only.test.js` (21 comprobaciones nuevas): el puntual de entreno solo aparece el día exacto de alta (ni antes ni después), `addedAt` usa la fecha de sesión y no la de hoy real, queda excluido de la convocatoria de partidos y eventos (incluyendo los botones "Todos" de ambos), y el helper `_isPlayerActiveOn` responde correctamente en los tres casos (mismo día / día siguiente / día anterior).
- Resto de la suite sin regresiones tras centralizar la lógica de fecha de alta (gráficas, historial, WhatsApp semanal, exportación Excel).
- Suite completa: 362/362 en 33 archivos.
- CACHE_VERSION → `kortline-v3.0.0-dev.37`. APP_VERSION sincronizada.


## [Sin publicar] · kortline-v3 · Stepper de valoración individual da la vuelta a 10 (2026-08-08)

### Corregido

- **B-SCORE2** (pedido real de uso): en la valoración individual del jugador (pase de lista), pulsar "−" estando en 0 (sin valorar) se quedaba clavado en 0. Ahora da la vuelta directa a 10 — más rápido y vistoso para valorar cuando la nota que quieres poner está cerca del máximo, sin tener que pulsar "+" diez veces. Al alza sigue topando en 10 igual que antes (no da la vuelta a 0), para no perder sin querer una valoración ya puesta con un toque de más. Solo afecta a la valoración por jugador — la valoración colectiva de equipo (`stepTeamScore`) no se ha tocado.

### Probado (jsdom)

- `tests/score_and_photo.test.js` (actualizado): pulsar "−" en 0 da la vuelta a 10; subir por encima de 10 sigue topando en 10 (no da la vuelta a 0).
- Suite completa: 341/341 en 31 archivos.
- CACHE_VERSION → `kortline-v3.0.0-dev.36`. APP_VERSION sincronizada.


## [Sin publicar] · kortline-v3 · Acceso al catálogo de ejercicios desde Equipo (2026-08-08)

### Añadido

- **B-DRILL2**: el catálogo de ejercicios (B-DRILL1, dev.34) solo era accesible desde el pase de lista de un día concreto — no había forma de añadir ideas o repasar el catálogo del equipo sin estar "dentro" de una sesión de entrenamiento. Ahora la pantalla Equipo tiene un botón propio "🗂️ CATÁLOGO DE EJERCICIOS" (junto a "Eventos y convocatorias") que abre una vista de gestión pura: listar, añadir y editar ejercicios del equipo, sin el toggle de "adjuntar a hoy" que sí tiene el picker del pase de lista. Ambas vistas comparten los mismos datos (`S.drills`) y se refrescan entre sí al guardar/borrar.

### Probado (jsdom)

- `tests/drills.test.js` (+6 comprobaciones): la pantalla Equipo incluye el botón con el contador de ejercicios, `openDrillLibraryModal()` abre y lista el catálogo, la vista de gestión no mezcla el toggle de sesión, y un ejercicio añadido desde ahí aparece sin reabrir el modal.
- Suite completa: 340/340 en 31 archivos.
- CACHE_VERSION → `kortline-v3.0.0-dev.35`. APP_VERSION sincronizada.


## [Sin publicar] · kortline-v3 · CI, reporte de errores y catálogo de ejercicios (2026-08-08)

### Añadido

- **CI en GitHub Actions** (`.github/workflows/tests.yml`): corre `tests/run-all.js` y `npm audit` en cada push/PR a `main`. Antes el deploy dependía de que quien tocase `index.html` se acordara de correr la suite a mano — ahora un cambio con tests en rojo queda marcado en GitHub antes de llegar a producción (no bloquea el deploy en sí, GitHub Pages sigue sirviendo `main` igual, pero el fallo es visible).
- **Reporte de errores en producción** (`_logClientError`, B-ERRLOG1): cualquier error de JavaScript no capturado (`window.onerror`) o promesa rechazada sin manejar (`unhandledrejection`) se registra ahora en `console.error` y, si el dispositivo tiene sesión real (`_fbUser`), se sube a Firestore (`clubs/{clubId}/errorLogs`) con mensaje, stack, pantalla, nombre del entrenador de ese móvil y versión de la app. Limitado a 20 envíos por sesión de navegador para no inundar Firestore si algo entra en bucle. Visor nuevo en Ajustes → Acerca de → "🐞 Ver errores recientes" (últimos 20, cualquier dispositivo del club). Antes, un error en el móvil de un entrenador durante un partido no dejaba ningún rastro salvo que lo reportara a mano.
- **Catálogo de ejercicios reutilizables** (`S.drills`, B-DRILL1): planificación de entrenamientos v1 acotada. Cada equipo tiene su propio catálogo de ejercicios (nombre, categoría — calentamiento/manejo de balón/tiro/defensa/ataque-táctica/físico/partido-situaciones/otro —, duración en minutos y notas opcionales), sincronizado en tiempo real igual que jugadores/partidos/eventos. Desde el pase de lista (solo si el flag "📋 Ejercicios de la sesión" está activo en Ajustes), se pueden adjuntar ejercicios del catálogo a la sesión de hoy como chips, sin escribirlos a mano cada vez; el campo de texto libre "Ejercicios del entrenamiento" sigue existiendo igual que antes, sin cambios — el catálogo es un complemento, no lo sustituye. Al adjuntar un ejercicio a una sesión se guarda una copia (nombre/categoría/minutos), no solo el id: si el ejercicio se edita o se borra del catálogo más adelante, el historial de esa sesión conserva lo que de verdad se hizo ese día. Los ejercicios adjuntados aparecen también en el resumen diario de WhatsApp cuando corresponde.

### Probado (jsdom)

- `tests/error_logging.test.js` (12 comprobaciones nuevas): `_logClientError` no lanza nunca, respeta el límite de 20 envíos por sesión, no intenta escribir en Firestore sin sesión real (`_fbUser`), los listeners de `window.onerror`/`unhandledrejection` están enganchados de verdad, y el visor de Ajustes no revienta sin conexión a la nube.
- `tests/drills.test.js` (22 comprobaciones nuevas): alta/edición/borrado de ejercicios en el catálogo, validación de nombre vacío, adjuntar/quitar de la sesión de hoy, que el borrado del catálogo no borra el historial de sesiones que ya lo usaron, que aparece en el texto de WhatsApp diario, y que `S.drills` viaja por el pipeline de sincronización (`_snapshotState`).
- Suite completa: 334/334 en 31 archivos.
- CACHE_VERSION → `kortline-v3.0.0-dev.34`. APP_VERSION sincronizada.


## [Sin publicar] · kortline-v3 · Bug real: puntual de partido contaminaba asistencia de entrenamientos (2026-08-06)

### Corregido

- **Bug real** (reportado por el usuario): un jugador puntual añadido para un **partido** (botón "🔄 + Jugador puntual" desde la convocatoria) se guardaba exactamente igual que uno añadido desde un **entrenamiento** — con `addedAt` de ese día y sin ninguna distinción — así que a partir de esa fecha empezaba a aparecer también en el pase de lista de **todos los entrenamientos siguientes**, contando como "presente" por defecto en sesiones a las que nunca fue convocado. Esto contradice el propio texto del modal de alta ("No se queda en la plantilla fija — solo para este partido"). Ahora los puntuales de partido llevan `matchOnly:true` y se excluyen de todo lo relacionado con asistencia a entrenamientos: pase de lista (`att()`), resumen "Hoy", textos de WhatsApp (diario y semanal), tabla/gráfico de la pestaña Jugadores en Stats, y las exportaciones PDF/Excel de asistencia de temporada (hojas "Jugadores" y "Sesiones"). Siguen contando exactamente igual que antes en todo lo relacionado con **partidos** (convocatoria, estadísticas de partido, pestaña Partidos, exportación de partidos) — ahí sí jugaron. Un puntual añadido desde un entrenamiento (mode="att") no cambia: sigue apareciendo en los entrenamientos siguientes como hasta ahora.
- Si un puntual acaba subiendo de categoría de verdad, eso sigue siendo una acción aparte (editarlo para quitarle `matchOnly`, o añadirlo como jugador normal en ese momento) — no se ha automatizado, tal y como se habló.

### Probado (jsdom)

- `tests/guest_matchonly.test.js` (7 comprobaciones nuevas): un puntual de partido no aparece en el pase de lista ni en los textos de asistencia, no infla los totales, `_countAtt` le da siempre `tot:0`, y un puntual de entrenamiento (sin `matchOnly`) se sigue comportando exactamente igual que antes.
- Suite completa: 300/300 en 29 archivos.
- CACHE_VERSION → `kortline-v3.0.0-dev.33`. APP_VERSION sincronizada.

## [Sin publicar] · kortline-v3 · Bug real en "Quitar prórroga" (2026-08-06)

### Corregido

- **Bug real**: `removeLastOT()` (botón ✕ para quitar la última prórroga desde el marcador por cuartos) borraba la columna de esa prórroga en `m.q`/`live.qScores`, pero dejaba intactas las jugadas ya registradas en ella (`live.log`, `live.stats` por jugador, `live.teamAgg`). Si la prórroga se había jugado y anotado de verdad (no solo añadida por error), el resultado por cuartos dejaba de cuadrar con los totales de puntos de jugadores/equipo, sin ningún aviso. Ahora, si hay jugadas registradas con esa prórroga, se pide confirmación explícita explicando que el histórico y las estadísticas NO se van a borrar; si no hay ninguna jugada (el caso normal de "la añadí sin querer"), se sigue quitando al instante sin fricción.

### Investigado

- Auditoría del modo "solo equipo" (`m.teamOnlyStats`/`live.teamAgg`): el bug de agregación por partido ya se arregló en la sesión anterior (dev.31). El resto del modo (faltas de equipo, bonus, tiros libres de equipo) no mostró más bugs en esta pasada.

### Probado (jsdom)

- `tests/overtime_removal.test.js` (8 comprobaciones nuevas): con jugadas registradas pide confirmación y no borra nada del histórico al confirmar; sin jugadas se quita al instante como siempre.
- Suite completa: 293/293 en 27 archivos.
- CACHE_VERSION → `kortline-v3.0.0-dev.32`. APP_VERSION sincronizada.

## [Sin publicar] · kortline-v3 · Bug real en exportación PDF/Excel + mejoras de valoración/foto (2026-08-06)

### Corregido

- **Bug real**: tanto la pestaña "Partidos" en pantalla (`stats()`) como `_matchAggRows()` (usada por `exportMatchesPDF`/`exportMatchesExcel`) hacían `Object.entries(mm.live.stats)` sin comprobar antes que existiera. Un partido jugado en modo **"solo equipo"** (`m.teamOnlyStats`) pasa `_hasMatchStats()` por tener `live.teamAgg`, pero **nunca** rellena `live.stats[pid]` (no hay desglose por jugador, por diseño). En cuanto un equipo tenía un solo partido así en la temporada — mezclado con partidos normales con seguimiento por jugador — tanto la pantalla de Stats como las dos exportaciones (PDF y Excel) reventaban con `Cannot convert undefined or null to object` para **todo el equipo**, no solo para ese partido. Ahora ese partido se salta sin más en la agregación por jugador (no tiene nada que aportar ahí; sí aporta a las KPIs de equipo vía `computeTeamKPIs`/`live.teamAgg`, que ya funcionaba bien).
- El resto de exportaciones (`exportPDF`, `exportExcel`, `exportTeamKPIsPDF/Excel`) se auditaron con datos límite (equipo sin jugadores/sesiones, filtros de riesgo/racha sin resultados, dorsal 0, nombre vacío, nombre de club con símbolos raros) sin encontrar más bugs — ya estaban bien defendidos.

### Añadido

- En Asistencia, la valoración individual de cada jugador (stepper +/-) mostraba solo un número pelado (ej. "7"), sin nada que indicara que era una valoración — se añade ⭐ delante y "/10" detrás, igual que ya tenía la valoración colectiva del equipo.
- La miniatura de la foto de entrenamiento pasa de 180px a 220px de alto, y "🔍 Ver tamaño completo" / "✕ Quitar" dejan de ser enlaces de texto sueltos para ser botones reales (fondo, borde, más fáciles de tocar).

### Probado (jsdom)

- `tests/export_edge_cases.test.js` (15 comprobaciones nuevas): el bug del partido "solo equipo" mezclado (pantalla + PDF + Excel), que el partido normal sigue agregándose bien, y los casos límite generales de exportación.
- Suite completa: 285/285 en 26 archivos.
- CACHE_VERSION → `kortline-v3.0.0-dev.31`. APP_VERSION sincronizada.

## [Sin publicar] · kortline-v3 · Auditoría de textos de WhatsApp: bug real en 3 de las 5 funciones (2026-08-06)

### Investigado

- Auditoría a fondo de las 5 funciones que generan los textos que se comparten por WhatsApp (`buildDailyText`, `buildWeeklyText`, `buildEventoText`, `mConvText`, `shareMatchResult`), pendiente desde que se añadieron jugadores puntuales/invitados, valoración con stepper y foto de entrenamiento. Esas tres funcionalidades SÍ se reflejan correctamente en los textos (jugadores puntuales aparecen igual que el resto en asistencia/convocatoria, la valoración media de equipo en modo automático se persiste en `sess._teamScore` y se comparte bien, las fotos no afectan al texto por diseño).

### Corregido

- **Bug real**: `buildDailyText`, `buildWeeklyText` y `mConvText` leían `t.coaches` sin comprobar antes que el equipo (`t`) existiera de verdad — a diferencia de `buildEventoText` y `shareMatchResult`, que sí hacen `if(!t||...)return`. Con ~5 entrenadores compartiendo la misma base de datos en tiempo real, si un equipo desaparece (borrado desde otro móvil, o una carrera de sincronización) mientras alguien tiene abierta la pantalla de "Compartir" en el suyo, esto lanzaba `Cannot read properties of undefined (reading 'coaches')` y rompía la pantalla. Ahora las 5 funciones son consistentes: devuelven vacío (`""` o `null`, según el contrato ya existente de cada una) en vez de lanzar.
- De paso, código muerto detectado en `shareMatchResult()`: las variables `headCoachSR`/`asstsSR`/`window._srCoachLines` construían un formato especial "entrenador principal + Ayudante(s): X, Y" que nunca se llega a usar — la vista previa real se genera con el mismo patrón `_coachToggleHtml`/`_getSelectedCoaches`/`_refreshSRPrev` que las demás pantallas de compartir (una línea `👟 Nombre` por cada entrenador marcado). No afecta al resultado (no hay bug visible), se deja documentado por si se quiere limpiar en otra sesión.

### Probado (jsdom)

- `tests/whatsapp_texts_missing_team.test.js` (11 comprobaciones nuevas): las 5 funciones ya no lanzan si el equipo no existe, `buildDailyText`/`mConvText` devuelven `""` y `buildWeeklyText` devuelve `null` (mismo contrato que su caso existente de "sin sesiones"), y las 3 funciones arregladas siguen devolviendo el texto real de siempre cuando el equipo sí existe.
- Suite completa: 270/270 en 24 archivos.
- CACHE_VERSION → `kortline-v3.0.0-dev.30`. APP_VERSION sincronizada.

## [Sin publicar] · kortline-v3 · Sanción 🪑 automática por incidencias + toast cortado en móvil (2026-08-06)

### Añadido

- El badge 🪑 de "minutos reducidos / banquillo" en la convocatoria **ya no es un botón manual de libre uso** — ahora se calcula automáticamente a partir del historial de Incidencias del jugador (`autoSanctionLevel()`): una incidencia de **2ª vez = minutos reducidos**, **3ª vez (o reincidencia grave) = banquillo**. La sanción aplica **solo al primer partido cronológicamente posterior a la fecha de esa incidencia** (comparando contra `S.matches[tid]` ordenados por fecha), nunca se arrastra indefinidamente a partidos futuros.
- El entrenador puede **descartar** el aviso automático para un partido concreto (p.ej. si considera que ya no aplica) tocando el mismo botón 🪑 — se guarda en `m.reducedMinutesDismissed`, sin tocar el historial de incidencias del jugador.

### Corregido

- **Bug real** (reportado por el usuario): el toast de aviso "⛔ Está en pista ahora mismo — sustitúyelo antes de quitarlo de la convocatoria" (y cualquier otro toast largo) se veía **cortado por los bordes de la pantalla en móvil**. La clase `.toast` tenía `white-space:nowrap` sin ningún `max-width`, así que un mensaje largo simplemente se salía del viewport en vez de hacer salto de línea. Ahora tiene `max-width:min(92vw,420px)`, `white-space:normal` y texto centrado.

### Quitado

- `toggleReducedMinutes(pid)` (el toggle manual libre del 🪑) — sustituido por `toggleReducedMinutesDismiss(pid)`, que solo permite descartar/restaurar el aviso automático para el partido activo. El campo `m.reducedMinutes` deja de usarse (dato histórico inerte, no se migra); el nuevo campo es `m.reducedMinutesDismissed`.

### Probado (jsdom)

- `tests/chair_auto_sanction.test.js` (14 comprobaciones nuevas): sin incidencias no sanciona, una incidencia de 1ª vez no sanciona, una de 2ª vez sanciona solo el partido siguiente a su fecha (y no los posteriores), una de 3ª vez sanciona el partido siguiente a SU fecha con etiqueta "Banquillo", el descarte manual oculta el aviso sin borrar el nivel calculado, y `toggleReducedMinutesDismiss` togglea correctamente.
- Suite completa: 259/259 en 23 archivos.
- CACHE_VERSION → `kortline-v3.0.0-dev.29`. APP_VERSION sincronizada.

## [Sin publicar] · kortline-v3 · Bug real: código del club sin teclado de letras + auditoría de Incidencias (2026-08-05)

### Corregido

- **Bug real** (reportado por el usuario): el campo del código de acceso del club forzaba el **teclado numérico** en el móvil (`inputmode="numeric"`) — pero ese código es literalmente la contraseña de la cuenta de Firebase Auth compartida y puede llevar letras. Con el teclado numérico forzado era **imposible escribir un código con letras**, sin ninguna forma de cambiar de teclado. Se quita la restricción; el campo sigue siendo `type="password"` (oculta lo que se escribe) pero ahora ofrece el teclado completo.

### Investigado

- Auditoría del sistema de **Incidencias** (⚠️), que no tenía ninguna cobertura de tests hasta ahora: escalado 1ª/2ª/3ª vez/reincidencia grave, que editar una incidencia no recalcula su nivel (quedó fijado a cuando se creó, por diseño), borrado y recuento de la insignia en el roster, y que funciona igual para un jugador puntual/invitado que para uno de plantilla fija. No se encontró ningún bug — el escalado y los recuentos son correctos.

### Probado (jsdom)

- `tests/pin_gate.test.js` (4 comprobaciones): el campo ya no fuerza teclado numérico, sigue siendo password, acepta letras/números/símbolos sin recortar.
- `tests/incidents.test.js` (17 comprobaciones): escalado, edición sin recalcular nivel, borrado, insignia, jugador puntual.
- Suite completa: 245/245 en 21 archivos.
- CACHE_VERSION → `kortline-v3.0.0-dev.28`. APP_VERSION sincronizada.

## [Sin publicar] · kortline-v3 · Verificación: estadísticas agregadas de valoración (2026-08-05)

### Investigado

- El usuario preguntó si las estadísticas de valoración (medias de temporada) estaban probadas, no solo el stepper que las registra. No lo estaban — se añade cobertura dedicada: `_autoTeamScore` (media de equipo calculada a partir de las valoraciones individuales de cada sesión), `stats()` (media de temporada por jugador y del equipo, con y sin filtro de mes), y `hist()` (media de equipo semanal/por rango). Se comprobó que `stats()` y `hist()` coinciden entre sí cuando no hay ningún filtro de mes aplicado — mismo tipo de comprobación cruzada que destapó el bug de asistencia B-ATT1. No se encontró ninguna discrepancia: los tres cálculos son correctos y consistentes entre pantallas.

### Probado (jsdom)

- `tests/score_stats_aggregation.test.js` (12 comprobaciones). Suite completa: 224/224 en 20 archivos.
- Sin cambios en `index.html`/`sw.js` — no hace falta subir CACHE_VERSION.

## [Sin publicar] · kortline-v3 · Valoración por estrellas más usable + vista previa de foto (2026-08-05)

### Corregido

- **Bug real / queja de uso**: la valoración 1-10 (tanto la colectiva del equipo como la individual por jugador) se pedía tocando una de **10 estrellas diminutas** en fila — visualmente recargado y, sobre todo, difícil de acertar con el dedo en el número exacto en un móvil. Se sustituye por un **stepper "− número +"** con el número grande y coloreado (rojo/ámbar/verde según la valoración), mismo lenguaje visual que los contadores de marcador por cuarto que ya usa la app. Bajar desde 1 vuelve a "sin valorar" (0), así que no hace falta ningún botón de reset aparte. Las vistas de solo lectura (roster de temporada, Historial, texto de valoración enviado por WhatsApp) también se han limpiado: ya no repiten el carácter ★ una vez por punto (podía llegar a "★★★★★★★★★★"), ahora muestran "N/10" con una barra o insignia de color.
- **Bug real**: la foto del entrenamiento **no se podía volver a ver una vez subida** — en el Historial solo aparecía un icono 📷 estático (sin vista previa ni al tocarlo), y dentro del propio pase de lista la imagen se recortaba a 180px sin ninguna forma de ampliarla. Además, si se desactivaba el interruptor "Foto del entrenamiento" en Ajustes **después** de haber subido fotos, esas fotos ya guardadas desaparecían por completo de la vista (aunque los datos seguían ahí). Ahora: (1) el Historial muestra una miniatura real de cada foto, tocable para abrir una vista previa a tamaño completo; (2) el pase de lista tiene un botón explícito "🔍 Ver tamaño completo"; (3) una foto ya guardada se sigue pudiendo ver aunque se apague el interruptor — solo deja de ofrecerse subir una nueva o borrarla desde ahí.

### Probado (jsdom)

- `tests/score_and_photo.test.js` (24 comprobaciones): stepper de valoración de equipo y de jugador (límites 0-10, sin negativos ni por encima de 10), ausencia total de los antiguos manejadores por-estrella, vista previa de foto accesible con el flag activado y desactivado, miniatura clicable en el Historial, aviso si no hay foto para una fecha. Suite completa: 212/212 en 19 archivos.
- CACHE_VERSION → `kortline-v3.0.0-dev.27`. APP_VERSION sincronizada al mismo build.

## [Sin publicar] · kortline-v3 · Quitar copia de seguridad manual + fijar versión visible (2026-08-05)

### Quitado

- Se elimina toda la sección **"💾 Copia de seguridad"** de Ajustes (exportar/importar JSON manual, autobackup en `localStorage` y el aviso "sin backup reciente"). Era un resto de la época pre-Firestore (v1/v2, sin base de datos compartida) y, con el club ya usando Firestore como fuente de verdad en tiempo real, se había vuelto redundante — y potencialmente peligroso: restaurar un JSON exportado en un móvil podía sobrescribir datos más nuevos que hubiera metido otro entrenador desde otro dispositivo, sin ningún aviso de conflicto. Firestore ya da persistencia e historial propios sin que nadie tenga que acordarse de exportar nada.
- Funciones eliminadas: `exportBackup`, `importBackup`, `shareBackupFile`, `autoBackup`, `_clearAutoBackup`, `restoreAutoBackup`, `checkBackupReminder` (y su llamada al arrancar la app). Los dos avisos de "almacenamiento lleno" que invitaban a "exportar backup" se reescriben para no mencionar una función que ya no existe.

### Corregido

- **La "Versión" mostrada en Ajustes → Acerca de estaba clavada en "1.0.0"** desde el esqueleto inicial del proyecto y nunca se había actualizado, a pesar de más de 20 releases reales desplegadas. Ahora sale de una única constante `APP_VERSION` (junto a `CLUB_ID`) que se bumpea a la vez que `CACHE_VERSION` en cada release — mismo número de build en los dos sitios, para que no se vuelvan a desincronizar. Primer valor sincronizado: `3.0.0-dev.26`.

### Probado (jsdom)

- `tests/version_and_backup_removal.test.js` (19 comprobaciones): la sección de backup ya no aparece en Ajustes, ninguna de sus funciones sigue existiendo, el resto de Ajustes sigue intacto, y `APP_VERSION`/`CACHE_VERSION` coinciden en número de build. Suite completa: 188/188 en 18 archivos.
- CACHE_VERSION → `kortline-v3.0.0-dev.26`.

## [Sin publicar] · kortline-v3 · Mapa de tiro: separar el rival del nuestro (2026-08-04)

### Corregido

- **Bug real**: en modo "solo estadísticas de equipo" con el mapa de tiro activo, si se anotaba un tiro con la pestaña **Rival** activa, se capturaba igualmente con el identificador interno de "Equipo" (`pid: "team"`) — el mismo que usan nuestros propios tiros de equipo. Resultado: el mapa de tiro (y su agregado de toda la temporada, que es el importante) podía acabar mezclando tiros nuestros con tiros de un rival concreto de un partido concreto, sin ninguna forma de separarlos. Los puntos/porcentajes del marcador en vivo NO se veían afectados (esos ya se calculaban bien), solo la captura de zona del tiro.
- Ahora los tiros del rival en modo equipo se guardan con un identificador propio (`pid: "rival-team"`) y todo tiro (de equipo o de un jugador rival individual con plantilla propia) se marca explícitamente con `rival: true/false` al guardarse.
- La pantalla del mapa de tiro tiene un nuevo selector **🟠 Nuestro equipo / 🔴 Rival (este partido)** — solo aparece cuando el partido en curso tiene tiros del rival registrados. El rival **nunca** se agrega a la vista de temporada (solo tiene sentido dentro de ese partido concreto); nuestro equipo sigue pudiéndose ver por partido o por toda la temporada como siempre.
- El botón de exportar a PNG (📤, para compartir por WhatsApp) ahora respeta el mismo filtro — antes recalculaba los tiros por su cuenta sin aplicar ninguna distinción rival/nuestro, así que un PNG exportado podía llevar tiros mezclados aunque en pantalla ya se vieran separados.

### Probado (jsdom)

- `tests/shotmap_rival.test.js` (14 comprobaciones): etiquetado correcto de tiros de equipo rival y de jugador rival individual, separación del mapa por partido (nuestro vs rival), y que el agregado de temporada nunca incluye tiros del rival. Suite completa: 169/169 en 17 archivos.
- CACHE_VERSION → `kortline-v3.0.0-dev.25`.

## [Sin publicar] · kortline-v3 · Bug real: el orden local/visitante al anotar el marcador se invertía (2026-08-04)

### Corregido

- **Bug real** (reportado por el usuario): al anotar el resultado manual por cuartos, los dos contadores de cada cuarto se ordenaban según el índice local/visitante "en crudo" de `m.q` (el local siempre arriba). Jugando en casa, nuestro equipo salía arriba — pero jugando **fuera**, el rival salía arriba y nuestro equipo abajo. El orden se invertía de un partido a otro sin ningún aviso, lo cual confundía al anotar en directo ("si estoy de visitante registrando resultados... al revés queda raro").
- Ahora el primer contador (arriba) es **siempre** nuestro equipo y el segundo (abajo) siempre el rival, sea cual sea el campo. El marcador de arriba de la pantalla (con las etiquetas Local/Visitante) sigue siendo el que manda de cara al acta — este cambio solo afecta al orden de ENTRADA de datos, no a qué índice de `m.q` se guarda cada marcador (esa convención, par=local/impar=visitante, no cambia).

### Probado (jsdom)

- `tests/qscore_order.test.js` (6 comprobaciones): orden del primer/segundo contador tanto en casa como fuera, valores mostrados, y que las etiquetas Local/Visitante del marcador no cambian. Suite completa: 155/155 en 16 archivos (en el momento de este commit).
- CACHE_VERSION → `kortline-v3.0.0-dev.24`.

## [Sin publicar] · kortline-v3 · Copia de pruebas aislada para probar desde el móvil (2026-08-04)

### Añadido

- Nueva copia de la app desplegada en `/test/`, para poder probar cosas desde el móvil sin tocar los datos reales del club. Usa un club de Firestore completamente distinto (`clubs/cbjaca-test` en vez de `clubs/cbjaca`) — las reglas de seguridad ya estaban preparadas para esto (`match /clubs/{clubId}/...`, cualquier clubId vale). Se entra con el **mismo PIN de siempre** porque el login es una única cuenta de Firebase Auth compartida, independiente del club — el PIN no cambia, solo cambian dónde se guardan los datos.
- Instalable en el móvil como una app aparte ("Kortline TEST" en el icono), con su propia caché de Service Worker con nombre propio para no interferir nunca con la caché de la app real en el mismo móvil.
- `scripts/build-test-deploy.sh`: regenera `/test/` a partir de `index.html`/`sw.js`/`manifest.json` de producción con una sustitución automática (CLUB_ID, nombre de caché, nombre del manifest). Hay que ejecutarlo después de cada cambio que se despliegue a producción para que `/test/` no se quede desactualizado — documentado en el README.

## [Sin publicar] · kortline-v3 · Simulación de temporada realista + auditoría de textos para compartir (2026-08-04)

### Investigado

- Se construyó una simulación completa de temporada (16 entrenamientos reales en 8 semanas, una lesión, un jugador puntual añadido en el último entreno, un evento de tecnificación, y 3 partidos de tipos distintos: individual con plantilla rival, modo equipo con el invitado convocado, y un partido en vivo) para poner a prueba de golpe todo lo tocado en los últimos cambios (B-ATT1, jugadores puntuales, modo equipo).
- Se auditaron a fondo todos los textos que se comparten con padres y con otros entrenadores (`buildDailyText`, `buildWeeklyText`, `buildEventoText`, `mConvText` de convocatoria, `shareMatchResult`) buscando el mismo patrón de bug que B-ATT1. No se encontró ningún caso nuevo — coinciden entre sí, no aparece "undefined/NaN/null" en ningún texto, y los marcadores/resultados de partido (incluido un partido en modo equipo sin plantilla rival) se calculan bien.
- Confirmado que `team()`, `equiposScreen()` y `statsHomeScreen()` dan exactamente el mismo % de asistencia entre sí en un escenario complejo (con lesión y jugador puntual incluidos), verificando que el arreglo de B-ATT1 aguanta con datos realistas.
- `exportPDF()`/`exportExcel()` fallan en el entorno de pruebas (jsdom) solo en el último paso (descarga del archivo vía `URL.createObjectURL`, una API de navegador no implementada en jsdom) — todo el cálculo de datos previo se ejecuta sin errores, así que no es un bug de la app.

### Probado (jsdom)

- `tests/season_simulation.test.js` (25 comprobaciones): simulación de temporada de extremo a extremo descrita arriba. Suite completa: 149/149 en 15 archivos.
- Sin cambios en `index.html`/`sw.js` — no hace falta subir CACHE_VERSION.

## [Sin publicar] · kortline-v3 · Bug real: la asistencia media ignoraba la fecha de alta de cada jugador (2026-08-04)

### Corregido

- **B-ATT1** — Siguiendo el aviso del propio usuario sobre lo comentado en la nota del cambio anterior (jugadores puntuales inflando la asistencia media), se investigó a fondo y se encontró que el problema era más amplio: 7 sitios calculaban el % de asistencia contando como "presente" por defecto a un jugador en fechas **anteriores a que existiera en la plantilla**, porque descartaban la fecha de cada sesión antes de comparar. El resto de la app (`exportPDF`, la pantalla Estadísticas de un jugador, el Historial de entrenamientos) ya tenía esto resuelto correctamente desde antes con los helpers `_playerStartDate()`/`_countAtt()` (que sí respetan `p.addedAt`) — aquí solo faltaba reutilizarlos, exactamente el mismo patrón de "el mismo cálculo reimplementado varias veces, y algunas copias mal" que ya había aparecido con el hueco de descalificado y la insignia de BONUS.
- Sitios corregidos: la media de asistencia de la pantalla Equipo, la tarjeta de cada equipo en la pantalla Equipos, la tarjeta de cada equipo en el selector de Estadísticas, la sugerencia automática de convocatoria de un Evento, la insignia de % de cada jugador en la convocatoria de un Evento, y el resumen semanal que se comparte por WhatsApp (tanto el % diario como el % por jugador).
- Efecto práctico: antes, un jugador recién añadido a la plantilla (puntual o fijo) contaba como si hubiera asistido a todos los entrenamientos anteriores a su alta, inflando la media del equipo y pudiendo hacer que un invitado con una sola sesión real apareciera con más prioridad que un jugador con historial real en la sugerencia automática de convocatoria.

### Probado (jsdom)

- `tests/attendance_addedat.test.js` (11 comprobaciones): escenario con 2 entrenamientos previos al alta de un jugador y 1 posterior, verificando el número correcto (86%, no el 89% inflado) en las 6 pantallas de agregados, el orden correcto en la sugerencia automática de convocatoria, y la insignia de % individual del invitado en la convocatoria de eventos (0%, no 67% inflado). Suite completa: 124/124 en 14 archivos.
- CACHE_VERSION → dev.23

## [Sin publicar] · kortline-v3 · Jugadores puntuales/invitados + arreglos del modo equipo (2026-08-04)

### Añadido

- **Jugadores puntuales/invitados**: para cuando un jugador de otra categoría sube puntualmente a jugar un partido o a entrenar, o viene un externo de forma excepcional. Se añaden desde "🔄 + Jugador puntual" en la convocatoria de un partido (queda convocado automáticamente) o desde "🔄 + Invitado puntual" en el pase de lista de un entreno (queda marcado presente ese día). No se pierden en la plantilla fija de golpe — se identifican con la insignia morada "🔄 PUNTUAL" en Jugadores, en la convocatoria y en el pase de lista — pero, como se decidió con el usuario, sus datos SÍ cuentan en las estadísticas de temporada del equipo igual que cualquier otro jugador (no hay una vía "aparte" con lógica duplicada). Respetan el mismo aviso de dorsal duplicado que un jugador normal.

### Corregido

- **B-GUEST1** — El modo "👥 Solo stats del equipo" ya no exige convocar a 5 jugadores de la plantilla para poder empezar el partido en vivo, ni exige convocatoria/titulares/capitán al pulsar "Listo — ir al partido". En ese modo no hay quinteto en pista ni sustituciones (todo se anota a nivel de equipo), así que la exigencia no tenía sentido — y menos si el partido se apoya en jugadores puntuales.
- Reescrito el texto del switch "📊 Estadísticas del rival" (ahora "Registrar datos del rival") en el formulario de partido: antes sonaba a que solo servía para llevar stats jugador a jugador, pero también hay que activarlo para desbloquear el modo de solo-totales-de-equipo del rival si no le añades plantilla — la revisión de este switch venía pedida por el usuario.

### Investigado

- Se comprobó contra kortline-v2 que las estadísticas de equipo del rival (no solo puntos/faltas, sino rebotes, asistencias, robos, tapones y pérdidas) ya funcionan igual en kortline-v3 desde antes de esta sesión (`live.rivalTeamAgg`) — no hacía falta portar nada, solo arreglar el candado de convocatoria de arriba.

### Probado (jsdom)

- `tests/guest_players.test.js` (11 comprobaciones): alta de invitado desde convocatoria de partido (con convocatoria automática y guard de dorsal duplicado), alta de invitado desde pase de lista (marcado presente ese día), insignia visible en Jugadores, y que el modo equipo ya no bloquea por falta de convocados/titulares/capitán. Suite completa: 113/113 en 13 archivos.
- CACHE_VERSION → dev.22

### Nota

- Como cualquier jugador nuevo añadido a media temporada (no es específico de los puntuales), el widget de asistencia media de la pantalla Equipo cuenta por defecto como "presente" las fechas de entrenamiento anteriores a que el jugador existiera, porque esa vista no guarda la fecha en la que se añadió cada uno. Es un comportamiento previo a este cambio, no se ha tocado — si se quiere afinar, es un trabajo aparte que tocaría bastantes pantallas de estadísticas de temporada.

## [Sin publicar] · kortline-v3 · Pantalla Hoy: orden cronológico + barra de próximo entreno (2026-08-04)

### Añadido

- Las tarjetas de entrenamiento de la pantalla **Hoy** ahora se ordenan por la hora del entreno (de más temprano a más tarde), no por el orden en que aparecen en la pantalla Equipos. Así el primero de la lista es siempre al que antes hay que pasar lista.
- Nueva **barra de próximo entrenamiento** justo debajo de la cabecera: muestra el entreno más cercano al que todavía no se le ha pasado lista. Si su hora ya ha llegado se marca en rojo ("🔴 Toca pasar lista ahora"); si es más tarde, en naranja ("⏰ Próximo entrenamiento · HH:MMh"). Toca la barra para ir directo a pasar esa lista. Desaparece en cuanto ya se ha pasado lista a todos los entrenos de hoy.

### Probado (jsdom)

- `tests/hoy_screen.test.js` (7 comprobaciones): orden cronológico frente al orden de S.teams, barra urgente con hora ya pasada, barra informativa con hora futura, y ausencia de barra cuando ya se pasó lista. Suite completa: 102/102 en 12 archivos.
- CACHE_VERSION → dev.21

## [Sin publicar] · kortline-v3 · Bug real: insignia BONUS de la cabecera un fallo antes de tiempo (2026-08-04)

### Corregido

- **B-BONUS1** — Se buscó el mismo patrón que causó el hueco de descalificado (misma comprobación reimplementada en varios sitios, y uno de ellos desincronizado): en el marcador de faltas de equipo/bonus había 3 implementaciones independientes del umbral de bonus (toast de aviso, insignia de la pestaña de cuarto, insignia de la cabecera del partido en vivo). Dos de ellas usaban correctamente la regla FIBA (bonus a partir de la **5ª falta de equipo**), pero la insignia "BONUS" de la cabecera usaba `teamFouls>=4` — mostraba bonus una falta antes de tiempo, lo que podía llevar a un entrenador a pensar (mirando solo la cabecera) que el rival ya tira 2 TL cuando en realidad falta una falta más.
- Corregido a `teamFouls>=5`, alineado con el resto de la app.
- Revisadas también las otras 3 zonas del mismo patrón (sistema de deshacer/reasignar del historial, registro de `live.log`, tracking de minutos en pista): comparten funciones centralizadas (`deleteLogEntry`, `_trackEnter`/`_trackExit`) y no se encontraron más discrepancias.

### Probado (jsdom)

- `tests/bonus_badge.test.js` (6 comprobaciones nuevas): la cabecera no muestra BONUS con 0 ni con 4 faltas, sí lo muestra con 5 y con más de 5, y el toast de aviso se dispara exactamente al cruzar a la 5ª falta. Suite completa: 95/95 en 11 archivos.
- CACHE_VERSION → dev.20

## [Sin publicar] · kortline-v3 · Auditoría de deshacer/reasignar tiros libres en lote (2026-08-04)

### Probado (jsdom)

- Se auditó el flujo de deshacer/reasignar/eliminar-por-índice para lotes de tiros libres (p.ej. 3 TL guardados de golpe, 2 aciertos + 1 fallo): el marcador, el registro (`live.log`) y las estadísticas del jugador reflejan siempre el lote completo, no solo el último tiro. `undoLiveAction` revierte el lote entero, reasignar un lote mueve todos sus aciertos al nuevo jugador sin tocar el marcador (los puntos son del equipo, no del jugador), y borrar por índice una entrada que no es la última del log funciona correctamente. No se encontró ningún fallo — se confirma que la corrección aplicada anteriormente sigue sólida.
- Test añadido a la suite persistente (`tests/undo_tl_batch.test.js`, 12 comprobaciones) para proteger esto de regresiones futuras. Suite completa: 89/89 en 10 archivos.
- Sin cambios en `index.html`/`sw.js` — no hace falta subir CACHE_VERSION.

## [Sin publicar] · kortline-v3 · Identificación ligera por entrenador (2026-08-03)

### Añadido

- **Cada entrenador puede poner su nombre en su propio móvil** — no es una cuenta nueva ni una contraseña, sigue habiendo un único código/PIN de club y se entra una sola vez por dispositivo exactamente igual que hasta ahora. Es solo una etiqueta local que sirve para dos cosas: (1) el aviso de "este partido en directo ya lo está siguiendo otro dispositivo" ahora dice el nombre de quien lo está siguiendo en vez de un genérico "otro dispositivo", y (2) queda guardado por si en el futuro hace falta atribuir cambios a una persona.
- Tras entrar (con el PIN, o porque el móvil ya recordaba la sesión), si ese dispositivo todavía no tiene nombre puesto, aparece una vez "👋 ¿Quién eres?" con un campo de texto y — a partir del segundo entrenador que lo use — chips con los nombres ya usados por otros, para no tener que escribir. Se puede saltar con "Ahora no" y no vuelve a insistir. Editable en cualquier momento desde ⚙️ Configuración → "Tu perfil en este dispositivo".
- Decisión tomada tras hablarlo: se valoró pasar a una cuenta por entrenador (con permisos separados por equipo) frente a esto. Para un equipo de 5 personas de confianza no compensa la complejidad de gestionar 5 contraseñas y reglas de Firestore por equipo — esta capa ligera da la atribución que hacía falta sin ese coste. Si el club crece o hace falta seguridad real de verdad, ahí sí compensaría el salto.
- CACHE_VERSION → dev.19

### Probado (jsdom)

- El prompt aparece una vez por dispositivo sin nombre, no se repite tras confirmarlo, y "Ahora no" lo descarta sin volver a insistir en ese dispositivo.
- Sin sincronización a Firestore activa no se pregunta (no tiene sentido sin "otro dispositivo" del que avisar).
- El aviso de partido en vivo concurrente usa el nombre cuando el otro dispositivo lo tiene puesto, y cae al texto genérico si no (no regresión sobre el aviso ya existente).
- Guardar el nombre desde Ajustes funciona igual que desde el prompt inicial.

## [Sin publicar] · kortline-v3 · 4º hueco de descalificado: tirador de TL desde banquillo (2026-08-03)

### Corregido

- **Un jugador descalificado podía volver a pista como tirador de un tiro libre propio.** Al revisar si unificar las funciones de sustitución (`subPlayer`/`_tmPickIn`/`subRivalPlayer`), se encontró un cuarto punto de entrada a pista sin guardia: el selector "¿quién tira nuestro TL?" (tras una falta del rival) mostraba también a los jugadores de banquillo, y `confirmOurTL()` mete automáticamente en pista al elegido si viene del banquillo (v1.8.11 · B-7) — pero ese salto nunca pasaba por la comprobación de `_isDQ()` que sí tienen los otros tres caminos de sustitución. Ahora el banquillo de ese selector marca "⛔ Descalificado" e impide el click, con una segunda comprobación en el origen de `confirmOurTL()` por si acaso (mismo patrón de defensa en profundidad usado en los otros tres arreglos).
- Se revisaron sistemáticamente TODOS los puntos del código que mutan `onCourt`/`rivalOnCourt` (6 en total) para confirmar que los 6 tienen ya guardia de descalificación donde corresponde — no queda ningún quinto hueco pendiente de este tipo.
- CACHE_VERSION → dev.18

### Decidido (sin cambios de código)

- Se consideró unificar `subPlayer`/`_tmPickIn`/`subRivalPlayer` en una sola función para evitar que este tipo de hueco vuelva a aparecer. Se descarta por ahora: las tres divergen en más cosas de las que parecía a simple vista (seguimiento de minutos solo en nuestro equipo, registro en el log de partido solo en algunos casos, parada de reloj, reconstrucción de la interfaz del tiempo muerto...), así que unificarlas de verdad sería un cambio de más riesgo que beneficio para una app en producción con 5 entrenadores. La lección que sí se aplica: cada nuevo punto de entrada a pista necesita su propio guard explícito, y ahora hay un test (`tests/dq_guards_tl_shooter.test.js`) que lo comprueba automáticamente.

### Añadido

- `tests/dq_guards_tl_shooter.test.js` en la suite de regresión, cubriendo este caso y su no-regresión.

## [Sin publicar] · kortline-v3 · Suite de tests persistente + limpieza de documentación (2026-08-03)

### Añadido

- **Carpeta `tests/` con una suite de regresión real**, que se queda en el repo en vez de scripts de jsdom desechables que se escriben y se borran en cada sesión (como se venía haciendo hasta ahora). Ejecuta el `index.html` real dentro de jsdom y llama a las funciones reales de la app. `cd tests && npm install && npm test`. Cubre: guardas de jugador descalificado (las 3 vías de sustitución), mínimo 5 convocados para arrancar en vivo, dorsal duplicado, cálculo de mitades de tiempos muertos con distinto nº de periodos, pausar/reanudar los 8 modales de tiros libres, aviso de partido seguido desde dos dispositivos, y desambiguación de nombres cortos. 53 comprobaciones, 0 fallos.
- `tests/README.md` documenta qué cubre cada archivo y cómo añadir uno nuevo.

### Corregido (documentación)

- El README decía que Firebase "todavía no está conectado" — desactualizado desde que se rellenó `FIREBASE_CONFIG` con el proyecto real y se puso en producción para los ~5 entrenadores. Actualizado el estado actual y añadido enlace a `tests/README.md`.

Sin cambios en `index.html` ni en `sw.js` — no aplica bump de CACHE_VERSION.

## [Sin publicar] · kortline-v3 · Aviso de partido en vivo seguido desde dos dispositivos (2026-08-03)

### Añadido

- **Aviso cuando dos entrenadores tienen abierto el seguimiento en vivo del mismo partido a la vez.** La sincronización a Firestore guarda cada partido como documento completo: si dos móviles editan el mismo partido en vivo simultáneamente (el entrenador principal + un ayudante, por ejemplo), el último en sincronizar puede sobreescribir sin aviso lo que haya anotado el otro. No se ha cambiado el modelo de sincronización (sería un cambio mayor), pero ahora cada dispositivo se identifica con un id local persistente y, al entrar a la pantalla de partido en vivo, si detecta un latido reciente (menos de 25s) de otro dispositivo distinto, avisa: "⚠️ Otro dispositivo está registrando este partido en directo ahora mismo — evita hacerlo desde dos móviles a la vez, podríais pisaros cambios". No bloquea nada, es un aviso para coordinarse.
- El latido de presencia se apoya en los guardados que ya ocurren constantemente durante el partido en vivo (cada acción llama a `save()`), sin temporizador nuevo. Se excluye del cálculo de qué sincronizar a Firestore (igual que ya se hacía con el reloj) para no generar tráfico ni repintados extra en el móvil de otro entrenador solo por el latido.
- CACHE_VERSION → dev.17

### Probado (jsdom)

- Dos "dispositivos" simulados sobre el mismo partido: el primero en entrar no ve aviso; el segundo ve el aviso una sola vez (no se repite en renders sucesivos del mismo partido).
- Latido del propio dispositivo no genera aviso; latido de otro dispositivo pero caducado (>25s) tampoco.
- La comparación usada para decidir si sincronizar a Firestore sigue ignorando reloj y latido de presencia, pero sí detecta cambios reales de juego.
- El id de dispositivo es estable entre llamadas y persiste en `localStorage`.
- Render inicial de la pantalla de partido en vivo sin errores tras el cambio.

## [Sin publicar] · kortline-v3 · Pausar tiros libres para gestionar el partido (2026-08-02)

### Añadido

- **Los 8 modales de "tiros libres" (elegir tirador/destinatario, cuántos TL, marcar aciertos — tanto para nuestro equipo como para el rival, con o sin jugadores rivales registrados) ahora tienen un botón "⏸ Pausar".** Responde a la limitación documentada ayer: hasta hoy, si el entrenador necesitaba pedir un tiempo muerto (u otra acción) justo después de una falta, tenía que cancelar el registro de tiros libres con "Saltar sin asignar" y anotarlos luego a mano. Ahora, pausar oculta el modal sin perder nada de lo ya marcado (tirador elegido, número de TL, aciertos ya tocados) y dentro aparece un banner "🎯 Tiros libres pendientes — toca para continuar". Mientras está pausado, el entrenador tiene la pantalla de partido en vivo completamente libre para lo que necesite en ese momento — pedir tiempo muerto, hacer un cambio desde el banquillo, lo que toque — igual que ya podía hacer durante un tiempo muerto. Al tocar el banner se retoma el modal exactamente donde se dejó.
- Mientras un modal de tiros libres está pausado, sigue contando como "bloqueante" para el sistema de sustitución forzada por descalificación (no se fuerza un cambio a medio anotar un TL).
- De paso, se añadieron a esa misma lista de bloqueantes dos modales de tiros libres en modo "solo equipo" que faltaban (`m-ourtl-team`, `m-ourtlshoot-team`).
- CACHE_VERSION → dev.16

### Probado (jsdom)

- Pausar y reanudar en medio de: elegir a qué jugador rival le tiran + nº de TL, marcar aciertos/fallos a medio marcar, elegir tirador propio + nº de TL, marcar aciertos propios a medio marcar — en todos los casos el estado se conserva exacto y el flujo se completa y guarda correctamente después de reanudar.
- El modal pausado sigue siendo detectado como "bloqueante" por el sistema de sustitución forzada tras descalificación.
- Pausar/reanudar sin ningún modal abierto no lanza error.
- Render inicial de la pantalla de partido en vivo sin errores tras el cambio.

## [Sin publicar] · kortline-v3 · Descalificado colándose por el tiempo muerto (2026-08-02)

### Corregido

- **Un jugador descalificado podía volver a pista durante un tiempo muerto**, tanto el nuestro como el del rival. La sustitución que se hace desde la propia pantalla de tiempo muerto (tocar un jugador en pista → elegir quién entra del banquillo) es una implementación aparte de la sustitución normal, y no pasaba por la comprobación de descalificación que ya se había corregido ahí. Mismo hueco, además, en el banquillo del rival (el botón directo "→ Pista" tampoco comprobaba si el rival estaba descalificado). Corregido en el origen de ambos flujos (nuestro y rival) y el banquillo ahora marca "⛔ Descalificado" en las dos pantallas de tiempo muerto.
- CACHE_VERSION → dev.15

### Investigado (sin cambios de código — documentado para decidir)

- Preguntado por Mario: ¿se puede pedir un tiempo muerto justo después de una falta, mientras están pendientes los tiros libres? Respuesta: los modales de "¿cuántos tiros libres / quién tira?" ocupan toda la pantalla (igual que cualquier otro modal de acción) y tapan el botón de tiempo muerto de la cabecera mientras están abiertos. La falta en sí ya queda registrada antes de que se abra ese modal, así que no se pierde nada del conteo de faltas — pero si el entrenador necesita pedir el tiempo muerto en ese momento, tiene que cancelar el modal de tiros libres primero (hay botón "Saltar sin asignar") y luego anotar esos tiros libres a mano con los botones normales de +1 TL, porque hoy no hay un atajo que pause ese modal, pida el tiempo muerto y lo retome donde se quedó. Es una limitación de flujo real, no un bug de datos — pendiente de decidir si merece la pena construir ese atajo.

## [Sin publicar] · kortline-v3 · Auditoría adversarial: 5 huecos de validación (2026-08-02)

### Corregido

- **Se podía empezar un partido en vivo con menos de 5 jugadores (incluso 0).** La validación de "mínimo 5 convocados" solo existía en el botón "Listo — ir al partido" del asistente de convocatoria; si el entrenador pulsaba "Saltar — configurar después" y luego "Seguimiento en vivo" directamente, la app arrancaba igual con los jugadores que hubiera, sin aviso. Ahora la comprobación se repite también al entrar a la pantalla de partido en vivo, bloqueando el inicio (no la visualización de un partido ya en marcha) hasta tener al menos 5 convocados.
- **Un jugador descalificado (5 faltas / expulsión) podía volver a pista.** El aviso "⛔ Jugador descalificado" solo se comprobaba al abrir el selector de sustitución completo; el botón rápido "→ Pista" del banquillo (que aparece cuando hay un hueco libre, típicamente justo después de que alguien se elimine) no pasaba por esa comprobación y dejaba entrar al jugador igualmente. Corregido en el origen (la función que mueve jugadores a pista) para que ningún camino pueda saltárselo, y el banquillo ahora marca visualmente "⛔ Descalificado" en vez de ofrecer el botón.
- **Los tiempos muertos calculaban mal el límite por mitad en cualquier formato que no fuera de 4 cuartos** — incluido el formato "Escuela" (6 periodos de 8 min), que es el que la app propone por defecto. A partir del 3er periodo los límites (2 en 1ª mitad / 3 en 2ª mitad) se aplicaban a los periodos equivocados. Ahora la mitad se calcula según el nº real de periodos del partido.
- **Dos jugadores de la misma plantilla podían llevar el mismo dorsal.** Al guardar un jugador nuevo (o editar uno existente) con un número que ya lleva otro compañero, ahora se avisa y se bloquea el guardado.
- **Quitar de la convocatoria a un jugador que está en pista en ese momento** dejaba el partido con un "hueco fantasma": desaparecía de la pista visualmente pero seguía ocupando la plaza a efectos internos, y no había forma de sustituirlo desde la pantalla de partido. Ahora se bloquea con un aviso pidiendo sustituirlo primero.
- CACHE_VERSION → dev.14

### Probado

- jsdom: los 5 casos anteriores reproducidos primero (confirmando el fallo) y luego verificados como corregidos, además de comprobar que los caminos legítimos siguen funcionando sin cambios (partido con 5+ convocados arranca normal, jugador sin faltas puede seguir entrando a pista, formato clásico de 4 cuartos no cambia sus límites de T.M., dorsales distintos se guardan bien, se puede desconvocar a cualquiera que no esté en pista). Render completo de la pantalla de partido en vivo con datos reales, sin excepciones.

## [Sin publicar] · kortline-v3 · Desambiguación de nombres en vivo (2026-08-02)

### Corregido

- **Dos jugadores con el mismo nombre de pila se veían indistinguibles en el partido en vivo.** El nombre corto usado en pista, banquillo, marcador, historial y avisos de sustitución/falta solo mostraba la primera palabra significativa del nombre (p.ej. "Alex" para "Alex Martínez" y "Alex Fernández"). Con dos jugadores que comparten esa palabra, ambos se veían igual en pantalla y solo el dorsal los distinguía.
- Ahora, cuando dos jugadores de la plantilla actual (o de la plantilla + el rival del partido en curso) coinciden en el nombre corto, se añade automáticamente la inicial del siguiente apellido: "Alex M." / "Alex F.". Sin colisión, el comportamiento no cambia.
- CACHE_VERSION → dev.13

### Probado

- jsdom: nombres que colisionan (mismo primer nombre), nombres con inicial al principio ("I. Javier Rodríguez"), plantilla sin colisiones (no cambia el texto mostrado).

## [Sin publicar] · kortline-v3 · Orden personalizado de equipos (2026-08-02)

### Añadido

- **Reordenar los equipos en la pantalla Equipos** (pedido por Mario). Nuevo botón ↕ en la cabecera (solo visible con 2 o más equipos) que activa un modo "ordenar": cada tarjeta muestra flechas ▲/▼ para moverla, en vez de abrir el equipo al tocarla. El orden elegido es el que verán todos los entrenadores del club, no solo en este dispositivo.
- Detalle técnico: como los equipos se sincronizan vía Firestore entre los 5 entrenadores, el orden no se podía basar en la posición del array (Firestore no garantiza devolver los documentos siempre en el mismo orden). Cada equipo guarda ahora un campo `order` explícito que viaja con el resto de sus datos; los equipos ya existentes lo reciben automáticamente la primera vez que se carga la app tras esta actualización, sin tener que hacer nada.
- CACHE_VERSION → dev.12

### Probado

- jsdom: relleno automático del campo `order` en equipos existentes sin él, subir/bajar equipos, casos límite (mover el primero hacia arriba o el último hacia abajo no hace nada), pantalla con y sin modo ordenar activo, y que con un solo equipo no aparece el botón ↕.

## [Sin publicar] · kortline-v3 · Auditoría completa de la app (2026-08-02)

### Corregido

- **El botón "↩️ deshacer última" podía salir en blanco** tras usar la corrección rápida de fin de cuarto (el overlay que aparece al terminar un periodo para arreglar la última jugada). Esas entradas del historial no guardaban descripción ni el minuto de reloj, a diferencia de todas las demás formas de anotar. Ahora sí, igual que el resto.
- El encabezado "PTS" de la fila de totales de equipo (nueva desde el arreglo anterior) también salía pegado a la izquierda por el mismo motivo del colspan — centrado.

### Auditado (sin cambios necesarios — todo correcto)

Repaso completo de la aplicación pedido por Mario tras completar el Historial editable: cableado de botones, reglas de baloncesto y una simulación de partidos completos de principio a fin.

- **Botones y navegación**: los ~430 `onclick`/`onchange` de la app apuntan todos a funciones que existen; no se ha encontrado ningún botón roto.
- **IDs duplicados**: buscado el mismo patrón que causó el bug del acordeón (dos copias del mismo bloque en la página a la vez) en el resto de la app — no aparece en ningún otro sitio.
- **Reglas de baloncesto**: bonus a la 5ª falta de equipo, descalificación (5 personales, o 2 técnicas/antideportivas, o 1 descalificante directa), tiros libres según tipo de falta (1 técnica, 2 antideportiva/descalificante, 2 en bonus), prórroga (se activa con empate, dura 5', las faltas de equipo continúan del último cuarto según regla FIBA 37.2), tiempos muertos (2 en la primera mitad, 3 en la segunda, 1 por prórroga), valoración/EFF y % de tiro — todo correcto.
- **Simulación completa con jsdom**: partido con seguimiento individual (canastas, fallos, rebotes, asistencias, robos, tapones, pérdidas, faltas hasta descalificar a una jugadora, tiros libres, sustitución, tiempo muerto, empate forzado → prórroga con arrastre de faltas, edición del Historial a mitad de partido con reasignación y borrado) y partido en modo "solo equipo" (ambos lados, tiros libres de equipo) — en ambos casos, la suma de puntos por jugador/equipo cuadra exactamente con el marcador por cuartos en todo momento.
- **Todas las pantallas** (Estadísticas en sus 4 vistas, Hoy, Equipo, Partidos, Detalle de partido, Partido en vivo, Asistencia, Historial de asistencia, Eventos) renderizan sin errores con datos de ambos tipos de partido, incluyendo las exportaciones a PDF y Excel de las 3 pestañas que las tienen.
- CACHE_VERSION → dev.11

## [Sin publicar] · kortline-v3 · Fix: acordeón del Historial, stats de equipo a 0 y alineación de PTS (2026-08-02)

### Corregido

- 🔴 **El botón de cada cuarto (▶/▼) en el panel Historial cambiaba de icono pero no desplegaba nada** (reportado por Mario). Causa raíz: desde que el Historial también vive dentro del modal 📊 (cambio anterior), hay dos copias del mismo panel en la página con los mismos `id="log-q-N"` a la vez (una dentro de `#root`, oculta en vertical, y otra dentro del modal). El botón buscaba el bloque a desplegar con `document.getElementById(...)`, que siempre encuentra la PRIMERA copia del id en la página — normalmente la oculta — así que el clic movía la copia equivocada mientras el icono (que sí usa una referencia directa al botón pulsado) cambiaba con normalidad. Arreglo: el botón ya no busca por id, usa directamente su elemento hermano en el DOM, así que siempre despliega la copia correcta la clicada.
- 🔴 **Las estadísticas de equipo en modo "solo equipo" seguían saliendo a 0** pese al arreglo anterior (reportado de nuevo por Mario). El arreglo anterior hizo que `computeTeamKPIs` leyera `live.teamAgg`, pero nunca llegaba a usarlo: tanto la pestaña 📈 Equipo como 🏀 Partidos (y sus exportaciones PDF/Excel) filtraban antes la lista de partidos exigiendo que `live.stats` (por jugador) tuviera datos — y en modo "solo equipo" ese objeto está siempre vacío a propósito, así que esos partidos quedaban descartados antes de llegar al cálculo. Además, la propia tabla de estadísticas del partido en vivo (la que se ve en el modal 📊 y en horizontal) mostraba la tabla vacía de jugadores en vez de un resumen de equipo. Arreglo:
  - Nueva función `_hasMatchStats(mm)` (sustituye al filtro repetido en 7 sitios) que también cuenta un partido si tiene `live.teamAgg`, no solo `live.stats`.
  - La tabla de estadísticas del partido en vivo ahora muestra, en modo "solo equipo", una fila-resumen de EQUIPO (y de RIVAL si tampoco hay jugadores rivales registrados) con PTS/T2/T3/TL/RO/RD/AST/F/ROB/TAP/PER, en vez de la tabla de jugadores vacía.
  - Nuevo `live.rivalTeamAgg`, espejo de `live.teamAgg` para el lado del rival, para que su desglose (no solo el marcador y las faltas) también se pueda ver cuando no hay jugadores del rival registrados individualmente.
- 🔴 **El PTS de la fila de totales (EQUIPO/RIVAL) salía en naranja pero pegado a la izquierda**, en vez de centrado como el resto de la columna. Causa: esa celda usa `colspan="2"` en la celda anterior (la etiqueta "EQUIPO"), lo que la convierte en la 2ª celda del DOM de esa fila — y la hoja de estilos fuerza alineación a la izquierda para toda 2ª celda de cualquier fila (pensado para la columna "Jugador"), sin tener en cuenta que aquí el colspan la desplaza. Arreglo: alineación centrada explícita en esa celda concreta, en las 4 tablas donde aparecía (equipo e individual, inline y en el modal 📊).
- CACHE_VERSION → dev.10

### Probado

- jsdom: acciones de equipo (nuestro y rival) en modo "solo equipo" rellenan `teamAgg`/`rivalTeamAgg` y el marcador correctamente.
- jsdom: el modal 📊 en modo "solo equipo" muestra el resumen de EQUIPO (no la tabla vacía de jugadores).
- jsdom: `_hasMatchStats` reconoce un partido "solo equipo" con datos, y `computeTeamKPIs` ya calcula KPIs reales (antes 0) a partir de él.
- jsdom: con las dos copias del Historial presentes a la vez en la página (inline + modal, el escenario real en vertical), pulsar el desplegable de un cuarto en el modal expande la copia correcta del modal, no la oculta.

## [Sin publicar] · kortline-v3 · Fix: el Historial editable no se veía en modo vertical (2026-08-02)

### Corregido

- 🔴 **El panel 📋 Historial por cuartos (con los botones ↔ reasignar / ✕ borrar añadidos en el cambio anterior) solo era visible con el móvil en horizontal** — en vertical (el modo normal para anotar un partido) esa zona de la pantalla está oculta a propósito desde v1.8.24 (`.live-stats-wrap{display:none!important}`, solo se activa con `@media(orientation:landscape)`); en vertical las estadísticas solo se veían pulsando el botón 📊, pero ese modal no incluía el historial. Resultado: en el uso normal (vertical) solo se veía el botón de "deshacer última", igual que reportó Mario.
- **Arreglo**: el botón 📊 (visible en todo momento, también en vertical) ahora abre también el Historial completo, con los mismos botones de reasignar y borrar, justo debajo de la tabla de estadísticas. Al reasignar/borrar/deshacer una acción desde ahí, el propio modal se refresca al momento (antes se habría quedado con el contenido desactualizado, porque ese modal vive fuera de la pantalla principal y no se actualiza solo).
- CACHE_VERSION → dev.9

### Probado

- jsdom: abrir el modal de estadísticas (📊) en modo vertical simulado incluye el panel de Historial con botones de reasignar y borrar.
- jsdom: borrar una acción desde dentro del modal actualiza el propio modal al instante (pasa de mostrar la acción a "Sin acciones registradas").

## [Sin publicar] · kortline-v3 · Historial editable (borrar/reasignar cualquier acción) + limpieza del shot chart (2026-08-02)

### Añadido

- **Reasignar una acción del historial a otro jugador** (pedido por Mario: "si la falta ha sido de otro jugador, ponérsela al otro"). En el panel 📋 Historial por cuartos de cada partido en vivo, junto al botón de borrar (✕) aparece ahora un botón ↔ en cualquier entrada ligada a un jugador concreto (falta, canasta, robo, tapón, pérdida, rebote, asistencia, TL...). Al tocarlo se elige el jugador correcto (de nuestro equipo o del rival, según a quién pertenecía la acción) y sus estadísticas se mueven automáticamente del jugador antiguo al nuevo — recalculado en el momento, sin tocar el marcador ni las faltas de equipo/bonus (que son agregados de equipo, no cambian al mover una acción entre dos jugadores del mismo lado).
- **El historial de acciones ya no se limita a las últimas 80** — ahora se conserva completo durante todo el partido en curso, así que se puede borrar o reasignar cualquier acción desde el principio, no solo las más recientes.

### Corregido

- 🔴 **Borrar o deshacer un lote de tiros libres (p.ej. "2/3 TL") solo revertía 1 unidad**, no los aciertos/fallos reales registrados — dejaba las estadísticas y a veces el marcador descuadrados tras borrar. Las entradas de TL en lote (individuales, de equipo, y "solo equipo") ahora guardan cuántos entraron y cuántos fallaron, y borrarlas/deshacerlas revierte exactamente esa cantidad.
- Las acciones de un jugador rival marcado individualmente aparecían como "?" en el panel de Historial (solo se buscaba el nombre en la lista de jugadores propios). Ahora muestra el nombre correcto.
- Dos tipos de entrada (ajuste rápido de faltas del rival, "falta recibida" automática) se insertaban al principio del historial en vez de al final, lo que podía hacer que "deshacer última jugada" deshiciera la acción equivocada justo después de usarlas. Ahora se añaden al final como el resto.
- **El tiro que se está capturando (shot chart) ya no muestra encima los tiros anteriores del partido** (pedido por Mario: no tiene sentido verlos ahí, solo en las estadísticas completas). Se mantiene la cancha limpia para marcar solo la zona del tiro actual; el histórico de tiros sigue disponible en la pestaña de Estadísticas.
- CACHE_VERSION → dev.8

### Probado

- jsdom: reasignar una falta de un jugador a otro mueve `stats.foul` correctamente y no toca `teamFouls` (bonus intacto).
- jsdom: borrar una entrada de TL en lote (2 aciertos / 1 fallo) revierte exactamente `p1m -2`, `p1a -1` y el marcador `-2`, no `-1`.
- jsdom: deshacer ("↩️") sobre una entrada de TL en lote de un jugador rival revierte igual de exacto.
- jsdom: 120 acciones seguidas en un mismo partido → las 120 se conservan en `live.log` (antes se recortaba a 80).
- jsdom: `render()` de la pantalla de partido en vivo con una mezcla de entradas (jugador propio, jugador rival, equipo, TL en lote) no lanza errores.
- Regresión: apertura del modal de shot chart sigue funcionando sin errores tras quitar el overlay de tiros previos.

## [Sin publicar] · kortline-v3 · Fix: estadísticas a 0 y tiros libres bloqueados en modo "solo equipo" (2026-08-02)

### Corregido

- 🔴 **Partidos en modo "solo equipo" (`teamOnlyStats`) mostraban todas las estadísticas a 0** en la pestaña Estadísticas (reportado por Mario). Causa raíz: `computeTeamKPIs` (el panel 📈 Equipo) solo sumaba `live.stats[pid]` por jugador — y en modo "solo equipo" ese objeto se queda vacío a propósito (no se registra nada por jugador), toda la acción va a `live.qScores`/`live.log` a nivel de equipo. Arreglo: nuevo acumulador `live.teamAgg` (sin capar, a diferencia de `live.log` que solo guarda las últimas 80 entradas) que `liveTeamAction` rellena en paralelo a cada acción de equipo, y que `computeTeamKPIs` ahora también suma. Como las estadísticas del plan anual (§7) son de por sí métricas de equipo, el modo "solo equipo" encaja con ellas de forma natural.
- 🔴 **Falta del rival en modo "solo equipo" abría el diálogo de tiros libres pero no dejaba marcarlos** (reportado por Mario). Causa raíz: `openOurFoulTLModal` exigía elegir un jugador propio antes de poder continuar, y en modo "solo equipo" no hay jugadores individuales que elegir — el botón de continuar se quedaba deshabilitado para siempre. Arreglo: en modo "solo equipo" se salta el selector de jugador (igual que ya existía para el caso simétrico "sin jugadores del rival registrados") y va directo a "cuántos tiros libres → cuántos entran", acreditando al equipo.
- CACHE_VERSION → dev.7

### Probado

- Partido en modo "solo equipo": canastas y fallos de equipo, rebote, pérdida → `live.teamAgg` correcto, marcador correcto, `computeTeamKPIs` ya no muestra 0. Falta del rival → se abre el modal de equipo (sin pedir jugador), se puede marcar 1/2 tiros libres entrados, se acredita al marcador y a `teamAgg`.
- Regresión de partidos normales (con seguimiento individual): siguen usando el flujo de siempre (si piden jugador), sin cambios de comportamiento.

## [Sin publicar] · kortline-v3 · Fix definitivo: dejar de sincronizar solo por el reloj (2026-08-02)

### Corregido

- 🔴 **"Cada pocos segundos sigue cargándolo"** — el límite de 1 sincronización cada 3s (fix anterior) reducía el problema pero no lo eliminaba, porque el reloj del partido sigue siendo un cambio real cada segundo (`m.live.clockSec`), así que cada 3s SÍ había algo "distinto" que sincronizar y repintar. Arreglo de raíz: el segundero del reloj ya no cuenta como cambio a la hora de decidir si un partido necesita sincronizarse (`_matchCmpView`) — ni se escribe a Firestore, ni por tanto llega al móvil de quien solo mira. Anotar una canasta, un rebote, una falta... sigue sincronizando y viéndose por el otro lado (con el mismo margen de hasta ~3s de antes); el simple avance del reloj, no.
- CACHE_VERSION → dev.6

### Probado

- Reloj corriendo 20 "segundos" sin ninguna otra acción: 0 escrituras a Firestore, 0 repintados en el móvil espectador (antes de este arreglo habría seguido sincronizando cada ~3s).
- Inmediatamente después, una canasta real: sí se sincroniza y sí se repinta en el espectador, con el marcador correcto.

## [Sin publicar] · kortline-v3 · Fix: "Hoy" cargando sin parar en el móvil espectador (2026-08-02)

### Corregido

- 🔴 **La pestaña Hoy del entrenador que solo mira (no el que lleva el partido) cargaba todo el rato** mientras el otro entrenador tenía un partido en vivo abierto (reportado por Mario tras el arreglo anterior). El arreglo de "eco propio" ya evitaba que el entrenador que anota se repintase a sí mismo de más, pero el reloj del partido sigue avanzando de verdad una vez por segundo — y eso es un cambio real, no un eco, así que el entrenador que solo mira sí recibía (correctamente) una actualización por segundo, con el repintado completo de pantalla que eso implica.
- **Arreglo**: límite de sincronización a como mucho una vez cada 3 segundos cuando ya hubo una hace poco (`CLOUD_SYNC_MIN_GAP_MS`). Anotar una canasta sigue viéndose casi al instante tras un momento de calma; el tick del reloj (que solo cambia el segundero, no información relevante para quien mira desde fuera) ya no dispara una sincronización — y por tanto un repintado— cada segundo. Los cambios intermedios (incluida una canasta anotada durante la espera) se agrupan en el siguiente envío, con un desfase máximo de ~3s.
- CACHE_VERSION → dev.5

### Probado

- Simulación de 2 clientes con un partido en vivo real durante ~13s (reloj corriendo + 2 canastas): los repintados de "Hoy" en el móvil espectador bajan de ~13 (uno por segundo) a 6, y el marcador final sigue llegando correcto (con hasta ~3s de desfase, esperado y aceptable).
- Regresión local completa repetida: 0 errores.

### Limitación conocida (no es un bug, apuntada para el futuro)

- Hoy la app solo mantiene sincronización en tiempo real de partidos del **equipo activo** en cada móvil (para no leer de más). Si dos entrenadores llevan equipos distintos y uno quiere ver en directo el partido del otro equipo desde "Hoy" sin cambiar de equipo, no lo verá actualizar hasta que entre en ese equipo. Con 5 entrenadores y pocos equipos el caso de uso normal (mirar el marcador del propio equipo, o entrar al equipo del compañero para seguirlo) queda cubierto; si hace falta un "ticker" global de todos los equipos a la vez, es un cambio aparte a valorar.

## [Sin publicar] · kortline-v3 · Fix: parón cada segundo en partido en vivo (2026-08-02)

### Corregido

- 🔴 **Parón visible cada segundo al arrancar el reloj de un partido** (reportado por Mario: "se ven como cada segundo parones... como si fuese a cargar la aplicación todo el rato"). Causa raíz: mientras el reloj corre, cada tick (una vez por segundo) llama a `save()`, que ahora también sincroniza con Firestore — y Firestore reenvía a nuestro propio listener cada escritura que hacemos (eco local), lo que disparaba un `render()` completo de la pantalla del partido en vivo una vez por segundo, aunque los datos no hubieran cambiado realmente desde nuestro punto de vista.
- **Arreglo**: los listeners de club/equipos/jugadores/partidos/eventos/sesiones ahora comparan los datos que llegan contra lo que ya hay en `S` antes de tocar nada — si son idénticos (nuestro propio eco), no hacen nada. Solo se repinta la pantalla cuando el cambio viene de verdad de otro entrenador.
- **Aviso de "sin backup reciente" desactivado cuando hay sesión de club activa**: con la base de datos compartida, los datos ya se guardan de forma continua en Firestore, así que ese aviso (pensado para el modo 100% local de v2) dejaba de tener sentido y solo generaba confusión. Sigue disponible la exportación manual en Ajustes para quien quiera un archivo aparte. En modo local puro (sin Firebase configurado) el aviso se sigue mostrando igual que en v2.
- CACHE_VERSION → dev.4

### Probado

- Test que reproduce exactamente el escenario reportado: reloj "corriendo" sin que nadie toque nada (solo `save()` repetido, igual que el tick real) — antes del arreglo esto habría disparado un `render()` completo por cada tick; con el arreglo, 0 repintados fantasma.
- Confirmado que el aviso de backup manual sigue funcionando igual en modo local puro, y que se omite correctamente con sesión de club activa.

## [Sin publicar] · kortline-v3 · Fix crítico: partidos en vivo no sincronizaban (2026-08-02)

### Corregido

- 🔴 **Los partidos en vivo no se guardaban en la base de datos compartida** (reportado por Mario probando con un segundo entrenador: "no guarda bien y no le sale al otro entrenador"). Causa raíz: Firestore no admite arrays anidados dentro de otro array, y `m.live.qScores` se guarda en la app como array de pares `[[0,0],[0,0],...]` — cada intento de sincronizar un partido con marcador fallaba en silencio (el error se registraba en consola pero no se mostraba, así que parecía que "no pasaba nada"). Los equipos, jugadores y sesiones de entrenamiento no se vieron afectados porque no tienen ese patrón de datos, por eso sí sincronizaban bien.
- **Arreglo**: `_fsSanitize`/`_fsRestore`, un saneado genérico en la frontera con Firestore que envuelve cualquier array anidado en un objeto marcador al escribir y lo desenvuelve al leer. El objeto `S` en memoria (y por tanto toda la lógica de la app) no cambia de forma en ningún sitio — el arreglo vive solo en la capa de sincronización.
- CACHE_VERSION → dev.3

### Probado

- Test específico de partido en vivo con 2 clientes contra un mock que **imita la restricción real de Firestore** (rechaza arrays anidados, igual que el servidor de verdad) — antes del arreglo habría fallado igual que en producción; con el arreglo, el entrenador B recibe el partido en vivo del entrenador A con el marcador y el log de jugadas correctos, en la forma de array que espera el resto de la app.
- Regresión completa en modo local puro repetida tras el cambio: 0 errores.

## [Sin publicar] · kortline-v3 · Proyecto Firebase real conectado (2026-08-02)

### Añadido

- `FIREBASE_CONFIG` rellenado con la configuración real del proyecto `kortline-v3` que creó Mario en Firebase Console. A partir de este despliegue, `_cloudEnabled` puede activarse en un navegador real (con el SDK cargado desde CDN) — pendiente de que Mario complete en Firebase Console: activar Firestore, activar el proveedor Email/Contraseña, crear la cuenta compartida `club-cbjaca@kortline.app` con el PIN del club, y pegar `firestore.rules`. Ver `SETUP_FIREBASE.md`.
- Mensaje de error del login algo más informativo: distingue "PIN incorrecto o cuenta del club aún no creada" de un problema de red, para depurar más fácil el primer intento real.
- CACHE_VERSION → dev.2

## [Sin publicar] · kortline-v3 · Nacimiento: base de datos compartida (2026-08-02)

### Añadido

- **kortline-v3 nace como copia completa de kortline-v2** (mismo código, mismo comportamiento) + una capa de sincronización con **Firebase Firestore** para que los ~5 entrenadores del club usen la misma app a la vez, para todos los equipos, viendo los cambios de los demás sin recargar.
- **Login con código de club** (`_showPinGate`): una única pantalla con un campo de código, sin cuentas individuales. Por debajo usa una cuenta fija de Firebase Auth (email/password) — el PIN es la contraseña — para que la seguridad la garantice Firebase Auth + las reglas de Firestore (`firestore.rules`), no una comprobación en el cliente.
- **Capa de sincronización con diff por documento** (`_scheduleCloudSync`/`_runCloudSync`/`_diffArrayById`/`_diffSessions`): en vez de reescribir toda la base de datos en cada guardado (lo que pisaría cambios de otro entrenador), compara el estado actual contra el último sincronizado y escribe solo los documentos que cambiaron de verdad (equipo, jugador, partido, evento o sesión de entrenamiento concretos).
- **Listeners en tiempo real** (`_attachClubListeners`/`_attachTeamListeners`): los cambios de otros entrenadores llegan solos, sin recargar. Los listeners de equipo/jugadores/partidos/eventos/sesiones se re-suscriben automáticamente al cambiar de equipo activo.
- **Offline-first se mantiene igual que en v2**: `localStorage` sigue siendo la caché instantánea (la app arranca al momento con lo último visto, igual que siempre) y Firestore trae persistencia offline nativa — si se corta el wifi del pabellón a mitad de partido, se sigue pudiendo anotar y se sincroniza solo al volver la conexión.
- **Modo local puro de seguridad**: mientras `FIREBASE_CONFIG` (en `index.html`) tenga los valores de fábrica `"PENDIENTE"`, la app se comporta exactamente igual que kortline-v2 — sin pantalla de PIN, sin red. Esto permite desplegar y probar la v3 con seguridad antes de tener el proyecto de Firebase creado.
- `firestore.rules`: reglas de seguridad — solo la cuenta del club (verificada por email, no por PIN de cliente) puede leer/escribir, y solo dentro de su propio club.
- `SETUP_FIREBASE.md`: guía paso a paso para crear el proyecto de Firebase, activar el login y conseguir la configuración (10 min, gratis, sin tarjeta).

### Probado

- Simulación con **2 clientes independientes** compartiendo un backend de Firestore simulado (mock fiel al SDK real): creación de equipo, jugador y sesión de entrenamiento en un cliente aparecen automáticamente en el otro; borrado de un jugador en un cliente se refleja en el otro. 0 errores.
- Regresión completa en modo local puro (sin Firebase configurado): crear equipo, jugador, partido con seguimiento en vivo (acción + falta), finalizar partido, exportar PDF — idéntico a kortline-v2, 0 errores.

### Pendiente (ver README / SETUP_FIREBASE.md)

- Conectar el proyecto real de Firebase (Mario debe crearlo y pasar la configuración — no es información sensible, pero requiere su cuenta de Google).
- Migrar el backup real de datos de kortline-v2 a la base de datos compartida.

## [Sin publicar] · kortline-v2 · Panel de Estadísticas de equipo (2026-08-02)

### Añadido

- Nueva pestaña **📈 Equipo** en la pantalla de Estadísticas (junto a Tabla/Gráficas/Partidos), con los KPIs del plan anual (§7):
  - **% de tiros de 3 sobre el total de tiros de campo** — siempre disponible, no depende del toggle de tipo de jugada.
  - **Rebotes ofensivos** y **puntos de 2ª oportunidad** — los rebotes salen de las stats normales; los puntos de 2ª oportunidad se infieren de la secuencia de jugadas (rebote ofensivo → siguiente tiro de campo propio, si entra cuenta).
  - **Puntos en transición** y **eficiencia del bloqueo directo (puntos por posesión)** — solo en partidos con el toggle 🎬 Tipo de jugada activado; si ningún partido del período lo tiene, se muestra un aviso en vez de datos vacíos.
  - **Pérdidas** — conteo total del equipo, marcado como aproximado (no distingue si fue en la salida rápida, ver informe de huecos).
  - Respeta el mismo filtro de mes que el resto de la pantalla de Estadísticas.
- `live.plays` ahora también registra los rebotes ofensivos propios (no solo tiros), sin recorte de tamaño (a diferencia de `live.log`, que se recorta a 80 entradas para la UI en directo) — necesario para poder calcular los puntos de 2ª oportunidad del partido completo.

### Corregido

- **T2%/T3%/TL% de la tabla "Estadísticas de partidos" podían superar el 100%.** Dividían aciertos entre fallos (`p2m/p2a`) en vez de aciertos entre intentos totales (`p2m/(p2m+p2a)`). Encontrado revisando esta zona del código, corregido de paso.

## [Sin publicar] · kortline-v2 · Auditoría completa + fix escapado rival (2026-08-02)

### Corregido

- **Nombres de jugadores rivales sin escapar** en 2 modales de tiros libres (`openFoulTLModal`, `openTLShootModal`) — se insertaban directamente en el HTML sin pasar por `esc()`, a diferencia del resto de la app. Bajo impacto real (app de un solo usuario) pero corregido por consistencia y robustez.

### Añadido

- `QA_AUDIT_2026-08-02.md`: auditoría completa del código + simulación headless de una temporada casi entera (equipo desde cero, 12 jugadores, 20 entrenamientos, lesiones, incidencias, 9 partidos con seguimiento en vivo — bonus, prórroga, tiempos muertos, shot chart, tipo de jugada). 32/32 comprobaciones superadas, 0 errores de JS.

## [Sin publicar] · kortline-v2 · MVP semanal + minutos reducidos (2026-08-02)

### Añadido

- **MVP de la semana**: card nueva en la pantalla de Equipo (🏆), con historial completo (fecha, jugador, nota opcional) accesible tocándola. Cierra el ciclo que describe `Mandamientos_CBJaca_2026-2027.docx` ("antes de anunciar el MVP del lunes..."). Guardado en `t.mvpHistory`.
- **Minutos reducidos / banquillo** en convocatoria: botón 🪑 nuevo junto a ⭐ (titular) y (C) (capitán) en cada convocado, pensado como reflejo de una incidencia de nivel 2/3 (Mandamientos_CBJaca). Solo informativo — no restringe nada automáticamente en el live game. Se limpia solo si se quita al jugador de la convocatoria. Guardado en `m.reducedMinutes`.

## [Sin publicar] · kortline-v2 · Export PDF/Excel por pestaña (2026-08-02)

### Añadido

- Las pestañas **🏀 Partidos** y **📈 Equipo** de Estadísticas ahora exportan a PDF/Excel lo que se ve en pantalla (antes solo exportaban de más, la tabla de asistencia, sin relación con la pestaña activa — ver fix anterior). `exportMatchesPDF/Excel` exporta el box score agregado por jugador; `exportTeamKPIsPDF/Excel` exporta los KPIs del plan anual. Gráficas se queda sin export propio (misma asistencia que ya exporta Tabla).

## [Sin publicar] · kortline-v2 · Fixes de la pantalla de Estadísticas (2026-08-02)

### Corregido

- **Texto raro en el KPI "% triple / tiros de campo".** Quitada la referencia "§7 del plan anual" del subtítulo — el símbolo § no se veía bien en el móvil. Reportado por Mario en el móvil.
- **Exportar PDF/Excel aparecía en las 4 pestañas de Estadísticas pero solo exporta la tabla de asistencia** (nunca partidos, gráficas ni el nuevo panel de Equipo) — confuso, parecía que exportaba lo que estabas mirando. Los botones ahora solo aparecen en la pestaña 📋 Tabla; en las otras tres se muestra una nota explicando dónde está. Reportado por Mario en el móvil.

## [Sin publicar] · kortline-v2 · Incidencias como toggle en Ajustes (2026-08-02)

### Cambiado

- El módulo de Incidencias ahora se puede desactivar desde **Ajustes del club → 👥 Gestión de jugadores → ⚠️ Incidencias** (nueva sección `S.cfg.features.incidents`, **por defecto ON** para no cambiar nada a quien ya lo esté usando). Pensado de cara a que si en el futuro otro club usa Kortline y no quiere un sistema de normas/consecuencias como el de CB Jaca, lo apague con un switch sin tocar código. Mismo patrón que el resto de toggles de Ajustes (Valoración individual, Ejercicios de sesión, etc.).

## [Sin publicar] · kortline-v2 · Tipo de jugada como opción del partido (2026-08-02)

### Cambiado

- El selector de tipo de jugada (🧍 Estático · 🏃 Transición · 🧱 Bloqueo directo) del marcador en vivo ya no está siempre activo: ahora es un toggle más en el modal de crear/editar partido (**🎬 Tipo de jugada**, junto a Estadísticas del rival, Solo stats de equipo, Reloj se para con falta y Shot Chart), **por defecto OFF**. Si está desactivado, el panel de acciones no muestra los chips y no se etiqueta ningún tiro — cero cambio de comportamiento para partidos que no lo activen.
- Nuevo campo `trackPlayType` en el objeto de partido.

## [Sin publicar] · kortline-v2 · Fix botón "Actualizar" del PWA (2026-08-02)

### Corregido

- **El banner "🔄 Nueva versión disponible" no hacía nada al pulsar Actualizar.** `sw.js` llamaba a `self.skipWaiting()` sin condición dentro del handler de `install`, así que el service worker nuevo tomaba el control él solo en segundo plano antes de que el usuario llegara a ver el botón. Para cuando se pulsaba "Actualizar" ya no había ningún SW "esperando" al que mandarle el mensaje, así que no pasaba nada por mucho que se pulsara. Quitado el `skipWaiting()` automático del install — ahora el SW nuevo se queda esperando de verdad hasta que el usuario confirma, tal y como estaba pensado el banner desde `v1.8.6 · B-NEW-4`.
- Reportado por Mario probando en el móvil. Con recarga completa de la app (cerrarla del todo y reabrir) siempre funcionaba porque la navegación ya iba "network-first" — el bug solo afectaba al atajo del botón dentro de la propia app.

## [Sin publicar] · kortline-v2 · Tipo de jugada + fixes de partido en vivo (2026-08-02)

### Añadido

- **Selector de tipo de jugada** en el panel de acciones del marcador en vivo: 🧍 Estático (default) · 🏃 Transición · 🧱 Bloqueo directo. Se queda marcado hasta que se cambie — no añade ningún toque extra al anotar en el caso normal. Cada tiro de campo (anotado o fallado, propio) queda etiquetado en `live.plays[]` con el tipo activo en ese momento. Es la base de datos para los KPIs del plan anual (§7): % triple sobre tiros de campo, puntos de 2ª oportunidad, puntos en transición, eficiencia del bloqueo directo — el panel que los muestra es el siguiente paso, todavía no implementado.
- Compatible con partidos antiguos: `live.plays` no existe hasta el primer tiro etiquetado, no requiere migración.

### Corregido

- **Botones tapados por el notch/Dynamic Island en iPhone**: los overlays de pantalla completa del live game (Shot Chart, Tiempo Muerto, fin de cuarto, fin de partido) no reservaban espacio para `env(safe-area-inset-top)`, así que el botón "✕ Cancelar" y similares quedaban debajo de la barra de estado en iPhones con notch. Reportado por Mario probando en el móvil. Añadido `padding-top`/`padding-bottom` con `env(safe-area-inset-*)` en los 4 overlays afectados.

## [Sin publicar] · kortline-v2 · Incidencias (mergeado a `main` 2026-08-02)

### Corregido (2026-08-02, tras prueba de Mario en el móvil)

- El modal de lista de incidencias no se refrescaba al guardar una nueva: se cerraba el formulario pero la lista de detrás se quedaba con los datos viejos (parecía que no se había guardado nada). Ahora, al guardar, si la lista está abierta debajo se cierra y se vuelve a abrir ya con la incidencia nueva dentro.

> A partir de la revisión de `Mandamientos_CBJaca_2026-2027.docx` (normas del jugador) y `Planificacion_Anual_Cadete_Junior_2025-2026.docx` (modelo de juego). Ver informe `Kortline_Revision_Estadisticas_Incidencias.docx` para el análisis completo de huecos. Mergeado desde `feat/incidencias-jugador`, pendiente de que Mario lo pruebe en el móvil.

### Añadido

- **Módulo de Incidencias por jugador** (`p.incidents`): registro de normas incumplidas independiente de Lesiones — categoría (puntualidad / material / actitud / convivencia / otro), fecha, nota y consecuencia aplicada.
- **Escalado automático** siguiendo la tabla de `Mandamientos_CBJaca_2026-2027.docx`: cada incidencia nueva calcula sola su nivel (1ª vez / 2ª vez / 3ª vez / reincidencia grave) según cuántas tenga ya el jugador, y prerrellena la consecuencia sugerida (aviso verbal → aviso a familia + minutos → banquillo + reunión → valorar continuidad), editable por el entrenador antes de guardar.
- Botón ⚠️ nuevo en la fila del jugador (pantalla Equipo), entre 🚑 y 🗑, con contador de incidencias visible cuando hay alguna.
- Editar/borrar incidencias sueltas sin afectar el nivel de escalado ya asignado (el nivel queda fijado al crearse, no se recalcula al editar, para no romper el histórico).

### Pendiente en esta rama

- Vista de "repaso semanal" de incidencias del equipo y campo de MVP semanal (planeado como paso siguiente, no incluido todavía).
- Flag de "banquillo / minutos reducidos" en convocatoria enlazado a una incidencia.

## [Sin publicar] · kortline-v2 · rama `main` (marcador en vivo)

> **Nota de alcance:** esta entrada reconstruye, a partir del historial de commits, el trabajo de marcador en vivo hecho en este repo (`kortline-v2`) desde su creación (15 jun) hasta hoy, que nunca se había volcado al CHANGELOG. Está agrupado por tema, no commit a commit — si algo está incompleto o mal descrito, decímelo y lo corrijo.

### Añadido

- **Marcador en vivo completo**, activo por defecto en este repo (`FEATURE_LIVE_GAME=true`, a diferencia de `kortline-app` v1): reloj con parada automática en falta/sustitución/tiempo muerto, faltas individuales y de equipo con bonus FIBA (5 faltas de equipo → 2 TL), selector de tiros libres con sugerencia de cantidad según tipo de falta, sustituciones, tiempos muertos (2 por mitad, 1 por prórroga) y descalificación automática (5 personales / 2 técnicas / 2 antideportivas / técnica+antideportiva) con sustitución forzosa obligatoria.
- **Modo "acciones de equipo"**: cuando el rival no tiene plantilla registrada, las faltas y canastas del rival se anotan como acciones de equipo genéricas, correctamente separadas de las de tu propio equipo según qué lado estés mirando (fix de una regresión donde siempre escribía en el marcador propio).
- **Shot Chart**: toggle "Modo Shot Chart" al crear el partido; cada tiro de campo abre la cancha para marcar la zona, en modo jugador individual y en modo equipo.
- **Recortador de foto de jugador**: drag + pinch-zoom manual al asignar foto a un jugador, con clamp de posición/escala para evitar bordes negros.
- **Convocatoria**: nombre de club y equipo visibles, soporte para múltiples entrenadores ayudantes, toggles individuales por entrenador/ayudante en los paneles de compartir.
- **Datos de demo**: `?demo` en la URL carga un partido de prueba en curso (12 jugadores, Q3, estadísticas reales) sin tocar los datos reales del club — pensado para probar el live game sin riesgo.

### Corregido

- **Lesiones · snapshot de asistencia incorrecto al editar la fecha de inicio.** `saveInjury()` calculaba el % de asistencia previo a la lesión (el que congela el riesgo FEB) **antes** de limpiar las marcas `excused/injury` que el guardado anterior había dejado en los días que volvían a quedar fuera del rango al mover la fecha de inicio hacia adelante. Esos días se contaban como ausencia, dando un % falso y un aviso de riesgo FEB incorrecto. `applyInjuryToSessions()` ahora se ejecuta primero. Verificado con caso reproducido: lesión creada el 05/06, editada al 08/06 → snapshot pasa de 0% (falso, en riesgo) a 100% (correcto).
- Centrado del nombre y contenedor del equipo visitante en el marcador en vivo (varias iteraciones).
- `buildEventoText` no aplicaba las opciones ni la lista de entrenadores al generar el texto de convocatoria para compartir.
- Las notas del entrenador en el pase de lista se copiaban de un día a otro por error.
- Checkboxes de entrenadores en convocatoria: no marcados por defecto, y fix de un bug en su estado.
- Carga de la demo (`?demo`) corregida.

### Infraestructura

- `app.css`/`app.js` (una separación de archivos que se probó brevemente) se eliminaron; la app vuelve a ser un único `index.html` sin build, como marca el stack del proyecto.
- Versión interna bumpeada a `v2.0.0-dev` en el service worker.

### Pendiente

- El campo `version` del JSON de export (`exportBackup()`) sigue en `"1.0.0"`, desincronizado del `v2.0.0-dev` real. No se ha tocado en esta pasada — pendiente decidir el esquema de versión definitivo para kortline-v2 antes de corregirlo.

---

## [1.0.0] — 2026-05-13 · Primera versión estable pública

**Reset semántico desde v1.8.24.** Toda la serie v1.8.x ha sido pre-release de desarrollo interno. v1.0.0 es la primera versión estable pública del proyecto. A partir de aquí semver estricto: lo siguiente es v1.0.1 (patch) o v1.1.0 (minor); no se vuelve a reescribir numeración. Ver `ROADMAP.md` para la estrategia completa.

### Añadido

- Feature flag `FEATURE_LIVE_GAME` para desactivar el seguimiento en vivo del partido. En v1.0.0 está en `false`; en la rama `v2-live` se reactivará a `true`.
- Guard rail en `render()` que redirige automáticamente a `matchDetail` si alguien navega a `S.screen='liveGame'` con el flag desactivado.
- Botón "✏️ Anotar partido" en la home (sustituye a "▶ Empezar partido" cuando el live está desactivado). Lleva al detalle del partido para introducir resultado y stats a mano.

### Cambiado

- El alcance de v1.0.0 es **gestión + resultados manuales**: asistencia, equipos, plantillas, convocatorias, partidos con resultado por cuarto introducido a mano, estadísticas post-partido editables, export/import JSON/Excel/PDF, PWA offline.
- El seguimiento en vivo (scoreboard live, faltas, tiempos muertos, quinteto en pista, shot chart) queda fuera del alcance de v1.0.0 y se desarrolla en paralelo en la rama `v2-live` para una futura v2.0.0.
- Versión mostrada en el panel "Acerca de" actualizada a `1.0.0` (estaba stale desde varias versiones atrás).
- Versión del JSON de exportación actualizada a `1.0.0`.
- `CACHE_VERSION` del service worker bumpeado a `kortline-v1.0.0`.

### Compatibilidad

- Los partidos guardados en `localStorage` con datos de live game (`m.live`) se conservan intactos. El auto-sync `live → manual` de `matchDetail` sigue funcionando, así que el resultado por cuarto se rellena automáticamente desde los datos del live antiguo.
- Los datos del live game viejos (faltas, T.M., shots, quinteto) quedan dormidos en `localStorage` — no se borran. Si en el futuro el usuario migra a v2.x, los datos vuelven a ser visibles.

---

## Pre-release (v1.8.x) — desarrollo interno

> Las versiones siguientes formaron parte del desarrollo interno previo a la primera estable pública. Se conservan aquí como referencia histórica.

### [1.8.24] — Mobile-first puro · landscape solo para live game

**Decisión arquitectónica.** La app es 100% mobile-first para todas las pantallas de gestión (Hoy, Asistencia, Equipos, Partidos, Stats). Solo el seguimiento en vivo del partido se reorganiza al girar el móvil. Tablet portrait/landscape ya **no** intenta aprovechar el ancho extra para gestión: las reglas que se añadieron en v1.8.23 (`@media min-width: 600/768/1024`) introducían más bugs de los que resolvían. Razón: el coach gira el móvil cuando está en banda viendo el partido, no cuando configura la convocatoria.

**B-NEW-4 · Bloqueo de orientación con overlay.** En cualquier pantalla que **no** sea live game, al girar el móvil a horizontal aparece un overlay a pantalla completa con icono giratorio 📱, título "Gira el móvil a vertical" y descripción. Funciona en cualquier dispositivo y navegador (no depende de `screen.orientation.lock()`, que iOS Safari no soporta). Solo cuando estás en live game (`body.in-live`) el overlay se oculta y se ve el layout horizontal.

**B-NEW-3 · La nav inferior reaparece al girar fuera del live game.** El media query `(orientation:landscape) and (max-height:500px)` que existía desde v1.6 ocultaba la nav inferior y expandía `#root` al 100% en **cualquier** pantalla en phone landscape. Ahora condicionado a `body.in-live` — solo se aplica en live game. (En la práctica, con B-NEW-4 el usuario ya no llega a girar fuera del live game porque ve el overlay, pero el fix queda como red de seguridad.)

**B-NEW-2 · Eliminados los media queries de tablet.** Los 3 bloques `@media (min-width: 600/768/1024px)` que se añadieron en v1.8.23 han sido borrados a propósito. La gestión vuelve a 430px centrado en cualquier dispositivo. Decisión documentada en el propio CSS para evitar que un futuro intento las vuelva a meter sin pensarlo.

**B-NEW-1 · Autoasignación de equipo único en bootstrap.** Tras recargar la PWA con un único equipo, `S.teamId` quedaba `null`. La autoasignación al único equipo solo ocurría al entrar a Stats (línea 2912). En Home y Asistencia el coach veía vacío hasta que entraba a Equipos. Ahora se autoasigna en el bootstrap (`load()` → `if(S.teams.length===1 && !S.teamId) S.teamId = S.teams[0].id`) antes del primer `render()`.

**B-NEW-5 · Contraste de los círculos de faltas y T.M. del scoreboard live.** Los círculos vacíos (faltas pendientes, T.M. no usados) se generaban con border `+col+'66'` — alpha 0.4 sobre el fondo dark `#070f1e`. El rojo del rival se distinguía aún, pero el naranja del propio equipo (`#F06318`) quedaba prácticamente invisible. El bug era especialmente notorio cuando jugábamos de **visitante**, porque nuestro equipo (naranja) pasa al lado derecho del scoreboard — el coach reportaba que "no se ven las faltas de tu equipo cuando es visitante, ni los tiempos muertos". Subido el alpha de los dots vacíos a `'d9'` (0.85). Aplicable a todos los partidos; afecta tanto a F.EQP. como a T.M.

**Live game landscape · Modo lectura de stats fullscreen** (recuperando comportamiento de v1.8.0). Después de varios intentos fallidos de hacer un layout horizontal "operativo" para el live game (marcador + quinteto + acciones tumbado), se llegó a una conclusión simple: la app es móvil y vertical de principio a fin. **Toda la operativa del partido (registrar acciones, sustituir, marcador) se hace solo en vertical.** Cuando el coach gira el móvil estando en live game, en lugar de reorganizar la pantalla se muestra automáticamente la tabla de estadísticas a pantalla completa como **modo lectura** — útil para ver de un vistazo cómo va el partido con todas las columnas (PTS, T2, T3, TL, RB, AS, ROB, TAP, PER, FAL, MIN, EFF). Al volver a vertical se cierra solo. El header, scoreboard, quinteto y acciones se ocultan en landscape porque no se va a operar; solo se va a leer.

Implementación: en `@media (orientation:landscape)`, si `body.in-live`, se ocultan `.header`, `.nav`, `.live-scoreboard-wrap` y `.live-col-r`, y se promueve `.live-stats-wrap` a overlay fullscreen con `position:fixed; inset:0`.

**Body class management.** `document.body.classList.toggle("in-live", S.screen==="liveGame")` añadido al final de `render()`. Esta clase la usan: el overlay de orientación, el media query landscape específico del live game y el media query de phone landscape de stats fullscreen.

**Listener de orientación.** Al rotar el móvil se dispara `render()` con un pequeño defer (50ms) para asegurar un DOM limpio. Resuelve transiciones visuales raras cuando el usuario está en live game horizontal (modo lectura) y pulsa el botón atrás del navegador/dispositivo: el cambio de `S.screen` + el cambio de `orientation` pueden dejar restos visuales si el navegador no repinta a tiempo.

**Pista "🔄 gira para ver completa" eliminada.** Estaba dentro de `.live-stats-wrap` y desde v1.8.20 ya no aplicaba (la tabla inline está oculta en portrait y se promueve a fullscreen automática en landscape).

**Texto del overlay de orientación más explícito.** Antes "Gira el móvil a vertical" + descripción genérica. Ahora "Pon el móvil en vertical" + descripción que explica claramente que solo el live game permite horizontal y solo para ver stats.

**Migración.** Los datos en `localStorage` no cambian. El bump de `CACHE_VERSION` invalida la caché del SW para que los clientes reciban el HTML/CSS nuevo en la próxima visita. Bumpado también el `version` del JSON de export a 1.8.24 (estaba stale en 1.8.6 desde hace muchas versiones).

**SW bump.** `CACHE_VERSION = "kortline-v1.8.24"`.

---

### [1.8.23] — Responsive completo: tablet portrait + landscape

Auditoría responsive completa en tablet, iPhone y Android (portrait y landscape):

**Causa raíz tablet no giraba:** `manifest.json` tenía `"orientation":"portrait"` → cambiado a `"orientation":"any"`. La PWA instalada ya puede rotar libremente.

**Layout tablet:**
- `#root` ya no queda encajonado en 430px: a partir de ≥600px ocupa el 100% del ancho disponible.
- Nav/modal se amplían progresivamente: 768px → 768px nav / 680px modal; 1024px → 1024px nav / 800px modal.
- Contenido centrado en 700px (600px) → 880px (1024px) con márgenes laterales cómodos.
- FABs alineados con el borde derecho del content en tablet (768px+).
- Asistencia: de 4 columnas (phone) a 6 (tablet) a 8 (large tablet).
- Stat grid en home: de 2 a 4 columnas en 1024px.

**Live game portrait tablet (768px+):**
- Marcador del partido: 62px → 70px.
- Cards en pista: más padding, pts a 22px, nombres más anchos.
- Botones de acción más grandes (padding y font-size).

**Live game landscape tablet (≥700px × ≥501px alto):**
- El layout 2 columnas (marcador izq + pista der) ahora **funciona realmente** porque `#root` ya puede expandirse.
- Marcador: 38px (phone) → 54px (tablet landscape).
- Scoreboard con padding normal, foul-row con más espacio.
- Cards en pista: 24px pts, 84px de nombre, padding mayor.
- Nav visible en landscape de tablet (sólo se oculta en phones ≤500px alto).

**SW bump.** `CACHE_VERSION = "kortline-v1.8.23"`

---

### [1.8.22] — VAL (Valoración) en modal de stats

Añadida columna **VAL** (Valoración/Eficiencia) a todas las vistas del modal de estadísticas:
- **Cards landscape**: cada card muestra `VAL N` al pie, en verde si positivo y rojo si negativo.
- **Tabla (modo tabla en portrait o landscape)**: columna `VAL` al final de la cabecera, valor por jugador con color (verde/rojo), y suma total en la fila `EQUIPO`/`RIVAL`.
- El valor se calcula con la fórmula existente `_calcEFF()` → entero, sin decimales.
- También fix residual v1.8.22: botón 📊 siempre visible (portrait + landscape), `.live-stats-wrap` siempre oculta hasta pulsar el botón.

**SW bump.** `CACHE_VERSION = "kortline-v1.8.22"`

---

### [1.8.21] — Stats modal landscape: card grid "de un vistazo"

El modal de estadísticas en landscape ahora abre en modo **card grid** en lugar de tabla:
- Cada jugador = una card (~88px min) con: #dorsal, nombre, **PTS grande**, T2/T3, RB, faltas.
- Players en pista primero (borde y dot de color del equipo), banquillo después (más atenuado).
- Grid `auto-fill minmax(88px,1fr)` → ocupa el ancho disponible sin scroll horizontal.
- **Toggle ⊞ Cards / ☰ Tabla** en el header del modal para cambiar entre las dos vistas.
- El modal en landscape es **centrado/flotante** (`border-radius:16px` por todos lados, `max-height:82vh`) en vez de slide-up desde abajo.
- En portrait sigue siendo slide-up con tabla completa (el botón 📊 solo aparece en landscape de todas formas).
- Nuevas funciones: `_buildLiveStatsCards()`, `_toggleLiveStatsView()`.
- `_refreshLiveStatsModal()` respeta el modo activo (cards/tabla) al cambiar equipo/rival.

**SW bump.** `CACHE_VERSION = "kortline-v1.8.21"`

---

### [1.8.20] — Stats en landscape: botón 📊 → modal slide-up

En landscape, la tabla de estadísticas del partido ya no está incrustada en la columna izquierda. En su lugar:
- **Botón 📊** en el header (junto a 📍 📤 🏁), visible solo en landscape (`display:none` por defecto, `display:flex` en landscape).
- Al pulsarlo → **modal slide-up** (drag-to-dismiss) con la tabla completa, toggle nuestro equipo / rival si hay jugadores del rival registrados, y botón ✕.
- El toggle del modal llama a `_refreshLiveStatsModal(view)` que actualiza solo el DOM del modal (sin `render()` completo).
- En portrait el botón no aparece y las stats siguen al fondo del scroll como antes (v1.8.18).
- La columna izquierda en landscape ahora solo tiene el marcador, sin el bloque de stats debajo; el grid pasa a 1 sola fila `"scoreboard court"`.
- Nueva función reutilizable `_buildLiveStatsHtml(teamId, matchId)` que construye las tablas (nuestro equipo + rival) desde el estado actual del partido.

**SW bump.** `CACHE_VERSION = "kortline-v1.8.20"`

---

### [1.8.19] — Scoreboard compacto en landscape (fix móvil 2 columnas)

**Bug.** En landscape en móvil (~375px de alto), el marcador ocupaba ~220px (score a 62px, padding 16px, sección de faltas con márgenes altos) dejando las stats sin espacio visible ni interactuable.

**Fix.** Dentro del `@media landscape` se añaden overrides compactos:
- `.live-scoreboard`: padding 8px / margin-bottom 6px / border-radius 10px
- `.live-score`: font-size 38px (era 62px)
- `.live-diff`: 11px / padding mínimo
- `.live-foul-row` (nueva clase en la sección de faltas): padding 5px / margin-bottom 5px
- `.qtab-btn`: padding reducido

El scoreboard pasa de ~220px a ~120px en landscape, dejando la tabla de stats visible y usable desde la columna izquierda.

**SW bump.** `CACHE_VERSION = "kortline-v1.8.19"`

---

### [1.8.18] — Stats al pie en portrait, drag-to-dismiss mejorado, titular+capitán sin re-render

**Fix portrait stats (B-portrait)** — En portrait, la tabla de estadísticas del partido ahora aparece siempre al pie, debajo del quinteto/acciones/banquillo. La fase 2 (v1.8.14) había movido las stats a la columna izquierda del grid, lo que en portrait las dejaba en mitad de pantalla. Solución: se separan los contenidos en tres divs independientes (`.live-scoreboard-wrap`, `.live-col-r`, `.live-stats-wrap`) ordenados en el DOM para portrait, y en landscape se usan `grid-template-areas` para mantener el layout de 2 columnas (marcador izq-arriba / stats izq-abajo / quinteto der).

**Drag-to-dismiss mejorado** — El `.mhandle` de todos los bottom sheets ahora ocupa el ancho completo y tiene 36 px de área táctil. Se elimina el `e.preventDefault()` del `pointerdown` (evitaba el scroll del contenido) y se mueve al `onMove` con umbral de 8 px (solo cancela scroll cuando ya hay intención real de arrastre). Resuelve el bloqueo momentáneo al tocar cerca de la barra en modales como "Crear partido" o "Crear jugador".

**Select-all sin flash** — `_convSelectAll()` y `_convClearAll()` reconstruyen el HTML del modal pero bloquean la animación `modalSlideUp` al instante (`modal.style.animation="none"; modal.style.transform="translateX(-50%) translateY(0)"`). El modal ya no desaparece y reaparece al convocar a todos o a ninguno.

**Titular y capitán in-place en matchDetail** — `setCapitan()` y `toggleTitular()` ya no llaman a `save();render()`. En su lugar usan `_mdConvRefreshRow(pid)` (actualiza solo la fila DOM del jugador) y `_mdConvRefreshSubtitle()` (actualiza el contador de convocados/titulares). Elimina el parpadeo y el scroll al inicio de página al tocar ⭐ o (C).

**SW bump.** `CACHE_VERSION = "kortline-v1.8.18"`

---

### [1.8.17] — Eliminado botón "🔄 Sync live" redundante

El botón "🔄 Sync live" en el detalle del partido ya no aparece. El sync de stats del live al marcador manual se hace automáticamente; el botón era innecesario y confundía. El div que lo contenía (con `space-between`) se simplifica a un `margin-bottom` plano.

**SW bump.** `CACHE_VERSION = "kortline-v1.8.17"`

---

### [1.8.16] — Botón "✅ Confirmar sesión" para entrenamientos con todos presentes (B-confirm)

**Problema.** Si todos los jugadores asisten al entreno (el estado por defecto es "presente"), el coach no toca ningún botón y la sesión nunca se guarda en `localStorage`. Al día siguiente no hay registro de esa sesión.

**Solución.** `att()` detecta si existe ya la sesión del día (`sessionExists = !!S.sessions[sk(teamId, date)]`). Si no existe, el pie del pase de lista muestra un botón naranja grande **✅ Confirmar sesión** en lugar del indicador de autoguardado. Al pulsarlo, `confirmSession()` llama a `_flushSess()` (que marca a todos los jugadores explícitamente), guarda y muestra el toast `✅ Sesión confirmada`. Una vez guardada, el botón desaparece y aparece el indicador de autoguardado habitual.

**SW bump.** `CACHE_VERSION = "kortline-v1.8.16"`

---

### [1.8.15] — Stats más grandes en landscape, hint de rotar oculto en landscape (Fase 3)

Dentro del `@media (min-width:700px) and (orientation:landscape)`:
- `.stats-content{max-width:960px!important;}` — la pantalla de stats aprovecha todo el ancho.
- `.stats-table{font-size:13px;}` / `th{font-size:11px;padding:7px}` / `td{padding:8px 7px}` — tabla más legible.
- `.live-rotate-hint{display:none;}` — en landscape ya no hace falta el aviso "🔄 gira para ver completa".

El div `stats()` pasa a usar `class="content stats-content"`.

**SW bump.** `CACHE_VERSION = "kortline-v1.8.15"`

---

### [1.8.14] — Live game en landscape: layout 2 columnas (Fase 2)

En `@media (min-width:700px) and (orientation:landscape)` el live game muestra:
- **Columna izquierda (2fr):** marcador sticky + tabla de stats.
- **Columna derecha (3fr):** quinteto en pista + acciones + banquillo.

CSS nuevo: `.live-game-content{max-width:1100px!important;}`, `.live-2col{display:grid;grid-template-columns:2fr 3fr;…}`, `.live-col-l{position:sticky;top:0;}`.

**SW bump.** `CACHE_VERSION = "kortline-v1.8.14"`

---

### [1.8.13] — Grids responsivos en estadísticas y equipos (Fase 1)

- `stats()` envuelve las cards de jugadores en `<div class="stats-cards-grid">` con CSS grid 2 columnas a partir de 600 px.
- `equiposScreen()` envuelve las cards de equipos en `<div class="cards-grid">` con el mismo grid.

Mejora la legibilidad en tablet/desktop sin romper la vista móvil de una columna.

**SW bump.** `CACHE_VERSION = "kortline-v1.8.13"`

---

### [1.8.5] — Pulido UX live game: confirmación cuarto, bonus toast, modo rápido, selector equipo

Cierre del informe `QA_LIVE_UX_v1614.md`. Cuatro mejoras que reducen fricción del anotador en partido real, todas activadas tras la auditoría regresión de v1.8.4.

**F4b · Confirmación al cambiar a un cuarto pasado**

`setLiveQ()` ahora pregunta antes de cambiar a un cuarto distinto al actual. Si estás en Q3 y tocas Q1 sin querer (típico al hacer scroll en las pestañas), aparece:

> ⚠️ Estás en **Q3**. ¿Editar **Q1**?
> Las acciones que registres se guardarán en Q1.

[Editar Q1] · [Cancelar]

Solo se pide confirmación si el cuarto destino existe (ya jugado) y es diferente al actual. Cambiar al cuarto actual o avanzar al siguiente no necesita confirmación.

**F4d · Toast puntual al cruzar la 5ª falta de equipo**

Helper nuevo `_checkBonusEnter(m, qi)` que se llama después de incrementar `teamFouls[qi]` en `liveAction`, `liveTeamAction` y `_confirmShot`. Cuando se cruza al bonus (faltas equipo ≥ 5 por primera vez en ese cuarto), dispara un toast 🚨 una sola vez:

> 🚨 BONUS activo · próxima falta = 2 TL

El flag `live.bonusToastFired[qi]` evita repetir si la 6ª, 7ª... falta también suceden en el mismo cuarto. La sección de faltas del ACTPAD ya mostraba el badge "BONUS" estático (v1.6.15); este toast añade el aviso del **momento exacto** del cruce, que es cuando importa.

**F3 · Toggle "🚀 Modo rápido" en Ajustes**

Nueva preferencia en ⚙️ Ajustes → "Modo rápido (live game)":

> **🚀 Sin preguntas de cadena**
> Tras anotar canasta o fallo, NO preguntará por asistencia/rebote. Más rápido si solo registras lo esencial.

Cuando está ON, `_pickActionFor` salta los modales `_chainAssist` y `_chainRebound`. Quita 2 toques por canasta/fallo si no estás trackeando asistencias/rebotes en detalle. Default OFF (mantiene flujo cómodo de v1.7.2).

**Nota.** El informe v1.6.14 originalmente proponía F3 como "no auto-deselección del jugador tras acción". El flujo cambió en v1.7.2 a "modo banco" (ACT → picker jugador), donde ya no hay deselección automática persistente. F3 se reinterpretó al equivalente moderno: omitir los encadenamientos ¿asistencia?/¿rebote?, que es la fricción real ahora en partidos rápidos.

**F4c · Selector de equipo on-court mejorado**

Helper nuevo `_teamShort(name, max)` que prioriza la primera palabra significativa antes de truncar con "…":

| Nombre | max=14 | Antes | Ahora |
|---|---|---|---|
| `Casademont Zaragoza` | 14 | `Casademont Z…` | `Casademont` |
| `Surne Bilbao` | 14 | `Surne Bilbao` | `Surne Bilbao` |
| `I.A.U.D Tarazona` | 14 | `I.A.U.D Taraz…` | `I.A.U.D` |

El selector también añade un **dot circular** del color del equipo (3px borde blanco al activo) para reforzar visualmente cuál está seleccionado. Si el equipo o el rival tienen abreviatura (`S.clubAbrev`, `m.rivalAbrev`), se prefiere esa sobre el nombre largo.

**Service Worker bump.** `CACHE_VERSION = "kortline-v1.8.5"` para invalidar caché vieja en clientes ya instalados.

---

### [1.8.4] — PWA real: `sw.js` + `manifest.json` (instalable y offline)

**Por qué.** Auditando la regresión de v1.8.3 con `QA_REGRESSION.md` se detectó que la PWA no funcionaba realmente: `index.html` referenciaba dos archivos que **no existían en el repo**:

- `<link rel="manifest" href="manifest.json">` → 404
- `navigator.serviceWorker.register("sw.js")` → 404

Como el `register()` tiene un `.catch(()=>{})` silencioso, la app no fallaba a la vista — pero sin SW **no hay caché offline ni instalación como PWA**. En el banquillo, donde la cobertura puede ser dudosa, eso es un riesgo real: si la red falla justo cuando abres la app, se queda en blanco.

**Cambios:**

- **Nuevo `manifest.json`** con `name`, `short_name`, `theme_color #070f1e`, `display: standalone`, `orientation: portrait` y los iconos PNG (`icon-192.png`, `icon-512.png`) ya presentes en el repo, más el SVG `assets/logos/logo-icon.svg`. Incluye purpose `any` y `maskable` para que Android lo recorte bien.
- **Nuevo `sw.js`** con estrategia híbrida:
  - **App shell precacheado** en `install` (`/`, `index.html`, `manifest.json`, los dos iconos PNG y los dos SVG).
  - **Network-first para navegaciones** (HTML): el usuario ve siempre la última versión cuando hay red, fallback a caché si no hay.
  - **Cache-first para assets** (iconos, fonts, CDN scripts): arranque instantáneo, refresco silencioso en background.
  - **Limpieza automática de cachés viejas** en `activate` (busca `kortline-*` distintos a la versión actual y los borra).
  - **Mensaje `SKIP_WAITING`** para forzar refresco desde la app si hace falta.
- **`CACHE_VERSION = "kortline-v1.8.4"`** — bumpear esto en cada release invalida la caché vieja en clientes que ya tenían la app instalada.
- Bump de versión en `index.html` (`exportBackup` y panel "Acerca de").

**Resultado.**

| Verificación | Antes (v1.8.3) | Después (v1.8.4) |
|---|---|---|
| Service worker registrado | ❌ 404 | ✅ activado |
| App instalable como PWA | ❌ falla | ✅ Chrome/Safari ofrecen "Instalar" |
| Funciona offline | ❌ blanco | ✅ carga desde caché |
| Caché controlada | ❌ no hay | ✅ versionada por release |

Tras subir esta versión, en el dispositivo del banquillo: abrir la app online una vez (que cachee), poner el móvil en avión, recargar → debe seguir funcionando.

---

### [1.8.3] — Fin del autoBackup duplicador (libera ~50% del espacio)

**Diagnóstico.** Con localStorage casi nuevo, `cbj:autobackup` ya pesaba **74 KB** mientras que toda la app real (`cbj:m`, `cbj:p`, `cbj:s`, `cbj:t`...) sumaba apenas 73 KB. Es decir, **el autobackup duplicaba todo el almacenamiento en cada `save()`**. Con varios partidos + fotos + shots, eso hacía explotar el límite del navegador (5–10 MB) muy rápido. Mario reportó que ni la primera foto cabía: el localStorage estaba al borde porque el autobackup ya ocupaba la mitad.

El propio README de v1.x ya reconocía la falsa seguridad de este sistema:

> "El autobackup en localStorage ofrece una falsa seguridad (vive en el mismo almacenamiento que los datos principales); el sistema honesto es recordatorio + exportación/importación manual."

**Cambios:**

- **`save()` ya no llama a `autoBackup()`.** Sigue persistiendo los datos reales (equipos, jugadores, sesiones, matches, etc.) pero deja de duplicar en `cbj:autobackup`. Resultado inmediato: ~50% más de espacio libre para fotos, shots, partidos.
- **`save()` ahora devuelve `boolean`** (true si todo cupo, false si algún `lsSet` falló). Útil para que `handlePhoto` y demás puedan revertir.
- **`lsSet(k, v, silent)`** acepta tercer parámetro para no toastear "Almacenamiento lleno" cuando se llama desde flujos que ya manejan el fallo (como la cascada de compresión de fotos).
- **Mensaje de toast mejorado**: `⚠️ Almacenamiento lleno · Exporta backup y limpia datos antiguos` en lugar del genérico anterior.

**Limpieza guiada para usuarios afectados.**

En **⚙️ Ajustes → 💾 Copia de seguridad** se detecta automáticamente si hay un `cbj:autobackup` antiguo (residuo de versiones anteriores) y aparece un banner amarillo:

> 🔄 Autobackup antiguo: XX KB
>
> v1.8.3 ya no genera autobackup duplicado (causaba "Almacenamiento lleno"). Si tu app va lenta o no caben fotos, bórralo aquí — solo afecta al backup automático, no a tus datos reales.

Con dos botones:

- **🔄 Restaurar** — usa el autobackup como antes (por si querías recuperar algo).
- **🗑 Borrar (libera XX KB)** — confirma con `_confirm()` y elimina el autobackup. Tras pulsar, el espacio queda libre inmediatamente para fotos nuevas, shots y demás.

**Nota.** Si tenías el backup exportado manualmente como JSON desde Ajustes (recomendación habitual), no pierdes nada al borrar el autobackup interno: ese JSON sigue siendo el respaldo real ante limpieza del navegador o cambio de dispositivo.

---

### [1.8.2] — Shot Chart heatmap, agregado de temporada y exportar PNG

Iteración 2 del Modo Pro Shot Chart (v1.7.0). Tres cambios mayores en la pantalla **📍 Mapa de tiros**:

**🔥 Heatmap por zonas con %**

Nuevo modo de visualización que clasifica cada tiro en una de **7 zonas** y colorea cada zona según el % de acierto. Helpers nuevos:

- `_getShotZone(x, y)` — clasifica un tiro en `paint`, `mid-L`, `mid-C`, `mid-R`, `corner-L`, `top` o `corner-R`. Las divisiones siguen las líneas FIBA reales (pintura 4.90×5.80, arco de 3 a 6.75m, corner three a 0.90m).
- `_zoneStats(shots)` — agrega made/att/pct por zona.
- `_zoneColor(pct, att)` — gradiente del color de la zona:

| % | Color |
|---|---|
| <20% | rojo |
| 20–29% | naranja |
| 30–39% | amarillo |
| 40–49% | verde claro |
| ≥50% | verde |
| sin tiros | gris translúcido |

En cada zona se imprime el conteo `X/Y` y el `%` con texto blanco trazado. El SVG renderiza los polígonos por debajo de las líneas de la cancha para no taparlas.

**🎯 Toggle Puntos / Heatmap**

Dos botones grandes encima de los filtros:

- **🎯 Puntos** — vista clásica: cada tiro como punto individual (verde 2pt, azul triple, ✗ rojo fallado).
- **🔥 Heatmap zonas** — vista agregada: zonas coloreadas con %.

Cada modo tiene su propia leyenda al pie.

**🗓 Agregado de toda la temporada**

Toggle de fuente de datos:

- **📅 Este partido** — solo `m.live.shots` del partido actual.
- **🗓 Toda la temporada** — recorre todos `S.matches[teamId][*].live.shots` y los junta. El picker de jugadores se amplía con cualquiera convocado en cualquier partido. El filtro por cuarto desaparece (no aplica a temporada).

Disponible automáticamente en cuanto haya al menos un partido con tiros registrados.

**📤 Exportar PNG para WhatsApp**

Botón verde 📤 en el header del mapa. Al pulsarlo:

1. Recolecta los shots con los filtros actuales aplicados.
2. Genera un SVG con cabecera (nombre del club, jugador filtrado, fecha, ratio `made/att` y %).
3. Convierte el SVG a PNG vía `<canvas>` + `toDataURL("image/png")`.
4. **Si el dispositivo soporta `navigator.canShare({files})`** (iOS Safari, Android Chrome modernos) → abre el menú nativo de compartir con WhatsApp/etc.
5. Si no → descarga el PNG con nombre `kortline-tiros-{equipo}-{fecha}.png`.

El PNG resultante mide ~1000×1000 px con fondo navy `#070f1e`, mantiene la paleta del club y es directamente publicable sin retoque.

**Otros**

- `_courtSVG` admite ahora dos opciones nuevas: `heatmap` (renderiza polígonos por zona) y `exportMode` (fondo sólido para el PNG).
- En la cancha se mantiene en modo Heatmap el resto de líneas (pintura, arco, aro, etc.) por encima del overlay de zonas para que la perspectiva sea legible.

---

### [1.8.1] — Compresión adaptativa de fotos en pase de lista

**Bug.** Al subir una foto del entrenamiento desde la cámara del móvil siempre saltaba `⚠️ Foto demasiado grande` y la foto se descartaba. El handler antiguo hacía una **única pasada** con resize a 600 px + JPEG calidad 0.65, y si el resultado no cabía en `localStorage` (porque ya había acumulado otros datos), no volvía a intentarlo con menor calidad.

**Fix.** Compresión adaptativa con varios niveles que se prueban en cascada hasta encontrar uno que quepa:

| Intento | Lado máx | Calidad JPEG |
|---------|----------|--------------|
| 1 | 600 px | 0.70 |
| 2 | 480 px | 0.65 |
| 3 | 400 px | 0.55 |
| 4 | 320 px | 0.45 |
| 5 | 240 px | 0.40 |

El resultado final aparece en el toast con el tamaño aproximado en KB (`📷 Foto guardada (~85 KB)`). Si después de los 5 intentos sigue sin caber, se restaura la foto anterior (si la había) y se muestra:

> ⚠️ Sin espacio. Borra fotos antiguas o exporta backup.

**Otros**

- El handler ahora avisa al usuario que está procesando: toast efímero `⏳ Procesando foto…`.
- Helper `_compressPhoto(file, maxDim, quality)` async que devuelve la base64 ya redimensionada y comprimida. Limpia el `URL.revokeObjectURL` correctamente para no fugar memoria.
- Sin upscale: si la foto original es más pequeña que `maxDim`, se mantiene su tamaño en lugar de agrandarla con pérdida de calidad.

---

### [1.8.0] — Estadísticas avanzadas y pantalla completa por giro

Release mayor en estadísticas. Cuatro métricas nuevas (MIN, +/-, EFF, eFG%) y simplificación del modo pantalla completa.

**Minutos jugados (MIN)**

Cada jugador acumula los segundos que ha estado en pista. La columna **MIN** se calcula vía:

- `live.inSince[pid]` — tiempo absoluto del juego en el momento en que entró a pista.
- `live.minTracked[pid]` — segundos acumulados de stints anteriores.
- `_absSec(m)` calcula el tiempo absoluto del juego en cualquier momento (cuartos pasados × qMins + tiempo transcurrido del cuarto actual). Cubre prórrogas (5 min/OT).

Hooks de tracking añadidos en `subPlayer`, `_tmPickIn` (sub durante TM), `_doDQSub` (sub forzoso tras DQ) y la inicialización del live (titulares entran en `absSec=0`).

Migración de partidos viejos sin tracking: al entrar al live se asume que los `onCourt` actuales están desde el inicio (`inSince=0`). Pierde la precisión de subs pasados pero no rompe.

**Plus / Minus (+/-)**

Diferencia de marcador (nuestro − rival) acumulada mientras el jugador está en pista. Mismo patrón que MIN: `plusMinusBaseline[pid]` (diff cuando entró) y `plusMinusTracked[pid]` (acumulado). Se actualiza al cambiar onCourt.

Color: verde si positivo, rojo si negativo, gris si 0.

**Eficiencia FEB (EFF / valoración)**

Fórmula:

```
EFF = pts + (RO + RD) + AST + ROB + TAP − fallados − pérdidas − faltas
```

Donde `fallados = p1a + p2a + p3a` y `faltas = total (personal + técnica + antideportiva + descalificante)`.

Versión simplificada — la fórmula oficial FEB también suma faltas recibidas y resta tapones recibidos, pero esos campos no se trackean. Aproxima al PIR de Euroliga.

**eFG% — porcentaje de tiro efectivo**

```
eFG% = (p2m + 1.5 × p3m) / intentos_de_campo × 100
```

Más justo que `FG%` plano porque pondera triples (valen 1,5×).

**Pantalla completa solo por giro de móvil**

Eliminado el botón **📊 Pantalla completa** y el `.rotate-hint` clicable. Ahora la pantalla completa se activa **únicamente al girar el móvil a horizontal** (listener `orientationchange` que ya existía desde antes). Al volver a vertical se cierra automáticamente.

Ventajas:
- Ya no hay un botón cuyo "atrás" quedaba detrás de la barra de notificaciones.
- Más simple — el comportamiento es predecible, sin dos formas de activarlo.
- En portrait el header queda más limpio (solo el badge "🔄 gira el móvil para verla completa" indicativo).

**Tabla landscape con las 4 columnas nuevas**

El `buildTable` de `openLandscapeStats` ahora muestra:

```
# · Jugador · MIN · PTS · T2 · T3 · TL · eFG% · RO · RD · AST · F · ROB · TAP · PER · +/- · EFF
```

Totales en la última fila con eFG% y EFF agregados. La columna F ahora usa `_totalFouls` (suma todas las modalidades, antes era solo `foul`).

**Otros**

- En la tabla, los rivales muestran "—" en MIN y +/- (no se trackea porque el rival cambia de jugadores sin que la app lo sepa).

---

### [1.7.9] — Auditoría regresión: bloqueo de cuartos futuros + "Continuar" desde la 1ª vez

Tras una auditoría completa del README desde v1.6.0 a v1.7.8 se detectaron **dos features de v1.6.0 que se habían caído** entre versiones intermedias. Ambas restauradas en este release.

**R1 · Bloqueo de cuartos futuros (B-11 de v1.6.0)**

Antes los tabs **Q1 · Q2 · Q3 · Q4** del live game eran clicables todos por igual: se podía saltar al Q4 sin haber jugado el Q1, registrando acciones en el cuarto equivocado por descuido.

Ahora:

- `m.live.maxQ` trackea el cuarto más alto alcanzado. Se inicializa a 1 al entrar al live por primera vez.
- Se incrementa automáticamente al avanzar de cuarto (cuando `clockSec` llega a 0) y al activar prórroga.
- `setLiveQ(q)` rechaza con toast `⚠️ Aún no has llegado a Qx` si `q > maxQ`.
- En el render de los tabs, los cuartos `> maxQ` aparecen en **gris al 45% de opacidad**, con `cursor:not-allowed`, atributo `disabled` y un icono **🔒** en lugar del marcador. No reaccionan al click.
- Los cuartos `≤ maxQ` siguen funcionando como hoy: se puede volver a uno pasado para revisar o añadir acciones.
- Migración de partidos viejos sin `maxQ`: se deriva de `live.q` (asumimos que el cuarto actual es el más alto alcanzado).

**R2 · "Continuar partido" desde la primera vez (B-12 de v1.6.0)**

Antes el botón sólo decía "Continuar" cuando había acciones registradas o el cuarto era >1. Si entrabas al live y volvías sin tocar nada, decía "Empezar partido" otra vez — perdías la pista de que ya habías entrado.

Ahora se distinguen dos conceptos:

- **`started`** = `!!m.live` (basta con haber entrado al live al menos una vez para que el objeto exista).
- **`inProgress`** = condiciones reales de juego activo (`q>1` o puntos o reloj corriendo).

El **botón** usa `started` → "🔴 Continuar partido" desde la primera entrada. El **badge "🔴 EN JUEGO"** y el marcador en vivo siguen usando `inProgress` — no se activan hasta que hay actividad real. Aplicado a **HOY** (cards de partidos de hoy) y a **matchDetail** (botón "Continuar en vivo").

---

### [1.7.8] — Hotfix banner del capitán

**Bug encontrado en v1.7.7.** El banner del capitán no se actualizaba al pulsar (C) en un jugador — la función `_convCapitan` refrescaba las filas afectadas pero no llamaba a `_convRefreshCapBanner`. El banner amarillo "Sin capitán designado" se quedaba congelado aunque ya hubieras designado uno.

**Fix.** `_convCapitan` ahora llama también a `_convRefreshCapBanner()` tras el refresh de filas. El banner cambia a verde con `© Capitán: #X Nombre` al instante.

---

### [1.7.7] — Validaciones de convocatoria + banner del capitán

**Regresión de v1.6.0 restaurada.** En algún momento entre v1.6.0 y v1.7.6 se perdieron las **validaciones en cadena al cerrar la convocatoria** y el **banner del capitán prominente**. `_convFinish()` se había quedado en un simple `save() + cerrar`. Restaurado:

**Validaciones en cadena al pulsar "✅ Listo — ir al partido"**

Se comprueba en orden y se muestra un modal por cada caso fallido:

| Caso | Severidad | Modal |
|------|-----------|-------|
| 0 convocados | Bloqueante | "Sin convocados — no puedes empezar el partido" — solo botón "Volver a la convocatoria" |
| <5 convocados | Bloqueante | "Solo X convocados — FIBA exige 5 en pista" — solo "Añadir más" |
| <5 titulares | Aviso | "Faltan titulares (X/5)" — botón principal "Designar titulares" + secundario "Continuar igual (no recomendado)" |
| Sin capitán | Aviso | "Sin capitán designado · FIBA: dirige al equipo si te expulsan" — botón principal "Designar capitán" + secundario "Continuar igual" |

Los **bloqueantes no permiten continuar**. Los **avisos** sí — el entrenador puede ignorarlos conscientemente con el botón gris.

**Banner del capitán prominente en el wizard**

Encima de la lista de jugadores aparece siempre un banner con el estado del capitán:

- **Verde** si está designado: `© Capitán: #X Nombre · Dirige al equipo si el entrenador es expulsado`.
- **Amarillo** si no: `⚠️ Sin capitán designado · FIBA: pulsa (C) junto a un convocado`.

El banner se actualiza **in-place** al cambiar el capitán (sin redibujar el modal completo, manteniendo el patrón de v1.7.6).

---

### [1.7.6] — Convocatoria sin saltos al seleccionar

**Bug.** En el modal de convocatoria de partido (📋 ¿Quién juega?), cada toque sobre un jugador disparaba `_convToggle` → `save()` → reescribía todo el `innerHTML` del modal con `_convSetupHtml(...)`. Resultado: la lista se "redibujaba" y el scroll volvía al principio. Especialmente molesto al elegir jugadores del final (los del banquillo con dorsales altos).

**Fix.** Refresh **in-place** de la fila tocada en lugar de redibujar el modal:

- Helper `_convRowInner(p,t,inConv,isTit,isCap)` que devuelve el HTML interno de una fila (checkbox + dorsal + nombre + botones laterales).
- `_convRefreshRow(pid)` busca `[data-pid="${pid}"]` en el modal y reescribe solo su `innerHTML`.
- `_convRefreshHeader()` actualiza el contador `X convocados · Y titulares` en el subtítulo.

`_convToggle`, `_convTitular` y `_convCapitan` ya no llaman a `_convSetupHtml`. Solo refrescan la fila tocada (y la del capitán anterior cuando se cambia el capitán). El scroll se mantiene exactamente donde estaba.

**Otras combinadas en este release.**

Esta versión también consolida los cambios de v1.7.5 (sustitución forzosa tras descalificación) y v1.7.4 (shot chart sin coordenadas inconsistentes) si aún no estaban arriba.

---

### [1.7.5] — Sustitución forzosa tras descalificación

**Reglamento FIBA:** un jugador descalificado **no puede seguir en pista**. Antes la app marcaba al DQ con borde rojo en su card pero permitía que siguiera registrando acciones — incoherente con el reglamento.

**Ahora.** Cuando una falta descalifica al jugador (5 personales, 2 técnicas, 2 antideportivas, 1 técnica + 1 antideportiva, o 1 descalificante directa), si está en pista se abre automáticamente un **modal forzoso de sustitución**:

- Título: **⛔ Descalificado** + motivo concreto ("5 faltas personales", "2 técnicas", etc.).
- **SALE: #X Jugador** (rojo).
- **Lista del banquillo válido** (se filtran los jugadores que ya están descalificados).
- **No tiene botón Cancelar.** El usuario debe elegir un sustituto sí o sí.

**Excepción única:** si todo el banquillo está agotado (no hay convocados disponibles, o todos los del banquillo están a su vez descalificados), aparece un aviso amarillo *"⚠️ Banquillo agotado · continuarás con menos jugadores en pista"* y un botón único *"OK, sacar sin sustituir"* que retira al DQ del onCourt sin reemplazo.

**Encolamiento.** Si la sustitución forzosa coincide con el modal de tiros libres en curso (la falta que descalifica también puede generar TLs), el modal forzoso queda **encolado** y se abre en cuanto se cierran todos los modales activos (TL, picker, shot chart, cadenas, etc.) — vía `_enqueueDQSub` + polling cada 500 ms.

**Cubre los dos equipos.** Funciona tanto cuando descalifica un jugador nuestro como uno del rival (con `m.rivalPlayers` registrados). El sustituto del rival se busca en su banquillo.

**Bug colateral arreglado.** En la rama `isRivalPid` de `liveAction`, el bloque común de "abrir modal de TL al rival" se ejecutaba también — abriendo dos modales de TL en la misma falta. Ahora el bloque común solo se ejecuta `if(isFoulAction && !isRivalPid)`. También `pname` ahora soporta jugador rival en lugar de devolver "?".

---

### [1.7.4] — Shot Chart sin coordenadas inconsistentes

**Pre-aviso de zona reescrito.** Cuando hay discrepancia entre el botón pulsado (+2 / +3) y la zona donde se toca la cancha:

- Antes: dos opciones → *"Sí, registrar como Xp"* (usa la zona detectada) o *"Mantener como Xp"* (usa el botón original con coordenadas en la zona equivocada).
- **Bug:** la opción "Mantener" guardaba el shot con `value` original pero `(x,y)` en la zona contraria → en el mapa de tiros aparecían triples en zona de 2 (incoherente).

**Ahora.** El botón "Mantener" desaparece. En su lugar:

- **✓ Registrar como [zona detectada]** — acepta el cambio según la zona donde tocaste.
- **↺ Volver a tocar zona de Xp** — cierra el aviso y **reabre la cancha** para que toques una zona correcta del valor original. El usuario tiene que tocar dentro o fuera del arco según corresponda; si vuelve a discrepar, vuelve a salir el aviso.

Resultado: cualquier shot guardado en `m.live.shots[]` siempre tiene su `(x,y)` en la zona consistente con su `value`. El mapa de tiros nunca muestra incoherencias.

---

### [1.7.3] — Hotfix sustitución desde card en pista

**Bug en v1.7.2.** El cambio de paradigma redirigió el tap de las court cards a `openSubModal(p.id)`, que estaba pensado para llamarse desde el banquillo (el `id` representa al jugador que entra). Resultado: tocar Carlos en pista mostraba "ENTRA #11 Carlos Uno · ¿Quién sale?" — semánticamente al revés.

**Fix.** Dos funciones nuevas inversas:

- `openCourtSubModal(outId)` — modal "SALE #11 Carlos · ¿Quién entra?" con la lista del banquillo nuestro.
- `openCourtRivalSubModal(outId)` — equivalente para el rival.

Las court cards ahora apuntan a estas funciones. Jugadores descalificados (`_isDQ`) aparecen en gris en la lista de banquillo y no se pueden seleccionar (toast aviso "⛔ Jugador descalificado, no puede entrar").

`openSubModal` y `openRivalSubModal` originales se mantienen — siguen siendo válidos para el flujo "tap en banquillo desde la stats table".

---

### [1.7.2] — Modo banco: flujo "acción → jugador" con cadenas

Cambio de paradigma del live game. Hasta v1.7.1 había que **tocar primero el jugador** y luego la acción. Ahora es al revés: el banner de acciones está siempre visible, tocas la acción y la app pregunta **"¿quién?"**.

**Por qué.** La jugada se piensa primero como "¡canasta de 3!" y luego "¿quién la metió?". Es como suena, no como se anota a la antigua. Coincide con el flujo de Swish y Basketball Stats Assistant.

**Layout nuevo del live game**

1. Header con reloj, marcador y faltas (igual que antes).
2. **Quinteto en pista** con cards compactas (#dorsal · puntos · nombre corto · faltas). **Tocar una card = abrir modal de sustitución** (no registra acción).
3. **Banner ⚡ ACCIONES siempre visible** con secciones:
   - ⚡ PUNTOS: +2, +3, +1 / ✗2, ✗3, ✗TL.
   - 📦 REBOTES: OF, DEF.
   - 🎯 OTROS: AST, ROB, TAP, PER.
   - 🤚 FALTAS: FALT, TÉC, ANT, DESC + badge `F:N/4 · BONUS`.

**Flujo de captura**

1. Tocas una acción (ej: **+3 Triple**).
2. Modal "¿Quién?" con 5 botones grandes del quinteto (dorsal en el color del equipo, nombre corto, puntos acumulados).
3. Tocas Carlos.
4. (Si shot chart=ON) → modal de la cancha para tocar la zona.

**Encadenamientos automáticos**

Tras ciertas acciones se abre un modal opcional con botón "Saltar":

- **Tras canasta anotada (+2/+3)** → modal **🎁 Asistencia** con los otros 4 jugadores en pista. Tocas quién dio la asistencia o "Sin asistencia · Saltar".
- **Tras fallo (✗2/✗3) o TL fallado (✗TL)** → modal **📦 Rebote** con los 5 jugadores en pista (cualquiera puede coger su propio rebote ofensivo). Tocas quién = registra rebote ofensivo. Botón **🔴 Rebote del rival** para registrar rebote defensivo del rival, o **Sin rebote · Saltar**.

Cada paso de la cadena tiene siempre un escape (cancelar/saltar) — no fuerza al usuario a registrar todo. Si la jugada es rápida y no quieres asistencia, saltas.

**Lo que sigue igual**

- Faltas siguen abriendo el modal de TL inteligente (v1.6.15).
- Falta del rival sigue abriendo el modal de TL para nuestro equipo (v1.7.1, Fix B).
- Modal granular de TL sigue arrancando con todos en ✗ (v1.7.1, Fix A).
- Shot Chart sigue funcionando con el toggle del partido (v1.7.0).
- El selector "CASADEMONT / SURNE" sigue alternando para registrar al rival cuando hay rivalPlayers.

**Decisión técnica**

El `selectLivePid` sigue existiendo pero solo lo usan algunas pantallas internas (no el banner). El nuevo flujo no toca el modelo de datos — solo cambia cómo se introducen las acciones. Toda la persistencia, log, stats, shot chart, mapa, etc. funciona igual.

---

### [1.7.1] — Faltas del rival con TL + modal granular más natural

**Fix A · Modal granular de tiros libres con default ✗ y toggle ✓/✗**

Antes los TL arrancaban con `?` (sin marcar) y obligaban a tocarlos todos antes de poder confirmar. La realidad es que la mayoría de los TL en sénior amateur fallan, así que tocar uno por uno solo cuando entran es más rápido y elimina la ambigüedad.

Ahora:

- Todos los TL **arrancan en ✗ (fallado)** por defecto.
- **Un toque** → ✓ (entra).
- **Otro toque** → vuelve a ✗.
- Botón Guardar siempre habilitado, mostrando el conteo: **"Guardar (2/3 entran)"** en tiempo real.

Aplicado a los 3 modales granulares: `openTLShootModal` (con rivales registrados), `openTeamTLShootModal` (sin rivales) y el nuevo `openOurTLShootModal` (cuando los TL los tira nuestro equipo).

**Fix B · Falta del rival → modal TL para NUESTRO equipo**

Antes, cuando el rival cometía falta:
- Pulsabas el `+` de FALTAS rival en el header → solo incrementaba el contador. No abría modal.
- O si tenías rivalPlayers registrados, asignar falta al jugador rival → solo incrementaba contador.

Ahora **siempre que el rival comete falta** se abre un modal nuevo `openOurFoulTLModal` que pregunta:

1. **¿Quién tira de NUESTRO equipo?** Lista con dos secciones:
   - **EN PISTA** (resaltado en naranja, badge "EN PISTA").
   - **BANQUILLO** (badge gris). Útil para errores de pista o sustituciones rápidas.
2. **Nº de tiros libres** con default según contexto:
   - Personal sin bonus rival → `Sin TL`.
   - Personal en bonus rival (rivalFouls ≥5) → `2 TL` + banner verde "⚠️ BONUS rival · esta falta tira 2 TL".
   - Técnica → `1 TL`.
   - Antideportiva / Descalificante → `2 TL`.

Tras "Continuar — marcar tiros" se abre el modal granular `openOurTLShootModal` (✗ default). Al confirmar:

- Suma `made` puntos a nuestro marcador del cuarto actual.
- Suma `made` a `live.stats[pid].p1m` y `missed` a `live.stats[pid].p1a` del jugador.
- Log: "Carlos TL: 2/3".

**Otros**

- La parada de reloj con falta (B-38) ahora también se aplica cuando la comete el rival, no solo nuestro equipo.

---

### [1.7.0] — Modo Pro Shot Chart 🎯

Primera versión "mayor" de Kortline desde el cierre del seguimiento en vivo. Introduce el **Modo Shot Chart** estilo Swish / Basketball Stats Assistant: capturar la zona de cada tiro de campo en una cancha SVG y generar mapa de tiros del partido.

**Activación**

Toggle nuevo en el modal de **Crear/Editar partido**:

> 🎯 **Modo Shot Chart** [PRO]
> Cada tiro de campo (+2/+3 y fallos) abre la cancha para tocar la zona donde se hizo. Genera mapa de tiros del partido.
> Default: OFF.

Persistido en `m.shotChart`. Cuando está ON, todo el flujo de tiros de campo cambia (los tiros libres mantienen su flujo normal — son siempre desde la línea, no aporta capturar zona).

**Flujo de captura**

1. Tocas un jugador → ACTPAD.
2. Pulsas **+2 / +3 / ✗2 / ✗3**.
3. Se abre el **modal de captura** con la cancha SVG ocupando casi toda la pantalla. Header con `+2 anotado` (verde) o `✗ Fallo de 3` (rojo) según el botón.
4. **Pulsas la zona** donde se hizo el tiro.
5. Si la zona detectada coincide con el botón → registra y cierra automáticamente.
6. Si **discrepa** (ej: pulsaste +2 pero tocaste fuera del arco) → **pre-aviso** "¿Cambiar a 3 puntos? Pulsaste 2 pero la zona donde tocaste está fuera del arco". Decides Sí (cambia a 3) o No (mantiene 2).

**Detección de zonas**

Helper `_classifyShot(x,y)` que aplica las reglas FIBA reales sobre proporciones de cancha (15m × 14m media cancha, aro a 1.575m del fondo, arco de 3 a 6.75m, líneas rectas del corner three a 0.90m de las bandas):

- Línea recta del corner three: `x < 90cm` o `x > 1410cm` → 3.
- Arco curvo: distancia desde el aro ≥ 6.75m → 3, < → 2.

**Cancha SVG**

Media cancha vertical en proporciones FIBA reales. Líneas: tablero, aro (resaltado en naranja Kortline), zona/pintura, semicírculo del tiro libre, arco de 3, línea recta del corner three, semicírculo de no-charge, semicírculo del medio campo. Estilizada con paleta dark, líneas blancas semitransparentes.

**Pantalla 📍 Mapa de tiros**

Accesible desde:

- Botón **📍** en el header del live game (sólo visible si `m.shotChart=true`).
- Botón **📍** en el detalle del partido finalizado (sólo si hay tiros registrados).

Vista:

- **3 cards de resumen**: 2pt anotados/intentados con %, triples anotados/intentados con %, total acierto.
- **Cancha grande con todos los tiros** como puntos: 🟢 verde para 2pt anotado, 🔵 azul para triple anotado, ✗ rojo para fallado.
- **Filtros**: jugador (dropdown), cuarto (chips), anotados/fallados/todos.
- **Leyenda** abajo.

**Modelo de datos**

```js
m.shotChart = true; // toggle del partido
m.live.shots = [
  { pid, made: true|false, value: 2|3, x, y, q, clockAt, ts }
]
```

`x` y `y` están normalizados 0–1 (origen arriba-izquierda del SVG). Esto desacopla del tamaño exacto del SVG en pantalla.

**Retrocompatibilidad**

Partidos creados antes de v1.7.0 tienen `m.shotChart` sin definir → tratado como `false`. Funcionan exactamente igual que en v1.6.15. Solo los partidos nuevos (o editados con el toggle) entran al flujo de Shot Chart.

**Pendiente para v1.7.1** (iteración 2)

- 🟢 Heatmap por zonas con % por zona (esquinas, codos, top of the key, pintura, etc.).
- 🟢 Mapa agregado por jugador (toda la temporada, no solo un partido).
- 🟢 Exportar PNG del mapa para compartir por WhatsApp.
- 🟢 Toque mantenido (long-press) en un tiro del mapa para ver detalles (jugador, cuarto, tiempo).

---

### [1.6.15] — UX del live: faltas, TL granular y nombres

Pasada de QA UX usando un PBP real (Casademont vs Surne Bilbao, Liga Endesa). Se reprodujeron ~160 jugadas en la app desplegada y se identificaron las fricciones del flujo en vivo. Esta versión cierra las críticas y dos cambios mayores pedidos: sección de faltas dedicada y flujo unificado de TL.

**F1 · Modal de Tiros Libres "inteligente"**

El modal ya no preselecciona siempre `2 TL`. Ahora calcula el default según contexto:

- Falta personal (`foul`) sin bonus → **`Sin TL`** (lo más común: cambio de posesión).
- Falta personal en bonus (≥5 faltas de equipo en el cuarto) → **`2 TL`** + banner verde **"⚠️ BONUS · esta falta tira 2 TL"**.
- Falta técnica (`ftech`) → **`1 TL`** (FIBA 2024-25).
- Antideportiva / descalificante → **`2 TL`**.

El banner de bonus es muy visible — el anotador no se le pasa que esa falta ya entra con TL. Reduce drásticamente el número de "Saltar sin asignar" cuando no estás en bonus.

**Flujo unificado de tiros libres tiro a tiro**

Antes había dos flujos según si tenías jugadores del rival registrados:

- **Con rivales** → modal granular tiro-a-tiro con `?` que cambia a ✓/✗.
- **Sin rivales** → fila inline `0 / 1 / 2 / 3` para "cuántos entran" en total.

Ahora **ambos flujos son granulares** — siempre marcas cada TL como entra (✓) o falla (✗). Esto:

- Coincide con cómo se anota tiro a tiro en banquillo.
- Evita ambigüedades ("entraron 2 de 3" no dice cuál falló).
- Es coherente entre los dos modos.

**F2 · Helper `_shortName` para nombres con inicial**

Antes la card on-court de un jugador llamado **"I. Javier Rodríguez"** mostraba **"I."** (`name.split(" ")[0]`). Ahora el helper detecta si el primer trozo es una inicial (`length≤2` o termina en `.`) y usa el siguiente. Aplicado en court cards, bench cards, modal de TL, descripción de sustituciones y log del partido. Para nombres normales (`"Santi Yusta"`) se sigue usando el primer nombre como antes.

**🤚 Sección de faltas dedicada en el ACTPAD**

Las 4 faltas (FALT, TÉC, ANT, DESC) ya no comparten fila con asistencias y robos. Ahora tienen su propia caja con:

- Título **🤚 FALTAS** en mayúsculas, color naranja-amarillo.
- Badge dinámico a la derecha que cambia según el estado:
  - `F:0/4` (gris) cuando no hay bonus.
  - `F:4/4 · PRÓX BONUS` (amarillo) cuando la próxima va a tirar TL.
  - `F:5 · BONUS` (verde) cuando ya estamos en bonus.
- 4 botones más grandes (no compactos), separados de la caja de "OTROS" que ahora solo tiene AST/ROB/TAP/PER.

**Toast "⏱ Reloj parado por falta"**

Antes, cuando `stopOnFoul` paraba el reloj con una falta, el cambio era silencioso (botón ⏸ → ▶). Ahora aparece un toast efímero "⏱ Reloj parado por falta" para que el anotador vea el motivo.

**Pendientes para v1.6.16 / v1.7**

- 🟢 Botón `↺ Deshacer última jugada` prominente.
- 🟢 Confirmación al cambiar a una pestaña de cuarto pasado.
- 🟢 Modo rápido (jugador no se deselecciona tras cada acción) configurable en ajustes.
- 🚀 **v1.7.0 · Modo Pro Shot Chart** — registro de tiros con coordenadas en cancha SVG, mapa de calor por jugador, exportación PNG.

---

### [1.6.14] — Medio tiempo configurable + hotfix B-42

**Selector de duración del medio tiempo en el overlay**

Al terminar el Q2 (final de la primera mitad), el overlay de fin de cuarto ahora incluye un selector de pildoras encima del botón **▶ Iniciar Medio tiempo**:

`1' · 3' · 5' · 10' (default) · 15' · ⚙ Otro`

La pildora seleccionada queda resaltada en naranja y el botón Iniciar refleja la duración elegida en tiempo real. **⚙ Otro** abre un prompt para introducir cualquier valor entre 1 y 30 minutos. La selección sólo afecta a ese descanso concreto: el siguiente medio tiempo del próximo partido vuelve al default 10'.

Cambio acotado: los descansos cortos entre Q1↔Q2 y Q3↔Q4 siguen en 1 minuto fijo. Si en una versión futura quieres también esos configurables, se aplica el mismo patrón.

**Hotfix B-42 — esta vez de verdad**

El fix del v1.6.13 para "faltas de equipo en prórroga continúan del Q4" no se ejecutaba porque la inicialización de `m.live` ya pre-allocaba `quarters+1` slots de `teamFouls`, así que el `while(length<newQ)` no entraba nunca. Ahora `activateOT()` sobrescribe explícitamente el slot del nuevo OT con el valor del periodo previo (Q4 en OT1, OT1 en OT2, etc.). Verificado en simulación: con `teamFouls=[..,4,0]` antes de OT, tras `activateOT()` queda `[..,4,4]` — el OT arranca con las 4 faltas acumuladas del Q4.

**Pendientes para v1.6.15**

Del informe de QA contra reglamento siguen abiertos: 🟡 descansos entre cuartos según FIBA (1' → 2', B-44), 🟡 display de TM en prórroga (B-46), 🟢 aviso visual al entrar en bonus (B-49), 🟢 wording del badge BONUS (B-52). Todos no críticos.

---

### [1.6.13] — Reglamento FIBA en el live game

Pasada de QA del seguimiento en vivo contra el reglamento FIBA 2024-25 / FEB sénior amateur. Se simuló un partido completo, se mapeó el código contra las reglas y se priorizaron los hallazgos. Esta versión cierra los **🔴 críticos** y los **🟢 nice-to-have triviales** detectados.

**B-38 + B-53 · El reloj se para con falta (configurable por partido)**

Nuevo toggle **⏱ Reloj se para con falta** en el modal de crear/editar partido. Cuando está activo, registrar una falta personal, técnica, antideportiva o descalificante detiene automáticamente el reloj de juego (regla FIBA 7.4). Default según categoría del equipo:

| Categoría | Default |
|-----------|---------|
| Sénior, Junior, Cadete, Infantil, Alevín, Benjamín, Escuela | ON |
| 3x3, Otro | OFF |

El usuario puede sobreescribir el default por partido. Ideal para amistosos donde el árbitro no para el reloj.

**B-42 · Las faltas de equipo en prórroga continúan del Q4**

Antes, al activar OT, el contador `teamFouls[OT]` se inicializaba en 0, así que la prórroga arrancaba en frío. Ahora se arrastra el valor del Q4 (o del último OT si ya se jugaron prórrogas previas) tal como dicta la regla FIBA 37.2. Misma lógica para `rivalFouls`.

**B-47 · Descalificación correcta por técnicas y antideportivas**

Nueva función `_isDQ(st)` que considera todas las modalidades de falta:
- 5 faltas personales acumuladas
- 2 faltas técnicas
- 2 faltas antideportivas
- 1 técnica + 1 antideportiva
- 1 falta descalificante directa

El contador en las cards (●●●●●), el badge "DQ", el toast y el highlight rojo ahora reflejan el estado real. La cuenta total de faltas mostrada al usuario suma personal + técnica + antideportiva + descalificante con el helper `_totalFouls(st)`.

**B-50 · Faltas antideportiva (ANT) y descalificante (DESC)**

Dos nuevas acciones en el ACTPAD del jugador seleccionado, junto a Personal (FALT) y Técnica (TÉC). Layout reorganizado en 2 filas de 4 botones (asistencia/robo/tapón/pérdida arriba; faltas abajo).

- **ANT** Antideportiva — 2 TL + posesión, cuenta para descalificación.
- **DESC** Descalificante — 2 TL + posesión + expulsión inmediata. Disparada por una sola.

Ambas suman a `teamFouls` y abren el modal de TL como las personales.

**B-48 · Falta técnica de equipo ya no cuenta doble**

Bug en `liveTeamAction` (modo "solo stats del equipo"): una falta técnica incrementaba `teamFouls` dos veces. Eliminada la línea duplicada — ahora suma 1 como cualquier otra falta.

**B-51 · Default de TL para falta técnica = 1 (FIBA 2024-25)**

El modal de tiros libres preselecciona ahora **1 TL** para falta técnica (era 2). Las antideportivas y descalificantes preseleccionan **2 TL**. Las personales en bonus o lanzamiento siguen con default 2. El usuario puede ajustar manualmente si su liga aplica reglas distintas.

**Bugs resueltos v1.6.13**

| ID | Descripción |
|----|-------------|
| B-38 | Reloj no se paraba con falta (regla FIBA 7.4). Ahora configurable por partido con default ON en categorías reglamentarias |
| B-42 | Faltas de equipo en prórroga reseteaban a 0 en lugar de continuar del Q4 (regla FIBA 37.2) |
| B-47 | 2 técnicas / 2 antideportivas / 1 técnica+1 antideportiva no descalificaban al jugador |
| B-48 | Falta técnica de equipo en modo team-only contaba doble en `teamFouls` |
| B-50 | Faltas antideportiva y descalificante no existían como acciones diferenciadas |
| B-51 | Default de TL para falta técnica era 2; FIBA 2024-25 son 1 + posesión |
| B-53 | (mejora) Toggle "reloj para con falta" configurable por partido y categoría |

**Pendientes para v1.6.14** (🟡 importantes y 🟢 menores del informe de QA): descansos entre cuartos según FIBA estricto (B-44), display de TM en prórroga (B-46), aviso visual al entrar en bonus (B-49), wording del badge BONUS (B-52).

Informe de QA completo en `QA_LIVEGAME_v1612.md`.

---

### [1.6.12] — HOY con marca de club y actividades sorpresa

**Título de HOY personalizado con el nombre del club**

El header de la pantalla HOY ahora muestra el nombre del club configurado en ⚙️ Ajustes (`S.clubName`) como título principal. Si no hay club configurado o sigue como "Kortline" (default), mantiene el "Hoy" genérico de siempre. La fecha pasa a una sub-línea más discreta debajo del título. Truncado con elipsis si el nombre es muy largo.

**Botón ➕ flotante para entrenamientos y partidos sorpresa**

Nuevo FAB naranja en la esquina inferior derecha de HOY (encima de la navbar, respeta `safe-area-inset-bottom` para iPhones con notch). Al pulsarlo abre un bottom sheet con dos opciones:

- **🏋️ Entrenamiento sorpresa** — para pasar lista hoy aunque el equipo no tenga entreno programado en su horario semanal. Lleva directamente al pase de lista de hoy.
- **🏆 Partido sorpresa** — abre el modal de crear partido con la fecha pre-rellenada a hoy (amistosos, copa, repesca…).

Si solo hay un equipo en el club, el FAB salta directo a la acción. Si hay varios, el bottom sheet pasa a un picker de equipo con un botón ← para volver al menú principal. El picker muestra el color del equipo como chip lateral, su nombre y categoría.

**Detalles de diseño**

- FAB de 56 px circular, gradiente naranja oficial (`#F06318` → `#dc5414`), sombra elevada y feedback de pulsación con `:active` (escala 0,92).
- En desktop el FAB se reposiciona dentro del frame de 430 px en vez de pegarse al borde derecho de la ventana.
- El menú principal y el picker comparten el mismo `bottom sheet` con `.mhandle`, así que también se cierran arrastrando hacia abajo (drag-to-dismiss de v1.6.8).

---

### [1.6.11] — Autoguardado del pase de lista

**Se elimina el botón 💾 Guardar del pase de lista**

La asistencia ya se persiste al instante (cada toque en el botón de estado, cada estrella, cada cambio de justificación). Las únicas piezas que aún dependían de un botón Guardar explícito eran las **notas del entrenador** y los **ejercicios del entrenamiento**. Desde v1.6.11 estas también se autoguardan con debounce de **800 ms** después de dejar de escribir.

**Indicador de autoguardado**

Donde antes estaba el botón grande naranja ahora hay una caja discreta en verde con el mensaje `💾 Autoguardado activo`. Cada vez que se persisten los cambios parpadea a `✓ Guardado` durante 1,5 segundos y vuelve al estado de reposo. El botón circular verde de WhatsApp 📤 se mantiene a la derecha.

**Commit al salir**

Si el usuario sale de la pantalla antes de que transcurra el debounce (`←` atrás, navbar, `HOY`, cambio de fecha, 📤 compartir), el borrador en memoria se vuelca al state y a localStorage de forma síncrona. No se pierde ni un carácter.

**Alcance del dirty tracking**

El sistema introducido en v1.6.10 sigue vivo, pero limitado a donde realmente aporta valor:

- **Notas del partido** (modal de detalle del partido) — mantiene botón explícito porque la pantalla tiene más contexto editable al mismo tiempo.
- **Modales CRUD** (equipo, jugador, lesión, partido, ajustes del club) — aquí el gate de tres opciones es necesario para evitar registros fantasma al cancelar.

**Bugs resueltos v1.6.11**

| ID | Descripción |
|----|-------------|
| B-38 | El pase de lista exigía un paso manual de Guardar para las notas/ejercicios aunque el resto de campos ya eran autoguardados — fricción innecesaria |

---

### [1.6.10] — Dirty tracking y aviso de cambios sin guardar

**Sistema transversal de detección de cambios sin guardar**

Nueva variable global `_dirty` que mantiene el contexto con cambios pendientes. Intercepta navegación (← atrás, navbar, `HOY`, cambio de fecha) y cierre de modales (X, backdrop, drag-to-dismiss). Al detectar intención de salir con cambios, abre un modal con 3 opciones: **💾 Guardar y salir**, **🗑 Descartar y salir**, **✏️ Seguir editando**.

> Nota v1.6.11: el pase de lista se migró a autoguardado, por lo que ya no aparece en este listado. El dirty tracking se mantiene en notas del partido y modales CRUD.

**Pantallas con el patrón aplicado**

- **Pase de lista** (asistencia): el botón `💾 Guardar` vuelve a estado activo al editar notas/ejercicios tras haber guardado. Tras guardar muestra `✅ Guardado`. El borrador de notas/ejercicios **ya no se pierde** al tocar asistencia, cambiar fecha o re-renderizar (nuevo `S._attDraft` en memoria).
- **Notas del partido**: mismo patrón con botón `💾 Guardar notas` ↔ `✅ Notas guardadas` y borrador preservado en `S._matchNotesDraft`.
- **Ajustes del club**: dirty tracking sobre todos los inputs. Cerrar con X, backdrop o arrastre dispara el aviso si hay cambios.
- **Modal de equipo** (crear/editar): idem.
- **Modal de jugador** (crear/editar): idem.
- **Modal de lesión** (marcar y editar): idem.
- **Modal de partido** (crear/editar): idem.

**Utilidades nuevas**

- `markDirty(cfg)` · `clearDirty()` · `_guardedExit(proceed)` — API central.
- `_confirmDirty(cfg, onDiscard, onSave)` — modal de 3 opciones.
- `_attachModalDirtyTracking(modalId, saveFn, label)` — engancha listeners genéricos a inputs/selects/textareas de un modal.
- `_closeModal(modalId)` — cierra un modal respetando el gate dirty.
- `navBack` / `navTo` / `navRoot` y el drag-to-dismiss respetan el gate.

**Bugs resueltos v1.6.10**

| ID | Descripción |
|----|-------------|
| B-34 | Tras pulsar Guardar en el pase de lista, editar notas/ejercicios no reactivaba el botón para volver a guardar |
| B-35 | Salir del pase de lista con cambios sin guardar en notas descartaba silenciosamente sin avisar |
| B-36 | Tocar asistencia (cycleAtt) o cambiar de fecha perdía las notas/ejercicios no guardadas |
| B-37 | Cerrar modales (equipo, jugador, lesión, partido, ajustes) con X/backdrop/arrastre descartaba cambios sin aviso |

---

### [1.6.9] — Nombres de equipo en MAYÚSCULAS y fix del borrado

**Nombres de equipo normalizados**

- Al crear o editar un equipo, el nombre se guarda siempre en **MAYÚSCULAS** (`toUpperCase()` en `saveTeam`). Coherente con cómo ya se venía mostrando en tarjetas, pase de lista y confirmación tipografiada de borrado.
- No se fuerza mayúsculas en nombres de jugadores ni en otros campos — sólo en el nombre del equipo.
- Sin migración: los equipos existentes quedan como estén hasta que el entrenador los edite (decisión consciente para no tocar datos en caliente).

**Fix: borrado de equipo fallaba al escribir en minúsculas**

- El input del modal de confirmación de borrado tenía `text-transform:uppercase` como estilo CSS, lo que hacía que el texto se viera en mayúsculas pero el `value` real mantenía la caja que escribía el usuario. La comparación estricta `value===requiredText` no coincidía y el botón nunca se activaba.
- Solución: el `oninput` ahora ejecuta `this.value=this.value.toUpperCase()` para normalizar el valor real. Además, la comparación del botón es case-insensitive como red de seguridad ante pegados. Añadidos `autocapitalize="characters"`, `autocomplete="off"`, `autocorrect="off"` y `spellcheck="false"` al input.

**Bugs resueltos v1.6.9**

| ID | Descripción |
|----|-------------|
| B-33 | Borrar un equipo requería escribir el nombre exactamente en mayúsculas — el `text-transform:uppercase` del input era solo visual y no coincidía con el valor comparado |

---

### [1.6.8] — Valoración colectiva inteligente, info FEB y bottom sheets

**Valoración colectiva auto-calculada**

- Cuando ambas features están activas (⭐ colectiva + 👤 individual), la valoración del equipo se calcula automáticamente como la **media de las valoraciones individuales**. Badge verde `🔗 Auto` indica el modo.
- Para editar manualmente: **pulsación larga** (0.8s) en el botón ✏️ con anillo de progreso SVG. Las estrellas pasan a modo clickable con badge naranja `✏️ Manual`.
- Botón `🔗 Volver a modo automático` para revertir. Si solo la colectiva está activa (sin individual), funciona igual que antes (estrellas libres).
- Se persiste `_teamScoreManual: true` en la sesión para respetar overrides manuales.

**Indicador Riesgo FEB interactivo**

- La caja de "Riesgo FEB" en estadísticas ahora es **clickable** (icono ⓘ). Al pulsarla se abre un modal explicativo con la definición según la FEB, el umbral configurado, y la leyenda de colores.

**Drag-to-dismiss en bottom sheets**

- Todos los modales con `.mhandle` (barrita de arrastre) ahora soportan **arrastre hacia abajo** para cerrarlos. Umbral de 120px con transición suave y fade del overlay.
- Animación de entrada `modalSlideUp` al abrir cualquier bottom sheet.
- `.mhandle` con `cursor:grab` y `touch-action:none` para feedback visual.

**Fix: umbral FEB como string**

- `parseInt()` defensivo al cargar `riskThreshold` desde localStorage para evitar comparaciones string vs número.

**Bugs resueltos v1.6.8**

| ID | Descripción |
|----|-------------|
| B-31 | Umbral FEB podía guardarse como string en localStorage y compararse incorrectamente con valores numéricos |
| B-32 | Las barritas de arrastre (mhandle) de los bottom sheets eran puramente decorativas — no se podían cerrar arrastrando |

---

### [1.6.7] — Lesiones: botón dedicado, backfill, alta rápida y fixes

Iteración grande sobre la gestión de lesiones que unifica lo trabajado en las
ramas internas v1.6.4 → v1.6.7 (todo entra en un único release público sobre
v1.6.3).

**Botón 🚑 independiente en la plantilla**

- La marca de lesión sale del modal de editar jugador. Aparece un botón 🚑 dedicado entre ✏️ y 🗑 en cada fila. Gris si está sano, rojo si está lesionado.
- El modal de ✏️ Editar vuelve a ser solo foto, nombre, dorsal, posición, notas.
- El botón 🚑 cambia de comportamiento según el estado del jugador:
  - **Sano** → modal "Marcar lesión" (fecha + origen + explicación).
  - **Lesionado** → mini-modal con resumen (días lesionado, desde, origen, nota) y tres acciones: ✅ Dar de alta médica, ✏️🚑 Editar datos de la lesión, Cerrar. El alta se da en un solo click.

**Backfill automático de asistencia**

- Nueva función `applyInjuryToSessions()`. Al guardar una lesión, todas las sesiones del equipo entre `startDate` y hoy se marcan como `excused` con motivo 🤕 Lesión. La explicación del modal se propaga como nota `_jn` en cada sesión — así se ve al consultar justificaciones en el pase de lista.
- Al dar el alta médica se vuelve a pasar el backfill hasta la fecha del alta (inclusive), se archiva en `p.injuryHistory[]` con `endDate` y `days`, y se limpia `p.injury`.
- Si el entrenador cambia `startDate` a posteriori, las marcas `_jr="injury"` que queden fuera del nuevo rango se limpian automáticamente (y se borra también `excused` si solo estaba por la lesión).
- Fin del bug de "asistencia que baja tras recuperarse": durante la baja no se penaliza, y tras el alta el histórico refleja la realidad.

**Badge 🚑 consciente de la fecha**

- Nuevo helper `isInjuredOn(p, date)`. En el pase de lista, el 🚑 junto al nombre y el `!` rojo en el número solo aparecen si la fecha actual es ≥ `injury.startDate`.
- Al pasar lista en sesiones previas a la lesión, el jugador ya no aparece marcado como lesionado (antes sí, y confundía).

**Formato compacto en la fila de la plantilla**

- Antes: "🚑 Lesionado desde jueves, 10 de abril de 2026 · 🏀 Entreno" — se cortaba en móvil.
- Ahora: "🚑 10/04 (6d)". El tooltip del badge sigue dando la fecha completa.

**Snapshot FEB**

- Al activar la lesión se congela el % de asistencia previo en `snapshotPct` + `snapshotWasAtRisk`. Si ya estaba en riesgo antes de lesionarse, sigue apareciendo en ⚠️ Riesgo FEB con su % congelado. Si estaba por encima, queda excluido del riesgo mientras dure la baja.

**Modelo de datos**

```js
p.injury = {
  active: true,
  startDate: "2026-04-10",
  origin: "training"|"match"|"out"|"unknown",
  originId: "2026-04-08",
  originLabel: "08 abr · Jaca B",
  notes: "Esguince tobillo derecho",
  snapshotPct: 78,
  snapshotWasAtRisk: false
}

p.injuryHistory = [                // archivo post-alta
  { startDate, endDate, days, origin, originId, originLabel, notes, snapshotPct, snapshotWasAtRisk }
]
```

**Bugs resueltos v1.6.7**

| ID | Descripción |
|----|-------------|
| B-23 | Jugadores lesionados veían su % bajar tras el alta porque las sesiones pasadas no quedaban auto-justificadas |
| B-24 | La explicación de la lesión no aparecía como motivo en el pase de lista diario |
| B-25 | No había forma de saber cuántos días había estado lesionado un jugador tras darle de alta |
| B-26 | Cambiar la fecha de inicio de una lesión dejaba marcas huérfanas fuera del nuevo rango |
| B-27 | El badge 🚑 aparecía en días anteriores a la fecha de lesión al pasar lista |
| B-28 | El texto "Lesionado desde [fecha larga]" se cortaba en filas estrechas |
| B-29 | El botón "Editar detalles" del mini-modal se confundía con editar al jugador (ahora "✏️🚑 Editar datos de la lesión") |
| B-30 | Faltaba una ruta rápida para dar el alta sin pasar por el modal completo |

---

### [1.6.3] — Gestión de lesiones ampliada

**Panel de lesión en el modal del jugador**

- **Fecha de inicio** — input de fecha dedicado. Se usa para saber desde cuándo el jugador no participa y congelar su snapshot de %.
- **Origen segmentado** — cuatro botones: 🏀 Entreno · 🏆 Partido · 🌐 Fuera · ❔ Desconocido. Al elegir entreno o partido aparece un dropdown con los 24 más recientes para identificar exactamente la sesión donde ocurrió.
- **Notas de lesión** — textarea dedicada para el detalle (tipo, zona, semanas estimadas de baja). Independiente del campo "Notas" general.
- El check 🚑 sigue mandando: marcarlo despliega el panel y lo recoge todo al guardar.

**Snapshot FEB al lesionarse**

- Al activar la lesión, Kortline calcula el % de asistencia del jugador hasta esa fecha y lo congela en `p.injury.snapshotPct` + `snapshotWasAtRisk`.
- **Si ya estaba por debajo del umbral al lesionarse**, el jugador sigue apareciendo en ⚠️ Riesgo FEB con un segundo badge "ya en riesgo al lesionarse" y el % congelado. El entrenador sabe que tendrá que recuperar cuando vuelva.
- **Si estaba por encima del umbral**, queda excluido del riesgo mientras dure la lesión (coherente con FEB: una lesión de larga duración no debería contar contra la media).
- Cuando el entrenador edita solo las notas de la lesión sin cambiar la fecha, el snapshot se preserva (no se re-dispara el cálculo).

**Auto-justificación en el pase de lista**

- Los días posteriores a la fecha de lesión, el jugador aparece como ✏️ Justificado con motivo 🤕 Lesionado/a pre-rellenado.
- Etiqueta **AUTO** gris indica que la justificación es automática (no manual). El entrenador puede tocar el motivo para editarlo o cyclear el estado si el jugador recupera y vuelve a entrenar.
- Al guardar la sesión, la auto-justificación se persiste como `sess[pid]="excused"` y `sess[pid+"_jr"]="injury"` para que aparezca en exports y contador de justificaciones.

**Tarjetas y exports con info de lesión**

- Tarjetas de estadísticas muestran "🚑 Lesionado · desde FECHA · ORIGEN" y las notas si las hay.
- Nueva marca en PDF: 🚑⚠ para lesionados que ya estaban en riesgo.
- Excel amplía columnas: "Lesión desde", "Origen lesión", "Notas lesión".
- Listado de alerta FEB del PDF marca "🚑 lesionado desde FECHA (congelado)" junto al %.

**Modelo de datos**

```js
p.injury = {
  active: true,                    // sustituye a p.injured (se mantiene por retrocompat)
  startDate: "2026-04-10",         // ISO YYYY-MM-DD
  origin: "training"|"match"|"out"|"unknown",
  originId: "2026-04-08",          // fecha de sesión o id de partido
  originLabel: "08 abr · Jaca B",  // texto legible capturado
  notes: "Esguince tobillo...",
  snapshotPct: 78,                 // % en el momento de activar la lesión
  snapshotWasAtRisk: false         // true si snapshotPct < umbral FEB
}
```

**Retrocompatibilidad**

- Jugadores legacy con solo `p.injured=true` o "lesionado" en notas siguen marcándose como lesionados (gracias a `isInjured()` centralizado).
- La primera vez que se abra el modal y se guarde, se genera el `p.injury` completo con snapshot.

---

### [1.6.2] — Estadísticas: cálculo FEB corregido

**Bugs resueltos en Estadísticas**

- **Jugadores añadidos a mitad de temporada ya no inflan su %.** Cada jugador guarda la fecha de alta (`addedAt`) y el cálculo excluye las sesiones previas. Para datos legacy sin `addedAt`, se infiere la primera sesión en la que aparece registrado explícitamente. Afecta a tarjetas, gráficas, PDF y Excel.
- **Jugadores lesionados ya no computan para el Riesgo FEB.** 🚑 aparece en tarjeta, PDF y Excel; la media y el contador "En riesgo FEB" los excluye. Se preserva su % individual a título informativo.
- **Umbral FEB unificado.** Historial usaba `75%` hardcodeado ignorando la configuración. Ahora respeta `S.cfg.riskThreshold` como el resto.
- **Export PDF/Excel respeta el filtro activo.** Si tienes "⚠️ Riesgo" puesto, el archivo exportado solo lleva esos jugadores, con sufijo `_riesgo` o `_racha` en el nombre y título del documento adaptado.
- **Leyenda de colores sin rangos solapados.** Antes `≥90%`, `≥thr`, `<thr` eran confusos. Ahora `≥90%`, `${thr}%–89%`, `<${thr}%`.

**Otros ajustes v1.6.2**

- Etiquetas del gráfico de tendencia incluyen año corto cuando las 24 sesiones cruzan años diferentes (ej: `15 abr 25`, `12 may 26`).
- Ordenación secundaria por dorsal en tarjetas de stats cuando hay empate en %.
- Empty state de Estadísticas con botón directo a "Pasar lista ahora".
- Hoja Mensual del Excel ahora usa media ponderada por jugador-sesión activo (antes multiplicaba por plantilla total, infladas en meses con altas nuevas).
- Hoja Sesiones marca `N/A` en celdas de jugadores que aún no estaban de alta.

**Bugs resueltos v1.6.2**

| ID | Descripción | Versión |
|----|-------------|---------|
| B-18 | Jugadores nuevos aparecían con ~100% al ser contados como "presentes" en sesiones previas a su alta | v1.6.2 |
| B-19 | Lesionados de larga duración aparecían en Riesgo FEB igual que un ausente injustificado | v1.6.2 |
| B-20 | Historial usaba umbral FEB hardcodeado a 75 en vez de `S.cfg.riskThreshold` | v1.6.2 |
| B-21 | Exportar PDF/Excel ignoraba el filtro activo (Todos / Riesgo / Racha) | v1.6.2 |
| B-22 | Leyenda de colores con rangos solapados (`≥90%` y `≥thr%` abarcan el mismo tramo) | v1.6.2 |

---

### [1.6.1] — Plantilla con fotos, lesiones y filtro de asistencia

**Plantilla (EQUIPOS)**

- **Foto/avatar del jugador (opcional)** — círculo arriba del modal de jugador. Se muestra también junto al dorsal en la plantilla y en el pase de lista. Botón ✕ para quitarla.
- **Indicador visual de lesión** — check dedicado "🚑 Lesionado" en el modal. En la plantilla aparece una chincheta roja animada sobre el dorsal y un badge 🚑 junto al nombre. Se sincroniza bidireccionalmente con la palabra "lesionado" en notas para no romper datos existentes.
- **Dorsal rediseñado** — input numérico con prefijo `#` visible, botones `−/+` para ajustar con el pulgar, y sugerencia automática del próximo dorsal libre (placeholder dinámico al crear jugador).
- **Orden por dorsal ascendente** — jugadores sin número van al final, el `0` se respeta correctamente.

**Asistencia (pase de lista)**

- **Contadores clicables como filtro** — las 4 cajas PRES/AUSE/TARD/JUST filtran la lista al pulsar. La caja activa se resalta con glow, borde grueso y un ✓ en la esquina. Contadores con valor 0 no son clicables.
- **Banner de filtro** con recordatorio del estado activo y botón "✕ Todos" para desfiltrar.
- **Botones "Todos presentes/ausentes" eliminados** — sustituidos por un enlace discreto "↺ Resetear a presentes" que solo aparece si hay cambios respecto al default, con confirmación previa para evitar resets accidentales.
- **Filtro efímero** — se limpia al cambiar de fecha, al salir de la pantalla o al aplicar un reset. No se persiste en localStorage.
- Indicador visual de lesión también en el pase de lista (junto al dorsal + badge en nombre).

**Modal de equipo**

- **Checkbox de día se activa solo al escribir la hora** — antes había que marcar el día primero para habilitar el input de hora. Ahora el input está siempre activo y al rellenarlo se marca automáticamente el día.
- Input de hora ya no se deshabilita.

**UX / diseño**

- **Modales centrados con ancho máximo 430px en desktop** — antes se estiraban a todo el viewport rompiendo el look mobile-first.
- **Color picker del equipo usa la paleta oficial Kortline** (`#F06318`).
- Reemplazo global del naranja antiguo (`#ff6b1a`) por el oficial (`#F06318`) en todo el código: CSS, inline styles, Chart.js, PDFs y SVG.

**Bugs resueltos y mejoras v1.6.1**

| ID | Descripción | Versión |
|----|-------------|---------|
| B-15 | Modales se estiraban más allá del frame 430px en desktop | v1.6.1 |
| B-16 | Horarios del equipo no se guardaban si rellenabas la hora sin marcar el día antes | v1.6.1 |
| B-17 | Color picker del equipo usaba el naranja antiguo (`#ff6b1a`) | v1.6.1 |

---

### [1.6.0] — Setup del partido y UX general

**Convocatoria y quinteto**

- **Picker de quinteto bloqueante** — si intentas entrar al seguimiento en vivo con menos de 5 jugadores en pista, aparece un picker de 5 slots directamente en pantalla. Cada slot vacío tiene un botón `+` que abre el listado de convocados disponibles. El botón "▶ Empezar partido" solo se activa con los 5 rellenos. Sin 5 titulares no se puede entrar.
- **Validaciones en cadena en "Listo"** — al pulsar el botón final del wizard de convocatoria se verifican en orden: sin convocados → menos de 5 convocados → menos de 5 titulares → sin capitán. Cada aviso tiene botón primario naranja para volver a corregir y botón gris para continuar si el entrenador lo decide conscientemente.
- **Banner del capitán prominente** — el wizard muestra siempre el estado del capitán con nota FIBA: "Dirige el equipo si el entrenador es expulsado". Verde si está designado, amarillo si no.
- **"Volver a elegir"** dirige al step 0 (nuestro equipo) automáticamente.

**Live game**

- **Bloqueo de cuartos futuros** — los tabs Q2/Q3/Q4 aparecen en gris y desactivados hasta que el reloj avanza a ese cuarto. Se puede volver a cuartos pasados para revisar o añadir acciones. Campo `live.maxQ` trackea el cuarto más alto alcanzado.
- **"Continuar partido"** aparece desde que se entra al seguimiento en vivo por primera vez, sin esperar a que haya acciones ni marcador.
- **Deselección automática** — al registrar cualquier acción, el jugador se deselecciona automáticamente. Ya no se queda marcado en naranja.

**Bugs resueltos**

| ID | Descripción | Versión |
|----|-------------|---------|
| B-10 | Se podía entrar al live game con 3 jugadores en pista en 5vs5 | v1.6.0 |
| B-11 | Saltar a Q4 sin haber jugado Q1 era posible | v1.6.0 |
| B-12 | "Empezar partido" en vez de "Continuar" aunque el partido estuviera iniciado | v1.6.0 |
| B-13 | Jugador seleccionado no se deseleccionaba al registrar acción | v1.6.0 |
| B-14 | `deleteLogEntry` no manejaba acción 'sub' (sustitución TM) | v1.6.0 |

---

### [1.5.x] — Reloj, descansos, TM, navegación y Android

**v1.5.8 — Features recuperadas de v1.4.0**
- Historial de acciones agrupado por cuartos (secciones colapsables, badge EN CURSO, resumen de parciales)
- Landscape stats: header con marcador grande + diferencia en color, pills de parciales por cuarto (Q1 8–6 ✅), safe-area insets iOS, fila de totales en ambas tablas (nuestro equipo y rival)
- Fix B-02: nombre del equipo en el tab de stats del live game (ya no dice "Nuestro equipo")

**v1.5.6 — Compatibilidad Android**
- `touch-action: manipulation` global en todos los botones — elimina el retraso de 300ms
- Área táctil extendida a ~44px en botones de 22px (pseudo-elemento `::after`)
- `appearance: none` sin prefijo en todos los inputs y selects
- Select con flecha SVG custom — se ve igual en iOS y Android
- `min-height: 100dvh` con fallback `100vh`

**v1.5.5 — Steppers de marcador**
- Inputs de cuartos sustituidos por botones +/− táctiles
- Toca el número para escribir directamente (inline edit con flag anti-doble-commit)
- Editor del reloj: mismos steppers +/− con inputs editables
- Todos los `type="number"` restantes → `type="text" inputmode="numeric"`

**v1.5.4 — Navegación por pila**
- Sistema `navTo/navBack/navRoot` — el botón ← siempre vuelve exactamente al sitio de donde vienes
- `hist → share → ←` va a `hist`, no a `att`
- Navbar limpia la pila (navegación raíz)

**v1.5.1 — Tiempo muerto rediseñado**
- Overlay pantalla completa con cuenta atrás 1:00
- Dots de TMs restantes por equipo y mitad (2 primera mitad, 3 segunda)
- Quinteto en pista con sustituciones durante el TM
- Reglamento FEB amateur: 1 min TM, 2+3 por mitad

**v1.5.0 — Reloj y descansos FEB**
- Aviso de 10 segundos
- Overlay de fin de cuarto con acciones del último segundo antes del descanso
- Tiempos FEB amateur: Q1↔Q2 y Q3↔Q4 = 1 min, medio tiempo = 10 min
- Break overlay: modal centrado pantalla completa (fix visibilidad iOS)
- Fix `clockRunning` al salir de liveGame — botón muestra ▶ no ⏸ al volver

**Bugs resueltos v1.5.x**

| ID | Descripción | Versión |
|----|-------------|---------|
| B-01 | T.M. no paraba reloj ni mostraba countdown | v1.3.1 |
| B-02 | "Nuestro equipo" hardcodeado en toggle stats | v1.5.8 |
| B-03 | Overlay T.M. tapado por landscape stats | v1.3.1 |
| B-04 | Sin fila de totales en pantalla completa | v1.5.8 |
| B-05 | Totales rival usaban reductor del equipo local | v1.4.0 |
| B-06 | Overlay de descanso oculto tras navbar en iOS | v1.5.0 |
| B-07 | Descanso entre cuartos no respetaba tiempos FEB | v1.5.0 |
| B-08 | Sin aviso visual a 10 segundos | v1.5.0 |
| B-09 | Descanso arrancaba sin permitir acciones del último segundo | v1.5.0 |

---

### [1.4.0]

- Tiempo muerto con cuenta atrás
- Historial de acciones agrupado por cuartos
- Pantalla completa landscape stats rediseñada

### [1.0.0 – 1.3.x] (numeración interna previa al reset)

- Pase de lista, gestión de equipos y jugadores
- Partidos con marcador manual y seguimiento en vivo
- Stats individuales, convocatoria, titulares
- Compartir por WhatsApp
- Exportar/importar backup JSON

> Nota: estas versiones internas previas reutilizaban la numeración 1.x. Con el reset semántico de mayo 2026 toda la serie 1.x histórica pasa a considerarse desarrollo interno; la primera estable pública es la **v1.0.0** de la cabecera de este documento.

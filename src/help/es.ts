// NEXUSWAVE-STUDIO - help of each section of the console (es).
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
import type { HelpText } from "./types";

const help: HelpText = {
  panel: "Ayuda de este apartado",
  search: "Buscar en la ayuda",
  none: "Ningún tema de ayuda contiene todas esas palabras.",
  start: "Uso de la consola",
  topics: {
    start: [
      "Studio es la consola web de un servidor NEXUSWAVE: muestra lo que el servidor sabe y le envía lo que ordenas. Nunca activa la RF: no tiene ninguna orden para arrancar un transmisor.",
      "Arriba, «{t.language}» y «{theme.theme}» cambian el idioma y los colores. Los dos se recuerdan en este navegador.",
      "Si el servidor pide saber quién lee, inicia sesión en «{acc.accounts}», o abre «{t.haveReadToken}» y escribe el token de lectura. La sesión o el token solo duran mientras esta página está abierta: al recargar hay que darlos otra vez. Sin HTTPS viajan sin cifrar.",
      "Los nodos, la cadena de audio, las alarmas, las cadenas y la automatización se vuelven a pedir cada {refresh} segundos.",
      "Mientras la esquina diga Datos simulados, los valores no se han medido en equipos reales. Este software no se ha validado en equipos reales.",
    ],
    history: [
      "Las lecturas que el servidor ha guardado de cada nodo a lo largo del tiempo, una gráfica por lectura: telemetría (MPX, fuente, procesado) y el estado de su cadena de audio. Elija el nodo y el intervalo. Solo muestra.",
      "La línea es la media y la banda sombreada va de la lectura más baja a la más alta de cada tramo. Un hueco significa que no llegó nada. Señale una gráfica para leer un momento.",
      "El servidor decide cuánto tiempo guarda las lecturas; un nodo solo las envía si está configurado para ello. \"{history.csv}\" guarda los puntos mostrados.",
    ],
    glance: [
      "Las lecturas que importan, de todas las secciones, en un solo sitio: nodos, alarmas activas, el nivel, la deriva del reloj, los paquetes perdidos, el limitador de picos y el RDS de cada nodo de la cadena, la vía en uso y la fuente y el perfil de la automatización.",
      "Un guion significa que nada ha informado de ese valor.",
    ],
    nodes: [
      "Lista cada nodo que informa el servidor, con «{t.online}» u «{t.offline}».",
      "«{t.noNodes}» significa que el servidor responde pero ningún nodo le ha enviado nada. «{t.noServer}» significa que la consola no llega al servidor.",
    ],
    alarms: [
      "Cada alarma activa muestra su título, qué hacer, su gravedad, el nodo y desde cuándo. Si la alarma trae una lectura, también se muestra, igual que quién la reconoció.",
      "«{t.acknowledge}» se ofrece a un operador, técnico o administrador con sesión iniciada. Deja constancia de que la alarma se ha visto; no la borra.",
      "«{t.alarmHistory}» lista los últimos 20 sucesos: activada, reconocida y resuelta, por quién, y cuánto tiempo estuvo activa la alarma.",
      "«Idioma de los mensajes de alarma en otras pantallas» fija el idioma en que el servidor los escribe para las pantallas y apps que no eligen uno. «Como los escriben los nodos» es como sale de fábrica. Esta consola pide siempre su propio idioma.",
    ],
    chain: [
      "Por cada nodo de la cadena de audio: nivel en dBFS, deriva del reloj en ppm, paquetes RTP recibidos, perdidos y desordenados, limitador de picos y PI y PS de RDS.",
      "El limitador de picos está en «{t.limiterActive}» cuando está reduciendo picos, en «{t.limiterIdle}» cuando está encendido pero no hace falta, o en «{t.limiterOff}».",
      "Este apartado solo muestra. Aquí no se ajusta nada.",
      "Los vúmetros muestran el pico y el RMS de la entrada, y la desviación, el piloto y el RDS de la señal compuesta, cuando el nodo los envía: zonas verde, ámbar y roja y el pico retenido. Un nodo sin lecturas lo dice.",
    ],
    network: [
      "Las lecturas de red de los nodos que reproducen audio de la red: el error respecto al tiempo común de reproducción y, con dos caminos, cuál trae paquetes, los que ha perdido cada uno y la diferencia entre ambos. Una cifra que falta no se aplica.",
      "\"{net.alarm}\" levanta un aviso en las alarmas mientras un camino calla. El audio sigue por el otro.",
    ],
    redundancy: [
      "Muestra qué rama está elegida, principal o de reserva, si la elección es automática o a mano, el último cambio y el estado de cada rama con sus motivos.",
      "Un operador, técnico o administrador con sesión iniciada tiene «{ops.useMain}» y «{ops.useBackup}». «{ops.release}» aparece mientras hay una rama elegida a mano, y «{ops.unlock}» mientras la cadena está bloqueada.",
      "Bloqueos: «{ops.lockFlapping}»; «{ops.lockSplit}».",
      "«{ops.history}» lista los últimos 20 sucesos. Todo esto solo elige una rama; nunca activa la RF.",
    ],
    orders: [
      "Inicia sesión como operador, técnico o administrador para ver las órdenes y darlas.",
      "Elige un nodo y una orden. «{ops.identify}» no necesita confirmación. «{ops.restart}» (solo técnico o administrador) y «{ops.stop}» necesitan marcar la casilla de confirmación antes de «{ops.send}».",
      "«{ops.latest}» lista las últimas 20 órdenes, quién las envió y cómo acabaron: {ops.sent}, {ops.acknowledged}, {ops.done}, {ops.rejected}, {ops.failed} o {ops.timedOut}. Una orden enviada no está hecha hasta que el nodo responde.",
      "No se ofrece arrancar un transmisor. Si el servidor no tiene broker MQTT, no se envía nada.",
    ],
    automation: [
      "Muestra la fuente y el perfil elegidos ahora, por qué (por defecto, programación, reserva por silencio o elegido a mano) y la hora que usa la programación. Solo elige una fuente y un perfil; nunca activa la RF. Si el servidor tiene la automatización apagada, el apartado dice «{auto.off}»",
      "Un operador, técnico o administrador con sesión iniciada puede elegir a mano: fuente, perfil y «{auto.select}». Pon un número de minutos, o déjalo vacío para mantener la elección hasta «{auto.release}».",
      "«{auto.calendar}» muestra lo programado cada día de la semana y en fechas sueltas.",
      "Un técnico o administrador tiene «{auto.edit}»: zona horaria, fuentes, perfiles, qué suena cuando no hay nada programado, entradas semanales o con fecha. «{auto.save}» la envía al servidor, que la comprueba. Si otra persona cambió la programación mientras tanto, cancela y vuelve a editar.",
      "«{auto.history}» lista los últimos 20 cambios.",
      "La conmutación por silencio está en la página «{air.title}».",
    ],
    silence: [
      "Muestra lo que está en el aire (fuente, perfil y motivo) y si la conmutación por silencio está activada. Está apagada hasta que un técnico o administrador la activa. Solo elige una fuente; nunca activa la RF.",
      "Con la conmutación activada, cuando la fuente programada se queda por debajo del nivel durante el tiempo indicado, se elige la fuente de reserva, y vuelve tras ese tiempo de sonido. Una fuente elegida a mano se respeta. «{auto.save}» envía los ajustes al servidor.",
      "Necesita la automatización del servidor. Hoy sus niveles salen solo de la simulación.",
    ],
    emission: [
      "Una línea por cada periodo con la misma fuente, perfil y motivo: inicio, fin, duración y, si se eligió a mano, quién lo hizo. Elige el intervalo; «{air.csv}» guarda las líneas mostradas.",
      "«{air.interrupted}» significa que el servidor se paró durante el periodo: su fin es la última vez que se escribió. Los periodos simulados no son registro de una emisión real.",
    ],
    silences: [
      "Una línea por cada silencio que informa un nodo: nodo, inicio, fin y duración, lo más reciente primero. «{air.csv}» las guarda.",
      "«{quiet.record}» viene activado; un técnico o administrador puede apagarlo. «{air.interrupted}» significa que el fin es solo la última vez que se supo de él.",
    ],
    warnings: [
      "Cada alerta y prueba que envió el servidor: tipo, nodo, inicio, fin, quién y cómo terminó. El registro dice lo que envió el servidor y lo que rechazó el nodo, no lo que está en antena.",
      "También figura el aviso iniciado en el propio nodo (su panel u otro programa), con \"el propio nodo\" como autor; termina cuando el nodo retira su alarma.",
    ],
    retention: [
      "Cuánto tiempo guarda el servidor las lecturas que se ven en «{history.title}». De fábrica, 24 horas. Un técnico o administrador puede cambiarlo, hasta lo que quepa en el espacio libre del disco y en la memoria del servidor.",
      "Un tiempo menor borra las lecturas más antiguas, previa confirmación. 0 desactiva el histórico.",
    ],
    transmitter: [
      "Elige el nodo de un transmisor para ver lo que informa: potencia de salida, consigna, su máximo, frecuencia, enclavamiento, silencio y avería. Los valores de un nodo simulado los inventa él: no se mide nada.",
      "Para probarlo, en el puerto serie del nodo: set power_control 1, set max_power_w 300, reboot, sim normal, mqtt readings 2000. El máximo del nodo manda sobre lo pedido (300 es solo un ejemplo).",
      "Un técnico o administrador envía una potencia con «{tx.send}» y ve debajo la respuesta del nodo. Una avería, el enclavamiento abierto o el silencio retienen la potencia a 0 W. Aquí nada enciende la RF; solo se ha probado con un nodo simulado.",
    ],
    power: [
      "La potencia que debe tener un transmisor a lo largo de la semana, por nodo. Está apagado hasta que se marca «{power.on}» y se guarda, y ninguna potencia pasa de «{power.max}». El perfil solo elige lo que se muestra.",
      "Con «{tx.sendOn}» apagado (de fábrica) no llega nada al nodo, y «{tx.muteOn}» lo mantiene a 0 W. Una avería, el enclavamiento y el silencio van antes que el horario y se muestra el motivo. Solo un administrador o un técnico puede guardar. Nunca enciende la RF. Un nodo que pasa 3 minutos sin informar deja de retener y el horario se reanuda solo. Una potencia por encima del máximo del nodo se limita a él, con un aviso.",
    ],
    rds: [
      "El perfil (Básico, Intermedio, Avanzado, Completo, RDS2) elige lo que se muestra y se recuerda para cada persona en este navegador. Desde Avanzado, los textos en vivo de un nodo los lleva el servidor: nombres y RadioText por turnos, fuentes de datos, horario por franjas y mensajes por horario, cada uno con su interruptor, todo apagado hasta que lo enciendas. RDS2 muestra lo de Completo y la parte RDS2, que está apagada; no enciende nada.",
      "El editor trabaja en este navegador y no exige sesión para editar. «{rds.open}» lee un fichero .rds y «{rds.save}» descarga los ajustes como station-PI.rds.",
      "Contiene el código PI (cuatro cifras hexadecimales), el nombre del programa (hasta 8 caracteres, fijo o desplazable), RadioText (hasta 64), el tipo de programa, las marcas de tráfico y otras, las frecuencias alternativas, la hora y hasta 8 redes más (EON).",
      "El código de idioma se elige en la lista de ETSI TS 101 756, buscando por nombre o código.",
      "El nombre del tipo de programa, los códigos ampliados de país e idioma, el nombre largo, RadioText Plus (título y artista) y la secuencia de grupos son opcionales. La vista previa dibuja lo escrito; no es la lectura de un receptor.",
      "Los problemas se listan bajo los campos, y guardar y enviar quedan desactivados hasta resolverlos. Cuando los ajustes son correctos, el editor lista los nombres que se envían a un receptor.",
      "Para enviarlos a un nodo, inicia sesión como operador, técnico o administrador, elige el nodo RDS (la lista tiene todos los nodos, no solo los de RDS), marca la confirmación y pulsa «{rds.sendRds}». La respuesta del nodo aparece en «{ops.orders}». El envío a un nodo real no se ha probado.",
      "El tipo de programa 31 es la alarma de emergencia: los receptores reaccionan a él.",
      "El perfil completo añade la entrada UECP, los grupos libres y las aplicaciones de datos abiertas; el avanzado, el horario que sigue el nodo y la entrada «sonando ahora». Todo está apagado hasta que lo actives.",
      "Las entradas UECP y «sonando ahora» no tienen contraseña: pon la única dirección permitida o deja sus puertos en una red de confianza. Mientras una esté activada se ve un aviso, con cualquier perfil.",
      "Los mensajes de tráfico (TMC) y las alertas de emergencia (EWS) están en el perfil completo. Ambos vienen apagados de fábrica, en estos ajustes (\"{warn.tmcOn}\", \"{warn.ewsOn}\") y en el servidor (\"{warn.allowTmc}\", \"{warn.allowEws}\", que solo cambia un administrador). Nada de ello se ha verificado contra un receptor.",
      "Una prueba o una alerta la inicia un administrador o un técnico: elige el nodo, marca \"{warn.confirm}\" y pulsa \"{warn.startTest}\" o \"{warn.startAlarm}\". Mientras está activa hay un aviso rojo en todas las pantallas, con \"{warn.end}\". Se apaga sola a los 30 minutos salvo que la duración máxima diga otra cosa (0: sin límite), y mientras dura no van otros ajustes a ese nodo. Los operadores solo pueden iniciarla con \"{warn.allowOperator}\" encendido en el servidor; lo cambia un administrador y viene apagado de fábrica.",
    ],
    accounts: [
      "Inicia sesión con tu nombre y contraseña, y con un código o un código de recuperación si tienes activado el segundo factor. El servidor necesita una carpeta de datos para tener cuentas.",
      "La primera cuenta se crea con el token de administrador del servidor, y debe ser de administrador.",
      "Roles: un observador solo lee; un operador además reconoce alarmas y da órdenes, salvo reiniciar un nodo; un técnico puede además reiniciar nodos y editar la programación; un administrador además gestiona las cuentas.",
      "Puedes cambiar tu contraseña (12 caracteres o más) y activar el segundo factor con el código QR. Los códigos de recuperación se muestran una sola vez: guárdalos. Puedes generar otros, que sustituyen a los anteriores.",
      "Un administrador crea y quita cuentas, cambia roles y contraseñas, restablece un segundo factor y descarga o restaura una copia protegida con una frase de paso. Restaurar pide escribir restore, y cierra todas las sesiones.",
      "El registro de auditoría, para un administrador o técnico, muestra las últimas 100 entradas. Sin carpeta de datos se pierde al reiniciar el servidor.",
      "Cada campo de contraseña o token tiene un ojo que muestra lo que escribes.",
    ],
    updates: [
      "Para un administrador o técnico con sesión iniciada, o con el token de administrador. El servidor rechaza lo que tu rol no permite, y puede tener las actualizaciones desactivadas.",
      "Del servidor y de Studio muestra la versión instalada. Usa «{t.upCheck}», o «{t.upFromFile}» con el paquete (.tgz) y su fichero de firma (.sig.json).",
      "Solo se aceptan paquetes firmados. Desde aquí no se instala nada hasta que escribes el nombre del programa y pulsas «{t.upInstall}». Si la versión nueva no funciona bien, vuelve a ejecutarse la anterior; «{t.upGoBack}» regresa a ella a mano.",
      "Espera cinco minutos entre instalaciones. Después de actualizar Studio, recarga la página. Una máquina simulada lo indica: allí no se cambia nada real.",
      "Debajo de los programas, los paquetes Debian de la máquina: busca, lee la lista y escribe system para actualizar exactamente esa lista. No se quita ningún paquete, la versión de Debian no cambia y nada se reinicia solo. Está desactivado salvo que la máquina lo permita.",
      "Firmware de un nodo, para un administrador: sube una imagen firmada y da el nodo, su dirección, el SHA-256 y el certificado (PEM) de su panel y la contraseña del panel, y escribe el nombre del nodo. Nada de eso se guarda. Está apagado en el servidor hasta que se active.",
    ],
    pairing: [
      "Dos interruptores, apagados de fábrica, que solo cambia un administrador: \"{pair.pairing}\" y \"{pair.discovery}\". Ninguno da acceso a nadie: la persona sigue iniciando sesión.",
      "\"{pair.make}\" enseña un QR que vale una vez, durante cinco minutos. Lleva la dirección, la huella del certificado y un código de un solo uso; ni contraseña ni token. En la app, elige escanear el código en la pantalla de inicio de sesión.",
      "Con el descubrimiento encendido la app puede listar los servidores de la red local. Una respuesta en la red no prueba quién la envió: compara la huella que enseña la app con \"{pair.fingerprint}\" de aquí antes de usarla.",
    ],
    notices: [
      "Los informes programados del servicio de monitorización pueden llegar por correo y Telegram. Solo un administrador configura los canales, y ambos vienen apagados de fábrica.",
      "La contraseña y el token del bot se escriben aquí y no vuelven a mostrarse. Al cambiar el servidor de correo, el puerto, la protección o el usuario, escribe de nuevo la contraseña.",
      "\"{note.test}\" envía un mensaje corto con los ajustes guardados.",
    ],
    system: [
      "Para un administrador o técnico con sesión iniciada, o con el token de administrador.",
      "Muestra la versión del servidor, el tiempo en marcha, la memoria y el disco libres, la temperatura, la carpeta de datos, MQTT y las actualizaciones. No se refrescan solos: usa «{sys.refresh}».",
      "«{sys.showLogs}» muestra las últimas 500 líneas del registro del servidor, que puedes descargar. «{sys.diagnostics}» guarda un fichero sin tokens, contraseñas, nombres de cuenta ni direcciones de red; sí nombra los nodos.",
      "«{sys.restart}» solo aparece si el servidor lo permite, y pregunta antes. Las sesiones se cierran.",
    ],
    help: [
      "Cada apartado tiene su «{ui.panel}». Este panel las reúne todas.",
      "Escribe una o varias palabras para buscar: se muestran los temas que las contienen todas. Las mayúsculas y los acentos no importan.",
      "La ayuda describe esta versión de Studio. Lo que hace un control depende también de la versión y de los ajustes del servidor.",
    ],
  },
};
export default help;

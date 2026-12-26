<!-- =============================================================================
NEXUSWAVE-STUDIO
Copyright (C) JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
GPL-3.0-or-later - see LICENSE
============================================================================= -->

<p align="center">
  <img src="images/NEXUSWAVE_BANNER.svg" alt="NEXUSWAVE-STUDIO banner" width="100%">
</p>

# NEXUSWAVE-STUDIO

<p align="center">
  <a href="README.md">English</a> |
  <b>Español</b> |
  <a href="README_deu.md">Deutsch</a> |
  <a href="README_fra.md">Français</a> |
  <a href="README_ita.md">Italiano</a> |
  <a href="README_jpn.md">日本語</a> |
  <a href="README_zho.md">简体中文</a> |
  <a href="README_por.md">Português</a>
</p>

### Consola web de NEXUSWAVE

<p align="center">
  <img src="https://img.shields.io/badge/License-GPL--3.0--or--later-0284c7.svg" alt="License">
  <img src="https://img.shields.io/badge/Version-0.1.0-1d4ed8.svg" alt="Version">
  <img src="https://img.shields.io/badge/Maturity-scaffolding-94a3b8.svg" alt="Maturity">
</p>

---

**Dónde está:** versión 0.1.0. Por ahora hay las primeras piezas de la cadena de audio, cuentas opcionales y actualizaciones apagadas por defecto, probadas solo con pruebas automáticas y en simulación; el resto de las funciones de abajo está previsto. Nada se ha probado en hardware real.

| | |
|---|---|
| Pruebas | 152 (`node --test`) |

## Resumen

NEXUSWAVE es una plataforma modular de nodos, subsistemas y herramientas para generar, procesar, distribuir, supervisar y controlar radiodifusión FM analógica. Trabaja con MPX en banda base; no genera ni amplifica RF.

La consola de navegador para gestionar uno o varios nodos a través del servidor. Los nodos conservan su autonomía. Hoy muestra el estado del servidor y la lista de nodos. También tiene una vista de la cadena de audio, leída del servidor con un intervalo fijado en un fichero de ajustes (cinco segundos por defecto, nunca menos de uno), con los valores que simula el servidor marcados como simulados; sus errores de API llevan el estado HTTP y el código del servidor. Solo se ha abierto en un navegador sin ventana, para hacer las capturas de abajo. Con un servidor que pide token de lectura, se lo pide a la persona y lo guarda solo en la memoria de la página. Tiene un panel de cuentas (inicio de sesión con segundo factor opcional y, según el rol, gestionar cuentas, leer el registro de auditoría y guardar o restaurar una copia cifrada) y un panel de actualizaciones para el administrador, que necesita las actualizaciones encendidas en el servidor, donde están apagadas por defecto. Los temas de color se eligen en la cabecera. Los paneles de cuentas y actualizaciones no se han probado en un navegador contra el servidor, y de los temas solo se ha visto el de la marca. Un editor de RDS comprueba los ajustes de una emisora y los guarda en un fichero; un operador, técnico o administrador con sesión puede además enviarlos a un nodo RDS a través del servidor. El envío no se ha probado con un nodo real. El editor admite además el nombre del tipo de programa, los códigos de país e idioma, el nombre largo, RadioText Plus y una secuencia de grupos, y dibuja una vista previa de lo escrito. Muestra las alarmas activas y su historial, con el título y la acción de cada una en los ocho idiomas, y permite reconocerlas a los roles autorizados. Este panel no se ha visto en un navegador. Un área de Historial dibuja las lecturas que el servidor guarda de cada nodo, de 15 minutos a 30 días, con los valores simulados marcados y descarga en CSV; probada solo con lecturas inventadas y simuladas. Tiene un horario de potencia en un área de Transmisor, un editor de RDS con cinco perfiles, de Básico a Completo y RDS2, y desde el Avanzado los textos en directo de un nodo, una página de emisión con el cambio a una fuente de reserva ante silencio (apagado hasta que se enciende) y el registro de emisión con descarga en CSV, y el ajuste de cuánto guarda el servidor el histórico. Todo funciona solo sobre la simulación y necesita un NEXUSWAVE-SERVER con esas rutas. El área de Transmisor muestra además lo que informa el nodo de un transmisor, envía a mano una consigna de potencia y dice qué retiene la potencia en cero, y el área de Emisión tiene un registro de silencios con descarga en CSV; probado con mensajes de nodo inventados, no con un nodo. Su área de Sistema empareja un teléfono por QR y activa el descubrimiento del servidor en la red local, ambos apagados de fábrica y cambiados por un administrador. El área Transmisor avisa además cuando una potencia se ha limitado al máximo del nodo, y ya no muestra la potencia como retenida en un nodo cuyo informe es antiguo. Solo pruebas automáticas; no probado con un teléfono. Su editor RDS tiene además, en el perfil Completo, los mensajes de tráfico (TMC) y los avisos de emergencia (EWS), apagados de fábrica: los interruptores del servidor, una prueba o alarma que pide confirmación, un aviso en todas las áreas mientras está activo, su tiempo máximo y el registro de avisos. No comprobado con ningún receptor. Un administrador puede permitir que los operadores inicien una alarma o prueba de emergencia desde la consola (apagado de fábrica). Su página de actualizaciones puede además actualizar los paquetes Debian de la máquina y enviar firmware firmado a un nodo, ambas cosas apagadas hasta que se activan y probadas solo en simulación.

## Capturas de pantalla

<p align="center">
  <img src="docs/screenshots/studio-dark.png" alt="Consola con su menú por áreas y las lecturas de un vistazo, aspecto oscuro (el de fábrica). Datos simulados: la cadena simulada del servidor y latidos de NEXUSWAVE-TEST." width="80%">
</p>

<p align="center"><em>Consola con su menú por áreas y las lecturas de un vistazo, aspecto oscuro (el de fábrica). Datos simulados: la cadena simulada del servidor y latidos de NEXUSWAVE-TEST.</em></p>

<p align="center">
  <img src="docs/screenshots/studio-light.png" alt="La misma pantalla con el aspecto claro, elegido en la cabecera, con datos simulados." width="80%">
</p>

<p align="center"><em>La misma pantalla con el aspecto claro, elegido en la cabecera, con datos simulados.</em></p>

<p align="center">
  <img src="docs/screenshots/studio-phone.png" alt="Al ancho de un teléfono, con datos simulados." width="40%">
</p>

<p align="center"><em>Al ancho de un teléfono, con datos simulados.</em></p>

<p align="center">
  <img src="docs/screenshots/sign-in.png" alt="La pantalla de entrada de un servidor que pide saber quién lee." width="70%">
</p>

<p align="center"><em>La pantalla de entrada de un servidor que pide saber quién lee.</em></p>

<p align="center">
  <img src="docs/screenshots/area-chain.png" alt="El área de la cadena de audio: cada nodo y la cadena principal y de reserva, simuladas." width="70%">
</p>

<p align="center"><em>El área de la cadena de audio: cada nodo y la cadena principal y de reserva, simuladas.</em></p>

<p align="center">
  <img src="docs/screenshots/area-automation.png" alt="El área de automatización, con niveles simulados. Solo elige una fuente y un perfil." width="70%">
</p>

<p align="center"><em>El área de automatización, con niveles simulados. Solo elige una fuente y un perfil.</em></p>

<p align="center">
  <img src="docs/screenshots/area-orders.png" alt="Las órdenes a los nodos, en un grupo aparte al final del menú. No se ofrece arrancar un transmisor." width="70%">
</p>

<p align="center"><em>Las órdenes a los nodos, en un grupo aparte al final del menú. No se ofrece arrancar un transmisor.</em></p>

<p align="center">
  <img src="docs/screenshots/area-rds.png" alt="El editor de RDS con ajustes inventados y la vista previa de lo que dicen. Es un dibujo de lo escrito, no la lectura de un receptor; no se envía nada." width="70%">
</p>

<p align="center"><em>El editor de RDS con ajustes inventados y la vista previa de lo que dicen. Es un dibujo de lo escrito, no la lectura de un receptor; no se envía nada.</em></p>

<p align="center">
  <img src="docs/screenshots/area-history.png" alt="El histórico de lecturas de un nodo, de la cadena de audio simulada del servidor: todos los valores son simulados." width="70%">
</p>

<p align="center"><em>El histórico de lecturas de un nodo, de la cadena de audio simulada del servidor: todos los valores son simulados.</em></p>

<p align="center">
  <img src="docs/screenshots/area-emission.png" alt="Emisión: el estado de las fuentes, el registro de silencios y el de avisos, con datos simulados." width="70%">
</p>

<p align="center"><em>Emisión: el estado de las fuentes, el registro de silencios y el de avisos, con datos simulados.</em></p>

<p align="center">
  <img src="docs/screenshots/area-transmitter.png" alt="El área del transmisor y su horario de potencia. Los nodos son simulados; no se emite nada." width="70%">
</p>

<p align="center"><em>El área del transmisor y su horario de potencia. Los nodos son simulados; no se emite nada.</em></p>

<p align="center">
  <img src="docs/screenshots/area-system.png" alt="Sistema: conservación, vinculación de un móvil y el servidor, con los interruptores apagados de fábrica." width="70%">
</p>

<p align="center"><em>Sistema: conservación, vinculación de un móvil y el servidor, con los interruptores apagados de fábrica.</em></p>

<p align="center">
  <img src="docs/screenshots/area-help.png" alt="Ayuda y acerca de: versiones y enlaces." width="70%">
</p>

<p align="center"><em>Ayuda y acerca de: versiones y enlaces.</em></p>

<p align="center">
  <img src="docs/screenshots/accounts.png" alt="Cuentas, copia de seguridad y registro de auditoría, con un administrador creado para la captura. Las horas del registro van tapadas." width="70%">
</p>

<p align="center"><em>Cuentas, copia de seguridad y registro de auditoría, con un administrador creado para la captura. Las horas del registro van tapadas.</em></p>

<p align="center">
  <img src="docs/screenshots/two-factor-setup.png" alt="Activar el segundo factor. El código QR y el secreto van tapados." width="70%">
</p>

<p align="center"><em>Activar el segundo factor. El código QR y el secreto van tapados.</em></p>

<p align="center">
  <img src="docs/screenshots/two-factor-recovery-codes.png" alt="Códigos de recuperación, que solo se muestran una vez (aquí tapados)." width="70%">
</p>

<p align="center"><em>Códigos de recuperación, que solo se muestran una vez (aquí tapados).</em></p>

<p align="center">
  <img src="docs/screenshots/updates.png" alt="Actualizaciones contra el simulador del servidor: una versión inventada para la prueba, verificada y en espera." width="70%">
</p>

<p align="center"><em>Actualizaciones contra el simulador del servidor: una versión inventada para la prueba, verificada y en espera.</em></p>

<p align="center">
  <img src="docs/screenshots/theme-nexuswave-light.png" alt="El tema claro de la marca, con datos simulados." width="70%">
</p>

<p align="center"><em>El tema claro de la marca, con datos simulados.</em></p>

<p align="center">
  <img src="docs/screenshots/theme-forest.png" alt="El tema Forest, con datos simulados." width="70%">
</p>

<p align="center"><em>El tema Forest, con datos simulados.</em></p>

<p align="center">
  <img src="docs/screenshots/theme-contrast-dark.png" alt="El tema oscuro de alto contraste, con datos simulados." width="70%">
</p>

<p align="center"><em>El tema oscuro de alto contraste, con datos simulados.</em></p>

## Estado del proyecto

🟢 Hecho y verificado · 🟡 Funciona, con límites conocidos · 🟠 Hecho en parte o sin verificar · 🔴 Sin hacer

| Área | Estado | Qué significa aquí |
|---|---|---|
| Software | 🟠 | Escrito en parte: el estado de la cadena de audio, las alarmas, el token de lectura, las cuentas y las actualizaciones están escritos y probados solo con pruebas y en simulación; otras funciones previstas no están escritas. |
| Pruebas | 🟠 | Pruebas automáticas con datos sintéticos y dobles; sin equipos reales, sin broker real y sin navegador. |
| Hardware | 🔴 | Nada ha funcionado en hardware real. |
| Documentación | 🟠 | Ocho README y primeras notas; crecerá con el código. |

## Alcance previsto

- Vista general de los nodos y su salud
- Configuración y comandos con confirmación
- Ocho idiomas y temas de color, claros, oscuros y de alto contraste

## Arquitectura

<p align="center">
  <img src="images/architecture.svg" alt="NEXUSWAVE-STUDIO - Arquitectura" width="100%">
</p>

Partes principales: Overview, Node list, API client.

## Estructura del repositorio

<p align="center">
  <img src="images/repository-structure.svg" alt="NEXUSWAVE-STUDIO - Estructura del repositorio" width="100%">
</p>

## Primeros pasos

Clona el repositorio y ejecuta la comprobación y las pruebas (Python 3.11 o superior; el resto de herramientas depende del lenguaje del repositorio):

```bash
git clone https://github.com/JuanenRac/NEXUSWAVE-STUDIO.git
cd NEXUSWAVE-STUDIO
python tools/nexuswave_ci_validate.py
python tools/nexuswave_project_tool.py build-test .
```

## Reglas básicas

- Nada de aquí está validado en hardware real; los resultados proceden de documentos, pruebas o simuladores.
- Las protecciones críticas son físicas o de un controlador independiente; ningún rol ni comando las anula y cada nodo conserva autonomía local.
- En el banco, usa carga ficticia o ninguna etapa de RF y cumple la ley de tu país.

## Repositorios relacionados

**NEXUSWAVE** está formado por repositorios independientes. Cada uno tiene su versión, sus pruebas y su README; esta es la familia completa:

* **[NEXUSWAVE-DOCS](https://github.com/JuanenRac/NEXUSWAVE-DOCS)** - Documentación, marca y generador de README de NEXUSWAVE
* **[NEXUSWAVE-CORE](https://github.com/JuanenRac/NEXUSWAVE-CORE)** - Contratos, modelos y esquemas compartidos de NEXUSWAVE
* **[NEXUSWAVE-API](https://github.com/JuanenRac/NEXUSWAVE-API)** - Contrato HTTP, WebSocket y MQTT versionado de NEXUSWAVE
* **[NEXUSWAVE-SDK](https://github.com/JuanenRac/NEXUSWAVE-SDK)** - Librerías cliente del API de NEXUSWAVE
* **[NEXUSWAVE-TEST](https://github.com/JuanenRac/NEXUSWAVE-TEST)** - Simuladores, vectores de conformidad y bancos de NEXUSWAVE
* **[NEXUSWAVE-AUDIO-DSP](https://github.com/JuanenRac/NEXUSWAVE-AUDIO-DSP)** - Algoritmos DSP reutilizables y motores MPX y RDS
* **[NEXUSWAVE-FIRMWARE](https://github.com/JuanenRac/NEXUSWAVE-FIRMWARE)** - Software embebido común de los nodos NEXUSWAVE
* **[NEXUSWAVE-NODE-IP-MPX](https://github.com/JuanenRac/NEXUSWAVE-NODE-IP-MPX)** - Audio IP a MPX estéreo y RDS
* **[NEXUSWAVE-NODE-RDS](https://github.com/JuanenRac/NEXUSWAVE-NODE-RDS)** - Nodo de generación RDS
* **[NEXUSWAVE-NODE-AUDIO-PROCESSOR](https://github.com/JuanenRac/NEXUSWAVE-NODE-AUDIO-PROCESSOR)** - Nodo de procesado de audio y redundancia de fuentes
* **[NEXUSWAVE-NODE-MONITOR](https://github.com/JuanenRac/NEXUSWAVE-NODE-MONITOR)** - Monitor y analizador de audio, MPX y RDS
* **[NEXUSWAVE-NODE-TRANSMITTER-CONTROL](https://github.com/JuanenRac/NEXUSWAVE-NODE-TRANSMITTER-CONTROL)** - Telemetría, alarmas y control autorizado de transmisores
* **[NEXUSWAVE-SERVER](https://github.com/JuanenRac/NEXUSWAVE-SERVER)** - Servidor del API de NEXUSWAVE
* **[NEXUSWAVE-NETWORK](https://github.com/JuanenRac/NEXUSWAVE-NETWORK)** - Transporte, descubrimiento y comunicación segura
* **[NEXUSWAVE-MONITORING](https://github.com/JuanenRac/NEXUSWAVE-MONITORING)** - Servicio de telemetría y alarmas del servidor
* **[NEXUSWAVE-UI](https://github.com/JuanenRac/NEXUSWAVE-UI)** - Componentes web compartidos y reglas de diseño
* **NEXUSWAVE-STUDIO** (este repositorio) - Consola web de NEXUSWAVE
* **[NEXUSWAVE-HMI-LOCAL](https://github.com/JuanenRac/NEXUSWAVE-HMI-LOCAL)** - Pantalla táctil local de operación
* **[NEXUSWAVE-HARDWARE](https://github.com/JuanenRac/NEXUSWAVE-HARDWARE)** - Electrónica, mecánica y cadena MPX analógica
* **[NEXUSWAVE-TOOLS](https://github.com/JuanenRac/NEXUSWAVE-TOOLS)** - Utilidades de prueba, diagnóstico y mantenimiento
* **[NEXUSWAVE-UPDATER](https://github.com/JuanenRac/NEXUSWAVE-UPDATER)** - Instala y actualiza NEXUSWAVE en un ordenador
* **[NEXUSWAVE-ANDROID](https://github.com/JuanenRac/NEXUSWAVE-ANDROID)** - Operación remota y supervisión en Android
* **[NEXUSWAVE-IOS](https://github.com/JuanenRac/NEXUSWAVE-IOS)** - Operación remota y supervisión en iPhone
* **[NEXUSWAVE-WATCH-ANDROID](https://github.com/JuanenRac/NEXUSWAVE-WATCH-ANDROID)** - Estado y alarmas en un reloj Wear OS

## 👤 Autor

**JuanenRac (Electro Hobby 3D)** · electrohobby3d@gmail.com

## Licencia

GPL-3.0-or-later. Ver [LICENSE](LICENSE). Revisa las licencias del código de terceros antes de reutilizarlo.

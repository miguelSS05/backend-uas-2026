# Matriz comparativa técnica: Navegador vs Node.js y ESM vs CommonJS 

---

## Tabla A: Navegador vs Node.js

| Dimensión | Navegador | Node.js |
|---|---|---|
| **Ámbito global** | `window` y `document` como objetos globales principales; el acceso a `document` está restringido al contexto de la página web | `global` como objeto global; `process` proporciona información y control del proceso en ejecución (argumentos, variables de entorno, `exit`, etc.) |
| **Acceso a disco y permisos del sistema de archivos** | Entorno sandbox: JavaScript **no tiene acceso directo al sistema de archivos del host** cuando se ejecuta dentro del entorno sandbox del navegador. El acceso a archivos locales se limita a APIs como `File`/`Blob`/`FileReader`, que requieren interacción explícita del usuario | Acceso completo mediante `node:fs`: lectura, escritura, creación y eliminación de archivos y directorios. No existe sandbox por defecto; los permisos dependen del usuario del sistema operativo que ejecuta el proceso |
| **APIs de red** | Restricciones de seguridad: el navegador **no expone interfaces de socket TCP/UDP arbitrarias** al código de la página. Las conexiones permitidas se limitan a HTTP/HTTPS, WebSocket, WebRTC y WebTransport. Las solicitudes `fetch`/XHR están sujetas a la política de mismo origen y CORS | Acceso directo a sockets TCP y UDP mediante `node:net` y `node:dgram`. Sin restricciones de CORS. El código puede conectarse a cualquier host y puerto alcanzable por la red del sistema |
| **Manejo de memoria binaria** | `ArrayBuffer`, `TypedArray` y `Blob`/`File` como APIs nativas. `Blob` permite representar datos binarios sin especificar si residen en memoria o en disco, lo que facilita operaciones como `send(blob)` sin cargar todo el contenido en el heap de JavaScript | `Buffer` como clase principal para datos binarios, respaldada por `ArrayBuffer` y `TypedArray`. `Buffer` representa datos **ya en memoria**; para enviar un archivo grande es necesario leerlo primero, lo que consume memoria proporcional al tamaño. `Blob` existe desde Node.js v14.18/v15.7.0 como parte del esfuerzo de acercar APIs web a Node |

**Nota sobre la asimetría de red:** La restricción de sockets en el navegador es una decisión de seguridad deliberada. Si una página web pudiera abrir conexiones TCP arbitrarias, cualquier sitio visitado podría escanear puertos locales del usuario y conectarse a bases de datos, servicios de depuración u otros programas locales. Node.js, al ejecutarse fuera del sandbox del navegador, no enfrenta esta restricción.

**Nota sobre memoria binaria:** La diferencia clave es que `Blob` en el navegador puede representar datos que permanecen en disco hasta que se necesitan, mientras que `Buffer` en Node.js implica que los datos ya están cargados en memoria. Esto tiene implicaciones de rendimiento para el envío de archivos grandes: el navegador puede evitar la "marshalling" completa a JavaScript, mientras que Node.js con `Buffer` requiere leer el archivo primero.

---

## Tabla B: ECMAScript Modules (ESM) vs CommonJS (CJS)

| Dimensión | CommonJS (CJS) | ECMAScript Modules (ESM) |
|---|---|---|
| **Modelo de carga** | Carga **síncrona**: `require()` lee el archivo desde disco de forma bloqueante y ejecuta el módulo inmediatamente. El módulo padre no continúa hasta que el módulo hijo ha sido cargado y evaluado por completo | Carga **asíncrona en tres fases** (ver desglose abajo): Construcción, Instanciación y Evaluación. El grafo de módulos se construye completo antes de ejecutar código alguno |
| **Fase 1: Construcción** | No aplica como fase separada; la lectura y el parseo ocurren en la llamada a `require()` | Se leen los archivos fuente, se parsean y se crean los **Module Records**. Las declaraciones `import`/`export` se analizan estáticamente para construir el grafo de dependencias. **No se ejecuta código** en esta fase |
| **Fase 2: Instanciación** | No aplica | Se crean los entornos de módulo y se vinculan las importaciones con sus exportaciones correspondientes (live bindings). Se asignan las referencias a memoria. **No se ejecuta código** de los módulos |
| **Fase 3: Evaluación** | La evaluación ocurre durante `require()`, de forma síncrona y en orden de dependencias | Se ejecuta el código de los módulos en orden post-order del grafo (dependencias antes que dependientes). Los **live bindings** reflejan cambios posteriores en las variables exportadas |
| **Top-Level Await** | **No disponible**. `await` solo puede usarse dentro de funciones `async` | **Disponible** en módulos ESM. Permite suspender la evaluación del módulo hasta que una promesa se resuelva, lo que habilita la carga condicional asíncrona de dependencias |
| **Modo estricto** | **No implícito**. El código CJS se ejecuta en modo sloppy por defecto, a menos que se incluya `"use strict"` explícitamente | **Implícito**. Todo código ESM se ejecuta en modo estricto sin necesidad de directiva |
| **Extensiones de archivo** | `.js` (por defecto), `.cjs` (explícita para CJS), `.json`, `.node` | `.mjs` (explícita para ESM), `.js` (cuando `"type": "module"` está configurado en `package.json`) |
| **Configuración en `package.json`** | `"type": "commonjs"` o ausencia de `"type"` (valor por defecto) | `"type": "module"` indica que los archivos `.js` del paquete se interpretan como ESM |
| **Naturaleza del análisis** | **Dinámico**: `require()` puede invocarse condicionalmente, dentro de funciones, con rutas calculadas en tiempo de ejecución | **Estático**: las declaraciones `import`/`export` deben estar en el nivel superior del módulo y sus especificadores son cadenas literales (aunque existe `import()` dinámico como escape) |

**Desglose de las tres fases de ESM (según la especificación ECMA-262):**

La especificación ECMA-262 define el proceso de carga de módulos a través de operaciones abstractas como `HostLoadImportedModule`, `FinishLoadingImportedModule` y `LoadRequestedModules`. El flujo es el siguiente:

1. **Construcción**: El host (Node.js o el navegador) resuelve los especificadores de módulo, carga los archivos fuente y los parsea. Se crean los Module Records con sus listas de exportaciones e importaciones. Si un módulo importa a otro, se repite el proceso recursivamente hasta completar el grafo. En esta fase **no se ejecuta ningún código JavaScript** de los módulos.

2. **Instanciación**: Se crean los entornos de módulo (`ModuleEnvironment`) y se vinculan las importaciones con las exportaciones correspondientes. Las variables exportadas se inicializan en un estado no inicializado pero las referencias (live bindings) quedan establecidas. Tampoco se ejecuta código de los módulos en esta fase.

3. **Evaluación**: Se ejecuta el código de cada módulo en orden de dependencias (primero las dependencias, luego el módulo que las importa). Las asignaciones a variables exportadas se reflejan en los live bindings, de modo que los importadores ven los valores actualizados.

**Contraste con CJS:** En CommonJS, `require()` es una operación síncrona que lee el archivo, lo envuelve en una función (`(function(exports, require, module, __filename, __dirname) { ... })`), lo ejecuta y devuelve `module.exports`. No existe una separación entre construcción, instanciación y evaluación; todo ocurre en una sola llamada bloqueante. Esto implica que el orden de ejecución en CJS depende del orden de las llamadas `require()`, mientras que en ESM el orden está determinado estáticamente por el grafo de dependencias.

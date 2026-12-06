# IA local y agentes — beta 0.3

Fecha: 05-12-2026. Estado: beta educativa de alcance limitado; estimaciones orientativas y atributos parcialmente auditados.

## Abrir en local

Desde la raíz del repositorio, ejecuta `python -m http.server 8000` y abre `http://localhost:8000/contenido/recursos-aprendizaje/ia-local/index.html`. No se necesita Ollama para utilizar el formulario. El sitio carga su propio catálogo JSON; no usa APIs externas para calcular recomendaciones.

## Archivos

- index.html: formulario y resultados, diseño adaptable claro/oscuro.
- catalogo-modelos.json: 33 candidatos con etiquetas por tamaño; la etiqueta no fija un digest inmutable.
- recomendador.mjs: motor determinista.
- recomendador.test.mjs: pruebas sintéticas reproducibles con `node recomendador.test.mjs` desde esta carpeta.
- validaciones.json: registro de pruebas realizadas al crear el motor.

## Decisiones y alcance

Datos de partida: IA Local, Ollama y Hardware.md y Compatibilidad Hardware y Modelos IA.md, investigaciones Gemini respaldadas en Drive personal. No se publican los documentos originales. Las etiquetas y tamaños de los 23 candidatos fueron contrastados con las páginas oficiales de las familias Qwen2.5, Qwen3, Llama3.2, Gemma3 y Qwen2.5 Coder. Los parámetros arquitectónicos, cuantizaciones y licencias proceden del informe fase 2 y requieren revisión individual antes de publicación definitiva. El informe incluye registros con datos incompletos, etiquetas alias y discrepancias entre tamaño de descarga y memoria en ejecución.

La fórmula KV de atención completa con FP16 estima 4 × capas × cabezas KV × dimensión × contexto bytes. Para Gemma3 se utiliza esa aproximación en lugar de asumir que el motor optimiza las ventanas locales. Los pesos se aproximan a partir del tamaño de descarga decimal convertido a GiB, más una reserva de ejecución de max(1,25 GiB, 20% del tamaño), 1,5 GiB adicionales en visión y margen del 15%. No son mediciones de runtime. Se reserva RAM para el sistema y un margen adicional si se usa Docker. La memoria libre indicada por el estudiante tiene prioridad, con reserva de seguridad. No se suman RAM y VRAM ni se promete rendimiento híbrido. La aceleración solo se considera si el usuario la confirma. La prioridad por tamaño no equivale a un ranking de calidad. El espacio de instalación del motor debe descontarse antes de introducir el espacio para modelos.

Pendientes: validar atributos exactos por etiqueta y digest, ampliar modelos y arquitectura híbrida (GPT-OSS incluido), medir presupuesto de RAG, compatibilidad CPU/GPU detallada y benchmarks reproducibles. Verificar interfaz móvil, teclado y tema oscuro en navegador real; contrastar cálculo contra ollama ps en equipos disponibles. Los ejemplos de los apuntes son propuestas, no ejecuciones realizadas. No se han modificado los laboratorios de Biblioteca ni la videoteca.

## Segunda iteración

- Inventario separado: 223 registros de modelos, 23 CPU y 44 GPU extraídos de Gemini; no validados por SKU y no habilitados automáticamente.
- 10 variantes nuevas contrastadas por etiqueta/tamaño, seis con config.json de autor consultado (Phi-4-mini y Qwen2.5-Coder). Cuatro nuevas cuantizaciones Qwen3 heredan parámetros de investigación aún no auditados individualmente.
- 7 etiquetas de embeddings en catálogo separado; RAG experimental reserva 2,5 GiB de RAM y espacio adicional para qwen3-embedding:0.6b, fragmentos de 512 tokens y una solicitud. Supuesto de diseño sin medición. No suma RAM/VRAM ni garantiza coexistencia de modelos.
- Autocompletado manual de CPU/GPU: sugerencias agrupadas del inventario. No asigna VRAM ni promete aceleración por nombre. Se exige confirmación del usuario.
- 32 comprobaciones lógicas acumuladas superadas. Sintaxis del módulo del formulario y referencias de IDs comprobadas; sin navegador real ni pruebas Ollama.

## Beta 0.3

Prueba visual real con Chromium offline (escritorio claro y móvil oscuro), 13 comprobaciones superadas sin errores de página. El HTML y el motor corresponden a blobs verificados de GitHub; las proyecciones de catálogo utilizadas coinciden por checksum. El entorno bloquea la navegación HTTP incluso a localhost, por lo que se inyectó únicamente el transporte local de datos y módulos. Pendiente verificar el sitio servido por GitHub Pages. 32 comprobaciones lógicas reejecutadas. Se eliminaron valores predeterminados de RAM, disco y VRAM, y se explica cómo ajustar el contexto en Ollama. No se descargaron ni ejecutaron modelos. Beta orientativa, no certificación de compatibilidad.

## Integración 0.4 · 06-12-2026

El recomendador es un apunte nativo que utiliza el índice, las pestañas, los tokens de diseño y el selector de tema del cuaderno. El enlace antiguo redirige a la ruta interna. HTML de formulario y módulo separados; carga desde la ruta del cuaderno. El índice de CPU contiene 310 nombres de búsqueda de Intel, AMD y Apple; no representa especificaciones o rendimiento verificados por SKU. Las GPU siguen siendo 44 referencias agrupadas. Los ejemplos son autocontenidos y los enlaces complementarios llevan a otros apuntes sin abrir pestañas. Los resultados se estiman por memoria, espacio, tarea y aceleración confirmada, no por nombre de CPU. El material público no depende de un curso o laboratorio previo.

## Perfiles de CPU y detección voluntaria

12 fichas parciales de fabricantes dentro del índice de 310 nombres; no se usan para inferir velocidad. El botón Detectar mi computador consulta localmente plataforma, procesadores lógicos, RAM aproximada, arquitectura si está disponible y adaptador WebGL si el navegador lo expone. Solo el sistema operativo se completa; los demás datos son pistas y el usuario confirma memoria y GPU. No hay envíos, almacenamiento local, cookies ni telemetría de hardware en este módulo. Limpiar datos vacía la detección y el formulario. La carga normal del sitio y los catálogos continúa usando HTTP; no se transmiten valores del formulario. Fuentes: MDN Navigator.deviceMemory, hardwareConcurrency, NavigatorUAData, WEBGL_debug_renderer_info y StorageManager.estimate. Pruebas sintéticas de detección, no detección real en hardware físico.

## Importación de diagnóstico local

Comandos de solo lectura para Windows PowerShell y Linux/macOS con Python 3 disponible; no instalan dependencias ni escriben archivos. JSON explícito con CPU, memoria, adaptadores y disco, sin identificadores personales. El importador valida esquema, tamaño y campos; no ejecuta contenido pegado. GPU, VRAM y aceleración quedan por confirmar; espacio del sistema o carpeta personal, no necesariamente destino de modelos. Se elimina el JSON al importar y Limpiar datos elimina resultados y formulario. No se utiliza almacenamiento ni transmisión de los valores del diagnóstico. Fuentes: https://learn.microsoft.com/es-es/powershell/scripting/samples/collecting-information-about-computers y https://docs.python.org/3/library/shutil.html. Comandos no ejecutados en Windows/macOS en esta revisión.

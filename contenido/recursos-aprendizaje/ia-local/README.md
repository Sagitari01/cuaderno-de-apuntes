# IA local y agentes — versión inicial 0.1

Fecha: 05-12-2026. Estado: rama de revisión, no publicar en main sin validar interfaz y datos.

## Abrir en local

Desde la raíz del repositorio, ejecuta `python -m http.server 8000` y abre `http://localhost:8000/contenido/recursos-aprendizaje/ia-local/index.html`. No se necesita Ollama para utilizar el formulario. El sitio carga su propio catálogo JSON; no usa APIs externas para calcular recomendaciones.

## Archivos

- index.html: formulario y resultados, diseño adaptable claro/oscuro.
- catalogo-modelos.json: 23 candidatos con etiquetas por tamaño; la etiqueta no fija un digest inmutable.
- recomendador.mjs: motor determinista.
- recomendador.test.mjs: pruebas sintéticas reproducibles con `node recomendador.test.mjs` desde esta carpeta.
- validaciones.json: registro de pruebas realizadas al crear el motor.

## Decisiones y alcance

Datos de partida: IA Local, Ollama y Hardware.md y Compatibilidad Hardware y Modelos IA.md, investigaciones Gemini respaldadas en Drive personal. No se publican los documentos originales. Las etiquetas y tamaños de los 23 candidatos fueron contrastados con las páginas oficiales de las familias Qwen2.5, Qwen3, Llama3.2, Gemma3 y Qwen2.5 Coder. Los parámetros arquitectónicos, cuantizaciones y licencias proceden del informe fase 2 y requieren revisión individual antes de publicación definitiva. El informe incluye registros con datos incompletos, etiquetas alias y discrepancias entre tamaño de descarga y memoria en ejecución.

La fórmula KV de atención completa con FP16 estima 4 × capas × cabezas KV × dimensión × contexto bytes. Para Gemma3 se utiliza esa aproximación en lugar de asumir que el motor optimiza las ventanas locales. Los pesos se aproximan a partir del tamaño de descarga decimal convertido a GiB, más una reserva de ejecución de max(1,25 GiB, 20% del tamaño), 1,5 GiB adicionales en visión y margen del 15%. No son mediciones de runtime. Se reserva RAM para el sistema y un margen adicional si se usa Docker. La memoria libre indicada por el estudiante tiene prioridad, con reserva de seguridad. No se suman RAM y VRAM ni se promete rendimiento híbrido. La aceleración solo se considera si el usuario la confirma. La prioridad por tamaño no equivale a un ranking de calidad. El espacio de instalación del motor debe descontarse antes de introducir el espacio para modelos.

Pendientes: validar atributos exactos por etiqueta y digest, ampliar modelos y arquitectura híbrida (GPT-OSS incluido), incorporar embeddings y RAG con presupuesto separado, compatibilidad CPU/GPU detallada y benchmarks reproducibles. Verificar interfaz móvil, teclado y tema oscuro en navegador real; contrastar cálculo contra ollama ps en equipos disponibles. Los ejemplos de los apuntes son propuestas, no ejecuciones realizadas. No se han modificado los laboratorios de Biblioteca ni la videoteca.

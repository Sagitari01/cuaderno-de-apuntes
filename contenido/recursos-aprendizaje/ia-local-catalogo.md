# Catálogo de modelos locales: etiquetas, cuantizaciones y capacidades

**Nivel:** Intermedio · **Tecnología:** IA, Ollama

## Elige por tarea, no solo por tamaño

| Tarea | Qué debes verificar |
|---|---|
| Conversación y clasificación | Seguimiento de instrucciones, idioma y memoria |
| Programación | Modelo especializado en código, revisión humana |
| Agentes | Compatibilidad con herramientas y fiabilidad de argumentos |
| Visión | Entrada de imágenes y presupuesto adicional |
| Búsqueda semántica | Modelo de embeddings, no un chatbot |

Las etiquetas indican una variante descargable. Una etiqueta por tamaño puede cambiar de versión; registra también el identificador mostrado por Ollama. No confundir un modelo base con uno instruct, ni una etiqueta local con una que envía solicitudes a la nube.

## Ejemplos de variantes contrastadas

| Etiqueta | Descarga aproximada | Contexto anunciado en catálogo |
|---|---:|---:|
| qwen2.5-coder:0.5b | 398 MB | 32K |
| qwen2.5-coder:7b | 4,7 GB | 32K |
| phi4-mini:3.8b-q4_K_M | 2,5 GB | 128K |
| phi4-mini:3.8b-q8_0 | 4,1 GB | 4K |
| qwen3:0.6b-q8_0 | 832 MB | 40K |

Datos consultados el 05-12-2026; la memoria durante inferencia es mayor que el tamaño de descarga y el contexto práctico puede ser menor. El contraste de variantes Phi demuestra que una cuantización mayor no implica automáticamente una ventana de contexto mayor.

## Recursos disponibles

- [Recomendador interactivo](contenido/recursos-aprendizaje/ia-local/index.html).
- [Catálogo activo de generación (JSON)](contenido/recursos-aprendizaje/ia-local/catalogo-modelos.json).
- [Catálogo separado de embeddings (JSON)](contenido/recursos-aprendizaje/ia-local/catalogo-embeddings.json).
- [Biblioteca oficial de Ollama](https://ollama.com/library).

El inventario técnico de investigación contiene más registros que el catálogo activo. No se utilizan automáticamente: faltan datos de memoria, variantes o compatibilidad en algunos casos.

**Actividad:** elige dos etiquetas del mismo modelo con cuantizaciones distintas. Compara tamaño y contexto anunciado. Después selecciona una tarea ficticia y describe qué medirías para decidir cuál sirve mejor. No descargues los modelos si tu equipo carece de memoria suficiente.

## Fuentes y alcance

- [https://ollama.com/library](https://ollama.com/library)
- [https://ollama.com/library/qwen2.5-coder/tags](https://ollama.com/library/qwen2.5-coder/tags)
- [https://ollama.com/library/phi4-mini/tags](https://ollama.com/library/phi4-mini/tags)
- [https://ollama.com/library/qwen3/tags](https://ollama.com/library/qwen3/tags)

*Cuaderno de Apuntes · Más allá de la clase · IA local · 05-12-2026. Actividades propuestas, no ejecución de inferencia verificada.*

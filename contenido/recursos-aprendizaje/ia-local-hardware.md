# Conoce tu computador: memoria, GPU y elección del modelo

**Nivel:** Principiante · **Tecnología:** IA, Ollama, Docker

## Antes de descargar

Un modelo de 7B no ocupa necesariamente 7 GB. B indica miles de millones de parámetros; GB y GiB representan unidades de almacenamiento o memoria. El tamaño del archivo depende de la representación de los pesos y de otros componentes.

| Componente | Qué debes identificar | Dónde verlo |
|---|---|---|
| CPU | Modelo y arquitectura | Administrador de tareas; Acerca de este Mac; lscpu |
| RAM | Capacidad instalada y disponible | Monitor de recursos, Monitor de Actividad o free -h |
| GPU | Modelo exacto y compatibilidad con Ollama | Administrador de tareas o herramienta del fabricante |
| VRAM | Memoria dedicada total y disponible | GPU → memoria dedicada |
| Disco | Espacio libre donde estarán los modelos | Explorador o df -h |

En Apple Silicon la memoria es unificada: no se debe sumar una segunda cantidad de VRAM. En gráficos integrados, parte de la RAM se comparte. Una GPU dedicada puede utilizar su propia memoria, pero el reparto parcial con la RAM requiere calcular qué se aloja en cada lugar. La aceleración depende de la GPU, los controladores, el sistema y la versión del motor.

## Cuantización

Cuantizar representa los pesos con menor precisión. Q4_K_M y Q8_0 son ejemplos de formatos; Q4 suele ahorrar más memoria que Q8, pero la diferencia de calidad depende del modelo y de la tarea. No confundas cuantizar los pesos con cuantizar la caché KV.

## Cálculo orientativo

Para atención MHA/GQA y caché FP16, una estimación de la caché en bytes es:

`2 × capas × cabezas KV × dimensión de cabeza × tokens de contexto × 2 bytes`.

El primer 2 corresponde a K y V. Para pasar de bytes a GiB, divide por 1.073.741.824. Una arquitectura con atención local o híbrida requiere un cálculo adaptado; la herramienta inicial usa una proyección conservadora de atención completa para Gemma 3, no una medición del motor.

Ejemplo didáctico: con 28 capas, 4 cabezas KV y dimensión 128, 4096 tokens generan una estimación de 0,219 GiB de caché FP16. Duplicar el contexto duplica esta parte del cálculo, no necesariamente toda la memoria del proceso. A eso se añaden pesos, buffers, motor, imágenes si corresponde y espacio para el sistema.

## Prueba el recomendador

[Abre el formulario de compatibilidad](#/recursos/ia-local-recomendador).

El recomendador usa 33 variantes de generación de Ollama, estima memoria y descarta candidatos por tarea, contexto o capacidad. Sus reservas son hipótesis de diseño, no requisitos mínimos oficiales. No estima tokens por segundo ni presupone que cualquier tarjeta gráfica es compatible. El autocompletado usa un inventario de 310 nombres de CPU y 44 registros de GPU con familias agrupadas y campos incompletos. Verifica los datos reales de tu equipo. Consulta las fichas de [Intel](https://www.intel.com/content/www/us/en/ark.html), [AMD](https://www.amd.com/en/products/specifications/processors.html) y [Apple](https://www.apple.com/cl/mac/compare/) para confirmar las especificaciones. El índice de nombres no es una certificación de rendimiento ni un catálogo exhaustivo.

**Actividad:** compara un PC ficticio de 8 GiB sin GPU y otro de 16 GiB con 8 GiB de VRAM confirmada. Mantén el mismo objetivo; después cambia de 4K a 8K. Anota qué cambia y por qué.

**Resultado esperado:** puedes justificar la elección por memoria y tarea, sin afirmar que el modelo más grande siempre es mejor.

## Fuentes y alcance

- [https://docs.ollama.com/gpu](https://docs.ollama.com/gpu)
- [https://docs.ollama.com/context-length](https://docs.ollama.com/context-length)
- [https://ollama.com/library](https://ollama.com/library)

*Cuaderno de Apuntes · Más allá de la clase · IA local · 05-12-2026. Ejercicios propuestos, no evidencia de ejecución.*

# IA local desde cero: del chatbot al agente

**Nivel:** Principiante · **Tecnología:** IA, Ollama

## El problema que vamos a resolver

Una biblioteca quiere clasificar consultas sin depender siempre de un proveedor de IA remoto. ¿Podemos ejecutar el modelo en nuestro propio computador? Sí, si el equipo y el modelo son compatibles. No necesitamos entrenar un modelo desde cero.

## Cinco piezas diferentes

| Pieza | Qué hace | Ejemplo |
|---|---|---|
| Modelo | Predice tokens a partir de una entrada | Qwen o Gemma |
| Motor de inferencia | Carga los pesos y realiza cálculos | Ollama |
| Interfaz | Permite conversar con el modelo | Terminal o interfaz gráfica |
| Automatización | Ejecuta reglas, conecta sistemas y valida datos | n8n |
| Agente | Decide qué herramienta solicitar dentro de un proceso controlado | Consultar el catálogo de la biblioteca |

Un token es una unidad de texto procesada por el modelo. Los parámetros son valores aprendidos durante el entrenamiento. La inferencia utiliza esos valores para generar respuestas; no los vuelve a entrenar. La ventana de contexto determina cuánto contenido puede procesar el modelo en una ejecución.

**Local no significa necesariamente autónomo ni privado.** El modelo puede trabajar en tu equipo, pero una herramienta conectada a Internet puede transmitir datos fuera de él. Ollama también ofrece funciones en la nube: usa etiquetas locales y desactiva las funciones remotas si quieres un entorno estrictamente local.

## Nuestra ruta

1. [Conoce tu computador](#/recursos/ia-local-hardware).
2. [Recomendador de modelos para tu PC](contenido/recursos-aprendizaje/ia-local/index.html) (herramienta experimental de esta rama).
3. [Instala Ollama y ejecuta tu primer modelo](#/recursos/ia-local-instalacion).
4. [Consume la API y solicita JSON](#/recursos/ia-local-api).
5. [Integra el modelo con n8n y construye un agente controlado](#/recursos/ia-local-agentes).
6. [Embeddings y RAG](#/recursos/ia-local-rag).
7. [Catálogo de modelos y variantes](#/recursos/ia-local-catalogo).

## Practica antes de instalar

Imagina dos solicitudes: «¿Está disponible El principito?» y «Quiero hacer un préstamo». ¿Cuál necesita consultar la base de datos? ¿Cuál podría modificarla? Escribe las reglas que deben cumplirse antes de realizar una acción. El modelo interpreta; el flujo comprueba y decide qué está permitido.

**Resultado esperado:** puedes diferenciar un modelo local, una automatización y un agente. No se necesita descargar nada para esta actividad.

## Fuentes y alcance

- [https://docs.ollama.com/faq](https://docs.ollama.com/faq)
- [https://docs.ollama.com/capabilities/tool-calling](https://docs.ollama.com/capabilities/tool-calling)

*Cuaderno de Apuntes · Más allá de la clase · IA local · 05-12-2026. Base técnica: investigaciones Gemini fases 1 y 2; contraste documental de fuentes oficiales. Ejercicios propuestos, no evidencia de ejecución.*

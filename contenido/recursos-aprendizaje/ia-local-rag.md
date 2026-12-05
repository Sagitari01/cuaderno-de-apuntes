# Embeddings y RAG: consulta tus documentos sin entrenar otro modelo

**Nivel:** Intermedio · **Tecnología:** IA, Ollama, RAG, n8n

## El problema

La biblioteca quiere responder preguntas sobre sus reglas de préstamo. Un modelo general no conoce necesariamente el reglamento local. RAG (generación aumentada por recuperación) busca fragmentos pertinentes y los entrega como contexto al generador. No modifica los pesos ni garantiza que la respuesta sea verdadera.

| Componente | Función |
|---|---|
| Fragmentos | Trozos manejables de los documentos y sus referencias |
| Modelo de embeddings | Representa texto mediante vectores numéricos |
| Índice vectorial | Encuentra fragmentos cercanos a una consulta |
| Modelo generador | Elabora una respuesta usando el contexto recuperado |
| Validación | Comprueba fuentes, permisos y datos críticos |

## Dos etapas

**Indexación:** documento → fragmentos → embeddings → índice.  
**Consulta:** pregunta → embedding → búsqueda → fragmentos → modelo generador → respuesta con referencias.

Utiliza el mismo modelo de embeddings para indexar y consultar. No mezcles vectores de dimensiones o modelos diferentes.

## Primera práctica con Postman

Descarga un modelo pequeño de embeddings:

```bash
ollama pull qwen3-embedding:0.6b
```

Envía POST a http://localhost:11434/api/embed con Content-Type: application/json:

```json
{
  "model": "qwen3-embedding:0.6b",
  "input": [
    "Los préstamos duran siete días.",
    "El catálogo está disponible de lunes a viernes."
  ],
  "truncate": false,
  "keep_alive": 0
}
```

La respuesta incluye un arreglo embeddings. No es una respuesta conversacional: cada elemento representa un texto. El valor keep_alive: 0 solicita descargar el modelo de memoria al terminar.

Genera el vector de una pregunta, recupera el fragmento más relevante utilizando similitud coseno y conserva la referencia original. Con dos textos basta para aprender el mecanismo antes de incorporar un índice vectorial.

## Presupuesto de memoria

El [recomendador](contenido/recursos-aprendizaje/ia-local/index.html) ofrece un modo RAG experimental: reserva 2,5 GiB de RAM para un embedding pequeño y espacio de descarga adicional. Es una hipótesis de diseño, no una medición. Usa fragmentos de hasta 512 tokens, una solicitud a la vez y, si la memoria es limitada, alterna los dos modelos. El índice y los documentos requieren recursos adicionales.

## Ejercicio propuesto

Crea un reglamento ficticio con tres reglas. Formula una consulta cuya respuesta esté en el texto y otra sin evidencia. El resultado esperado es que la primera cite la regla y la segunda reconozca que no dispone de información. Comprueba el origen del texto recuperado, no solo la respuesta del modelo.

El catálogo de libros y préstamos sigue siendo responsabilidad de PostgreSQL. RAG sirve para consultar documentos no estructurados; no reemplaza consultas deterministas a tablas.

## Fuentes y alcance

- [https://docs.ollama.com/capabilities/embeddings](https://docs.ollama.com/capabilities/embeddings)
- [https://ollama.com/library/qwen3-embedding/tags](https://ollama.com/library/qwen3-embedding/tags)
- [https://ollama.com/library/bge-m3/tags](https://ollama.com/library/bge-m3/tags)

*Cuaderno de Apuntes · Más allá de la clase · IA local · 05-12-2026. Actividades propuestas, no ejecución de inferencia verificada.*

# Embeddings y RAG: consulta tus documentos sin entrenar otro modelo

**Nivel:** Intermedio · **Tecnología:** IA, Ollama, RAG, n8n

## El problema

Una persona quiere consultar las políticas de un servicio de atención al usuario. Un modelo general no conoce necesariamente el reglamento local. RAG (generación aumentada por recuperación) busca fragmentos pertinentes y los entrega como contexto al generador. No modifica los pesos ni garantiza que la respuesta sea verdadera.

| Componente | Función |
|---|---|
| Fragmentos | Trozos manejables de los documentos y sus referencias |
| Modelo de embeddings | Representa texto mediante vectores numéricos |
| Índice vectorial | Encuentra fragmentos cercanos a una consulta |
| Modelo generador | Elabora una respuesta usando el contexto recuperado |
| Validación | Comprueba fuentes, permisos y datos críticos |

## Dos etapas

<figure class="lamina-apunte" style="max-width:1000px;margin:18px auto 24px"><a href="contenido/recursos-aprendizaje/imagenes/ia-local-rag-ingesta-recuperacion.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/recursos-aprendizaje/imagenes/ia-local-rag-ingesta-recuperacion.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Ingesta: reglamento, fragmentos, embeddings y almacenamiento. Recuperación: pregunta, mismo modelo, búsqueda de fragmentos y respuesta con cita."></a><figcaption>Lámina didáctica propia. En ingesta y recuperación se utiliza el mismo modelo de embeddings. Completa el recorrido práctico en el Apunte 29. <a href="contenido/recursos-aprendizaje/imagenes/ia-local-rag-ingesta-recuperacion.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a>.</figcaption></figure>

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
    "El plazo de devolución de compras es de siete días.",
    "El soporte atiende de lunes a viernes."
  ],
  "truncate": false,
  "keep_alive": 0
}
```

La respuesta incluye un arreglo embeddings. No es una respuesta conversacional: cada elemento representa un texto. El valor keep_alive: 0 solicita descargar el modelo de memoria al terminar.

Genera el vector de una pregunta, recupera el fragmento más relevante utilizando similitud coseno y conserva la referencia original. Con dos textos basta para aprender el mecanismo antes de incorporar un índice vectorial.

## Presupuesto de memoria

El [recomendador](#/recursos/ia-local-recomendador) ofrece un modo RAG experimental: reserva 2,5 GiB de RAM para un embedding pequeño y espacio de descarga adicional. Es una hipótesis de diseño, no una medición. Usa fragmentos de hasta 512 tokens, una solicitud a la vez y, si la memoria es limitada, alterna los dos modelos. El índice y los documentos requieren recursos adicionales.

**Laboratorio completo:** [Apunte 29: Biblioteca RAG](#/c/construccion-agentes-ia-automatizacion/n8n-rag-biblioteca). Allí comprobarás la dimensión del embedding, la búsqueda por paráfrasis y la respuesta con evidencia, además de la derivación humana.

## Ejercicio propuesto

Crea un reglamento ficticio con tres reglas. Formula una consulta cuya respuesta esté en el texto y otra sin evidencia. El resultado esperado es que la primera cite la regla y la segunda reconozca que no dispone de información. Comprueba el origen del texto recuperado, no solo la respuesta del modelo.

RAG sirve para consultar documentos no estructurados; no reemplaza consultas deterministas a tablas de datos.

## Fuentes y alcance

- [https://docs.ollama.com/capabilities/embeddings](https://docs.ollama.com/capabilities/embeddings)
- [https://ollama.com/library/qwen3-embedding/tags](https://ollama.com/library/qwen3-embedding/tags)
- [https://ollama.com/library/bge-m3/tags](https://ollama.com/library/bge-m3/tags)

*Cuaderno de Apuntes · Más allá de la clase · IA local · 05-12-2026. Actividades propuestas, no ejecución de inferencia verificada.*

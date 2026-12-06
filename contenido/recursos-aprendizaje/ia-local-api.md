# Ollama mediante API: una respuesta JSON para automatizar

**Nivel:** Intermedio · **Tecnología:** IA, Ollama, APIs, Postman

## El problema

El chatbot produce texto, pero una automatización necesita campos que pueda validar. Vamos a solicitar una intención y un título utilizando la API local.

Abre Postman. Crea una petición POST a `http://localhost:11434/api/chat`, encabezado Content-Type: application/json y cuerpo raw JSON:

```json
{
  "model": "qwen2.5:1.5b",
  "stream": false,
  "options": {"temperature": 0.1, "num_ctx": 4096},
  "messages": [
    {"role":"system","content":"Clasifica consultas de biblioteca. No inventes un título; si falta, utiliza una cadena vacía. Responde solo con intención y título."},
    {"role":"user","content":"¿Está disponible El principito?"}
  ],
  "format": {
    "type":"object",
    "properties":{
      "intencion":{"type":"string","enum":["disponibilidad","prestamo","aclarar"]},
      "titulo":{"type":"string"}
    },
    "required":["intencion","titulo"],
    "additionalProperties":false
  }
}
```

Instala primero la etiqueta elegida con Ollama y ajusta el modelo al equipo. El esquema limita la forma de la respuesta; no garantiza que los valores sean verdaderos. En el cuerpo de respuesta, el JSON generado se encuentra en message.content como texto. Analízalo y valídalo antes de usar sus valores.

## Zero-shot y few-shot

En el primer intento, el modelo recibe la regla sin ejemplos. En el segundo, añade ejemplos correctos al mensaje del sistema. Mantén el mismo modelo, temperatura y entradas para que la comparación tenga sentido.

| Consulta ficticia | Intención esperada | Título esperado |
|---|---|---|
| ¿Está disponible El principito? | disponibilidad | El principito |
| Quiero pedir La tregua | prestamo | La tregua |
| ¿Lo tienen? | aclarar | vacío |

Registra si el JSON puede analizarse, si cumple el esquema y si los datos son correctos. No confundas JSON válido con clasificación correcta. Si el modelo no respeta la regla, no dejes que el flujo actúe.

**Continuidad:** [Apunte de prompting estructurado](#/c/construccion-agentes-ia-automatizacion/prompting-estructurado). No se han ejecutado estas solicitudes como parte de esta actualización; los resultados de la tabla son expectativas didácticas.

## Fuentes y alcance

- [https://docs.ollama.com/api/chat](https://docs.ollama.com/api/chat)
- [https://docs.ollama.com/capabilities/structured-outputs](https://docs.ollama.com/capabilities/structured-outputs)

*Cuaderno de Apuntes · Más allá de la clase · IA local · 05-12-2026. Base técnica: investigaciones Gemini fases 1 y 2; contraste documental de fuentes oficiales. Ejercicios propuestos, no evidencia de ejecución.*

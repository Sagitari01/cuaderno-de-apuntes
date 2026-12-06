# Ollama mediante API: una respuesta JSON para automatizar

**Nivel:** Intermedio · **Tecnología:** IA, Ollama, APIs, Postman

## El problema

Imagina que recibes mensajes de atención al usuario: «No puedo iniciar sesión» o «¿Dónde está mi pedido?». Quieres clasificarlos automáticamente sin enviarlos a una IA en la nube. Usaremos estos datos ficticios; no necesitas cuentas de clientes ni una base de datos.

## Antes de comenzar

Necesitas Ollama en ejecución y un modelo descargado (por ejemplo, qwen2.5:1.5b si cabe en tu equipo). Consulta [instalación de Ollama](#/recursos/ia-local-instalacion) y [conceptos de API y JSON](#/recursos/diccionario-inicial) si necesitas repasar.

Utiliza [Postman](https://www.postman.com/downloads/), una herramienta para enviar solicitudes HTTP. Una API permite intercambiar información entre programas; JSON organiza esa información en campos y valores.

## Enviar la solicitud

En Postman selecciona New → HTTP Request. Elige POST, escribe `http://localhost:11434/api/chat`, selecciona Body → raw → JSON y pega el siguiente contenido. Comprueba que Content-Type sea application/json.

```json
{
  "model": "qwen2.5:1.5b",
  "stream": false,
  "options": {"temperature": 0.1, "num_ctx": 4096},
  "messages": [
    {"role":"system","content":"Clasifica mensajes de atención al usuario. Categorías: acceso, pedido, otro. Si falta información, usa otro. No inventes datos. Resume el problema en una frase."},
    {"role":"user","content":"No puedo iniciar sesión en mi cuenta."}
  ],
  "format": {
    "type":"object",
    "properties":{
      "categoria":{"type":"string","enum":["acceso","pedido","otro"]},
      "resumen":{"type":"string"}
    },
    "required":["categoria","resumen"],
    "additionalProperties":false
  }
}
```

Pulsa Send. Busca message.content: contiene el JSON generado como texto. Una salida esperada sería:

```json
{"categoria":"acceso","resumen":"No puede iniciar sesión."}
```

El esquema define campos y valores permitidos; no garantiza que la clasificación sea correcta. Valida el contenido antes de tomar decisiones. Véase [Formato JSON y significado](#/recursos/groq-formato-validacion), cuyos principios también se aplican a modelos locales.

## Zero-shot y few-shot

Zero-shot significa solicitar una tarea sin ejemplos. Few-shot significa incluir algunos ejemplos de entrada y salida. Para comparar, conserva el modelo, contexto, temperatura y mensajes de prueba; añade ejemplos al mensaje del sistema, como «No recuerdo mi clave → acceso» y «¿Cuándo llega mi compra? → pedido».

| Mensaje de prueba | Categoría esperada |
|---|---|
| No puedo iniciar sesión en mi cuenta | acceso |
| ¿Dónde está mi pedido? | pedido |
| Necesito ayuda, pero no sé cómo explicarlo | otro |

Comprueba si el JSON se puede analizar, si cumple el esquema y si la categoría corresponde al mensaje. No conectes acciones reales hasta validar los resultados.

**Resultado esperado:** convertir texto libre en datos útiles para una automatización. Las salidas anteriores son ejemplos, no mediciones.

## Fuentes y alcance

- [https://docs.ollama.com/api/chat](https://docs.ollama.com/api/chat)
- [https://docs.ollama.com/capabilities/structured-outputs](https://docs.ollama.com/capabilities/structured-outputs)

*Cuaderno de Apuntes · Más allá de la clase · IA local · 05-12-2026. Ejercicios propuestos, no evidencia de ejecución.*

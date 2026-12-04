# Groq: separa formato JSON y significado

**Nivel:** Principiante · **Tecnología:** Groq, IA, Prompt Engineering

## El problema
Una respuesta puede tener JSON correcto pero tomar una decisión equivocada.

```json
{"intencion":"solicitar_prestamo","libro":null,"requiere_revision":false}
```

El texto es válido, pero falta el libro. La regla de negocio exige revisión.



<figure class="lamina-apunte"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/prompting-estructurado/diagrama-comparacion.webp" alt="Comparación de dos prompts con la misma entrada" loading="lazy" style="width:100%;height:auto"><figcaption>Comparación de dos prompts con la misma entrada · Imagen reutilizada del Cuaderno de Apuntes.</figcaption><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/prompting-estructurado/diagrama-comparacion.webp">Ampliar imagen</a></figure>



## Cómo mejorarlo

Define campos y tipos, indica qué hacer cuando falte información y añade ejemplos. En Groq, Structured Outputs con esquema y modo estricto está disponible solo para modelos compatibles; consulta su lista. El parser de n8n no equivale automáticamente a activar ese modo en la API.

Después aplica reglas independientes: sin título, no consultar disponibilidad. No autorices operaciones de escritura basándote solo en el modelo.

```ejercicio
Cambia requiere_revision a true y explica por qué el segundo JSON cumple la regla. Revisa el caso observado en el apunte de prompting.
```

[Comparación real V1/V2](#/c/construccion-agentes-ia-automatizacion/prompting-estructurado).

## Fuentes y alcance

- [Documentación o recurso](https://console.groq.com/docs/structured-outputs)
- [Documentación o recurso](https://console.groq.com/docs/models)

*Consulta documental: 4 de diciembre de 2026. Los ejercicios son propuestas con datos ficticios, no nuevas ejecuciones comprobadas. No se requiere una captura del participante.*

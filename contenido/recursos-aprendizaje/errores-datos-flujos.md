# Diagnóstico: JSON, datos ausentes y ejecuciones duplicadas

**Nivel:** Principiante · **Tecnología:** n8n, Make, JSON, IA

## Revisa el dato antes que la herramienta
| Síntoma | Verificación | Solución prudente |
|---|---|---|
| JSON inválido | Comas, comillas y llaves | Corrige una copia; vuelve a validar. |
| null o undefined | Salida del nodo anterior y ruta del campo | Define qué hacer cuando falte. |
| Evento duplicado | Identificador y registros de ejecución | Usa un identificador único y evita repetir efectos. |
| Consumo elevado | Historial, cantidad de items, módulos y llamadas | Filtra temprano, fija datos en desarrollo y limita volumen. |
| Ciclo infinito | Condición de salida y contador | Establece máximo de iteraciones y condición explícita. |
| IA fuera de formato | Comparar esquema y respuesta | Parser, validación de reglas y ruta de revisión. |

## Caso de estudio



<figure class="lamina-apunte"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/prompting-estructurado/diagrama-flujo-ia.webp" alt="La clasificación se verifica antes de consultar los datos" loading="lazy" style="width:100%;height:auto"><figcaption>La clasificación se verifica antes de consultar los datos · Imagen reutilizada del Cuaderno de Apuntes.</figcaption><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/prompting-estructurado/diagrama-flujo-ia.webp">Ampliar imagen</a></figure>



Si falta un título, responde pidiendo aclaración; no conviertas el valor null en una búsqueda sin restricciones. Si el flujo repite una operación, detén las pruebas que generan efectos reales y revisa el identificador del evento.

```ejercicio
Clasifica tres entradas: JSON mal formado, título nulo y evento repetido. Identifica una comprobación por cada caso.
```

## Fuentes y alcance

- [Documentación o recurso](https://docs.n8n.io/build/work-with-data/pin-and-mock-data/)
- [Documentación o recurso](https://help.make.com/filtering)
- [Documentación o recurso](https://console.groq.com/docs/structured-outputs)

*Consulta documental: 4 de diciembre de 2026. Los ejercicios son propuestas con datos ficticios, no nuevas ejecuciones comprobadas. No se requiere una captura del participante.*

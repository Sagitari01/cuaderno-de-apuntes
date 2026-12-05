# Make: ¿webhook o consulta programada?

**Nivel:** Principiante · **Tecnología:** Make, Webhooks

## El problema
Consultar un sistema cada cierto tiempo puede ser innecesario cuando este puede avisar por sí mismo.

| Modalidad | Ejemplo |
|---|---|
| Sondeo | Consultar cada 15 minutos si hay nuevas filas. |
| Webhook | Recibir el aviso de una solicitud cuando se crea. |

## Cómo elegir

Busca si la aplicación ofrece un disparador instantáneo. Si no existe, usa un intervalo razonable y procesa solo datos nuevos. Un webhook requiere una URL accesible desde el emisor; un webhook local no es accesible automáticamente desde Internet. En Make el disparador instantáneo puede ponerse en cola según su configuración.

**Mini práctica:** dibuja un formulario que envía una solicitud y otro flujo que consulta cada cierto tiempo. Elige el apropiado para recibir una alerta urgente.

**Precaución:** trata la URL como información sensible y verifica autenticación, duplicados y límites antes de producción.

## Fuentes y alcance

- [Documentación o recurso](https://help.make.com/webhooks)

*Consulta documental: 4 de diciembre de 2026. Los ejercicios son propuestas con datos ficticios, no nuevas ejecuciones comprobadas. No se requiere una captura del participante.*

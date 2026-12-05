# Ruta intermedia: automatiza con menos errores

**Nivel:** Intermedio · **Tecnología:** Make, n8n, PostgreSQL, Groq

## Antes de comenzar
Debes reconocer entradas, nodos, filtros y resultados. Tiempo orientativo de práctica: 4 a 6 horas, no duración de videos.

| Paso | Actividad | Evidencia de aprendizaje |
|---|---|---|
| 1 | [Filtros de Make](#/recursos/make-filtrar-antes) | Solo procesar registros pertinentes. |
| 2 | [Datos fijados](#/recursos/n8n-datos-fijados) | Repetir una prueba con la misma entrada. |
| 3 | [Eventos únicos](#/recursos/postgres-evitar-duplicados) | Evitar registros repetidos. |
| 4 | [JSON y significado](#/recursos/groq-formato-validacion) | Revisar salidas de IA. |
| 5 | [Errores de datos](#/recursos/errores-datos-flujos) | Explicar evidencia y corrección. |

**Proyecto sugerido:** clasificar solicitudes ficticias de una biblioteca y producir un registro validado. Puedes simular respuestas de IA sin consumir una API. Si usas Groq o Make, revisa cuotas y evita datos reales.


## Antes de avanzar: una prueba con datos ficticios

| Entrada | Resultado esperado | Qué observar |
|---|---|---|
| Solicitud con título | Validar y continuar | El título no se pierde. |
| Solicitud sin título | Pedir aclaración | No consultar ni inventar datos. |
| Evento repetido | No duplicar el registro | Identificador único y regla de repetición. |

No necesitas ejecutar una API para diseñar estos casos. Guarda la entrada y el resultado esperado, compara con la salida cuando practiques y anota una discrepancia.

[Volver a principiante](#/recursos/empieza-por-aqui) · [Continuar a avanzado](#/recursos/ruta-avanzada)

![Mapa de las tres etapas de aprendizaje](contenido/recursos-aprendizaje/imagenes/mapa-rutas.svg)

## Fuentes y alcance



*Consulta documental: 4 de diciembre de 2026. Los ejercicios son propuestas con datos ficticios, no nuevas ejecuciones comprobadas. No se requiere una captura del participante.*

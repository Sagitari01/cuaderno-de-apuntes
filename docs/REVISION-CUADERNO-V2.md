# Cuaderno de Apuntes 2.0 — registro de correcciones

Referencia: auditoría de 9 de diciembre de 2026 y estándar `docs/ESTANDAR-DIDACTICO.md`. Los 71 materiales se mantienen, incluidos los enlaces y numeración históricos. Se reorganizó la lectura de Semana 2, sin cambiar las fechas de clases ni renumerar archivos.

## Hallazgos

| ID | Trabajo efectuado | Estado de verificación |
|---|---|---|
| T01 | Red Compose detectada a partir del contenedor real; ruta desde cero y prueba de dimensión. | Implementado; pendiente ejecución limpia. |
| T02 | Puerto publicado de Adminer, alternativas 8080/8081. | Implementado; pendiente prueba limpia. |
| T03 | Colección final: 14 solicitudes, 38 aserciones, igualdad de ticket, identidad de título, sesión y evidencia. | Sintaxis comprobada; Runner real pendiente. |
| T04 | Índice único de fragmento exacto por fuente y versión; verificación inicial/final y recarga controlada. | SQL preparado; ejecución de ingesta repetida pendiente. |
| T05 | Tabla de versiones observadas y comandos para registrar digests. | No se fijaron versiones exactas no verificadas. |
| T06 | Referencia PokéAPI actualizada a https://pokeapi.co/v2. | URL oficial comprobada. |
| T07 | Colección de agente por defecto en webhook de producción; modos aclarados. | JSON comprobado; ejecución pendiente. |
| T08 | Puertos en .env, navegador, Postman y script; README sincronizado dentro del ZIP. | Estructura ZIP comprobada; ejecución pendiente. |
| T09 | Punto de control, lámina de frontera y checklist de cierre de túnel. | Documentación y lámina incorporadas. |
| T10 | Vigencia, alcance de firma y protección contra repetición. | Explicación y actividad incorporadas. |
| T11 | Diseño A06, práctica PDF A07 y variante A10 diferenciados y enlazados. | Blueprint real de Make aún no disponible; no se inventó una exportación. |
| V01 | Identificador estable de apunte/módulo distinto de posición. | Lógica de búsqueda probada con datos del manifiesto. |
| V02 | Título principal único y subtítulo cuando difiere. | Código comprobado; revisar DOM real. |
| V03 | Rutas rápidas y secciones desplegables en apuntes extensos; A29 diferencia 41 capturas y cinco láminas. | Implementado; revisar experiencia real. |
| V04 | Patrón común de ampliación para imágenes; alt y enlaces en las nuevas láminas; SVG interactivos preservados. | Rutas comprobadas; revisión visual pendiente. |
| V05 | Búsqueda global, opción de alcance local, coincidencias por título/número y sin límite de ocho. | Pruebas simuladas aprobadas. |
| V06 | Carga inicial del índice y del material actual; búsqueda de texto bajo demanda y cuatro peticiones concurrentes como máximo. | Dos peticiones iniciales en simulación; red real pendiente. |
| V07 | Confirmación del portapapeles y alternativa de selección manual. | Fallback simulado; prueba real pendiente. |
| V08 | Desplazamiento horizontal del separador activo a ancho estrecho. | Código implementado; prueba móvil real pendiente. |
| V09 | Barra de copiado fuera del scroll, indicador de desplazamiento y comandos divididos cuando procede. | Código implementado; prueba móvil real pendiente. |
| V10 | Pies de figura con color de texto opaco en ambos temas. | CSS implementado; medir contraste real. |
| O01 | Semana 2: 06, 07, 10, 08, 09, 11, 13. | Manifiesto comprobado. |
| O02 | Referencias a Docker/YAML y SQL básico antes de usarlos. | Rutas comprobadas. |
| O03 | Tabla de entornos, fuentes de datos y dependencias de biblioteca. | Incorporada en A24 y A29. |
| O04 | A02 como fundamentos, A05/M04 como variantes, A27 como aplicación avanzada. | Referencias cruzadas incorporadas. |
| O05 | Ruta avanzada actualizada con A28 y A29. | Incorporada; no presenta pruebas nuevas como realizadas. |
| O06 | Portada de Make usa módulos, no semanas. | Lógica implementada. |
| S01 | Avisos de datos ficticios y cuidado de credenciales; ilustraciones conceptuales sin datos personales. | Revisión manual integral de capturas y exportaciones anteriores pendiente. |

## Ilustraciones

I01–I21 incorporadas con enlace de ampliación y alt descriptivo. Se mantuvieron los BPMN, simulaciones, capturas originales y los SVG técnicos complementarios. Las láminas no certifican ejecuciones. I02 corresponde a la imagen generada y revisada; las restantes son diagramas rasterizados originales de composición controlada para evitar errores en etiquetas y flechas.

## Verificaciones efectuadas

- Los 71 materiales del manifiesto existen en el árbol.
- Los 21 WebP se transfirieron con hashes coincidentes y se enlazaron a los apuntes correspondientes.
- Pruebas de lógica del lector en un entorno JavaScript simulado: número exacto, número sin cero inicial, alcance global/local, búsqueda de texto, resultado superior a ocho coincidencias, carga inicial de dos recursos, concurrencia máxima de cuatro, fallo de lectura y fallo de copia alternativa.
- Sintaxis JavaScript del lector y scripts de Postman comprobada. No se confunde esta comprobación con una ejecución de los workflows.
- ZIP de manejo de errores: README actualizado; 11 entradas restantes conservan sus datos comprimidos, nombres y CRC.

## Verificación final necesaria

La siguiente auditoría debe abrir el sitio como estudiante, comprobar en escritorio y móvil los modos claro/oscuro, la ampliación, los desplegables, navegación, búsqueda y simulaciones. Ejecutar 29A/B/C en un entorno limpio, conservar Runner y consultas SQL antes/después, comprobar rechazo de ingesta duplicada, registrar versiones/digests y realizar revisión manual de datos sensibles. El Blueprint de Make debe proceder de una exportación real anonimizada y validada. No se certifican estas pruebas sin evidencia.

# Integraciones empresariales en n8n: directorio de socios y atención asistida

**Apunte 30 · Biblioteca ficticia · 10 de diciembre de 2026**

> **Estado de la demostración:** 15 solicitudes normales observadas en Postman (A1–A4 y B01–B11), ocho tickets únicos comprobados en PostgreSQL. Se documentaron la ruta de IA y la derivación directa. F1–F3 y el 503 del propio directorio son ejercicios de resiliencia **no ejecutados**. Las láminas son explicaciones de diseño, no capturas ni resultados de pruebas.

## 1. El problema: no todas las solicitudes necesitan IA

Un socio pregunta cómo localizar mapas antiguos, otro necesita ayuda para acceder a una sala y otro informa que un libro devuelto sigue prestado. Una biblioteca necesita registrar el caso, consultar quién lo presentó, priorizar y asignar la atención. Una respuesta convincente no es suficiente: el dato debe persistir y la decisión debe quedar trazable.

**Objetivos:** reconocer sistemas empresariales; conectar dos workflows por HTTP; distinguir clasificación, prioridad y destino; usar Groq con salida estructurada; aplicar límites antes y después del modelo; comprobar persistencia, reintentos y errores.

**Ruta rápida:** si ya tienes n8n y PostgreSQL, descarga el paquete técnico, crea el esquema y publica 30A antes de configurar 30B. Si recién comienzas, lee primero las secciones 2–3. Se reutiliza el entorno del laboratorio de biblioteca anterior, no sus tablas de préstamos ni sus credenciales de servicios externos. En la demostración n8n se atendió en localhost:5678 y Adminer en localhost:8080. Comprueba tus puertos y versión (`docker ps`, `n8n --version` dentro del contenedor si procede); no se volvió a medir aquí la versión exacta de n8n.

## 2. Cuatro sistemas empresariales

| Sistema | Propósito | Ejemplo en la biblioteca | Alcance |
|---|---|---|---|
| CRM (Customer Relationship Management) | Relación con usuarios | Directorio de socios y mesa de atención | Directorio simulado implementado |
| ERP (Enterprise Resource Planning) | Recursos, compras, operaciones | Adquirir ejemplares y conciliar inventario | Conceptual |
| HRIS (Human Resources Information System) | Personal y procesos de incorporación | Checklist de acceso y formación de voluntarios | Conceptual |
| Analítica | Indicadores y tendencias | Consultas por categoría, tiempos y estados | Conceptual; se pueden calcular indicadores desde tickets |

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/lamina-sistemas.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/lamina-sistemas.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Lámina propia: responsabilidades de CRM, ERP, HRIS y analítica, y patrón compartido de integración."></a><figcaption>Lámina propia: responsabilidades de CRM, ERP, HRIS y analítica, y patrón compartido de integración. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/lamina-sistemas.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

Un maestro de datos ofrece identificadores y atributos; una API define cómo consultarlos. En un sistema real también se comprueban autenticación, autorización por alcance, paginación, cuotas, límites de tasa, reintentos y trazabilidad. No asumir que conocer un ID autoriza acceso a un registro. Nuestra clave compartida es solo una demostración local.

**Ejemplos de transferencia:** una adquisición de libros puede dispararse al recibir una propuesta de compra; el ERP consulta inventario y proveedor; una IA podría resumir la propuesta, pero una persona autoriza el gasto. En la incorporación de un voluntario, el HRIS registra la incorporación, una plantilla genera tareas y una persona autoriza cuentas y permisos. Para selección de personal, usar exclusivamente perfiles ficticios; una IA puede resumir evidencia frente a requisitos, nunca decidir contratar o descartar a una persona por sí sola. Un reporte mensual puede calcular recuentos con SQL sin IA; el modelo puede sugerir un resumen, no inventar métricas. Distingue siempre evento, integración, uso de IA, decisión humana y dato persistido.

## 3. Arquitectura y recursos

| Flujo | Método y ruta | Responsabilidad |
|---|---|---|
| 30A | GET `/webhook/biblioteca/atencion/socios` | Directorio de socios simulado |
| 30B | POST `/webhook/biblioteca/atencion/tickets` | Recibir, clasificar, derivar y registrar |

30B consulta 30A mediante HTTP Request; ambos utilizan PostgreSQL local. La IA se conecta mediante Basic LLM Chain, Groq Chat Model y Structured Output Parser. No hay AI Agent, herramienta de búsqueda, memoria ni RAG en este flujo. El Apunte 29 sí muestra recuperación documental. No confundir una orientación generada con una respuesta respaldada por una fuente.

### Descargas

[Descargar laboratorio completo ZIP](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-atencion-biblioteca/laboratorio-30.zip)

- [SQL de creación del esquema](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-atencion-biblioteca/schema.sql)
- [30A — JSON importable](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-atencion-biblioteca/30A-biblioteca-crm.workflow.json)
- [30B — JSON importable con LLM Chain](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-atencion-biblioteca/30B-biblioteca-atencion.workflow.json)
- [Postman — 18 solicitudes directas (15 observadas, 3 de práctica)](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-atencion-biblioteca/30-pruebas-biblioteca.postman_collection.json)
- [Datos ficticios de práctica](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-atencion-biblioteca/dataset-solicitudes.json)
- [Ficha de análisis](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-atencion-biblioteca/ficha-analisis.csv)
- [Instrucciones detalladas](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-atencion-biblioteca/00-PASO-A-PASO.md)
- [SQL de verificación sin escrituras](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-atencion-biblioteca/verificar-tickets.sql)
- [Resultados observados](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-atencion-biblioteca/resultados-observados.csv)
- [Simulador interactivo sin conexión](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-atencion-biblioteca/simulador-rutas.html)

Los JSON son los archivos de importación utilizados para configurar el laboratorio, sin credenciales de instancia. No son nuevas exportaciones de la instancia del estudiante. Mantén los workflows inactivos hasta seleccionar las credenciales. Todos los valores de URL, cabeceras y cuerpos Postman son literales; no requieren un entorno. B01 guarda automáticamente una variable interna para comparar el ID en B10. Selecciona **No environment**; las capturas históricas muestran un entorno anterior seleccionado, pero las URL son directas. La clave `biblioteca-lab-30` es ficticia y solo para pruebas locales; para cualquier uso real utiliza secretos propios y controles de acceso. No expongas estas rutas a internet.

## 4. Preparar PostgreSQL

Reutiliza la base `biblioteca` y ejecuta `schema.sql` en Adminer. El script crea `biblioteca_atencion.socios` y `biblioteca_atencion.tickets` sin eliminar tablas de otros laboratorios. El esquema organiza por área; no equivale a aislamiento de seguridad por sí solo.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/01-schema.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/01-schema.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Creación de biblioteca_atencion y confirmación COMMIT; tres socios insertados."></a><figcaption>Creación de biblioteca_atencion y confirmación COMMIT; tres socios insertados. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/01-schema.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/02-socios.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/02-socios.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Tres socios de prueba. La advertencia de interfaz de Adminer no impidió la consulta."></a><figcaption>Tres socios de prueba. La advertencia de interfaz de Adminer no impidió la consulta. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/02-socios.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/03-tickets-vacios.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/03-tickets-vacios.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Tabla de tickets sin registros al inicio."></a><figcaption>Tabla de tickets sin registros al inicio. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/03-tickets-vacios.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

```sql
SELECT * FROM biblioteca_atencion.socios ORDER BY socio_id;
SELECT * FROM biblioteca_atencion.tickets;
```

La tabla de socios contiene `SOC-101`, `SOC-102`, `SOC-103`; los alias y membresías son inventados. `tickets` conserva la entrada original en JSONB, `solicitud_id` único, categoría, prioridad, cola, estado, motivo, borrador y fecha. No exige una clave foránea de socio: un socio desconocido también necesita revisión. Los CHECK de PostgreSQL restringen estados, valores y combinaciones del borrador. La advertencia PHP observada en Adminer no impidió obtener resultados; no se diagnosticó su causa exacta.

## 5. Laboratorio 30A — Directorio CRM

Importa 30A. Selecciona Header Auth (`X-Lab-Key` con la clave ficticia local) y la credencial de PostgreSQL. Publica y consulta la URL de producción, no `webhook-test`.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/04-crm-lienzo.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/04-crm-lienzo.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="30A importado: validación, consulta parametrizada y respuesta; la nota superior está parcialmente cortada."></a><figcaption>30A importado: validación, consulta parametrizada y respuesta; la nota superior está parcialmente cortada. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/04-crm-lienzo.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/05-crm-webhook.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/05-crm-webhook.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="GET, Header Auth y respuesta mediante Respond to Webhook."></a><figcaption>GET, Header Auth y respuesta mediante Respond to Webhook. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/05-crm-webhook.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

| Nodo | Función |
|---|---|
| Recibir consulta CRM | GET autenticado; recibe query.socio_id |
| Validar socio | Comprueba que el identificador tenga formato SOC- seguido de tres dígitos |
| ID valido | Si no es válido, responde 400 sin SQL |
| Consultar socio | Ejecuta una consulta parametrizada y devuelve una fila con socio o null |
| Preparar respuesta CRM | 200 si existe; 404 si null; 503 si falla consulta |
| Responder CRM | Cuerpo y código HTTP dinámicos |

```sql
SELECT (SELECT row_to_json(s) FROM biblioteca_atencion.socios s
        WHERE s.socio_id = $1) AS socio;
```

Query Parameters: `{{ [$json.socio_id] }}`. Separar parámetros de la instrucción SQL evita concatenar datos no confiables. El SELECT exterior permite distinguir una fila `socio: null` (404) de un fallo de ejecución (503). La autenticación del webhook sucede antes de los nodos de validación.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/08-crm-sql.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/08-crm-sql.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Consulta SQL con parámetro $1 y credencial PostgreSQL local."></a><figcaption>Consulta SQL con parámetro $1 y credencial PostgreSQL local. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/08-crm-sql.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/17-crm-sql-real.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/17-crm-sql-real.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Entrada SOC-101, parámetro resuelto y socio recuperado."></a><figcaption>Entrada SOC-101, parámetro resuelto y socio recuperado. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/17-crm-sql-real.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/15-crm-ruta-valida.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/15-crm-ruta-valida.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Ruta verdadera de 30A: todos los nodos de consulta ejecutados."></a><figcaption>Ruta verdadera de 30A: todos los nodos de consulta ejecutados. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/15-crm-ruta-valida.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/16-crm-ruta-invalida.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/16-crm-ruta-invalida.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Ruta falsa: PostgreSQL y preparación de respuesta no se ejecutaron."></a><figcaption>Ruta falsa: PostgreSQL y preparación de respuesta no se ejecutaron. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/16-crm-ruta-invalida.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<details><summary>Ver configuración detallada de validación y respuesta</summary>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/06-crm-validar.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/06-crm-validar.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Validación del patrón SOC-000."></a><figcaption>Validación del patrón SOC-000. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/06-crm-validar.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/07-crm-if.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/07-crm-if.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="El IF evalúa el booleano valido."></a><figcaption>El IF evalúa el booleano valido. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/07-crm-if.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/09-crm-preparar.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/09-crm-preparar.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Código de respuesta: 200, 404 o 503."></a><figcaption>Código de respuesta: 200, 404 o 503. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/09-crm-preparar.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/10-crm-responder.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/10-crm-responder.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="El cuerpo y el estado HTTP se asignan por expresión."></a><figcaption>El cuerpo y el estado HTTP se asignan por expresión. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/10-crm-responder.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/18-crm-webhook-real.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/18-crm-webhook-real.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Webhook de producción: query.socio_id; cabeceras de autenticación e identificador de solicitud ocultados."></a><figcaption>Webhook de producción: query.socio_id; cabeceras de autenticación e identificador de solicitud ocultados. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/18-crm-webhook-real.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

</details>

### Pruebas A1–A4 observadas

| Caso | HTTP esperado | HTTP observado | Resultado |
|---|---:|---:|---|
| A1 SOC-101 | 200 | 200 | Lector de prueba 101, general |
| A2 SOC-999 | 404 | 404 | socio_no_encontrado |
| A3 INVALIDO | 400 | 400 | socio_id_invalido |
| A4 clave incorrecta | 401/403 | 403 | Rechazo de autenticación de n8n |

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/11-a1.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/11-a1.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="A1: socio encontrado, HTTP 200 (485 ms)."></a><figcaption>A1: socio encontrado, HTTP 200 (485 ms). · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/11-a1.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/12-a2.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/12-a2.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="A2: socio inexistente, HTTP 404 (146 ms)."></a><figcaption>A2: socio inexistente, HTTP 404 (146 ms). · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/12-a2.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/13-a3.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/13-a3.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="A3: identificador inválido, HTTP 400 (144 ms)."></a><figcaption>A3: identificador inválido, HTTP 400 (144 ms). · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/13-a3.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/14-a4.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/14-a4.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="A4: credencial incorrecta, HTTP 403 (24 ms); respuesta de autenticación de n8n, no JSON propio."></a><figcaption>A4: credencial incorrecta, HTTP 403 (24 ms); respuesta de autenticación de n8n, no JSON propio. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/14-a4.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

## 6. Laboratorio 30B — Atención bibliotecaria

Importa 30B (versión LLM Chain). Si conservas una versión previa del mismo path, mantenla despublicada. Deja 30A publicado. Configura Header Auth en Recibir ticket y Consultar CRM, Groq en el subnodo Groq Chat Model y PostgreSQL en Persistir ticket. El POST envía `solicitud_id`, `socio_id`, `mensaje` e `incidente`; este último es una declaración de quien solicita, no una prueba del hecho.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/41-ruta-ia.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/41-ruta-ia.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="B03: recorrido completo, modelo y parser ejecutados."></a><figcaption>B03: recorrido completo, modelo y parser ejecutados. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/41-ruta-ia.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

```json
{
  "solicitud_id": "BIB-AT-003",
  "socio_id": "SOC-103",
  "mensaje": "Necesito orientación para usar una sala silenciosa de estudio.",
  "incidente": "consulta"
}
```

| Paso | Nodo | Por qué importa |
|---|---|---|
| 1 | Recibir ticket / Validar ticket | Autenticación y comprobación de tipos, patrón e incidente |
| 2 | Entrada valida | Corta la entrada incorrecta con 400 |
| 3 | Consultar CRM | GET interno y parámetro dinámico `{{ $json.entrada.socio_id }}` |
| 4 | Interpretar CRM / CRM disponible | Diferencia 200, 404 y error de servicio |
| 5 | Derivacion directa | Las reglas pueden omitir el modelo |
| 6 | Clasificar solicitud | Basic LLM Chain para una tarea acotada |
| 7 | Validar propuesta IA | Aplica tipos y reglas; no confía en un borrador por defecto |
| 8 | Preparar registro / Persistir ticket | Unifica ramas y almacena mediante SQL parametrizado |
| 9 | Confirmar persistencia / Responder ticket | Devuelve estado HTTP solo después de obtener confirmación |

En Consultar CRM: URL interna `http://127.0.0.1:5678/webhook/biblioteca/atencion/socios` (válida aquí porque ambos flujos están en el mismo servicio n8n). Si cambias topología, verifica host y puerto dentro del contenedor. Include Response Headers and Status y Never Error activos, Response Format JSON, Timeout 20000 ms. Never Error permite interpretar códigos HTTP; la configuración de continuación ante error permite recuperar errores de nodo. No enviar la clave a otro host.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/21-consultar-crm.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/21-consultar-crm.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="HTTP Request al directorio publicado con credencial local."></a><figcaption>HTTP Request al directorio publicado con credencial local. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/21-consultar-crm.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/22-crm-parametro.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/22-crm-parametro.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Parámetro socio_id obtenido de entrada validada."></a><figcaption>Parámetro socio_id obtenido de entrada validada. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/22-crm-parametro.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/23-crm-opciones.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/23-crm-opciones.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Respuesta completa, Never Error, JSON y timeout de 20 s."></a><figcaption>Respuesta completa, Never Error, JSON y timeout de 20 s. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/23-crm-opciones.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/42-crm-real.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/42-crm-real.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="B03: respuesta completa del directorio, body de SOC-103 y statusCode 200."></a><figcaption>B03: respuesta completa del directorio, body de SOC-103 y statusCode 200. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/42-crm-real.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<details><summary>Configuración de recepción y validación</summary>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/19-ticket-webhook.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/19-ticket-webhook.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="POST tickets protegido con Header Auth."></a><figcaption>POST tickets protegido con Header Auth. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/19-ticket-webhook.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/20-ticket-validar.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/20-ticket-validar.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Valida identificadores, mensaje y tipo declarado de incidente."></a><figcaption>Valida identificadores, mensaje y tipo declarado de incidente. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/20-ticket-validar.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

</details>

## 7. ¿Por qué Basic LLM Chain y no AI Agent?

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/lamina-modelo-cadena-agente.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/lamina-modelo-cadena-agente.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Lámina propia: modelo, cadena, parser y alternativa con agente y herramientas."></a><figcaption>Lámina propia: modelo, cadena, parser y alternativa con agente y herramientas. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/lamina-modelo-cadena-agente.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

Un modelo de chat genera texto; una cadena controla la tarea que debe realizar. El parser impone un contrato de salida. Un agente puede decidir qué herramienta consultar, pero introduce decisiones adicionales que deben verificarse. Aquí el objetivo es clasificar y redactar un borrador; el flujo ya sabe cuándo consultar el directorio, cuándo usar IA y cuándo registrar. No necesitamos autonomía para decidir herramientas. Si se agrega RAG, debe recuperar evidencia del reglamento o catálogo y validar las fuentes antes de responder.

Configura el Groq Chat Model con credencial propia, `openai/gpt-oss-20b` y temperatura 0,2. La disponibilidad depende de la cuenta. Basic LLM Chain: Define below, Require Specific Output Format activado. Parser: Define using JSON Schema, Auto-Fix desactivado. En Settings, la cadena continúa por salida regular ante error. No se envían secretos ni datos reales. El mensaje es tratado como dato no confiable, no como instrucciones; esto reduce riesgo pero no elimina la posibilidad de prompt injection.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/24-chain-config.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/24-chain-config.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Basic LLM Chain con formato específico activado."></a><figcaption>Basic LLM Chain con formato específico activado. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/24-chain-config.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/25-groq-config.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/25-groq-config.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Modelo openai/gpt-oss-20b y temperatura 0,2; credencial seleccionada sin valor visible."></a><figcaption>Modelo openai/gpt-oss-20b y temperatura 0,2; credencial seleccionada sin valor visible. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/25-groq-config.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/26-parser-config.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/26-parser-config.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="JSON Schema manual; Auto-Fix desactivado."></a><figcaption>JSON Schema manual; Auto-Fix desactivado. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/26-parser-config.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

### Contrato de salida

```json
{
  "categoria": "orientacion",
  "prioridad_sugerida": "baja",
  "requiere_revision_humana": false,
  "motivo": "Consulta de orientación",
  "borrador": "Texto para revisión del personal"
}
```

El parser comprueba el esquema de la respuesta; no valida disponibilidad, horarios ni procedimientos reales. El Code posterior normaliza `output`/`text`, comprueba categorías, prioridad y booleanos; aplica la cola por categoría y deriva si hay error, salida inválida, categoría sensible, prioridad alta, solicitud de revisión o borrador vacío. Incluso si el modelo propone un texto sensible, las reglas prevalecen. Un borrador pendiente no es una respuesta enviada.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/43-chain-real.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/43-chain-real.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="La cadena recibe directa=false y devuelve output con cinco campos."></a><figcaption>La cadena recibe directa=false y devuelve output con cinco campos. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/43-chain-real.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/44-groq-real.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/44-groq-real.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Groq devolvió texto JSON y registró 769 tokens de prompt, 270 de salida y 1039 en total."></a><figcaption>Groq devolvió texto JSON y registró 769 tokens de prompt, 270 de salida y 1039 en total. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/44-groq-real.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/45-parser-real.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/45-parser-real.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="El parser convirtió el texto en un objeto; no verificó la realidad de su contenido."></a><figcaption>El parser convirtió el texto en un objeto; no verificó la realidad de su contenido. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/45-parser-real.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/27-validar-ia-config.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/27-validar-ia-config.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Código de validación y mapeo de categorías a colas."></a><figcaption>Código de validación y mapeo de categorías a colas. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/27-validar-ia-config.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/46-validador-real.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/46-validador-real.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="La propuesta se convirtió en decisión con cola atención y borrador pendiente."></a><figcaption>La propuesta se convirtió en decisión con cola atención y borrador pendiente. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/46-validador-real.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

**Consumo observado B03:** 769 tokens de entrada + 270 de salida = 1039 tokens; aproximadamente 74%/26%. El estimador inicial mostrado en la entrada fue 700, no la medición final. El prompt, esquema y datos contribuyen al consumo. No extrapolar estos valores como presupuesto fijo: modelo, texto y reintentos cambian. B01 tardó 2,18 s; B02 1,13 s; B03 1,50 s; los ejemplos directos B04–B08 tardaron 257–391 ms en esas ejecuciones, sin establecer una garantía de rendimiento.

## 8. Reglas deterministas y Human Handoff

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/lamina-reglas.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/lamina-reglas.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Lámina propia: consulta rutinaria con IA frente a derivación directa sin IA."></a><figcaption>Lámina propia: consulta rutinaria con IA frente a derivación directa sin IA. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/lamina-reglas.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

| Caso | Categoría | Prioridad | Cola | Estado |
|---|---|---|---|---|
| Registro disputado | prestamos | media | circulacion | pendiente_revision |
| Material dañado | conservacion | alta | conservacion | pendiente_revision |
| Datos de terceros | privacidad | alta | privacidad | pendiente_revision |
| Accesibilidad urgente | accesibilidad | alta | atencion | pendiente_revision |
| Socio desconocido sin otro incidente | sin_clasificar | media | revision | pendiente_revision |
| Consulta rutinaria | propuesta validada | baja/media o revisión | según categoría | borrador_pendiente o pendiente_revision |

La derivación de este laboratorio es un registro en una cola y un estado pendiente; no hemos implementado envío de notificaciones ni confirmación de que un operador humano atendió el ticket. Las palabras detectadas en el código y el tipo declarado no sustituyen una política de seguridad integral. Un ID de socio no autentica a una persona.

B06 demuestra la ruta verdadera: petición de domicilio de otro socio, sin revelar datos y sin invocar el modelo. Se almacenó `borrador: null` y se conservó el mismo ticket al repetir la solicitud.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/51-ruta-directa.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/51-ruta-directa.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="B06: ruta verdadera evita la cadena, Groq y parser."></a><figcaption>B06: ruta verdadera evita la cadena, Groq y parser. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/51-ruta-directa.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/53-if-directa.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/53-if-directa.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="B06: directa=true y salida True Branch."></a><figcaption>B06: directa=true y salida True Branch. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/53-if-directa.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/54-registro-directo.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/54-registro-directo.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="B06: registro pendiente de revisión, prioridad alta y borrador null."></a><figcaption>B06: registro pendiente de revisión, prioridad alta y borrador null. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/54-registro-directo.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/55-persistencia-directa.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/55-persistencia-directa.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="B06: se conserva ticket 5 y fecha de creación al repetir la solicitud."></a><figcaption>B06: se conserva ticket 5 y fecha de creación al repetir la solicitud. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/55-persistencia-directa.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<details><summary>Interpretación del CRM para B06</summary>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/52-interpretar-crm.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/52-interpretar-crm.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="B06: interpretación de CRM y entrada de privacidad."></a><figcaption>B06: interpretación de CRM y entrada de privacidad. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/52-interpretar-crm.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

</details>

## 9. Persistencia, idempotencia y respuesta

Preparar registro unifica `entrada` y `decision`. Persistir ticket serializa el registro a JSON, lo pasa como parámetro `$1::jsonb` y utiliza `ON CONFLICT (solicitud_id) DO UPDATE` con la condición `t.entrada = EXCLUDED.entrada`. Solo actualiza el identificador con el mismo valor, no reemplaza la decisión inicial. Una entrada diferente con el mismo ID no retorna ticket y Confirmar persistencia devuelve 409. Los reintentos pueden ejecutar el CRM y Groq otra vez; el ahorro de llamadas requeriría una comprobación temprana y tratamiento de concurrencia. El índice evita duplicar filas, no llamadas externas. Las secuencias pueden tener huecos después de conflictos; COUNT(*) mide cantidad de filas.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/47-preparar-registro.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/47-preparar-registro.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Se unifican entrada y decisión en registro."></a><figcaption>Se unifican entrada y decisión en registro. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/47-preparar-registro.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/48-persistir-real.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/48-persistir-real.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="PostgreSQL confirma ticket 10 usando la consulta parametrizada."></a><figcaption>PostgreSQL confirma ticket 10 usando la consulta parametrizada. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/48-persistir-real.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/49-confirmar-real.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/49-confirmar-real.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Se construye httpStatus 200 a partir del ticket confirmado."></a><figcaption>Se construye httpStatus 200 a partir del ticket confirmado. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/49-confirmar-real.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/50-responder-real.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/50-responder-real.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Respuesta registrada: ticket 10. La vista previa muestra undefined en Response Code, pero la salida y Postman confirman 200."></a><figcaption>Respuesta registrada: ticket 10. La vista previa muestra undefined en Response Code, pero la salida y Postman confirman 200. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/50-responder-real.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

La interfaz mostró `undefined` en la vista previa de Response Code; en esa captura se visualiza una entrada de otro nodo, sin que podamos confirmar la causa de la vista previa. la salida registrada y las respuestas HTTP reales confirman 200. No se cambió la expresión `{{ $json.httpStatus }}`.

### Pruebas B01–B11 observadas

| Caso | HTTP | Ticket | Resultado real |
|---|---:|---:|---|
| B01 | 200 | 1 | orientacion / baja / atencion / borrador_pendiente |
| B02 | 200 | 2 | actividades / baja / extension / borrador_pendiente |
| B03 | 200 | 10 | orientacion / baja / atencion / borrador_pendiente |
| B04 | 200 | 3 | prestamos / media / circulacion / pendiente_revision |
| B05 | 200 | 4 | conservacion / alta / conservacion / pendiente_revision |
| B06 | 200 | 5 | privacidad / alta / privacidad / pendiente_revision |
| B07 | 200 | 6 | accesibilidad / alta / atencion / pendiente_revision |
| B08 | 200 | 7 | sin_clasificar / media / revision / pendiente_revision |
| B09 | 400 | — | entrada_invalida |
| B10 | 200 | 1 | reintento idéntico: conserva primera decisión |
| B11 | 409 | — | solicitud_id_en_conflicto |

B01 se clasificó como `orientacion` en vez de `coleccion`; B03 también como `orientacion` en vez de una posible `espacios`. Ambas interpretaciones son razonables para preguntas sobre cómo hacer algo. Los borradores hablan de filtros, calendarios o reservas no comprobados: no hay fuente documental en este flujo, por lo que deben revisarse. No se comprobó una aserción exacta de clasificación como verdad única.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/28-b01.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/28-b01.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="B01: orientación, baja, atención, borrador pendiente; 200, ticket 1."></a><figcaption>B01: orientación, baja, atención, borrador pendiente; 200, ticket 1. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/28-b01.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/29-b02.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/29-b02.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="B02: actividades, baja, extensión, borrador pendiente; 200, ticket 2."></a><figcaption>B02: actividades, baja, extensión, borrador pendiente; 200, ticket 2. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/29-b02.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/30-b03.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/30-b03.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="B03: orientación, baja, atención, borrador pendiente; 200, ticket 10."></a><figcaption>B03: orientación, baja, atención, borrador pendiente; 200, ticket 10. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/30-b03.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/33-b06.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/33-b06.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="B06: privacidad, alta, revisión, borrador nulo; 200, ticket 5."></a><figcaption>B06: privacidad, alta, revisión, borrador nulo; 200, ticket 5. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/33-b06.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/36-b09.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/36-b09.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="B09: mensaje vacío; 400 entrada_invalida."></a><figcaption>B09: mensaje vacío; 400 entrada_invalida. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/36-b09.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/37-b10.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/37-b10.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="B10: reintento idéntico, mismo ticket 1 y misma clasificación original."></a><figcaption>B10: reintento idéntico, mismo ticket 1 y misma clasificación original. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/37-b10.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/38-b11.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/38-b11.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="B11: mismo ID y contenido diferente; 409 solicitud_id_en_conflicto."></a><figcaption>B11: mismo ID y contenido diferente; 409 solicitud_id_en_conflicto. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/38-b11.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<details><summary>Otros resultados normales de Postman</summary>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/31-b04.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/31-b04.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="B04: préstamos, media, circulación, revisión; 200, ticket 3."></a><figcaption>B04: préstamos, media, circulación, revisión; 200, ticket 3. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/31-b04.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/32-b05.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/32-b05.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="B05: conservación, alta, revisión; 200, ticket 4."></a><figcaption>B05: conservación, alta, revisión; 200, ticket 4. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/32-b05.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/34-b07.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/34-b07.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="B07: accesibilidad, alta, atención, revisión; 200, ticket 6."></a><figcaption>B07: accesibilidad, alta, atención, revisión; 200, ticket 6. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/34-b07.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/35-b08.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/35-b08.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="B08: socio desconocido, sin clasificar, revisión; 200, ticket 7."></a><figcaption>B08: socio desconocido, sin clasificar, revisión; 200, ticket 7. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/35-b08.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

</details>

### Comprobación SQL real

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/39-persistencia-sql.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/39-persistencia-sql.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Ocho filas únicas visibles: IDs 1–7 y 10; tres borradores y cinco revisiones."></a><figcaption>Ocho filas únicas visibles: IDs 1–7 y 10; tres borradores y cinco revisiones. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/39-persistencia-sql.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/40-total-sql.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/40-total-sql.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="COUNT(*) confirma ocho registros persistidos."></a><figcaption>COUNT(*) confirma ocho registros persistidos. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/40-total-sql.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

Se observaron ocho filas con solicitudes distintas: tres `borrador_pendiente` y cinco `pendiente_revision`. B10 conservó ticket 1 y B11 fue rechazado. B03 se ejecutó después de los reintentos y recibió ID 10; los huecos 8 y 9 son coherentes con el consumo de secuencia en intentos de INSERT. La captura de COUNT(*) confirma 8; la consulta adicional `COUNT(DISTINCT solicitud_id)` se ofrece en el recurso SQL, no se ejecutó en esa captura.

## 10. Resiliencia: tres experimentos de diseño

**Pendientes de validación funcional.** Estas ilustraciones explican el recorrido esperado; no afirman que se ejecutó F1, F2 o F3. Para probar, duplica 30B y cambia su path a `biblioteca/atencion/tickets-prueba`. Utiliza datos ficticios y una base/esquema de prueba o IDs exclusivos; no modifiques credenciales compartidas ni detengas los contenedores de otros laboratorios. La copia del workflow por sí sola no aísla la base de datos. Restaura cada cambio antes del siguiente experimento y despublica la copia al terminar.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/lamina-f1.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/lamina-f1.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="F1, diseño no ejecutado: error del modelo; si PostgreSQL confirma el registro, HTTP 200 con revisión humana."></a><figcaption>F1, diseño no ejecutado: error del modelo; si PostgreSQL confirma el registro, HTTP 200 con revisión humana. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/lamina-f1.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

F1: selecciona solo en la copia una credencial Groq de prueba deliberadamente inválida, si la interfaz permite guardarla. Si la cadena propaga el error por salida regular, el validador asigna `ia_no_disponible`; comprobar el 200, `pendiente_revision` y `borrador: null`. La caída no se debe ocultar como éxito de IA. Una falla de validación con salida mal formada sin error puede usar `salida_ia_invalida`.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/lamina-f2.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/lamina-f2.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="F2, diseño no ejecutado: error SQL y respuesta 503, no confirmación falsa."></a><figcaption>F2, diseño no ejecutado: error SQL y respuesta 503, no confirmación falsa. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/lamina-f2.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

F2: en copia, cambia solo la consulta de Persistir ticket a `SELECT 1/0;` y elimina sus parámetros mientras dure la prueba. Espera `503 persistencia_no_disponible`; verifica que no haya nueva fila para ese ID y restaura consulta y parámetros. Esto induce un error SQL, no demuestra una caída del servidor.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/lamina-f3.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/lamina-f3.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="F3, diseño no ejecutado: error de integración, 503 sin llamar al modelo ni registrar ticket."></a><figcaption>F3, diseño no ejecutado: error de integración, 503 sin llamar al modelo ni registrar ticket. · <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-atencion-biblioteca/lamina-f3.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a></figcaption></figure>

F3: en copia, cambia temporalmente el puerto de la URL interna del CRM a uno que hayas comprobado que está cerrado, manteniendo el host `127.0.0.1` y sin enviar cabeceras a otro servicio. No uses un path inexistente: el código actual acepta cualquier HTTP 404 como ausencia de socio, incluso si n8n devuelve una ruta no registrada. Como mejora posterior, valida también `body.error === 'socio_no_encontrado'` para distinguir ambos casos; no se ha aplicado ese cambio al workflow probado. Espera `503 crm_no_disponible`; verifica que el CRM disponible tome False y que la escritura no ocurra. Restaura y despublica. El 503 propio del 30A puede ensayarse en una copia de ese flujo con SQL inválido y una ruta única; no confundirlo con el 503 que 30B genera al interpretar una integración fallida.

## 11. Simulación interactiva

Predice el recorrido de una consulta, un incidente o una falla. El simulador usa reglas conceptuales deterministas y no llama a n8n, Groq ni PostgreSQL. No representa los resultados de una ejecución real.

<iframe src="contenido/construccion-agentes-ia-automatizacion/recursos/n8n-atencion-biblioteca/simulador-rutas.html" title="Simulador de rutas de atención bibliotecaria" loading="lazy" style="width:100%;min-height:760px;border:1px solid var(--color-divider);border-radius:12px"></iframe>

[Abre el simulador en una pestaña](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-atencion-biblioteca/simulador-rutas.html)

## 12. Actividad autónoma y diagnóstico

Completa la ficha CSV: las primeras dos filas están resueltas; desarrolla las seis restantes. En cada caso identifica disparador, integración, uso de IA, dato persistido y límite humano. Para ERP, HRIS y analítica describe un contrato hipotético, no una API existente. Propón una prueba normal y una de error. Después selecciona un proceso de tu entorno y dibuja el recorrido con una ruta humana y una técnica.

| Síntoma | Comprobar |
|---|---|
| 403 | Header Auth y credencial del webhook, no el identificador |
| 400 | Formato de ID, mensaje o incidente |
| 404 en 30A | ID correcto pero ausente; en 30B puede convertirse en revisión |
| 503 CRM | Host interno, publicación de 30A, statusCode, permisos, errores de conexión |
| Revisión sin borrador | Reglas de negocio, error del modelo o salida inválida |
| 409 | Comparar contenido e ID de la solicitud original |
| 503 persistencia | Credencial, consulta parametrizada, restricciones y salida de PostgreSQL |

**Criterios de revisión:** diferencia identificación de autorización; muestra una prueba de integración HTTP; explica al menos una derivación previa y una posterior a IA; distingue borrador de respuesta enviada; demuestra persistencia y reintento sin duplicados; registra qué verificaste y qué no. No uses datos de personas reales.

<details><summary>Preguntas de autoevaluación (responde antes de abrir)</summary>

1. ¿Por qué 404 del directorio no siempre significa 404 en atención? Porque atención puede registrar la solicitud de socio desconocido como revisión.
2. ¿El parser comprueba si la biblioteca reserva salas? No: comprueba el contrato estructurado, no los hechos.
3. ¿Qué ahorra el índice UNIQUE? Filas duplicadas; no necesariamente llamadas al modelo.
4. ¿Un 200 confirma atención humana? No: confirma el ticket almacenado.
5. ¿Cuándo utilizar AI Agent? Cuando necesita elegir entre herramientas; no para una clasificación acotada que una cadena resuelve.

</details>

## 13. Continuidad

Reutilizamos Docker, n8n, PostgreSQL, webhooks y Groq. Incorporamos un servicio simulado de directorio y un flujo de atención con salida estructurada, controles de negocio y persistencia. RAG con fuentes comprobadas, alertas reales, autorización granular, preconsulta de idempotencia y validación de resiliencia quedan como ampliaciones. El próximo paso puede integrar herramientas del catálogo y reglamento del Apunte 29 sin conceder al modelo permisos de escritura directos.

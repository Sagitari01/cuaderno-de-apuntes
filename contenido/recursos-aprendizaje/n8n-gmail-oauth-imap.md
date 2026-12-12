# Conecta Gmail con n8n: OAuth 2.0, IMAP y SMTP

**Nivel:** Principiante · **Tecnologías:** n8n, Gmail, OAuth 2.0, IMAP y SMTP · **Revisión documental:** 11-12-2026.

## El problema: automatizar la recepción de solicitudes

Una biblioteca ficticia recibe consultas por correo. Queremos detectar mensajes de prueba, identificar su asunto y registrar una confirmación. Antes de clasificar con IA o conectar una base de datos, debemos comprobar que n8n se autentica correctamente.

**Al terminar podrás:** elegir el método de conexión adecuado, configurar una credencial, recibir y enviar un mensaje de prueba y diagnosticar fallas sin exponer tus secretos.

## 0. Tu ruta de aprendizaje desde cero

No necesitas programar. Completa la ruta OAuth primero; IMAP y SMTP son alternativas, no requisitos adicionales.

![Ruta progresiva: preparar, autorizar, recibir, enviar y verificar](contenido/recursos-aprendizaje/imagenes/gmail-ruta-aprendizaje.svg)

*Diagrama didáctico propio; no representa una captura real de la interfaz.*

| Etapa | Qué debes tener antes de avanzar |
|---|---|
| 1. Preparar | Cuenta de pruebas y editor n8n accesibles |
| 2. Autorizar | Credencial guardada y conectada |
| 3. Recibir | Mensaje de prueba visible en OUTPUT |
| 4. Enviar | Confirmación recibida en tu buzón |
| 5. Verificar | Caso positivo, caso negativo y evidencia sin secretos |

### Vocabulario básico

| Concepto | En palabras sencillas |
|---|---|
| Cuenta de Google | Identidad que posee el buzón. |
| Proyecto de Google Cloud | Espacio donde registras la aplicación y habilitas sus APIs. No es tu workflow. |
| API | Interfaz que permite pedir operaciones a Gmail. |
| Credencial | Configuración protegida que n8n utiliza para autenticarse. |
| OAuth 2.0 | Mecanismo para conceder acceso sin compartir tu contraseña principal. |
| Client ID | Identificador de la aplicación registrada. |
| Client Secret | Secreto de la aplicación; se guarda únicamente en la credencial. |
| Scope | Permiso que delimita qué puede hacer la aplicación. |
| Callback / redirect URI | Dirección a la que vuelve tu navegador después de autorizar. |
| Token | Valor que permite acceder a la API con los permisos concedidos. |
| Trigger | Nodo que inicia el workflow cuando detecta un evento. |
| Polling | Consultar periódicamente si existen mensajes nuevos. |

## 1. Tres maneras de conectar el correo

| Método | Nodo en n8n | Sirve para | Autenticación |
|---|---|---|---|
| API de Gmail | Gmail Trigger / Gmail | Recibir eventos, leer, enviar y gestionar mensajes y etiquetas | OAuth 2.0 |
| IMAP | Email Trigger (IMAP) | Recibir y leer correo | Contraseña de aplicación de Google, si está permitida |
| SMTP | Send Email | Enviar correo | Contraseña de aplicación, si está permitida |

**Recomendación:** para Gmail, comienza con OAuth. IMAP no es un paso obligatorio de OAuth. SMTP no sirve para disparar un flujo al recibir correo.

![Diagrama de las tres conexiones](contenido/recursos-aprendizaje/imagenes/gmail-n8n-rutas.svg)

OAuth autoriza a una aplicación mediante tokens y permisos; no le entregas la contraseña principal de Google. IMAP es un protocolo para acceder al buzón. SMTP transporta correo saliente. Son conceptos distintos: un protocolo no es lo mismo que un mecanismo de autenticación.

## 2. Antes de comenzar

- Usa una cuenta personal de práctica, con mensajes ficticios; no un buzón bancario, de clientes ni institucional sin autorización.
- Ten n8n Cloud o tu instancia local de n8n funcionando. Para Docker, comprueba que puedes abrir el editor, por ejemplo en http://localhost:5678.
- Trabaja con un workflow sin publicar hasta finalizar las pruebas. Las etiquetas y el asunto del laboratorio son inventados.
- Ten presente que Google Workspace puede restringir las aplicaciones OAuth, las contraseñas de aplicación o el acceso IMAP. No intentes evadir estas restricciones.

### 2.1. Si trabajas con Docker: verifica antes de cambiar

Si ya puedes abrir n8n en tu computador en http://localhost:5678 y el contenedor tiene acceso a Internet, normalmente no necesitas modificar el Compose. No instales un servidor de correo ni abras los puertos de Gmail hacia Internet.

![Navegador accede al puerto local y el contenedor se comunica con Google por conexiones salientes](contenido/recursos-aprendizaje/imagenes/gmail-docker-red.svg)

*Diagrama didáctico propio; no representa una captura real de la interfaz.*

**Paso D1 — Revisa que n8n esté funcionando.** Abre una terminal en la carpeta donde está tu compose.yaml o docker-compose.yml y ejecuta:

```bash
docker compose ps
docker compose logs --tail=50 n8n
```

Si el servicio tiene otro nombre, usa el que aparece en la primera salida. No compartas logs que contengan datos personales o secretos. Abre el editor en el navegador y revisa la URL. Si no abre, primero resuelve el arranque y el puerto.

**Paso D2 — Comprueba Internet desde el contenedor.** Estas pruebas no necesitan credenciales ni envían correos. Utiliza el nombre real de tu servicio.

```bash
docker compose exec n8n node -e "fetch('https://www.googleapis.com/discovery/v1/apis/gmail/v1/rest').then(r=>console.log('HTTP',r.status)).catch(e=>{console.error(e.message);process.exitCode=1})"
```

Una respuesta HTTP confirma que existe comunicación HTTPS con ese destino, no que la cuenta esté autorizada. Si falla, revisa DNS, red de Docker, firewall o proxy corporativo. No desactives TLS.

**Paso D3 — Revisa el puerto y la persistencia.** Solo si faltan en tu instalación, revisa estas claves dentro del servicio n8n (fragmento ilustrativo, no reemplaces tu Compose completo):

```yaml
services:
  n8n:
    ports:
      - "127.0.0.1:5678:5678"
    volumes:
      - n8n_data:/home/node/.n8n
volumes:
  n8n_data:
```

El puerto del ejemplo permite acceso local desde el mismo computador. Conserva tu volumen existente, su nombre y la configuración de PostgreSQL si la tienes. Antes de modificar, respalda los datos y la clave de cifrado. No cambies N8N_ENCRYPTION_KEY en una instalación existente ni uses docker compose down -v. n8n genera y conserva una clave en su directorio de configuración cuando no se define una propia.

**Paso D4 — ¿Y si uso un dominio o un proxy?** En un servidor con HTTPS, configura correctamente la URL pública del editor (N8N_EDITOR_BASE_URL), el host/protocolo y los encabezados del proxy. Para webhooks, consulta la variable correspondiente a tu versión: WEBHOOK_URL en versiones anteriores; N8N_WEBHOOK_URL en las versiones que incorporaron su reemplazo. Configura N8N_PROXY_HOPS según la cantidad real de proxies. No copies un dominio ficticio. Gmail Trigger realiza consultas periódicas; no necesita un webhook entrante de Google. OAuth sí necesita que el navegador pueda volver a la URL de callback que muestra n8n.

**Paso D5 — Aplica cambios solo si fueron necesarios.** Valida primero con `docker compose config --quiet` y luego `docker compose up -d` desde la carpeta original. Comprueba que tus workflows y credenciales anteriores sigan disponibles. Si ya funcionaba, salta este paso.

| Conexión saliente | Destino de referencia |
|---|---|
| Gmail API y OAuth | HTTPS TCP 443 a servicios de Google |
| IMAP (solo ruta alternativa) | imap.gmail.com TCP 993 con TLS |
| SMTP (solo ruta alternativa) | smtp.gmail.com TCP 465 con TLS, o 587 STARTTLS |

No publiques 993 ni 465 en ports: los utiliza el contenedor como cliente, no como servidor. Si tu proveedor bloquea la salida SMTP, consulta al administrador o utiliza la API de Gmail.

**Punto de control:** editor accesible, conexión saliente comprobada y datos persistentes. Continúa sin cambiar Docker si esos requisitos ya se cumplen.

[Instalación Docker Compose de n8n](https://docs.n8n.io/deploy/host-n8n/install-options/install-using-docker-compose.md) · [Variables de despliegue](https://docs.n8n.io/hosting/configuration/environment-variables/deployment/) · [Proxy inverso](https://docs.n8n.io/hosting/configuration/configuration-examples/webhook-url/) · [Clave de cifrado](https://docs.n8n.io/hosting/configuration/configuration-examples/encryption-key/).

## 3. Ruta A — Gmail con OAuth 2.0 (recomendada)

![Flujo conceptual de autorización entre n8n, navegador y Google](contenido/recursos-aprendizaje/imagenes/gmail-oauth-flujo.svg)

*Diagrama didáctico propio; no representa una captura real de la interfaz.*

En OAuth, el navegador abre Google para iniciar sesión y consentir; vuelve a n8n con un código temporal. n8n intercambia el código por tokens y los usa para llamar a Gmail. No copies esos tokens manualmente. Si la dirección de retorno no coincide con la registrada, Google rechaza la autorización.

### A.1. Si utilizas n8n Cloud

1. Abre un workflow, agrega **Gmail Trigger** o el nodo **Gmail**.
2. En el selector de credenciales, crea una credencial de Gmail.
3. Si aparece **Managed OAuth2**, selecciona **Sign in with Google**.
4. Elige tu cuenta de pruebas, revisa los permisos que Google solicita y autoriza solo si corresponde al propósito del laboratorio. Guarda la credencial.
5. Continúa en la sección 4 para probarla.

![Pantalla de credencial OAuth administrada en n8n](https://139179334-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FBKcbOzIWja8NfqKDcqHc%2Fuploads%2Fgit-blob-8df4e7b21b6c4c4ac5fee78cc0a0be53c32d6ea5%2Fmanaged-oauth.png?alt=media)

*Captura de referencia: [documentación oficial de n8n, Managed OAuth2](https://docs.n8n.io/integrations/builtin/credentials/google/oauth-single-service/). Los nombres y la distribución visual pueden variar según la versión.*

Si tu instalación no ofrece OAuth administrado, sigue la ruta A.2.

### A.2. Si utilizas n8n local (Docker) o un servidor propio

En una instalación autohospedada necesitas registrar tu propio cliente OAuth. No necesitas un túnel público para el callback si utilizas localhost en el mismo computador.

**Paso 1 — Obtén la dirección de retorno.** Abre el editor n8n, crea un workflow vacío con el botón de nuevo workflow, pulsa + para buscar Gmail y selecciona una acción de Gmail (por ejemplo, Get a message). En el panel del nodo, abre el selector Credential to connect with y elige Create new credential. Selecciona **Gmail OAuth2 API** si se ofrece más de una opción. Copia el campo **OAuth Redirect URL**. Mantén abierta esa pestaña: todavía no puedes iniciar sesión porque falta registrar el cliente. Un ejemplo habitual en local es:

```text
http://localhost:5678/rest/oauth2-credential/callback
```

Si accedes a n8n con un dominio HTTPS, copia la URL que muestra esa instancia. Para localhost no agregues un dominio ficticio ni la IP del contenedor.

**Paso 2 — Prepara un proyecto.** Entra a [Google Cloud Console](https://console.cloud.google.com/projectcreate), crea un proyecto de laboratorio (por ejemplo, Biblioteca-n8n) y verifica que sea el proyecto seleccionado.

![Selector de proyecto en Google Cloud](https://139179334-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FBKcbOzIWja8NfqKDcqHc%2Fuploads%2Fgit-blob-83919da524e27c4e8236f4c68e98e970149a4c15%2Fgoogle-cloud-project-dropdown.png?alt=media)

*Fuente de la captura: [n8n Docs, configuración de Google Cloud](https://docs.n8n.io/integrations/builtin/credentials/google/oauth-single-service/).*

**Paso 3 — Activa Gmail API.** Abre [Biblioteca de APIs de Google Cloud](https://console.cloud.google.com/apis/library), busca Gmail API, selecciónala y pulsa **Enable / Habilitar**. El proyecto debe ser el mismo donde crearás el cliente.

![Botón Enable de Gmail API](https://andy.isd-group.com/n8n-free/gmail-trigger-node-in-n8n/i/gcc-09.png)

*Captura externa de referencia: [Andrew Sergeyev, Setting up Gmail trigger node in N8N with OAuth](https://andy.isd-group.com/n8n-free/gmail-trigger-node-in-n8n/). Se utiliza para identificar el botón; sigue las instrucciones actuales de Google y n8n.*

**Paso 4 — Configura el consentimiento.** Abre [Google Auth Platform](https://console.cloud.google.com/auth/overview). Si es un proyecto nuevo, inicia la configuración. Completa Branding (nombre y correo de soporte), Audience (para una cuenta personal usa External), contacto y confirmaciones. En [Audience](https://console.cloud.google.com/auth/audience), añade tu cuenta de Gmail a **Test users** si el proyecto está en Testing. Si tu empresa ofrece una aplicación Internal, respeta la política de esa organización. En Data Access revisa los permisos del servicio que vas a utilizar, sin añadir permisos ajenos al laboratorio.

![Secuencia en Google Cloud: proyecto, API, consentimiento, usuario de prueba y cliente OAuth](contenido/recursos-aprendizaje/imagenes/gmail-google-config.svg)

*Diagrama didáctico propio; no representa una captura real de la interfaz.*

**Control intermedio:** confirma que estás en el proyecto correcto, que Gmail API está habilitada y que tu cuenta de prueba aparece en Audience. No avances al cliente si falta uno de estos requisitos.

**Paso 5 — Registra un cliente OAuth.** En [Clients](https://console.cloud.google.com/auth/clients), crea un cliente de tipo **Web application**. En Authorized redirect URIs añade la dirección copiada en el paso 1, exactamente igual, incluso el puerto, protocolo y ruta. Para un servidor con dominio propio configura también los dominios autorizados en Branding según corresponda. Guarda el cliente.

| Campo | Ejemplo de laboratorio |
|---|---|
| Tipo | Web application |
| Nombre | n8n Biblioteca |
| Authorized redirect URI | La URL que muestra n8n |
| Client ID | Copiar de tu cliente de Google |
| Client Secret | Copiar de tu cliente de Google, mantener en secreto |

**Paso 6 — Completa la credencial.** Vuelve a n8n. Pega Client ID y Client Secret en sus campos, inicia sesión con Google y verifica la cuenta y los permisos. Guarda el resultado. No compartas la pantalla si muestra el secreto ni subas el JSON de credenciales a GitHub.

**Punto de control:** la credencial aparece conectada en n8n y puedes volver a seleccionarla en el nodo. Esto solo demuestra autorización; la prueba de recepción y envío viene a continuación.

**¿Por qué funcionó una semana y luego dejó de funcionar?** Google limita a siete días los refresh tokens de aplicaciones External en Testing cuando solicitan permisos de Gmail. En el laboratorio puedes reconectar. En producción evalúa publicación, verificación, políticas y permisos con tu organización; cambiar a Production no garantiza por sí solo la autorización.

[Guía visual oficial en video: Google OAuth Authentication in n8n](https://www.youtube.com/watch?v=FBGtpWMTppw).

## 4. Prueba guiada con OAuth: recibir y enviar

![Dos workflows separados para recibir y enviar mensajes de prueba](contenido/recursos-aprendizaje/imagenes/gmail-pruebas.svg)

*Diagrama didáctico propio; no representa una captura real de la interfaz.*

Prepara dos cuentas que controles (si solo tienes una, puedes enviarte un mensaje a ti mismo). No uses información de clientes. Guarda el workflow de recepción con su propio nombre. La prueba de envío será independiente, para impedir bucles.

| Dato de entrada | Valor de laboratorio |
|---|---|
| Asunto positivo | N8N-PRUEBA-ENTRADA |
| Cuerpo positivo | Solicitud ficticia: renovar préstamo B-101. |
| Asunto negativo | N8N-OTRA-CONSULTA |
| Asunto de confirmación | N8N-PRUEBA-SALIDA |

### Prueba 1 — Recibir un correo

1. Crea un flujo llamado Biblioteca - Gmail laboratorio.
2. Agrega **Gmail Trigger**, selecciona la credencial anterior y el evento **Message Received**.
3. Configura Poll Times con un intervalo de un minuto (o el intervalo disponible más próximo).
4. En Filters > Search introduce `subject:N8N-PRUEBA-ENTRADA`. Mantén la prueba limitada a ese asunto; revisa Read Status y deja el mensaje nuevo sin leer.

![Búsqueda del nodo Gmail en el editor](https://andy.isd-group.com/n8n-free/gmail-trigger-node-in-n8n/i/wfl-03.png)

*Captura de referencia: [Andrew Sergeyev, guía de Gmail Trigger](https://andy.isd-group.com/n8n-free/gmail-trigger-node-in-n8n/). La versión actual de n8n puede mostrar Publish en lugar de Activate.*

5. Ejecuta la prueba del disparador. Desde otra cuenta de prueba, envía a tu buzón un mensaje nuevo con asunto `N8N-PRUEBA-ENTRADA` y cuerpo `Solicitud ficticia: renovar préstamo B-101.` Si la prueba manual no devuelve datos, publica temporalmente el flujo, envía otro correo nuevo y revisa Executions después del intervalo. No lo abras antes de que se detecte si filtras no leídos.
6. Observa el OUTPUT: cambia a vista JSON o Table y localiza el ID, remitente y asunto. Guarda el workflow. Puedes conectar un nodo Edit Fields (Set), agregar campos id_mensaje, remitente y asunto y arrastrar desde INPUT los valores correspondientes; no escribas expresiones con rutas supuestas. Ejecuta ese nodo y comprueba que los tres campos estén presentes. Reconoce el ID, remitente y asunto. Con Simplify activado se devuelven datos resumidos; no supongas que el texto completo o los adjuntos vienen incluidos. Si necesitas el cuerpo, conecta Gmail > Message > Get y selecciona el ID que realmente aparece en el resultado.

### Prueba 2 — Enviar un correo

Crea **otro workflow** con Manual Trigger → Gmail. Configura Resource: Message, Operation: Send, selecciona tu credencial y escribe un destinatario de prueba que controlas, asunto `N8N-PRUEBA-SALIDA`, tipo de correo de texto y mensaje `Confirmación de recepción del laboratorio.` Ejecuta una vez. Comprueba la carpeta Enviados y el buzón destinatario. No conectes un envío automático al disparador sin filtros: podrías provocar un ciclo de correos. No uses destinatarios reales de clientes.

**Comprobación de extremo a extremo:** publica temporalmente solo el workflow receptor, envía un correo con el asunto positivo y otro con el negativo, espera los intervalos configurados y revisa Executions. Confirma que el positivo se procesó y el negativo no. El flujo emisor se ejecuta manualmente una vez. Despublica el receptor al terminar; si tu versión utiliza Activate/Deactivate, desactívalo.

| Prueba | Evidencia que debes conservar | Resultado esperado |
|---|---|---|
| OAuth | Credencial conectada, sin mostrar secretos | Cuenta autorizada |
| Recepción positiva | OUTPUT del Gmail Trigger | ID y asunto del mensaje de prueba |
| Recepción negativa | Historial de ejecuciones y hora del envío | No se procesa el mensaje fuera del filtro |
| Envío manual | Ejecución exitosa y buzón receptor | Confirmación recibida |
| Reinicio (Docker, opcional) | Acceso al editor y credencial conservada | Datos persistentes |

**Resultados esperados:** una ejecución para el mensaje filtrado, datos visibles y una confirmación enviada solo al destinatario de prueba. **Resultados observados:** pendientes de tu ejecución; este apunte no se probó con una cuenta real durante su redacción.

## 5. Ruta B — Email Trigger (IMAP): ¿por qué no aparece Habilitar IMAP?

Google retiró el interruptor de IMAP para cuentas personales en enero de 2025. IMAP sigue activo. En Google Workspace la organización puede controlar el acceso.

El nodo genérico Email Trigger (IMAP) usa una credencial de cuenta; no utiliza la credencial Gmail OAuth2. No pongas tu contraseña normal de Google. Si el método OAuth de Gmail te sirve, úsalo en lugar de esta alternativa.

![Decisión de diagnóstico: elegir OAuth o IMAP y comprobar si se puede generar contraseña de aplicación](contenido/recursos-aprendizaje/imagenes/gmail-imap-decision.svg)

*Diagrama didáctico propio; no representa una captura real de la interfaz.*

### Configuración alternativa

1. Entra a [Seguridad de tu cuenta Google](https://myaccount.google.com/security) y verifica que esté habilitada la verificación en dos pasos.
2. Abre [Contraseñas de aplicación](https://myaccount.google.com/apppasswords). Crea una contraseña para n8n IMAP y guárdala únicamente en la credencial.
3. Si no puedes crearla, puede deberse a políticas de trabajo/estudio, Protección Avanzada o verificación solo con llaves de seguridad. Usa OAuth o consulta al administrador; no desactives medidas de protección.
4. Agrega **Email Trigger (IMAP)** a un flujo separado y crea una credencial IMAP:

| Campo | Valor |
|---|---|
| User | Tu correo completo de pruebas |
| Password | Contraseña de aplicación generada (no la principal) |
| Host | imap.gmail.com |
| Port | 993 |
| SSL/TLS | Activado |
| Allow Self-Signed Certificates | Desactivado |

5. En el nodo, Mailbox Name: `INBOX`; Action: None (no marcar leído durante la prueba); Download Attachments: desactivado inicialmente; Format: Simple. Selecciona Resolved si más adelante necesitas obtener los adjuntos binarios.
6. Prueba con un mensaje nuevo y verifica el resultado. Mantén el flujo de pruebas separado del disparador OAuth para evitar procesar dos veces el mismo mensaje. Si lo publicas, desactívalo al terminar.

## 6. Ruta C — SMTP para enviar (opcional)

Si tu proyecto necesita únicamente enviar por el nodo genérico Send Email, usa una contraseña de aplicación autorizada y configura una credencial SMTP:

| Campo | Valor |
|---|---|
| User | Tu Gmail completo de pruebas |
| Password | Contraseña de aplicación |
| Host | smtp.gmail.com |
| Port | 465 |
| SSL/TLS | Activado |
| Client Host Name | Dejar vacío salvo indicación del administrador |

El puerto alternativo 587 utiliza STARTTLS: en n8n el interruptor SSL/TLS se deja apagado y Disable STARTTLS también apagado para permitir la actualización de la conexión. Para evitar ambigüedad utiliza 465 en este ejercicio.

Agrega Manual Trigger → Send Email, operación Send, From Email igual a la cuenta autenticada, To Email una cuenta propia de prueba, asunto y texto ficticios. Ejecuta una sola vez y comprueba recepción.

## 7. Diagnóstico de fallas

| Síntoma | Qué revisar |
|---|---|
| No encuentro Habilitar IMAP | En Gmail personal ya no existe ese interruptor. No lo necesitas para OAuth. |
| redirect_uri_mismatch | Compara literalmente la URL de n8n con Authorized redirect URIs. |
| 403 access_denied / app no verificada | Cuenta de prueba registrada, proyecto correcto, consentimiento y política de Workspace. No concedas acceso a una app desconocida. |
| invalid_client | Client ID y Client Secret pertenecen al mismo proyecto y cliente; sin espacios extra. |
| Gmail API no habilitada | Revisa APIs & Services y el proyecto seleccionado. |
| invalid_grant o dejó de funcionar después de siete días | Verifica revocación de permisos, estado Testing y vuelve a conectar. |
| IMAP authentication failed | Correo completo, contraseña de aplicación vigente, 2FA y política del administrador. |
| IMAP timeout / ECONNREFUSED | Comprueba conectividad saliente del contenedor o servidor hacia imap.gmail.com:993. No desactives TLS. |
| SMTP timeout | Comprueba salida TCP hacia smtp.gmail.com:465 y restricciones del proveedor de infraestructura. |
| Trigger sin resultados | Mensaje nuevo, intervalo, cuenta, búsqueda, estado leído/no leído y ejecución publicada cuando corresponda. |

Si cambiaste la contraseña principal de Google, sus contraseñas de aplicación pueden quedar revocadas. Si se filtró un secreto, revócalo o rótalo y actualiza la credencial. Nunca uses Allow Self-Signed Certificates como solución genérica.

## 8. Actividad autónoma — Solicitudes de una biblioteca

Antes de comenzar, revisa tus puntos de control. Si aún no conectaste OAuth, vuelve a la sección 3. Si conectaste pero no obtuviste datos, vuelve a la prueba 1. No necesitas completar IMAP ni SMTP si la API resuelve tu caso.

```ejercicio
Conecta Gmail por OAuth y envía dos mensajes de prueba a tu propio buzón: uno con el asunto N8N-PRUEBA-ENTRADA y otro con un asunto diferente. Verifica que solo el primero active el workflow filtrado. En otro flujo, envía una confirmación con Manual Trigger y Gmail Send a un destinatario propio. Explica cuándo usarías IMAP y cuándo SMTP. Guarda capturas del resultado, sin correos personales, tokens ni contraseñas.
```

**Criterios de revisión:** credencial conectada, filtro probado con un caso positivo y otro negativo, envío recibido, evidencia del OUTPUT y elección justificada del protocolo. No se exige usar los tres métodos. Para evitar duplicados al integrar este flujo a tu proyecto, registra el ID del mensaje antes de ejecutar una acción irreversible y verifica si ya fue tratado.

### Autoevaluación y cierre

1. ¿Por qué Gmail Trigger no necesita configurar IMAP? **Respuesta:** consulta la API de Gmail mediante OAuth.
2. ¿Qué debes copiar literalmente al crear el cliente OAuth? **Respuesta:** la URL de retorno que muestra tu instancia n8n.
3. ¿Debes abrir el puerto 993 en el host de Docker? **Respuesta:** no; IMAP necesita salida hacia el servidor de Gmail.
4. ¿Qué diferencia hay entre guardar un nodo y comprobar que funciona? **Respuesta:** la ejecución real demuestra el resultado con datos concretos.

**Transferencia a tu proyecto:** una vez verificada la recepción, puedes conectar un IF, un registro en PostgreSQL o un agente de IA. Antes de realizar acciones externas aplica filtros, evita duplicados y respeta los permisos sobre el buzón. La actividad base no exige IA.

## 9. Fuentes y alcance

- [n8n — OAuth de Google](https://docs.n8n.io/integrations/builtin/credentials/google/oauth-single-service/)
- [Google — Consentimiento y scopes](https://developers.google.com/workspace/guides/configure-oauth-consent)
- [Google — OAuth 2.0 y ciclo de vida de tokens](https://developers.google.com/identity/protocols/oauth2)
- [n8n — Gmail Trigger](https://docs.n8n.io/integrations/builtin/trigger-nodes/n8n-nodes-base.gmailtrigger/)
- [n8n — Operaciones de Gmail](https://docs.n8n.io/integrations/builtin/app-nodes/n8n-nodes-base.gmail/message-operations/)
- [n8n — Gmail IMAP](https://docs.n8n.io/integrations/builtin/credentials/imap/gmail/)
- [n8n — Email Trigger (IMAP)](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.emailimap/)
- [Google — Gmail e IMAP](https://support.google.com/mail/answer/7126229?hl=es)
- [Google — Contraseñas de aplicación](https://support.google.com/mail/answer/185833?hl=es)
- [n8n — Credencial SMTP](https://docs.n8n.io/integrations/builtin/credentials/send-email/)
- [n8n — Send Email](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.sendemail/)
- [Andrew Sergeyev — guía visual de Gmail Trigger](https://andy.isd-group.com/n8n-free/gmail-trigger-node-in-n8n/)

Las capturas están enlazadas desde sus sitios de origen, con atribución; no son evidencia de una ejecución propia. La interfaz puede variar. Se verificó la documentación y se diseñaron pruebas reproducibles, pero no se autenticó un buzón real ni se ejecutó el laboratorio durante la preparación de esta guía.

---

*Cuaderno de Apuntes · Más allá de la clase · Integraciones · 11-12-2026.*

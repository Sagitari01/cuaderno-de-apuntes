# Conecta Gmail con n8n: OAuth 2.0, IMAP y SMTP

**Nivel:** Principiante · **Tecnologías:** n8n, Gmail, OAuth 2.0, IMAP y SMTP · **Revisión documental:** 11-12-2026.

## El problema: automatizar la recepción de solicitudes

Una biblioteca ficticia recibe consultas por correo. Queremos detectar mensajes de prueba, identificar su asunto y registrar una confirmación. Antes de clasificar con IA o conectar una base de datos, debemos comprobar que n8n se autentica correctamente.

**Al terminar podrás:** elegir el método de conexión adecuado, configurar una credencial, recibir y enviar un mensaje de prueba y diagnosticar fallas sin exponer tus secretos.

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

## 3. Ruta A — Gmail con OAuth 2.0 (recomendada)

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

**Paso 1 — Obtén la dirección de retorno.** En n8n, abre una nueva credencial **Gmail OAuth2 API** y copia el campo **OAuth Redirect URL**. No lo inventes. Un ejemplo habitual en local es:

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

**Paso 5 — Registra un cliente OAuth.** En [Clients](https://console.cloud.google.com/auth/clients), crea un cliente de tipo **Web application**. En Authorized redirect URIs añade la dirección copiada en el paso 1, exactamente igual, incluso el puerto, protocolo y ruta. Para un servidor con dominio propio configura también los dominios autorizados en Branding según corresponda. Guarda el cliente.

| Campo | Ejemplo de laboratorio |
|---|---|
| Tipo | Web application |
| Nombre | n8n Biblioteca |
| Authorized redirect URI | La URL que muestra n8n |
| Client ID | Copiar de tu cliente de Google |
| Client Secret | Copiar de tu cliente de Google, mantener en secreto |

**Paso 6 — Completa la credencial.** Vuelve a n8n. Pega Client ID y Client Secret en sus campos, inicia sesión con Google y verifica la cuenta y los permisos. Guarda el resultado. No compartas la pantalla si muestra el secreto ni subas el JSON de credenciales a GitHub.

**¿Por qué funcionó una semana y luego dejó de funcionar?** Google limita a siete días los refresh tokens de aplicaciones External en Testing cuando solicitan permisos de Gmail. En el laboratorio puedes reconectar. En producción evalúa publicación, verificación, políticas y permisos con tu organización; cambiar a Production no garantiza por sí solo la autorización.

[Guía visual oficial en video: Google OAuth Authentication in n8n](https://www.youtube.com/watch?v=FBGtpWMTppw).

## 4. Prueba guiada con OAuth: recibir y enviar

### Prueba 1 — Recibir un correo

1. Crea un flujo llamado Biblioteca - Gmail laboratorio.
2. Agrega **Gmail Trigger**, selecciona la credencial anterior y el evento **Message Received**.
3. Configura Poll Times con un intervalo de un minuto (o el intervalo disponible más próximo).
4. En Filters > Search introduce `subject:N8N-PRUEBA-ENTRADA`. Mantén la prueba limitada a ese asunto; revisa Read Status y deja el mensaje nuevo sin leer.

![Búsqueda del nodo Gmail en el editor](https://andy.isd-group.com/n8n-free/gmail-trigger-node-in-n8n/i/wfl-03.png)

*Captura de referencia: [Andrew Sergeyev, guía de Gmail Trigger](https://andy.isd-group.com/n8n-free/gmail-trigger-node-in-n8n/). La versión actual de n8n puede mostrar Publish en lugar de Activate.*

5. Ejecuta la prueba del disparador. Desde otra cuenta de prueba, envía a tu buzón un mensaje nuevo con asunto `N8N-PRUEBA-ENTRADA` y cuerpo `Solicitud ficticia: renovar préstamo B-101.` Si la prueba manual no devuelve datos, publica temporalmente el flujo, envía otro correo nuevo y revisa Executions después del intervalo. No lo abras antes de que se detecte si filtras no leídos.
6. Observa el OUTPUT y reconoce el ID, remitente y asunto. Con Simplify activado se devuelven datos resumidos; no supongas que el texto completo o los adjuntos vienen incluidos. Si necesitas el cuerpo, conecta Gmail > Message > Get y selecciona el ID que realmente aparece en el resultado.

### Prueba 2 — Enviar un correo

Crea **otro workflow** con Manual Trigger → Gmail. Configura Resource: Message, Operation: Send, selecciona tu credencial y escribe un destinatario de prueba que controlas, asunto `N8N-PRUEBA-SALIDA`, tipo de correo de texto y mensaje `Confirmación de recepción del laboratorio.` Ejecuta una vez. Comprueba la carpeta Enviados y el buzón destinatario. No conectes un envío automático al disparador sin filtros: podrías provocar un ciclo de correos. No uses destinatarios reales de clientes.

**Resultados esperados:** una ejecución para el mensaje filtrado, datos visibles y una confirmación enviada solo al destinatario de prueba. **Resultados observados:** pendientes de tu ejecución; este apunte no se probó con una cuenta real durante su redacción.

## 5. Ruta B — Email Trigger (IMAP): ¿por qué no aparece Habilitar IMAP?

Google retiró el interruptor de IMAP para cuentas personales en enero de 2025. IMAP sigue activo. En Google Workspace la organización puede controlar el acceso.

El nodo genérico Email Trigger (IMAP) usa una credencial de cuenta; no utiliza la credencial Gmail OAuth2. No pongas tu contraseña normal de Google. Si el método OAuth de Gmail te sirve, úsalo en lugar de esta alternativa.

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

```ejercicio
Conecta Gmail por OAuth y envía dos mensajes de prueba a tu propio buzón: uno con el asunto N8N-PRUEBA-ENTRADA y otro con un asunto diferente. Verifica que solo el primero active el workflow filtrado. En otro flujo, envía una confirmación con Manual Trigger y Gmail Send a un destinatario propio. Explica cuándo usarías IMAP y cuándo SMTP. Guarda capturas del resultado, sin correos personales, tokens ni contraseñas.
```

**Criterios de revisión:** credencial conectada, filtro probado con un caso positivo y otro negativo, envío recibido, evidencia del OUTPUT y elección justificada del protocolo. No se exige usar los tres métodos. Para evitar duplicados al integrar este flujo a tu proyecto, registra el ID del mensaje antes de ejecutar una acción irreversible y verifica si ya fue tratado.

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

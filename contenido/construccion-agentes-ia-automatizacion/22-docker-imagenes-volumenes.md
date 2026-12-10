# Docker aplicado: imágenes, Dockerfile, volúmenes y variables

**Apunte 22 · Semana 4 · 2 de diciembre de 2026**

## Problema y objetivos
El laboratorio funciona porque varios servicios colaboran. Ahora comprenderemos cómo se crean y conservan los contenedores, qué configura Compose y cómo comprobar que los datos sobreviven al reinicio. No cambiaremos el Compose activo ni eliminaremos sus volúmenes.

## Qué aprenderás y cómo comprobarlo

Al terminar podrás distinguir imagen y contenedor, identificar la persistencia de cada servicio, interpretar variables y construir una imagen mínima sin modificar el laboratorio. Requisitos: haber completado la conexión de el apunte 19; se recomienda terminar el respaldo de el apunte 21 antes de detener servicios.

| Elemento | Analogía | Ejemplo real |
|---|---|---|
| Dockerfile | Receta | Instrucciones para construir biblioteca-demo |
| Imagen | Plantilla preparada | postgres:16 |
| Contenedor | Instancia de la plantilla | Servicio postgres en ejecución |
| Volumen | Almacenamiento independiente del contenedor | pgdata |
| Compose | Plano de varios servicios | compose.yaml |

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-imagenes-volumenes/diagrama-arquitectura-local.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Arquitectura local: Adminer y n8n acceden a PostgreSQL por la red interna de Compose."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-imagenes-volumenes/diagrama-arquitectura-local.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar diagrama" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Arquitectura local: Adminer y n8n acceden a PostgreSQL por la red interna de Compose.</figcaption></figure>

Adminer es una interfaz de administración, no el motor de base de datos. El puerto 5432 de PostgreSQL se utiliza dentro de la red; no hace falta publicarlo para que n8n pueda conectarse.

**Idea para recordar:** una imagen es la plantilla, un contenedor es una instancia que ejecuta esa plantilla y un volumen conserva datos más allá del ciclo de vida de un contenedor. Borrar un volumen no equivale a detener un servicio. Consulta el [Compose base de la biblioteca](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-webhooks-postgresql/compose.yaml) y la [referencia YAML](#/c/construccion-agentes-ia-automatizacion/docker-referencia).

## 1. Imagen, contenedor y Dockerfile
Una imagen es una plantilla con archivos y configuración. Un contenedor es una instancia de esa imagen en ejecución o detenida. Un Dockerfile contiene instrucciones reproducibles para construir una imagen. Docker Compose define cómo levantar varios servicios juntos; no es un Dockerfile.

Desde la carpeta del laboratorio:
```powershell
docker compose ps
docker compose images
docker image ls
docker compose config
```
El último comando muestra la configuración resuelta y puede revelar contraseñas: ocúltalas antes de compartir capturas.

## 2. Analizar nuestro Compose
```yaml
services:
  postgres:
    image: postgres:16
    environment:
      POSTGRES_DB: biblioteca
      POSTGRES_USER: biblioteca
      POSTGRES_PASSWORD: biblioteca_lab_2026
    volumes:
      - pgdata:/var/lib/postgresql/data
      - ./01-init.sql:/docker-entrypoint-initdb.d/01-init.sql:ro
    healthcheck:
      test: [CMD-SHELL, 'pg_isready -U biblioteca -d biblioteca']
      interval: 5s
      timeout: 5s
      retries: 20
  adminer:
    image: adminer:4
    ports: ['127.0.0.1:8080:8080']
    depends_on:
      postgres:
        condition: service_healthy
  n8n:
    image: docker.n8n.io/n8nio/n8n:stable
    ports: ['127.0.0.1:5678:5678']
    environment:
      NODE_FUNCTION_ALLOW_BUILTIN: crypto
      N8N_RUNNERS_ENABLED: 'false'
      GENERIC_TIMEZONE: America/Santiago
      TZ: America/Santiago
    volumes:
      - n8ndata:/home/node/.n8n
    depends_on:
      postgres:
        condition: service_healthy
volumes:
  pgdata:
  n8ndata:
```

- services: define postgres, adminer y n8n.
- image: imagen de cada servicio; stable es una etiqueta variable. No actualizar durante la clase.
- environment: variables entregadas a cada contenedor. POSTGRES_DB y POSTGRES_USER configuran la inicialización; cambiar POSTGRES_PASSWORD no modifica automáticamente un usuario de un volumen existente.
- ports: 127.0.0.1 limita el acceso al propio equipo; Adminer usa 8080 y n8n 5678. PostgreSQL no publica el puerto.
- volumes: pgdata conserva los datos de la biblioteca y n8ndata conserva los datos de n8n. El archivo 01-init.sql se monta como solo lectura y se ejecuta al inicializar un volumen vacío.
- healthcheck: comprueba que PostgreSQL responde. depends_on con service_healthy ordena el arranque de los servicios dependientes.
- NODE_FUNCTION_ALLOW_BUILTIN: permite crypto en el nodo Code del laboratorio. N8N_RUNNERS_ENABLED está desactivado en este ejemplo; para producción se debe revisar el modelo de aislamiento de la versión instalada.
- Los servicios comparten la red predeterminada de Compose; postgres es un nombre DNS interno, no localhost.

### Leer una configuración por partes

| Fragmento | Interpretación |
|---|---|
| 127.0.0.1:5678:5678 | Dirección del host, puerto del host, puerto del contenedor |
| pgdata:/var/lib/postgresql/data | Volumen nombrado y ruta donde se monta |
| ./01-init.sql:...:ro | Archivo local montado dentro del contenedor, solo lectura |
| interval / timeout / retries | Frecuencia, tiempo límite y reintentos del healthcheck |

No confundas las variables de configuración del proceso con los archivos persistentes. Un contenedor nuevo puede leer el volumen existente, pero no todos los cambios de configuración se aplican automáticamente a datos ya inicializados.

## 3. Comprobar volúmenes y variables

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-imagenes-volumenes/diagrama-volumenes-persistencia.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Volúmenes nombrados y archivo de inicialización. El archivo se monta en solo lectura durante la vida del contenedor y se ejecuta al inicializar una base vacía."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-imagenes-volumenes/diagrama-volumenes-persistencia.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar diagrama" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Volúmenes nombrados y archivo de inicialización. El archivo se monta en solo lectura durante la vida del contenedor y se ejecuta al inicializar una base vacía.</figcaption></figure>

```powershell
docker volume ls
docker compose exec -T postgres printenv POSTGRES_DB
docker compose exec -T postgres printenv POSTGRES_USER
docker compose exec -T n8n printenv GENERIC_TIMEZONE
docker compose exec -T postgres psql -U biblioteca -d biblioteca -c "SELECT COUNT(*) FROM libros;"
docker compose stop
docker compose start
docker compose ps
docker compose exec -T postgres psql -U biblioteca -d biblioteca -c "SELECT COUNT(*) FROM libros;"
```

Si PostgreSQL aún está iniciando, espera el estado healthy antes de repetir la consulta. La cantidad debe permanecer igual; no uses down -v. stop conserva contenedores y volúmenes; down elimina contenedores y red de Compose, pero conserva volúmenes nombrados salvo que se solicite eliminarlos.

**Interpretación del experimento:** la misma cantidad de filas antes y después es evidencia de persistencia, pero detener y arrancar no demuestra por sí solo que una recreación de contenedor sea segura. No necesitamos recrear ni eliminar contenedores en esta sesión. Si alguien está usando los webhooks, coordina antes de detenerlos; durante stop no estarán disponibles.

## 4. Repaso aplicado de Dockerfile sin tocar n8n
Descarga los dos archivos de ejemplo en una carpeta llamada docker-repaso dentro del laboratorio (o en otra ubicación independiente). No sustituyen compose.yaml.

```dockerfile
FROM alpine:3.22
WORKDIR /app
COPY mensaje.txt .
CMD ["cat", "/app/mensaje.txt"]
```

FROM define la base; WORKDIR el directorio de trabajo; COPY incorpora un archivo del contexto de construcción; CMD indica el comando por defecto. La etiqueta de Alpine es un ejemplo y requiere acceso al registro.

```powershell
docker build -t biblioteca-demo:1 .
docker run --name biblioteca-demo-prueba biblioteca-demo:1
docker image ls biblioteca-demo
```
El contenedor imprime el mensaje y termina. Al asignar un nombre y no usar --rm, queda disponible en Docker Desktop → Containers → biblioteca-demo-prueba → Logs. Si ya existe, usa docker start -a biblioteca-demo-prueba para repetir la ejecución. Exited (0) significa salida correcta.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-imagenes-volumenes/diagrama-flujo-docker.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Del Dockerfile a una imagen y a un contenedor que ejecuta su comando."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-imagenes-volumenes/diagrama-flujo-docker.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar diagrama" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Del Dockerfile a una imagen y a un contenedor que ejecuta su comando.</figcaption></figure>

### Cómo saber que funcionó

El build debe finalizar sin errores y asignar la etiqueta biblioteca-demo:1. El run debe imprimir: Biblioteca: imagen construida correctamente. Si la imagen base no está descargada, Docker necesitará Internet para obtenerla. No hace falta instalar Docker otra vez ni abrir otro servidor. Comprueba que el archivo se llama exactamente Dockerfile (sin .txt) y que mensaje.txt está en la misma carpeta.

## 5. Variables de entorno y archivo .env

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-imagenes-volumenes/diagrama-variables-de-entorno.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Configuración del laboratorio local. La contraseña es ficticia; no utilizar estos valores en producción."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-imagenes-volumenes/diagrama-variables-de-entorno.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar diagrama" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Configuración del laboratorio local. La contraseña es ficticia; no utilizar estos valores en producción.</figcaption></figure>

Un archivo .env permite separar valores de configuración del Compose. El archivo env.example documenta variables sin secretos reales. Ejemplo para analizar, no reemplazar hoy el Compose:

```yaml
environment:
  GENERIC_TIMEZONE: ${TZ_LAB:-America/Santiago}
ports:
  - "127.0.0.1:${N8N_PORT:-5678}:5678"
```

El operador :- aplica un valor predeterminado si la variable falta o está vacía. La modificación efectiva del Compose se aborda en la siguiente sesión (10.4 a 10.6). Nunca publiques .env con contraseñas reales.

## 6. Actividad de análisis
Identifica qué servicio guarda los libros, qué volumen conserva los workflows, por qué n8n usa postgres como host y qué sucedería al eliminar el volumen pgdata. Explica la diferencia entre un respaldo lógico y un volumen persistente. Un volumen no reemplaza una copia de seguridad independiente.

## Diagnóstico y criterios de revisión

| Síntoma | Qué comprobar |
|---|---|
| Cannot connect to the Docker daemon | Motor Docker iniciado |
| no configuration file provided | Carpeta original del laboratorio |
| port is already allocated | Puerto ocupado; no detener servicios ajenos sin revisar |
| COPY failed | Dockerfile y mensaje.txt en el contexto de build |
| Error al descargar Alpine | Conexión y acceso al registro; conservar laboratorio original |
| Datos no encontrados | Proyecto Compose, base seleccionada y volumen; no reinicializar |

La actividad se considera lograda si se identifica correctamente la responsabilidad de los tres servicios, se explica la diferencia entre imagen y contenedor, se demuestra persistencia y se obtiene la salida del contenedor de repaso. Como extensión, el participante puede proponer dos cambios de configuración para mañana, sin aplicarlos todavía.

## Descargas
- [Dockerfile](contenido/construccion-agentes-ia-automatizacion/recursos/docker-repaso/Dockerfile)
- [mensaje.txt](contenido/construccion-agentes-ia-automatizacion/recursos/docker-repaso/mensaje.txt)
- [env.example](contenido/construccion-agentes-ia-automatizacion/recursos/docker-repaso/env.example)

## Capturas reales y evidencias

Práctica realizada el 2 de diciembre en el segundo computador: se observaron los tres servicios activos, imágenes, volúmenes pgdata (46,4 MB) y n8ndata (7 MB), Compose y variables reales en Inspect. Dockerfile construido en 3,3 s, imagen biblioteca-demo:1 de 12,78 MB, contenedor con salida esperada y Exited (0). Adminer mostró cuatro libros antes y después del procedimiento de reinicio, incluido el libro de prueba ID 4. La conservación del workflow publicado tras el reinicio aún no se comprobó mediante una captura específica. Las credenciales visibles corresponden exclusivamente al ejemplo ficticio local; nunca reutilizar en producción. Las capturas gráficas de la práctica se muestran a continuación.

<!-- ANEXO EVIDENCIAS REALES 2026-12-02 -->

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-imagenes-volumenes/01-contenedores-activos.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 01. Servicios Adminer, n8n y PostgreSQL en ejecución."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-imagenes-volumenes/01-contenedores-activos.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 01" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 01. Servicios Adminer, n8n y PostgreSQL en ejecución.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-imagenes-volumenes/02-imagenes.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 02. Imágenes locales y etiquetas utilizadas por el laboratorio."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-imagenes-volumenes/02-imagenes.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 02" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 02. Imágenes locales y etiquetas utilizadas por el laboratorio.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-imagenes-volumenes/03-volumenes.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 03. Volúmenes pgdata (46,4 MB) y n8ndata (7 MB)."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-imagenes-volumenes/03-volumenes.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 03" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 03. Volúmenes pgdata (46,4 MB) y n8ndata (7 MB).</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-imagenes-volumenes/04-compose.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 04. Extracto real de Compose: servicio PostgreSQL, variables y almacenamiento. Credencial ficticia de laboratorio."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-imagenes-volumenes/04-compose.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 04" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 04. Extracto real de Compose: servicio PostgreSQL, variables y almacenamiento. Credencial ficticia de laboratorio.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-imagenes-volumenes/05-dockerfile.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 05. Dockerfile con FROM, WORKDIR, COPY y CMD."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-imagenes-volumenes/05-dockerfile.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 05" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 05. Dockerfile con FROM, WORKDIR, COPY y CMD.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-imagenes-volumenes/06-imagen-construida.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 06. Imagen biblioteca-demo:1 creada con tamaño 12,78 MB."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-imagenes-volumenes/06-imagen-construida.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 06" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 06. Imagen biblioteca-demo:1 creada con tamaño 12,78 MB.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-imagenes-volumenes/07-logs.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 07. Contenedor biblioteca-demo-prueba: mensaje esperado y Exited (0)."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-imagenes-volumenes/07-logs.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 07" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 07. Contenedor biblioteca-demo-prueba: mensaje esperado y Exited (0).</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-imagenes-volumenes/08-env-postgres.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 08. Variables reales de PostgreSQL en Inspect → Env (credencial ficticia)."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-imagenes-volumenes/08-env-postgres.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 08" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 08. Variables reales de PostgreSQL en Inspect → Env (credencial ficticia).</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-imagenes-volumenes/09-env-n8n.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 09. Variables reales de n8n en Inspect → Env."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-imagenes-volumenes/09-env-n8n.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 09" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 09. Variables reales de n8n en Inspect → Env.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-imagenes-volumenes/10-datos-antes.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 10. Cuatro libros antes del procedimiento de reinicio."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-imagenes-volumenes/10-datos-antes.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 10" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 10. Cuatro libros antes del procedimiento de reinicio.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-imagenes-volumenes/11-datos-despues.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 11. Los mismos cuatro libros después del procedimiento de reinicio."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-imagenes-volumenes/11-datos-despues.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 11" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 11. Los mismos cuatro libros después del procedimiento de reinicio.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-imagenes-volumenes/12-inspect-json.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 12. Vista Inspect del contenedor PostgreSQL: estado y configuración JSON."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-imagenes-volumenes/12-inspect-json.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 12" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 12. Vista Inspect del contenedor PostgreSQL: estado y configuración JSON.</figcaption></figure>

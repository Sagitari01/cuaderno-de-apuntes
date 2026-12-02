# Docker aplicado: imágenes, Dockerfile, volúmenes y variables

**Guía 22 · Semana 4 · 2 de diciembre de 2026**

## Problema y objetivos
El laboratorio funciona porque varios servicios colaboran. Ahora comprenderemos cómo se crean y conservan los contenedores, qué configura Compose y cómo comprobar que los datos sobreviven al reinicio. No cambiaremos el Compose activo ni eliminaremos sus volúmenes.

## Qué aprenderás y cómo comprobarlo

Al terminar podrás distinguir imagen y contenedor, identificar la persistencia de cada servicio, interpretar variables y construir una imagen mínima sin modificar el laboratorio. Requisitos: haber completado la conexión de la guía 19; se recomienda terminar el respaldo de la guía 21 antes de detener servicios.

| Elemento | Analogía | Ejemplo real |
|---|---|---|
| Dockerfile | Receta | Instrucciones para construir biblioteca-demo |
| Imagen | Plantilla preparada | postgres:16 |
| Contenedor | Instancia de la plantilla | Servicio postgres en ejecución |
| Volumen | Almacenamiento independiente del contenedor | pgdata |
| Compose | Plano de varios servicios | compose.yaml |

```text
Equipo local
  navegador → 127.0.0.1:8080 → adminer ─┐
  navegador → 127.0.0.1:5678 → n8n ─────┤ red interna Compose
                                      ▼
                                  postgres
                                      │
                                    pgdata
                           n8n ─── n8ndata
```

Adminer es una interfaz de administración, no el motor de base de datos. El puerto 5432 de PostgreSQL se utiliza dentro de la red; no hace falta publicarlo para que n8n pueda conectarse.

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

### Cómo saber que funcionó

El build debe finalizar sin errores y asignar la etiqueta biblioteca-demo:1. El run debe imprimir: Biblioteca: imagen construida correctamente. Si la imagen base no está descargada, Docker necesitará Internet para obtenerla. No hace falta instalar Docker otra vez ni abrir otro servidor. Comprueba que el archivo se llama exactamente Dockerfile (sin .txt) y que mensaje.txt está en la misma carpeta.

## 5. Variables de entorno y archivo .env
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

Práctica realizada el 2 de diciembre en el segundo computador: se observaron los tres servicios activos, imágenes, volúmenes pgdata (46,4 MB) y n8ndata (7 MB), Compose y variables reales en Inspect. Dockerfile construido en 3,3 s, imagen biblioteca-demo:1 de 12,78 MB, contenedor con salida esperada y Exited (0). Adminer mostró cuatro libros antes y después del procedimiento de reinicio, incluido el libro de prueba ID 4. La conservación del workflow publicado tras el reinicio aún no se comprobó mediante una captura específica. Las credenciales visibles corresponden exclusivamente al ejemplo ficticio local; nunca reutilizar en producción. Capturas gráficas disponibles para el anexo.

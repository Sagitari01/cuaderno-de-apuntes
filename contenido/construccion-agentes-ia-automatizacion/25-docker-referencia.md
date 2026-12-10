# Docker Compose y Dockerfile: sintaxis, instrucciones y valores clave

**Extra · Material complementario del Cuaderno de Apuntes**

Este apunte sirve como diccionario de consulta para comprender y escribir archivos Docker. No reemplaza los laboratorios ni exige memorizar todas las claves. Primero identifica si quieres construir una imagen o ejecutar una aplicación.

## 1. Dockerfile frente a Compose

| Archivo | Pregunta que responde | Ejemplo |
|---|---|---|
| Dockerfile | ¿Cómo preparo una imagen? | FROM, COPY, RUN, CMD |
| compose.yaml | ¿Cómo ejecuto y conecto servicios? | image, build, ports, volumes |
| .dockerignore | ¿Qué archivos excluyo del contexto de construcción? | .env, .git |
| .env | ¿Qué valores usa Compose al interpretar el YAML? | ADMINER_PORT=8081 |

La Compose Specification es el formato vigente; `version` ya no es necesario. El nombre preferido es `compose.yaml`, aunque los nombres compatibles `compose.yml` y `docker-compose.yml` siguen funcionando. `name` permite fijar el nombre del proyecto; cambiarlo puede hacer que Compose use otros volúmenes.

<figure style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-referencia/diagrama-compose.webp" alt="Mapa de claves, no archivo ejecutable: se omiten credenciales y el healthcheck. Un servicio puede tener más de un contenedor, e image y build pueden coexistir." style="display:block;width:100%;height:auto" loading="lazy"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-referencia/diagrama-compose.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen ↗</a><figcaption>Mapa de claves, no archivo ejecutable: se omiten credenciales y el healthcheck. Un servicio puede tener más de un contenedor, e image y build pueden coexistir.</figcaption></figure>

**Si estás comenzando:** identifica cinco claves: services (qué procesos), image (de qué imagen), ports (entrada desde el host), environment (configuración) y volumes (qué persiste). Comprueba con docker compose config antes de iniciar. Esta ruta breve acompaña el [Apunte 08](#/c/construccion-agentes-ia-automatizacion/n8n-docker-primer-workflow); regresa a redes y variables al avanzar a 22 y 24.

## 2. Cómo leer YAML

Usa espacios, no tabulaciones. La indentación indica qué clave pertenece a otra. Dos espacios por nivel es una convención útil. `#` comenta; `-` crea una entrada de lista; `clave: valor` crea una entrada de mapa. Usa comillas para puertos y valores que deban ser cadenas (por ejemplo, "no" y "false"). No dupliques claves.

```yaml
services:
  web:
    image: nginx:alpine
    ports:
      - "127.0.0.1:8088:80"
    restart: "unless-stopped"
```

En este ejemplo, `web` es el nombre del servicio, `nginx:alpine` una imagen con etiqueta, y el navegador local accede al puerto 8088. El proceso escucha en el 80 del contenedor. La etiqueta `alpine` no fija un digest inmutable. Usa `docker compose config --quiet` para validar.

<figure style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-referencia/diagrama-sintaxis.webp" alt="Resumen visual de sintaxis. El fragmento es ilustrativo, no una aplicación completa: app y db deben compartir la misma red si necesitan comunicarse." style="display:block;width:100%;height:auto" loading="lazy"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-referencia/diagrama-sintaxis.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen ↗</a><figcaption>Resumen visual de sintaxis. El fragmento es ilustrativo, no una aplicación completa: app y db deben compartir la misma red si necesitan comunicarse.</figcaption></figure>

## 3. Diccionario de claves de Compose

| Clave | Tipo y valores frecuentes | Qué controla |
|---|---|---|
| services | Mapa de nombres | Componentes de la aplicación |
| image | nombre:tag o nombre@sha256:digest | Imagen a ejecutar |
| build | ruta o mapa con context, dockerfile, args, target | Construcción de imagen |
| ports | Lista: "127.0.0.1:8081:8080" | Publicación hacia el host |
| expose | Lista de puertos internos, p. ej. "5432" | Documenta puertos del servicio; no publica al host ni actúa como firewall |
| environment | Mapa o lista CLAVE=valor | Variables del proceso |
| env_file | Ruta o lista de archivos | Variables para el contenedor |
| volumes | Lista: datos:/ruta o ./archivo:/ruta:ro | Volumen nombrado o montaje del host |
| networks | Lista o mapa | Redes a las que se une el servicio |
| depends_on | Lista o mapa con condition | Orden de arranque y condiciones |
| healthcheck | test, interval, timeout, retries, start_period | Comprueba salud |
| restart | "no", always, on-failure, unless-stopped | Reinicio tras salida |
| command | Cadena o lista | Sobrescribe CMD de la imagen |
| entrypoint | Cadena o lista | Sobrescribe ENTRYPOINT de la imagen |
| user | UID, usuario o UID:GID | Usuario que ejecuta el proceso |
| working_dir | Ruta interna | Directorio de trabajo |
| profiles | Lista de perfiles | Servicios opcionales |
| secrets | Lista de referencias | Montajes de secretos autorizados |
| volumes (raíz) | Mapa de nombres | Declara volúmenes reutilizables |
| networks (raíz) | Mapa de redes | Declara redes de la aplicación |

`depends_on` largo admite `service_started`, `service_healthy` y `service_completed_successfully`. La segunda opción requiere una prueba de salud. `restart: on-failure:3` limita los reintentos por salidas con error; `always` puede arrancar tras reiniciar el motor incluso si se detuvo manualmente antes; `unless-stopped` respeta la detención manual. `healthcheck` no es un reiniciador.

## 4. Valores, redes y variables

```yaml
services:
  web:
    image: nginx:alpine
    ports:
      - "127.0.0.1:${WEB_PORT:-8088}:80"
    networks:
      - backend
networks:
  backend:
```

`WEB_PORT=8088` puede estar en `.env`. `${VAR}` sustituye la variable; `${VAR:-valor}` usa el valor alternativo si está vacía o ausente; `${VAR:?mensaje}` exige que tenga valor. Las variables del shell pueden prevalecer sobre `.env`; `--env-file` permite elegir otro archivo. `.env` no inyecta automáticamente todos sus valores al contenedor. Para ello usa `environment` o `env_file`.

Un mapeo de puertos se lee IP_HOST:PUERTO_HOST:PUERTO_CONTENEDOR. Sin IP explícita puede publicarse en todas las interfaces. Para laboratorios locales conserva `127.0.0.1`. Entre servicios de una red común usa el nombre del servicio y su puerto interno. `networks: [backend]` en un solo servicio no conecta mágicamente a los otros.

Montajes: `datos:/datos` usa un volumen gestionado; `./config:/app/config:ro` monta un archivo o carpeta del equipo en solo lectura. Un volumen no sustituye un respaldo. Nunca borres volúmenes para resolver problemas sin comprobar su contenido.

## 5. Construir imágenes: el contexto y las capas

<figure style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-referencia/diagrama-build.webp" alt="Ejemplo probado en el laboratorio previo: Dockerfile, build, imagen y contenedor." style="display:block;width:100%;height:auto" loading="lazy"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-referencia/diagrama-build.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen ↗</a><figcaption>Ejemplo probado en el laboratorio previo: Dockerfile, build, imagen y contenedor.</figcaption></figure>

El contexto es el conjunto de archivos accesibles a la construcción. El punto de `docker build -t biblioteca-demo:1 .` indica el directorio actual. Una imagen contiene capas de sistema de archivos y metadatos; instrucciones como CMD cambian metadatos, no necesariamente crean una capa de archivos. El constructor puede reutilizar resultados anteriores; cuando cambia una instrucción o sus entradas, las siguientes pueden requerir reconstrucción.

Un tag es una referencia que puede cambiar; un digest identifica contenido concreto. Usa bases mantenidas y actualízalas de manera controlada. Una imagen es distinta de un contenedor: este puede estar en ejecución, detenido o finalizado.

## 6. Diccionario de instrucciones Dockerfile

<figure style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-referencia/diagrama-dockerfile.webp" alt="Ejemplo visual de una app Node; requiere código y package.json, y la versión de la base es ilustrativa. ENTRYPOINT puede sobrescribirse y EXPOSE no publica puertos." style="display:block;width:100%;height:auto" loading="lazy"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-referencia/diagrama-dockerfile.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen ↗</a><figcaption>Ejemplo visual de una app Node; requiere código y package.json, y la versión de la base es ilustrativa. ENTRYPOINT puede sobrescribirse y EXPOSE no publica puertos.</figcaption></figure>

| Instrucción | Ejemplo | Función |
|---|---|---|
| FROM | FROM alpine:3.22 | Imagen base o inicio de etapa |
| WORKDIR | WORKDIR /app | Directorio de trabajo |
| COPY | COPY mensaje.txt . | Copia archivos desde el contexto |
| ADD | ADD archivo.tar.gz /app/ | Admite funciones adicionales como extracción de archivos tar locales |
| RUN | RUN mkdir -p /app | Ejecuta comandos al construir |
| ARG | ARG APP_VERSION=1 | Parámetro de build |
| ENV | ENV APP_ENV=demo | Variable persistente en la imagen y contenedor |
| EXPOSE | EXPOSE 3000 | Documenta el puerto de escucha, no lo publica |
| CMD | CMD ["cat", "/app/mensaje.txt"] | Comando o argumentos por defecto al iniciar |
| ENTRYPOINT | ENTRYPOINT ["cat"] | Ejecutable por defecto; admite override |
| USER | USER 1000:1000 | Usuario/grupo de ejecución |
| LABEL | LABEL org.opencontainers.image.title="Demo" | Metadatos de imagen |
| HEALTHCHECK | HEALTHCHECK CMD test -f /app/mensaje.txt | Comprobación periódica |
| COPY --from | COPY --from=build /app/dist /app | Copia artefactos de otra etapa |

La forma exec (`["programa", "argumento"]`) evita iniciar un shell implícitamente. La forma shell (`RUN echo hola`) ejecuta mediante shell. `RUN` ocurre al construir; `CMD` al iniciar. Con `ENTRYPOINT ["cat"]` y `CMD ["/app/mensaje.txt"]`, el segundo aporta argumentos por defecto; `docker run imagen /otra/ruta` los sustituye y `--entrypoint` permite cambiar el ejecutable.

No uses ARG ni ENV para secretos de build, porque pueden quedar en metadatos, historial o capas. Usa montajes de secretos de BuildKit. Evita copiar `.env`, credenciales y dependencias innecesarias; incluye `.dockerignore`. Prefiere un usuario no root cuando sea compatible y una base pequeña mantenida. En proyectos con lockfile, instala dependencias de manera reproducible y copia primero los manifiestos para aprovechar caché.

## 7. Ejercicio: construir y ejecutar una imagen propia

En una carpeta nueva (no dentro de los archivos activos de la biblioteca), crea `Dockerfile` y `mensaje.txt`.

```dockerfile
FROM alpine:3.22
WORKDIR /app
COPY mensaje.txt .
CMD ["cat", "/app/mensaje.txt"]
```

Contenido de `mensaje.txt`:

```text
Biblioteca: imagen construida correctamente.
```

```cmd
docker build -t biblioteca-demo:1 .
docker run --name biblioteca-demo-prueba biblioteca-demo:1
docker logs biblioteca-demo-prueba
```

Si el nombre ya existe, utiliza otro nombre o elimina únicamente el contenedor de demostración detenido, nunca los servicios de la biblioteca. El proceso imprime el mensaje y termina correctamente (Exited 0). No es un servidor; no necesita puerto.

Ahora puedes ejecutar lo mismo mediante un Compose separado:

```yaml
services:
  demo:
    build:
      context: .
      dockerfile: Dockerfile
    image: biblioteca-demo:1
```

```cmd
docker compose build
docker compose up
```

Con `build` Compose puede construir; con `image` identifica la imagen que se usará o etiquetará. Si ambos aparecen, `pull_policy` y los comandos elegidos afectan si se descarga o construye. Este ejemplo de Compose separado es complementario y no fue ejecutado en la sesión.

## 8. Comandos de consulta y diagnóstico

| Comando | Utilidad |
|---|---|
| docker compose config --quiet | Validar sin imprimir configuración |
| docker compose config | Ver modelo resuelto; puede revelar secretos |
| docker compose up -d | Crear/iniciar y aplicar cambios |
| docker compose up -d --build | Reconstruir servicios con build y aplicar |
| docker compose ps -a | Ver servicios, también detenidos |
| docker compose logs --tail 50 n8n | Revisar registros recientes |
| docker compose stop | Detener conservando contenedores |
| docker compose down | Retirar contenedores y redes del proyecto, sin borrar volúmenes nombrados por defecto |
| docker image ls | Listar imágenes locales |
| docker image inspect biblioteca-demo:1 | Revisar metadatos |
| docker build --no-cache -t biblioteca-demo:2 . | Construir sin reutilizar caché de instrucciones |

Evita `down -v` si quieres conservar la información. No pegues salidas con secretos en un chat público.

## 9. Recursos descargables

- [Dockerfile](contenido/construccion-agentes-ia-automatizacion/recursos/docker-referencia/Dockerfile)
- [mensaje.txt](contenido/construccion-agentes-ia-automatizacion/recursos/docker-referencia/mensaje.txt)
- [Compose de demostración](contenido/construccion-agentes-ia-automatizacion/recursos/docker-referencia/compose.yaml)
- [Plantilla dockerignore](contenido/construccion-agentes-ia-automatizacion/recursos/docker-referencia/dockerignore.example)

## 10. Documentación oficial para profundizar

- [Compose Specification](https://docs.docker.com/reference/compose-file/)
- [Claves de servicios](https://docs.docker.com/reference/compose-file/services/)
- [Compose Build Specification](https://docs.docker.com/reference/compose-file/build/)
- [Interpolación de variables](https://docs.docker.com/compose/how-tos/environment-variables/variable-interpolation/)
- [Redes de Compose](https://docs.docker.com/compose/how-tos/networking/)
- [Referencia Dockerfile](https://docs.docker.com/reference/dockerfile/)
- [Contexto de construcción](https://docs.docker.com/build/building/context/)
- [Buenas prácticas de construcción](https://docs.docker.com/build/building/best-practices/)
- [Secretos de build](https://docs.docker.com/build/building/secrets/)

Los dibujos son recursos conceptuales propios; cuando simplifican una configuración, utiliza los bloques copiables y la referencia oficial como fuente de sintaxis.

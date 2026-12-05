# Docker Compose: usa el nombre del servicio

**Nivel:** Principiante · **Tecnología:** Docker, Docker Compose, PostgreSQL, n8n

## El problema
Dentro de n8n, localhost señala al propio contenedor, no a PostgreSQL.



<figure class="lamina-apunte"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/diagrama-arquitectura.webp" alt="Servicios en una red de Docker Compose" loading="lazy" style="width:100%;height:auto"><figcaption>Servicios en una red de Docker Compose · Imagen reutilizada del Cuaderno de Apuntes.</figcaption><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/diagrama-arquitectura.webp">Ampliar imagen</a></figure>



## Cómo configurar la conexión
Si ambos servicios comparten la red de Compose y la base se llama postgres, configura host postgres y puerto interno 5432 en el cliente que está dentro de la red. Desde el equipo anfitrión necesitarías un puerto publicado o un acceso específico.

```yaml
services:
  postgres:
    image: postgres:16
  n8n:
    image: docker.n8n.io/n8nio/n8n:stable
```

Fragmento ilustrativo, no archivo listo para iniciar: faltan credenciales, configuración de persistencia y otros parámetros.

**Comprueba:** docker compose ps muestra servicios; docker compose config --quiet valida la configuración. Si falla una conexión, verifica estado, red, nombre, puerto y permisos antes de tocar volúmenes.

## Fuentes y alcance

- [Documentación o recurso](https://docs.docker.com/compose/how-tos/networking/)
- [Documentación o recurso](https://docs.docker.com/reference/cli/docker/compose/config)

*Consulta documental: 4 de diciembre de 2026. Los ejercicios son propuestas con datos ficticios, no nuevas ejecuciones comprobadas. No se requiere una captura del participante.*

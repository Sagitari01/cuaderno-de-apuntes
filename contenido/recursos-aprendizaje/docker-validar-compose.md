# Docker: revisa el Compose antes de levantar servicios

**Nivel:** Principiante · **Tecnología:** Docker, Docker Compose

## El problema

Un espacio mal puesto en YAML o una variable ausente puede impedir que inicie un servicio.

## Prueba segura

Abre la terminal en la carpeta donde guardaste compose.yaml y ejecuta:

```bash
docker compose config --quiet
```

Este comando valida la configuración sin arrancar servicios. Si hay un error, revisa la línea indicada, la indentación y el nombre del archivo. Si quieres ver la configuración resultante, utiliza docker compose config en privado: puede mostrar secretos resueltos.



<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/diagrama-arquitectura.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" alt="Ejemplo de servicios conectados en un proyecto de Docker Compose." loading="lazy"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/diagrama-arquitectura.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Ejemplo de servicios conectados en un proyecto de Docker Compose.</figcaption></figure>



```ejercicio
En una copia del YAML de práctica, altera la indentación de un servicio. Valida, lee el error, corrige la copia y vuelve a validar. No cambies el archivo de una instancia en uso.
```

[Apunte de Docker Compose](#/c/construccion-agentes-ia-automatizacion/docker-compose-avanzado) · [Referencia oficial del comando](https://docs.docker.com/reference/cli/docker/compose/config/).

---

*Cuaderno de Apuntes · Más allá de la clase · 04-12-2026. Ejercicios propuestos con datos ficticios; no implican una ejecución de laboratorio nueva.*

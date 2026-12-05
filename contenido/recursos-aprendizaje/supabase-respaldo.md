# Supabase: no confundas base en la nube con respaldo

**Nivel:** Principiante · **Tecnología:** Supabase, PostgreSQL

## El problema
Una base gestionada puede perder registros por una eliminación accidental. El plan gratuito no incluye acceso a respaldos automáticos descargables como prestación del plan de pago.



<figure class="lamina-apunte"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/postgresql-respaldo-restauracion/diagrama-respaldo-logico.webp" alt="Exportación y restauración en una base independiente" loading="lazy" style="width:100%;height:auto"><figcaption>Exportación y restauración en una base independiente · Imagen reutilizada del Cuaderno de Apuntes.</figcaption><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/postgresql-respaldo-restauracion/diagrama-respaldo-logico.webp">Ampliar imagen</a></figure>



## Qué hacer

Antes de cambios importantes, consulta la documentación de backups. Para proyectos gratuitos, Supabase recomienda exportaciones mediante su CLI con db dump y conservar copias fuera del servicio. Lee los requisitos de conexión y permisos. No pegues cadenas de conexión en herramientas públicas.

**Mini práctica sin credenciales:** escribe un plan con fecha de respaldo, ubicación privada, responsable y prueba de recuperación. La verificación debe restaurar en un destino independiente; no basta con tener un archivo.

[Apunte de respaldo](#/c/construccion-agentes-ia-automatizacion/postgresql-respaldo-restauracion).

## Fuentes y alcance

- [Documentación o recurso](https://supabase.com/docs/guides/platform/backups)
- [Documentación o recurso](https://supabase.com/pricing)

*Consulta documental: 4 de diciembre de 2026. Los ejercicios son propuestas con datos ficticios, no nuevas ejecuciones comprobadas. No se requiere una captura del participante.*

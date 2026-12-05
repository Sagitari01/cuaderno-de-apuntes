# PostgreSQL: registra un evento una sola vez

**Nivel:** Intermedio · **Tecnología:** PostgreSQL, SQL, Webhooks

## El problema
Un emisor puede repetir una solicitud si no recibe respuesta. Si insertas sin control, puedes duplicar un registro.

## Ejemplo en una base de práctica

```sql
CREATE TEMP TABLE eventos_demo (
  evento_id text PRIMARY KEY,
  descripcion text NOT NULL
);
INSERT INTO eventos_demo VALUES ('evt-001','Solicitud de libro')
ON CONFLICT (evento_id) DO NOTHING;
INSERT INTO eventos_demo VALUES ('evt-001','Solicitud de libro')
ON CONFLICT (evento_id) DO NOTHING;
SELECT count(*) FROM eventos_demo;
```

Ejecuta las instrucciones en la misma sesión SQL. El resultado esperado es 1. La clave primaria impide repetir el identificador y DO NOTHING omite la inserción conflictiva.

Para actualizar un registro deliberadamente existe DO UPDATE, pero no es equivalente a ignorar un evento repetido. En un flujo real usa parámetros SQL y diseña los efectos externos para que no se dupliquen.

**Desafío:** agrega evt-002. ¿Cuántas filas quedan?

## Fuentes y alcance

- [Documentación o recurso](https://www.postgresql.org/docs/16/sql-insert.html)

*Consulta documental: 4 de diciembre de 2026. Los ejercicios son propuestas con datos ficticios, no nuevas ejecuciones comprobadas. No se requiere una captura del participante.*

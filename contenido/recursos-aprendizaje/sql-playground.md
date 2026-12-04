# Practica SQL en el navegador

**Nivel:** Principiante · **Tecnología:** PostgreSQL, SQL

## Una tabla para experimentar

En [Postgres Playground de Crunchy Data](https://www.crunchydata.com/developers/tutorials), busca el tutorial Learn SQL o psql basics. El sitio ofrece ejercicios guiados en inglés con datos de ejemplo. No subas datos reales.

## Aprende a preguntar a una base de datos

Este ejemplo es independiente de la tabla que prepara el simulador:

```sql
SELECT titulo, autor
FROM libros
ORDER BY titulo;
```

SELECT elige columnas; FROM indica la tabla; ORDER BY ordena el resultado. Para ejecutarlo necesitas una tabla libros con esas columnas, como la del laboratorio Biblioteca. En el simulador utiliza los nombres de las tablas que aparezcan en su tutorial.

**Desafío:** encuentra una tabla de ejemplo y consulta solamente dos columnas. Luego agrega un orden al resultado.

[Apunte de SQL](#/c/construccion-agentes-ia-automatizacion/sql-postgresql-supabase) · catálogo de tutoriales consultado 04-12-2026; no se verificó la sesión de ejecución.

---

*Cuaderno de Apuntes · Más allá de la clase · 04-12-2026. Ejercicios propuestos con datos ficticios; no implican una ejecución de laboratorio nueva.*

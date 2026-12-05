# Make: filtra antes de consumir créditos

**Nivel:** Principiante · **Tecnología:** Make

## El problema
Si procesas diez solicitudes pero solo dos están pendientes, llamar a IA diez veces desperdicia trabajo.

## Cómo hacerlo

1. En un escenario de prueba, conecta el módulo de entrada con el siguiente módulo.
2. Pulsa la línea de conexión y configura un filtro denominado Solo pendientes.
3. Mapea el campo estado, selecciona una comparación de igualdad y escribe pendiente.
4. Coloca la llamada a IA después del filtro; usa inicialmente un módulo sin efectos externos.

<figure><img src="contenido/make/imagenes/m03/make-m03-11-filtro-prioridad-igual-alta.webp" alt="Filtro real de Make que compara un campo con un valor" style="width:100%;height:auto" loading="lazy"><figcaption>Captura reutilizada: el operador de igualdad compara prioridad con alta. Para este ejercicio sustituye ambos por estado y pendiente.</figcaption></figure>

**Resultado esperado:** si pasan dos registros, solo esos dos llegan al módulo posterior. El disparador y los módulos previos también pueden consumir créditos; el ahorro exacto depende de la ejecución.

```ejercicio
Prueba tres registros: pendiente, cerrado y pendiente. Predice cuántos pasan antes de ejecutar.
```

## Fuentes y alcance

- [Documentación o recurso](https://help.make.com/filtering)

*Consulta documental: 4 de diciembre de 2026. Los ejercicios son propuestas con datos ficticios, no nuevas ejecuciones comprobadas. No se requiere una captura del participante.*

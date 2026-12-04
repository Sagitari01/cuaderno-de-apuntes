# n8n: fija datos y repite pruebas sin llamar otra vez a la IA

**Nivel:** Principiante · **Tecnología:** n8n, IA

## El problema

Si cada cambio en un nodo posterior vuelve a pedir una respuesta a una API, gastas tiempo y cuota. Durante el desarrollo puedes conservar un resultado de prueba.

## Paso a paso

1. Abre un workflow de práctica con **Manual Trigger** y **Edit Fields**.
2. En Edit Fields agrega un campo de texto llamado titulo con el valor La tregua. Ejecuta el nodo.
3. En **OUTPUT**, pulsa **Pin data** (chincheta). Verifica que los datos estén fijados.
4. Conecta otro Edit Fields y agrega un campo estado con valor disponible. Ejecuta la prueba.
5. Desfija los datos antes de la comprobación final y ejecuta nuevamente.

El ejemplo no requiere IA ni credenciales. Si luego utilizas un nodo LLM con una sola salida principal, puedes fijar su respuesta de prueba de la misma manera.

```json
{"titulo":"La tregua","estado":"disponible"}
```

## Qué debes observar

Mientras se reutilizan los datos fijados, el nodo de origen no necesita obtener una respuesta nueva en esas ejecuciones manuales. Producción no utiliza los datos fijados. No fijes datos personales ni secretos.

```ejercicio
Cambia el estado a no_disponible y repite la prueba. Explica qué datos se conservaron y qué nodo cambió.
```

[Documentación oficial: Pin and mock data](https://docs.n8n.io/build/work-with-data/pin-and-mock-data) · consultada 04-12-2026.

---

*Cuaderno de Apuntes · Más allá de la clase · 04-12-2026. Ejercicios propuestos con datos ficticios; no implican una ejecución de laboratorio nueva.*

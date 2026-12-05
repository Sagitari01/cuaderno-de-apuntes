# Aprende jugando: encuentra identificadores con Regex101

**Nivel:** Principiante · **Tecnología:** Expresiones regulares, JSON

## El desafío
Imagina que recibes texto con números de solicitud. Quieres encontrar solo aquellos que siguen el formato SOL- seguido de cuatro dígitos.

Abre [Regex101](https://regex101.com/), selecciona JavaScript como motor y pega esta expresión:

```regex
\bSOL-[0-9]{4}\b
```

En el área de prueba utiliza:
```text
SOL-1234
SOL-5678
SOL-12
OTRO-1234
```

**Resultado esperado:** coinciden las dos primeras líneas. Los corchetes indican dígitos, las llaves indican cantidad y la frontera de palabra evita coincidencias parciales comunes. Activa la búsqueda global si quieres ver todas las coincidencias.

**Desafío:** permite cinco dígitos. No pegues texto privado ni guardes ejemplos con información sensible. La edición básica está disponible en web; algunas funciones extra son Pro.

## Fuentes y alcance

- [Documentación o recurso](https://regex101.com/)
- [Documentación o recurso](https://docs.regex101.com/editor/pattern-and-flags/)

*Consulta documental: 4 de diciembre de 2026. Los ejercicios son propuestas con datos ficticios, no nuevas ejecuciones comprobadas. No se requiere una captura del participante.*

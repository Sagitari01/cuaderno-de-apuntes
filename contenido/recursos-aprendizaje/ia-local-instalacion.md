# Instala Ollama: primeros modelos y diagnóstico

**Nivel:** Principiante · **Tecnología:** IA, Ollama

## 1. Elige un modelo antes de instalarlo

Utiliza el [recomendador](contenido/recursos-aprendizaje/ia-local/index.html). Si no aparece un candidato, no descargues un modelo grande por probar. Revisa la memoria disponible, el contexto y la documentación de compatibilidad. Reserva además espacio para instalar Ollama (en Windows la documentación indica al menos 4 GB para la aplicación).

## 2. Instala el motor

| Sistema | Procedimiento |
|---|---|
| Windows | Descarga el instalador oficial y comprueba los requisitos del sistema y los controladores. |
| macOS | Descarga el paquete oficial, copia la aplicación a Applications y abre Ollama. |
| Linux | Sigue la instalación oficial de tu arquitectura, inspeccionando el script antes de ejecutarlo; comprueba el servicio. |

[Descarga oficial](https://ollama.com/download). Si estás en Linux, consulta [los procedimientos de instalación y servicio](https://docs.ollama.com/linux). No necesitas configurar un contenedor para empezar.

## 3. Primeros comandos

Abre una terminal. El ejemplo usa un modelo pequeño del catálogo oficial; utiliza otro si tu equipo lo requiere.

```bash
ollama --version
ollama pull qwen2.5:0.5b
ollama list
ollama run qwen2.5:0.5b
```

La descarga necesita conexión y espacio. Después, dentro de la conversación, escribe «Clasifica una solicitud de biblioteca como consulta o préstamo». Sal con `/bye`. En otra terminal, mientras el modelo esté cargado, revisa:

```bash
ollama ps
ollama show qwen2.5:0.5b
```

El primer comando informa los modelos cargados y su reparto CPU/GPU; el segundo muestra información del modelo. Un modelo listado en disco no está necesariamente ocupando toda su memoria en ejecución.

## 4. Configuración local

Ollama escucha por defecto en 127.0.0.1:11434. No expongas el servicio a Internet. Puedes indicar una ubicación distinta de modelos con OLLAMA_MODELS, siguiendo las instrucciones de tu sistema y reiniciando Ollama. Para deshabilitar funciones en la nube, la documentación describe OLLAMA_NO_CLOUD=1 y disable_ollama_cloud en server.json. Esto no controla las conexiones de otras aplicaciones.

## 5. Si algo falla

| Síntoma | Revisa primero |
|---|---|
| No reconoce ollama | Instalación, PATH y terminal nueva |
| No conecta | Aplicación o servicio en ejecución |
| Falta memoria | Modelo menor, contexto menor, cierra aplicaciones |
| CPU en lugar de GPU | Controladores, compatibilidad y ollama ps |
| Descarga interrumpida | Red y espacio libre |

**Actividad:** guarda la salida de ollama list, ollama show y ollama ps; pregunta por una solicitud ficticia y evalúa si la respuesta coincide con tu intención. La actividad es una propuesta, no una ejecución verificada.

## Fuentes y alcance

- [https://docs.ollama.com/windows](https://docs.ollama.com/windows)
- [https://docs.ollama.com/macos](https://docs.ollama.com/macos)
- [https://docs.ollama.com/linux](https://docs.ollama.com/linux)
- [https://docs.ollama.com/cli](https://docs.ollama.com/cli)
- [https://docs.ollama.com/faq](https://docs.ollama.com/faq)

*Cuaderno de Apuntes · Más allá de la clase · IA local · 05-12-2026. Base técnica: investigaciones Gemini fases 1 y 2; contraste documental de fuentes oficiales. Ejercicios propuestos, no evidencia de ejecución.*

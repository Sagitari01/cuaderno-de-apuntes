SELECT id, metadata, content, extensions.vector_dims(embedding) AS dimensiones
FROM public.biblioteca_documentos ORDER BY id;

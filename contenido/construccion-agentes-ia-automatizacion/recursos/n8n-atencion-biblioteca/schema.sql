-- Datos exclusivamente ficticios. No elimina ni modifica tablas existentes de biblioteca.
BEGIN;
CREATE SCHEMA IF NOT EXISTS biblioteca_atencion;
CREATE TABLE IF NOT EXISTS biblioteca_atencion.socios (
 socio_id text PRIMARY KEY, alias text NOT NULL, membresia text NOT NULL
);
INSERT INTO biblioteca_atencion.socios VALUES
 ('SOC-101','Lector de prueba 101','general'),
 ('SOC-102','Lector de prueba 102','investigacion'),
 ('SOC-103','Lector de prueba 103','general')
ON CONFLICT (socio_id) DO NOTHING;
CREATE TABLE IF NOT EXISTS biblioteca_atencion.tickets (
 ticket_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 solicitud_id text NOT NULL UNIQUE, entrada jsonb NOT NULL, socio_id text NOT NULL,
 categoria text NOT NULL CHECK (categoria IN ('coleccion', 'actividades', 'espacios', 'orientacion', 'prestamos', 'conservacion', 'privacidad', 'accesibilidad', 'sin_clasificar')),
 prioridad text NOT NULL CHECK (prioridad IN ('baja','media','alta')),
 cola text NOT NULL CHECK (cola IN ('atencion', 'circulacion', 'conservacion', 'extension', 'privacidad', 'referencia', 'revision')),
 estado text NOT NULL CHECK (estado IN ('pendiente_revision','borrador_pendiente')),
 motivo text NOT NULL, borrador text, creado_en timestamptz NOT NULL DEFAULT now(),
 CHECK ((estado='pendiente_revision' AND borrador IS NULL) OR (estado='borrador_pendiente' AND borrador IS NOT NULL)),
 CHECK (categoria NOT IN ('privacidad','conservacion','prestamos','accesibilidad','sin_clasificar') OR estado='pendiente_revision')
);
COMMIT;

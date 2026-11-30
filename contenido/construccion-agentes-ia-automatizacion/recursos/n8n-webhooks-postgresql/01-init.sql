CREATE TABLE libros (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  titulo text NOT NULL,
  autor text NOT NULL
);
CREATE TABLE prestamos (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  libro_id integer NOT NULL REFERENCES libros(id),
  lector text NOT NULL,
  fecha date NOT NULL DEFAULT CURRENT_DATE,
  devuelto boolean NOT NULL DEFAULT false
);
INSERT INTO libros (titulo, autor) VALUES
 ('El principito','Antoine de Saint-Exupéry'),
 ('La tregua','Mario Benedetti'),
 ('Sub terra','Baldomero Lillo');
INSERT INTO prestamos (libro_id,lector,devuelto) VALUES
 (1,'Ana',false),(2,'Luis',true);
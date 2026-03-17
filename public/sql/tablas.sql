CREATE TABLE clientes(
    rut VARCHAR(12) PRIMARY KEY,
    nombre VARCHAR(100)
);

CREATE TABLE direcciones(
    id_direccion SERIAL PRIMARY KEY,
    rut VARCHAR(12),
    direccion TEXT,
    FOREIGN KEY (rut) REFERENCES clientes(rut)
);

CREATE TABLE productos(
    id_producto SERIAL PRIMARY KEY,
    nombre VARCHAR(100),
    precio INT,
    stock INT
);

CREATE TABLE ordenes(
    id_orden SERIAL PRIMARY KEY,
    rut VARCHAR(12),
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (rut) REFERENCES clientes(rut)
);

CREATE TABLE lista_productos(
    id SERIAL PRIMARY KEY,
    id_orden INT,
    id_producto INT,
    cantidad INT,
    FOREIGN KEY (id_orden) REFERENCES ordenes(id_orden),
    FOREIGN KEY (id_producto) REFERENCES productos(id_producto)
);

CREATE TABLE despachos(
    id_despacho SERIAL PRIMARY KEY,
    id_orden INT,
    id_direccion INT,
    estado VARCHAR(50),
    FOREIGN KEY (id_orden) REFERENCES ordenes(id_orden),
    FOREIGN KEY (id_direccion) REFERENCES direcciones(id_direccion)
);


INSERT INTO clientes VALUES
('11111111-1','Juan Perez'),
('22222222-2','Maria Soto');

INSERT INTO direcciones(rut,direccion) VALUES
('11111111-1','Puente Alto 123'),
('11111111-1','Santiago Centro 456'),
('22222222-2','La Florida 789');

INSERT INTO productos(nombre,precio,stock) VALUES
('Laptop',800000,10),
('Mouse',10000,50),
('Teclado',20000,30);

SELECT * FROM clientes;
SELECT * FROM productos;
SELECT * FROM ordenes;
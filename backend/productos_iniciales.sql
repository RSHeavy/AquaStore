-- Categorías y productos que ya aparecen en js/products.js.
-- Los IDs de producto coinciden con los que envía el catálogo.
INSERT IGNORE INTO categorias (id_categoria, nombre, descripcion) VALUES
    (1, 'Peces', 'Peces para acuario'),
    (2, 'Plantas', 'Plantas para acuario'),
    (3, 'Alimentos', 'Alimento para peces'),
    (4, 'Accesorios', 'Accesorios para acuario');

INSERT IGNORE INTO productos
    (id_producto, id_categoria, nombre, presentacion, descripcion, precio, stock, imagen, estatus)
VALUES
    (1, 1, 'Pez Ángel', 'Unidad', 'Pez Ángel para acuario.', 100.00, 0, 'img/fishes/angel.jpg', 1),
    (2, 2, 'Cola de Zorro', 'Unidad', 'Planta natural Cola de Zorro.', 99.00, 0, 'img/plants/Cola de zorro.png', 1),
    (3, 3, 'LOMAS Hojuelas', 'Paquete', 'Alimento en hojuelas para peces.', 149.00, 0, 'img/fod/LOMAS hojuelas.png', 1),
    (4, 4, 'Filtro', 'Unidad', 'Filtro para acuario.', 499.00, 0, 'img/accessories/filtro.jpg', 1),
    (5, 4, 'Red para peces', 'Unidad', 'Red para peces de acuario.', 149.00, 0, 'img/accessories/red para peces.jpeg', 1);

<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
session_start();

// Responde en JSON y termina el archivo.
function responder(int $estado, array $datos): never
{
    http_response_code($estado);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    exit;
}

// Solo una persona con sesión puede consultar o cambiar sus favoritos.
if (!isset($_SESSION['id_clie'])) {
    responder(401, [
        'ok' => false,
        'mensaje' => 'Inicia sesión para agregar productos a favoritos.'
    ]);
}

try {
    require_once __DIR__ . '/Conexion.php';
    $pdo = Conexion::obtener();
    $idCliente = (int) $_SESSION['id_clie'];

    // GET devuelve los favoritos del cliente que inició sesión.
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $consulta = $pdo->prepare(
            'SELECT id_producto, fecha_agregado FROM favoritos
             WHERE id_clie = :id_clie ORDER BY fecha_agregado DESC'
        );
        $consulta->execute([':id_clie' => $idCliente]);
        responder(200, ['ok' => true, 'favoritos' => $consulta->fetchAll()]);
    }

    if (!in_array($_SERVER['REQUEST_METHOD'], ['POST', 'DELETE'], true)) {
        header('Allow: GET, POST, DELETE');
        responder(405, ['ok' => false, 'mensaje' => 'Método no permitido.']);
    }

    // POST y DELETE reciben el ID del producto en formato JSON.
    $datos = json_decode(file_get_contents('php://input'), true);
    $idProducto = filter_var(
        is_array($datos) ? ($datos['id_producto'] ?? null) : null,
        FILTER_VALIDATE_INT
    );

    if (!$idProducto || $idProducto < 1) {
        responder(422, ['ok' => false, 'mensaje' => 'El producto no es válido.']);
    }

    // La tabla favoritos exige que el producto exista primero en productos.
    $buscarProducto = $pdo->prepare(
        'SELECT 1 FROM productos WHERE id_producto = :id_producto LIMIT 1'
    );
    $buscarProducto->execute([':id_producto' => $idProducto]);
    if (!$buscarProducto->fetch()) {
        responder(404, ['ok' => false, 'mensaje' => 'El producto todavía no está registrado en la base de datos.']);
    }

    if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
        $quitar = $pdo->prepare(
            'DELETE FROM favoritos WHERE id_clie = :id_clie AND id_producto = :id_producto'
        );
        $quitar->execute([':id_clie' => $idCliente, ':id_producto' => $idProducto]);
        responder(200, ['ok' => true, 'mensaje' => 'Producto quitado de favoritos.']);
    }

    // Evita guardar el mismo producto dos veces para el mismo cliente.
    $consulta = $pdo->prepare(
        'SELECT 1 FROM favoritos
         WHERE id_clie = :id_clie AND id_producto = :id_producto
         LIMIT 1'
    );
    $consulta->execute([
        ':id_clie' => $idCliente,
        ':id_producto' => $idProducto
    ]);

    if ($consulta->fetch()) {
        responder(409, ['ok' => false, 'mensaje' => 'Este producto ya está en tus favoritos.']);
    }

    $guardar = $pdo->prepare(
        'INSERT INTO favoritos (id_clie, id_producto)
         VALUES (:id_clie, :id_producto)'
    );
    $guardar->execute([
        ':id_clie' => $idCliente,
        ':id_producto' => $idProducto
    ]);

    responder(201, ['ok' => true, 'mensaje' => 'Producto agregado a favoritos.']);
} catch (Throwable $error) {
    error_log('Error al agregar favorito: ' . $error->getMessage());
    responder(500, ['ok' => false, 'mensaje' => 'No se pudo guardar el favorito.']);
}

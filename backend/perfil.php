<?php
declare(strict_types= 1);

header('Content-Type: application/json; charset=utf-8');
session_start();

function responder (int $estado, array $datos): never {
    http_response_code($estado);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    exit;
}

if (!isset($_SESSION['id_clie'])) {
    responder(401, [
        'ok'=> false,
        'mensaje' => 'Inicia sesión para ver tu perfil'
    ]);
}

try {
    require_once __DIR__ . '/Conexion.php';

    $pdo = Conexion::obtener();

    $consulta = $pdo->prepare(
        'SELECT nombre_completo, correo_electronico, telefono, fecha_nacimiento
           FROM usuarios
          WHERE id_clie = :id
          LIMIT 1'
    );

    $consulta->execute([':id' => (int) $_SESSION['id_clie']]);

    $usuario = $consulta->fetch();

    if (!$usuario) {
        responder(404, [
            'ok' => false,
            'mensaje' => 'No se encomtró el usuario'
        ]);
    }

    responder(200, [
        'ok' => true,
        'usuario' => [
           'nombre' => $usuario['nombre_completo'],
           'correo' => $usuario['correo_electronico'],
           'telefono' => $usuario['telefono'],
           'fecha' => $usuario['fecha_nacimiento']
        ]
    ]);


} catch (Throwable $e) {
    error_log('Error al obtenr el perfil: ' . $e->getMessage());

    responder(500, [
        'ok' => false,
        'mensaje' => 'Ocurrió un error en el servidor'
    ]);
}
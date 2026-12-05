<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

session_start();

// Comprobar si existe un usuario autenticado.
if (!isset($_SESSION['id_clie'])) {
    http_response_code(401);

    echo json_encode([
        'ok' => false,
        'autenticado' => false,
        'mensaje' => 'No has iniciado sesión.'
    ]);

    exit;
}

// El usuario sí tiene una sesión activa.
echo json_encode([
    'ok' => true,
    'autenticado' => true,
    'id_usuario' => (int)$_SESSION['id_clie']
]);
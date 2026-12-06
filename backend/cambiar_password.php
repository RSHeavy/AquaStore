<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
session_start();

function responder(int $estado, array $datos): never
{
    http_response_code($estado);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    responder(405, [
        'ok' => false,
        'mensaje' => 'Método no permitido.'
    ]);
}

$idUsuario = (int)($_SESSION['id_clie'] ?? 0);

if ($idUsuario <= 0) {
    responder(401, [
        'ok' => false,
        'mensaje' => 'Inicia sesión para cambiar tu contraseña.'
    ]);
}

$datos = json_decode(file_get_contents('php://input'), true);

if (!is_array($datos)) {
    responder(400, [
        'ok' => false,
        'mensaje' => 'Los datos enviados no son válidos.'
    ]);
}

$passwordActual = (string)($datos['passwordActual'] ?? '');
$passwordNueva = (string)($datos['passwordNueva'] ?? '');

$esContrasenaFuerte =
    strlen($passwordNueva) >= 8
    && preg_match('/[A-ZÁÉÍÓÚÑ]/u', $passwordNueva)
    && preg_match('/[a-záéíóúñ]/u', $passwordNueva)
    && preg_match('/\d/', $passwordNueva)
    && preg_match('/[^A-Za-zÁÉÍÓÚÑáéíóúñ\d]/u', $passwordNueva);

if ($passwordActual === '' || !$esContrasenaFuerte) {
    responder(422, [
        'ok' => false,
        'mensaje' => 'Verifica la contraseña actual y los requisitos de la nueva.'
    ]);
}

try {
    require_once __DIR__ . '/Conexion.php';
    $pdo = Conexion::obtener();

    $consulta = $pdo->prepare(
        'SELECT password FROM usuarios WHERE id_clie = :id LIMIT 1'
    );
    $consulta->execute([':id' => $idUsuario]);
    $usuario = $consulta->fetch();

    if (!$usuario || !password_verify($passwordActual, $usuario['password'])) {
        responder(401, [
            'ok' => false,
            'mensaje' => 'La contraseña actual es incorrecta.'
        ]);
    }

    $hash = password_hash($passwordNueva, PASSWORD_DEFAULT);

    $actualizar = $pdo->prepare(
        'UPDATE usuarios SET password = :password WHERE id_clie = :id'
    );
    $actualizar->execute([
        ':password' => $hash,
        ':id' => $idUsuario
    ]);

    session_regenerate_id(true);

    responder(200, [
        'ok' => true,
        'mensaje' => 'Tu contraseña se actualizó correctamente.'
    ]);
} catch (Throwable $error) {
    error_log('Error al cambiar contraseña: ' . $error->getMessage());
    responder(500, [
        'ok' => false,
        'mensaje' => 'No se pudo cambiar la contraseña.'
    ]);
}
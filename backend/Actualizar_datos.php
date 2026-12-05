<?php

declare(strict_types= 1);

header("Content-Type: application/json; charset=UTF-8");
session_start();

function responder (int $estado, array $datos): never {
    http_response_code($estado);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    responder(405, [ 
        "ok" => false,
        "mensaje" => "Método no permitido"
    ]);
}

$idUsuario = (int)($_SESSION["id_clie"] ?? 0);

if ($idUsuario <= 0) {
    responder(401, [
        "ok" => false,
        "mensaje" => "Inicia sesión para actualizar tus datos"
    ]);
}

$contenido =file_get_contents("php://input");
$datos =json_decode($contenido, true);

if (!is_array($datos)) {
    responder(400, [
        "ok" => false,
        "mensaje" => "Datos inválidos"
    ]);
}

$nombre = trim((string) ($datos['nombre'] ?? ''));
$correo = trim((string)($datos['correo'] ?? ''));
$telefono = trim((string)($datos['telefono'] ?? ''));
$fecha = trim((string)($datos['fecha'] ?? ''));

if ($nombre === '' || mb_strlen($nombre) > 50 || !filter_var($correo, FILTER_VALIDATE_EMAIL) || strlen($correo) > 50|| !preg_match('/^[0-9]{10}$/', $telefono)) {
    responder(422, [
        'ok' => false,
        'mensaje' => 'Revisa el nombre, el correo y el teléfono.'
    ]);
}

$zonaHoraria = new DateTimeZone('America/Mexico_City');

$fechaObjeto = DateTimeImmutable::createFromFormat(
    '!Y-m-d',
    $fecha,
    $zonaHoraria
);

$hoy = new DateTimeImmutable('today', $zonaHoraria);

if (
    !$fechaObjeto
    || $fechaObjeto->format('Y-m-d') !== $fecha
    || $fechaObjeto > $hoy
) {
    responder(422, [
        'ok' => false,
        'mensaje' => 'La fecha de nacimiento no es válida.'
    ]);
}

try {
    require_once __DIR__ . '/Conexion.php';
    $pdo = Conexion::obtener();

    $consulta = $pdo->prepare(
        'UPDATE usuarios
         SET nombre_completo = :nombre,
             correo_electronico = :correo,
             telefono = :telefono,
             fecha_nacimiento = :fecha
         WHERE id_clie = :id'
    );

    $consulta->execute([
        ':nombre' => $nombre,
        ':correo' => $correo,
        ':telefono' => $telefono,
        ':fecha' => $fecha,
        ':id' => $idUsuario
    ]);

    responder(200, [
        'ok' => true,
        'mensaje' => 'Tu información se actualizó correctamente.'
    ]);
} catch (PDOException $error) {
    if ($error->getCode() === '23000') {
        responder(409, [
            'ok' => false,
            'mensaje' => 'Ese correo ya está asociado a otra cuenta.'
        ]);
    }

    error_log('Error al actualizar perfil: ' . $error->getMessage());
    responder(500, [
        'ok' => false,
        'mensaje' => 'No se pudo actualizar tu información.'
    ]);
} catch (Throwable $error) {
    error_log('Error al actualizar perfil: ' . $error->getMessage());
    responder(500, [
        'ok' => false,
        'mensaje' => 'Ocurrió un error en el servidor.'
    ]);
}
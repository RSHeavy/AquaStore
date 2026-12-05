<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

function responder(int $estado, array $respuesta): never
{
    http_response_code($estado);
    echo json_encode($respuesta, JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    responder(405, ['ok' => false, 'mensaje' => 'Método no permitido.']);
}

$datos = json_decode(file_get_contents('php://input'), true);
if (!is_array($datos)) {
    responder(400, ['ok' => false, 'mensaje' => 'La solicitud no contiene datos válidos.']);
}

$nombre = trim((string)($datos['nombre'] ?? ''));
$correo = trim((string)($datos['email'] ?? ''));
$password = (string)($datos['password'] ?? '');
$telefono = trim((string)($datos['telefono'] ?? ''));
$fecha = trim((string)($datos['fechaNacimiento'] ?? ''));

if ($nombre === '' || mb_strlen($nombre) > 50 || !filter_var($correo, FILTER_VALIDATE_EMAIL) || strlen($correo) > 50
    || strlen($password) < 8 || !preg_match('/[A-ZÁÉÍÓÚÑ]/u', $password)
    || !preg_match('/[a-záéíóúñ]/u', $password) || !preg_match('/\d/', $password)
    || !preg_match('/[^A-Za-zÁÉÍÓÚÑáéíóúñ\d]/u', $password)
    || !preg_match('/^[0-9]{10}$/', $telefono)) {
    responder(422, ['ok' => false, 'mensaje' => 'Revisa el nombre, correo, contraseña y teléfono.']);
}

$fechaObjeto = DateTimeImmutable::createFromFormat('!Y-m-d', $fecha);
if (!$fechaObjeto || $fechaObjeto->format('Y-m-d') !== $fecha) {
    responder(422, ['ok' => false, 'mensaje' => 'La fecha de nacimiento no es válida.']);
}

try {
    require_once __DIR__ . '/Conexion.php';
    $pdo = Conexion::obtener();
    $sentencia = $pdo->prepare(
        'INSERT INTO usuarios (nombre_completo, correo_electronico, password, telefono, fecha_nacimiento)
         VALUES (:nombre, :correo, :password, :telefono, :fecha)'
    );
    $sentencia->execute([
        ':nombre' => $nombre,
        ':correo' => $correo,
        ':password' => password_hash($password, PASSWORD_DEFAULT),
        ':telefono' => $telefono,
        ':fecha' => $fecha,
    ]);

    responder(201, ['ok' => true, 'mensaje' => 'Tu cuenta se creó correctamente.']);
} catch (PDOException $error) {
    if ($error->getCode() === '23000') {
        responder(409, ['ok' => false, 'mensaje' => 'Ese correo electrónico ya está registrado.']);
    }
    error_log('Error al registrar usuario: ' . $error->getMessage());
    responder(500, ['ok' => false, 'mensaje' => 'No se pudo crear la cuenta. Inténtalo más tarde.']);
} catch (Throwable $error) {
    error_log('Error al registrar usuario: ' . $error->getMessage());
    responder(500, ['ok' => false, 'mensaje' => 'El servidor no está configurado para registrar usuarios.']);
}

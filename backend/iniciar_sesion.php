<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

// Función para responder al navegador.
function responder(int $estado, array $respuesta): never
{
    http_response_code($estado);
    echo json_encode($respuesta, JSON_UNESCAPED_UNICODE);
    exit;
}

// Comprobar que la solicitud sea POST.
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');

    responder(405, [
        'ok' => false,
        'mensaje' => 'Método no permitido.'
    ]);
}

// Recibir los datos enviados desde JavaScript.
$datos = json_decode(file_get_contents('php://input'), true);

// Comprobar que los datos sean correctos.
if (!is_array($datos)) {
    responder(400, [
        'ok' => false,
        'mensaje' => 'Los datos enviados no son válidos.'
    ]);
}

// Obtener correo y contraseña.
$correo = trim((string)($datos['email'] ?? ''));
$password = (string)($datos['password'] ?? '');

if (!filter_var($correo, FILTER_VALIDATE_EMAIL) || $password === '') {
    responder(422, [
        'ok' => false,
        'mensaje' => 'Ingresa un correo y contraseña válidos.'
    ]);
}


try {

    require_once __DIR__ . '/Conexion.php';

    // Obtener la conexión a MySQL.
    $pdo = Conexion::obtener();

    // Buscar al usuario por su correo.
    $sentencia = $pdo->prepare(
        'SELECT id_clie, nombre_completo, correo_electronico, password
         FROM usuarios
         WHERE correo_electronico = :correo
         LIMIT 1'
    );

    $sentencia->execute([
        ':correo' => $correo
    ]);

    $usuario = $sentencia->fetch();

} catch (Throwable $error) {

    error_log('Error al iniciar sesión: ' . $error->getMessage());

    responder(500, [
        'ok' => false,
        'mensaje' => 'Ocurrió un error en el servidor.'
    ]);
}

if (!$usuario || !password_verify($password, $usuario['password'])) {

    responder(401, [
        'ok' => false,
        'mensaje' => 'Correo o contraseña incorrectos.'
    ]);

}


session_start();

session_regenerate_id(true);

// Guardar el identificador del usuario.
$_SESSION['id_clie'] = (int)$usuario['id_clie'];

// Responder que el inicio de sesión fue correcto.
responder(200, [
    'ok' => true,
    'mensaje' => 'Inicio de sesión correcto.',
    'usuario' => [
        'id' => (int)$usuario['id_clie'],
        'nombre' => $usuario['nombre_completo'],
        'correo' => $usuario['correo_electronico']
    ]
]);


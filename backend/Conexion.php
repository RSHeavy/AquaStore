<?php
declare(strict_types=1);

/** Administra una conexión PDO reutilizable a MySQL. */
final class Conexion
{
    private static ?PDO $conexion = null;

    public static function obtener(): PDO
    {
        if (self::$conexion instanceof PDO) {
            return self::$conexion;
        }

        // En compose.yml, PHP y MySQL comparten la red `red_practica`;
        // por eso MySQL se alcanza por el nombre del servicio `db`.
        $host = getenv('DB_HOST') ?: 'db';
        $puerto = getenv('DB_PORT') ?: '3306';
        $base = getenv('DB_NAME') ?: 'db_sistema_u4';
        $usuario = getenv('DB_USER') ?: 'root';
        $contrasena = getenv('DB_PASSWORD') ?: 'root';

        if ($usuario === false || $contrasena === false) {
            throw new RuntimeException('Configura DB_USER y DB_PASSWORD en el entorno del servidor.');
        }

        $dsn = "mysql:host={$host};port={$puerto};dbname={$base};charset=utf8mb4";
        
        self::$conexion = new PDO($dsn, $usuario, $contrasena, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);

        return self::$conexion;
    }
}

async function verificarSesion() {
    try {
        const respuesta = await fetch("backend/verificar_sesion.php");

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            console.log(resultado.mensaje);
            return false;
        }

        const sesion = document.getElementById("icono-sesion");

        if(sesion) {
            sesion.href = "perfil.html"
        }
        return true;
    } catch (error) {
        console.error("Error al verificar la sesión:", error);
        return false;
    }
}

verificarSesion();
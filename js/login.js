const email = document.getElementById("email");
const password = document.getElementById("password");
const emailMessage = document.getElementById("email-message");
const loginMessage = document.getElementById("login-message");
const formulario = document.getElementById("formulario-login");

email.addEventListener("input", validarCorreo);

formulario.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  loginMessage.textContent = "";

  const correoValido = validarCorreo();

  if (!correoValido || password.value.trim() === "") {
    loginMessage.textContent = "Revisa los datos ingresados.";
    return;
  }

  try {
    const respuesta = await fetch("backend/iniciar_sesion.php", {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        email: email.value.trim(),
        password: password.value,
      }),
    });

    const resultado = await respuesta.json();

    if (!respuesta.ok) {
      throw new Error(resultado.mensaje);
    }

    loginMessage.textContent = resultado.mensaje;

    // Ir a la página principal.
    window.location.href = "perfil.html";
  } catch (error) {
    loginMessage.textContent = error.message;
  }
});



function validarCorreo (mostrarMensaje = false) {

    const valor = email.value.trim();
    const formatoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor);

    if (valor === "" || !formatoValido) {
        email.classList.add("input-invalid");
        email.classList.remove("input-valid");
        if (mostrarMensaje) {
            emailMessage.textContent = "Ingresa un correo válido.";
        }
        return false;
    } else {
        email.classList.add("input-valid");
        email.classList.remove("input-invalid");
        emailMessage.textContent = "";
        return true;
    }
}

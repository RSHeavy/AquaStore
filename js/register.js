const campoFechaNacimiento = document.getElementById("fecha-nacimiento");

if (campoFechaNacimiento && window.flatpickr) {
    const hoy = new Date();

    const mayorEdad = new Date(hoy);
    mayorEdad.setFullYear(mayorEdad.getFullYear() - 18);

    const noMayores90 = new Date(hoy);
    noMayores90.setFullYear(hoy.getFullYear() - 90);
    flatpickr(campoFechaNacimiento, {
        locale: "es",
        altInput: true,
        altFormat: "d/m/Y",
        dateFormat: "Y-m-d",
        maxDate: mayorEdad,
        minDate: noMayores90,
        disableMobile: true
    });
}

const formulario = document.getElementById("formulario-registro");

if (formulario) {
    // --- Campos, mensajes accesibles y lista dinámica de requisitos ---
    const campos = {
        nombre: document.getElementById("nombre"),
        email: document.getElementById("email"),
        password: document.getElementById("password"),
        confirmacion: document.getElementById("confirm-password"),
        telefono: document.getElementById("telefono"),
        fecha: document.getElementById("fecha-nacimiento"),
        terminos: document.getElementById("terminos")
    };

    const crearMensaje = (campo) => {
        const mensaje = document.createElement("small");
        mensaje.className = "field-message";
        mensaje.id = `${campo.id}-mensaje`;
        mensaje.setAttribute("aria-live", "polite");
        campo.insertAdjacentElement("afterend", mensaje);
        campo.setAttribute("aria-describedby", mensaje.id);
        return mensaje;
    };

    const mensajes = Object.fromEntries(
        Object.entries(campos).map(([clave, campo]) => [clave, crearMensaje(campo)])
    );

    const requisitos = Validaciones.requisitosContrasena;

    const listaRequisitos = document.createElement("ul");
    listaRequisitos.className = "password-requirements";
    listaRequisitos.setAttribute("aria-label", "Requisitos de la contraseña");
    const elementosRequisitos = requisitos.map(([clave, texto]) => {
        const elemento = document.createElement("li");
        elemento.dataset.requirement = clave;
        elemento.textContent = `✗ ${texto}`;
        listaRequisitos.append(elemento);
        return elemento;
    });
    campos.password.insertAdjacentElement("afterend", listaRequisitos);

    // --- Validación en tiempo real y estilos de estado ---
    const validar = (clave) => {
        const campo = campos[clave];
        let error = "";
        const valor = campo.value.trim();

        if (clave === "nombre" && !Validaciones.nombre(valor)) error = "Escribe tu nombre completo (máximo 50 caracteres).";
        if (clave === "email" && !Validaciones.correo(campo.value)) {
            error = "Ingresa un correo electrónico válido.";
        }
        if (clave === "password") {
            const cumple = requisitos.map(([, , comprobar]) => comprobar(campo.value));
            elementosRequisitos.forEach((elemento, indice) => {
                elemento.classList.toggle("requirement-met", cumple[indice]);
                elemento.textContent = `${cumple[indice] ? "✓" : "✗"} ${requisitos[indice][1]}`;
            });
            if (!Validaciones.contrasena(campo.value)) error = "La contraseña aún no cumple todos los requisitos.";
        }
        if (clave === "confirmacion" && !Validaciones.confirmacion(campo.value, campos.password.value)) {
            error = "Las contraseñas no coinciden.";
        }
        if (clave === "telefono" && !Validaciones.telefono(campo.value)) error = "Ingresa un teléfono de 10 dígitos.";
        if (clave === "fecha" && !Validaciones.fecha(campo.value)) error = "Selecciona una fecha válida.";
        if (clave === "terminos" && !campo.checked) error = "Debes aceptar los términos y condiciones.";

        const vacio = clave !== "terminos" && !campo.value.trim();
        const revisado = campo.dataset.touched === "true" || formulario.dataset.submitted === "true";
        campo.classList.toggle("input-invalid", Boolean(error) && revisado);
        campo.classList.toggle("input-valid", !error && !vacio && revisado);
        mensajes[clave].textContent = revisado ? error : "";
        campo.setAttribute("aria-invalid", String(Boolean(error) && revisado));
        return !error;
    };

    // --- Listeners: input, change, keyup, blur y envío ---
    Object.entries(campos).forEach(([clave, campo]) => {
        campo.addEventListener("input", () => {
            campo.dataset.touched = "true";
            validar(clave);
            if (clave === "password" && campos.confirmacion.dataset.touched === "true") validar("confirmacion");
        });
        campo.addEventListener("change", () => {
            campo.dataset.touched = "true";
            validar(clave);
        });
        campo.addEventListener("keyup", () => validar(clave));
        campo.addEventListener("blur", () => {
            campo.dataset.touched = "true";
            validar(clave);
        });
    });

    formulario.addEventListener("submit", async (evento) => {
        evento.preventDefault();
        formulario.dataset.submitted = "true";

        const valido = Object.keys(campos).map(validar).every(Boolean);
        if (!valido) {
            formulario.querySelector(".input-invalid")?.focus();
            return;
        }

        let confirmacion = formulario.querySelector(".registration-success");
        if (!confirmacion) {
            confirmacion = document.createElement("p");
            confirmacion.className = "registration-success";
            confirmacion.setAttribute("role", "status");
            formulario.prepend(confirmacion);
        }
        confirmacion.classList.remove("registration-error");
        confirmacion.textContent = "Enviando registro…";
        const boton = formulario.querySelector('button[type="submit"]');
        boton.disabled = true;



        try {
            const respuesta = await fetch("backend/registrar_usuario.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    nombre: campos.nombre.value.trim(),
                    email: campos.email.value.trim(),
                    password: campos.password.value,
                    telefono: campos.telefono.value.trim(),
                    fechaNacimiento: campos.fecha.value
                })
            });
            const resultado = await respuesta.json();
            if (!respuesta.ok) throw new Error(resultado.mensaje || "No se pudo completar el registro.");
            confirmacion.textContent = resultado.mensaje;
            formulario.reset();
            formulario.dataset.submitted = "false";
            Object.entries(campos).forEach(([clave, campo]) => {
                campo.classList.remove("input-valid", "input-invalid");
                campo.removeAttribute("aria-invalid");
                mensajes[clave].textContent = "";
                delete campo.dataset.touched;
            });
        } catch (error) {
            confirmacion.classList.add("registration-error");
            confirmacion.textContent = error.message || "No se pudo conectar con el servidor.";
        } finally {
            boton.disabled = false;
        }
    });
}


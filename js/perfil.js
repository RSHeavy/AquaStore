const formActualizarPerfil = document.getElementById("actualizar-perfil");
const datosUsuario = document.getElementById("datos-perfil");
const favoritos = document.getElementById("favoritos");

const enlacePerfil = document.getElementById("enlace-perfil");
const enlaceActualizar = document.getElementById("enlace-actualizar");
const enlaceFavoritos = document.getElementById("enlace-favoritos");
const listaFavoritos = document.getElementById("favoritos-list");

const mensajeActualizarPerfil = document.getElementById("mensaje-actualizar-perfil");
const mensajePassword = document.getElementById("mensaje-actualizar-password");

enlacePerfil.addEventListener("click", function(evento) {
    evento.preventDefault();
    datosUsuario.hidden = false;
    formActualizarPerfil.hidden = true;
    favoritos.hidden = true;
    enlacePerfil.classList.add("is-active");
    enlaceActualizar.classList.remove("is-active");
    enlaceFavoritos.classList.remove("is-active");
});

enlaceActualizar.addEventListener("click", function(evento) {
    evento.preventDefault();
    datosUsuario.hidden = true;
    formActualizarPerfil.hidden = false;
    favoritos.hidden = true;
    mensajeActualizarPerfil.textContent = "";
    mensajePassword.textContent = "";
    enlacePerfil.classList.remove("is-active");
    enlaceFavoritos.classList.remove("is-active");
    enlaceActualizar.classList.add("is-active");
});

enlaceFavoritos.addEventListener("click", function(evento) {
    evento.preventDefault();
    datosUsuario.hidden = true;
    formActualizarPerfil.hidden = true;
    favoritos.hidden = false;
    cargarFavoritos();

    enlacePerfil.classList.remove("is-active");
    enlaceActualizar.classList.remove("is-active");
    enlaceFavoritos.classList.add("is-active");
});

// Busca los favoritos del usuario y dibuja sus productos.
async function cargarFavoritos() {
    listaFavoritos.innerHTML = "<p>Cargando favoritos...</p>";

    try {
        const respuesta = await fetch("backend/favoritos.php", { credentials: "same-origin" });
        const resultado = await respuesta.json();

        if (respuesta.status === 401) {
            window.location.href = "login.html";
            return;
        }
        if (!respuesta.ok) throw new Error(resultado.mensaje || "No se pudieron cargar los favoritos.");

        if (resultado.favoritos.length === 0) {
            listaFavoritos.innerHTML = "<p>Aún no tienes productos en tus favoritos.</p>";
            return;
        }

        listaFavoritos.innerHTML = resultado.favoritos.map((favorito) => {
            const detalle = product.find((item) => item.id === Number(favorito.id_producto));
            const nombre = detalle ? detalle.name : `Producto #${favorito.id_producto}`;
            const imagen = detalle ? detalle.image : "";
            const precio = detalle ? `$ ${detalle.price.toFixed(2)} MXN` : "";

            return `
                <article class="favorito-card">
                    ${imagen ? `<img src="${imagen}" alt="${nombre}">` : ""}
                    <div><h4>${nombre}</h4><p>${precio}</p></div>
                    <button class="btn quitar-favorito" type="button" data-id="${favorito.id_producto}">
                        Quitar
                    </button>
                </article>
            `;
        }).join("");
    } catch (error) {
        listaFavoritos.innerHTML = `<p>${error.message || "No se pudo conectar con el servidor."}</p>`;
    }
}

// Quita un producto desde la lista del perfil.
listaFavoritos.addEventListener("click", async (evento) => {
    const boton = evento.target.closest(".quitar-favorito");
    if (!boton) return;

    boton.disabled = true;
    try {
        const respuesta = await fetch("backend/favoritos.php", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            credentials: "same-origin",
            body: JSON.stringify({ id_producto: Number(boton.dataset.id) })
        });
        const resultado = await respuesta.json();
        if (!respuesta.ok) throw new Error(resultado.mensaje || "No se pudo quitar el favorito.");
        cargarFavoritos();
    } catch (error) {
        alert(error.message || "No se pudo conectar con el servidor.");
        boton.disabled = false;
    }
});

const campoFechaNacimiento = document.getElementById("actualizar-fecha");
let calendarioFecha = null;

if (campoFechaNacimiento && window.flatpickr) {
    calendarioFecha = flatpickr(campoFechaNacimiento, {
        locale: "es",
        altInput: true,
        altFormat: "d/m/Y",
        dateFormat: "Y-m-d",
        maxDate: "today",
        disableMobile: true,
        onChange: () => campoFechaNacimiento.dispatchEvent(new Event("input", { bubbles: true }))
    });

    // La etiqueta debe apuntar al campo visible que Flatpickr crea con altInput.
    if (calendarioFecha.altInput) {
        calendarioFecha.altInput.id = "actualizar-fecha-visible";
        document.querySelector('label[for="actualizar-fecha"]').htmlFor = calendarioFecha.altInput.id;
    }
}

//--Cargar informacion del perfil de usuario y a los campos del formulario

const nombre_perfil = document.getElementById("nombre-perfil");
const correo_perfil = document.getElementById("correo-perfil");
const telefono_perfil = document.getElementById("telefono-perfil");
const fecha_perfil = document.getElementById("fecha-perfil");

const nombre_input = document.getElementById("actualizar-nombre");
const correo_input = document.getElementById("actualizar-correo");
const telefono_input = document.getElementById("actualizar-telefono");
const fecha_input = document.getElementById("actualizar-fecha");

const formDatos = document.getElementById("form-actualizar-perfil");


formDatos.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    mensajeActualizarPerfil.textContent = "";
    mensajeActualizarPerfil.classList.remove("mensaje-exito");
    
    const datosValidos = validacionPerfil.every(([campo, comprobar]) => {
        return comprobar(campo.value);
    });

    if (!datosValidos) {
        mensajeActualizarPerfil.textContent = "Revisa los datos: hay campos que necesitan corregirse.";
        return;
    }

    const datos = {
        nombre: nombre_input.value.trim(),
        correo: correo_input.value.trim(),
        telefono: telefono_input.value.trim(),
        fecha: fecha_input.value.trim()
    };

    try {
    const respuesta = await fetch("backend/Actualizar_datos.php", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(datos)
    });

    const resultado = await respuesta.json();
    console.log("Respuesta del servidor:", resultado);

    if (!respuesta.ok) {
        mensajeActualizarPerfil.textContent = resultado.mensaje || "No se pudieron guardar los cambios.";
        return;
    }

    mensajeActualizarPerfil.textContent = resultado.mensaje || "Tu información se actualizó correctamente.";
    mensajeActualizarPerfil.classList.add("mensaje-exito");

    nombre_perfil.textContent = datos.nombre;
    nombre_input.value = datos.nombre;

    correo_perfil.textContent = datos.correo;
    correo_input.value = datos.correo;

    telefono_perfil.textContent = datos.telefono;
    telefono_input.value = datos.telefono;

    const fechaActualizada = new Date(`${datos.fecha}T00:00:00`);
fecha_perfil.textContent = new Intl.DateTimeFormat("es-MX", {
    dateStyle: "long"
}).format(fechaActualizada);
    
} catch (error) {
    console.error("No se pudo contactar al servidor:", error);
    mensajeActualizarPerfil.textContent = "No se pudo conectar con el servidor.";
}

});

// Validación inmediata de los datos editables, usando las mismas reglas que registro.
const validacionPerfil = [
    [nombre_input, Validaciones.nombre, "Escribe tu nombre completo (máximo 50 caracteres)."],
    [correo_input, Validaciones.correo, "Ingresa un correo electrónico válido."],
    [telefono_input, Validaciones.telefono, "Ingresa un teléfono de 10 dígitos."],
    [fecha_input, Validaciones.fecha, "Selecciona una fecha válida."]
];

validacionPerfil.forEach(([campo, comprobar, textoError]) => {
    if (!campo) return;
    const mensaje = document.createElement("small");
    mensaje.className = "field-message";
    mensaje.id = `${campo.id}-mensaje`;
    mensaje.setAttribute("aria-live", "polite");
    campo.insertAdjacentElement("afterend", mensaje);
    campo.setAttribute("aria-describedby", mensaje.id);

    const validarCampo = () => {
        const revisado = campo.dataset.touched === "true";
        const valido = comprobar(campo.value);
        campo.classList.toggle("input-invalid", revisado && !valido);
        campo.classList.toggle("input-valid", revisado && valido);
        campo.setAttribute("aria-invalid", String(revisado && !valido));
        mensaje.textContent = revisado && !valido ? textoError : "";
        return valido;
    };
    campo.addEventListener("input", () => {
        campo.dataset.touched = "true";
        validarCampo();
    });
    campo.addEventListener("change", () => {
        campo.dataset.touched = "true";
        validarCampo();
    });
    campo.addEventListener("blur", () => {
        campo.dataset.touched = "true";
        validarCampo();
    });
});

async function cargarPerfil() {
    try {
        const respuesta = await fetch("backend/perfil.php", {
            credentials: "same-origin"
        });
        const resultado = await respuesta.json();

        if (respuesta.status === 401) {
            window.location.href = "login.html";
            return;
        }
        
        if (!respuesta.ok) {
            throw new Error(resultado.mensaje || "No se pudo cargar el perfil.");
        }

        nombre_perfil.textContent = resultado.usuario.nombre;
        nombre_input.value =resultado.usuario.nombre;

        correo_perfil.textContent = resultado.usuario.correo;
        correo_input.value = resultado.usuario.correo;

        telefono_perfil.textContent = resultado.usuario.telefono;
        telefono_input.value = resultado.usuario.telefono;

        const fechaUsuario = new Date(`${resultado.usuario.fecha}T00:00:00`);
        fecha_perfil.textContent = Number.isNaN(fechaUsuario.getTime())
            ? resultado.usuario.fecha
            : new Intl.DateTimeFormat("es-MX", { dateStyle: "long" }).format(fechaUsuario);
        fecha_input.value = resultado.usuario.fecha;
        // Actualiza el campo visible de Flatpickr además del campo ISO oculto.
        if (calendarioFecha && resultado.usuario.fecha) {
            calendarioFecha.setDate(resultado.usuario.fecha, false, "Y-m-d");
        }

    } catch (error) {
        console.error("No se pudo cargar el perfil:", error);
    }
}

cargarPerfil();

const formPassword = document.getElementById("form-actualizar-password");
const passwordActualInput = document.getElementById("password-anterior");
const passwordNuevaInput = document.getElementById("actualizar-password");
const confirmarPasswordInput = document.getElementById("confirmar-password");

formPassword.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    mensajePassword.textContent = "";

    const passwordActual = passwordActualInput.value;
    const passwordNueva = passwordNuevaInput.value;
    const confirmarPassword = confirmarPasswordInput.value;

    if (!passwordActual) {
        mensajePassword.textContent = "Escribe tu contraseña actual.";
        passwordActualInput.focus();
        return;
    }

    if (!Validaciones.contrasena(passwordNueva)) {
        mensajePassword.textContent =
            "La contraseña nueva debe tener al menos 8 caracteres, mayúscula, minúscula, número y carácter especial.";
        passwordNuevaInput.focus();
        return;
    }

    if (passwordNueva !== confirmarPassword) {
        mensajePassword.textContent = "La confirmación no coincide con la contraseña nueva.";
        confirmarPasswordInput.focus();
        return;
    }

    const boton = formPassword.querySelector('button[type="submit"]');
    boton.disabled = true;
    mensajePassword.textContent = "Actualizando contraseña…";

    try {
        const respuesta = await fetch("backend/cambiar_password.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "same-origin",
            body: JSON.stringify({
                passwordActual,
                passwordNueva
            })
        });

        const textoRespuesta = await respuesta.text();
        let resultado;

        try {
            resultado = JSON.parse(textoRespuesta);
        } catch {
            throw new Error(
                "El servidor devolvió una página en vez de una respuesta válida. Revisa que backend/cambiar_password.php exista y que PHP esté funcionando."
            );
        }

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje || "No se pudo cambiar la contraseña.");
        }

        mensajePassword.textContent = resultado.mensaje;
        mensajePassword.classList.add("mensaje-exito");
        formPassword.reset();
    } catch (error) {
        mensajePassword.textContent =
            error.message || "No se pudo conectar con el servidor.";
        mensajePassword.classList.remove("mensaje-exito");
    } finally {
        boton.disabled = false;
    }
});

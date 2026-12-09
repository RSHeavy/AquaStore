const container = document.getElementById("product-container");

const params = new URLSearchParams(window.location.search);
const category = params.get("category");

const filteredProducts = category
    ? product.filter(product => product.category === category)
    : product;

const idsFavoritos = new Set();

container.innerHTML = filteredProducts.map(product => `
    <div class="product-card">
        <img src="${product.image}" alt="${product.name}">

        <h3>${product.name}</h3>

        <p>$ ${product.price.toFixed(2)} MXN</p>

        <button class="btn add-to-favorites" data-id="${product.id}" type="button">
            🤍
        </button>

        <button class="btn" data-name="${product.name}">
            Agregar al carrito
        </button>
    </div>
`).join("");

// Carga los favoritos para que el corazón muestre el estado actual.
async function cargarIdsFavoritos() {
    try {
        const respuesta = await fetch("backend/favoritos.php", { credentials: "same-origin" });
        if (!respuesta.ok) return; // Si no hay sesión, se conserva el corazón vacío.

        const resultado = await respuesta.json();
        resultado.favoritos.forEach((favorito) => idsFavoritos.add(Number(favorito.id_producto)));
        actualizarCorazones();
    } catch (error) {
        console.error("No se pudieron cargar los favoritos:", error);
    }
}

function actualizarCorazones() {
    container.querySelectorAll(".add-to-favorites").forEach((boton) => {
        const guardado = idsFavoritos.has(Number(boton.dataset.id));
        boton.textContent = guardado ? "❤️" : "🤍";
        boton.title = guardado ? "Quitar de favoritos" : "Agregar a favoritos";
        boton.setAttribute("aria-label", boton.title);
    });
}

cargarIdsFavoritos();

// El listener en el contenedor sirve para todos los botones de favoritos.
container.addEventListener("click", async (evento) => {
    const boton = evento.target.closest(".add-to-favorites");
    if (!boton) return;

    boton.disabled = true;

    try {
        const idProducto = Number(boton.dataset.id);
        const yaEsFavorito = idsFavoritos.has(idProducto);

        let respuesta = await fetch("backend/favoritos.php", {
            method: yaEsFavorito ? "DELETE" : "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "same-origin",
            body: JSON.stringify({ id_producto: idProducto })
        });

        let resultado = await respuesta.json();

        if (respuesta.status === 401) {
            alert(resultado.mensaje);
            window.location.href = "login.html";
            return;
        }

        // Por si el catálogo aún no terminó de cargar el estado del corazón.
        if (respuesta.status === 409) {
            idsFavoritos.add(idProducto);
            actualizarCorazones();
            respuesta = await fetch("backend/favoritos.php", {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                credentials: "same-origin",
                body: JSON.stringify({ id_producto: idProducto })
            });
            resultado = await respuesta.json();
            if (!respuesta.ok) throw new Error(resultado.mensaje || "No se pudo quitar el favorito.");
            idsFavoritos.delete(idProducto);
            actualizarCorazones();
            return;
        }

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje || "No se pudo guardar el favorito.");
        }

        if (yaEsFavorito) {
            idsFavoritos.delete(idProducto);
        } else {
            idsFavoritos.add(idProducto);
        }
        actualizarCorazones();
    } catch (error) {
        alert(error.message || "No se pudo conectar con el servidor.");
    } finally {
        boton.disabled = false;
    }
});

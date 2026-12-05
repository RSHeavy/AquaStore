const container = document.getElementById("product-container");

const params = new URLSearchParams(window.location.search);
const category = params.get("category");

const filteredProducts = category
    ? product.filter(product => product.category === category)
    : product;

container.innerHTML = filteredProducts.map(product => `
    <div class="product-card">
        <img src="${product.image}" alt="${product.name}">

        <h3>${product.name}</h3>

        <p>$ ${product.price.toFixed(2)} MXN</p>

        <button class="btn add-to-cart" data-name="${product.name}">
            Agregar al carrito
        </button>
    </div>
`).join("");
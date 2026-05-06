// ==========================
// 🔹 ESTADO GLOBAL
// ==========================
let libros = [];
let cargando = false;

let categoriaActual = "";
let textoActual = "";

const grid = document.getElementById("grid-libros");

// ==========================
// 🔹 QUERY POR CATEGORÍA (CLAVE)
// ==========================
const queryPorCategoria = {
    programacion: "programming",
    historia: "history",
    biografia: "biography",
    negocios: "business",
    novela: "fiction"
};

// ==========================
// 🔹 MAPEO SIMPLE Y EFECTIVO
// ==========================
function mapCategoria(categories = [], title = "") {

    const texto = (categories.join(" ") + " " + title).toLowerCase();

    if (texto.includes("computers") || texto.includes("programming"))
        return "programacion";

    if (texto.includes("history"))
        return "historia";

    if (texto.includes("biography"))
        return "biografia";

    if (texto.includes("business"))
        return "negocios";

    if (texto.includes("fiction"))
        return "novela";

    return "novela"; // fallback útil
}

// ==========================
// 🔹 CONSTRUIR QUERY REAL
// ==========================
function construirQuery() {

    let base = "books";

    if (categoriaActual) {
        base = queryPorCategoria[categoriaActual] || base;
    }

    if (textoActual.length > 2) {
        return textoActual + " " + base;
    }

    return base;
}

// ==========================
// 🔹 CARGAR LIBROS (~100)
// ==========================
async function cargarLibros() {

    if (cargando) return;
    cargando = true;

    const query = construirQuery();

    try {

        let resultados = [];
        const bloques = [0, 40, 80];

        for (let start of bloques) {

            const res = await fetch(
                `https://www.googleapis.com/books/v1/volumes?q=${query}&startIndex=${start}&maxResults=40`
            );

            const data = await res.json();

            if (!data.items) break;

            resultados = resultados.concat(data.items);

            if (resultados.length >= 100) break;
        }

        libros = resultados.slice(0, 100).map(item => {

            const info = item.volumeInfo;

            return {
                id: item.id,
                nombre: info.title || "Sin título",
                autor: info.authors ? info.authors.join(", ") : "Autor desconocido",
                precio: Math.floor(Math.random() * 100) + 50,
                cat: mapCategoria(info.categories || [], info.title || ""),
                tipo: Math.random() > 0.5 ? "fisico" : "ebook",
                rating: Math.round(info.averageRating || Math.random() * 5),
                desc: info.description || "Sin descripción",
                imagen: info.imageLinks?.thumbnail?.replace("http://", "https://") || "img/default.png",
                link: info.infoLink || "#"
            };

        });

        mostrar(libros);

    } catch (error) {
        console.error("Error:", error);
    }

    cargando = false;
}

function mostrar(lista) {

    grid.innerHTML = "";

    if (lista.length === 0) {
        grid.innerHTML = "<p>No se encontraron libros</p>";
        return;
    }

    lista.forEach(libro => {

        const esFav = esFavorito(libro.id) ? "❤️" : "🤍";

        // 🔴 SOLUCIÓN CLAVE
        const imagen = libro.imagen || libro.img || "img/default.png";

        grid.innerHTML += `
        <div class="card">

            <div class="img-container">
                <img src="${imagen}" alt="${libro.nombre}">
            </div>

            <h3>${libro.nombre}</h3>
            <p>${libro.autor}</p>

            <p class="desc">${(libro.desc || "Sin descripción").substring(0, 100)}...</p>

            <div class="rating">${"⭐".repeat(libro.rating || 1)}</div>

            <div class="precio">Bs. ${libro.precio}</div>

            <div class="tipo">${libro.tipo.toUpperCase()}</div>

            <div class="acciones">
                <button onclick='agregarCarrito(${JSON.stringify(libro)})'>🛒</button>
                <button onclick='toggleFavorito(${JSON.stringify(libro)})'>${esFav}</button>
            </div>

        </div>
        `;
    });
}

// ==========================
// 🔹 EVENTOS FILTROS
// ==========================
document.getElementById("categoria")?.addEventListener("change", e => {
    categoriaActual = e.target.value;
    cargarLibros();
});

document.getElementById("precio")?.addEventListener("change", filtrarLocal);
document.getElementById("tipo")?.addEventListener("change", filtrarLocal);

// ==========================
// 🔹 BUSCADOR (COMBINADO)
// ==========================
let timeout;

document.getElementById("buscador")?.addEventListener("input", e => {

    clearTimeout(timeout);

    timeout = setTimeout(() => {

        textoActual = e.target.value.trim();

        if (textoActual.length > 2) {
            cargarLibros();
        } else {
            cargarLibros();
        }

    }, 500);
});

// ==========================
// 🔹 FILTRO LOCAL (precio/tipo)
// ==========================
function filtrarLocal() {

    let precio = document.getElementById("precio")?.value || "";
    let tipo = document.getElementById("tipo")?.value || "";

    let resultado = libros.filter(libro => {

        return (
            (precio === "" || libro.precio <= precio) &&
            (tipo === "" || libro.tipo === tipo)
        );

    });

    mostrar(resultado);
}

// ==========================
// 🔹 CARRITO
// ==========================
function agregarCarrito(libro) {

    let carrito = JSON.parse(localStorage.getItem("carrito")) || [];
    carrito.push(libro);

    localStorage.setItem("carrito", JSON.stringify(carrito));

    alert("Libro agregado 🛒");
}

// ==========================
// 🔹 FAVORITOS
// ==========================
function esFavorito(id) {
    let fav = JSON.parse(localStorage.getItem("favoritos")) || [];
    return fav.some(l => l.id === id);
}

function toggleFavorito(libro) {

    let fav = JSON.parse(localStorage.getItem("favoritos")) || [];

    const index = fav.findIndex(l => l.id === libro.id);

    if (index === -1) {
        fav.push(libro);
    } else {
        fav.splice(index, 1);
    }

    localStorage.setItem("favoritos", JSON.stringify(fav));

    mostrar(libros);
}

// ==========================
// 🔹 INICIO
// ==========================
cargarLibros();
/* Filtros combinados y ordenación. appendChild mueve tarjetas ya existentes,
   demostrando cambios de posición reales en el árbol DOM sin recargar la página. */
"use strict";

const ACTIVIDADES = [
    { id: "huerto", nombre: "Huerto en comunidad", ods: 11, tipo: "voluntariado", minutos: 90, descripcion: "Propuesta didáctica: cuidar un pequeño huerto en equipo y aprender sobre compostaje." },
    { id: "repara", nombre: "Repara antes de comprar", ods: 12, tipo: "taller", minutos: 60, descripcion: "Propuesta didáctica: compartir técnicas básicas de reparación y alargar la vida de los objetos." },
    { id: "bici", nombre: "Una semana pedaleando", ods: 13, tipo: "reto", minutos: 30, descripcion: "Propuesta didáctica: planificar trayectos en bicicleta y compartir dificultades y soluciones." },
    { id: "energia", nombre: "Energía bajo la lupa", ods: 13, tipo: "taller", minutos: 45, descripcion: "Propuesta didáctica: revisar consumos cotidianos y detectar oportunidades de ahorro." },
    { id: "intercambio", nombre: "Mercado de intercambio", ods: 12, tipo: "voluntariado", minutos: 120, descripcion: "Propuesta didáctica: organizar un intercambio de libros y materiales reutilizables." }
];

const actividadesContenedor = document.getElementById("iniciativas");
const modal = document.getElementById("modal");
const formularioInscripcion = document.getElementById("inscripcion");
const nodosActividades = new Map();
const inscritas = new Set();

let actividadActual = null;
let botonOrigen = null;

function abrirInscripcion(actividad, boton) {
    actividadActual = actividad;
    botonOrigen = boton;
    formularioInscripcion.reset();
    formularioInscripcion.hidden = false;
    document.getElementById("inscripcion-estado").textContent = "";
    document.getElementById("modal-titulo").textContent = actividad.nombre;
    document.getElementById("actividad-descripcion").textContent = actividad.descripcion;
    modal.showModal();
}

ACTIVIDADES.forEach(function (a) {
    const articulo = document.createElement("article");
    articulo.className = "tarjeta";
    articulo.dataset.id = a.id;

    const etiqueta = document.createElement("span");
    etiqueta.className = "etiqueta";
    etiqueta.textContent = "ODS " + a.ods + " · " + a.tipo + " · Demo";

    const titulo = document.createElement("h2");
    titulo.textContent = a.nombre;

    const texto = document.createElement("p");
    texto.textContent = a.descripcion;

    const tiempo = document.createElement("p");
    tiempo.className = "nota";
    tiempo.textContent = "Duración propuesta: " + a.minutos + " minutos. Sin fecha ni convocatoria real.";

    const boton = document.createElement("button");
    boton.type = "button";
    boton.textContent = "Probar inscripción";
    boton.addEventListener("click", function () {
        abrirInscripcion(a, boton);
    });

    articulo.append(etiqueta, titulo, texto, tiempo, boton);
    nodosActividades.set(a.id, articulo);
});

function filtrarActividades() {
    if (!actividadesContenedor) return;
    const ods = document.getElementById("filtro-ods").value;
    const tipo = document.getElementById("filtro-tipo").value;
    const orden = document.getElementById("orden").value;

    const lista = ACTIVIDADES.filter(function (a) {
        return (ods === "todos" || String(a.ods) === ods) && (tipo === "todos" || tipo === a.tipo);
    });

    lista.sort(function (a, b) {
        return orden === "duracion" ? a.minutos - b.minutos : a.nombre.localeCompare(b.nombre, "es");
    });

    nodosActividades.forEach(function (nodo) {
        nodo.hidden = true;
    });

    lista.forEach(function (a) {
        const nodo = nodosActividades.get(a.id);
        nodo.hidden = false;
        actividadesContenedor.appendChild(nodo);
    });

    document.getElementById("iniciativas-estado").textContent = lista.length
        ? lista.length + " propuestas de demostración."
        : "No hay propuestas con estos filtros. Selecciona Todos para volver a verlas.";
}

["filtro-ods", "filtro-tipo", "orden"].forEach(function (id) {
    const el = document.getElementById(id);
    if (el) el.addEventListener("change", filtrarActividades);
});

const btnCerrarModal = document.getElementById("cerrar-modal");
if (btnCerrarModal && modal) {
    btnCerrarModal.addEventListener("click", function () {
        modal.close();
    });

    modal.addEventListener("close", function () {
        formularioInscripcion.reset();
        if (botonOrigen && !botonOrigen.disabled) botonOrigen.focus();
    });
}

if (formularioInscripcion) {
    formularioInscripcion.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!formularioInscripcion.reportValidity() || !actividadActual) return;

        const inputNombre = document.getElementById("nombre");
        if (!inputNombre.value.trim()) {
            inputNombre.setCustomValidity("Escribe un nombre, no solo espacios.");
            inputNombre.reportValidity();
            return;
        }

        inscritas.add(actividadActual.id);
        const lista = document.getElementById("mis-inscripciones");
        lista.replaceChildren();

        inscritas.forEach(function (id) {
            const a = ACTIVIDADES.find(function (x) { return x.id === id; });
            const li = document.createElement("li");
            li.textContent = a.nombre + " — prueba completada (no inscripción real)";
            lista.appendChild(li);
        });

        formularioInscripcion.reset();
        formularioInscripcion.hidden = true;
        document.getElementById("inscripcion-estado").textContent = "Prueba completada. No se han enviado datos ni se ha reservado una plaza.";
        botonOrigen.textContent = "Volver a probar inscripción";
    });
}

const inputNombre = document.getElementById("nombre");
if (inputNombre) {
    inputNombre.addEventListener("input", function (e) {
        e.target.setCustomValidity("");
    });
}

filtrarActividades();
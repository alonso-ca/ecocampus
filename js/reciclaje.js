/* Guía de reciclaje y reto interactivo (arrastre HTML nativo + soporte clic/teclado).
   Autocontenido con los datos de residuos y cubos. */
"use strict";

const RESIDUOS = [
    { id: "botella", nombre: "Botella de plástico", claves: "agua plastico envase", cubo: "amarillo", consejo: "Vacía el envase antes de depositarlo.", error: "No todos los objetos de plástico son envases." },
    { id: "brik", nombre: "Brik de leche", claves: "tetrabrik zumo carton leche", cubo: "amarillo", consejo: "Deposítalo vacío en la recogida de envases ligeros.", error: "Aunque parezca cartón, no va al azul." },
    { id: "lata", nombre: "Lata de bebida", claves: "refresco aluminio metal", cubo: "amarillo", consejo: "Debe estar vacía.", error: "Los utensilios metálicos no son envases." },
    { id: "papel", nombre: "Papel y caja de cartón limpia", claves: "folio periodico caja carton", cubo: "azul", consejo: "Pliega las cajas y retira piezas de plástico.", error: "Evita papel sucio de grasa o aceite." },
    { id: "vidrio", nombre: "Tarro de vidrio", claves: "botella vidrio cristal mermelada", cubo: "verde", consejo: "Retira tapas y tapones.", error: "Vasos, espejos y cerámica no son envases de vidrio." },
    { id: "platano", nombre: "Piel de plátano", claves: "platano fruta comida organico", cubo: "marron", consejo: "Consulta las condiciones de recogida de materia orgánica de tu municipio.", error: "No incluyas envases de plástico." },
    { id: "pilas", nombre: "Pilas usadas", claves: "bateria pila", cubo: "limpio", consejo: "Llévalas a un punto de recogida específico o punto limpio que las acepte.", error: "Nunca las mezcles con los envases ni la materia orgánica." },
    { id: "bombilla", nombre: "Bombilla LED", claves: "lampara led bombilla", cubo: "limpio", consejo: "Consulta un punto de recogida de aparatos eléctricos o lámparas.", error: "No es un envase de vidrio y no va al verde." },
    { id: "ropa", nombre: "Ropa usada", claves: "textil camiseta zapatos", cubo: "textil", consejo: "Prioriza reutilizar o donar; consulta la recogida textil local.", error: "No va al amarillo." }
];

const CUBOS = {
    amarillo: "Amarillo · Envases",
    azul: "Azul · Papel y cartón",
    verde: "Verde · Envases de vidrio",
    marron: "Marrón · Orgánica",
    limpio: "Punto limpio / recogida específica",
    textil: "Recogida textil"
};

/* --- 1. BUSCADOR DE RESIDUOS --- */
const buscador = document.getElementById("buscar-residuo");

function normalizar(texto) {
    return texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
}

function buscarResiduos() {
    if (!buscador) return;
    const palabras = normalizar(buscador.value).split(/\s+/).filter(Boolean);
    const lista = RESIDUOS.filter(function (r) {
        const texto = normalizar(r.nombre + " " + r.claves);
        return palabras.every(function (p) { return texto.includes(p); });
    });

    const contenedor = document.getElementById("resultados-residuos");
    contenedor.replaceChildren();
    document.getElementById("busqueda-estado").textContent = palabras.length === 0
        ? "Mostrando los " + lista.length + " residuos de la guía."
        : lista.length + (lista.length === 1 ? " coincidencia." : " coincidencias.");

    lista.forEach(function (r) {
        const articulo = document.createElement("article");
        articulo.className = "tarjeta";

        const titulo = document.createElement("h3");
        titulo.textContent = r.nombre;

        const destino = document.createElement("strong");
        destino.textContent = CUBOS[r.cubo];

        const consejo = document.createElement("p");
        consejo.textContent = r.consejo;

        const error = document.createElement("p");
        error.className = "nota";
        error.textContent = "Evita este error: " + r.error;

        articulo.append(titulo, destino, consejo, error);
        contenedor.appendChild(articulo);
    });

    if (!lista.length) {
        const vacio = document.createElement("p");
        vacio.className = "vacio";
        vacio.textContent = "No encontramos ese residuo. Prueba una palabra más general o consulta el servicio municipal.";
        contenedor.appendChild(vacio);
    }
}

if (buscador) {
    buscador.addEventListener("input", buscarResiduos);
    buscarResiduos();
}

/* --- 2. RETO INTERACTIVO (DRAG & DROP + TECLADO/CLIC) --- */
const bandeja = document.getElementById("bandeja");
const zonaCubos = document.getElementById("contenedores");
const estadoJuego = document.getElementById("juego-estado");
const fichasJuego = RESIDUOS.filter(function (r) { return r.cubo !== "textil"; });

let seleccionado = null;
let aciertos = 0;

function elegir(id) {
    seleccionado = id;
    document.querySelectorAll(".residuo").forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.dataset.residuo === id));
    });
    const r = fichasJuego.find(function (f) { return f.id === id; });
    estadoJuego.className = "estado";
    if (r) estadoJuego.textContent = r.nombre + ": elige un contenedor.";
}

function clasificar(id, destino) {
    const r = fichasJuego.find(function (f) { return f.id === id; });
    const nodo = document.getElementById("ficha-" + id);
    if (!r || !nodo || nodo.disabled) return;

    if (r.cubo !== destino) {
        estadoJuego.textContent = "Todavía no: " + r.error + " Inténtalo de nuevo.";
        estadoJuego.className = "estado error";
        return;
    }

    document.getElementById("depositados-" + destino).appendChild(nodo);
    nodo.disabled = true;
    nodo.draggable = false;
    nodo.setAttribute("aria-pressed", "false");
    nodo.textContent = "✓ " + r.nombre;

    aciertos += 1;
    seleccionado = null;
    document.querySelectorAll(".residuo").forEach(function (ficha) {
        ficha.setAttribute("aria-pressed", "false");
    });
    document.getElementById("marcador").textContent = aciertos + " / " + fichasJuego.length + " clasificados";
    estadoJuego.className = "estado correcto";
    estadoJuego.textContent = aciertos === fichasJuego.length
        ? "¡Reto completado! Has clasificado todos los residuos."
        : "Correcto. " + r.consejo;

    const siguienteFicha = bandeja.querySelector("button");
    if (siguienteFicha) siguienteFicha.focus();
    else document.getElementById("reiniciar-juego").focus();
}

function reiniciarJuego() {
    if (!bandeja || !zonaCubos) return;
    bandeja.replaceChildren();
    zonaCubos.replaceChildren();
    seleccionado = null;
    aciertos = 0;

    document.getElementById("marcador").textContent = "0 / " + fichasJuego.length + " clasificados";
    estadoJuego.className = "estado";
    estadoJuego.textContent = "Selecciona o arrastra una ficha.";

    // Barajar una copia, como en el solitario, sin cambiar los datos de la guía.
    const fichas = fichasJuego.slice();
    for (let i = fichas.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const temporal = fichas[i];
        fichas[i] = fichas[j];
        fichas[j] = temporal;
    }

    fichas.forEach(function (r) {
        const ficha = document.createElement("button");
        ficha.type = "button";
        ficha.id = "ficha-" + r.id;
        ficha.className = "residuo";
        ficha.textContent = r.nombre;
        ficha.dataset.residuo = r.id;
        ficha.draggable = true;
        ficha.setAttribute("aria-pressed", "false");

        ficha.addEventListener("click", function () {
            elegir(r.id);
        });
        ficha.addEventListener("dragstart", function (e) {
            elegir(r.id);
            e.dataTransfer.setData("text/plain", r.id);
            e.dataTransfer.effectAllowed = "move";
        });
        ficha.addEventListener("dragend", function () {
            document.querySelectorAll(".cubo").forEach(function (c) {
                c.dataset.sobre = "false";
            });
        });

        bandeja.appendChild(ficha);
    });

    ["amarillo", "azul", "verde", "marron", "limpio"].forEach(function (id) {
        const cubo = document.createElement("div");
        cubo.className = "cubo";
        cubo.dataset.color = id;

        const boton = document.createElement("button");
        boton.type = "button";
        const punto = document.createElement("span");
        punto.className = "punto";
        punto.setAttribute("aria-hidden", "true");
        boton.append(punto, document.createTextNode(CUBOS[id]));

        boton.addEventListener("click", function () {
            if (seleccionado) clasificar(seleccionado, id);
            else {
                estadoJuego.className = "estado";
                estadoJuego.textContent = "Selecciona primero una ficha pendiente.";
            }
        });

        const deposito = document.createElement("div");
        deposito.id = "depositados-" + id;
        deposito.className = "depositados";

        cubo.addEventListener("dragover", function (e) {
            e.preventDefault();
            e.dataTransfer.dropEffect = "move";
            cubo.dataset.sobre = "true";
        });
        cubo.addEventListener("dragleave", function () {
            cubo.dataset.sobre = "false";
        });
        cubo.addEventListener("drop", function (e) {
            e.preventDefault();
            cubo.dataset.sobre = "false";
            clasificar(e.dataTransfer.getData("text/plain"), id);
        });

        cubo.append(boton, deposito);
        zonaCubos.appendChild(cubo);
    });
}

const btnReiniciar = document.getElementById("reiniciar-juego");
if (btnReiniciar) {
    btnReiniciar.addEventListener("click", reiniciarJuego);
}

reiniciarJuego();

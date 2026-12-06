/* Construcción de una tabla con createElement y appendChild.
   Los filtros cambian su estructura; click cambia la capa del iframe. */
"use strict";

// Datos de los mapas oficiales de movilidad de la UPV (Campus de Vera)
const MAPAS_UPV = [
    {
        id: "bici",
        nombre: "Aparcabicis del campus",
        uso: "Ubicación de horquillas y aparcamientos seguros para bicicletas en Vera.",
        mid: "1SKDIJ2c39mj5eHTFX3Uz4vezwK9DT5q1"
    },
    {
        id: "inflador",
        nombre: "Puntos de autoreparación e infladores",
        uso: "Estaciones con bomba de aire y herramientas básicas para bicicletas.",
        mid: "1XziX0PFHmx924ahHKRs4stpRpdkwt2Hc"
    },
    {
        id: "recarga",
        nombre: "Puntos de recarga eléctrica",
        uso: "Plazas habilitadas para la carga de vehículos y movilidad eléctrica.",
        mid: "1gcGeXO3J-m_-WJHtKCgr2aTRkFQKPs8"
    }
];

const filtroMapa = document.getElementById("recurso");
const tablaPuntos = document.getElementById("puntos");

function seleccionarMapa(punto) {
    const iframe = document.getElementById("mapa");
    iframe.src = "https://www.google.com/maps/d/embed?mid=" + encodeURIComponent(punto.mid);
    iframe.title = "Mapa oficial UPV: " + punto.nombre;
    document.getElementById("detalle-punto").textContent = punto.nombre + ". " + punto.uso;
}

function dibujarMapas() {
    if (!tablaPuntos) return;

    tablaPuntos.replaceChildren();
    const lista = MAPAS_UPV.filter(function (p) {
        return filtroMapa.value === "todos" || p.id === filtroMapa.value;
    });

    lista.forEach(function (p) {
        const fila = document.createElement("tr");

        [p.nombre, p.uso].forEach(function (texto) {
            const celda = document.createElement("td");
            celda.textContent = texto;
            fila.appendChild(celda);
        });

        const acciones = document.createElement("td");
        const boton = document.createElement("button");
        boton.type = "button";
        boton.textContent = "Ver mapa";
        boton.addEventListener("click", function () {
            seleccionarMapa(p);
        });

        // Evento de ratón y equivalente de foco para usuarios de teclado.
        function resaltar() {
            document.getElementById("detalle-punto").textContent = p.nombre + ": " + p.uso;
        }
        boton.addEventListener("mouseenter", resaltar);
        boton.addEventListener("focus", resaltar);

        const enlace = document.createElement("a");
        enlace.textContent = "Abrir fuera ↗";
        enlace.href = "https://www.google.com/maps/d/viewer?mid=" + encodeURIComponent(p.mid);
        enlace.target = "_blank";
        enlace.rel = "noopener noreferrer";

        acciones.className = "fila";
        acciones.append(boton, enlace);
        fila.appendChild(acciones);
        tablaPuntos.appendChild(fila);
    });

    document.getElementById("mapa-estado").textContent = lista.length + " recursos disponibles.";
    if (lista.length === 1) seleccionarMapa(lista[0]);
}

if (filtroMapa) {
    filtroMapa.addEventListener("change", dibujarMapas);
}

const btnCambiarVista = document.getElementById("cambiar-vista");
if (btnCambiarVista) {
    btnCambiarVista.addEventListener("click", function (e) {
        const visor = document.getElementById("visor");
        visor.hidden = !visor.hidden;
        e.currentTarget.textContent = visor.hidden ? "Mostrar mapa y listado" : "Mostrar solo listado";
        e.currentTarget.setAttribute("aria-pressed", String(visor.hidden));
    });
}

dibujarMapas();
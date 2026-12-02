document.addEventListener("DOMContentLoaded", () => {
    // 1. Animación de contadores de estadísticas
    const contadores = document.querySelectorAll("[data-contador]");

    contadores.forEach((elemento) => {
        const objetivo = parseInt(elemento.getAttribute("data-contador"), 10);
        if (isNaN(objetivo)) return;

        let actual = 0;
        const duracion = 600; // ms
        const pasos = 20;
        const incremento = objetivo / pasos;
        const intervalo = duracion / pasos;

        const timer = setInterval(() => {
            actual += incremento;
            if (actual >= objetivo) {
                elemento.textContent = objetivo;
                clearInterval(timer);
            } else {
                elemento.textContent = Math.ceil(actual);
            }
        }, intervalo);
    });

    // 2. Carrusel de consejos diarios
    const consejos = [
        {
            titulo: "Trae tu botella reutilizable",
            texto: "Evita comprar un nuevo envase cada vez que necesites beber agua."
        },
        {
            titulo: "Desplázate de forma activa",
            texto: "Usa la bicicleta o el transporte público para venir al campus y reduce tu huella diaria."
        },
        {
            titulo: "Apaga al salir del aula",
            texto: "Asegúrate de desconectar proyectores, pantallas y luces cuando una sala quede vacía."
        }
    ];

    const tituloEl = document.getElementById("consejo-titulo");
    const textoEl = document.getElementById("consejo-texto");
    const indicadorEl = document.getElementById("diapositiva");
    const btnAnterior = document.getElementById("anterior");
    const btnSiguiente = document.getElementById("siguiente");

    let indiceActual = 0;

    function actualizarCarrusel() {
        if (!tituloEl || !textoEl || !indicadorEl) return;
        const consejo = consejos[indiceActual];
        tituloEl.textContent = consejo.titulo;
        textoEl.textContent = consejo.texto;
        indicadorEl.textContent = `${indiceActual + 1} / ${consejos.length}`;
    }

    if (btnAnterior && btnSiguiente) {
        btnAnterior.addEventListener("click", () => {
            indiceActual = (indiceActual - 1 + consejos.length) % consejos.length;
            actualizarCarrusel();
        });

        btnSiguiente.addEventListener("click", () => {
            indiceActual = (indiceActual + 1) % consejos.length;
            actualizarCarrusel();
        });
    }
});
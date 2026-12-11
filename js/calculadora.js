"use strict";

const formulario = document.getElementById("huella");
const transporte = document.getElementById("transporte");
const resultado = document.getElementById("resultado");
const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const factores = { pie: 0, bici: 0, publico: 0.06, moto: 0.1, coche: 0.17 };
const puntosTransporte = { pie: 40, bici: 40, publico: 30, moto: 15, coche: 5 };

let ultimoResultado = null;
let animacionBarra = null;

function ajustarTransporte() {
  if (!transporte) return;
  document.getElementById("campo-ocupantes").hidden =
    transporte.value !== "coche";
  const activo = transporte.value !== "pie" && transporte.value !== "bici";
  const factor = document.getElementById("factor-transporte");
  factor.value = String(factores[transporte.value]);
  factor.readOnly = !activo;
}

ajustarTransporte();
if (transporte) {
  transporte.addEventListener("change", ajustarTransporte);
}

const numeroES = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 1 });

if (formulario) {
  formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();
    if (!formulario.reportValidity()) return;

    const datos = new FormData(formulario);
    const modo = datos.get("transporte");
    const km = Number(datos.get("km"));
    const semanas = Number(datos.get("semanas"));
    const personas = Number(datos.get("personas"));
    const kwh = Number(datos.get("kwh"));
    const ocupantes = modo === "coche" ? Number(datos.get("ocupantes")) : 1;
    const factorT =
      modo === "pie" || modo === "bici"
        ? 0
        : Number(datos.get("factorTransporte"));
    const factorL = Number(datos.get("factorLuz"));
    const precio = Number(datos.get("precio"));

    // Validación adicional: no operar con NaN, Infinity ni divisores nulos.
    if (
      ![km, semanas, personas, kwh, ocupantes, factorT, factorL, precio].every(
        Number.isFinite,
      ) ||
      personas < 1 ||
      ocupantes < 1
    )
      return;

    const co2Transporte = (km * semanas * factorT) / ocupantes;
    const consumoPersonal = (kwh * 12) / personas;
    const co2Luz = consumoPersonal * factorL;

    const puntos =
      puntosTransporte[modo] +
      { poco: 20, medio: 10, mucho: 0 }[datos.get("residuos")] +
      (datos.has("recicla") ? 15 : 0) +
      (datos.has("granel") ? 10 : 0) +
      (datos.has("botella") ? 10 : 0) +
      (!datos.has("carne") ? 5 : 0);

    const recomendaciones = [];
    if (modo === "coche" || modo === "moto")
      recomendaciones.push(
        "Sustituye parte de tus desplazamientos por caminar, bici o transporte público.",
      );
    if (!datos.has("recicla"))
      recomendaciones.push("Empieza a separar envases, papel y vidrio.");
    if (!datos.has("botella"))
      recomendaciones.push("Lleva una botella reutilizable contigo.");
    if (!datos.has("granel"))
      recomendaciones.push(
        "Prueba opciones a granel donde sean adecuadas para tu compra.",
      );
    if (datos.has("carne"))
      recomendaciones.push(
        "Explora más comidas vegetales para una alimentación equilibrada.",
      );
    recomendaciones.push(
      "Revisa el consumo eléctrico de los equipos que no utilizas.",
      "Repara o comparte un objeto antes de comprar uno nuevo.",
      "Consulta las iniciativas ambientales de tu campus.",
    );

    document.getElementById("puntuacion").textContent = String(puntos);
    document.getElementById("co2").textContent = numeroES.format(
      co2Transporte + co2Luz,
    );
    document.getElementById("desglose").textContent =
      "Transporte: " +
      numeroES.format(co2Transporte) +
      " kg CO2e; electricidad: " +
      numeroES.format(co2Luz) +
      " kg CO2e.";
    document.getElementById("ahorro").textContent =
      "Reducir un 10% tu electricidad personal equivaldría, en este escenario, a " +
      numeroES.format(consumoPersonal * 0.1 * precio) +
      " €/año y " +
      numeroES.format(co2Luz * 0.1) +
      " kg CO2e/año menos.";

    const lista = document.getElementById("recomendaciones");
    lista.replaceChildren();
    recomendaciones.slice(0, 3).forEach(function (texto) {
      const li = document.createElement("li");
      li.textContent = texto;
      lista.appendChild(li);
    });

    resultado.hidden = false;
    resultado.dataset.nivel = puntos >= 60 ? "bajo" : "alto";

    const barra = document.getElementById("barra");
    if (animacionBarra !== null) cancelAnimationFrame(animacionBarra);
    const inicio = performance.now();

    function animar(ahora) {
      const fraccion = reducido ? 1 : Math.min(1, (ahora - inicio) / 650);
      barra.value = Math.round(puntos * fraccion);
      barra.textContent = String(barra.value);
      if (fraccion < 1) animacionBarra = requestAnimationFrame(animar);
      else animacionBarra = null;
    }
    animacionBarra = requestAnimationFrame(animar);

    ultimoResultado = {
      aviso:
        "Escenario predeterminado, no huella personal completa. Factores editables.",
      entradas: {
        modo,
        km,
        semanas,
        personas,
        kwh,
        ocupantes,
        factorT,
        factorL,
        precio,
      },
      puntos,
      co2Transporte,
      co2Luz,
      co2Total: co2Transporte + co2Luz,
      recomendaciones: recomendaciones.slice(0, 3),
    };
    resultado.focus();
  });

  formulario.addEventListener("reset", function () {
    resultado.hidden = true;
    ultimoResultado = null;
    if (animacionBarra !== null) cancelAnimationFrame(animacionBarra);
    setTimeout(ajustarTransporte, 0);
  });
}

const btnExportar = document.getElementById("exportar");
if (btnExportar) {
  btnExportar.addEventListener("click", function () {
    if (!ultimoResultado) return;
    const blob = new Blob([JSON.stringify(ultimoResultado, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = "ecocampus-resultado.json";
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  });
}

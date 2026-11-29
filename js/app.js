const CLAVE_STORAGE = "moodchart_registros";
const formulario = document.getElementById("form-registro");
const btnSubmit = formulario.querySelector('button[type="submit"]');
const listaDOM = document.getElementById("lista-registros");
const canvasGrafico = document.getElementById("grafico-ciclo");

// Variable mutable para guardar la instancia actual del gráfico
let graficoCiclo = null;

// Guarda la fecha original si estamos editando un registro existente
let fechaEditando = null;

const ETIQUETAS_ANIMO = {
  1: "Muy bajo",
  2: "Bajo",
  3: "Neutral",
  4: "Bueno",
  5: "Muy bueno"
};

function obtenerRegistros() {
  const datosGuardados = localStorage.getItem(CLAVE_STORAGE);
  return datosGuardados ? JSON.parse(datosGuardados) : [];
}

function guardarEnStorage(listaRegistros) {
  localStorage.setItem(CLAVE_STORAGE, JSON.stringify(listaRegistros));
}

function renderizarRegistros() {
  const registros = obtenerRegistros();
  listaDOM.innerHTML = "";

  if (registros.length === 0) {
    listaDOM.innerHTML = `<li class="vacio">Todavía no hay registros cargados.</li>`;
    return;
  }

  registros.slice().reverse().forEach(reg => {
    const item = document.createElement("li");
    item.className = "tarjeta-registro";

    item.innerHTML = `
      <div class="tarjeta-cabecera">
        <strong>${reg.fecha}</strong>
        <span>Sueño: ${reg.sueno} h · Energía: ${reg.energia}/5 · Ánimo: ${ETIQUETAS_ANIMO[reg.animo]}</span>
      </div>
      ${reg.nota ? `<p class="tarjeta-nota">${reg.nota}</p>` : ""}
      <div class="tarjeta-acciones">
        <button type="button" class="btn-accion btn-editar" data-fecha="${reg.fecha}">Editar</button>
        <button type="button" class="btn-accion btn-eliminar" data-fecha="${reg.fecha}">Eliminar</button>
      </div>
    `;

    listaDOM.appendChild(item);
  });
}

// Delegación de eventos para Editar y Eliminar desde la lista
listaDOM.addEventListener("click", function (evento) {
  const boton = evento.target.closest(".btn-accion");
  if (!boton) return;

  const fechaObjetivo = boton.dataset.fecha;
  const registros = obtenerRegistros();

  // --- ELIMINAR ---
  if (boton.classList.contains("btn-eliminar")) {
    const confirmado = confirm(`¿Eliminar el registro del ${fechaObjetivo}?`);
    if (!confirmado) return;

    const filtrados = registros.filter(reg => reg.fecha !== fechaObjetivo);
    guardarEnStorage(filtrados);

    // Si justo estábamos editando ese registro, limpiamos el formulario
    if (fechaEditando === fechaObjetivo) {
      fechaEditando = null;
      formulario.reset();
      btnSubmit.textContent = "Guardar registro";
    }

    renderizarRegistros();
    renderizarGrafico();
  }

  // --- EDITAR ---
  if (boton.classList.contains("btn-editar")) {
    const registroAEditar = registros.find(reg => reg.fecha === fechaObjetivo);
    if (!registroAEditar) return;

    document.getElementById("fecha").value = registroAEditar.fecha;
    document.getElementById("sueno").value = registroAEditar.sueno;
    document.getElementById("energia").value = registroAEditar.energia;
    document.getElementById("animo").value = registroAEditar.animo;
    document.getElementById("nota").value = registroAEditar.nota || "";

    fechaEditando = registroAEditar.fecha;
    btnSubmit.textContent = "Actualizar registro";
    formulario.scrollIntoView({ behavior: "smooth" });
  }
});

// Construye o actualiza el gráfico
function renderizarGrafico() {
  const registros = obtenerRegistros();
  const ultimos14 = registros.slice(-14);

  const etiquetasFechas = ultimos14.map(reg => reg.fecha);
  const datosSueno = ultimos14.map(reg => reg.sueno);
  const datosEnergia = ultimos14.map(reg => reg.energia);
  const datosAnimo = ultimos14.map(reg => reg.animo);

  if (graficoCiclo) {
    graficoCiclo.destroy();
  }

  graficoCiclo = new Chart(canvasGrafico, {
    type: "line",
    data: {
      labels: etiquetasFechas,
      datasets: [
        {
          label: "Sueño (h)",
          data: datosSueno,
          borderColor: "#38bdf8",
          backgroundColor: "#38bdf8",
          tension: 0.3
        },
        {
          label: "Energía (1-5)",
          data: datosEnergia,
          borderColor: "#34d399",
          backgroundColor: "#34d399",
          tension: 0.3
        },
        {
          label: "Ánimo (1-5)",
          data: datosAnimo,
          borderColor: "#a78bfa",
          backgroundColor: "#a78bfa",
          tension: 0.3
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          ticks: { color: "#9ba3af" },
          grid: { color: "#323842" }
        },
        y: {
          beginAtZero: true,
          ticks: { color: "#9ba3af" },
          grid: { color: "#323842" }
        }
      },
      plugins: {
        legend: {
          labels: { color: "#f0f2f5" }
        }
      }
    }
  });
}

formulario.addEventListener("submit", function (evento) {
  evento.preventDefault();

  const nuevoRegistro = {
    fecha: document.getElementById("fecha").value,
    sueno: Number(document.getElementById("sueno").value),
    energia: Number(document.getElementById("energia").value),
    animo: Number(document.getElementById("animo").value),
    nota: document.getElementById("nota").value.trim()
  };

  let registros = obtenerRegistros();

  // Si estábamos editando y cambiamos la fecha, quitamos el registro viejo
  if (fechaEditando && fechaEditando !== nuevoRegistro.fecha) {
    registros = registros.filter(item => item.fecha !== fechaEditando);
  }

  const indiceExistente = registros.findIndex(item => item.fecha === nuevoRegistro.fecha);

  if (indiceExistente !== -1) {
    registros[indiceExistente] = nuevoRegistro;
  } else {
    registros.push(nuevoRegistro);
  }

  registros.sort((a, b) => a.fecha.localeCompare(b.fecha));
  guardarEnStorage(registros);

  fechaEditando = null;
  btnSubmit.textContent = "Guardar registro";
  formulario.reset();
  renderizarRegistros();
  renderizarGrafico();
});

// Renderizado inicial al cargar la app
renderizarRegistros();
renderizarGrafico();

// --- Respaldo portátil: Exportar e Importar JSON ---
const btnExportar = document.getElementById("btn-exportar");
const btnImportar = document.getElementById("btn-importar");

btnExportar.addEventListener("click", function () {
  const registros = obtenerRegistros();

  if (registros.length === 0) {
    alert("No hay registros cargados para exportar.");
    return;
  }

  const contenidoJSON = JSON.stringify(registros, null, 2);
  const archivoVirtual = new Blob([contenidoJSON], { type: "application/json" });
  const urlTemporal = URL.createObjectURL(archivoVirtual);

  const enlaceDescarga = document.createElement("a");
  enlaceDescarga.href = urlTemporal;
  enlaceDescarga.download = `moodchart-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
  enlaceDescarga.click();

  URL.revokeObjectURL(urlTemporal);
});

btnImportar.addEventListener("click", function () {
  const selectorArchivo = document.createElement("input");
  selectorArchivo.type = "file";
  selectorArchivo.accept = "application/json";

  selectorArchivo.addEventListener("change", function (evento) {
    const archivo = evento.target.files[0];
    if (!archivo) return;

    const lector = new FileReader();

    lector.onload = function (e) {
      try {
        const datosImportados = JSON.parse(e.target.result);

        if (!Array.isArray(datosImportados)) {
          throw new Error("El formato del archivo no es una lista válida.");
        }

        datosImportados.sort((a, b) => a.fecha.localeCompare(b.fecha));
        guardarEnStorage(datosImportados);
        renderizarRegistros();
        renderizarGrafico();
      } catch (error) {
        alert("No se pudo importar el archivo: asegurate de elegir un respaldo JSON válido de Moodchart.");
      }
    };

    lector.readAsText(archivo);
  });

  selectorArchivo.click();
});

// --- Registro del Service Worker para funcionamiento offline ---
if ("serviceWorker" in navigator) {
  window.addEventListener("load", function () {
    navigator.serviceWorker
      .register("./sw.js")
      .then(function () {
        console.log("Service Worker registrado correctamente.");
      })
      .catch(function (error) {
        console.error("Error al registrar el Service Worker:", error);
      });
  });
}
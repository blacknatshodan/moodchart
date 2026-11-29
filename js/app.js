const CLAVE_STORAGE = "moodchart_registros";
const formulario = document.getElementById("form-registro");
const listaDOM = document.getElementById("lista-registros");

// Mapa para traducir el número de ánimo a texto legible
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

// Nueva función: toma los datos y los dibuja como elementos <li> en el HTML
function renderizarRegistros() {
  const registros = obtenerRegistros();

  // 1. Limpiamos la lista visual antes de volver a dibujarla
  listaDOM.innerHTML = "";

  // 2. Si todavía no hay días cargados, mostramos un aviso suave
  if (registros.length === 0) {
    listaDOM.innerHTML = `<li class="vacio">Todavía no hay registros en este ciclo.</li>`;
    return;
  }

  // 3. Recorremos los registros (invertidos con .slice().reverse() para ver el más reciente arriba)
  registros.slice().reverse().forEach(reg => {
    const item = document.createElement("li");
    item.className = "tarjeta-registro";

    item.innerHTML = `
      <div class="tarjeta-cabecera">
        <strong>${reg.fecha}</strong>
        <span>Sueño: ${reg.sueno} h · Energía: ${reg.energia}/5 · Ánimo: ${ETIQUETAS_ANIMO[reg.animo]}</span>
      </div>
      ${reg.nota ? `<p class="tarjeta-nota">${reg.nota}</p>` : ""}
    `;

    listaDOM.appendChild(item);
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

  const registros = obtenerRegistros();
  const indiceExistente = registros.findIndex(item => item.fecha === nuevoRegistro.fecha);

  if (indiceExistente !== -1) {
    registros[indiceExistente] = nuevoRegistro;
  } else {
    registros.push(nuevoRegistro);
  }

  registros.sort((a, b) => a.fecha.localeCompare(b.fecha));
  guardarEnStorage(registros);

  formulario.reset();
  renderizarRegistros(); // Actualizamos la pantalla al instante
});

// Ejecutamos una vez al abrir la página para dibujar lo que ya exista
renderizarRegistros();
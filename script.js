let registros = [];

const tabla = document.getElementById("tablaRegistros");

function escapeHtml(text){
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function crearFilas(datos = []){
  tabla.innerHTML = '';
  for(let i = 1; i <= 20; i++){
    const fila = datos[i - 1] || {};
    const isSaved = Boolean(fila.vehiculo || fila.foto1 || fila.foto2 || fila.foto3 || fila.fotoVIN || fila.fotoVIN2 || fila.whatsapp || fila.fecha);
    const rowStyle = isSaved ? 'background: rgba(255,255,255,0.03);' : '';
    const foto1Visible = fila.foto1 ? 'block' : 'none';
    const foto2Visible = fila.foto2 ? 'block' : 'none';
    const foto3Visible = fila.foto3 ? 'block' : 'none';
    const fotoVINVisible = fila.fotoVIN ? 'block' : 'none';
    const fotoVIN2Visible = fila.fotoVIN2 ? 'block' : 'none';

    tabla.innerHTML += `
<tr style="${rowStyle}">
  <td>${i}</td>
  <td><input type="text" value="${fila.vehiculo || ''}"></td>
  <td class="foto-celda">
    <input type="file" accept="image/*" capture="environment" onchange="mostrarImagen(event,this)">
    <img class="preview" src="${fila.foto1 || ''}" style="display:${foto1Visible};">
  </td>
  <td class="foto-celda">
    <input type="file" accept="image/*" capture="environment" onchange="mostrarImagen(event,this)">
    <img class="preview" src="${fila.foto2 || ''}" style="display:${foto2Visible};">
  </td>
  <td class="foto-celda">
    <input type="file" accept="image/*" capture="environment" onchange="mostrarImagen(event,this)">
    <img class="preview" src="${fila.foto3 || ''}" style="display:${foto3Visible};">
  </td>
  <td class="foto-celda">
    <input type="file" accept="image/*" capture="environment" onchange="mostrarImagen(event,this)">
    <img class="preview" src="${fila.fotoVIN || ''}" style="display:${fotoVINVisible};">
  </td>
  <td class="foto-celda">
    <input type="file" accept="image/*" capture="environment" onchange="mostrarImagen(event,this)">
    <img class="preview" src="${fila.fotoVIN2 || ''}" style="display:${fotoVIN2Visible};">
  </td>
  <td><input type="text" value="${fila.whatsapp || ''}" placeholder="WhatsApp"></td>
  <td><input type="date" value="${fila.fecha || ''}"></td>
</tr>
`;
  }
}

function init(){
  const datos = localStorage.getItem("tablaReporte");
  if(datos){
    try {
      crearFilas(JSON.parse(datos));
    } catch {
      crearFilas();
    }
  } else {
    crearFilas();
  }
  renderSavedReports();
}

window.addEventListener("DOMContentLoaded", init);

function mostrarImagen(event,input){
  const archivo = event.target.files[0];
  if(!archivo) return;

  const reader = new FileReader();
  reader.onload = function(e){
    const img = input.parentElement.querySelector('.preview');
    if(!img) return;
    img.src = e.target.result;
    img.style.display = 'block';
  };
  reader.readAsDataURL(archivo);
}

function obtenerValor(fila, selector){
  const elemento = fila.querySelector(selector);
  return elemento ? elemento.value : '';
}

function obtenerSrc(fila, selector){
  const elemento = fila.querySelector(selector);
  return elemento && elemento.src ? elemento.src : '';
}

function guardarDatos(){
  const filas = Array.from(tabla.querySelectorAll('tr'))
    .filter(fila => fila.querySelector('td:nth-child(2) input'));

  const datos = filas.map(fila => ({
    vehiculo: obtenerValor(fila, 'td:nth-child(2) input'),
    foto1: obtenerSrc(fila, 'td:nth-child(3) .preview'),
    foto2: obtenerSrc(fila, 'td:nth-child(4) .preview'),
    foto3: obtenerSrc(fila, 'td:nth-child(5) .preview'),
    fotoVIN: obtenerSrc(fila, 'td:nth-child(6) .preview'),
    fotoVIN2: obtenerSrc(fila, 'td:nth-child(7) .preview'),
    whatsapp: obtenerValor(fila, 'td:nth-child(8) input'),
    fecha: obtenerValor(fila, 'td:nth-child(9) input'),
  }));

  localStorage.setItem("tablaReporte", JSON.stringify(datos));
  alert("Datos guardados");
}

// Save current table as a named report collection
function getSavedReports(){
  return JSON.parse(localStorage.getItem('reportesFotos_all') || '[]');
}

function saveReportAs(){
  const nameInput = document.getElementById('reportName');
  let name = (nameInput && nameInput.value.trim()) || '';

  const filas = Array.from(tabla.querySelectorAll('tr'))
    .filter(fila => fila.querySelector('td:nth-child(2) input'));

  const datos = filas.map(fila => ({
    vehiculo: obtenerValor(fila, 'td:nth-child(2) input'),
    foto1: obtenerSrc(fila, 'td:nth-child(3) .preview'),
    foto2: obtenerSrc(fila, 'td:nth-child(4) .preview'),
    foto3: obtenerSrc(fila, 'td:nth-child(5) .preview'),
    fotoVIN: obtenerSrc(fila, 'td:nth-child(6) .preview'),
    fotoVIN2: obtenerSrc(fila, 'td:nth-child(7) .preview'),
    whatsapp: obtenerValor(fila, 'td:nth-child(8) input'),
    fecha: obtenerValor(fila, 'td:nth-child(9) input'),
  }));

  if(!name) {
    const now = new Date();
    name = 'Reporte_' + now.toISOString().slice(0,19).replace(/:/g,'-');
  }

  const all = getSavedReports();
  all.push({ name, date: new Date().toISOString(), data: datos });
  localStorage.setItem('reportesFotos_all', JSON.stringify(all));
  if(nameInput) nameInput.value = '';
  renderSavedReports();
  alert('Reporte guardado: ' + name);
}

function renderSavedReports(){
  const cont = document.getElementById('savedReports');
  const all = getSavedReports();
  if(!cont) return;
  if(all.length === 0){
    cont.innerHTML = '<div style="color:#aaa">No hay reportes guardados.</div>';
    return;
  }

  cont.innerHTML = all.map((r, i) => `
    <div style="display:flex;align-items:center;gap:8px;padding:8px;border:1px solid #ccc;border-radius:6px;margin-bottom:8px;background:#fff;">
      <div style="flex:1;color:#000">${escapeHtml(r.name)} <small style="color:#666;">(${new Date(r.date).toLocaleString()})</small></div>
      <div style="display:flex;gap:6px">
        <button onclick="loadSavedReport(${i})" style="padding:6px;background:#0044ff;color:#fff;border-radius:6px;border:none;">Cargar</button>
        <button onclick="deleteSavedReport(${i})" style="padding:6px;background:#e74c3c;color:#fff;border-radius:6px;border:none;">Borrar</button>
      </div>
    </div>
  `).join('');
}

function loadSavedReport(index){
  const all = getSavedReports();
  const r = all[index];
  if(!r) return;
  try {
    localStorage.setItem('tablaReporte', JSON.stringify(r.data));
    crearFilas(r.data);
    alert('Reporte cargado: ' + r.name);
  } catch(e){
    console.error(e);
    alert('Error al cargar reporte');
  }
}

function deleteSavedReport(index){
  if(!confirm('¿Borrar este reporte?')) return;
  const all = getSavedReports();
  all.splice(index,1);
  localStorage.setItem('reportesFotos_all', JSON.stringify(all));
  renderSavedReports();
}

function nuevoReporte(){
  localStorage.removeItem("tablaReporte");
  crearFilas();
}

async function generarPDF(){
  try {
    const { jsPDF } = window.jspdf;
    const elemento = document.querySelector("table");
    if(!elemento){
      alert('No se encontró la tabla para generar el PDF.');
      return;
    }

    const canvas = await html2canvas(elemento, {
      scale: 2,
      backgroundColor: '#ffffff',
      useCORS: true,
    });

    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF('landscape','mm','a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 5;
    let renderWidth = pageWidth - margin * 2;
    let renderHeight = (canvas.height * renderWidth) / canvas.width;

    if(renderHeight > pageHeight - margin * 2){
      renderHeight = pageHeight - margin * 2;
      renderWidth = (canvas.width * renderHeight) / canvas.height;
    }

    const x = (pageWidth - renderWidth) / 2;
    const y = (pageHeight - renderHeight) / 2;

    pdf.addImage(imgData, 'PNG', x, y, renderWidth, renderHeight);
    pdf.save('ReporteFotos.pdf');
  } catch(error) {
    console.error(error);
    alert('Error al generar PDF: ' + (error.message || error));
  }
}

function crearTablaExport(){
  const filas = Array.from(tabla.querySelectorAll('tr')).filter(fila => fila.querySelector('td:nth-child(2) input'));
  let rowsHtml = `
    <tr>
      <th>NUM</th>
      <th>VEHÍCULO</th>
      <th>FOTO 1</th>
      <th>FOTO 2</th>
      <th>FOTO 3</th>
      <th>VIN</th>
      <th>VIN</th>
      <th>WHATSAPP</th>
      <th>FECHA</th>
    </tr>
  `;

  filas.forEach((fila, index) => {
    const foto1 = fila.querySelector('td:nth-child(3) .preview')?.src || '';
    const foto2 = fila.querySelector('td:nth-child(4) .preview')?.src || '';
    const foto3 = fila.querySelector('td:nth-child(5) .preview')?.src || '';
    const fotoVIN = fila.querySelector('td:nth-child(6) .preview')?.src || '';
    const fotoVIN2 = fila.querySelector('td:nth-child(7) .preview')?.src || '';
    const whatsapp = obtenerValor(fila, 'td:nth-child(8) input');
    const fecha = obtenerValor(fila, 'td:nth-child(9) input');

    rowsHtml += `
      <tr>
        <td>${index + 1}</td>
        <td>${escapeHtml(obtenerValor(fila, 'td:nth-child(2) input'))}</td>
        <td>${foto1 ? `<img src="${foto1}" style="max-width:220px; height:auto;" />` : ''}</td>
        <td>${foto2 ? `<img src="${foto2}" style="max-width:220px; height:auto;" />` : ''}</td>
        <td>${foto3 ? `<img src="${foto3}" style="max-width:220px; height:auto;" />` : ''}</td>
        <td>${fotoVIN ? `<img src="${fotoVIN}" style="max-width:220px; height:auto;" />` : ''}</td>
        <td>${fotoVIN2 ? `<img src="${fotoVIN2}" style="max-width:220px; height:auto;" />` : ''}</td>
        <td>${escapeHtml(whatsapp)}</td>
        <td>${escapeHtml(fecha)}</td>
      </tr>
    `;
  });

  return `
    <table>
      ${rowsHtml}
    </table>
  `;
}

function descargarWord(){
  try {
    const titulo = '<h1 style="text-align:center;color:#0044ff;">Reporte de Fotos</h1>';
    const nota = '<p style="text-align:center;font-size:14px;color:#333;">Documento generado para edición con Word.</p>';
    const style = `<style>
      body { font-family: Arial, sans-serif; margin: 20px; }
      table { width: 100%; border-collapse: collapse; }
      th, td { border: 1px solid #666; padding: 10px; text-align: center; vertical-align: top; }
      th { background: #0044ff; color: white; }
      img { max-width: 220px; height: auto; display: block; margin: 6px auto; }
    </style>`;
    const tableHTML = crearTablaExport();
    const html = `<!DOCTYPE html><html><head><meta charset="UTF-8">${style}</head><body>${titulo}${nota}${tableHTML}</body></html>`;

    const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ReporteFotos.doc';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch(error) {
    console.error(error);
    alert('Error al generar documento Word: ' + (error.message || error));
  }
}

function enviarWhatsApp(){
  window.open("https://wa.me/?text=" + encodeURIComponent("Reporte generado correctamente"));
}

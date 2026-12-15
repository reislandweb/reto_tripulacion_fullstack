// Recibe los datos de la empresa y los valores calculados para generar una vista lista para guardar como PDF
export function downloadCompanyPdf(company, env, score, priority) {
  // Abrimos una ventana emergente nueva donde montaremos la ficha limpia
  const printWindow = window.open("", "_blank", "width=850,height=700");
  // Si el navegador bloqueó el popup, abortamos de forma segura
  if (!printWindow) return;

  // Construimos las filas de la tabla con todos los campos originales del JSON (sin los campos internos con "_")
  const rowsHtml = Object.entries(company)
    .filter(([key]) => !key.startsWith("_"))
    .map(([key, value]) => {
      // Si el valor es un objeto o array, lo serializamos legiblemente; si no, lo convertimos a texto
      const formatted =
        typeof value === "object" && value !== null
          ? `<pre class="pdf-pre">${JSON.stringify(value, null, 2)}</pre>`
          : String(value ?? "—");

      return `
        <tr>
          <th class="pdf-th">${key}</th>
          <td class="pdf-td">${formatted}</td>
        </tr>
      `;
    })
    .join("");

  // Escribimos el documento HTML completo en la nueva ventana vinculando la hoja de estilos pública
  printWindow.document.write(`
    <!doctype html>
    <html lang="es">
      <head>
        <meta charset="utf-8" />
        <title>Ficha empresa - ${company.razon_social || company.dominio}</title>
        <link rel="stylesheet" href="/company-print.css" />
      </head>
      <body class="pdf-body">
        <h1 class="pdf-title">${company.razon_social || "Empresa sin razón social"}</h1>
        <p class="pdf-meta">
          <strong>Dominio:</strong> ${company.dominio || "—"} |
          <strong>Provincia:</strong> ${company.provincia || "—"} |
          <strong>Entorno:</strong> ${env} |
          <strong>Prioridad:</strong> ${priority} (${score}/100)
        </p>
        <table class="pdf-table">
          <tbody>${rowsHtml}</tbody>
        </table>
      </body>
    </html>
  `);

  // Cerramos el flujo de escritura del documento para que el navegador termine de parsearlo
  printWindow.document.close();
  // Ponemos el foco en la ventana nueva
  printWindow.focus();
  // Lanzamos el diálogo de impresión del navegador (desde donde el usuario puede elegir "Guardar como PDF")
  printWindow.print();
}
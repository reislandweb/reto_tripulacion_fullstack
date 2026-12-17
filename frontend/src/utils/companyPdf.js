const displayValue = (value) => {
  if (value === null || value === undefined || value === "") return "—";
  return typeof value === "object" ? JSON.stringify(value, null, 2) : String(value);
};

const appendMetaItem = (document, container, label, value) => {
  const item = document.createElement("span");
  const labelElement = document.createElement("strong");
  labelElement.textContent = `${label}: `;
  item.append(labelElement, document.createTextNode(displayValue(value)));
  container.append(item, document.createTextNode(" · "));
};

// Genera una ficha imprimible. Los datos se insertan como texto, nunca como HTML.
export function downloadCompanyPdf(company, env, score, priority) {
  const printWindow = window.open("", "_blank", "width=850,height=700");
  if (!printWindow) return;

  const document = printWindow.document;
  const title = company.razon_social || company.dominio || "Empresa sin razón social";

  document.documentElement.lang = "es";
  document.title = `Ficha empresa - ${displayValue(title)}`;

  const stylesheet = document.createElement("link");
  stylesheet.rel = "stylesheet";
  stylesheet.href = "/company-print.css";
  stylesheet.addEventListener("load", () => printWindow.print(), { once: true });
  stylesheet.addEventListener("error", () => printWindow.print(), { once: true });
  document.head.replaceChildren(stylesheet);

  const body = document.createElement("body");
  body.className = "pdf-body";

  const heading = document.createElement("h1");
  heading.className = "pdf-title";
  heading.textContent = displayValue(title);
  body.append(heading);

  const metadata = document.createElement("p");
  metadata.className = "pdf-meta";
  appendMetaItem(document, metadata, "Dominio", company.dominio);
  appendMetaItem(document, metadata, "Provincia", company.provincia);
  appendMetaItem(document, metadata, "Entorno", env);
  appendMetaItem(document, metadata, "Prioridad", `${displayValue(priority)} (${displayValue(score)}/100)`);
  if (metadata.lastChild?.textContent === " · ") metadata.lastChild.remove();
  body.append(metadata);

  const table = document.createElement("table");
  table.className = "pdf-table";
  const tableBody = document.createElement("tbody");

  Object.entries(company)
    .filter(([key]) => !key.startsWith("_"))
    .forEach(([key, value]) => {
      const row = document.createElement("tr");
      const header = document.createElement("th");
      header.className = "pdf-th";
      header.textContent = key;

      const cell = document.createElement("td");
      cell.className = "pdf-td";

      if (typeof value === "object" && value !== null) {
        const pre = document.createElement("pre");
        pre.className = "pdf-pre";
        pre.textContent = displayValue(value);
        cell.append(pre);
      } else {
        cell.textContent = displayValue(value);
      }

      row.append(header, cell);
      tableBody.append(row);
    });

  table.append(tableBody);
  body.append(table);
  document.body.replaceWith(body);

  printWindow.focus();
}

// Hooks de React para consultar el detalle por dominio y mantener estado local del modal
import { useEffect, useState } from "react";
// Servicio de acceso a las rutas de Data del backend (incluye GET /data/empresas/:dominio)
import dataService from "../../../services/data.service.js";
import SalesStatusSelector from "./SalesStatusSelector.jsx";

// Modal con toda la información de la empresa y descarga de PDF
export default function CompanyDetailModal({
  company,
  onClose,
  onDownloadPdf,
}) {
  // Almacena { domain, data } para no tener que resetear detailData síncronamente en el efecto
  const [detailState, setDetailState] = useState({ domain: "", data: null });
  // Indica si se está consultando el endpoint de detalle por dominio
  const [loadingDetail, setLoadingDetail] = useState(false);

  const normalizedDomain = company?.dominio
    ? String(company.dominio).trim().toLowerCase()
    : "";

  // Al cambiar la empresa seleccionada, consulta su ficha completa en el backend
  useEffect(() => {
    if (!normalizedDomain) return;

    let isMounted = true;
    const encodedDomain = encodeURIComponent(normalizedDomain);

    async function fetchCompanyDetail() {
      setLoadingDetail(true);
      try {
        const res = await dataService.getDataEmpresasByDominio(encodedDomain);
        if (!isMounted) return;
        setDetailState({
          domain: normalizedDomain,
          data: res && typeof res === "object" ? res : null,
        });
      } catch {
        // Si el endpoint aún no responde o falla, conservamos los datos base de la tarjeta
        if (isMounted) {
          setDetailState({ domain: normalizedDomain, data: null });
        }
      } finally {
        if (isMounted) {
          setLoadingDetail(false);
        }
      }
    }

    fetchCompanyDetail();

    return () => {
      isMounted = false;
    };
  }, [normalizedDomain]);

  // Si no hay empresa seleccionada, no renderiza nada
  if (!company) return null;

  // Solo usamos detailData si pertenece exactamente al dominio de la empresa actual
  const detailData =
    detailState.domain === normalizedDomain ? detailState.data : null;

  // Combinamos los datos base de la empresa con los devueltos por /empresas/:dominio si existen
  const mergedCompany = {
    ...company,
    ...(detailData?.empresa && typeof detailData.empresa === "object"
      ? detailData.empresa
      : {}),
  };

  // Campos extra devueltos por el endpoint de detalle según la guía de Data
  const extraSections = {
    ...(detailData?.senales != null ? { senales: detailData.senales } : {}),
    ...(Array.isArray(detailData?.puntuaciones)
      ? { puntuaciones: detailData.puntuaciones }
      : {}),
    ...(detailData?.recomendacion != null
      ? { recomendacion: detailData.recomendacion }
      : {}),
    ...(Array.isArray(detailData?.avisos) ? { avisos: detailData.avisos } : {}),
  };

  // Unimos propiedades limpias de la empresa con las secciones adicionales de la ficha
  const displayEntries = Object.entries({
    ...mergedCompany,
    ...extraSections,
  }).filter(([key]) => !key.startsWith("_"));

  return (
    <div
      className="hs-modal-backdrop"
      onMouseDown={(e) => {
        // Cierra el modal solo si se pulsa sobre el fondo oscuro, no dentro de la caja
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="hs-modal" role="dialog" aria-modal="true">
        <header className="hs-modal__header">
          <div>
            <h2>{mergedCompany.razon_social || mergedCompany.dominio}</h2>
            <p>
              {mergedCompany.dominio || "Sin dominio"} ·{" "}
              {mergedCompany._priority} ({mergedCompany._score}/100)
              {loadingDetail ? " · Actualizando ficha..." : ""}
            </p>
          </div>
          <div className="hs-modal__header-actions">
            {/* Genera e imprime/guarda como PDF la ficha completa */}
            <button
              type="button"
              className="hs-btn-pdf"
              onClick={() =>
                onDownloadPdf({
                  ...mergedCompany,
                  ...extraSections,
                })
              }
            >
              Descargar PDF
            </button>
            {/* Cierra el modal */}
            <button
              type="button"
              className="hs-btn-close"
              onClick={onClose}
              aria-label="Cerrar"
            >
              ×
            </button>
          </div>
        </header>

        {/* Muestra todas las propiedades de la empresa y secciones del detalle excluyendo las auxiliares con "_" */}
        <div className="hs-modal__body">
          {/* Estado comercial de la empresa (F-07) */}
          {normalizedDomain && (
            <SalesStatusSelector key={normalizedDomain} domain={normalizedDomain} />
          )}
          {displayEntries.map(([key, value]) => (
            <div className="hs-modal__row" key={key}>
              <strong>{key}</strong>
              <div>
                {typeof value === "object" && value !== null ? (
                  // Si el campo es un objeto o array, lo mostramos formateado con indentación
                  <pre>{JSON.stringify(value, null, 2)}</pre>
                ) : (
                  // Si es un valor simple (texto, número, booleano), lo mostramos como texto
                  <span>{String(value ?? "—")}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
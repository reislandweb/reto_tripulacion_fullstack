import { useEffect, useState } from "react";
import salesStatusService from "../../../services/salesStatus.service.js";

// Opciones del estado comercial: valor que se guarda en la BD y texto que ve el comercial
const STATUS_OPTIONS = [
  { value: "to_call", label: "Por llamar" },
  { value: "follow_up", label: "Seguimiento" },
  { value: "interested", label: "Interesada" },
  { value: "sold", label: "Vendida" },
  { value: "discarded", label: "Descartada" },
];

export default function SalesStatusSelector({ domain }) {
  const [status, setStatus] = useState("to_call");
  const [message, setMessage] = useState("");

  // Al abrir la ficha, carga el estado guardado de esa empresa
  useEffect(() => {
    salesStatusService
      .getSalesStatus(domain)
      .then((res) => setStatus(res.status))
      .catch(() => setMessage("No se pudo cargar el estado"));
  }, [domain]);

  // Al elegir una opción, la guarda en el back
  async function handleChange(e) {
    setMessage("Guardando...");
    try {
      const res = await salesStatusService.updateSalesStatus(
        domain,
        e.target.value,
      );
      setStatus(res.status);
      setMessage("Guardado");
    } catch {
      setMessage("No se pudo guardar el estado");
    }
  }

  return (
    <fieldset className="hs-sales-status">
      <legend>Estado comercial</legend>
      <div className="hs-sales-status__options">
        {STATUS_OPTIONS.map((option) => (
          <label key={option.value} className="hs-sales-status__option">
            <input
              type="radio"
              name="sales-status"
              value={option.value}
              checked={status === option.value}
              onChange={handleChange}
            />
            {option.label}
          </label>
        ))}
      </div>
      {message && <p className="hs-sales-status__message">{message}</p>}
    </fieldset>
  );
}

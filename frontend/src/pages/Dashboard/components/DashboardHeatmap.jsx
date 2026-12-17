// src/Dashboard/components/DashboardHeatmap.jsx
// Origen: estadísticas provinciales calculadas desde nota_media de /mapa-calor.
// Fin: pinta el mapa de España con todos los segmentos según nota_media y sin tooltip flotante.

import * as echarts from "echarts";
import ReactECharts from "echarts-for-react";
import * as topojson from "topojson-client";
import spainAtlas from "es-atlas/es/provinces.json";

// Origen: topología oficial de provincias de España en es-atlas.
// Fin: GeoJSON base para registrar el mapa en ECharts.
const rawGeoJson = topojson.feature(spainAtlas, spainAtlas.objects.provinces);

// Origen: coordenadas de polígonos o multipolígonos.
// Fin: desplaza geometrías por deltaLon y deltaLat.
function shiftCoordinates(coords, deltaLon, deltaLat) {
  if (typeof coords[0] === "number") {
    return [coords[0] + deltaLon, coords[1] + deltaLat];
  }
  return coords.map((ring) => shiftCoordinates(ring, deltaLon, deltaLat));
}

// Origen: rawGeoJson con islas Canarias separadas.
// Fin: geoJson con Canarias encuadradas bajo la península.
const geoJson = {
  ...rawGeoJson,
  features: rawGeoJson.features.map((feature) => {
    const name = feature.properties?.name || "";
    const isCanarias =
      name === "Las Palmas" || name === "Santa Cruz de Tenerife";

    if (!isCanarias) return feature;

    return {
      ...feature,
      geometry: {
        ...feature.geometry,
        coordinates: shiftCoordinates(feature.geometry.coordinates, 5.4, 7.6),
      },
    };
  }),
};

echarts.registerMap("ESPANA", geoJson);

// Origen: props { provinceStats, selectedProvince, onSelectProvince }.
// Fin: renderiza el mapa de calor de España basado en nota_media.
export default function DashboardHeatmap({
  provinceStats = [],
  selectedProvince = "",
  onSelectProvince,
}) {
  const option = {
    backgroundColor: "transparent",
    tooltip: {
      show: false,
    },
    visualMap: {
      type: "piecewise",
      left: 14,
      top: 14,
      textStyle: { color: "#cbd5e1", fontSize: 12 },
      pieces: [
        { min: 80, max: 100, label: "Segmento Alto (80–100)", color: "#22D3C5" },
        { min: 50, max: 79.9, label: "Segmento Medio (50–79)", color: "#0BA0E2" },
        { min: 0, max: 49.9, label: "Segmento Bajo (0–49)", color: "#607080" },
      ],
    },
    series: [
      {
        name: "Nota media por provincia",
        type: "map",
        map: "ESPANA",
        roam: false,
        selectedMode: "single",
        layoutCenter: ["53%", "50%"],
        layoutSize: "105%",
        itemStyle: {
          areaColor: "#1e293b",
          borderColor: "#64748b",
          borderWidth: 0.8,
        },
        emphasis: {
          label: { show: true, color: "#ffffff" },
          itemStyle: { areaColor: "#a855f7" },
        },
        select: {
          itemStyle: { areaColor: "#0284c7" },
        },
        data: provinceStats,
      },
    ],
  };

  const events = {
    click: (params) => {
      if (!params?.name || !onSelectProvince) return;
      if (selectedProvince === params.name) {
        onSelectProvince("");
      } else {
        onSelectProvince(params.name);
      }
    },
  };

  return (
    <div className="hs-map-panel">
      <div className="hs-map-panel__header">
        <h2>Mapa de calor (nota_media)</h2>
        {selectedProvince && (
          <button
            type="button"
            className="hs-btn-clear"
            onClick={() => onSelectProvince("")}
          >
            Quitar filtro: {selectedProvince} ×
          </button>
        )}
      </div>

      <div className="hs-map-panel__canvas">
        <ReactECharts
          className="hs-map-panel__chart"
          option={option}
          onEvents={events}
          style={{ width: "100%", height: "100%" }}
        />
      </div>
    </div>
  );
}

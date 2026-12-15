// Importamos el núcleo de ECharts para registrar el mapa
import * as echarts from "echarts";
// Importamos el componente de React para ECharts
import ReactECharts from "echarts-for-react";
// Importamos topojson-client para convertir el atlas a GeoJSON
import * as topojson from "topojson-client";
// Importamos las provincias de España desde es-atlas
import spainAtlas from "es-atlas/es/provinces.json";

// Convertimos el TopoJSON a GeoJSON estándar
const rawGeoJson = topojson.feature(spainAtlas, spainAtlas.objects.provinces);

// Función auxiliar para desplazar las coordenadas (longitud, latitud) de un polígono o multipolígono
function shiftCoordinates(coords, deltaLon, deltaLat) {
  if (typeof coords[0] === "number") {
    return [coords[0] + deltaLon, coords[1] + deltaLat];
  }
  return coords.map((ring) => shiftCoordinates(ring, deltaLon, deltaLat));
}

// Creamos una copia del GeoJSON acercando Las Palmas y Santa Cruz de Tenerife abajo a la izquierda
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
        // Desplazamos Canarias hacia el noreste (+5.4° longitud, +7.6° latitud) para encuadrarla junto a la península
        coordinates: shiftCoordinates(feature.geometry.coordinates, 5.4, 7.6),
      },
    };
  }),
};

// Registramos el mapa ya ajustado
echarts.registerMap("ESPANA", geoJson);

export default function DashboardHeatmap({
  provinceStats = [],
  selectedProvince = "",
  onSelectProvince,
}) {
  const option = {
    backgroundColor: "transparent",
    tooltip: {
      trigger: "item",
      formatter: (params) => {
        const item = params.data;
        if (!item || item.value === undefined) {
          return `${params.name}: Sin datos de oportunidad`;
        }
        return `
          <strong>${params.name}</strong><br/>
          Oportunidad media: <b>${item.value}/100</b><br/>
          Empresas: ${item.total} (Alta: ${item.highCount})
        `;
      },
    },
    // Leyenda por tramos de color (se coloca arriba a la izquierda para dejar libre el hueco de Canarias abajo)
    visualMap: {
      type: "piecewise",
      left: 14,
      top: 14,
      textStyle: { color: "#cbd5e1", fontSize: 12 },
      pieces: [
        { min: 70, max: 100, label: "Alta oportunidad (70-100)", color: "#22c55e" },
        { min: 45, max: 69, label: "Media oportunidad (45-69)", color: "#f59e0b" },
        { min: 0, max: 44, label: "Baja oportunidad (0-44)", color: "#ef4444" },
      ],
    },
    // Dibuja el recuadro visual alrededor de Canarias abajo a la izquierda como en la imagen
    graphic: [
      {
        type: "group",
        left: 14,
        bottom: 18,
      },
    ],
    series: [
      {
        name: "Oportunidad por provincia",
        type: "map",
        map: "ESPANA",
        // Desactivamos roam para que el recuadro de Canarias no se descuadre al arrastrar (o déjalo en false hasta ajustar)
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
          itemStyle: { areaColor: "#38bdf8" },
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
        <h2>Mapa de oportunidad</h2>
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
        />
      </div>
    </div>
  );
}
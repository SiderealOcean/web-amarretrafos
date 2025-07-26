import L from 'leaflet';

// Usamos un SVG para crear un pin de mapa para clientes
const createClientIcon = (fillColor: string) => {
  const svg = `
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="28"
      height="28"
      fill="${fillColor}"
      stroke="#fff"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" />
      <circle cx="12" cy="9" r="2.5" fill="#fff" />
    </svg>`;

  return L.divIcon({
    html: svg,
    className: 'custom-marker-icon',
    iconSize: [28, 28],
    iconAnchor: [14, 28], // La punta del pin
    popupAnchor: [0, -28], // Donde se abre el popup
  });
};

// Ícono diferente para transformadores (cuadrado con símbolo de electricidad)
const createTransformerIcon = (fillColor: string) => {
  const svg = `
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="32"
      height="32"
      fill="${fillColor}"
      stroke="#fff"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      <path d="M12 7v4M12 15v2M9.5 12h5" fill="none" stroke="#fff" stroke-width="2.5" />
    </svg>`;

  return L.divIcon({
    html: svg,
    className: 'custom-transformer-icon',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16],
  });
};

// Colores según las reglas del proyecto
// Íconos para transformadores (cuadrados)
export const greenTransformerIcon = createTransformerIcon('hsl(145, 63%, 42%)'); // Identificado (Verde)
export const redTransformerIcon = createTransformerIcon('hsl(354, 70%, 54%)'); // No identificado (Rojo)
export const grayTransformerIcon = createTransformerIcon('hsl(208, 7%, 46%)'); // Sin estado (Gris)

// Íconos para clientes (pins)
export const greenIcon = createClientIcon('hsl(145, 63%, 42%)'); // Identificado (Verde)
export const redIcon = createClientIcon('hsl(354, 70%, 54%)'); // No identificado (Rojo)
export const orangeIcon = createClientIcon('hsl(28, 98%, 56%)'); // Otro transformador (Naranja)
export const purpleIcon = createClientIcon('hsl(266, 44%, 52%)'); // Nuevo cliente (Púrpura)
export const grayIcon = createClientIcon('hsl(208, 7%, 46%)'); // Sin estado (Gris)

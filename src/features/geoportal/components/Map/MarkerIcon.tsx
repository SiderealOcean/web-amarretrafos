import L from 'leaflet';

// Usamos un SVG para crear un pin de mapa. Es flexible y no requiere imágenes.
const createSvgIcon = (fillColor: string) => {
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
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" />
      <circle cx="12" cy="9" r="2.5" fill="#fff" />
    </svg>`;

  return L.divIcon({
    html: svg,
    className: 'custom-marker-icon', // Clase para evitar estilos por defecto
    iconSize: [32, 32],
    iconAnchor: [16, 32], // La punta del pin
    popupAnchor: [0, -32], // Donde se abre el popup
  });
};

// Colores según las reglas del proyecto
export const greenIcon = createSvgIcon('hsl(145, 63%, 42%)'); // Identificado (Verde)
export const redIcon = createSvgIcon('hsl(354, 70%, 54%)'); // No identificado (Rojo)
export const orangeIcon = createSvgIcon('hsl(28, 98%, 56%)'); // Otro transformador (Naranja)
export const purpleIcon = createSvgIcon('hsl(266, 44%, 52%)'); // Nuevo cliente (Púrpura)
export const grayIcon = createSvgIcon('hsl(208, 7%, 46%)'); // Sin estado (Gris)

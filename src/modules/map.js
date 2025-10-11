import L from "leaflet";
import "leaflet/dist/leaflet.css";

const MAP_ZOOM = 15;
const MAP_CONTAINER_ID_PREFIX = "map-";

let customIcon;

function initCustomIcon() {
  if (customIcon) return customIcon;

  customIcon = L.divIcon({
    className: "custom-marker",
    html: `
      <div style="
        background-color: #4CAF50;
        width: 12px;
        height: 12px;
        border-radius: 50%;
        border: 2px solid white;
        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        position: relative;
        top: -6px;
        left: -6px;
      "></div>
    `,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });

  return customIcon;
}

export function createDetailedMap(teacher, containerId) {
  if (
    !teacher.coordinates ||
    !teacher.coordinates.latitude ||
    !teacher.coordinates.longitude
  ) {
    console.warn(
      `Invalid coordinates for teacher ${teacher.id}:`,
      teacher.coordinates,
    );
    return null;
  }

  const lat = parseFloat(teacher.coordinates.latitude);
  const lng = parseFloat(teacher.coordinates.longitude);

  if (Number.isNaN(lat) || Number.isNaN(lng)) {
    console.warn(`Invalid coordinate values for teacher ${teacher.id}:`, {
      lat,
      lng,
    });
    return null;
  }

  const mapContainer = document.createElement("div");
  mapContainer.id = `${MAP_CONTAINER_ID_PREFIX}${containerId}`;
  mapContainer.className = "teacher-map-detailed";
  mapContainer.style.cssText = `
    height: 300px;
    width: 100%;
    border-radius: 8px;
    margin-top: 16px;
    position: relative;
    z-index: 1;
  `;

  const map = L.map(mapContainer, {
    center: [lat, lng],
    zoom: MAP_ZOOM,
    zoomControl: true,
    attributionControl: true,
    fadeAnimation: false,
    zoomAnimation: false,
    markerZoomAnimation: false,
  });

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "© OpenStreetMap contributors",
    updateWhenIdle: false,
    updateWhenZooming: false,
  }).addTo(map);

  L.marker([lat, lng], {
    icon: initCustomIcon(),
  }).addTo(map);

  setTimeout(() => {
    map.invalidateSize({ reset: true, pan: true });
  }, 100);

  return { mapContainer, map };
}

export function hasValidCoordinates(teacher) {
  return (
    teacher.coordinates &&
    teacher.coordinates.latitude &&
    teacher.coordinates.longitude &&
    !Number.isNaN(parseFloat(teacher.coordinates.latitude)) &&
    !Number.isNaN(parseFloat(teacher.coordinates.longitude))
  );
}

export function validateCoordinates(latitude, longitude) {
  const lat = parseFloat(latitude);
  const lng = parseFloat(longitude);

  return (
    !Number.isNaN(lat) &&
    !Number.isNaN(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

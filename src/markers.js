import L from "leaflet";

// Colored pin per venue status. live=red, upcoming=blue, past=grey.
const COLORS = { live: "#e23b3b", upcoming: "#2b6cff", past: "#9aa0a6" };

const cache = {};

export function pinIcon(status) {
  if (cache[status]) return cache[status];
  const color = COLORS[status] || COLORS.past;
  const html = `<div style="
    width:22px;height:22px;border-radius:50% 50% 50% 0;
    background:${color};transform:rotate(-45deg);
    border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.4);
  "></div>`;
  cache[status] = L.divIcon({
    html,
    className: "venue-pin",
    iconSize: [22, 22],
    iconAnchor: [11, 22],
    popupAnchor: [0, -22],
  });
  return cache[status];
}

export function meDot() {
  return L.divIcon({
    html: `<div style="
      width:16px;height:16px;border-radius:50%;
      background:#1a73e8;border:3px solid #fff;
      box-shadow:0 0 0 4px rgba(26,115,232,.3);
    "></div>`,
    className: "me-dot",
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });
}

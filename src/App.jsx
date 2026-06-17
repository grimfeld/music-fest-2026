import { useState, useMemo, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import venues from "./venues.json";
import { getNow, setStatus, venueStatus, isVisible, fmtTime, directionsUrl, hourOptions } from "./time.js";
import { pinIcon, meDot } from "./markers.js";

// Fit map to all visible venues on load / when the visible set changes.
function FitBounds({ venues }) {
  const map = useMap();
  useEffect(() => {
    if (!venues.length) return;
    const bounds = L.latLngBounds(venues.map((v) => [v.lat, v.lng]));
    map.fitBounds(bounds, { padding: [50, 50], maxZoom: 16 });
  }, [venues, map]);
  return null;
}

function LocateButton({ onLocate }) {
  const map = useMap();
  const handle = () => {
    if (!navigator.geolocation) {
      alert("Géolocalisation non disponible sur cet appareil.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        onLocate([latitude, longitude]);
        map.flyTo([latitude, longitude], 16);
      },
      () => alert("Localisation impossible (autorisation refusée ou indisponible)."),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };
  return (
    <button className="locate-btn" onClick={handle} aria-label="Me localiser">
      📍
    </button>
  );
}

const HOURS = hourOptions();

export default function App() {
  const [mode, setMode] = useState("all");
  const [hourMs, setHourMs] = useState(HOURS[0].ms);
  const [me, setMe] = useState(null);
  const now = useMemo(() => getNow(), []);

  // Instant driving tint: the selected hour in "hour" mode, else real now.
  const tintAt = mode === "hour" ? hourMs : now;

  const visible = useMemo(
    () => venues.filter((v) => isVisible(v, now, mode, hourMs)),
    [mode, now, hourMs]
  );

  // Picking an hour switches to hour mode; clicking All/From now leaves it.
  const pickHour = (e) => {
    setHourMs(Number(e.target.value));
    setMode("hour");
  };

  return (
    <div className="app">
      <div className="toggle">
        <button className={mode === "all" ? "on" : ""} onClick={() => setMode("all")}>
          Tout
        </button>
        <button className={mode === "fromnow" ? "on" : ""} onClick={() => setMode("fromnow")}>
          À partir de maintenant
        </button>
        <select
          className={mode === "hour" ? "on" : ""}
          value={mode === "hour" ? hourMs : ""}
          onChange={pickHour}
        >
          <option value="" disabled>
            À quelle heure…
          </option>
          {HOURS.map((h) => (
            <option key={h.ms} value={h.ms}>
              {h.label}
            </option>
          ))}
        </select>
      </div>

      <MapContainer center={[48.8566, 2.3522]} zoom={12} className="map">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds venues={visible} />
        <LocateButton onLocate={setMe} />

        {visible.map((v) => (
          <Marker key={v.id} position={[v.lat, v.lng]} icon={pinIcon(venueStatus(v, tintAt))}>
            <Popup>
              <div className="popup">
                <strong>{v.name}</strong>
                {v.address && <div className="addr">{v.address}</div>}
                {v.description && <p className="desc">{v.description}</p>}
                <ul className="sets">
                  {v.sets.map((s, i) => {
                    const st = setStatus(s, tintAt);
                    return (
                      <li key={i} className={st === "past" ? "past" : ""}>
                        <span className="act">{s.act}</span>
                        <span className="genre"> · {s.genre}</span>
                        <br />
                        <span className="when">
                          {fmtTime(s.start)}–{fmtTime(s.end)}
                        </span>
                        {st === "live" && <span className="badge"> EN COURS</span>}
                      </li>
                    );
                  })}
                </ul>
                <a className="dir" href={directionsUrl(v)} target="_blank" rel="noreferrer">
                  Itinéraire →
                </a>
                {v.link && (
                  <a className="dir" href={v.link} target="_blank" rel="noreferrer">
                    Plus d'infos →
                  </a>
                )}
              </div>
            </Popup>
          </Marker>
        ))}

        {me && <Marker position={me} icon={meDot()} />}
      </MapContainer>
    </div>
  );
}

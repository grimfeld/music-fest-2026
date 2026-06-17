// Time logic. All comparisons in epoch ms. "now" is real clock unless ?now= overrides.

export function getNow() {
  const params = new URLSearchParams(window.location.search);
  const override = params.get("now");
  if (override) {
    const t = Date.parse(override);
    if (!Number.isNaN(t)) return t;
  }
  return Date.now();
}

// Set status relative to now.
export function setStatus(set, now) {
  const start = Date.parse(set.start);
  const end = Date.parse(set.end);
  if (end <= now) return "past";
  if (start <= now) return "live";
  return "upcoming";
}

// Venue status drives marker tint. "live" if any set live, else "upcoming" if any
// set upcoming, else "past" (all finished).
export function venueStatus(venue, now) {
  let hasUpcoming = false;
  for (const set of venue.sets) {
    const s = setStatus(set, now);
    if (s === "live") return "live";
    if (s === "upcoming") hasUpcoming = true;
  }
  return hasUpcoming ? "upcoming" : "past";
}

// True if a set is running at instant t (start <= t < end).
export function setCoversHour(set, t) {
  const start = Date.parse(set.start);
  const end = Date.parse(set.end);
  return start <= t && t < end;
}

// Visibility rule. mode: "all" | "fromnow" | "hour".
// In "hour" mode, hourMs is the selected instant; keep venue if any set covers it.
export function isVisible(venue, now, mode, hourMs) {
  if (mode === "hour") return venue.sets.some((s) => setCoversHour(s, hourMs));
  if (mode === "all") return true;
  return venueStatus(venue, now) !== "past";
}

// Selectable hours: Sun 13:00 -> Mon 02:00 (Paris). Returns [{ ms, label }].
export function hourOptions() {
  const out = [];
  // 13:00 on 2026-06-21 .. 02:00 on 2026-06-22, hourly.
  for (let h = 13; h <= 26; h++) {
    const day = h < 24 ? 21 : 22;
    const hh = (h % 24).toString().padStart(2, "0");
    const iso = `2026-06-${day}T${hh}:00:00+02:00`;
    out.push({ ms: Date.parse(iso), label: `${hh}:00` });
  }
  return out;
}

export function fmtTime(iso) {
  const d = new Date(iso);
  return d.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Paris",
  });
}

export function directionsUrl(venue) {
  return `https://www.google.com/maps/dir/?api=1&destination=${venue.lat},${venue.lng}`;
}

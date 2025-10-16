import React, { useState } from "react";
import "./App.css"; // Estilos de la UI (paleta turquesa y componentes)

/**
 * Aplicación del Clima (Open-Meteo) – React + CSS puro
 *
 * Puntos clave:
 * - No requiere API key (usamos Open-Meteo para geocoding y forecast).
 * - Flujo: buscar ciudad -> seleccionar resultado -> ver clima actual + pronóstico.
 * - Maneja estados de carga/errores y muestra UI mínima y accesible.
 *
 * Tip de depuración:
 * - Si un icono no aparece, revisa el "title" del emoji (incluye el código WMO).
 * - Puedes abrir DevTools > Network para ver la respuesta de la API.
 */

export default function WeatherApp() {
  // Estado del buscador y resultados de ciudades
  const [q, setQ] = useState("");
  const [cities, setCities] = useState([]);

  // Selección actual y datos del clima
  const [sel, setSel] = useState(null);
  const [now, setNow] = useState(null);   // clima actual
  const [days, setDays] = useState([]);   // pronóstico (5 días)

  // UX: carga y errores
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  /**
   * Buscar ciudades por nombre (geocoding).
   * - Limitamos a 6 resultados.
   * - Lenguaje en español.
   */
  async function search() {
    setErr("");
    setCities([]);
    if (!q.trim()) return;

    const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
    url.searchParams.set("name", q);
    url.searchParams.set("language", "es");
    url.searchParams.set("count", "6");

    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error("No se pudo buscar la ciudad");
      const d = await r.json();
      const rs = d.results || [];
      setCities(rs);
      if (!rs.length) setErr("Sin resultados");
    } catch (e) {
      setErr(e.message || "Error al buscar");
    }
  }

  /**
   * Cargar clima para una ciudad seleccionada:
   * - current: datos instantáneos (temp, sensación, humedad, viento, código)
   * - daily: agregados diarios (código, tmax, tmin)
   * - Unidades: °C y km/h (se puede extender a °F si lo necesitas)
   */
  async function load(place) {
    setSel(place);
    setLoading(true);
    setErr("");

    const url = new URL("https://api.open-meteo.com/v1/forecast");
    url.searchParams.set("latitude", place.latitude);
    url.searchParams.set("longitude", place.longitude);
    url.searchParams.set(
      "current",
      [
        "temperature_2m",
        "apparent_temperature",
        "weather_code",
        "wind_speed_10m",
        "relative_humidity_2m",
      ].join(",")
    );
    url.searchParams.set(
      "daily",
      ["weather_code", "temperature_2m_max", "temperature_2m_min"].join(",")
    );
    url.searchParams.set("timezone", "auto");
    url.searchParams.set("temperature_unit", "celsius");
    url.searchParams.set("wind_speed_unit", "kmh");

    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error("No se pudo cargar el clima");
      const d = await r.json();

      // Estructuramos el "current" que nos interesa
      setNow({
        t: d.current?.temperature_2m,
        feels: d.current?.apparent_temperature,
        code: d.current?.weather_code,
        hum: d.current?.relative_humidity_2m,
        wind: d.current?.wind_speed_10m,
        time: d.current?.time,
      });

      // Mapeamos el array "daily" en objetos {date, code, tmax, tmin}
      const arr = (d.daily?.time || []).map((day, i) => ({
        date: day,
        code: d.daily?.weather_code?.[i],
        tmax: d.daily?.temperature_2m_max?.[i],
        tmin: d.daily?.temperature_2m_min?.[i],
      }));
      setDays(arr.slice(0, 5)); // solo 5 días
    } catch (e) {
      setErr(e.message || "Error al cargar el clima");
    } finally {
      setLoading(false);
    }
  }

  /**
   * Mapa de códigos WMO -> { descripción, emoji }
   * Nota: algunos sistemas no muestran emojis a color; aún así queda una pista visual.
   * Si prefieres íconos SVG propios, aquí es donde los cambiarías.
   */
  const WMO_MAP = {
    0: { t: "Despejado", i: "☀️" },
    1: { t: "Mayormente despejado", i: "🌤️" },
    2: { t: "Parcialmente nublado", i: "⛅" },
    3: { t: "Nublado", i: "☁️" },
    45: { t: "Niebla", i: "🌫️" },
    48: { t: "Niebla con escarcha", i: "🌫️" },
    51: { t: "Llovizna ligera", i: "🌦️" },
    53: { t: "Llovizna", i: "🌦️" },
    55: { t: "Llovizna intensa", i: "🌧️" },
    56: { t: "Llovizna helada ligera", i: "🌧️" },
    57: { t: "Llovizna helada", i: "🌧️" },
    61: { t: "Lluvia ligera", i: "🌦️" },
    63: { t: "Lluvia", i: "🌧️" },
    65: { t: "Lluvia intensa", i: "🌧️" },
    66: { t: "Lluvia helada ligera", i: "🌧️" },
    67: { t: "Lluvia helada", i: "🌧️" },
    71: { t: "Nieve ligera", i: "🌨️" },
    73: { t: "Nieve", i: "🌨️" },
    75: { t: "Nieve intensa", i: "❄️" },
    77: { t: "Granos de nieve", i: "❄️" },
    80: { t: "Chubascos ligeros", i: "🌦️" },
    81: { t: "Chubascos", i: "🌧️" },
    82: { t: "Chubascos fuertes", i: "⛈️" },
    85: { t: "Chubascos de nieve ligeros", i: "🌨️" },
    86: { t: "Chubascos de nieve", i: "❄️" },
    95: { t: "Tormenta", i: "⛈️" },
    96: { t: "Tormenta con granizo", i: "⛈️" },
    99: { t: "Tormenta fuerte", i: "⛈️" },
  };

  /**
   * Devuelve icono/label para un código.
   * Incluye fallback por rangos para códigos no listados.
   */
  function wx(code) {
    const c = Number(code);
    if (Number.isNaN(c)) return { t: "—", i: "❔" };
    if (WMO_MAP[c]) return WMO_MAP[c];

    // Fallback por rangos (según grupos WMO)
    if (c >= 0 && c <= 3) return WMO_MAP[2];
    if (c >= 51 && c <= 57) return { t: "Llovizna", i: "🌧️" };
    if (c >= 61 && c <= 67) return { t: "Lluvia", i: "🌧️" };
    if (c >= 71 && c <= 77) return { t: "Nieve", i: "🌨️" };
    if (c >= 80 && c <= 82) return { t: "Chubascos", i: "🌧️" };
    if (c >= 85 && c <= 86) return { t: "Chubascos de nieve", i: "❄️" };
    if (c >= 95 && c <= 99) return { t: "Tormenta", i: "⛈️" };
    return { t: "—", i: "❔" };
  }

  // Formateo de fecha “mar., 14 oct”
  function fdate(iso) {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  }

  return (
    <div className="app">
      {/* Barra superior sencilla */}
      <header className="bar" role="banner">
        <h1>Clima</h1>
      </header>

      {/* Buscador: input + botón (Enter también dispara búsqueda) */}
      <section className="search" role="search">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Busca una ciudad (ej. Cancún)"
          onKeyDown={(e) => e.key === "Enter" && search()}
          aria-label="Buscar ciudad"
        />
        <button onClick={search} aria-label="Buscar">
          Buscar
        </button>
      </section>

      {/* Mensaje de error destacado */}
      {err && <div className="error" role="alert">{err}</div>}

      {/* Resultados de ciudades: haz clic para cargar el clima */}
      {cities.length > 0 && (
        <div className="results">
          {cities.map((c) => (
            <button
              key={`${c.id}-${c.latitude}-${c.longitude}`}
              className="result"
              onClick={() =>
                load({
                  name: `${c.name}${c.admin1 ? ", " + c.admin1 : ""}${c.country ? ", " + c.country : ""}`,
                  latitude: c.latitude,
                  longitude: c.longitude,
                })
              }
              aria-label={`Ver clima de ${c.name}`}
            >
              <div className="result-title">{c.name}</div>
              <div className="result-sub">
                {[c.admin1, c.country].filter(Boolean).join(", ")}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Indicador de carga (simple) */}
      {loading && <div className="loading">Cargando…</div>}

      {/* Panel principal con clima actual + pronóstico */}
      {sel && now && !loading && (
        <main className="panel">
          <div className="panel-head">
            <div>
              <div className="sub">Ubicación</div>
              <div className="title">{sel.name}</div>
              <div className="sub small">
                {new Date(now.time).toLocaleString()}
              </div>
            </div>

            {/* El title muestra la descripción; útil si el emoji no se renderiza */}
            <div className="emoji" title={wx(now.code).t} aria-hidden="true">
              {wx(now.code).i}
            </div>
          </div>

          {/* Tarjetas con métricas básicas */}
          <div className="grid">
            <Tile label="Temp (°C)" value={n(now.t)} />
            <Tile label="Sensación (°C)" value={n(now.feels)} />
            <Tile label="Humedad (%)" value={n(now.hum)} />
            <Tile label="Viento (km/h)" value={n(now.wind)} />
          </div>

          <h3>Pronóstico (5 días)</h3>
          <div className="days">
            {days.map((d) => (
              <div key={d.date} className="day">
                <div className="sub">{fdate(d.date)}</div>
                <div className="emoji" title={String(d.code)} aria-hidden="true">
                  {wx(d.code).i}
                </div>
                <div className="sub">{wx(d.code).t}</div>
                <div className="strong">
                  {n(d.tmax)}°C / {n(d.tmin)}°C
                </div>
              </div>
            ))}
          </div>
        </main>
      )}

      {/* Pista inicial cuando no hay selección */}
      {!sel && !loading && (
        <div className="hint">🔎 Busca una ciudad para ver su clima.</div>
      )}

      <footer className="foot">Datos por Open-Meteo • React + CSS</footer>
    </div>
  );
}

/** Tarjeta pequeña reutilizable (métrica + etiqueta) */
function Tile({ label, value }) {
  return (
    <div className="tile" role="group" aria-label={label}>
      <div className="sub small">{label}</div>
      <div className="strong">{value}</div>
    </div>
  );
}

/** Redondeo seguro para números (muestra “—” si no hay dato) */
function n(x) {
  if (x === null || x === undefined || Number.isNaN(x)) return "—";
  return Math.round(x);
}


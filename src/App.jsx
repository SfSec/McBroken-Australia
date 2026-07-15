import { useState } from "react";

// ---- Design tokens: "Soft-Serve Service Report" ----
const T = {
  bg: "#FDF6E9",
  panel: "#FFFDF7",
  ink: "#2B1D16",
  inkSoft: "#6B5648",
  red: "#D63426",
  redSoft: "#FBE3E0",
  green: "#1F8A4C",
  greenSoft: "#E1F3E8",
  caramel: "#E8A13C",
  line: "#E8DCC8",
};

const CITIES = [
  "All of Australia",
  "Sydney",
  "Melbourne",
  "Brisbane",
  "Perth",
  "Adelaide",
  "Gold Coast",
  "Canberra",
];

const font = {
  display:
    "'Cooper Black', 'Arial Rounded MT Bold', 'Hiragino Maru Gothic ProN', ui-rounded, system-ui, sans-serif",
  body: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif",
  mono: "ui-monospace, 'SF Mono', Menlo, monospace",
};

async function checkMachines(city) {
  const response = await fetch("/api/check", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ city }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}

function ConeMeter({ pct, loading }) {
  const broken = pct != null && pct > 0;
  const drip = loading ? false : broken;
  return (
    <svg viewBox="0 0 120 150" width="110" height="138" aria-hidden="true">
      <g
        style={{
          transformOrigin: "60px 55px",
          animation: loading ? "wobble 1s ease-in-out infinite" : "none",
        }}
      >
        <path
          d="M60 8 C 48 8 44 20 54 24 C 38 24 34 40 50 43 C 32 44 30 62 52 64 L 68 64 C 90 62 88 44 70 43 C 86 40 82 24 66 24 C 76 20 72 8 60 8 Z"
          fill={drip ? "#EFD9C3" : "#FFF6E8"}
          stroke={T.ink}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {drip && (
          <path
            d="M52 64 q -2 14 -6 20 q -3 6 1 8 q 5 2 6 -6 q 2 -10 3 -22 Z"
            fill="#EFD9C3"
            stroke={T.ink}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        )}
      </g>
      <path
        d="M42 66 L 78 66 L 62 138 Q 60 143 58 138 Z"
        fill={T.caramel}
        stroke={T.ink}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M46 78 L 74 78 M 50 92 L 71 92 M 53 106 L 67 106 M 56 120 L 64 120"
        stroke={T.ink}
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.55"
      />
      <style>{`@keyframes wobble { 0%,100%{transform:rotate(-3deg)} 50%{transform:rotate(3deg)} }`}</style>
    </svg>
  );
}

function StatChip({ label, value, tone }) {
  const bg = tone === "red" ? T.redSoft : tone === "green" ? T.greenSoft : "#F3ECDD";
  const fg = tone === "red" ? T.red : tone === "green" ? T.green : T.ink;
  return (
    <div style={{ background: bg, borderRadius: 14, padding: "10px 16px", minWidth: 110 }}>
      <div style={{ fontFamily: font.mono, fontSize: 24, fontWeight: 700, color: fg }}>{value}</div>
      <div style={{ fontSize: 12, color: T.inkSoft, marginTop: 2 }}>{label}</div>
    </div>
  );
}

export default function App() {
  const [city, setCity] = useState("All of Australia");
  const [state, setState] = useState("idle");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const run = async () => {
    setState("loading");
    setError("");
    try {
      const r = await checkMachines(city);
      setResult(r);
      setState("done");
    } catch (e) {
      setError(e.message);
      setState("error");
    }
  };

  const totalBroken = result?.cities?.reduce((s, c) => s + (c.broken_count || 0), 0) ?? null;

  return (
    <div
      style={{
        minHeight: "100vh",
        background: T.bg,
        color: T.ink,
        fontFamily: font.body,
        padding: "0 16px 48px",
      }}
    >
      <div style={{ maxWidth: 760, margin: "0 auto" }}>
        <header style={{ display: "flex", alignItems: "center", gap: 20, padding: "36px 0 8px" }}>
          <ConeMeter pct={result?.overall_broken_pct} loading={state === "loading"} />
          <div>
            <div
              style={{
                fontFamily: font.mono,
                fontSize: 12,
                letterSpacing: 2,
                color: T.red,
                textTransform: "uppercase",
              }}
            >
              Machine outage report · AU
            </div>
            <h1
              style={{
                fontFamily: font.display,
                fontSize: "clamp(28px, 6vw, 44px)",
                lineHeight: 1.05,
                margin: "6px 0",
              }}
            >
              No McFlurry For You
            </h1>
            <p style={{ color: T.inkSoft, fontSize: 14, margin: 0 }}>
              Live-ish check of broken McDonald's soft-serve machines across Australia, powered by
              Claude + web search over McBroken data.
            </p>
          </div>
        </header>

        <div
          style={{
            background: T.panel,
            border: `2px solid ${T.ink}`,
            borderRadius: 18,
            padding: 18,
            display: "flex",
            flexWrap: "wrap",
            gap: 12,
            alignItems: "center",
            boxShadow: `4px 4px 0 ${T.ink}`,
          }}
        >
          <label htmlFor="city" style={{ fontSize: 14, fontWeight: 600 }}>
            Where are you craving?
          </label>
          <select
            id="city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            style={{
              fontFamily: font.body,
              fontSize: 14,
              padding: "8px 12px",
              borderRadius: 10,
              border: `2px solid ${T.ink}`,
              background: "#fff",
              color: T.ink,
            }}
          >
            {CITIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <button
            onClick={run}
            disabled={state === "loading"}
            style={{
              fontFamily: font.display,
              fontSize: 15,
              padding: "10px 20px",
              borderRadius: 12,
              border: `2px solid ${T.ink}`,
              background: state === "loading" ? "#EAD9B8" : T.red,
              color: state === "loading" ? T.inkSoft : "#FFF6E8",
              cursor: state === "loading" ? "wait" : "pointer",
              boxShadow: `3px 3px 0 ${T.ink}`,
            }}
          >
            {state === "loading" ? "Checking machines…" : "Check machines"}
          </button>
        </div>

        {state === "loading" && (
          <p style={{ marginTop: 20, fontFamily: font.mono, fontSize: 13, color: T.inkSoft }}>
            Placing imaginary McSundae orders across {city}…
          </p>
        )}

        {state === "error" && (
          <div
            style={{
              marginTop: 20,
              background: T.redSoft,
              border: `2px solid ${T.red}`,
              borderRadius: 14,
              padding: 16,
              fontSize: 14,
            }}
          >
            Couldn't complete the check: {error}
          </div>
        )}

        {state === "done" && result && (
          <div style={{ marginTop: 24 }}>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <StatChip
                label="broken nationwide"
                value={result.overall_broken_pct != null ? `${result.overall_broken_pct}%` : "—"}
                tone="red"
              />
              <StatChip label="broken machines found" value={totalBroken ?? "—"} tone="red" />
              <StatChip label="cities checked" value={result.cities?.length ?? 0} tone="green" />
            </div>

            <p style={{ fontSize: 15, marginTop: 18 }}>{result.note}</p>

            {result.cities?.map((c) => {
              const hasBroken = (c.broken_count ?? 0) > 0 || (c.broken_pct ?? 0) > 0;
              return (
                <section
                  key={c.city}
                  style={{
                    background: T.panel,
                    border: `2px solid ${T.line}`,
                    borderRadius: 16,
                    padding: "16px 18px",
                    marginTop: 14,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "baseline",
                      flexWrap: "wrap",
                      gap: 8,
                    }}
                  >
                    <h2 style={{ fontFamily: font.display, fontSize: 20, margin: 0 }}>{c.city}</h2>
                    <span
                      style={{
                        fontFamily: font.mono,
                        fontSize: 13,
                        color: hasBroken ? T.red : T.green,
                      }}
                    >
                      {c.broken_pct != null
                        ? `${c.broken_pct}% down`
                        : hasBroken
                          ? "outages reported"
                          : "all clear (as far as we can tell)"}
                      {c.broken_count != null && c.total_tracked != null
                        ? ` · ${c.broken_count}/${c.total_tracked} stores`
                        : ""}
                    </span>
                  </div>
                  {c.locations?.length > 0 && (
                    <ul style={{ margin: "10px 0 0", padding: 0, listStyle: "none" }}>
                      {c.locations.map((l, i) => (
                        <li
                          key={i}
                          style={{
                            display: "flex",
                            gap: 10,
                            alignItems: "center",
                            padding: "6px 0",
                            borderTop: i ? `1px dashed ${T.line}` : "none",
                            fontSize: 14,
                          }}
                        >
                          <span
                            style={{
                              width: 10,
                              height: 10,
                              borderRadius: 5,
                              background: T.red,
                              flexShrink: 0,
                            }}
                          />
                          <span style={{ fontWeight: 600 }}>{l.name}</span>
                          <span style={{ color: T.inkSoft }}>{l.area}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              );
            })}

            <footer style={{ marginTop: 22, fontSize: 12, color: T.inkSoft, lineHeight: 1.6 }}>
              Data: {result.as_of || "recent web snapshot"}. {result.data_quality} Sourced live via
              web search (primarily mcbroken.com, an unofficial tracker) — treat it as a strong
              hint, not a guarantee. For the full interactive map, visit mcbroken.com.
            </footer>
          </div>
        )}

        {state === "idle" && (
          <p style={{ marginTop: 24, color: T.inkSoft, fontSize: 14 }}>
            Pick a city and hit <strong>Check machines</strong>. Claude will search the latest
            McBroken data for Australia and report where the soft-serve dream is currently dead.
          </p>
        )}
      </div>
    </div>
  );
}

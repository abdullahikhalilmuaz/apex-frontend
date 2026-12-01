"use client";
import { useEffect, useState } from "react";

const API =
  process.env.NEXT_PUBLIC_API_URL || "https://apex-app-backend-server.onrender.com";

const CLASSES = [
  "Pre-Nursery",
  "Nursery 1",
  "Nursery 2",
  "Primary 1",
  "Primary 2",
  "Primary 3",
  "Primary 4",
  "Primary 5",
  "Primary 6",
];
const TERMS = ["First", "Second", "Third"];
const SESSIONS = ["2024/2025", "2025/2026", "2026/2027", "2027/2028"];

// Helper to add st, nd, rd, th
function getOrdinal(n: number | string) {
  const num = Number(n);
  if (isNaN(num) || num <= 0) return n;
  const s = ["th", "st", "nd", "rd"];
  const v = num % 100;
  return num + (s[(v - 20) % 10] || s[v] || s[0]);
}

export default function PublicBroadsheet() {
  const [className, setClassName] = useState("Primary 1");
  const [term, setTerm] = useState("First");
  const [session, setSession] = useState("2026/2027");

  const [results, setResults] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchResults = () => {
    setLoading(true);
    setError("");
    fetch(
      `${API}/api/app/public-papers/results/${encodeURIComponent(className)}?term=${term}&session=${encodeURIComponent(session)}`,
    )
      .then((r) => r.json())
      .then((data) => {
        if (!Array.isArray(data)) throw new Error("Invalid response");
        setResults(data);

        const subjectSet = new Set<string>();
        data.forEach((r: any) => {
          if (r.subjects)
            r.subjects.forEach((s: any) => subjectSet.add(s.subject));
        });
        setSubjects(Array.from(subjectSet).sort());
      })
      .catch(() => setError("No results found for this selection."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchResults();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [className, term, session]);

  return (
    <>
      <style jsx global>{`
        @media print {
          @page {
            size: landscape;
            margin: 10mm;
          }
          html,
          body {
            margin: 0;
            padding: 0;
            background: #fff !important;
          }
          body * {
            visibility: hidden;
          }
          .print-area,
          .print-area * {
            visibility: visible;
          }
          .print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <div
        style={{
          background: "#020617",
          minHeight: "100vh",
          padding: "24px",
          fontFamily: "system-ui",
        }}
      >
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          {/* HEADER & FILTERS */}
          <div
            className="no-print"
            style={{
              background: "#0f172a",
              padding: "20px",
              borderRadius: "12px",
              marginBottom: "24px",
              display: "flex",
              gap: "16px",
              flexWrap: "wrap",
              alignItems: "flex-end",
            }}
          >
            <div style={{ flex: 1, minWidth: "150px" }}>
              <label
                style={{
                  display: "block",
                  color: "#94a3b8",
                  fontSize: "12px",
                  marginBottom: "6px",
                }}
              >
                Class
              </label>
              <select
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                style={S.select}
              >
                {CLASSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div style={{ flex: 1, minWidth: "150px" }}>
              <label
                style={{
                  display: "block",
                  color: "#94a3b8",
                  fontSize: "12px",
                  marginBottom: "6px",
                }}
              >
                Term
              </label>
              <select
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                style={S.select}
              >
                {TERMS.map((t) => (
                  <option key={t} value={t}>
                    {t} Term
                  </option>
                ))}
              </select>
            </div>
            <div style={{ flex: 1, minWidth: "150px" }}>
              <label
                style={{
                  display: "block",
                  color: "#94a3b8",
                  fontSize: "12px",
                  marginBottom: "6px",
                }}
              >
                Session
              </label>
              <select
                value={session}
                onChange={(e) => setSession(e.target.value)}
                style={S.select}
              >
                {SESSIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: "flex", gap: "10px" }}>
              <button onClick={() => window.print()} style={S.printBtn}>
                🖨 Print Broadsheet
              </button>
              <a
                href={`/results/print/${encodeURIComponent(className)}?term=${term}&session=${encodeURIComponent(session)}`}
                target="_blank"
                style={{
                  ...S.printBtn,
                  background: "#10b981",
                  display: "flex",
                  alignItems: "center",
                  textDecoration: "none",
                }}
              >
                🖨 Print All Report Cards
              </a>
            </div>
          </div>

          {loading && (
            <p style={{ color: "#fff", textAlign: "center" }}>
              Loading results...
            </p>
          )}
          {error && (
            <p style={{ color: "#ef4444", textAlign: "center" }}>{error}</p>
          )}

          {/* PRINTABLE TABLE */}
          {!loading && !error && results.length > 0 && (
            <div
              className="print-area"
              style={{
                background: "#ffffff",
                color: "#000",
                padding: "30px",
                borderRadius: "8px",
                overflowX: "auto",
              }}
            >
              <div style={{ textAlign: "center", marginBottom: "20px" }}>
                <h1
                  style={{
                    fontSize: "22px",
                    margin: 0,
                    textTransform: "uppercase",
                    fontFamily: "Georgia, serif",
                  }}
                >
                  APEX GLOBAL ACADEMY
                </h1>
                <h2 style={{ fontSize: "16px", margin: "5px 0" }}>
                  {term} TERM BROADSHEET · {session}
                </h2>
                <h3 style={{ fontSize: "14px", margin: 0 }}>
                  Class: {className}
                </h3>
              </div>

              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: "11px",
                  textAlign: "center",
                  fontFamily: "Arial, sans-serif",
                }}
              >
                <thead>
                  <tr style={{ background: "#eee" }}>
                    <th style={S.th}>Pos</th>
                    <th style={{ ...S.th, textAlign: "left" }}>Student Name</th>
                    {subjects.map((sub) => (
                      <th
                        key={sub}
                        style={{ ...S.th, fontSize: "9px", padding: "4px" }}
                      >
                        {sub}
                      </th>
                    ))}
                    <th style={{ ...S.th, background: "#ddd" }}>Total</th>
                    <th style={{ ...S.th, background: "#ddd" }}>Avg</th>
                    <th
                      className="no-print"
                      style={{ ...S.th, background: "#2563eb", color: "#fff" }}
                    >
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((r, i) => (
                    <tr key={r._id || r.studentId._id}>
                      <td style={{ ...S.td, fontWeight: "bold" }}>
                        {getOrdinal(r.position)}
                      </td>
                      <td
                        style={{
                          ...S.td,
                          textAlign: "left",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <a
                          href={`/results/${r.studentId?._id}?term=${term}&session=${encodeURIComponent(session)}`}
                          target="_blank"
                          style={{
                            color: "#2563eb",
                            textDecoration: "underline",
                            fontWeight: "bold",
                          }}
                        >
                          {r.studentId?.firstName} {r.studentId?.lastName}
                        </a>
                      </td>
                      {subjects.map((sub) => {
                        const score = r.subjects?.find(
                          (s: any) => s.subject === sub,
                        );
                        return (
                          <td key={sub} style={S.td}>
                            {score ? score.total : "-"}
                          </td>
                        );
                      })}
                      <td
                        style={{
                          ...S.td,
                          fontWeight: "bold",
                          background: "#f9f9f9",
                        }}
                      >
                        {r.totalScore || 0}
                      </td>
                      <td style={{ ...S.td, background: "#f9f9f9" }}>
                        {r.average || 0}
                      </td>
                      <td className="no-print" style={S.td}>
                        <a
                          href={`/results/${r.studentId?._id}/edit?term=${term}&session=${encodeURIComponent(session)}&class=${encodeURIComponent(className)}`}
                          style={{
                            background: "#10b981",
                            color: "#fff",
                            padding: "4px 8px",
                            borderRadius: "4px",
                            textDecoration: "none",
                            fontWeight: "bold",
                          }}
                        >
                          Edit
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

const S: Record<string, React.CSSProperties> = {
  select: {
    width: "100%",
    padding: "10px",
    borderRadius: "8px",
    background: "#020617",
    border: "1px solid #334155",
    color: "#fff",
    fontSize: "14px",
  },
  printBtn: {
    background: "#2563eb",
    color: "#fff",
    border: "none",
    padding: "10px 24px",
    borderRadius: "8px",
    fontWeight: 700,
    cursor: "pointer",
    fontSize: "14px",
    height: "42px",
  },
  th: { border: "1px solid #000", padding: "8px", fontWeight: "bold" },
  td: { border: "1px solid #000", padding: "6px" },
};

"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://apex-app-backend-server.onrender.com";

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
  const router = useRouter();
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

        // Sort by Position (1st to last). Students without results go to the bottom.
        const sorted = [...data].sort((a, b) => {
          const posA = typeof a.position === "number" ? a.position : 9999;
          const posB = typeof b.position === "number" ? b.position : 9999;
          if (posA !== posB) return posA - posB;
          return (a.studentId?.firstName || "").localeCompare(
            b.studentId?.firstName || "",
          );
        });

        setResults(sorted);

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
              boxShadow: "0 10px 30px -10px rgba(0,0,0,0.5)",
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
                borderRadius: "12px",
                overflowX: "auto",
                boxShadow: "0 20px 40px rgba(0,0,0,0.1)",
              }}
            >
              <div style={{ textAlign: "center", marginBottom: "25px" }}>
                <h1
                  style={{
                    fontSize: "24px",
                    margin: 0,
                    textTransform: "uppercase",
                    fontFamily: "Georgia, serif",
                    letterSpacing: "1px",
                  }}
                >
                  APEX GLOBAL ACADEMY
                </h1>
                <h2
                  style={{ fontSize: "16px", margin: "5px 0", color: "#333" }}
                >
                  {term} TERM BROADSHEET · {session}
                </h2>
                <h3
                  style={{
                    fontSize: "14px",
                    margin: 0,
                    background: "#f1f5f9",
                    display: "inline-block",
                    padding: "4px 12px",
                    borderRadius: "20px",
                  }}
                >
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
                  <tr style={{ background: "#f8fafc", color: "#475569" }}>
                    <th style={{ ...S.th, width: "40px" }}>Pos</th>
                    <th
                      style={{ ...S.th, textAlign: "left", minWidth: "150px" }}
                    >
                      Student Name
                    </th>
                    {subjects.map((sub) => (
                      <th
                        key={sub}
                        style={{
                          ...S.th,
                          fontSize: "9px",
                          padding: "10px 4px",
                          verticalAlign: "bottom",
                        }}
                      >
                        {sub}
                      </th>
                    ))}
                    <th
                      style={{
                        ...S.th,
                        background: "#e2e8f0",
                        color: "#0f172a",
                      }}
                    >
                      Total
                    </th>
                    <th
                      style={{
                        ...S.th,
                        background: "#e2e8f0",
                        color: "#0f172a",
                      }}
                    >
                      Avg
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((r, i) => (
                    <tr
                      key={r._id || r.studentId._id}
                      style={{
                        borderBottom: "1px solid #e2e8f0",
                        background: i % 2 === 0 ? "#fff" : "#fcfcfc",
                      }}
                    >
                      <td
                        style={{
                          ...S.td,
                          fontWeight: "bold",
                          color: r.position === 1 ? "#d97706" : "#333",
                        }}
                      >
                        {getOrdinal(r.position)}
                      </td>
                      <td
                        style={{
                          ...S.td,
                          textAlign: "left",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span
                          onClick={() =>
                            router.push(
                              `/results/${r.studentId?._id}/edit?term=${term}&session=${encodeURIComponent(session)}&class=${encodeURIComponent(className)}`,
                            )
                          }
                          style={{
                            color: "#2563eb",
                            textDecoration: "none",
                            fontWeight: "bold",
                            cursor: "pointer",
                          }}
                          onMouseOver={(e) =>
                            (e.currentTarget.style.textDecoration = "underline")
                          }
                          onMouseOut={(e) =>
                            (e.currentTarget.style.textDecoration = "none")
                          }
                        >
                          {r.studentId?.firstName} {r.studentId?.lastName}
                        </span>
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
                          color: "#0f172a",
                        }}
                      >
                        {r.totalScore || 0}
                      </td>
                      <td style={{ ...S.td, color: "#475569" }}>
                        {r.average || 0}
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
    padding: "12px",
    borderRadius: "8px",
    background: "#020617",
    border: "1px solid #334155",
    color: "#fff",
    fontSize: "14px",
    outline: "none",
    cursor: "pointer",
  },
  printBtn: {
    background: "#2563eb",
    color: "#fff",
    border: "none",
    padding: "12px 24px",
    borderRadius: "8px",
    fontWeight: 700,
    cursor: "pointer",
    fontSize: "14px",
    height: "44px",
    transition: "all 0.2s",
  },
  th: {
    borderBottom: "2px solid #cbd5e1",
    padding: "12px 8px",
    fontWeight: "bold",
  },
  td: { padding: "10px 8px" },
};

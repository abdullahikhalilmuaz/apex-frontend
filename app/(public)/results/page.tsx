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
        @import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap");
        body {
          font-family: "Inter", sans-serif;
        }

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
          padding: "40px 24px",
          color: "#111827",
        }}
      >
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          {/* HEADER & FILTERS */}
          <div
            className="no-print"
            style={{
              background: "#020a2e",
              padding: "24px",
              borderRadius: "16px",
              marginBottom: "32px",
              display: "flex",
              gap: "20px",
              flexWrap: "wrap",
              alignItems: "flex-end",
              boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
              border: "0px 0px 1px solid gray",
            }}
          >
            <div style={{ flex: 1, minWidth: "150px" }}>
              <label
                style={{
                  display: "block",
                  color: "#6B7280",
                  fontSize: "13px",
                  fontWeight: 500,
                  marginBottom: "8px",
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
                  color: "#6B7280",
                  fontSize: "13px",
                  fontWeight: 500,
                  marginBottom: "8px",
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
                  color: "#6B7280",
                  fontSize: "13px",
                  fontWeight: 500,
                  marginBottom: "8px",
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

            <div style={{ display: "flex", gap: "12px" }}>
              <button onClick={() => window.print()} style={S.printBtn}>
                🖨 Print Broadsheet
              </button>
              <a
                href={`/results/print/${encodeURIComponent(className)}?term=${term}&session=${encodeURIComponent(session)}`}
                target="_blank"
                style={{ ...S.printBtn, background: "#10B981" }}
              >
                🖨 Print Report Cards
              </a>
            </div>
          </div>

          {loading && (
            <p style={{ textAlign: "center", color: "#6B7280" }}>
              Loading results...
            </p>
          )}
          {error && (
            <p style={{ textAlign: "center", color: "#EF4444" }}>{error}</p>
          )}

          {/* PRINTABLE TABLE */}
          {!loading && !error && results.length > 0 && (
            <div
              className="print-area"
              style={{
                background: "#FFFFFF",
                padding: "40px",
                borderRadius: "16px",
                overflowX: "auto",
                boxShadow: "0 10px 40px rgba(0,0,0,0.08)",
              }}
            >
              <div style={{ textAlign: "center", marginBottom: "40px" }}>
                <h1
                  style={{
                    fontSize: "28px",
                    margin: 0,
                    fontWeight: 700,
                    letterSpacing: "-0.5px",
                  }}
                >
                  APEX GLOBAL ACADEMY
                </h1>
                <h2
                  style={{
                    fontSize: "16px",
                    margin: "8px 0",
                    color: "#6B7280",
                    fontWeight: 500,
                  }}
                >
                  {term} Term Broadsheet · {session}
                </h2>
                <span
                  style={{
                    fontSize: "14px",
                    background: "#F3F4F6",
                    padding: "6px 16px",
                    borderRadius: "20px",
                    fontWeight: 600,
                  }}
                >
                  Class: {className}
                </span>
              </div>

              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: "13px",
                  textAlign: "center",
                }}
              >
                <thead>
                  <tr style={{ borderBottom: "2px solid #E5E7EB" }}>
                    <th style={{ ...S.th, width: "50px" }}>Pos</th>
                    <th style={{ ...S.th, textAlign: "left" }}>Student Name</th>
                    {subjects.map((sub) => (
                      <th
                        key={sub}
                        style={{
                          ...S.th,
                          fontSize: "10px",
                          padding: "12px 6px",
                          verticalAlign: "bottom",
                        }}
                      >
                        {sub}
                      </th>
                    ))}
                    <th style={{ ...S.th, color: "#111827", fontWeight: 700 }}>
                      Total
                    </th>
                    <th style={{ ...S.th, color: "#111827", fontWeight: 700 }}>
                      Avg
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((r, i) => (
                    <tr
                      key={r._id || r.studentId._id}
                      style={{
                        borderBottom: "1px solid #F3F4F6",
                        background: i % 2 === 0 ? "#FFFFFF" : "#F9FAFB",
                      }}
                    >
                      <td
                        style={{
                          ...S.td,
                          fontWeight: 600,
                          color: r.position === 1 ? "#D97706" : "#6B7280",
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
                            color: "#3B82F6",
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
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
                        style={{ ...S.td, fontWeight: 700, color: "#111827" }}
                      >
                        {r.totalScore || 0}
                      </td>
                      <td
                        style={{ ...S.td, color: "#6B7280", fontWeight: 500 }}
                      >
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
    padding: "12px 16px",
    borderRadius: "8px",
    background: "#F9FAFB",
    border: "1px solid #D1D5DB",
    color: "#111827",
    fontSize: "14px",
    outline: "none",
    cursor: "pointer",
    fontWeight: 500,
  },
  printBtn: {
    background: "#111827",
    color: "#fff",
    border: "none",
    padding: "12px 24px",
    borderRadius: "8px",
    fontWeight: 600,
    cursor: "pointer",
    fontSize: "14px",
    height: "44px",
    display: "flex",
    alignItems: "center",
    textDecoration: "none",
  },
  th: {
    padding: "16px 8px",
    fontWeight: 600,
    color: "#6B7280",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  td: { padding: "14px 8px", color: "#374151" },
};

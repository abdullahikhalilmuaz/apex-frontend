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
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);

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

  const goToStudent = (r: any) => {
    if (!r.studentId?._id) return;
    router.push(
      `/results/${r.studentId._id}/edit?term=${term}&session=${encodeURIComponent(session)}&class=${encodeURIComponent(className)}`,
    );
  };

  return (
    <>
      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap");
        body {
          font-family: "Inter", sans-serif;
        }
        * {
          box-sizing: border-box;
        }
        select option {
          background: #020a2e;
          color: #fff;
        }
        select:focus {
          border-color: rgba(96, 165, 250, 0.8) !important;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.25) !important;
        }

        /* --- ONE clean horizontal scroll for the WHOLE table --- */
        .table-scroll {
          overflow-x: auto;
          overflow-y: hidden;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: thin;
          scrollbar-color: rgba(255, 255, 255, 0.25) transparent;
        }
        .table-scroll::-webkit-scrollbar {
          height: 8px;
        }
        .table-scroll::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.06);
        }
        .table-scroll::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.3);
          border-radius: 999px;
        }
        .broadsheet-table {
          min-width: 720px;
          width: 100%;
        }
        /* NO sticky columns anymore - everything scrolls together */

        /* --- RESPONSIVE: top filters smaller on small screens --- */
        @media (max-width: 768px) {
          .page-wrap {
            padding: 16px 12px !important;
          }
          .filter-bar {
            padding: 14px !important;
            gap: 10px !important;
            border-radius: 16px !important;
            margin-bottom: 16px !important;
          }
          .filter-field {
            min-width: 0 !important;
            flex: 1 1 calc(50% - 5px) !important;
          }
          .filter-field:last-of-type {
            flex: 1 1 100% !important;
          }
          .filter-label {
            font-size: 10px !important;
            margin-bottom: 5px !important;
          }
          .filter-select {
            padding: 9px 10px !important;
            font-size: 13px !important;
            border-radius: 10px !important;
          }
          .filter-actions {
            flex: 1 1 100% !important;
            gap: 8px !important;
          }
          .filter-btn {
            flex: 1 !important;
            height: 38px !important;
            padding: 8px 10px !important;
            font-size: 12px !important;
            justify-content: center !important;
            border-radius: 10px !important;
          }
          .print-area {
            padding: 16px 12px !important;
            border-radius: 16px !important;
          }
          .broadsheet-title {
            font-size: 20px !important;
          }
          .broadsheet-subtitle {
            font-size: 13px !important;
            margin: 6px 0 10px !important;
          }
          .broadsheet-pill {
            font-size: 12px !important;
            padding: 5px 12px !important;
          }
          .broadsheet-head {
            margin-bottom: 16px !important;
          }
        }

        @media (max-width: 420px) {
          .page-wrap {
            padding: 12px 10px !important;
          }
          .filter-field {
            flex: 1 1 100% !important;
          }
          .filter-btn {
            font-size: 11px !important;
            padding: 8px 8px !important;
          }
          .broadsheet-title {
            font-size: 18px !important;
          }
          .broadsheet-table {
            min-width: 640px;
          }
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
            background: #fff !important;
            color: #111827 !important;
            box-shadow: none !important;
            border: none !important;
            backdrop-filter: none !important;
          }
          .print-area h1,
          .print-area h2,
          .print-area th,
          .print-area td {
            color: #111827 !important;
          }
          .print-area .broadsheet-title {
            -webkit-text-fill-color: #111827 !important;
            background: none !important;
          }
          .table-scroll {
            overflow: visible !important;
          }
          .broadsheet-table {
            min-width: 0 !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <div
        className="page-wrap"
        style={{
          background:
            "radial-gradient(900px 500px at 10% 0%, rgba(59,130,246,0.35) 0%, transparent 60%), radial-gradient(800px 500px at 90% 10%, rgba(168,85,247,0.28) 0%, transparent 60%), radial-gradient(700px 400px at 50% 100%, rgba(16,185,129,0.18) 0%, transparent 60%), #020617",
          minHeight: "100vh",
          padding: "40px 24px",
          color: "#F8FAFC",
          position: "relative",
        }}
      >
        <div
          style={{
            maxWidth: "1200px",
            margin: "0 auto",
            position: "relative",
            zIndex: 1,
          }}
        >
          {/* HEADER & FILTERS - GLASS */}
          <div
            className="filter-bar no-print"
            style={{
              background: "rgba(2, 10, 46, 0.55)",
              backdropFilter: "blur(20px) saturate(160%)",
              WebkitBackdropFilter: "blur(20px) saturate(160%)",
              padding: "24px",
              borderRadius: "20px",
              marginBottom: "28px",
              display: "flex",
              gap: "16px",
              flexWrap: "wrap",
              alignItems: "flex-end",
              boxShadow:
                "0 20px 50px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.18), inset 0 -1px 0 rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.16)",
            }}
          >
            <div
              className="filter-field"
              style={{ flex: 1, minWidth: "150px" }}
            >
              <label
                className="filter-label"
                style={{
                  display: "block",
                  color: "#E2E8F0",
                  fontSize: "11px",
                  fontWeight: 700,
                  marginBottom: "8px",
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                }}
              >
                ✨ Class
              </label>
              <select
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                style={S.select}
                className="filter-select"
              >
                {CLASSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div
              className="filter-field"
              style={{ flex: 1, minWidth: "150px" }}
            >
              <label
                className="filter-label"
                style={{
                  display: "block",
                  color: "#E2E8F0",
                  fontSize: "11px",
                  fontWeight: 700,
                  marginBottom: "8px",
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                }}
              >
                📚 Term
              </label>
              <select
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                style={S.select}
                className="filter-select"
              >
                {TERMS.map((t) => (
                  <option key={t} value={t}>
                    {t} Term
                  </option>
                ))}
              </select>
            </div>
            <div
              className="filter-field"
              style={{ flex: 1, minWidth: "150px" }}
            >
              <label
                className="filter-label"
                style={{
                  display: "block",
                  color: "#E2E8F0",
                  fontSize: "11px",
                  fontWeight: 700,
                  marginBottom: "8px",
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                }}
              >
                🗓️ Session
              </label>
              <select
                value={session}
                onChange={(e) => setSession(e.target.value)}
                style={S.select}
                className="filter-select"
              >
                {SESSIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div
              className="filter-actions"
              style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}
            >
              <button
                onClick={() => window.print()}
                style={S.printBtn}
                className="filter-btn"
              >
                🖨 Print Broadsheet
              </button>
              <a
                href={`/results/print/${encodeURIComponent(className)}?term=${term}&session=${encodeURIComponent(session)}`}
                target="_blank"
                style={{
                  ...S.printBtn,
                  background: "linear-gradient(135deg, #10B981, #059669)",
                  boxShadow: "0 8px 20px rgba(16,185,129,0.35)",
                }}
                className="filter-btn"
              >
                🖨 Print Report Cards
              </a>
            </div>
          </div>

          {loading && (
            <p style={{ textAlign: "center", color: "#CBD5E1" }}>
              Loading results...
            </p>
          )}
          {error && (
            <p style={{ textAlign: "center", color: "#FCA5A5" }}>{error}</p>
          )}

          {/* PRINTABLE TABLE - GLASS */}
          {!loading && !error && results.length > 0 && (
            <div
              className="print-area"
              style={{
                background: "rgba(2, 10, 48, 0.62)",
                backdropFilter: "blur(22px) saturate(150%)",
                WebkitBackdropFilter: "blur(22px) saturate(150%)",
                padding: "36px",
                borderRadius: "24px",
                boxShadow:
                  "0 24px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.22)",
                border: "1px solid rgba(255,255,255,0.18)",
              }}
            >
              <div
                className="broadsheet-head"
                style={{ textAlign: "center", marginBottom: "28px" }}
              >
                <h1
                  className="broadsheet-title"
                  style={{
                    fontSize: "30px",
                    margin: 0,
                    fontWeight: 800,
                    letterSpacing: "-0.5px",
                    background:
                      "linear-gradient(90deg, #FFFFFF 20%, #93C5FD 50%, #C4B5FD 80%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  }}
                >
                  APEX GLOBAL ACADEMY
                </h1>
                <h2
                  className="broadsheet-subtitle"
                  style={{
                    fontSize: "15px",
                    margin: "10px 0 16px",
                    color: "#CBD5E1",
                    fontWeight: 500,
                  }}
                >
                  {term} Term Broadsheet · {session}
                </h2>
                <span
                  className="broadsheet-pill"
                  style={{
                    fontSize: "13px",
                    background: "rgba(255,255,255,0.12)",
                    backdropFilter: "blur(10px)",
                    border: "1px solid rgba(255,255,255,0.22)",
                    color: "#FFFFFF",
                    padding: "7px 18px",
                    borderRadius: "999px",
                    fontWeight: 700,
                    boxShadow: "0 4px 16px rgba(0,0,0,0.25)",
                    display: "inline-block",
                  }}
                >
                  Class: {className}
                </span>
              </div>

              <div
                className="table-scroll"
                style={{
                  borderRadius: "16px",
                  border: "1px solid rgba(255,255,255,0.16)",
                  background: "rgba(255,255,255,0.04)",
                }}
              >
                <table
                  className="broadsheet-table"
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    fontSize: "13px",
                    textAlign: "center",
                  }}
                >
                  <thead>
                    <tr
                      style={{
                        background: "rgba(255,255,255,0.08)",
                        borderBottom: "1px solid rgba(255,255,255,0.16)",
                      }}
                    >
                      <th style={{ ...S.th, width: "50px", minWidth: "50px" }}>
                        Pos
                      </th>
                      <th
                        style={{
                          ...S.th,
                          textAlign: "left",
                          minWidth: "140px",
                        }}
                      >
                        Student Name
                      </th>
                      {subjects.map((sub) => (
                        <th
                          key={sub}
                          style={{
                            ...S.th,
                            fontSize: "10px",
                            padding: "14px 6px",
                            verticalAlign: "bottom",
                            minWidth: "64px",
                          }}
                        >
                          {sub}
                        </th>
                      ))}
                      <th
                        style={{
                          ...S.th,
                          color: "#FFFFFF",
                          fontWeight: 700,
                          minWidth: "60px",
                        }}
                      >
                        Total
                      </th>
                      <th
                        style={{
                          ...S.th,
                          color: "#FFFFFF",
                          fontWeight: 700,
                          minWidth: "60px",
                        }}
                      >
                        Avg
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((r, i) => {
                      const rowKey = r._id || r.studentId?._id || String(i);
                      const isHovered = hoveredRow === rowKey;
                      return (
                        <tr
                          key={rowKey}
                          onClick={() => goToStudent(r)}
                          onMouseEnter={() => setHoveredRow(rowKey)}
                          onMouseLeave={() => setHoveredRow(null)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              goToStudent(r);
                            }
                          }}
                          tabIndex={0}
                          role="button"
                          aria-label={`Edit result for ${r.studentId?.firstName} ${r.studentId?.lastName}`}
                          title="Click to edit this student result"
                          style={{
                            borderBottom: "1px solid rgba(255,255,255,0.08)",
                            background: isHovered
                              ? "rgba(59,130,246,0.22)"
                              : i % 2 === 0
                                ? "rgba(255,255,255,0.05)"
                                : "rgba(255,255,255,0.02)",
                            cursor: "pointer",
                            transition: "background 0.18s ease",
                          }}
                        >
                          <td
                            style={{
                              ...S.td,
                              fontWeight: 700,
                              color: r.position === 1 ? "#FBBF24" : "#CBD5E1",
                            }}
                          >
                            {r.position === 1 ? "🥇 " : ""}
                            {getOrdinal(r.position)}
                          </td>
                          <td
                            style={{
                              ...S.td,
                              textAlign: "left",
                              whiteSpace: "nowrap",
                              color: "#FFFFFF",
                              fontWeight: 600,
                            }}
                          >
                            {r.studentId?.firstName} {r.studentId?.lastName}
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
                              fontWeight: 800,
                              color: "#FFFFFF",
                            }}
                          >
                            {r.totalScore || 0}
                          </td>
                          <td
                            style={{
                              ...S.td,
                              color: "#E2E8F0",
                              fontWeight: 600,
                            }}
                          >
                            {r.average || 0}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p
                className="no-print"
                style={{
                  textAlign: "center",
                  color: "rgba(255,255,255,0.55)",
                  fontSize: "12px",
                  marginTop: "16px",
                  marginBottom: 0,
                }}
              >
                ← Scroll sideways to see all subjects · Click any row to edit →
              </p>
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
    borderRadius: "12px",
    background: "rgba(255,255,255,0.10)",
    backdropFilter: "blur(10px)",
    border: "1px solid rgba(255,255,255,0.22)",
    color: "#FFFFFF",
    fontSize: "14px",
    outline: "none",
    cursor: "pointer",
    fontWeight: 600,
  },
  printBtn: {
    background: "linear-gradient(135deg, #1E293B, #0F172A)",
    color: "#fff",
    border: "1px solid rgba(255,255,255,0.22)",
    padding: "12px 20px",
    borderRadius: "12px",
    fontWeight: 600,
    cursor: "pointer",
    fontSize: "14px",
    height: "46px",
    display: "flex",
    alignItems: "center",
    textDecoration: "none",
    whiteSpace: "nowrap",
    boxShadow: "0 8px 20px rgba(0,0,0,0.35)",
  },
  th: {
    padding: "16px 8px",
    fontWeight: 700,
    color: "#CBD5E1",
    textTransform: "uppercase",
    letterSpacing: "0.6px",
    fontSize: "11px",
  },
  td: { padding: "14px 8px", color: "#E2E8F0" },
};
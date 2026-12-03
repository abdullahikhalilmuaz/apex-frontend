"use client";
import { useEffect, useState, Suspense } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";

const API =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://apex-app-backend-server.onrender.com";

// Helper for ordinals
function getOrdinal(n: number | string) {
  const num = Number(n);
  if (isNaN(num) || num <= 0) return n;
  const s = ["th", "st", "nd", "rd"];
  const v = num % 100;
  return num + (s[(v - 20) % 10] || s[v] || s[0]);
}

// Short remarks so the table stays on one line per subject
function getRemark(grade: string) {
  if (grade === "A") return "Excellent. Keep it up!";
  if (grade === "B") return "Very good. You can do better.";
  if (grade === "C") return "Good effort. Work harder.";
  if (grade === "D") return "Fair. Needs improvement.";
  return "Poor. Extra attention needed.";
}

// Helper to assign handwriting fonts based on class
function getTeacherFont(className: string) {
  if (className.includes("Nursery") || className.includes("Pre"))
    return "'Indie Flower', cursive";
  if (
    className.includes("Primary 1") ||
    className.includes("Primary 2") ||
    className.includes("Primary 3")
  )
    return "'Caveat', cursive";
  return "'Dancing Script', cursive";
}

function PrintAllResultsContent() {
  const params = useParams<{ className: string }>();
  const className = decodeURIComponent(params.className);
  const searchParams = useSearchParams();
  const router = useRouter();

  const term = searchParams.get("term") || "First";
  const session = searchParams.get("session") || "2026/2027";

  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(
      `${API}/api/app/public-papers/results/${encodeURIComponent(className)}?term=${term}&session=${encodeURIComponent(session)}`,
    )
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch results");
        return res.json();
      })
      .then((data) => {
        const sorted = Array.isArray(data)
          ? [...data].sort((a, b) => {
              const posA = typeof a.position === "number" ? a.position : 9999;
              const posB = typeof b.position === "number" ? b.position : 9999;
              return posA - posB;
            })
          : [];
        setResults(sorted);
      })
      .catch(() => setError("No results found for this class."))
      .finally(() => setLoading(false));
  }, [className, term, session]);

  if (loading)
    return (
      <div
        style={{
          padding: 50,
          color: "#111827",
          background: "#F3F4F6",
          minHeight: "100vh",
          textAlign: "center",
        }}
      >
        Loading Report Cards...
      </div>
    );
  if (error)
    return (
      <div
        style={{
          padding: 50,
          color: "red",
          background: "#F3F4F6",
          minHeight: "100vh",
          textAlign: "center",
        }}
      >
        {error}
      </div>
    );

  const getClassAverage = (subjectName: string) => {
    let totalScore = 0;
    let count = 0;
    results.forEach((r) => {
      const sub = r.subjects?.find((s: any) => s.subject === subjectName);
      if (sub) {
        totalScore += sub.total;
        count++;
      }
    });
    return count > 0 ? (totalScore / count).toFixed(1) : "0.0";
  };

  const teacherFont = getTeacherFont(className);

  return (
    <>
      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Caveat:wght@600&family=Dancing+Script:wght@600&family=Indie+Flower&display=swap");
        body {
          font-family: "Inter", sans-serif;
        }
        @media print {
          @page {
            size: A4 portrait;
            margin: 8mm 10mm;
          }
          html,
          body {
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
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
            padding: 0 !important;
          }
          .no-print {
            display: none !important;
          }
          .page-break {
            page-break-after: always;
            break-after: page;
          }
          .report-card {
            box-shadow: none !important;
            margin: 0 !important;
            border: none !important;
            border-radius: 0 !important;
            break-inside: avoid;
            page-break-inside: avoid;
          }
        }
      `}</style>

      <div
        style={{
          background: "#020617",
          minHeight: "100vh",
          padding: "20px 12px",
        }}
        className="print-area"
      >
        <div
          className="no-print"
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: "10px",
            maxWidth: "760px",
            margin: "0 auto 16px auto",
          }}
        >
          <button
            onClick={() => router.back()}
            style={{
              background: "#fff",
              color: "#374151",
              border: "1px solid #D1D5DB",
              padding: "9px 16px",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: 600,
              fontSize: "13px",
            }}
          >
            ← Back
          </button>
          <button
            onClick={() => window.print()}
            style={{
              background: "#111827",
              color: "white",
              border: "none",
              padding: "9px 18px",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: 600,
              fontSize: "13px",
            }}
          >
            🖨 Print All Report Cards
          </button>
        </div>

        {results.map((r, index) => {
          const overallGrade =
            (r.average || 0) >= 70
              ? "A"
              : (r.average || 0) >= 60
                ? "B"
                : (r.average || 0) >= 50
                  ? "C"
                  : (r.average || 0) >= 40
                    ? "D"
                    : "F";
          return (
            <div
              key={r.studentId._id}
              className={`report-card ${index !== results.length - 1 ? "page-break" : ""}`}
              style={{
                position: "relative",
                background: "#fff",
                color: "#111827",
                padding: "22px 26px 18px",
                maxWidth: "760px",
                margin: "0 auto 16px auto",
                borderRadius: "10px",
                boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
                overflow: "hidden",
              }}
            >
              {/* WATERMARK LOGO */}
              <div
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                  opacity: 0.04,
                  zIndex: 0,
                  pointerEvents: "none",
                }}
              >
                <img
                  src="/iconic.png"
                  alt="watermark"
                  style={{ width: "340px", height: "auto" }}
                />
              </div>

              <div style={{ position: "relative", zIndex: 1 }}>
                {/* Header - compact, one row */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    borderBottom: "2px solid #111827",
                    paddingBottom: "8px",
                    marginBottom: "10px",
                  }}
                >
                  <div>
                    <h1
                      style={{
                        fontSize: "20px",
                        margin: "0 0 2px 0",
                        fontWeight: 800,
                        letterSpacing: "-0.3px",
                        lineHeight: 1.1,
                      }}
                    >
                      APEX GLOBAL ACADEMY
                    </h1>
                    <p
                      style={{
                        margin: "0",
                        fontSize: "10px",
                        color: "#6B7280",
                        fontWeight: 500,
                      }}
                    >
                      Barhim, Mani Road, Katsina | +234 806 536 8767
                    </p>
                  </div>
                  <div
                    style={{
                      textAlign: "right",
                      flexShrink: 0,
                      paddingLeft: "12px",
                    }}
                  >
                    <h2
                      style={{
                        fontSize: "13px",
                        margin: "0 0 2px 0",
                        fontWeight: 700,
                        lineHeight: 1.1,
                      }}
                    >
                      {term} TERM REPORT
                    </h2>
                    <p
                      style={{
                        margin: "0",
                        fontSize: "10px",
                        color: "#6B7280",
                        fontWeight: 500,
                      }}
                    >
                      Session: {session}
                    </p>
                  </div>
                </div>

                {/* Student Info - compact 2-col grid, no big gaps */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "12px",
                    marginBottom: "10px",
                    fontSize: "11px",
                    lineHeight: 1.45,
                  }}
                >
                  <div>
                    <p style={{ margin: "0", color: "#6B7280" }}>
                      <b style={{ color: "#111827" }}>Student Name:</b>{" "}
                      <span style={{ color: "#111827", fontWeight: 700 }}>
                        {r.studentId?.firstName} {r.studentId?.middleName}{" "}
                        {r.studentId?.lastName}
                      </span>
                    </p>
                    <p style={{ margin: "0", color: "#6B7280" }}>
                      <b style={{ color: "#111827" }}>Class:</b>{" "}
                      <span style={{ color: "#111827", fontWeight: 600 }}>
                        {className}
                      </span>
                    </p>
                  </div>
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <p style={{ margin: "0", color: "#6B7280" }}>
                      <b style={{ color: "#111827" }}>Position:</b>{" "}
                      <span style={{ color: "#111827", fontWeight: 700 }}>
                        {getOrdinal(r.position)} out of{" "}
                        {r.outOf || results.length}
                      </span>
                    </p>
                    <p style={{ margin: "0", color: "#6B7280" }}>
                      <b style={{ color: "#111827" }}>Overall Grade:</b>{" "}
                      <span style={{ color: "#111827", fontWeight: 700 }}>
                        {overallGrade}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Scores Table - tight, fits on page */}
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    fontSize: "10.5px",
                    textAlign: "center",
                    border: "1px solid #D1D5DB",
                  }}
                >
                  <thead>
                    <tr
                      style={{
                        background: "#111827",
                        color: "#fff",
                      }}
                    >
                      <th
                        style={{
                          padding: "6px 6px",
                          textAlign: "left",
                          fontWeight: 700,
                          fontSize: "9.5px",
                          letterSpacing: "0.3px",
                        }}
                      >
                        SUBJECTS
                      </th>
                      <th
                        style={{
                          padding: "6px 4px",
                          fontWeight: 700,
                          fontSize: "9.5px",
                        }}
                      >
                        1ST TEST
                        <br />
                        <span style={{ fontWeight: 400, opacity: 0.8 }}>
                          (10%)
                        </span>
                      </th>
                      <th
                        style={{
                          padding: "6px 4px",
                          fontWeight: 700,
                          fontSize: "9.5px",
                        }}
                      >
                        2ND TEST
                        <br />
                        <span style={{ fontWeight: 400, opacity: 0.8 }}>
                          (10%)
                        </span>
                      </th>
                      <th
                        style={{
                          padding: "6px 4px",
                          fontWeight: 700,
                          fontSize: "9.5px",
                        }}
                      >
                        ASSESS.
                        <br />
                        <span style={{ fontWeight: 400, opacity: 0.8 }}>
                          (10%)
                        </span>
                      </th>
                      <th
                        style={{
                          padding: "6px 4px",
                          fontWeight: 700,
                          fontSize: "9.5px",
                        }}
                      >
                        EXAM
                        <br />
                        <span style={{ fontWeight: 400, opacity: 0.8 }}>
                          (70%)
                        </span>
                      </th>
                      <th
                        style={{
                          padding: "6px 4px",
                          fontWeight: 700,
                          fontSize: "9.5px",
                          background: "#1F2937",
                        }}
                      >
                        TOTAL
                      </th>
                      <th
                        style={{
                          padding: "6px 4px",
                          fontWeight: 700,
                          fontSize: "9.5px",
                        }}
                      >
                        GRADE
                      </th>
                      <th
                        style={{
                          padding: "6px 4px",
                          fontWeight: 700,
                          fontSize: "9.5px",
                        }}
                      >
                        CLASS
                        <br />
                        AVG
                      </th>
                      <th
                        style={{
                          padding: "6px 6px",
                          textAlign: "left",
                          fontWeight: 700,
                          fontSize: "9.5px",
                        }}
                      >
                        REMARK
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {r.subjects?.map((s: any, i: number) => (
                      <tr
                        key={s.subject}
                        style={{
                          borderBottom: "1px solid #E5E7EB",
                          background: i % 2 === 0 ? "#fff" : "#F9FAFB",
                        }}
                      >
                        <td
                          style={{
                            padding: "5px 6px",
                            textAlign: "left",
                            fontWeight: 600,
                            color: "#111827",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {s.subject}
                        </td>
                        <td style={{ padding: "5px 4px", color: "#4B5563" }}>
                          {s.ca1}
                        </td>
                        <td style={{ padding: "5px 4px", color: "#4B5563" }}>
                          {s.ca2}
                        </td>
                        <td style={{ padding: "5px 4px", color: "#4B5563" }}>
                          {s.ca3}
                        </td>
                        <td style={{ padding: "5px 4px", color: "#4B5563" }}>
                          {s.exam}
                        </td>
                        <td
                          style={{
                            padding: "5px 4px",
                            fontWeight: 800,
                            color: "#111827",
                            background: "#F3F4F6",
                          }}
                        >
                          {s.total}
                        </td>
                        <td
                          style={{
                            padding: "5px 4px",
                            fontWeight: 800,
                            color:
                              s.grade === "F"
                                ? "#DC2626"
                                : s.grade === "A"
                                  ? "#059669"
                                  : "#111827",
                          }}
                        >
                          {s.grade}
                        </td>
                        <td style={{ padding: "5px 4px", color: "#6B7280" }}>
                          {getClassAverage(s.subject)}
                        </td>
                        <td
                          style={{
                            padding: "5px 6px",
                            textAlign: "left",
                            fontSize: "9.5px",
                            color: "#4B5563",
                            lineHeight: 1.25,
                          }}
                        >
                          {getRemark(s.grade)}
                        </td>
                      </tr>
                    ))}
                    {(!r.subjects || r.subjects.length === 0) && (
                      <tr>
                        <td
                          colSpan={9}
                          style={{
                            padding: "16px",
                            textAlign: "center",
                            color: "#6B7280",
                          }}
                        >
                          No results recorded for this student yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>

                {/* Summary Footer - single tight bar */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginTop: "10px",
                    padding: "7px 12px",
                    background: "#F9FAFB",
                    border: "1px solid #E5E7EB",
                    borderRadius: "6px",
                    fontSize: "11px",
                    color: "#374151",
                  }}
                >
                  <span>
                    Total Score:{" "}
                    <b style={{ color: "#111827" }}>{r.totalScore || 0}</b>
                  </span>
                  <span>
                    Student Average:{" "}
                    <b style={{ color: "#111827" }}>{r.average || 0}%</b>
                  </span>
                  <span>
                    Position:{" "}
                    <b style={{ color: "#111827" }}>
                      {getOrdinal(r.position)} / {r.outOf || results.length}
                    </b>
                  </span>
                </div>

                {/* Teacher Remark - compact */}
                <div
                  style={{
                    marginTop: "14px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-end",
                    gap: "20px",
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <p
                      style={{
                        margin: "0 0 3px 0",
                        fontSize: "10px",
                        fontWeight: 700,
                        color: "#374151",
                        textTransform: "uppercase",
                        letterSpacing: "0.4px",
                      }}
                    >
                      Class Teacher&apos;s Remark:
                    </p>
                    <p
                      style={{
                        margin: 0,
                        fontSize: "19px",
                        fontFamily: teacherFont,
                        color: "#111827",
                        lineHeight: "1.15",
                      }}
                    >
                      {getRemark(overallGrade)}
                    </p>
                    <div
                      style={{
                        borderBottom: "1px solid #111827",
                        width: "100%",
                        marginTop: "18px",
                      }}
                    ></div>
                    <p
                      style={{
                        margin: "4px 0 0 0",
                        fontSize: "9px",
                        color: "#9CA3AF",
                        fontWeight: 500,
                      }}
                    >
                      Teacher&apos;s Signature
                    </p>
                  </div>
                  <div
                    style={{
                      textAlign: "right",
                      flexShrink: 0,
                      width: "130px",
                    }}
                  >
                    <div
                      style={{
                        borderBottom: "1px solid #111827",
                        width: "100%",
                        marginTop: "38px",
                      }}
                    ></div>
                    <p
                      style={{
                        margin: "4px 0 0 0",
                        fontSize: "9px",
                        color: "#9CA3AF",
                        fontWeight: 500,
                      }}
                    >
                      Head Teacher&apos;s Signature
                    </p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

export default function PrintAllResults() {
  return (
    <Suspense
      fallback={
        <div style={{ padding: 50, textAlign: "center" }}>Loading...</div>
      }
    >
      <PrintAllResultsContent />
    </Suspense>
  );
}

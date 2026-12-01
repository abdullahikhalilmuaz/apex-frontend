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

// Helper to get remark based on grade
function getRemark(grade: string) {
  if (grade === "A") return "Excellent performance. Keep it up!";
  if (grade === "B") return "Very good result. You can do better.";
  if (grade === "C") return "Good effort. Work harder next term.";
  if (grade === "D") return "Fair result. Needs improvement.";
  return "Poor performance. Extra attention required.";
}

// Helper to assign handwriting fonts based on class
function getTeacherFont(className: string) {
  if (className.includes("Nursery") || className.includes("Pre"))
    return "'Indigo Flower', cursive";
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
        // Sort by Position (1st to last)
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
          color: "#fff",
          background: "#111",
          minHeight: "100vh",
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
          background: "#111",
          minHeight: "100vh",
        }}
      >
        {error}
      </div>
    );

  // Helper for Class Averages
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
    return count > 0 ? (totalScore / count).toFixed(2) : "0.00";
  };

  const teacherFont = getTeacherFont(className);

  return (
    <>
      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Caveat:wght@600&family=Dancing+Script:wght@600&family=Indie+Flower&family=Shadows+Into+Light&display=swap");

        @media print {
          @page {
            size: portrait;
            margin: 10mm;
          }
          html,
          body {
            margin: 0 !important;
            padding: 0 !important;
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
          }
          .no-print {
            display: none !important;
          }
          .page-break {
            page-break-after: always;
            break-after: page;
          }
          .report-card {
            border: 1px solid #000 !important;
            box-shadow: none !important;
          }
        }
      `}</style>

      <div
        style={{
          background: "#111",
          minHeight: "100vh",
          padding: "24px",
          fontFamily: "Arial, sans-serif",
        }}
        className="print-area"
      >
        <div
          className="no-print"
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: "20px",
            maxWidth: "900px",
            margin: "0 auto 20px auto",
          }}
        >
          <button
            onClick={() => router.back()}
            style={{
              background: "#333",
              color: "#fff",
              border: "none",
              padding: "10px 16px",
              borderRadius: "8px",
              cursor: "pointer",
            }}
          >
            ← Back
          </button>
          <button
            onClick={() => window.print()}
            style={{
              background: "#2563eb",
              color: "#fff",
              border: "none",
              padding: "10px 20px",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "bold",
            }}
          >
            🖨 Print All Report Cards
          </button>
        </div>

        {results.map((r, index) => (
          <div
            key={r.studentId._id}
            className={`report-card ${index !== results.length - 1 ? "page-break" : ""}`}
            style={{
              background: "#fff",
              color: "#000",
              padding: "40px",
              maxWidth: "900px",
              margin: "0 auto 40px auto",
              borderRadius: "8px",
              boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
            }}
          >
            {/* Header */}
            <div
              style={{
                textAlign: "center",
                borderBottom: "2px solid #000",
                paddingBottom: "15px",
                marginBottom: "20px",
              }}
            >
              <h1
                style={{
                  fontSize: "26px",
                  margin: "0 0 5px 0",
                  textTransform: "uppercase",
                  fontWeight: "900",
                  letterSpacing: "1px",
                }}
              >
                APEX GLOBAL ACADEMY
              </h1>
              <p style={{ margin: "0", fontSize: "12px", color: "#444" }}>
                Barhim, Mani Road, Katsina | +234 806 536 8767
              </p>
              <h2
                style={{
                  fontSize: "16px",
                  margin: "10px 0 0 0",
                  background: "#000",
                  color: "#fff",
                  display: "inline-block",
                  padding: "4px 16px",
                  borderRadius: "4px",
                }}
              >
                {term.toUpperCase()} TERM REPORT CARD · {session}
              </h2>
            </div>

            {/* Student Info */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "20px",
                fontSize: "14px",
                background: "#f8fafc",
                padding: "15px",
                borderRadius: "6px",
                border: "1px solid #e2e8f0",
              }}
            >
              <div>
                <p style={{ margin: "5px 0" }}>
                  <b>Student Name:</b> {r.studentId?.firstName}{" "}
                  {r.studentId?.middleName} {r.studentId?.lastName}
                </p>
                <p style={{ margin: "5px 0" }}>
                  <b>Class:</b> {className}
                </p>
              </div>
              <div style={{ textAlign: "right" }}>
                <p style={{ margin: "5px 0" }}>
                  <b>Term:</b> {term}
                </p>
                <p style={{ margin: "5px 0" }}>
                  <b>Session:</b> {session}
                </p>
                <p style={{ margin: "5px 0" }}>
                  <b>Position:</b> {getOrdinal(r.position)} out of{" "}
                  {r.outOf || results.length}
                </p>
              </div>
            </div>

            {/* Scores Table */}
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: "12px",
                textAlign: "center",
              }}
            >
              <thead>
                <tr style={{ background: "#1e293b", color: "#fff" }}>
                  <th
                    style={{
                      border: "1px solid #cbd5e1",
                      padding: "10px",
                      textAlign: "left",
                    }}
                  >
                    SUBJECTS
                  </th>
                  <th style={{ border: "1px solid #cbd5e1", padding: "10px" }}>
                    1ST TEST (10%)
                  </th>
                  <th style={{ border: "1px solid #cbd5e1", padding: "10px" }}>
                    2ND TEST (10%)
                  </th>
                  <th style={{ border: "1px solid #cbd5e1", padding: "10px" }}>
                    ASSESSMENT (10%)
                  </th>
                  <th style={{ border: "1px solid #cbd5e1", padding: "10px" }}>
                    EXAM (70%)
                  </th>
                  <th style={{ border: "1px solid #cbd5e1", padding: "10px" }}>
                    TOTAL (100%)
                  </th>
                  <th style={{ border: "1px solid #cbd5e1", padding: "10px" }}>
                    GRADE
                  </th>
                  <th style={{ border: "1px solid #cbd5e1", padding: "10px" }}>
                    CLASS AVG (%)
                  </th>
                  <th
                    style={{
                      border: "1px solid #cbd5e1",
                      padding: "10px",
                      textAlign: "left",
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
                    style={{ background: i % 2 === 0 ? "#fff" : "#f8fafc" }}
                  >
                    <td
                      style={{
                        border: "1px solid #cbd5e1",
                        padding: "10px",
                        textAlign: "left",
                        fontWeight: "bold",
                      }}
                    >
                      {s.subject}
                    </td>
                    <td
                      style={{ border: "1px solid #cbd5e1", padding: "10px" }}
                    >
                      {s.ca1}
                    </td>
                    <td
                      style={{ border: "1px solid #cbd5e1", padding: "10px" }}
                    >
                      {s.ca2}
                    </td>
                    <td
                      style={{ border: "1px solid #cbd5e1", padding: "10px" }}
                    >
                      {s.ca3}
                    </td>
                    <td
                      style={{ border: "1px solid #cbd5e1", padding: "10px" }}
                    >
                      {s.exam}
                    </td>
                    <td
                      style={{
                        border: "1px solid #cbd5e1",
                        padding: "10px",
                        fontWeight: "bold",
                        color: "#0f172a",
                      }}
                    >
                      {s.total}
                    </td>
                    <td
                      style={{
                        border: "1px solid #cbd5e1",
                        padding: "10px",
                        fontWeight: "bold",
                        color: s.grade === "F" ? "red" : "inherit",
                      }}
                    >
                      {s.grade}
                    </td>
                    <td
                      style={{ border: "1px solid #cbd5e1", padding: "10px" }}
                    >
                      {getClassAverage(s.subject)}
                    </td>
                    <td
                      style={{
                        border: "1px solid #cbd5e1",
                        padding: "10px",
                        textAlign: "left",
                        fontSize: "11px",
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
                      style={{ padding: "20px", textAlign: "center" }}
                    >
                      No results recorded for this student yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Summary */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: "20px",
                padding: "15px",
                border: "2px solid #1e293b",
                borderRadius: "6px",
                fontSize: "14px",
                background: "#f1f5f9",
              }}
            >
              <div>
                <b>Total Score:</b> {r.totalScore || 0}
              </div>
              <div>
                <b>Student Average:</b> {r.average || 0}%
              </div>
              <div>
                <b>Overall Grade:</b>{" "}
                {(r.average || 0) >= 70
                  ? "A"
                  : (r.average || 0) >= 60
                    ? "B"
                    : (r.average || 0) >= 50
                      ? "C"
                      : (r.average || 0) >= 40
                        ? "D"
                        : "F"}
              </div>
            </div>

            {/* Automated Remarks & Handwriting Signatures */}
            <div
              style={{
                marginTop: "30px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-end",
                borderTop: "1px dashed #cbd5e1",
                paddingTop: "20px",
              }}
            >
              {/* Teacher Remark */}
              <div style={{ width: "45%" }}>
                <p
                  style={{
                    margin: "0 0 5px 0",
                    fontSize: "12px",
                    fontWeight: "bold",
                    color: "#475569",
                  }}
                >
                  Class Teacher's Remark:
                </p>
                <p
                  style={{
                    margin: 0,
                    fontSize: "22px",
                    fontFamily: teacherFont,
                    color: "#1e3a8a",
                    lineHeight: "1.2",
                  }}
                >
                  {getRemark(
                    (r.average || 0) >= 70
                      ? "A"
                      : (r.average || 0) >= 60
                        ? "B"
                        : (r.average || 0) >= 50
                          ? "C"
                          : (r.average || 0) >= 40
                            ? "D"
                            : "F",
                  )}
                </p>
                <div
                  style={{
                    borderBottom: "1px solid #000",
                    width: "80%",
                    marginTop: "20px",
                  }}
                ></div>
                <p
                  style={{
                    margin: "5px 0 0 0",
                    fontSize: "11px",
                    color: "#64748b",
                  }}
                >
                  Teacher's Signature
                </p>
              </div>

              {/* Headmaster Remark & Stamp */}
              <div
                style={{
                  width: "45%",
                  display: "flex",
                  alignItems: "flex-end",
                  gap: "15px",
                }}
              >
                <div style={{ flex: 1 }}>
                  <p
                    style={{
                      margin: "0 0 5px 0",
                      fontSize: "12px",
                      fontWeight: "bold",
                      color: "#475569",
                    }}
                  >
                    Headmaster's Remark:
                  </p>
                  <p
                    style={{
                      margin: 0,
                      fontSize: "22px",
                      fontFamily: "'Shadows Into Light', cursive",
                      color: "#991b1b",
                      lineHeight: "1.2",
                    }}
                  >
                    Promoted to next class.
                  </p>
                  <div
                    style={{
                      borderBottom: "1px solid #000",
                      width: "100%",
                      marginTop: "20px",
                    }}
                  ></div>
                  <p
                    style={{
                      margin: "5px 0 0 0",
                      fontSize: "11px",
                      color: "#64748b",
                    }}
                  >
                    Headmaster's Signature
                  </p>
                </div>

                {/* Dotted Stamp Area */}
                <div
                  style={{
                    width: "70px",
                    height: "70px",
                    borderRadius: "50%",
                    border: "2px dashed #cbd5e1",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    textAlign: "center",
                    fontSize: "9px",
                    color: "#94a3b8",
                    transform: "rotate(-15deg)",
                  }}
                >
                  SCHOOL STAMP
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export default function PrintAllResults() {
  return (
    <Suspense
      fallback={<div style={{ color: "#fff", padding: 50 }}>Loading...</div>}
    >
      <PrintAllResultsContent />
    </Suspense>
  );
}

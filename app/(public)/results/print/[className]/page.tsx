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
    return count > 0 ? (totalScore / count).toFixed(2) : "0.00";
  };

  const teacherFont = getTeacherFont(className);

  return (
    <>
      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Caveat:wght@600&family=Dancing+Script:wght@600&family=Indie+Flower&display=swap");
        body {
          font-family: "Inter", sans-serif;
        }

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
            box-shadow: none !important;
            margin: 0 !important;
            border: 1px solid #e5e7eb !important;
          }
        }
      `}</style>

      <div
        style={{
          background: "#020617",
          minHeight: "100vh",
          padding: "40px 24px",
        }}
        className="print-area"
      >
        <div
          className="no-print"
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: "24px",
            maxWidth: "900px",
            margin: "0 auto 24px auto",
          }}
        >
          <button
            onClick={() => router.back()}
            style={{
              background: "#030d3b",
              color: "#374151",
              border: "1px solid #D1D5DB",
              padding: "12px 20px",
              marginTop: "20px",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: 600,
              boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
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
              padding: "12px 24px",
              // marginTop: "12px 24px",
              marginTop: "20px",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: 600,
              boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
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
              position: "relative",
              background: "#fff",
              color: "#111827",
              padding: "60px",
              maxWidth: "900px",
              margin: "0 auto 40px auto",
              borderRadius: "12px",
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
                style={{ width: "450px", height: "auto" }}
              />
            </div>

            {/* Content wrapper to sit above watermark */}
            <div style={{ position: "relative", zIndex: 1 }}>
              {/* Header */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  borderBottom: "2px solid #111827",
                  paddingBottom: "20px",
                  marginBottom: "30px",
                }}
              >
                <div>
                  <h1
                    style={{
                      fontSize: "28px",
                      margin: "0 0 5px 0",
                      fontWeight: 800,
                      letterSpacing: "-0.5px",
                    }}
                  >
                    APEX GLOBAL ACADEMY
                  </h1>
                  <p
                    style={{
                      margin: "0",
                      fontSize: "13px",
                      color: "#6B7280",
                      fontWeight: 500,
                    }}
                  >
                    Barhim, Mani Road, Katsina | +234 806 536 8767
                  </p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <h2
                    style={{
                      fontSize: "18px",
                      margin: "0 0 5px 0",
                      fontWeight: 700,
                    }}
                  >
                    {term} TERM REPORT
                  </h2>
                  <p
                    style={{
                      margin: "0",
                      fontSize: "13px",
                      color: "#6B7280",
                      fontWeight: 500,
                    }}
                  >
                    Session: {session}
                  </p>
                </div>
              </div>

              {/* Student Info */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "30px",
                  fontSize: "14px",
                }}
              >
                <div>
                  <p style={{ margin: "0 0 6px 0", color: "#6B7280" }}>
                    <b>Student Name:</b>{" "}
                    <span style={{ color: "#111827", fontWeight: 600 }}>
                      {r.studentId?.firstName} {r.studentId?.middleName}{" "}
                      {r.studentId?.lastName}
                    </span>
                  </p>
                  <p style={{ margin: "0", color: "#6B7280" }}>
                    <b>Class:</b>{" "}
                    <span style={{ color: "#111827", fontWeight: 600 }}>
                      {className}
                    </span>
                  </p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <p style={{ margin: "0 0 6px 0", color: "#6B7280" }}>
                    <b>Position:</b>{" "}
                    <span style={{ color: "#111827", fontWeight: 700 }}>
                      {getOrdinal(r.position)} out of{" "}
                      {r.outOf || results.length}
                    </span>
                  </p>
                  <p style={{ margin: "0", color: "#6B7280" }}>
                    <b>Overall Grade:</b>{" "}
                    <span style={{ color: "#111827", fontWeight: 700 }}>
                      {(r.average || 0) >= 70
                        ? "A"
                        : (r.average || 0) >= 60
                          ? "B"
                          : (r.average || 0) >= 50
                            ? "C"
                            : (r.average || 0) >= 40
                              ? "D"
                              : "F"}
                    </span>
                  </p>
                </div>
              </div>

              {/* Scores Table */}
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: "13px",
                  textAlign: "center",
                  border: "1px solid #E5E7EB",
                  borderRadius: "8px",
                  overflow: "hidden",
                }}
              >
                <thead>
                  <tr
                    style={{
                      background: "#F9FAFB",
                      color: "#374151",
                      borderBottom: "1px solid #E5E7EB",
                    }}
                  >
                    <th
                      style={{
                        padding: "12px",
                        textAlign: "left",
                        fontWeight: 600,
                      }}
                    >
                      SUBJECTS
                    </th>
                    <th style={{ padding: "12px", fontWeight: 600 }}>
                      1ST TEST (10%)
                    </th>
                    <th style={{ padding: "12px", fontWeight: 600 }}>
                      2ND TEST (10%)
                    </th>
                    <th style={{ padding: "12px", fontWeight: 600 }}>
                      ASSESS. (10%)
                    </th>
                    <th style={{ padding: "12px", fontWeight: 600 }}>
                      EXAM (70%)
                    </th>
                    <th
                      style={{
                        padding: "12px",
                        fontWeight: 600,
                        background: "#F3F4F6",
                      }}
                    >
                      TOTAL
                    </th>
                    <th style={{ padding: "12px", fontWeight: 600 }}>GRADE</th>
                    <th style={{ padding: "12px", fontWeight: 600 }}>
                      CLASS AVG
                    </th>
                    <th
                      style={{
                        padding: "12px",
                        textAlign: "left",
                        fontWeight: 600,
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
                        borderBottom:
                          i === r.subjects.length - 1
                            ? "none"
                            : "1px solid #E5E7EB",
                      }}
                    >
                      <td
                        style={{
                          padding: "12px",
                          textAlign: "left",
                          fontWeight: 600,
                          color: "#111827",
                        }}
                      >
                        {s.subject}
                      </td>
                      <td style={{ padding: "12px", color: "#4B5563" }}>
                        {s.ca1}
                      </td>
                      <td style={{ padding: "12px", color: "#4B5563" }}>
                        {s.ca2}
                      </td>
                      <td style={{ padding: "12px", color: "#4B5563" }}>
                        {s.ca3}
                      </td>
                      <td style={{ padding: "12px", color: "#4B5563" }}>
                        {s.exam}
                      </td>
                      <td
                        style={{
                          padding: "12px",
                          fontWeight: 700,
                          color: "#111827",
                          background: "#F9FAFB",
                        }}
                      >
                        {s.total}
                      </td>
                      <td
                        style={{
                          padding: "12px",
                          fontWeight: 700,
                          color: s.grade === "F" ? "#EF4444" : "#111827",
                        }}
                      >
                        {s.grade}
                      </td>
                      <td style={{ padding: "12px", color: "#6B7280" }}>
                        {getClassAverage(s.subject)}
                      </td>
                      <td
                        style={{
                          padding: "12px",
                          textAlign: "left",
                          fontSize: "11px",
                          color: "#4B5563",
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
                          padding: "24px",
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

              {/* Summary Footer */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginTop: "24px",
                  padding: "16px 24px",
                  background: "#F9FAFB",
                  borderRadius: "8px",
                  border: "1px solid #E5E7EB",
                }}
              >
                <div style={{ fontSize: "14px", color: "#6B7280" }}>
                  <b>Total Score:</b>{" "}
                  <span style={{ color: "#111827", fontWeight: 700 }}>
                    {r.totalScore || 0}
                  </span>
                </div>
                <div style={{ fontSize: "14px", color: "#6B7280" }}>
                  <b>Student Average:</b>{" "}
                  <span style={{ color: "#111827", fontWeight: 700 }}>
                    {r.average || 0}%
                  </span>
                </div>
              </div>

              {/* Teacher Remark Section */}
              <div
                style={{
                  marginTop: "40px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-end",
                }}
              >
                <div style={{ width: "100%" }}>
                  <p
                    style={{
                      margin: "0 0 8px 0",
                      fontSize: "13px",
                      fontWeight: 600,
                      color: "#374151",
                    }}
                  >
                    Class Teacher's Remark:
                  </p>
                  <p
                    style={{
                      margin: 0,
                      fontSize: "22px",
                      fontFamily: teacherFont,
                      color: "#111827",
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
                      borderBottom: "1px solid #D1D5DB",
                      width: "100%",
                      marginTop: "30px",
                    }}
                  ></div>
                  <p
                    style={{
                      margin: "8px 0 0 0",
                      fontSize: "12px",
                      color: "#9CA3AF",
                      fontWeight: 500,
                    }}
                  >
                    Teacher's Signature
                  </p>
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
      fallback={
        <div style={{ padding: 50, textAlign: "center" }}>Loading...</div>
      }
    >
      <PrintAllResultsContent />
    </Suspense>
  );
}

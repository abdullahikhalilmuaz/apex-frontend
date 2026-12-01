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
      .then((data) => setResults(Array.isArray(data) ? data : []))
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

  // Helper for Remark
  const getRemark = (grade: string, teacherRemark: string) => {
    if (teacherRemark) return teacherRemark;
    if (grade === "A") return "EXCELLENT";
    if (grade === "B") return "VERY GOOD";
    if (grade === "C") return "GOOD";
    if (grade === "D") return "PASS";
    return "FAIL";
  };

  return (
    <>
      <style jsx global>{`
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
        {/* Actions (Hidden on Print) */}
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
            className={index !== results.length - 1 ? "page-break" : ""}
            style={{
              background: "#fff",
              color: "#000",
              padding: "30px",
              maxWidth: "900px",
              margin: "0 auto 40px auto",
              border: "2px solid #000",
            }}
          >
            {/* Header */}
            <div
              style={{
                textAlign: "center",
                borderBottom: "2px solid #000",
                paddingBottom: "10px",
                marginBottom: "20px",
              }}
            >
              <h1
                style={{
                  fontSize: "24px",
                  margin: "0 0 5px 0",
                  textTransform: "uppercase",
                  fontWeight: "bold",
                }}
              >
                APEX GLOBAL ACADEMY
              </h1>
              <h2 style={{ fontSize: "16px", margin: "0" }}>
                {term} TERM REPORT CARD · {session}
              </h2>
            </div>

            {/* Student Info */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "20px",
                fontSize: "14px",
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
                <tr style={{ background: "#000", color: "#fff" }}>
                  <th
                    style={{
                      border: "1px solid #000",
                      padding: "8px",
                      textAlign: "left",
                    }}
                  >
                    SUBJECTS
                  </th>
                  <th style={{ border: "1px solid #000", padding: "8px" }}>
                    1ST TEST (10%)
                  </th>
                  <th style={{ border: "1px solid #000", padding: "8px" }}>
                    2ND TEST (10%)
                  </th>
                  <th style={{ border: "1px solid #000", padding: "8px" }}>
                    ASSESSMENT (10%)
                  </th>
                  <th style={{ border: "1px solid #000", padding: "8px" }}>
                    EXAMINATION (70%)
                  </th>
                  <th style={{ border: "1px solid #000", padding: "8px" }}>
                    TOTAL (100%)
                  </th>
                  <th style={{ border: "1px solid #000", padding: "8px" }}>
                    GRADE
                  </th>
                  <th style={{ border: "1px solid #000", padding: "8px" }}>
                    CLASS AVG (%)
                  </th>
                  <th
                    style={{
                      border: "1px solid #000",
                      padding: "8px",
                      textAlign: "left",
                    }}
                  >
                    REMARK
                  </th>
                </tr>
              </thead>
              <tbody>
                {r.subjects?.map((s: any) => (
                  <tr key={s.subject}>
                    <td
                      style={{
                        border: "1px solid #000",
                        padding: "8px",
                        textAlign: "left",
                        fontWeight: "bold",
                      }}
                    >
                      {s.subject}
                    </td>
                    <td style={{ border: "1px solid #000", padding: "8px" }}>
                      {s.ca1}
                    </td>
                    <td style={{ border: "1px solid #000", padding: "8px" }}>
                      {s.ca2}
                    </td>
                    <td style={{ border: "1px solid #000", padding: "8px" }}>
                      {s.ca3}
                    </td>
                    <td style={{ border: "1px solid #000", padding: "8px" }}>
                      {s.exam}
                    </td>
                    <td
                      style={{
                        border: "1px solid #000",
                        padding: "8px",
                        fontWeight: "bold",
                      }}
                    >
                      {s.total}
                    </td>
                    <td
                      style={{
                        border: "1px solid #000",
                        padding: "8px",
                        fontWeight: "bold",
                      }}
                    >
                      {s.grade}
                    </td>
                    <td style={{ border: "1px solid #000", padding: "8px" }}>
                      {getClassAverage(s.subject)}
                    </td>
                    <td
                      style={{
                        border: "1px solid #000",
                        padding: "8px",
                        textAlign: "left",
                      }}
                    >
                      {getRemark(s.grade, s.teacherRemark)}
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
                border: "2px solid #000",
                fontSize: "14px",
                background: "#f4f4f4",
              }}
            >
              <div>
                <b>Total Score:</b> {r.totalScore || 0}
              </div>
              <div>
                <b>Student Average:</b> {r.average || 0}%
              </div>
              <div>
                <b>Grade:</b>{" "}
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

            {/* Remarks */}
            <div
              style={{
                marginTop: "20px",
                fontSize: "12px",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              <div
                style={{ borderBottom: "1px solid #000", paddingBottom: "5px" }}
              >
                <b>Class Teacher's Remark:</b>{" "}
                {r.classTeacherRemark ||
                  "__________________________________________________"}
              </div>
              <div
                style={{ borderBottom: "1px solid #000", paddingBottom: "5px" }}
              >
                <b>Headmaster's Remark:</b>{" "}
                {r.headmasterRemark ||
                  "__________________________________________________"}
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

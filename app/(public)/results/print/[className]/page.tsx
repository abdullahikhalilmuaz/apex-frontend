"use client";
import { useEffect, useMemo, useState, Suspense } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";

const API =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://apex-app-backend-server.onrender.com";

function getOrdinal(n: number | string) {
  const num = Number(n);
  if (isNaN(num) || num <= 0) return n;
  const s = ["th", "st", "nd", "rd"];
  const v = num % 100;
  return num + (s[(v - 20) % 10] || s[v] || s[0]);
}

function getRemark(grade: string) {
  if (grade === "A") return "Excellent result. Keep it up!";
  if (grade === "B") return "Very good. You can do better.";
  if (grade === "C") return "Good effort. Work harder.";
  if (grade === "D") return "Fair. Needs improvement.";
  if (grade === "E") return "Weak. Put in more effort.";
  return "Poor. Extra attention needed.";
}

function getHeadRemark(grade: string) {
  if (grade === "A") return "An outstanding performance. Congratulations!";
  if (grade === "B") return "A commendable result. Aim higher next term.";
  if (grade === "C") return "A fair result. There is room to improve.";
  if (grade === "D") return "Average result. More effort is required.";
  if (grade === "E") return "Below expectation. Parents should assist.";
  return "Unsatisfactory. Serious improvement needed.";
}

function getGradeFromAverage(avg: number) {
  if (avg >= 70) return "A";
  if (avg >= 60) return "B";
  if (avg >= 50) return "C";
  if (avg >= 45) return "D";
  if (avg >= 40) return "E";
  return "F";
}

const GRADE_POINTS: Record<string, number> = {
  A: 5,
  B: 4,
  C: 3,
  D: 2,
  E: 1,
  F: 0,
};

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

const DOMAINS = [
  "1. Mental Alertness",
  "2. Relationship with people",
  "3. Neatness",
  "4. Adjustment to School Life",
  "5. Physical Development",
  "6. Honesty",
  "7. Punctuality",
  "8. Respect",
];

const SKILLS = [
  "1. Handwriting",
  "2. Fluency",
  "3. Games / Sports",
  "4. Handling Equipment",
  "5. Drawing / Painting",
  "6. Craft",
  "7. Musical Instrument",
  "8. Clubs & Societies",
];

const MIN_ROWS = DOMAINS.length + 1 + 1 + SKILLS.length;

function hashString(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededRandom(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeRatings(studentKey: string, average: number, attempt: number) {
  const rand = seededRandom(hashString(`${studentKey}#${attempt}`));
  const base =
    average >= 70 ? 4.4 : average >= 60 ? 4 : average >= 50 ? 3.5 : 3;
  const out: number[] = [];
  for (let i = 0; i < DOMAINS.length + SKILLS.length; i++) {
    const v = Math.round(base + (rand() - 0.5) * 2.4);
    out.push(Math.min(5, Math.max(1, v)));
  }
  return out;
}

function Tick() {
  return (
    <svg
      width="11"
      height="11"
      viewBox="0 0 24 24"
      style={{ display: "block" }}
    >
      <path
        d="M4 12.5l5 5L20 6"
        fill="none"
        stroke="#111"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Field({
  label,
  value,
  flex = 1,
}: {
  label: string;
  value?: any;
  flex?: number;
}) {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", flex, minWidth: 0 }}>
      <span style={{ whiteSpace: "nowrap", fontSize: "11px" }}>{label}</span>
      <span
        style={{
          flex: 1,
          borderBottom: "1px solid #111",
          marginLeft: "3px",
          paddingLeft: "4px",
          minHeight: "15px",
          fontWeight: 700,
          fontSize: "11px",
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {value}
      </span>
    </div>
  );
}

function PrintAllResultsContent() {
  const params = useParams<{ className: string }>();
  const className = decodeURIComponent(params.className);
  const searchParams = useSearchParams();
  const router = useRouter();

  const term = searchParams.get("term") || "First";
  const session = searchParams.get("session") || "2026/2027";

  const qOpen = searchParams.get("open") || "";
  const qNextTerm = searchParams.get("nextTerm") || "";
  const qFees = searchParams.get("fees") || "";

  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(
      `${API}/api/app/public-papers/results/${encodeURIComponent(className)}?term=${term}&session=${encodeURIComponent(session)}`,
      { cache: "no-store" }, // ADDED CACHE NO-STORE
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

  const ratingsByStudent = useMemo(() => {
    const seen = new Set<string>();
    const map: Record<string, number[]> = {};
    results.forEach((r, idx) => {
      const key = String(r.studentId?._id || idx);
      let attempt = 0;
      let ratings = makeRatings(key, r.average || 0, attempt);
      while (seen.has(ratings.join("")) && attempt < 50) {
        attempt++;
        ratings = makeRatings(key, r.average || 0, attempt);
      }
      seen.add(ratings.join(""));
      map[key] = ratings;
    });
    return map;
  }, [results]);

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

  const teacherFont = getTeacherFont(className);

  return (
    <>
      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Caveat:wght@600&family=Dancing+Script:wght@600&family=Indie+Flower&display=swap");
        body {
          font-family: "Inter", sans-serif;
        }
        .rs-table {
          width: 100%;
          border-collapse: collapse;
          table-layout: fixed;
          font-size: 10.5px;
          color: #111;
        }
        .rs-table th,
        .rs-table td {
          border: 1px solid #111;
          padding: 0 3px;
          height: 21px;
          text-align: center;
          overflow: hidden;
          white-space: nowrap;
        }
        .rs-table th {
          font-weight: 700;
          font-size: 9px;
          line-height: 1.15;
        }
        .rs-table td.left {
          text-align: left;
          padding-left: 5px;
        }
        .rs-table td.dom {
          text-align: left;
          font-size: 8.5px;
          padding-left: 4px;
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
            max-width: none !important;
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
              marginTop: "43px",
            }}
          >
            🖨 Print All Report Cards
          </button>
        </div>

        {results.map((r, index) => {
          const subjects: any[] = r.subjects || [];
          const average = Number(r.average) || 0;
          const overallGrade = getGradeFromAverage(average);
          const studentKey = String(r.studentId?._id || index);
          const ratings = ratingsByStudent[studentKey] || [];

          const fullName = [
            r.studentId?.firstName,
            r.studentId?.middleName,
            r.studentId?.lastName,
          ]
            .filter(Boolean)
            .join(" ");
          const regNo =
            r.studentId?.registrationNumber ||
            r.studentId?.regNo ||
            r.studentId?.admissionNumber ||
            "";

          // UPDATED: Pulling Times Open from the URL (Global), Times Present from DB (Individual)
          const timesOpen = qOpen || "120";
          const timesPresent = r.attendanceSummary?.present || "";

          const nextTerm = r.nextTermBegins ?? qNextTerm;
          const nextFees = r.nextTermFees ?? qFees ?? "________________";

          const passed = subjects.filter(
            (s) => s.grade && s.grade !== "F",
          ).length;
          const pointScore = subjects.reduce(
            (sum, s) => sum + (GRADE_POINTS[s.grade] ?? 0),
            0,
          );
          const resultText =
            subjects.length === 0 ? "" : average >= 40 ? "PASS" : "FAIL";

          const totalRows = Math.max(MIN_ROWS, subjects.length + 1);

          const rightCell = (i: number) => {
            if (i < DOMAINS.length)
              return { kind: "item", label: DOMAINS[i], ri: i } as const;
            if (i === DOMAINS.length) return { kind: "blank" } as const;
            if (i === DOMAINS.length + 1) return { kind: "head" } as const;
            const k = i - DOMAINS.length - 2;
            if (k >= 0 && k < SKILLS.length)
              return {
                kind: "item",
                label: SKILLS[k],
                ri: DOMAINS.length + k,
              } as const;
            return { kind: "blank" } as const;
          };

          return (
            <div
              key={r.studentId?._id || index}
              className={`report-card ${index !== results.length - 1 ? "page-break" : ""}`}
              style={{
                position: "relative",
                background: "#fff",
                color: "#111",
                padding: "10px",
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

              <div
                style={{
                  position: "relative",
                  zIndex: 1,
                  border: "2px solid #111",
                  borderRadius: "14px",
                  padding: "12px 16px 12px",
                }}
              >
                {/* Header */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                  }}
                >
                  <img
                    src="/iconic.png"
                    alt="Apex Global Academy"
                    style={{ width: "88px", height: "auto", flexShrink: 0 }}
                  />
                  <div style={{ flex: 1, textAlign: "center" }}>
                    <h1
                      style={{
                        fontSize: "31px",
                        margin: "0 0 2px 0",
                        fontWeight: 800,
                        letterSpacing: "-0.5px",
                        lineHeight: 1.1,
                        fontFamily: "'Arial Narrow', 'Inter', sans-serif",
                      }}
                    >
                      APEX GLOBAL ACADEMY
                    </h1>
                    {[
                      "Address: Barhin Mani Road, Katsina",
                      "Motto: Learn, Lead, Succeed",
                      "Phone: 08160090050, 08065368767",
                    ].map((line) => (
                      <p
                        key={line}
                        style={{
                          margin: 0,
                          fontSize: "11.5px",
                          fontWeight: 700,
                          fontStyle: "italic",
                          lineHeight: 1.35,
                        }}
                      >
                        {line}
                      </p>
                    ))}
                  </div>
                  <div style={{ width: "88px", flexShrink: 0 }} />
                </div>

                {/* Title */}
                <div style={{ textAlign: "center", margin: "10px 0 4px" }}>
                  <span
                    style={{
                      display: "inline-block",
                      border: "2px solid #111",
                      borderRadius: "8px",
                      padding: "3px 22px",
                      fontWeight: 800,
                      fontSize: "14px",
                      letterSpacing: "0.3px",
                    }}
                  >
                    PUPIL&apos;S REPORT SHEET
                  </span>
                </div>

                {/* Student details */}
                <div style={{ display: "flex", gap: "22px", marginTop: "9px" }}>
                  <Field label="Name of Pupil:" value={fullName} flex={1.5} />
                  <Field label="Registration No.:" value={regNo} flex={1} />
                </div>
                <div style={{ display: "flex", gap: "22px", marginTop: "9px" }}>
                  <Field label="No. of Times School Open:" value={timesOpen} />
                  <Field label="No. of Times Present" value={timesPresent} />
                </div>
                <div style={{ display: "flex", gap: "22px", marginTop: "9px" }}>
                  <Field label="Class:" value={className} />
                  <Field label="Year:" value={session} />
                  <Field label="Term:" value={term} />
                  <Field
                    label="No. in Class:"
                    value={r.outOf || results.length}
                  />
                </div>
                <div style={{ display: "flex", gap: "22px", marginTop: "9px" }}>
                  <div style={{ width: "46%", display: "flex" }}>
                    <Field
                      label="Position:"
                      value={r.position ? `${getOrdinal(r.position)}` : ""}
                    />
                  </div>
                </div>
                <div
                  style={{
                    display: "flex",
                    gap: "22px",
                    marginTop: "9px",
                    marginBottom: "10px",
                  }}
                >
                  <Field label="Next Term Begins:" value={nextTerm} />
                  <Field label="Next Term School Fees" value={nextFees} />
                </div>

                {/* Main table */}
                <table className="rs-table">
                  <colgroup>
                    <col style={{ width: "21.5%" }} />
                    <col style={{ width: "5.2%" }} />
                    <col style={{ width: "5.2%" }} />
                    <col style={{ width: "5.2%" }} />
                    <col style={{ width: "5.6%" }} />
                    <col style={{ width: "6%" }} />
                    <col style={{ width: "6%" }} />
                    <col style={{ width: "25%" }} />
                    <col style={{ width: "4%" }} />
                    <col style={{ width: "4%" }} />
                    <col style={{ width: "4%" }} />
                    <col style={{ width: "4%" }} />
                    <col style={{ width: "4%" }} />
                  </colgroup>
                  <thead>
                    <tr>
                      <th rowSpan={2}>SUBJECT</th>
                      <th rowSpan={2}>
                        1st
                        <br />
                        C.A
                      </th>
                      <th rowSpan={2}>
                        2nd
                        <br />
                        C.A
                      </th>
                      <th rowSpan={2}>
                        3rd
                        <br />
                        C.A
                      </th>
                      <th rowSpan={2}>EXAM</th>
                      <th rowSpan={2}>TOTAL</th>
                      <th rowSpan={2}>GRADE</th>
                      <th rowSpan={2}>
                        EFFECTIVE
                        <br />
                        DOMAIN
                      </th>
                      <th colSpan={5} style={{ fontSize: "11px" }}>
                        Rating
                      </th>
                    </tr>
                    <tr>
                      {[5, 4, 3, 2, 1].map((n) => (
                        <th key={n} style={{ fontSize: "11px" }}>
                          {n}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {Array.from({ length: totalRows }).map((_, i) => {
                      const isTotalRow = i === totalRows - 1;
                      const s = !isTotalRow ? subjects[i] : null;
                      const rc = rightCell(i);
                      return (
                        <tr key={i}>
                          {isTotalRow ? (
                            <>
                              <td className="left" style={{ fontWeight: 700 }}>
                                Total Score\Average
                              </td>
                              <td
                                colSpan={4}
                                style={{ fontWeight: 700, fontSize: "10px" }}
                              >
                                {subjects.length ? `Avg: ${average}%` : ""}
                              </td>
                              <td style={{ fontWeight: 800 }}>
                                {subjects.length ? r.totalScore || 0 : ""}
                              </td>
                              <td style={{ fontWeight: 800 }}>
                                {subjects.length ? overallGrade : ""}
                              </td>
                            </>
                          ) : (
                            <>
                              <td className="left" style={{ fontWeight: 600 }}>
                                {s?.subject}
                              </td>
                              <td>{s?.ca1}</td>
                              <td>{s?.ca2}</td>
                              <td>{s?.ca3}</td>
                              <td>{s?.exam}</td>
                              <td style={{ fontWeight: 800 }}>{s?.total}</td>
                              <td
                                style={{
                                  fontWeight: 800,
                                  color: s?.grade === "F" ? "#DC2626" : "#111",
                                }}
                              >
                                {s?.grade}
                              </td>
                            </>
                          )}

                          {rc.kind === "item" && (
                            <>
                              <td className="dom">{rc.label}</td>
                              {[5, 4, 3, 2, 1].map((n) => (
                                <td key={n}>
                                  {ratings[rc.ri] === n && (
                                    <div
                                      style={{
                                        display: "flex",
                                        justifyContent: "center",
                                      }}
                                    >
                                      <Tick />
                                    </div>
                                  )}
                                </td>
                              ))}
                            </>
                          )}
                          {rc.kind === "head" && (
                            <>
                              <td
                                className="dom"
                                style={{ fontSize: "7.5px", fontWeight: 700 }}
                              >
                                SKILLS (PSYCHOMOTOR)
                              </td>
                              {[5, 4, 3, 2, 1].map((n) => (
                                <td key={n} style={{ fontWeight: 700 }}>
                                  {n}
                                </td>
                              ))}
                            </>
                          )}
                          {rc.kind === "blank" && (
                            <>
                              <td />
                              <td />
                              <td />
                              <td />
                              <td />
                              <td />
                            </>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                {/* Summary lines */}
                <div style={{ marginTop: "12px", fontSize: "11px" }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "flex-end",
                      marginTop: "8px",
                    }}
                  >
                    <b style={{ whiteSpace: "nowrap" }}>
                      Total Number of Subjects Passed:
                    </b>
                    <span
                      style={{
                        flex: 1,
                        borderBottom: "1px solid #111",
                        marginLeft: "4px",
                        paddingLeft: "4px",
                        minHeight: "15px",
                        fontWeight: 700,
                      }}
                    >
                      {subjects.length ? passed : ""}
                    </span>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      gap: "22px",
                      marginTop: "8px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "flex-end",
                        flex: 1,
                      }}
                    >
                      <b>Result:</b>
                      <span
                        style={{
                          flex: 1,
                          borderBottom: "1px solid #111",
                          marginLeft: "4px",
                          paddingLeft: "4px",
                          minHeight: "15px",
                          fontWeight: 700,
                        }}
                      >
                        {resultText}
                      </span>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "flex-end",
                        flex: 1,
                      }}
                    >
                      <b style={{ whiteSpace: "nowrap" }}>Point Score:</b>
                      <span
                        style={{
                          flex: 1,
                          borderBottom: "1px solid #111",
                          marginLeft: "4px",
                          paddingLeft: "4px",
                          minHeight: "15px",
                          fontWeight: 700,
                        }}
                      >
                        {subjects.length ? pointScore : ""}
                      </span>
                    </div>
                  </div>

                  {[
                    {
                      label: "Class Teacher's Comment:",
                      text: getRemark(overallGrade),
                    },
                    {
                      label: "Head Teacher's Comment:",
                      text: getHeadRemark(overallGrade),
                    },
                  ].map((c) => (
                    <div
                      key={c.label}
                      style={{
                        display: "flex",
                        alignItems: "flex-end",
                        marginTop: "8px",
                      }}
                    >
                      <b style={{ whiteSpace: "nowrap" }}>{c.label}</b>
                      <span
                        style={{
                          flex: 1,
                          borderBottom: "1px solid #111",
                          marginLeft: "4px",
                          paddingLeft: "6px",
                          minHeight: "20px",
                          fontSize: "17px",
                          lineHeight: 1.1,
                          fontFamily: teacherFont,
                        }}
                      >
                        {subjects.length ? c.text : ""}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Grade note + Head Teacher signature */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-end",
                    marginTop: "14px",
                    gap: "20px",
                  }}
                >
                  <div style={{ fontSize: "10px", lineHeight: 1.45 }}>
                    <div style={{ fontWeight: 700 }}>NOTE:-</div>
                    <div style={{ fontWeight: 700 }}>
                      Grade Points Equipment
                    </div>
                    {[
                      ["A", "70% and above", 5],
                      ["B", "60% - 69%", 4],
                      ["C", "50% - 59%", 3],
                      ["D", "45% - 49%", 2],
                      ["E", "40% - 44%", 1],
                      ["F", "0% - 39%", 0],
                    ].map(([g, range, p]) => (
                      <div key={g as string} style={{ display: "flex" }}>
                        <span style={{ width: "26px" }}>{g} =</span>
                        <span style={{ width: "100px" }}>{range}</span>
                        <span>{p}</span>
                      </div>
                    ))}
                  </div>
                  <div
                    style={{
                      width: "200px",
                      textAlign: "center",
                      paddingBottom: "4px",
                    }}
                  >
                    <div
                      style={{
                        borderBottom: "1px solid #111",
                        width: "100%",
                        marginBottom: "4px",
                      }}
                    />
                    <b style={{ fontSize: "11px" }}>Head Teacher</b>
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

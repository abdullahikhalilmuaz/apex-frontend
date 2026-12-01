"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

const API =
  process.env.NEXT_PUBLIC_API_URL || "https://apex-app-backend-server.onrender.com";

function parseInstructions(raw: string) {
  const text = (raw || "").trim();
  const result = { passage: "", topic: "", instructions: text };
  const passageMatch = text.match(
    /READING PASSAGE:\s*([\s\S]*?)(?:—|\s*Answer\s)/i,
  );
  if (passageMatch) {
    result.passage = passageMatch[1].trim();
    result.instructions = text
      .replace(/READING PASSAGE:[\s\S]*?(?:—|\s*Answer\s)/i, "Answer ")
      .trim();
  }
  const topicMatch = text.match(/TOPIC:\s*([^.]*)/i);
  if (topicMatch) {
    result.topic = topicMatch[1].trim();
    result.instructions = text.replace(/TOPIC:\s*[^.]*\.\s*/i, "").trim();
  }
  return result;
}

function essayLines(text: string): number {
  const t = text.toLowerCase();
  if (
    t.includes("composition") ||
    t.includes("write a letter") ||
    t.includes("write 6 sentences")
  )
    return 9;
  if (t.includes("draw")) return 7;
  if (
    t.includes("write five") ||
    t.includes("write six") ||
    t.includes("write 3 sentences")
  )
    return 5;
  if (t.length > 180) return 5;
  if (t.length > 100) return 3;
  return 2;
}

export default function PrintAllSubjects() {
  const params = useParams<{ className: string }>();
  const className = decodeURIComponent(params.className);

  const [exams, setExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/api/app/public-papers/all-exams`)
      .then((r) => r.json())
      .then((data) => {
        const filtered = (data || []).filter(
          (e: any) => e.class === className && e.status === "submitted",
        );
        filtered.sort((a: any, b: any) => a.subject.localeCompare(b.subject));
        setExams(filtered);
      })
      .finally(() => setLoading(false));
  }, [className]);

  if (loading)
    return (
      <div
        style={{
          padding: 40,
          color: "#fff",
          background: "#020617",
          minHeight: "100vh",
        }}
      >
        Loading papers...
      </div>
    );
  if (exams.length === 0)
    return (
      <div
        style={{
          padding: 40,
          color: "#fff",
          background: "#020617",
          minHeight: "100vh",
        }}
      >
        No submitted exams found for {className}.
      </div>
    );

  return (
    <>
      <style jsx global>{`
        @media print {
          html,
          body {
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            height: auto !important;
          }
          body * {
            visibility: hidden;
          }

          .print-container,
          .print-container * {
            visibility: visible;
          }
          .print-container {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 0;
            margin: 0;
            background: #ffffff !important;
          }

          /* Force the wrapper to full width */
          .paper-wrap {
            padding: 0 !important;
            margin: 0 !important;
            background: #ffffff !important;
            display: block !important;
          }

          /* Force the paper itself to fill the page and remove scaling */
          .paper-print {
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important; /* Remove padding if you want it even bigger */
            box-shadow: none !important;
            border: none !important;
          }

          .no-print {
            display: none !important;
          }
          nextjs-portal {
            display: none !important;
          }

          /* Reduce page margin to maximize paper usage */
          @page {
            margin: 10mm;
          }

          .page-break {
            page-break-after: always;
            break-after: page;
          }
        }
      `}</style>

      {/* The dark background only shows on screen, not when printing */}
      <div
        style={{
          background: "#1a1a1a",
          minHeight: "100vh",
          //   padding: "24px 12px 100px",
        }}
        className="print-container"
      >
        {exams.map((exam, index) => {
          const { passage, topic, instructions } = parseInstructions(
            exam.instructions,
          );

          return (
            <div
              key={exam._id}
              className={`paper-wrap ${index !== exams.length - 1 ? "page-break" : ""}`}
              style={{ marginBottom: "40px" }}
            >
              <div style={S.paper}>
                {/* HEADER */}
                <div style={S.header}>
                  <div style={S.schoolName}>APEX GLOBAL ACADEMY</div>
                  <div style={S.subHeader}>
                    {exam.term} TERM EXAMINATION · {exam.session}
                  </div>
                </div>
                <div style={S.headerRule} />

                {/* META */}
                <div style={S.metaRow}>
                  <div>
                    <b>Class:</b> {exam.class}
                  </div>
                  <div>
                    <b>Subject:</b> {exam.subject}
                  </div>
                  <div>
                    <b>Time:</b> {exam.duration}
                  </div>
                  <div>
                    <b>Marks:</b> 40
                  </div>
                </div>
                <div style={S.nameRow}>
                  <span>
                    Name: <span style={S.fillLine} />
                  </span>
                  <span>
                    Date: <span style={S.shortLine} />
                  </span>
                </div>

                {topic && (
                  <div style={S.topicBox}>
                    <b>Topic:</b> {topic}
                  </div>
                )}
                {instructions && (
                  <div style={S.instrBox}>
                    <b>Instructions:</b> {instructions}
                  </div>
                )}

                {passage && (
                  <div style={S.passageBox}>
                    <div style={S.passageLabel}>READING PASSAGE</div>
                    <div style={S.passageText}>{passage}</div>
                  </div>
                )}

                {/* SECTION A: Reverted to single column (normal flow) */}
                {exam.objectives?.length > 0 && (
                  <>
                    <div style={S.sectionBar}>SECTION A — OBJECTIVES</div>
                    {exam.objectives.map((o: any) => (
                      <div key={o.number} style={S.question}>
                        <div style={S.qText}>
                          <b>{o.number}.</b> {o.text}
                        </div>
                        <div style={S.optionsInline}>
                          {o.options.map((opt: string, i: number) => (
                            <span key={i} style={S.option}>
                              <span style={S.optTick}>☐</span>
                              <b>{String.fromCharCode(97 + i)})</b> {opt}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </>
                )}

                {/* SECTION B: Forced to new page */}
                {exam.essays?.length > 0 && (
                  <>
                    <div style={S.sectionBar}>SECTION B — THEORY</div>
                    {exam.essays.map((e: any) => (
                      <div key={e.number} style={S.question}>
                        <div style={S.qTextEssay}>
                          <b>{e.number}.</b> {e.text}
                          {e.marks ? "" : null}
                        </div>
                        <div>
                          {Array.from({ length: essayLines(e.text) }).map(
                            (_, i) => (
                              <div key={i} style={S.answerLine} />
                            ),
                          )}
                        </div>
                      </div>
                    ))}
                  </>
                )}
                <div style={S.footerRule} />
                <div style={S.footer}>— End of Examination —</div>
              </div>
            </div>
          );
        })}

        <button
          className="no-print"
          onClick={() => window.print()}
          style={S.printBtn}
        >
          🖨 Print All / Save as PDF
        </button>
      </div>
    </>
  );
}

const S: Record<string, React.CSSProperties> = {
  paper: {
    background: "#ffffff",
    color: "#000000",
    width: "100%",
    maxWidth: "780px",
    padding: "24px 28px",
    margin: "0 auto",
    fontFamily: "Georgia, 'Times New Roman', serif",
    fontSize: "12px",
    lineHeight: 1.35,
    // boxShadow: "0 8px 30px rgba(0,0,0,0.5)",
  },
  header: { textAlign: "center" },
  schoolName: { fontSize: "17px", fontWeight: 700, letterSpacing: "1.5px" },
  subHeader: {
    fontSize: "11px",
    marginTop: "2px",
    letterSpacing: "1px",
    textTransform: "uppercase",
  },
  headerRule: {
    borderTop: "2px solid #000",
    borderBottom: "1px solid #000",
    height: "3px",
    margin: "8px 0 10px",
  },
  metaRow: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "11.5px",
    marginBottom: "3px",
    flexWrap: "wrap",
    gap: "8px",
  },
  nameRow: {
    display: "flex",
    gap: "20px",
    marginTop: "8px",
    marginBottom: "12px",
    fontSize: "11.5px",
    alignItems: "flex-end",
  },
  fillLine: {
    display: "inline-block",
    borderBottom: "1px solid #000",
    width: "220px",
    height: "11px",
    marginLeft: "4px",
  },
  shortLine: {
    display: "inline-block",
    borderBottom: "1px solid #000",
    width: "100px",
    height: "11px",
    marginLeft: "4px",
  },
  topicBox: {
    border: "1px solid #000",
    padding: "4px 8px",
    marginBottom: "6px",
    fontSize: "11.5px",
    fontStyle: "italic",
  },
  instrBox: {
    border: "1px solid #000",
    padding: "5px 10px",
    marginBottom: "10px",
    fontSize: "11px",
  },
  passageBox: {
    border: "1px solid #000",
    padding: "10px 14px",
    marginBottom: "14px",
    background: "#fafafa",
  },
  passageLabel: {
    fontSize: "10px",
    fontWeight: 700,
    letterSpacing: "1.2px",
    marginBottom: "4px",
    textTransform: "uppercase",
  },
  passageText: { fontStyle: "italic", fontSize: "11.5px", lineHeight: 1.5 },
  sectionBar: {
    borderTop: "1.5px solid #000",
    borderBottom: "1px solid #000",
    padding: "4px 0",
    marginTop: "14px",
    marginBottom: "10px",
    fontWeight: 700,
    fontSize: "11.5px",
    letterSpacing: "1.2px",
    textAlign: "center",
  },
  // sectionBarNewPage: {
  //   borderTop: "1.5px solid #000",
  //   borderBottom: "1px solid #000",
  //   padding: "4px 0",
  //   marginTop: "14px",
  //   marginBottom: "12px",
  //   fontWeight: 700,
  //   fontSize: "11.5px",
  //   letterSpacing: "1.2px",
  //   textAlign: "center",
  //   pageBreakBefore: "always",
  //   breakBefore: "page",
  // },
  question: { marginBottom: "8px", pageBreakInside: "avoid" },
  qText: { marginBottom: "2px", fontSize: "11.5px" },
  qTextEssay: { marginBottom: "3px", fontSize: "12px" },
  marks: { fontSize: "10px", fontStyle: "italic", color: "#333" },
  optionsInline: {
    display: "flex",
    flexWrap: "wrap",
    gap: "2px 12px",
    marginLeft: "14px",
    fontSize: "11px",
    marginBottom: "2px",
  },
  option: {
    display: "inline-flex",
    alignItems: "center",
    gap: "3px",
    whiteSpace: "nowrap",
  },
  optTick: { fontSize: "11.5px", marginRight: "1px" },
  answerLine: {
    borderBottom: "1px dotted #888",
    height: "20px",
    marginBottom: "1px",
  },
  footerRule: {
    borderTop: "1px solid #000",
    marginTop: "16px",
    marginBottom: "5px",
  },
  footer: {
    textAlign: "center",
    fontStyle: "italic",
    fontSize: "10px",
    letterSpacing: "1px",
  },
  printBtn: {
    position: "fixed",
    bottom: "24px",
    right: "24px",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "999px",
    padding: "12px 22px",
    fontSize: "14px",
    fontWeight: 700,
    cursor: "pointer",
    boxShadow: "0 6px 20px rgba(0,0,0,0.4)",
    fontFamily: "system-ui",
  },
};

"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

type Objective = {
  number: number;
  text: string;
  options: string[];
  correct?: string;
};
type Essay = { number: number; text: string; marks?: number };
type Exam = {
  _id: string;
  class: string;
  subject: string;
  term: string;
  session: string;
  duration: string;
  totalMarks: number;
  instructions: string;
  objectives: Objective[];
  essays: Essay[];
};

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

export default function ExamPaper() {
  const params = useParams<{ examId: string }>();
  const [exam, setExam] = useState<Exam | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch(`${API}/api/app/public-papers/exam/${params.examId}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setExam)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [params.examId]);

  if (loading) return <Loader />;
  if (error || !exam) return <NotFound />;

  const { passage, topic, instructions } = parseInstructions(exam.instructions);

  return (
    <>
      <style jsx global>{`
        @media print {
          html,
          body {
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
            height: auto !important;
            min-height: 0 !important;
            overflow: visible !important;
          }
          body * {
            visibility: hidden;
          }
          #exam-paper,
          #exam-paper * {
            visibility: visible;
          }
          #exam-paper {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 0;
            margin: 0;
            box-shadow: none !important;
            border: none !important;
            min-height: 0 !important;
          }
          .paper-wrap {
            padding: 0 !important;
            margin: 0 !important;
            min-height: 0 !important;
            height: auto !important;
            background: #fff !important;
            display: block !important;
          }
          .no-print {
            display: none !important;
          }
          nextjs-portal {
            display: none !important;
          }
          #__next-build-indicator,
          [data-nextjs-toast] {
            display: none !important;
          }
          @page {
            margin: 12mm;
          }
        }
      `}</style>

      <div className="paper-wrap" style={S.pageWrap}>
        <div id="exam-paper" style={S.paper}>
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
              <b>Marks:</b> {exam.totalMarks}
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

          {/* SECTION A */}
          {exam.objectives?.length > 0 && (
            <>
              <div style={S.sectionBar}>SECTION A — OBJECTIVES</div>
              {exam.objectives.map((o) => (
                <div key={o.number} style={S.question}>
                  <div style={S.qText}>
                    <b>{o.number}.</b> {o.text}
                  </div>
                  <div style={S.optionsInline}>
                    {o.options.map((opt, i) => (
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

          {/* SECTION B */}
          {exam.essays?.length > 0 && (
            <>
              <div style={S.sectionBar}>SECTION B — THEORY</div>
              {exam.essays.map((e) => {
                const lines = essayLines(e.text);
                return (
                  <div key={e.number} style={S.question}>
                    <div style={S.qText}>
                      <b>{e.number}.</b> {e.text}
                      {e.marks ? (
                        <span style={S.marks}> ({e.marks} marks)</span>
                      ) : null}
                    </div>
                    <div>
                      {Array.from({ length: lines }).map((_, i) => (
                        <div key={i} style={S.answerLine} />
                      ))}
                    </div>
                  </div>
                );
              })}
            </>
          )}

          <div style={S.footerRule} />
          <div style={S.footer}>— End of Examination —</div>
        </div>

        <button
          className="no-print"
          onClick={() => window.print()}
          style={S.printBtn}
        >
          🖨 Print / Save as PDF
        </button>
      </div>
    </>
  );
}

function Loader() {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#020617",
        color: "#fff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      Loading…
    </div>
  );
}

function NotFound() {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#020617",
        color: "#fff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      Exam not found
    </div>
  );
}

const S: Record<string, React.CSSProperties> = {
  pageWrap: {
    background: "#1a1a1a",
    minHeight: "100vh",
    padding: "24px 12px 100px",
    display: "flex",
    justifyContent: "center",
  },
  paper: {
    background: "#ffffff",
    color: "#000",
    width: "100%",
    maxWidth: "780px",
    padding: "22px 26px",
    fontFamily: "Georgia, 'Times New Roman', serif",
    fontSize: "11.5px",
    lineHeight: 1.28,
    boxShadow: "0 8px 30px rgba(0,0,0,0.5)",
  },

  header: { textAlign: "center" },
  schoolName: { fontSize: "16px", fontWeight: 700, letterSpacing: "1.5px" },
  subHeader: {
    fontSize: "10.5px",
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
    fontSize: "11px",
    marginBottom: "2px",
    flexWrap: "wrap",
    gap: "8px",
  },

  nameRow: {
    display: "flex",
    gap: "20px",
    marginTop: "8px",
    marginBottom: "10px",
    fontSize: "11px",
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
    fontSize: "11px",
    fontStyle: "italic",
  },
  instrBox: {
    border: "1px solid #000",
    padding: "4px 8px",
    marginBottom: "10px",
    fontSize: "10.5px",
  },

  passageBox: {
    border: "1px solid #000",
    padding: "8px 12px",
    marginBottom: "12px",
    background: "#fafafa",
  },
  passageLabel: {
    fontSize: "9.5px",
    fontWeight: 700,
    letterSpacing: "1.2px",
    marginBottom: "3px",
    textTransform: "uppercase",
  },
  passageText: { fontStyle: "italic", fontSize: "11px", lineHeight: 1.45 },

  sectionBar: {
    borderTop: "1.5px solid #000",
    borderBottom: "1px solid #000",
    padding: "3px 0",
    marginTop: "12px",
    marginBottom: "8px",
    fontWeight: 700,
    fontSize: "11px",
    letterSpacing: "1.2px",
    textAlign: "center",
  },

  question: { marginBottom: "8px", pageBreakInside: "avoid" },
  qText: { marginBottom: "2px", fontSize: "11.5px" },
  marks: { fontSize: "10px", fontStyle: "italic", color: "#333" },

  optionsInline: {
    display: "flex",
    flexWrap: "wrap",
    gap: "2px 14px",
    marginLeft: "16px",
    fontSize: "11px",
    marginBottom: "2px",
  },
  option: {
    display: "inline-flex",
    alignItems: "center",
    gap: "4px",
    whiteSpace: "nowrap",
  },
  optTick: { fontSize: "12px", marginRight: "2px" },

  answerLine: {
    borderBottom: "1px dotted #888",
    height: "18px",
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

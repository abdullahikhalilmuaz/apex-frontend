"use client";
import { useEffect, useState } from "react";

const API =
  process.env.NEXT_PUBLIC_API_URL || "https://apex-app-backend-server.onrender.com";

const CLASS_ORDER = [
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

export default function PapersPage() {
  const [exams, setExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/api/app/public-papers/all-exams`)
      .then((r) => r.json())
      .then((data) =>
        setExams((data || []).filter((e: any) => e.status === "submitted")),
      )
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Center>Loading…</Center>;

  return (
    <div style={S.page}>
      <div style={S.wrap}>
        <p style={S.crumb}>Apex Global Academy</p>
        <h1 style={S.h1}>Exam Papers</h1>

        {CLASS_ORDER.map((cls) => {
          const list = exams.filter((e) => e.class === cls);
          if (list.length === 0) return null;
          return (
            <div key={cls} style={{ marginBottom: "28px" }}>
              {/* REMOVED THE DUPLICATE H2 HERE */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "10px",
                }}
              >
                <h2 style={S.classTitle}>{cls}</h2>
                <a
                  href={`/papers/print/${cls}`}
                  target="_blank"
                  style={{
                    fontSize: "12px",
                    color: "#60a5fa",
                    textDecoration: "underline",
                    fontWeight: 600,
                  }}
                >
                  🖨 Print All Subjects
                </a>
              </div>
              {list.map((e) => (
                <a key={e._id} href={`/papers/${e._id}`} style={S.paper}>
                  <div>
                    <div style={S.subject}>{e.subject}</div>
                    <div style={S.counts}>
                      {e.objectives?.length || 0} objectives ·{" "}
                      {e.essays?.length || 0} essays
                    </div>
                  </div>
                  <span style={S.open}>Open →</span>
                </a>
              ))}
            </div>
          );
        })}

        {exams.length === 0 && <div style={S.empty}>No exams found.</div>}
      </div>
    </div>
  );
}

function Center({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#020617",
        color: "#fff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "system-ui",
      }}
    >
      {children}
    </div>
  );
}

const S: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    background: "#020617",
    color: "#fff",
    padding: "32px 16px",
    fontFamily: "system-ui",
  },
  wrap: { maxWidth: "760px", margin: "0 auto" },
  crumb: {
    color: "#60a5fa",
    fontSize: "11px",
    letterSpacing: "2px",
    textTransform: "uppercase",
    marginBottom: "6px",
  },
  h1: { fontSize: "28px", fontWeight: 700, marginBottom: "24px" },
  classTitle: {
    fontSize: "15px",
    fontWeight: 700,
    color: "#e2e8f0",
    marginBottom: "10px",
  },
  paper: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    background: "#0f172a",
    padding: "14px 18px",
    borderRadius: "10px",
    marginBottom: "8px",
    textDecoration: "none",
    color: "#fff",
    border: "1px solid #1e293b",
  },
  subject: { fontWeight: 600, fontSize: "15px" },
  counts: { fontSize: "11px", color: "#64748b", marginTop: "2px" },
  open: { color: "#60a5fa", fontSize: "13px", fontWeight: 600 },
  empty: {
    background: "#0f172a",
    padding: "24px",
    borderRadius: "12px",
    textAlign: "center",
    color: "#94a3b8",
  },
};

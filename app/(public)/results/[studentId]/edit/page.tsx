"use client";
import { useEffect, useState, Suspense } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";

const API =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://apex-app-backend-server.onrender.com";

const PRIMARY_SUBJECTS = [
  "English Studies",
  "Mathematics",
  "Basic Science",
  "Computer Studies",
  "Physical and Health Education",
  "Social Studies",
  "Civic Education",
  "Islamic Religion Studies",
  "Agricultural Science",
  "Hausa",
  "Arabic",
  "Cultural and Creative Arts",
  "Verbal Reasoning",
  "Quantitative Reasoning",
  "Handwriting",
];
const NURSERY_2_SUBJECTS = [
  "English",
  "Maths",
  "Computer",
  "Basic Science",
  "Phonics",
  "Rhymes",
  "P.H.E",
  "CCA",
  "Social habits",
  "Dictation",
];
const NURSERY_1_SUBJECTS = [
  "English",
  "Maths",
  "Computer",
  "Basic Science",
  "Phonics",
  "P.H.E",
  "CCA",
  "Social habits",
];

function EditResultContent() {
  const { studentId } = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const term = searchParams.get("term") || "First";
  const session = searchParams.get("session") || "2026/2027";
  const className = searchParams.get("class") || "Primary 1";

  const [scores, setScores] = useState<Record<string, any>>({});
  const [timesPresent, setTimesPresent] = useState<string | number>("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  let activeSubjects = PRIMARY_SUBJECTS;
  if (className === "Nursery 2") activeSubjects = NURSERY_2_SUBJECTS;
  else if (className === "Nursery 1" || className === "Pre-Nursery")
    activeSubjects = NURSERY_1_SUBJECTS;

  useEffect(() => {
    fetch(
      `${API}/api/app/public-papers/results/student/${studentId}?term=${term}&session=${session}`,
    )
      .then((res) => res.json())
      .then((data) => {
        const initialScores: Record<string, any> = {};
        activeSubjects.forEach((sub) => {
          const existing = data.subjects?.find((s: any) => s.subject === sub);
          initialScores[sub] = {
            ca1: existing?.ca1 || "",
            ca2: existing?.ca2 || "",
            ca3: existing?.ca3 || "",
            exam: existing?.exam || "",
          };
        });
        setScores(initialScores);

        if (data.attendanceSummary) {
          setTimesPresent(data.attendanceSummary.present || "");
        }
      })
      .finally(() => setLoading(false));
  }, [studentId, term, session, className]);

  const handleChange = (subject: string, field: string, value: string) => {
    const num = parseInt(value) || 0;
    setScores((prev) => ({
      ...prev,
      [subject]: { ...prev[subject], [field]: num },
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    const subjectsArray = activeSubjects
      .map((sub) => ({
        subject: sub,
        ca1: scores[sub]?.ca1 || 0,
        ca2: scores[sub]?.ca2 || 0,
        ca3: scores[sub]?.ca3 || 0,
        exam: scores[sub]?.exam || 0,
      }))
      .filter((s) => s.ca1 > 0 || s.ca2 > 0 || s.ca3 > 0 || s.exam > 0);

    try {
      const res = await fetch(`${API}/api/app/public-papers/results/update`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId,
          class: className,
          term,
          session,
          subjects: subjectsArray,
          timesPresent, // Sending ONLY times present
        }),
      });
      if (!res.ok) throw new Error("Failed to save");
      alert("Result saved successfully and positions recalculated!");
      router.push("/results");
      router.refresh();
    } catch (err) {
      alert("Error saving result.");
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return (
      <div
        style={{
          color: "#fff",
          padding: 50,
          background: "#020617",
          height: "100vh",
        }}
      >
        Loading...
      </div>
    );

  return (
    <>
      <style jsx global>{`
        input[type="number"]::-webkit-outer-spin-button,
        input[type="number"]::-webkit-inner-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
        input[type="number"] {
          -moz-appearance: textfield;
          appearance: textfield;
        }
        .edit-table-scroll {
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: thin;
          scrollbar-color: rgba(255, 255, 255, 0.25) transparent;
        }
        .edit-table-scroll::-webkit-scrollbar {
          height: 6px;
        }
        .edit-table-scroll::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.25);
          border-radius: 999px;
        }
      `}</style>

      <div
        style={{
          background: "#020617",
          minHeight: "100vh",
          padding: "24px",
          color: "#fff",
        }}
      >
        <div
          style={{
            maxWidth: "800px",
            margin: "0 auto",
            background: "#0f172a",
            padding: "30px",
            borderRadius: "12px",
            boxShadow: "0 20px 40px rgba(0,0,0,0.5)",
          }}
        >
          <h1 style={{ marginBottom: "10px", fontSize: "24px" }}>
            Edit Results
          </h1>
          <p
            style={{
              color: "#94a3b8",
              marginBottom: "30px",
              background: "#1e293b",
              display: "inline-block",
              padding: "4px 12px",
              borderRadius: "20px",
              fontSize: "13px",
            }}
          >
            {className} | {term} Term | {session}
          </p>

          {/* ONLY TIMES PRESENT HERE */}
          <div
            style={{
              display: "flex",
              gap: "16px",
              marginBottom: "24px",
              background: "#0f172a",
              padding: "16px",
              borderRadius: "12px",
              border: "1px solid #1e293b",
            }}
          >
            <div style={{ flex: 1 }}>
              <label
                style={{
                  display: "block",
                  color: "#94a3b8",
                  fontSize: "13px",
                  marginBottom: "8px",
                  fontWeight: "bold",
                }}
              >
                No. of Times Present
              </label>
              <input
                type="number"
                value={timesPresent}
                onChange={(e) => setTimesPresent(e.target.value)}
                placeholder="e.g. 115"
                style={{
                  width: "100%",
                  height: "52px",
                  padding: "12px 8px",
                  borderRadius: "10px",
                  background: "#020617",
                  border: "1px solid #334155",
                  color: "#fff",
                  textAlign: "center",
                  outline: "none",
                  fontSize: "17px",
                  fontWeight: 700,
                }}
              />
            </div>
          </div>

          <div className="edit-table-scroll">
            <table
              style={{
                width: "100%",
                minWidth: "560px",
                borderCollapse: "collapse",
                fontSize: "14px",
              }}
            >
              <thead>
                <tr
                  style={{
                    borderBottom: "2px solid #334155",
                    color: "#94a3b8",
                    textAlign: "left",
                  }}
                >
                  <th style={{ padding: "12px 10px" }}>Subject</th>
                  <th style={{ padding: "12px 10px", width: "92px" }}>
                    CA1 (20)
                  </th>
                  <th style={{ padding: "12px 10px", width: "92px" }}>
                    CA2 (20)
                  </th>
                  <th style={{ padding: "12px 10px", width: "92px" }}>
                    CA3 (20)
                  </th>
                  <th style={{ padding: "12px 10px", width: "92px" }}>
                    Exam (40)
                  </th>
                </tr>
              </thead>
              <tbody>
                {activeSubjects.map((sub) => (
                  <tr key={sub} style={{ borderBottom: "1px solid #1e293b" }}>
                    <td
                      style={{
                        padding: "10px",
                        fontWeight: 600,
                        color: "#e2e8f0",
                      }}
                    >
                      {sub}
                    </td>
                    {["ca1", "ca2", "ca3", "exam"].map((field) => (
                      <td key={field} style={{ padding: "6px 6px" }}>
                        <input
                          type="number"
                          value={scores[sub]?.[field] || ""}
                          onChange={(e) =>
                            handleChange(sub, field, e.target.value)
                          }
                          style={{
                            width: "100%",
                            height: "52px",
                            padding: "12px 8px",
                            borderRadius: "10px",
                            background: "#020617",
                            border: "1px solid #334155",
                            color: "#fff",
                            textAlign: "center",
                            outline: "none",
                            fontSize: "17px",
                            fontWeight: 700,
                          }}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ display: "flex", gap: "10px", marginTop: "30px" }}>
            <button
              onClick={() => router.back()}
              style={{
                flex: 1,
                padding: "14px",
                background: "#334155",
                color: "#fff",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: "bold",
                fontSize: "15px",
              }}
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              style={{
                flex: 2,
                padding: "14px",
                background: "#10b981",
                color: "#fff",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: "bold",
                fontSize: "15px",
              }}
            >
              {saving ? "Saving..." : "Save & Recalculate Positions"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

export default function EditResult() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <EditResultContent />
    </Suspense>
  );
}
"use client";

import { useEmployeeContext } from "@/hooks/use-employee-context";

const modeColors: Record<string, string> = {
  Push: "var(--green)",
  Cruise: "var(--amber)",
  Protect: "var(--coral)",
};

export function Topbar({ title }: { title: string }) {
  const { employee, setEmployeeId, allEmployees } = useEmployeeContext();

  return (
    <header
      style={{
        height: 56,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 24px",
        borderBottom: "1px solid var(--border)",
        background: "var(--bg2)",
        flexShrink: 0,
      }}
    >
      <h1 style={{ fontSize: 15, fontWeight: 600, color: "var(--text)" }}>{title}</h1>

      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ fontSize: 12, color: "var(--text2)" }}>Viewing as:</span>
        <select
          value={employee.id}
          onChange={(e) => setEmployeeId(e.target.value)}
          style={{
            background: "var(--surface)",
            color: "var(--text)",
            border: "1px solid var(--border2)",
            borderRadius: 6,
            padding: "5px 10px",
            fontSize: 13,
            cursor: "pointer",
            outline: "none",
          }}
        >
          {allEmployees.map((emp) => (
            <option key={emp.id} value={emp.id}>
              {emp.avatarInitials} {emp.name} · {emp.department}
            </option>
          ))}
        </select>
      </div>
    </header>
  );
}

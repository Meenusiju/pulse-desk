"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: "◈" },
  { href: "/activity", label: "Activity", icon: "◉" },
  { href: "/challenges", label: "Challenges", icon: "◆" },
  { href: "/coach", label: "AI Coach", icon: "✦" },
  { href: "/hr-intelligence", label: "HR Intel", icon: "◎" },
  { href: "/docs", label: "Docs", icon: "◻" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      style={{
        width: 220,
        minWidth: 220,
        background: "var(--bg2)",
        borderRight: "1px solid var(--border)",
        display: "flex",
        flexDirection: "column",
        padding: "24px 0",
      }}
    >
      {/* Logo */}
      <div style={{ padding: "0 20px 24px", borderBottom: "1px solid var(--border)" }}>
        <div style={{ color: "var(--green)", fontWeight: 700, fontSize: 18, letterSpacing: "-0.5px" }}>
          ✦ PulseDesk
        </div>
        <div style={{ color: "var(--text2)", fontSize: 11, marginTop: 2 }}>Wellness OS</div>
      </div>

      {/* Nav */}
      <nav style={{ padding: "16px 12px", flex: 1 }}>
        {navItems.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "10px 12px",
                borderRadius: 8,
                marginBottom: 4,
                color: active ? "var(--green)" : "var(--text2)",
                background: active ? "var(--green-glow)" : "transparent",
                textDecoration: "none",
                fontSize: 13,
                fontWeight: active ? 600 : 400,
                transition: "all 0.15s",
              }}
            >
              <span style={{ fontSize: 16 }}>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div style={{ padding: "16px 20px", borderTop: "1px solid var(--border)", fontSize: 11, color: "var(--text3)" }}>
        PulseDesk v1.0 · Demo
      </div>
    </aside>
  );
}

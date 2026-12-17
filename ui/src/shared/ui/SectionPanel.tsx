import type { ReactNode } from "react";

interface SectionPanelProps {
  readonly title: string;
  readonly subtitle?: string;
  readonly children: ReactNode;
}

export function SectionPanel({ title, subtitle, children }: SectionPanelProps) {
  return (
    <section
      style={{
        border: "1px solid #d0d7de",
        borderRadius: "8px",
        padding: "16px",
        backgroundColor: "#ffffff",
      }}
    >
      <div style={{ marginBottom: "12px" }}>
        <h2 style={{ margin: 0, fontSize: "1.1rem" }}>{title}</h2>
        {subtitle ? (
          <p style={{ margin: "4px 0 0", color: "#57606a", fontSize: "0.9rem" }}>
            {subtitle}
          </p>
        ) : null}
      </div>
      {children}
    </section>
  );
}

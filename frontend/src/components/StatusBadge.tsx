"use client";

const STATUS_MAP: Record<string, { bg: string; text: string; label: string }> = {
  Pendente: { bg: "bg-amber-100", text: "text-amber-800", label: "Pendente" },
  "Em Pesagem": { bg: "bg-cyan-100", text: "text-cyan-800", label: "Em Pesagem" },
  Quarentena: { bg: "bg-rose-100", text: "text-rose-800", label: "Quarentena" },
  Concluído: { bg: "bg-emerald-100", text: "text-emerald-800", label: "Concluído" },
  Aprovado: { bg: "bg-emerald-100", text: "text-emerald-800", label: "Aprovado" },
  "Aprovado com Restrição": { bg: "bg-amber-100", text: "text-amber-800", label: "Com Restrição" },
  "Aprovado com Desvio": { bg: "bg-blue-100", text: "text-blue-800", label: "Desvio Liberado" },
  Reprovado: { bg: "bg-red-100", text: "text-red-800", label: "Reprovado" },
  Recusado: { bg: "bg-red-100", text: "text-red-800", label: "Recusado" },
};

export function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_MAP[status] || {
    bg: "bg-slate-100",
    text: "text-slate-700",
    label: status,
  };
  return (
    <span
      className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide ${cfg.bg} ${cfg.text}`}
    >
      {cfg.label}
    </span>
  );
}

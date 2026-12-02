/**
 * Selo de status de dado (auditoria 2026-12). Indica na interface quando um número
 * não tem base de cálculo verificada no repositório.
 */
export type DataStatus = "ilustrativo" | "pendente" | "proposta" | "implantacao" | "amostra" | "estimativa";

const LABELS: Record<DataStatus, string> = {
  ilustrativo: "dado ilustrativo",
  pendente: "pendente de validação",
  proposta: "proposta inicial",
  implantacao: "sensores em implantação",
  amostra: "amostra ilustrativa",
  estimativa: "estimativa",
};

export function DataStatusBadge({
  status,
  title,
  className = "",
}: {
  status: DataStatus;
  title?: string;
  className?: string;
}) {
  return (
    <span
      title={title}
      className={`inline-flex items-center rounded border border-amber-500/40 bg-amber-500/10 px-1.5 py-px font-mono text-[9px] font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-400 whitespace-nowrap ${className}`}
    >
      {LABELS[status]}
    </span>
  );
}

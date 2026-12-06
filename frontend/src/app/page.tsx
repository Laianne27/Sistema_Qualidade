"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Building2,
  CalendarCheck,
  CalendarClock,
  DatabaseZap,
  Eye,
  FlaskConical,
  Scale,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  UserPlus,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { apiFetch, formatKg, formatPct } from "@/lib/api";

interface DashboardData {
  kpis: {
    total_fornecedores: number;
    cargas_hoje: number;
    total_analises: number;
    taxa_conformidade: number;
  };
  auditoria: {
    total_lotes: number;
    aprovados_primeira: number;
    desvio_liberado: number;
    retidos_quarentena: number;
    reprovados: number;
    taxa_geral: number;
  };
  umidade_semanal: { semana: string; media_umidade: number }[];
  status_distribuicao: { status: string; total: number }[];
  volume_semanal: { semana: string; volume_kg: number }[];
}

interface InternalUser {
  id: number;
  username: string;
  nome: string;
  perfil: string;
  ativo: boolean;
}

const STATUS_BAR_COLOR: Record<string, string> = {
  Aprovado: "bg-emerald-500",
  "Aprovado com Restrição": "bg-amber-500",
  "Aprovado com Desvio": "bg-sky-500",
  Quarentena: "bg-rose-500",
  Reprovado: "bg-red-500",
};

function formatToneladas(kg: number): string {
  const ton = kg / 1000;
  return `${new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 }).format(ton)} t`;
}

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [users, setUsers] = useState<InternalUser[]>([]);
  const [newUser, setNewUser] = useState({ username: "", nome: "", perfil: "Portaria", senha: "" });
  const [msg, setMsg] = useState("");
  const [seeding, setSeeding] = useState(false);

  const loadData = async () => {
    try {
      const d = await apiFetch<DashboardData>("/analytics/dashboard");
      setData(d);
      if (user?.perfil === "Administrador") {
        const u = await apiFetch<InternalUser[]>("/auth/users");
        setUsers(u);
      }
    } catch {
      // handled by auth redirect
    }
  };

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
      return;
    }
    if (user) {
      loadData();
    }
  }, [user, loading]);

  if (loading || !user) return null;

  const handleSeed = async () => {
    setSeeding(true);
    setMsg("");
    try {
      const res = await apiFetch<{ message: string }>("/analytics/seed", { method: "POST" });
      setMsg(res.message);
      await loadData();
    } catch (err: unknown) {
      setMsg(err instanceof Error ? err.message : "Erro ao popular banco.");
    } finally {
      setSeeding(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    try {
      await apiFetch("/auth/users", {
        method: "POST",
        body: JSON.stringify(newUser),
      });
      setNewUser({ username: "", nome: "", perfil: "Portaria", senha: "" });
      setMsg("Usuário criado com sucesso!");
      await loadData();
    } catch (err: unknown) {
      setMsg(err instanceof Error ? err.message : "Erro ao criar usuário.");
    }
  };

  const maxStatus = Math.max(...(data?.status_distribuicao.map((s) => s.total) || [1]), 1);
  const maxVol = Math.max(...(data?.volume_semanal.map((v) => v.volume_kg) || [1]), 1);
  const taxa = data?.kpis.taxa_conformidade ?? 100;
  const donutCirc = 2 * Math.PI * 38;
  const donutOffset = donutCirc - (Math.min(100, Math.max(0, taxa)) / 100) * donutCirc;

  const pipelineSteps = [
    { num: "01", title: "Fornecedores", desc: "Parceiros e frota", href: "/fornecedores", icon: Building2, roles: ["Administrador"] },
    { num: "02", title: "Agendamento", desc: "Vagas na doca", href: "/agendamentos", icon: CalendarClock, roles: ["Administrador", "Portaria", "Fornecedor"] },
    { num: "03", title: "Fila & Portaria", desc: "Triagem diária", href: "/janelas", icon: Eye, roles: ["Administrador", "Portaria", "Laboratório", "Fornecedor"] },
    { num: "04", title: "Balança", desc: "Bruto e tara", href: "/pesagem", icon: Scale, roles: ["Administrador", "Portaria"] },
    { num: "05", title: "Laboratório", desc: "MAPA / ANVISA", href: "/analises", icon: FlaskConical, roles: ["Administrador", "Laboratório"] },
    { num: "06", title: "Quarentena", desc: "Desvio comercial", href: "/quarentena", icon: ShieldAlert, roles: ["Administrador"] },
  ].filter((s) => s.roles.includes(user.perfil));

  return (
    <div className="space-y-6">
      {/* Hero Banner Industrial Amigável */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-brand-950 to-slate-900 p-6 text-white shadow-md sm:p-7">
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-brand-500/15 blur-3xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div className="max-w-2xl">
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-brand-400/30 bg-brand-500/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-brand-300">
              Central de Operações • Recebimento de Insumos
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Olá, {user.nome.split(" ")[0]}!
            </h1>
            <p className="mt-1.5 text-sm text-slate-300">
              Acompanhe em tempo real a fila da portaria, pesagens da balança rodoviária, conformidade laboratorial e indicadores da planta.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {user.perfil !== "Laboratório" && (
              <Link
                href="/janelas"
                className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-400"
              >
                <Eye className="h-4 w-4" />
                Abrir Fila da Doca
              </Link>
            )}
            {user.perfil === "Administrador" && (
              <button
                onClick={handleSeed}
                disabled={seeding}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur transition hover:bg-white/20 disabled:opacity-50"
              >
                <DatabaseZap className="h-4 w-4 text-amber-300" />
                {seeding ? "Gerando 2026..." : "Popular 2026 (20 Fornecedores)"}
              </button>
            )}
          </div>
        </div>
      </section>

      {msg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          {msg}
        </div>
      )}

      {/* KPIs Industriais */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card relative overflow-hidden p-5">
          <div className="absolute inset-y-0 left-0 w-1 bg-brand-600" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Fornecedores
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-600/20 dark:text-brand-400">
              <Building2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white">
            {data?.kpis.total_fornecedores ?? "—"}
          </div>
          <div className="mt-1 text-xs text-slate-400">Parceiros ativos homologados</div>
        </div>

        <div className="card relative overflow-hidden p-5">
          <div className="absolute inset-y-0 left-0 w-1 bg-amber-500" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Cargas para Hoje
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
              <CalendarCheck className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white">
            {data?.kpis.cargas_hoje ?? "—"}
          </div>
          <div className="mt-1 text-xs text-slate-400">Capacidade diária: 15 vagas</div>
        </div>

        <div className="card relative overflow-hidden p-5">
          <div className="absolute inset-y-0 left-0 w-1 bg-sky-500" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Laudos Emitidos
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400">
              <FlaskConical className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white">
            {data?.kpis.total_analises !== undefined
              ? new Intl.NumberFormat("pt-BR").format(data.kpis.total_analises)
              : "—"}
          </div>
          <div className="mt-1 text-xs text-slate-400">Inspeções físico-químicas</div>
        </div>

        <div className="card relative overflow-hidden p-5">
          <div className="absolute inset-y-0 left-0 w-1 bg-emerald-500" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Taxa Conformidade
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400">
            {formatPct(data?.kpis.taxa_conformidade)}
          </div>
          <div className="mt-1 text-xs text-slate-400">Aderência MAPA / ANVISA</div>
        </div>
      </div>

      {/* Fluxo Operacional da Planta (Atalhos Amigáveis) */}
      <div className="card p-5">
        <div className="mb-3.5 flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
            Fluxo Operacional da Planta — Acesso Rápido
          </h2>
          <span className="text-xs text-slate-400">Clique em qualquer etapa para abrir</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          {pipelineSteps.map((step) => {
            const Icon = step.icon;
            return (
              <Link
                key={step.href}
                href={step.href}
                className="group flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 transition-all hover:border-brand-500/60 hover:bg-brand-50/50 dark:border-slate-800 dark:bg-slate-800/40 dark:hover:border-brand-500/50 dark:hover:bg-brand-950/30"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-brand-700 shadow-sm transition group-hover:bg-brand-600 group-hover:text-white dark:bg-slate-900 dark:text-brand-400">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold text-slate-400">ETAPA {step.num}</div>
                    <div className="truncate text-xs font-bold text-slate-900 dark:text-white">{step.title}</div>
                    <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">{step.desc}</div>
                  </div>
                </div>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-brand-600" />
              </Link>
            );
          })}
        </div>
      </div>

      {/* Gráficos BI */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Umidade Semanal com Linha Limite MAPA 14% */}
        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                <Activity className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                Umidade Média Semanal (%)
              </h2>
              <p className="text-xs text-slate-400">Referência ideal MAPA: até 14,0%</p>
            </div>
            <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:border-amber-800/60 dark:bg-amber-950/60 dark:text-amber-300">
              Limite 14,0%
            </span>
          </div>

          <div className="relative flex h-52 items-end gap-2 border-b border-slate-200 pb-2 pt-6 dark:border-slate-800">
            {/* Linha tracejada do limite MAPA (14 / 18 ≈ 77.7%) */}
            <div
              className="pointer-events-none absolute inset-x-0 border-t border-dashed border-amber-500/70"
              style={{ bottom: "78%" }}
            />
            {(data?.umidade_semanal || []).map((item) => {
              const h = Math.min(100, Math.max(18, (item.media_umidade / 18) * 100));
              const acima = item.media_umidade > 14.0;
              return (
                <div key={item.semana} className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                  <span className="text-[10px] font-semibold tabular-nums text-slate-500 dark:text-slate-400">
                    {item.media_umidade.toFixed(1).replace(".", ",")}
                  </span>
                  <div
                    className={`w-full rounded-t-lg transition-all group-hover:brightness-110 ${
                      acima
                        ? "bg-gradient-to-t from-amber-600 to-amber-400"
                        : "bg-gradient-to-t from-brand-700 to-brand-400"
                    }`}
                    style={{ height: `${h}%` }}
                    title={`Semana ${item.semana}: ${item.media_umidade.toFixed(1).replace(".", ",")}%`}
                  />
                  <span className="text-[10px] font-medium text-slate-400">{item.semana}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Distribuição de Status */}
        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                <BarChart3 className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                Classificação dos Lotes
              </h2>
              <p className="text-xs text-slate-400">Distribuição acumulada de qualidade</p>
            </div>
          </div>
          <div className="space-y-4 pt-2">
            {(data?.status_distribuicao || []).map((st) => (
              <div key={st.status}>
                <div className="mb-1.5 flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>{st.status}</span>
                  <span className="font-bold tabular-nums">
                    {new Intl.NumberFormat("pt-BR").format(st.total)} lotes
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all ${STATUS_BAR_COLOR[st.status] || "bg-brand-600"}`}
                    style={{ width: `${(st.total / maxStatus) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Volume Semanal em Toneladas + Donut de Auditoria */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Volume Semanal Programado (Toneladas)
              </h2>
              <p className="text-xs text-slate-400">Recebimento semanal consolidado em toneladas (t)</p>
            </div>
          </div>
          <div className="flex h-48 items-end gap-2 border-b border-slate-200 pb-2 pt-4 dark:border-slate-800">
            {(data?.volume_semanal || []).map((v) => {
              const h = Math.max(12, (v.volume_kg / maxVol) * 100);
              return (
                <div key={v.semana} className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                  <span className="hidden text-[9px] font-semibold tabular-nums text-slate-400 sm:inline">
                    {formatToneladas(v.volume_kg)}
                  </span>
                  <div
                    className="w-full rounded-t-lg bg-gradient-to-t from-sky-700 to-sky-400 transition-all group-hover:brightness-110"
                    style={{ height: `${h}%` }}
                    title={`Semana ${v.semana}: ${formatKg(v.volume_kg)} (${formatToneladas(v.volume_kg)})`}
                  />
                  <span className="text-[10px] font-medium text-slate-400">{v.semana}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Auditoria com Donut SVG */}
        <div className="card p-6">
          <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            Saúde da Qualidade
          </h2>
          <div className="mb-4 flex items-center gap-4">
            <div className="relative h-24 w-24 shrink-0">
              <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96">
                <circle
                  cx="48"
                  cy="48"
                  r="38"
                  strokeWidth="8"
                  fill="none"
                  className="stroke-slate-100 dark:stroke-slate-800"
                />
                <circle
                  cx="48"
                  cy="48"
                  r="38"
                  strokeWidth="8"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={donutCirc}
                  strokeDashoffset={donutOffset}
                  className="stroke-emerald-500 transition-all duration-700"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-base font-extrabold tabular-nums text-slate-900 dark:text-white">
                  {formatPct(taxa)}
                </span>
                <span className="text-[9px] font-semibold uppercase text-slate-400">Conforme</span>
              </div>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1">
              <div className="font-semibold text-slate-800 dark:text-slate-200">
                Auditoria Regulatória
              </div>
              <p>Índice consolidado de lotes aprovados dentro dos padrões da planta.</p>
            </div>
          </div>

          <dl className="space-y-2 text-xs border-t border-slate-200 pt-3 dark:border-slate-800">
            <div className="flex justify-between">
              <dt className="text-slate-500 dark:text-slate-400">Conformes de primeira</dt>
              <dd className="font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                {new Intl.NumberFormat("pt-BR").format(data?.auditoria.aprovados_primeira ?? 0)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500 dark:text-slate-400">Liberados sob desvio</dt>
              <dd className="font-bold tabular-nums text-sky-600 dark:text-sky-400">
                {new Intl.NumberFormat("pt-BR").format(data?.auditoria.desvio_liberado ?? 0)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500 dark:text-slate-400">Retidos em quarentena</dt>
              <dd className="font-bold tabular-nums text-rose-600 dark:text-rose-400">
                {new Intl.NumberFormat("pt-BR").format(data?.auditoria.retidos_quarentena ?? 0)}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Gestão de Usuários (Admin) */}
      {user.perfil === "Administrador" && (
        <div className="card p-6">
          <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <UserPlus className="h-4 w-4 text-brand-600 dark:text-brand-400" />
            Gestão de Usuários Internos (RBAC)
          </h2>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-sm">
                <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-400">
                  <tr>
                    <th className="px-3.5 py-2.5">Usuário</th>
                    <th className="px-3.5 py-2.5">Nome</th>
                    <th className="px-3.5 py-2.5">Perfil</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="px-3.5 py-2.5 font-mono text-xs">{u.username}</td>
                      <td className="px-3.5 py-2.5">{u.nome}</td>
                      <td className="px-3.5 py-2.5">
                        <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700 dark:bg-brand-600/20 dark:text-brand-400">
                          {u.perfil}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <form onSubmit={handleCreateUser} className="grid gap-3 sm:grid-cols-2">
              <input
                className="input-field"
                placeholder="Username (login)"
                value={newUser.username}
                onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                required
              />
              <input
                className="input-field"
                placeholder="Nome Completo"
                value={newUser.nome}
                onChange={(e) => setNewUser({ ...newUser, nome: e.target.value })}
                required
              />
              <select
                className="input-field"
                value={newUser.perfil}
                onChange={(e) => setNewUser({ ...newUser, perfil: e.target.value })}
              >
                <option value="Administrador">Administrador</option>
                <option value="Portaria">Portaria</option>
                <option value="Laboratório">Laboratório</option>
              </select>
              <input
                type="password"
                className="input-field"
                placeholder="Senha inicial"
                value={newUser.senha}
                onChange={(e) => setNewUser({ ...newUser, senha: e.target.value })}
                required
              />
              <button type="submit" className="btn-primary sm:col-span-2">
                Criar Usuário Interno
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

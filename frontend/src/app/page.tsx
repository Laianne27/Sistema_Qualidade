"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  BarChart3,
  Building2,
  CalendarCheck,
  DatabaseZap,
  FlaskConical,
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
  "Aprovado com Desvio": "bg-blue-500",
  Quarentena: "bg-rose-500",
  Reprovado: "bg-red-500",
};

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
      // handled by auth redirect if needed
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Painel Executivo & BI Analytics
          </h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Bem-vindo(a), <strong className="text-slate-700 dark:text-slate-200">{user.nome}</strong> • Perfil{" "}
            <span className="font-semibold text-brand-700 dark:text-brand-400">{user.perfil}</span>
          </p>
        </div>
        {user.perfil === "Administrador" && (
          <button onClick={handleSeed} disabled={seeding} className="btn-secondary">
            <DatabaseZap className="h-4 w-4 text-brand-600 dark:text-brand-400" />
            {seeding ? "Gerando 2026 inteiro..." : "Popular 2026 (20 Fornecedores)"}
          </button>
        )}
      </div>

      {msg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          {msg}
        </div>
      )}

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card group p-5 transition hover:border-brand-400/60">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Fornecedores
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-brand-600 dark:bg-blue-950/60 dark:text-brand-400">
              <Building2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {data?.kpis.total_fornecedores ?? "—"}
          </div>
          <div className="mt-1 text-xs text-slate-400">Parceiros ativos na base</div>
        </div>

        <div className="card group p-5 transition hover:border-amber-400/60">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Cargas para Hoje
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
              <CalendarCheck className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {data?.kpis.cargas_hoje ?? "—"}
          </div>
          <div className="mt-1 text-xs text-slate-400">Janelas programadas no dia</div>
        </div>

        <div className="card group p-5 transition hover:border-indigo-400/60">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Análises Efetuadas
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <FlaskConical className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {data?.kpis.total_analises ?? "—"}
          </div>
          <div className="mt-1 text-xs text-slate-400">Laudos físico-químicos</div>
        </div>

        <div className="card group p-5 transition hover:border-emerald-400/60">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Taxa Conformidade
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-extrabold tracking-tight text-emerald-600 dark:text-emerald-400">
            {formatPct(data?.kpis.taxa_conformidade)}
          </div>
          <div className="mt-1 text-xs text-slate-400">Lotes dentro dos limites MAPA</div>
        </div>
      </div>

      {/* Gráficos BI */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
              <Activity className="h-4 w-4 text-brand-600 dark:text-brand-400" />
              Umidade Média Semanal (%)
            </h2>
            <span className="text-xs text-slate-400">Últimas 12 semanas</span>
          </div>
          <div className="flex h-52 items-end gap-2 border-b border-slate-200 pb-2 pt-6 dark:border-slate-800">
            {(data?.umidade_semanal || []).map((item) => {
              const h = Math.min(100, Math.max(18, (item.media_umidade / 18) * 100));
              return (
                <div key={item.semana} className="group relative flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                  <span className="text-[10px] font-semibold text-slate-500 transition group-hover:text-brand-600 dark:text-slate-400 dark:group-hover:text-brand-400">
                    {item.media_umidade.toFixed(1).replace(".", ",")}
                  </span>
                  <div
                    className="w-full rounded-t-lg bg-gradient-to-t from-brand-700 to-brand-400 transition-all group-hover:brightness-110"
                    style={{ height: `${h}%` }}
                    title={`Semana ${item.semana}: ${item.media_umidade.toFixed(1).replace(".", ",")}%`}
                  />
                  <span className="text-[10px] font-medium text-slate-400">{item.semana}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
              <BarChart3 className="h-4 w-4 text-brand-600 dark:text-brand-400" />
              Distribuição de Status dos Lotes
            </h2>
            <span className="text-xs text-slate-400">Classificação regulatória</span>
          </div>
          <div className="space-y-4 pt-1">
            {(data?.status_distribuicao || []).map((st) => (
              <div key={st.status}>
                <div className="mb-1.5 flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>{st.status}</span>
                  <span className="font-semibold">{st.total} lotes</span>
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

      {/* Volume Semanal + Auditoria */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Programação de Volume Semanal (Kg)
            </h2>
            <span className="text-xs text-slate-400">Passe o mouse para ver o peso</span>
          </div>
          <div className="flex h-48 items-end gap-2 border-b border-slate-200 pb-2 pt-4 dark:border-slate-800">
            {(data?.volume_semanal || []).map((v) => {
              const h = Math.max(12, (v.volume_kg / maxVol) * 100);
              return (
                <div key={v.semana} className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                  <div
                    className="w-full rounded-t-lg bg-gradient-to-t from-emerald-600 to-emerald-400 transition-all group-hover:brightness-110"
                    style={{ height: `${h}%` }}
                    title={`Semana ${v.semana}: ${formatKg(v.volume_kg)}`}
                  />
                  <span className="text-[10px] font-medium text-slate-400">{v.semana}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card p-6">
          <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
            <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            Resumo de Auditoria
          </h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-500 dark:text-slate-400">Total analisado</dt>
              <dd className="font-semibold text-slate-900 dark:text-slate-100">{data?.auditoria.total_lotes ?? 0} lotes</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500 dark:text-slate-400">Conformes de primeira</dt>
              <dd className="font-semibold text-emerald-600 dark:text-emerald-400">{data?.auditoria.aprovados_primeira ?? 0}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500 dark:text-slate-400">Liberados sob desvio</dt>
              <dd className="font-semibold text-blue-600 dark:text-blue-400">{data?.auditoria.desvio_liberado ?? 0}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500 dark:text-slate-400">Retidos em quarentena</dt>
              <dd className="font-semibold text-rose-600 dark:text-rose-400">{data?.auditoria.retidos_quarentena ?? 0}</dd>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-3 dark:border-slate-800">
              <dt className="font-semibold text-slate-700 dark:text-slate-200">Taxa geral</dt>
              <dd className="text-base font-extrabold text-brand-700 dark:text-brand-400">
                {formatPct(data?.auditoria.taxa_geral)}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Gestão de Usuários (Apenas Admin) */}
      {user.perfil === "Administrador" && (
        <div className="card p-6">
          <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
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

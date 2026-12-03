"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  Building2,
  CalendarCheck,
  DatabaseZap,
  FlaskConical,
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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Painel Executivo & BI Analytics
          </h1>
          <p className="text-sm text-slate-500">
            Conectado como <strong>{user.nome}</strong> ({user.perfil})
          </p>
        </div>
        {user.perfil === "Administrador" && (
          <button onClick={handleSeed} disabled={seeding} className="btn-secondary">
            <DatabaseZap className="h-4 w-4 text-brand-700" />
            {seeding ? "Gerando 90 dias..." : "Popular 90 Dias de Dados"}
          </button>
        )}
      </div>

      {msg && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          {msg}
        </div>
      )}

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
            Fornecedores <Building2 className="h-4 w-4 text-brand-600" />
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-900">
            {data?.kpis.total_fornecedores ?? "—"}
          </div>
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
            Cargas para Hoje <CalendarCheck className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-900">
            {data?.kpis.cargas_hoje ?? "—"}
          </div>
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
            Análises Efetuadas <FlaskConical className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-900">
            {data?.kpis.total_analises ?? "—"}
          </div>
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
            Taxa Conformidade <TrendingUp className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-3xl font-bold text-emerald-700">
            {formatPct(data?.kpis.taxa_conformidade)}
          </div>
        </div>
      </div>

      {/* Gráficos BI */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-900">
            <Activity className="h-4 w-4 text-brand-700" />
            Umidade Média Semanal (%)
          </h2>
          <div className="flex h-48 items-end gap-2 pt-4">
            {(data?.umidade_semanal || []).map((item) => {
              const h = Math.min(100, Math.max(15, (item.media_umidade / 18) * 100));
              return (
                <div key={item.semana} className="flex flex-1 flex-col items-center gap-1.5">
                  <span className="text-[10px] font-semibold text-slate-600">
                    {item.media_umidade.toFixed(1).replace(".", ",")}
                  </span>
                  <div className="w-full rounded-t-md bg-brand-600/85 transition-all" style={{ height: `${h}%` }} />
                  <span className="text-[10px] text-slate-500">{item.semana}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card p-6">
          <h2 className="mb-4 text-base font-semibold text-slate-900">
            Distribuição de Status dos Lotes
          </h2>
          <div className="space-y-3">
            {(data?.status_distribuicao || []).map((st) => (
              <div key={st.status}>
                <div className="mb-1 flex justify-between text-xs font-medium text-slate-700">
                  <span>{st.status}</span>
                  <span>{st.total} lotes</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100">
                  <div
                    className="h-2.5 rounded-full bg-brand-700"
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
          <h2 className="mb-4 text-base font-semibold text-slate-900">
            Programação de Volume Semanal (Kg)
          </h2>
          <div className="flex h-44 items-end gap-2">
            {(data?.volume_semanal || []).map((v) => {
              const h = Math.max(10, (v.volume_kg / maxVol) * 100);
              return (
                <div key={v.semana} className="flex flex-1 flex-col items-center gap-1">
                  <div
                    className="w-full rounded-t-md bg-emerald-500/80"
                    style={{ height: `${h}%` }}
                    title={formatKg(v.volume_kg)}
                  />
                  <span className="text-[10px] text-slate-500">{v.semana}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card p-6">
          <h2 className="mb-4 text-base font-semibold text-slate-900">Resumo de Auditoria</h2>
          <dl className="space-y-2.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-500">Total analisado</dt>
              <dd className="font-semibold">{data?.auditoria.total_lotes ?? 0} lotes</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Conformes de primeira</dt>
              <dd className="font-semibold text-emerald-700">{data?.auditoria.aprovados_primeira ?? 0}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Liberados sob desvio</dt>
              <dd className="font-semibold text-blue-700">{data?.auditoria.desvio_liberado ?? 0}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Retidos em quarentena</dt>
              <dd className="font-semibold text-rose-700">{data?.auditoria.retidos_quarentena ?? 0}</dd>
            </div>
            <div className="flex justify-between border-t pt-2">
              <dt className="font-medium text-slate-700">Taxa geral</dt>
              <dd className="font-bold text-brand-700">{formatPct(data?.auditoria.taxa_geral)}</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Gestão de Usuários (Apenas Admin) */}
      {user.perfil === "Administrador" && (
        <div className="card p-6">
          <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-900">
            <UserPlus className="h-4 w-4 text-brand-700" />
            Gestão de Usuários Internos (RBAC)
          </h2>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-3 py-2">Usuário</th>
                    <th className="px-3 py-2">Nome</th>
                    <th className="px-3 py-2">Perfil</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="px-3 py-2 font-mono text-xs">{u.username}</td>
                      <td className="px-3 py-2">{u.nome}</td>
                      <td className="px-3 py-2">
                        <span className="rounded bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700">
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

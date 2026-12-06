"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  Eye,
  LayoutGrid,
  List,
  Scale,
  Search,
  ShieldAlert,
  Truck,
} from "lucide-react";
import { apiFetch, formatDateBR, formatKg } from "@/lib/api";
import { StatusBadge } from "@/components/StatusBadge";

interface AgendamentoItem {
  id: number;
  fornecedor_nome: string;
  tipo_insumo: string;
  quantidade_esperada: number;
  placa_caminhao: string;
  nome_motorista: string;
  nota_fiscal: string;
  data_agendada: string;
  status: string;
}

const CAPACIDADE_DIA = 15;

const FINAL_STATUSES = ["Concluído", "Aprovado", "Aprovado com Desvio", "Aprovado com Restrição", "Reprovado", "Recusado"];

function diaSemanaCurto(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat("pt-BR", { weekday: "short" }).format(dt).replace(".", "");
}

export default function JanelasPage() {
  const [todos, setTodos] = useState<AgendamentoItem[]>([]);
  const [dataSel, setDataSel] = useState(new Date().toISOString().slice(0, 10));
  const [modo, setModo] = useState<"kanban" | "tabela">("kanban");
  const [filtroStatus, setFiltroStatus] = useState<string>("Todos");
  const [busca, setBusca] = useState("");

  useEffect(() => {
    apiFetch<AgendamentoItem[]>("/agendamentos").then(setTodos).catch(() => {});
  }, []);

  // Próximos 7 dias para faixa de calendário clicável
  const proximos7Dias = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() + i);
      const iso = d.toISOString().slice(0, 10);
      const itens = todos.filter((a) => a.data_agendada === iso);
      return {
        iso,
        hoje: i === 0,
        diaCurto: diaSemanaCurto(iso),
        diaMes: `${iso.slice(8, 10)}/${iso.slice(5, 7)}`,
        qtd: itens.length,
        volume: itens.reduce((acc, x) => acc + x.quantidade_esperada, 0),
      };
    });
  }, [todos]);

  const cargasDia = useMemo(
    () => todos.filter((a) => a.data_agendada === dataSel),
    [todos, dataSel]
  );

  const contadores = useMemo(() => {
    const pendentes = cargasDia.filter((c) => c.status === "Pendente").length;
    const pesagem = cargasDia.filter((c) => c.status === "Em Pesagem").length;
    const quarentena = cargasDia.filter((c) => c.status === "Quarentena").length;
    const finalizados = cargasDia.filter((c) => FINAL_STATUSES.includes(c.status)).length;
    return { total: cargasDia.length, pendentes, pesagem, quarentena, finalizados };
  }, [cargasDia]);

  const cargasFiltradas = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return cargasDia.filter((c) => {
      if (filtroStatus === "Pendente" && c.status !== "Pendente") return false;
      if (filtroStatus === "Em Pesagem" && c.status !== "Em Pesagem") return false;
      if (filtroStatus === "Quarentena" && c.status !== "Quarentena") return false;
      if (filtroStatus === "Finalizados" && !FINAL_STATUSES.includes(c.status)) return false;
      if (!q) return true;
      return (
        c.placa_caminhao.toLowerCase().includes(q) ||
        c.fornecedor_nome.toLowerCase().includes(q) ||
        c.tipo_insumo.toLowerCase().includes(q) ||
        c.nota_fiscal.toLowerCase().includes(q) ||
        (c.nome_motorista || "").toLowerCase().includes(q)
      );
    });
  }, [cargasDia, filtroStatus, busca]);

  const colunasKanban = [
    {
      id: "pendente",
      titulo: "1. Aguardando Chegada",
      icon: Clock,
      accent: "border-t-amber-500",
      badgeBg: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
      itens: cargasFiltradas.filter((c) => c.status === "Pendente"),
    },
    {
      id: "pesagem",
      titulo: "2. Pátio / Balança",
      icon: Scale,
      accent: "border-t-cyan-500",
      badgeBg: "bg-cyan-100 text-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300",
      itens: cargasFiltradas.filter((c) => c.status === "Em Pesagem"),
    },
    {
      id: "quarentena",
      titulo: "3. Quarentena",
      icon: ShieldAlert,
      accent: "border-t-rose-500",
      badgeBg: "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300",
      itens: cargasFiltradas.filter((c) => c.status === "Quarentena"),
    },
    {
      id: "finalizados",
      titulo: "4. Finalizados",
      icon: CheckCircle2,
      accent: "border-t-emerald-500",
      badgeBg: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
      itens: cargasFiltradas.filter((c) => FINAL_STATUSES.includes(c.status)),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            <Eye className="h-6 w-6 text-brand-600 dark:text-brand-400" />
            Fila de Janelas & Portaria
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Visão rápida por etapa da planta — selecione um dia abaixo ou filtre por status e placa.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-800">
            <button
              onClick={() => setModo("kanban")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                modo === "kanban"
                  ? "bg-brand-600 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> Kanban
            </button>
            <button
              onClick={() => setModo("tabela")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                modo === "tabela"
                  ? "bg-brand-600 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
              }`}
            >
              <List className="h-3.5 w-3.5" /> Tabela
            </button>
          </div>
        </div>
      </div>

      {/* Calendário Clicável — Próximos 7 Dias */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
        {proximos7Dias.map((d) => {
          const ativo = d.iso === dataSel;
          const pct = Math.min(100, Math.round((d.qtd / CAPACIDADE_DIA) * 100));
          return (
            <button
              key={d.iso}
              type="button"
              onClick={() => setDataSel(d.iso)}
              className={`rounded-xl border p-3 text-left transition-all ${
                ativo
                  ? "border-brand-600 bg-brand-50/70 ring-2 ring-brand-500/25 dark:border-brand-500 dark:bg-brand-950/40"
                  : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
                  {d.diaCurto}
                </span>
                {d.hoje && (
                  <span className="rounded bg-brand-600 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                    Hoje
                  </span>
                )}
              </div>
              <div className="mt-0.5 text-sm font-extrabold text-slate-900 dark:text-white">{d.diaMes}</div>
              <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>{d.qtd} carga(s)</span>
                <span className="font-semibold">{pct}%</span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className={`h-full rounded-full ${
                    pct >= 100 ? "bg-red-500" : pct >= 80 ? "bg-amber-500" : "bg-brand-500"
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Barra de Filtros Rápidos + Data + Busca */}
      <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "Todos", label: `Todos (${contadores.total})` },
            { id: "Pendente", label: `Pendentes (${contadores.pendentes})` },
            { id: "Em Pesagem", label: `Balança (${contadores.pesagem})` },
            { id: "Quarentena", label: `Quarentena (${contadores.quarentena})` },
            { id: "Finalizados", label: `Finalizados (${contadores.finalizados})` },
          ].map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setFiltroStatus(pill.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                filtroStatus === pill.id
                  ? "bg-slate-900 text-white dark:bg-brand-600"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              className="input-field w-52 pl-9 py-1.5 text-xs"
              placeholder="Placa, fornecedor, NF..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-1.5">
            <CalendarDays className="h-4 w-4 text-slate-400" />
            <input
              type="date"
              className="input-field w-auto py-1.5 text-xs"
              value={dataSel}
              onChange={(e) => setDataSel(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Conteúdo: Kanban ou Tabela */}
      {cargasFiltradas.length === 0 ? (
        <div className="card p-10 text-center">
          <Truck className="mx-auto mb-2 h-8 w-8 text-slate-300 dark:text-slate-600" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
            Nenhuma carga encontrada para <strong>{formatDateBR(dataSel)}</strong> com os filtros atuais.
          </p>
        </div>
      ) : modo === "kanban" ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {colunasKanban.map((col) => {
            const Icon = col.icon;
            return (
              <div
                key={col.id}
                className={`card flex flex-col border-t-4 ${col.accent} p-3.5`}
              >
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-100">
                    <Icon className="h-4 w-4 text-slate-500" />
                    {col.titulo}
                  </div>
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${col.badgeBg}`}>
                    {col.itens.length}
                  </span>
                </div>

                <div className="space-y-2.5 max-h-[560px] overflow-y-auto pr-0.5">
                  {col.itens.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-400 dark:border-slate-800">
                      Sem veículos nesta etapa
                    </div>
                  ) : (
                    col.itens.map((c) => (
                      <div
                        key={c.id}
                        className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-3 transition hover:border-brand-500/50 dark:border-slate-800 dark:bg-slate-800/50"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded bg-slate-900 px-2 py-0.5 font-mono text-[11px] font-bold text-white dark:bg-slate-700">
                            {c.placa_caminhao}
                          </span>
                          <span className="text-xs font-extrabold tabular-nums text-brand-700 dark:text-brand-400">
                            {formatKg(c.quantidade_esperada)}
                          </span>
                        </div>
                        <div className="mt-2 text-xs font-bold text-slate-900 dark:text-white">
                          {c.tipo_insumo}
                        </div>
                        <div className="mt-0.5 truncate text-[11px] text-slate-600 dark:text-slate-300">
                          {c.fornecedor_nome}
                        </div>
                        <div className="mt-2 flex items-center justify-between border-t border-slate-200/70 pt-2 text-[10px] text-slate-500 dark:border-slate-700/70">
                          <span>NF: {c.nota_fiscal}</span>
                          <StatusBadge status={c.status} />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b bg-slate-50 uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">Placa</th>
                  <th className="px-4 py-3">Insumo</th>
                  <th className="px-4 py-3">Fornecedor</th>
                  <th className="px-4 py-3">Motorista</th>
                  <th className="px-4 py-3">Nota Fiscal</th>
                  <th className="px-4 py-3">Volume</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {cargasFiltradas.map((c) => (
                  <tr key={c.id}>
                    <td className="px-4 py-3 font-mono font-bold text-slate-900 dark:text-white">{c.placa_caminhao}</td>
                    <td className="px-4 py-3 font-semibold">{c.tipo_insumo}</td>
                    <td className="px-4 py-3">{c.fornecedor_nome}</td>
                    <td className="px-4 py-3 text-slate-500">{c.nome_motorista || "—"}</td>
                    <td className="px-4 py-3 font-mono">{c.nota_fiscal}</td>
                    <td className="px-4 py-3 font-bold tabular-nums">{formatKg(c.quantidade_esperada)}</td>
                    <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

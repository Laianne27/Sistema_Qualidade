"use client";

import React, { useEffect, useState } from "react";
import { Eye } from "lucide-react";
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

export default function JanelasPage() {
  const [todos, setTodos] = useState<AgendamentoItem[]>([]);
  const [dataSel, setDataSel] = useState(new Date().toISOString().slice(0, 10));
  const [aba, setAba] = useState<"diaria" | "semanal">("diaria");

  useEffect(() => {
    apiFetch<AgendamentoItem[]>("/agendamentos").then(setTodos).catch(() => {});
  }, []);

  const cargasDia = todos.filter((a) => a.data_agendada === dataSel);

  const proximos7Dias = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const iso = d.toISOString().slice(0, 10);
    return { iso, itens: todos.filter((a) => a.data_agendada === iso) };
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
            <Eye className="h-6 w-6 text-brand-700" /> Painel Operacional — Janelas de Entrega
          </h1>
          <p className="text-sm text-slate-500">Monitoramento em tempo real da fila de portaria e programação semanal.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setAba("diaria")} className={aba === "diaria" ? "btn-primary" : "btn-secondary"}>
            Fila Diária
          </button>
          <button onClick={() => setAba("semanal")} className={aba === "semanal" ? "btn-primary" : "btn-secondary"}>
            Próximos 7 Dias
          </button>
        </div>
      </div>

      {aba === "diaria" ? (
        <div className="space-y-4">
          <div className="card flex flex-wrap items-center justify-between gap-4 p-4">
            <div className="flex items-center gap-3">
              <label className="text-xs font-semibold uppercase text-slate-600">Data Operacional:</label>
              <input type="date" className="input-field w-auto" value={dataSel} onChange={(e) => setDataSel(e.target.value)} />
            </div>
            <div className="text-sm text-slate-600">
              <strong>{cargasDia.length}</strong> carga(s) • Volume:{" "}
              <strong>{formatKg(cargasDia.reduce((acc, c) => acc + c.quantidade_esperada, 0))}</strong>
            </div>
          </div>

          {cargasDia.length === 0 ? (
            <div className="card p-8 text-center text-sm text-slate-500">
              Nenhuma carga agendada para {formatDateBR(dataSel)}.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {cargasDia.map((c) => (
                <div key={c.id} className="card flex flex-col justify-between p-5">
                  <div>
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">{c.tipo_insumo}</span>
                      <StatusBadge status={c.status} />
                    </div>
                    <div className="space-y-1 text-xs text-slate-600">
                      <div><strong>Fornecedor:</strong> {c.fornecedor_nome}</div>
                      <div><strong>Placa:</strong> <span className="font-mono">{c.placa_caminhao}</span></div>
                      <div><strong>Motorista:</strong> {c.nome_motorista || "—"}</div>
                      <div><strong>Nota Fiscal:</strong> {c.nota_fiscal}</div>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t pt-3 text-sm font-bold text-slate-900">
                    <span>Volume Previsto</span>
                    <span>{formatKg(c.quantidade_esperada)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {proximos7Dias.map((dia) => (
            <div key={dia.iso} className="card p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-semibold text-slate-900">{formatDateBR(dia.iso)}</h3>
                <span className="text-xs font-medium text-slate-500">
                  {dia.itens.length} carga(s) • {formatKg(dia.itens.reduce((a, b) => a + b.quantidade_esperada, 0))}
                </span>
              </div>
              {dia.itens.length === 0 ? (
                <p className="text-xs text-slate-400">Nenhuma entrega programada.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b text-slate-500">
                      <tr>
                        <th className="py-1.5">Fornecedor</th>
                        <th className="py-1.5">Insumo</th>
                        <th className="py-1.5">Placa</th>
                        <th className="py-1.5">NF</th>
                        <th className="py-1.5">Volume</th>
                        <th className="py-1.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {dia.itens.map((it) => (
                        <tr key={it.id}>
                          <td className="py-2 font-medium">{it.fornecedor_nome}</td>
                          <td className="py-2">{it.tipo_insumo}</td>
                          <td className="py-2 font-mono">{it.placa_caminhao}</td>
                          <td className="py-2">{it.nota_fiscal}</td>
                          <td className="py-2">{formatKg(it.quantidade_esperada)}</td>
                          <td className="py-2"><StatusBadge status={it.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

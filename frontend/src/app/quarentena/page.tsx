"use client";

import React, { useEffect, useState } from "react";
import { ShieldAlert } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/contexts/AuthContext";

interface LoteQuarentena {
  analise_id: number;
  fornecedor: string;
  insumo: string;
  nota_fiscal: string;
  lote_fornecedor: string;
  umidade: number;
  analista: string;
  data_hora: string;
}

interface HistDesvio {
  id: number;
  fornecedor: string;
  insumo: string;
  nota_fiscal: string;
  decisao_final: string;
  autorizador: string;
  justificativa: string;
  data_hora_decisao: string;
}

export default function QuarentenaPage() {
  const { user } = useAuth();
  const [pendentes, setPendentes] = useState<LoteQuarentena[]>([]);
  const [historico, setHistorico] = useState<HistDesvio[]>([]);
  const [selId, setSelId] = useState<number | null>(null);
  const [liberar, setLiberar] = useState(true);
  const [desconto, setDesconto] = useState(2.0);
  const [autorizador, setAutorizador] = useState(user?.nome || "");
  const [justificativa, setJustificativa] = useState("");
  const [msg, setMsg] = useState("");

  const carregar = async () => {
    const [p, h] = await Promise.all([
      apiFetch<LoteQuarentena[]>("/quarentena/pendentes"),
      apiFetch<HistDesvio[]>("/quarentena/historico"),
    ]);
    setPendentes(p);
    setHistorico(h);
  };

  useEffect(() => {
    carregar().catch(() => {});
  }, []);

  const handleDecisao = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selId) return;
    setMsg("");
    try {
      const res = await apiFetch<{ status_final: string }>(`/quarentena/${selId}/decisao`, {
        method: "POST",
        body: JSON.stringify({
          liberar_desvio: liberar,
          desconto_comercial_pct: liberar ? desconto : 0,
          autorizador,
          justificativa,
        }),
      });
      setMsg(`Decisão registrada: ${res.status_final}`);
      setSelId(null);
      setJustificativa("");
      await carregar();
    } catch (err: unknown) {
      setMsg(err instanceof Error ? err.message : "Erro ao registrar decisão.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
          <ShieldAlert className="h-6 w-6 text-rose-600" /> Gestão de Quarentena
        </h1>
        <p className="text-sm text-slate-500">Comitê de qualidade para liberação sob desvio comercial ou descarte definitivo.</p>
      </div>

      {msg && <div className="rounded-lg border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800">{msg}</div>}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card p-6 lg:col-span-6 space-y-3">
          <h2 className="text-base font-semibold text-slate-900">Lotes Retidos ({pendentes.length})</h2>
          {pendentes.length === 0 ? (
            <p className="text-sm text-emerald-700">Nenhum lote retido em quarentena no momento.</p>
          ) : (
            pendentes.map((l) => (
              <button
                key={l.analise_id}
                onClick={() => setSelId(l.analise_id)}
                className={`w-full rounded-lg border p-4 text-left transition ${
                  selId === l.analise_id ? "border-brand-600 bg-brand-50/50" : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900">{l.fornecedor}</span>
                  <StatusBadge status="Quarentena" />
                </div>
                <div className="mt-1 text-xs text-slate-600">
                  {l.insumo} • NF {l.nota_fiscal} • Lote {l.lote_fornecedor} • Umidade: <strong>{l.umidade}%</strong>
                </div>
              </button>
            ))
          )}
        </div>

        <form onSubmit={handleDecisao} className="card space-y-4 p-6 lg:col-span-6">
          <h2 className="text-base font-semibold text-slate-900">Decisão do Comitê</h2>
          {!selId ? (
            <p className="text-sm text-slate-500">Selecione um lote retido ao lado para registrar o parecer final.</p>
          ) : (
            <>
              <div className="flex gap-3">
                <button type="button" onClick={() => setLiberar(true)} className={liberar ? "btn-primary flex-1" : "btn-secondary flex-1"}>
                  Liberar sob Desvio
                </button>
                <button type="button" onClick={() => setLiberar(false)} className={!liberar ? "btn-primary flex-1 bg-red-600 hover:bg-red-700" : "btn-secondary flex-1"}>
                  Reprovar Definitivo
                </button>
              </div>
              {liberar && (
                <div>
                  <label className="label-field">Desconto Comercial (%)</label>
                  <input type="number" step="0.5" min={0} max={50} className="input-field" value={desconto} onChange={(e) => setDesconto(Number(e.target.value))} />
                </div>
              )}
              <div>
                <label className="label-field">Gestor Autorizador *</label>
                <input className="input-field" value={autorizador} onChange={(e) => setAutorizador(e.target.value)} required />
              </div>
              <div>
                <label className="label-field">Justificativa Técnica *</label>
                <textarea rows={3} className="input-field" value={justificativa} onChange={(e) => setJustificativa(e.target.value)} required />
              </div>
              <button type="submit" className="btn-primary w-full">Registrar Decisão Final</button>
            </>
          )}
        </form>
      </div>

      <div className="card p-6">
        <h2 className="mb-4 text-base font-semibold text-slate-900">Auditoria de Desvios</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b bg-slate-50 uppercase text-slate-500">
              <tr>
                <th className="px-3 py-2">Fornecedor</th>
                <th className="px-3 py-2">Insumo / NF</th>
                <th className="px-3 py-2">Decisão</th>
                <th className="px-3 py-2">Autorizador</th>
                <th className="px-3 py-2">Justificativa</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {historico.map((h) => (
                <tr key={h.id}>
                  <td className="px-3 py-2 font-medium">{h.fornecedor}</td>
                  <td className="px-3 py-2">{h.insumo} ({h.nota_fiscal})</td>
                  <td className="px-3 py-2"><StatusBadge status={h.decisao_final} /></td>
                  <td className="px-3 py-2">{h.autorizador}</td>
                  <td className="px-3 py-2 text-slate-600">{h.justificativa}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

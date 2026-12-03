"use client";

import React, { useEffect, useState } from "react";
import { Scale } from "lucide-react";
import { apiFetch, formatKg } from "@/lib/api";
import { StatusBadge } from "@/components/StatusBadge";

interface PendenteEntrada { agendamento_id: number; fornecedor_nome: string; tipo_insumo: string; placa_caminhao: string; quantidade_esperada: number; nota_fiscal: string; }
interface PendenteSaida { pesagem_id: number; fornecedor_nome: string; tipo_insumo: string; placa_caminhao: string; nota_fiscal: string; peso_bruto: number; peso_nota_fiscal: number; data_hora_entrada: string; }
interface HistPesagem { id: number; placa: string; fornecedor: string; insumo: string; peso_bruto: number; peso_tara: number | null; peso_liquido: number | null; peso_nota_fiscal: number; diferenca_percentual: number | null; status: string; }

export default function PesagemPage() {
  const [pendEntrada, setPendEntrada] = useState<PendenteEntrada[]>([]);
  const [pendSaida, setPendSaida] = useState<PendenteSaida[]>([]);
  const [hist, setHist] = useState<HistPesagem[]>([]);
  const [selEnt, setSelEnt] = useState("");
  const [pesoBruto, setPesoBruto] = useState(50000);
  const [pesoNf, setPesoNf] = useState(35000);
  const [selSai, setSelSai] = useState("");
  const [pesoTara, setPesoTara] = useState(15000);
  const [recibo, setRecibo] = useState<Record<string, unknown> | null>(null);
  const [msg, setMsg] = useState("");

  const carregar = async () => {
    const [e, s, h] = await Promise.all([
      apiFetch<PendenteEntrada[]>("/pesagens/pendentes-entrada"),
      apiFetch<PendenteSaida[]>("/pesagens/pendentes-saida"),
      apiFetch<HistPesagem[]>("/pesagens/historico"),
    ]);
    setPendEntrada(e);
    setPendSaida(s);
    setHist(h);
  };

  useEffect(() => {
    carregar().catch(() => {});
  }, []);

  const handleEntrada = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    try {
      await apiFetch("/pesagens/entrada", {
        method: "POST",
        body: JSON.stringify({ agendamento_id: Number(selEnt), peso_bruto: pesoBruto, peso_nota_fiscal: pesoNf }),
      });
      setMsg("Pesagem de entrada registrada!");
      setSelEnt("");
      await carregar();
    } catch (err: unknown) {
      setMsg(err instanceof Error ? err.message : "Erro ao registrar entrada.");
    }
  };

  const handleSaida = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    try {
      const res = await apiFetch<Record<string, unknown>>("/pesagens/saida", {
        method: "POST",
        body: JSON.stringify({ pesagem_id: Number(selSai), peso_tara: pesoTara }),
      });
      setRecibo(res);
      setMsg("Pesagem de saída concluída!");
      setSelSai("");
      await carregar();
    } catch (err: unknown) {
      setMsg(err instanceof Error ? err.message : "Erro ao registrar saída.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
          <Scale className="h-6 w-6 text-brand-700" /> Controle de Pesagem (Balança)
        </h1>
        <p className="text-sm text-slate-500">Aferição de peso bruto, tara, líquido e tolerância de quebra (±0,5% vs. NF).</p>
      </div>

      {msg && <div className="rounded-lg border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800">{msg}</div>}

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleEntrada} className="card space-y-4 p-6">
          <h2 className="text-base font-semibold text-slate-900">1. Pesagem de Entrada (Bruto)</h2>
          <select
            className="input-field"
            value={selEnt}
            onChange={(e) => {
              setSelEnt(e.target.value);
              const found = pendEntrada.find((p) => String(p.agendamento_id) === e.target.value);
              if (found) setPesoNf(found.quantidade_esperada);
            }}
            required
          >
            <option value="">Selecione o veículo na fila...</option>
            {pendEntrada.map((p) => (
              <option key={p.agendamento_id} value={p.agendamento_id}>
                {p.placa_caminhao} | {p.fornecedor_nome} ({p.tipo_insumo}) — NF {p.nota_fiscal}
              </option>
            ))}
          </select>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label-field">Peso Bruto (Kg)</label>
              <input type="number" step="50" className="input-field" value={pesoBruto} onChange={(e) => setPesoBruto(Number(e.target.value))} required />
            </div>
            <div>
              <label className="label-field">Peso Declarado NF (Kg)</label>
              <input type="number" step="50" className="input-field" value={pesoNf} onChange={(e) => setPesoNf(Number(e.target.value))} required />
            </div>
          </div>
          <button type="submit" className="btn-primary w-full">Salvar Pesagem de Entrada</button>
        </form>

        <form onSubmit={handleSaida} className="card space-y-4 p-6">
          <h2 className="text-base font-semibold text-slate-900">2. Pesagem de Saída (Tara)</h2>
          <select className="input-field" value={selSai} onChange={(e) => setSelSai(e.target.value)} required>
            <option value="">Selecione o veículo para saída...</option>
            {pendSaida.map((p) => (
              <option key={p.pesagem_id} value={p.pesagem_id}>
                {p.placa_caminhao} | {p.fornecedor_nome} (Bruto: {formatKg(p.peso_bruto)})
              </option>
            ))}
          </select>
          <div>
            <label className="label-field">Peso Tara (Kg)</label>
            <input type="number" step="50" className="input-field" value={pesoTara} onChange={(e) => setPesoTara(Number(e.target.value))} required />
          </div>
          <button type="submit" className="btn-primary w-full">Finalizar Pesagem de Saída</button>

          {recibo && (
            <div className={`rounded-lg border p-4 text-xs ${recibo.fora_tolerancia ? "border-red-200 bg-red-50 text-red-800" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>
              <div className="font-bold">Recibo — Placa {String(recibo.placa)}</div>
              <div>Peso Líquido: {formatKg(Number(recibo.peso_liquido))} | NF: {formatKg(Number(recibo.peso_nota_fiscal))}</div>
              <div>Desvio: {String(recibo.diferenca_kg)} Kg ({String(recibo.diferenca_percentual)}%)</div>
            </div>
          )}
        </form>
      </div>

      <div className="card p-6">
        <h2 className="mb-4 text-base font-semibold text-slate-900">Histórico de Pesagens</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b bg-slate-50 uppercase text-slate-500">
              <tr>
                <th className="px-3 py-2">Placa</th>
                <th className="px-3 py-2">Fornecedor</th>
                <th className="px-3 py-2">Bruto</th>
                <th className="px-3 py-2">Tara</th>
                <th className="px-3 py-2">Líquido</th>
                <th className="px-3 py-2">Desvio %</th>
                <th className="px-3 py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {hist.slice(0, 20).map((h) => (
                <tr key={h.id}>
                  <td className="px-3 py-2 font-mono font-semibold">{h.placa}</td>
                  <td className="px-3 py-2">{h.fornecedor}</td>
                  <td className="px-3 py-2">{formatKg(h.peso_bruto)}</td>
                  <td className="px-3 py-2">{formatKg(h.peso_tara)}</td>
                  <td className="px-3 py-2 font-semibold">{formatKg(h.peso_liquido)}</td>
                  <td className="px-3 py-2">{h.diferenca_percentual !== null ? `${h.diferenca_percentual}%` : "—"}</td>
                  <td className="px-3 py-2"><StatusBadge status={h.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import { Download, FlaskConical } from "lucide-react";
import { API_URL, apiFetch, getToken } from "@/lib/api";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/contexts/AuthContext";

const INSUMOS = [
  "Milho em Grão",
  "Milho de Pipoca",
  "Amido de Milho",
  "Farinha de Milho (Fubá)",
  "Canjiquinha / Grits de Milho",
  "Sal Refinado Iodado",
  "Especiarias e Condimentos",
  "Aroma de Queijo / Tempero Pronto",
];

const DEFAULTS_POR_INSUMO: Record<string, { umidade: number; pureza: number; aflatoxina: number; teor_cinzas: number; teor_ferro: number; capacidade_expansao: number }> = {
  "Milho em Grão": { umidade: 12.5, pureza: 99.0, aflatoxina: 5.0, teor_cinzas: 0.2, teor_ferro: 5.5, capacidade_expansao: 38.0 },
  "Milho de Pipoca": { umidade: 14.0, pureza: 99.0, aflatoxina: 4.0, teor_cinzas: 0.2, teor_ferro: 5.5, capacidade_expansao: 38.0 },
  "Amido de Milho": { umidade: 12.0, pureza: 99.4, aflatoxina: 2.0, teor_cinzas: 0.18, teor_ferro: 5.5, capacidade_expansao: 38.0 },
  "Farinha de Milho (Fubá)": { umidade: 12.5, pureza: 99.0, aflatoxina: 5.0, teor_cinzas: 0.5, teor_ferro: 5.5, capacidade_expansao: 38.0 },
  "Canjiquinha / Grits de Milho": { umidade: 12.5, pureza: 99.2, aflatoxina: 4.0, teor_cinzas: 0.3, teor_ferro: 5.5, capacidade_expansao: 38.0 },
  "Sal Refinado Iodado": { umidade: 0.3, pureza: 99.4, aflatoxina: 0.0, teor_cinzas: 0.1, teor_ferro: 0.0, capacidade_expansao: 0.0 },
  "Especiarias e Condimentos": { umidade: 10.5, pureza: 99.0, aflatoxina: 6.0, teor_cinzas: 5.5, teor_ferro: 0.0, capacidade_expansao: 0.0 },
  "Aroma de Queijo / Tempero Pronto": { umidade: 5.0, pureza: 99.2, aflatoxina: 0.0, teor_cinzas: 11.5, teor_ferro: 0.0, capacidade_expansao: 0.0 },
};

interface Fornecedor { id: number; nome_empresa: string; }
interface DetalheParam { parametro: string; status: string; valor: number; unidade: string; limite: string; descricao: string; }
interface AnaliseRow {
  id: number;
  fornecedor_nome: string;
  insumo: string;
  nota_fiscal: string;
  lote_fornecedor: string;
  umidade: number;
  status_lote: string;
  analista: string;
  data_hora: string;
}

export default function AnalisesPage() {
  const { user } = useAuth();
  const [fornecedores, setFornecedores] = useState<Fornecedor[]>([]);
  const [historico, setHistorico] = useState<AnaliseRow[]>([]);
  const [preview, setPreview] = useState<{ status_final: string; detalhes: DetalheParam[] } | null>(null);
  const [msg, setMsg] = useState("");
  const [form, setForm] = useState({
    fornecedor_id: "",
    insumo: "Milho em Grão",
    nota_fiscal: "",
    lote_fornecedor: "",
    analista: user?.nome || "",
    umidade: 12.5,
    pureza: 99.0,
    aflatoxina: 5.0,
    capacidade_expansao: 38.0,
    peso_hectolitrico: 79.0,
    teor_cinzas: 0.65,
    teor_ferro: 5.5,
  });

  const carregar = async () => {
    const [forns, hist] = await Promise.all([
      apiFetch<Fornecedor[]>("/fornecedores"),
      apiFetch<AnaliseRow[]>("/analises?limit=15"),
    ]);
    setFornecedores(forns);
    setHistorico(hist);
  };

  useEffect(() => {
    carregar().catch(() => {});
  }, []);

  useEffect(() => {
    apiFetch<{ status_final: string; detalhes: DetalheParam[] }>("/analises/preview", {
      method: "POST",
      body: JSON.stringify({
        insumo: form.insumo,
        umidade: form.umidade,
        pureza: form.pureza,
        aflatoxina: form.aflatoxina,
        capacidade_expansao: form.capacidade_expansao,
        peso_hectolitrico: form.peso_hectolitrico,
        teor_cinzas: form.teor_cinzas,
        teor_ferro: form.teor_ferro,
      }),
    })
      .then(setPreview)
      .catch(() => {});
  }, [form.insumo, form.umidade, form.pureza, form.aflatoxina, form.capacidade_expansao, form.peso_hectolitrico, form.teor_cinzas, form.teor_ferro]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    try {
      const res = await apiFetch<{ status_final: string }>("/analises", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          fornecedor_id: Number(form.fornecedor_id),
        }),
      });
      setMsg(`Laudo registrado com sucesso! Parecer automático: ${res.status_final}`);
      setForm((f) => ({ ...f, nota_fiscal: "", lote_fornecedor: "" }));
      await carregar();
    } catch (err: unknown) {
      setMsg(err instanceof Error ? err.message : "Erro ao registrar laudo.");
    }
  };

  const baixarCertificado = async (id: number, nf: string) => {
    const res = await fetch(`${API_URL}/analises/${id}/certificado`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    });
    const html = await res.text();
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `certificado_qualidade_NF_${nf}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
          <FlaskConical className="h-6 w-6 text-brand-700" /> Análise de Recebimento (Laboratório)
        </h1>
        <p className="text-sm text-slate-500">Motor de decisão regulatório MAPA/ANVISA em tempo real + emissão de Certificado HTML.</p>
      </div>

      {msg && <div className="rounded-lg border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800">{msg}</div>}

      <div className="grid gap-6 lg:grid-cols-12">
        <form onSubmit={handleSubmit} className="card space-y-4 p-6 lg:col-span-6">
          <h2 className="text-base font-semibold text-slate-900">Ficha de Inspeção</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label-field">Analista *</label>
              <input className="input-field" value={form.analista} onChange={(e) => setForm({ ...form, analista: e.target.value })} required />
            </div>
            <div>
              <label className="label-field">Fornecedor *</label>
              <select className="input-field" value={form.fornecedor_id} onChange={(e) => setForm({ ...form, fornecedor_id: e.target.value })} required>
                <option value="">Selecione...</option>
                {fornecedores.map((f) => <option key={f.id} value={f.id}>{f.nome_empresa}</option>)}
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="label-field">Insumo *</label>
              <select
                className="input-field"
                value={form.insumo}
                onChange={(e) => {
                  const ins = e.target.value;
                  const defs = DEFAULTS_POR_INSUMO[ins] || DEFAULTS_POR_INSUMO["Milho em Grão"];
                  setForm({ ...form, insumo: ins, ...defs });
                }}
              >
                {INSUMOS.map((i) => <option key={i} value={i}>{i}</option>)}
              </select>
            </div>
            <div>
              <label className="label-field">Nota Fiscal *</label>
              <input className="input-field" value={form.nota_fiscal} onChange={(e) => setForm({ ...form, nota_fiscal: e.target.value })} required />
            </div>
            <div>
              <label className="label-field">Lote *</label>
              <input className="input-field" value={form.lote_fornecedor} onChange={(e) => setForm({ ...form, lote_fornecedor: e.target.value })} required />
            </div>
          </div>

          <div className="grid gap-3 border-t pt-4 sm:grid-cols-2">
            <div>
              <label className="label-field">Umidade (%) *</label>
              <input type="number" step="0.1" className="input-field" value={form.umidade} onChange={(e) => setForm({ ...form, umidade: Number(e.target.value) })} />
            </div>
            {["Milho em Grão", "Amido de Milho", "Canjiquinha / Grits de Milho", "Sal Refinado Iodado", "Aroma de Queijo / Tempero Pronto"].includes(form.insumo) && (
              <div>
                <label className="label-field">{form.insumo === "Sal Refinado Iodado" ? "Pureza NaCl (%)" : "Pureza (%)"}</label>
                <input type="number" step="0.1" className="input-field" value={form.pureza} onChange={(e) => setForm({ ...form, pureza: Number(e.target.value) })} />
              </div>
            )}
            {["Milho em Grão", "Milho de Pipoca", "Farinha de Milho (Fubá)", "Canjiquinha / Grits de Milho", "Especiarias e Condimentos"].includes(form.insumo) && (
              <div>
                <label className="label-field">Aflatoxina (ppb)</label>
                <input type="number" step="0.1" className="input-field" value={form.aflatoxina} onChange={(e) => setForm({ ...form, aflatoxina: Number(e.target.value) })} />
              </div>
            )}
            {form.insumo === "Milho de Pipoca" && (
              <div>
                <label className="label-field">Capacidade de Expansão (ml/g)</label>
                <input type="number" step="0.1" className="input-field" value={form.capacidade_expansao} onChange={(e) => setForm({ ...form, capacidade_expansao: Number(e.target.value) })} />
              </div>
            )}
            {["Amido de Milho", "Sal Refinado Iodado", "Especiarias e Condimentos", "Aroma de Queijo / Tempero Pronto"].includes(form.insumo) && (
              <div>
                <label className="label-field">{form.insumo === "Sal Refinado Iodado" ? "Insolúveis / Cinzas (%)" : "Teor de Cinzas (%)"}</label>
                <input type="number" step="0.01" className="input-field" value={form.teor_cinzas} onChange={(e) => setForm({ ...form, teor_cinzas: Number(e.target.value) })} />
              </div>
            )}
            {form.insumo === "Farinha de Milho (Fubá)" && (
              <div>
                <label className="label-field">Teor de Ferro (mg/100g)</label>
                <input type="number" step="0.1" className="input-field" value={form.teor_ferro} onChange={(e) => setForm({ ...form, teor_ferro: Number(e.target.value) })} />
              </div>
            )}
          </div>

          <button type="submit" className="btn-primary w-full">Registrar Laudo e Finalizar</button>
        </form>

        {/* Monitor Tempo Real */}
        <div className="card p-6 lg:col-span-6 space-y-5">
          <h2 className="text-base font-semibold text-slate-900">Monitor Regulatório em Tempo Real</h2>
          {preview && (
            <>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-center">
                <div className="text-xs font-semibold uppercase text-slate-500">Status Preliminar</div>
                <div className="mt-2"><StatusBadge status={preview.status_final} /></div>
              </div>
              <div className="space-y-3">
                {preview.detalhes.map((d) => (
                  <div key={d.parametro} className="rounded-lg border border-slate-200 p-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-slate-800">
                        {d.parametro}: {d.valor} {d.unidade}
                      </span>
                      <StatusBadge status={d.status} />
                    </div>
                    <div className="mt-1 text-xs text-slate-500">Limite: {d.limite} • {d.descricao}</div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Histórico */}
      <div className="card p-6">
        <h2 className="mb-4 text-base font-semibold text-slate-900">Últimos Laudos Registrados</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-3 py-2">Fornecedor</th>
                <th className="px-3 py-2">Insumo</th>
                <th className="px-3 py-2">NF / Lote</th>
                <th className="px-3 py-2">Umidade</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Certificado</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {historico.map((h) => (
                <tr key={h.id}>
                  <td className="px-3 py-2 font-medium">{h.fornecedor_nome}</td>
                  <td className="px-3 py-2">{h.insumo}</td>
                  <td className="px-3 py-2 text-xs">{h.nota_fiscal} / {h.lote_fornecedor}</td>
                  <td className="px-3 py-2">{h.umidade.toFixed(1).replace(".", ",")}%</td>
                  <td className="px-3 py-2"><StatusBadge status={h.status_lote} /></td>
                  <td className="px-3 py-2">
                    <button onClick={() => baixarCertificado(h.id, h.nota_fiscal)} className="btn-secondary px-2.5 py-1 text-xs">
                      <Download className="h-3.5 w-3.5" /> HTML
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

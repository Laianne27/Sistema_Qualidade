"use client";

import React, { useEffect, useState } from "react";
import { BookOpenCheck, Download, FlaskConical } from "lucide-react";
import { API_URL, apiFetch, getToken } from "@/lib/api";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/contexts/AuthContext";

interface Fornecedor {
  id: number;
  nome_empresa: string;
}

interface ParametroSpec {
  key: string;
  label: string;
  unit: string;
  step: number;
  default: number;
  limite_txt: string;
  norma: string;
}

interface MateriaPrimaSpec {
  legislacoes: string[];
  parametros: ParametroSpec[];
}

interface DetalheParam {
  key: string;
  parametro: string;
  status: string;
  valor: number;
  unidade: string;
  limite: string;
  descricao: string;
}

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
  const [specs, setSpecs] = useState<Record<string, MateriaPrimaSpec>>({});
  const [fornecedores, setFornecedores] = useState<Fornecedor[]>([]);
  const [historico, setHistorico] = useState<AnaliseRow[]>([]);
  const [insumo, setInsumo] = useState("Milho em Grão");
  const [fornecedorId, setFornecedorId] = useState("");
  const [notaFiscal, setNotaFiscal] = useState("");
  const [lote, setLote] = useState("");
  const [analista, setAnalista] = useState(user?.nome || "");
  const [valores, setValores] = useState<Record<string, number>>({});
  const [preview, setPreview] = useState<{
    status_final: string;
    legislacoes: string[];
    detalhes: DetalheParam[];
  } | null>(null);
  const [msg, setMsg] = useState("");

  const carregar = async () => {
    const [sp, forns, hist] = await Promise.all([
      apiFetch<Record<string, MateriaPrimaSpec>>("/analises/especificacoes"),
      apiFetch<Fornecedor[]>("/fornecedores"),
      apiFetch<AnaliseRow[]>("/analises?limit=20"),
    ]);
    setSpecs(sp);
    setFornecedores(forns);
    setHistorico(hist);

    const firstKey = sp[insumo] ? insumo : Object.keys(sp)[0];
    if (firstKey && sp[firstKey]) {
      setInsumo(firstKey);
      const initVals: Record<string, number> = {};
      sp[firstKey].parametros.forEach((p) => {
        initVals[p.key] = p.default;
      });
      setValores(initVals);
    }
  };

  useEffect(() => {
    carregar().catch(() => {});
  }, []);

  const trocarInsumo = (novo: string) => {
    setInsumo(novo);
    const sp = specs[novo];
    if (sp) {
      const nextVals: Record<string, number> = {};
      sp.parametros.forEach((p) => {
        nextVals[p.key] = p.default;
      });
      setValores(nextVals);
    }
  };

  useEffect(() => {
    if (!specs[insumo] || Object.keys(valores).length === 0) return;
    apiFetch<{ status_final: string; legislacoes: string[]; detalhes: DetalheParam[] }>("/analises/preview", {
      method: "POST",
      body: JSON.stringify({
        insumo,
        umidade: valores.umidade ?? 12.0,
        parametros: valores,
      }),
    })
      .then(setPreview)
      .catch(() => {});
  }, [insumo, valores, specs]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    try {
      const res = await apiFetch<{ status_final: string }>("/analises", {
        method: "POST",
        body: JSON.stringify({
          fornecedor_id: Number(fornecedorId),
          insumo,
          nota_fiscal: notaFiscal,
          lote_fornecedor: lote,
          analista,
          umidade: valores.umidade ?? 12.0,
          parametros: valores,
        }),
      });
      setMsg(`Laudo registrado com sucesso! Parecer regulatório: ${res.status_final}`);
      setNotaFiscal("");
      setLote("");
      const hist = await apiFetch<AnaliseRow[]>("/analises?limit=20");
      setHistorico(hist);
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

  const specAtual = specs[insumo];
  const insumosList = Object.keys(specs);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          <FlaskConical className="h-6 w-6 text-brand-600 dark:text-brand-400" />
          Laboratório — Análise de Recebimento
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Ensaios físico-químicos e micotoxinas baseados nas legislações vigentes do MAPA e da ANVISA, com Certificado HTML.
        </p>
      </div>

      {msg && (
        <div className="rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800">
          {msg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Ficha de Inspeção Dinâmica */}
        <form onSubmit={handleSubmit} className="card space-y-4 p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Ficha de Inspeção</h2>
            {specAtual && (
              <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700 dark:bg-brand-600/20 dark:text-brand-400">
                {specAtual.parametros.length} análises oficiais
              </span>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label-field">Analista *</label>
              <input className="input-field" value={analista} onChange={(e) => setAnalista(e.target.value)} required />
            </div>
            <div>
              <label className="label-field">Fornecedor *</label>
              <select className="input-field" value={fornecedorId} onChange={(e) => setFornecedorId(e.target.value)} required>
                <option value="">Selecione...</option>
                {fornecedores.map((f) => (
                  <option key={f.id} value={f.id}>{f.nome_empresa}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="label-field">Matéria-Prima *</label>
              <select className="input-field" value={insumo} onChange={(e) => trocarInsumo(e.target.value)}>
                {insumosList.map((i) => (
                  <option key={i} value={i}>{i}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-field">Nota Fiscal *</label>
              <input className="input-field" value={notaFiscal} onChange={(e) => setNotaFiscal(e.target.value)} required />
            </div>
            <div>
              <label className="label-field">Lote *</label>
              <input className="input-field" value={lote} onChange={(e) => setLote(e.target.value)} required />
            </div>
          </div>

          {specAtual && (
            <div className="grid gap-3 border-t border-slate-200 pt-4 dark:border-slate-800 sm:grid-cols-2">
              {specAtual.parametros.map((p) => (
                <div key={p.key}>
                  <label className="label-field flex items-center justify-between">
                    <span>{p.label} ({p.unit})</span>
                    <span className="text-[10px] font-normal text-slate-400">{p.limite_txt}</span>
                  </label>
                  <input
                    type="number"
                    step={p.step}
                    className="input-field"
                    value={valores[p.key] ?? p.default}
                    onChange={(e) =>
                      setValores((prev) => ({ ...prev, [p.key]: Number(e.target.value) }))
                    }
                  />
                </div>
              ))}
            </div>
          )}

          <button type="submit" className="btn-primary w-full">
            Registrar Laudo Completo e Finalizar
          </button>
        </form>

        {/* Monitor Regulatório em Tempo Real */}
        <div className="space-y-5 lg:col-span-6">
          <div className="card space-y-4 p-6">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Monitor Regulatório em Tempo Real
            </h2>
            {preview && (
              <>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center dark:border-slate-800 dark:bg-slate-800/60">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Parecer Preliminar do Lote
                  </div>
                  <div className="mt-2">
                    <StatusBadge status={preview.status_final} />
                  </div>
                </div>

                <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                  {preview.detalhes.map((d) => (
                    <div
                      key={d.parametro}
                      className="rounded-xl border border-slate-200 p-3 dark:border-slate-800"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-slate-800 dark:text-slate-100">
                          {d.parametro}:{" "}
                          <span className="tabular-nums text-brand-700 dark:text-brand-400">
                            {d.valor} {d.unidade}
                          </span>
                        </span>
                        <StatusBadge status={d.status} />
                      </div>
                      <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                        <span>Limite: {d.limite}</span>
                        <span className="font-medium">{d.descricao}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Card de Base Legal Vigente */}
          {specAtual && (
            <div className="card p-5">
              <h3 className="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                <BookOpenCheck className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                Legislações Vigentes Aplicadas ({insumo})
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                {specAtual.legislacoes.map((leg) => (
                  <li key={leg} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                    <span>{leg}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Histórico */}
      <div className="card p-6">
        <h2 className="mb-4 text-base font-bold text-slate-900 dark:text-white">
          Últimos Laudos Registrados
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b bg-slate-50 uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/80">
              <tr>
                <th className="px-3 py-2.5">Fornecedor</th>
                <th className="px-3 py-2.5">Matéria-Prima</th>
                <th className="px-3 py-2.5">NF / Lote</th>
                <th className="px-3 py-2.5">Umidade</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5">Certificado</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {historico.map((h) => (
                <tr key={h.id}>
                  <td className="px-3 py-2.5 font-medium">{h.fornecedor_nome}</td>
                  <td className="px-3 py-2.5 font-semibold">{h.insumo}</td>
                  <td className="px-3 py-2.5 font-mono">{h.nota_fiscal} / {h.lote_fornecedor}</td>
                  <td className="px-3 py-2.5 tabular-nums">{h.umidade.toFixed(1).replace(".", ",")}%</td>
                  <td className="px-3 py-2.5"><StatusBadge status={h.status_lote} /></td>
                  <td className="px-3 py-2.5">
                    <button
                      onClick={() => baixarCertificado(h.id, h.nota_fiscal)}
                      className="btn-secondary px-2.5 py-1 text-xs"
                    >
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

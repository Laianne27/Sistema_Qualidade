"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Award,
  BookOpenCheck,
  Calculator,
  CheckSquare,
  Download,
  FlaskConical,
  Layers,
} from "lucide-react";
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

interface MapaConfig {
  grupos: string[];
  subgrupos: string[];
  classes: string[];
  usa_pmg?: boolean;
  usa_ph?: boolean;
}

interface MateriaPrimaSpec {
  fluxo: "A" | "B" | "C";
  categoria: string;
  destino: string;
  legislacoes: string[];
  mapa_config?: MapaConfig;
  usa_curva_peneiras?: boolean;
  coa_requerido: string[];
  coa_especifico_label?: string;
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

const FLUXO_LABELS: Record<string, { nome: string; cor: string }> = {
  A: { nome: "Fluxo A — Classificação Oficial MAPA", cor: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300" },
  B: { nome: "Fluxo B — Amiláceos", cor: "bg-sky-100 text-sky-800 dark:bg-sky-950/70 dark:text-sky-300" },
  C: { nome: "Fluxo C — Condimentos, Aromas & Sal", cor: "bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300" },
};

export default function AnalisesPage() {
  const { user } = useAuth();
  const [specs, setSpecs] = useState<Record<string, MateriaPrimaSpec>>({});
  const [fornecedores, setFornecedores] = useState<Fornecedor[]>([]);
  const [historico, setHistorico] = useState<AnaliseRow[]>([]);
  const [filtroFluxo, setFiltroFluxo] = useState<"TODOS" | "A" | "B" | "C">("TODOS");

  const [insumo, setInsumo] = useState("Milho em grãos");
  const [fornecedorId, setFornecedorId] = useState("");
  const [notaFiscal, setNotaFiscal] = useState("");
  const [lote, setLote] = useState("");
  const [analista, setAnalista] = useState(user?.nome || "");
  const [valores, setValores] = useState<Record<string, number>>({});

  // Fluxo A: Classificação MAPA + PMG
  const [classMapa, setClassMapa] = useState<{ grupo: string; subgrupo: string; classe: string }>({
    grupo: "Duro",
    subgrupo: "",
    classe: "Amarela",
  });
  const [pmgPesos, setPmgPesos] = useState<[number, number, number]>([34.2, 34.5, 34.1]);

  // Fluxo C (Sal): Curva de Peneiras ASTM
  const [peneiras, setPeneiras] = useState({
    mesh20: 0,
    mesh30: 8,
    mesh40: 32,
    mesh50: 34,
    mesh70: 16,
    mesh100: 8,
    fundo: 2,
  });

  // Checklist Obrigatório de CoA
  const [coa, setCoa] = useState<Record<string, boolean>>({
    microbiologico: true,
    micotoxinas: true,
    especifico: true,
  });

  const [preview, setPreview] = useState<{
    status_final: string;
    tipo_mapa?: string | null;
    coa_bloqueado?: boolean;
    legislacoes: string[];
    detalhes: DetalheParam[];
  } | null>(null);
  const [msg, setMsg] = useState("");

  const inicializarInsumo = (nome: string, spMap: Record<string, MateriaPrimaSpec>) => {
    const sp = spMap[nome];
    if (!sp) return;
    setInsumo(nome);
    const nextVals: Record<string, number> = {};
    sp.parametros.forEach((p) => {
      nextVals[p.key] = p.default;
    });
    setValores(nextVals);
    setClassMapa({
      grupo: sp.mapa_config?.grupos?.[0] || "",
      subgrupo: sp.mapa_config?.subgrupos?.[0] || "",
      classe: sp.mapa_config?.classes?.[0] || "",
    });
    setCoa({ microbiologico: true, micotoxinas: true, especifico: true });
  };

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
    if (firstKey) inicializarInsumo(firstKey, sp);
  };

  useEffect(() => {
    carregar().catch(() => {});
  }, []);

  // Cálculo automático PMG (3 repetições de 100 grãos)
  const pmgCalc = useMemo(() => {
    const media = (pmgPesos[0] + pmgPesos[1] + pmgPesos[2]) / 3;
    const variance = pmgPesos.reduce((acc, v) => acc + Math.pow(v - media, 2), 0) / 3;
    const desvio = Math.sqrt(variance);
    return {
      media_100g: Number(media.toFixed(2)),
      desvio: Number(desvio.toFixed(2)),
      pmg: Number((media * 10).toFixed(1)),
    };
  }, [pmgPesos]);

  // Atualiza retenção 30–70 mesh automaticamente quando o usuário mexe na curva do Sal
  const total30a70 = peneiras.mesh30 + peneiras.mesh40 + peneiras.mesh50 + peneiras.mesh70;
  const totalPeneiras = total30a70 + peneiras.mesh20 + peneiras.mesh100 + peneiras.fundo;

  useEffect(() => {
    if (specs[insumo]?.usa_curva_peneiras) {
      setValores((prev) => ({ ...prev, retencao_30_70_mesh: Number(total30a70.toFixed(1)) }));
    }
  }, [total30a70, insumo, specs]);

  useEffect(() => {
    if (!specs[insumo] || Object.keys(valores).length === 0) return;
    apiFetch<{
      status_final: string;
      tipo_mapa?: string | null;
      coa_bloqueado?: boolean;
      legislacoes: string[];
      detalhes: DetalheParam[];
    }>("/analises/preview", {
      method: "POST",
      body: JSON.stringify({
        insumo,
        umidade: valores.umidade ?? 12.0,
        parametros: valores,
        classificacao_mapa: classMapa,
        coa,
      }),
    })
      .then(setPreview)
      .catch(() => {});
  }, [insumo, valores, classMapa, coa, specs]);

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
          classificacao_mapa: specs[insumo]?.mapa_config ? classMapa : undefined,
          coa,
          pmg: specs[insumo]?.mapa_config?.usa_pmg ? pmgCalc : undefined,
          curva_peneiras: specs[insumo]?.usa_curva_peneiras ? peneiras : undefined,
        }),
      });
      setMsg(`Laudo registrado com sucesso! Parecer final: ${res.status_final}`);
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
  const insumosFiltrados = Object.keys(specs).filter(
    (k) => filtroFluxo === "TODOS" || specs[k].fluxo === filtroFluxo
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            <FlaskConical className="h-6 w-6 text-brand-600 dark:text-brand-400" />
            Laboratório — Recebimento & Classificação
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            3 Fluxos Oficiais: Classificação MAPA (Grãos), Amiláceos e Condimentos/Aromas/Sal com Checklist de CoA.
          </p>
        </div>

        {/* Filtro Rápido por Fluxo */}
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: "TODOS", label: "Todos (14)" },
            { id: "A", label: "Fluxo A: Grãos MAPA" },
            { id: "B", label: "Fluxo B: Amiláceos" },
            { id: "C", label: "Fluxo C: Condimentos & Sal" },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setFiltroFluxo(f.id as typeof filtroFluxo);
                const first = Object.keys(specs).find((k) => f.id === "TODOS" || specs[k].fluxo === f.id);
                if (first) inicializarInsumo(first, specs);
              }}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                filtroFluxo === f.id
                  ? "bg-brand-600 text-white shadow-sm"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {msg && (
        <div className="rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800">
          {msg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Ficha de Inspeção */}
        <form onSubmit={handleSubmit} className="card space-y-5 p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Ficha de Inspeção</h2>
              {specAtual && (
                <p className="text-xs text-slate-500">
                  {specAtual.categoria} • Destino: <strong>{specAtual.destino}</strong>
                </p>
              )}
            </div>
            {specAtual && (
              <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${FLUXO_LABELS[specAtual.fluxo].cor}`}>
                {FLUXO_LABELS[specAtual.fluxo].nome}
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
              <select className="input-field" value={insumo} onChange={(e) => inicializarInsumo(e.target.value, specs)}>
                {insumosFiltrados.map((i) => (
                  <option key={i} value={i}>{i}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-field">Nota Fiscal *</label>
              <input className="input-field" value={notaFiscal} onChange={(e) => setNotaFiscal(e.target.value)} required />
            </div>
            <div>
              <label className="label-field">Lote Fornecedor *</label>
              <input className="input-field" value={lote} onChange={(e) => setLote(e.target.value)} required />
            </div>
          </div>

          {/* BLOCO FLUXO A: Classificação Oficial MAPA (Grupo / Subgrupo / Classe) */}
          {specAtual?.mapa_config && (
            <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4 space-y-3 dark:border-emerald-800/50 dark:bg-emerald-950/20">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                  <Award className="h-4 w-4" /> Classificação Oficial MAPA
                </span>
                {preview?.tipo_mapa && (
                  <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                    Enquadramento: {preview.tipo_mapa}
                  </span>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                {specAtual.mapa_config.grupos.length > 0 && (
                  <div>
                    <label className="label-field">Grupo</label>
                    <select
                      className="input-field"
                      value={classMapa.grupo}
                      onChange={(e) => setClassMapa({ ...classMapa, grupo: e.target.value })}
                    >
                      {specAtual.mapa_config.grupos.map((g) => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                  </div>
                )}
                {specAtual.mapa_config.subgrupos.length > 0 && (
                  <div>
                    <label className="label-field">Subgrupo</label>
                    <select
                      className="input-field"
                      value={classMapa.subgrupo}
                      onChange={(e) => setClassMapa({ ...classMapa, subgrupo: e.target.value })}
                    >
                      {specAtual.mapa_config.subgrupos.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                )}
                {specAtual.mapa_config.classes.length > 0 && (
                  <div>
                    <label className="label-field">Classe (Cor)</label>
                    <select
                      className="input-field"
                      value={classMapa.classe}
                      onChange={(e) => setClassMapa({ ...classMapa, classe: e.target.value })}
                    >
                      {specAtual.mapa_config.classes.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Calculadora Automática de PMG (3 repetições de 100 grãos) */}
              {specAtual.mapa_config.usa_pmg && (
                <div className="border-t border-emerald-200/70 pt-3 dark:border-emerald-800/50">
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-200">
                      <Calculator className="h-3.5 w-3.5 text-brand-600" /> Calculadora PMG (3 × 100 grãos)
                    </span>
                    <span className="font-extrabold text-brand-700 dark:text-brand-400">
                      PMG = {pmgCalc.pmg} g (Média 100g: {pmgCalc.media_100g} g | DP: ±{pmgCalc.desvio})
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[0, 1, 2].map((idx) => (
                      <div key={idx}>
                        <label className="mb-1 block text-[10px] font-semibold uppercase text-slate-500">
                          Rep. {idx + 1} (100 grãos em g)
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          className="input-field py-1.5 text-xs"
                          value={pmgPesos[idx]}
                          onChange={(e) => {
                            const next: [number, number, number] = [...pmgPesos] as [number, number, number];
                            next[idx] = Number(e.target.value);
                            setPmgPesos(next);
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Parâmetros Físico-Químicos Dinâmicos */}
          {specAtual && (
            <div className="grid gap-3 border-t border-slate-200 pt-4 dark:border-slate-800 sm:grid-cols-2">
              {specAtual.parametros.map((p) => (
                <div key={p.key}>
                  <label className="label-field flex items-center justify-between gap-1">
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

          {/* BLOCO FLUXO C (SAL): Curva Granulométrica ASTM */}
          {specAtual?.usa_curva_peneiras && (
            <div className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-4 space-y-3 dark:border-amber-800/50 dark:bg-amber-950/20">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="flex items-center gap-1.5 font-bold uppercase text-amber-800 dark:text-amber-300">
                  <Layers className="h-4 w-4" /> Curva Granulométrica ASTM (Sal)
                </span>
                <span className="font-bold text-slate-700 dark:text-slate-200">
                  Faixa 30–70 mesh: <strong className="text-brand-700">{total30a70}%</strong> (Soma total: {totalPeneiras}%)
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  { k: "mesh20", l: "20 mesh (0,85mm)" },
                  { k: "mesh30", l: "30 mesh (0,60mm)" },
                  { k: "mesh40", l: "40 mesh (0,42mm)" },
                  { k: "mesh50", l: "50 mesh (0,30mm)" },
                  { k: "mesh70", l: "70 mesh (0,21mm)" },
                  { k: "mesh100", l: "100 mesh (0,15mm)" },
                  { k: "fundo", l: "Fundo (<0,15mm)" },
                ].map((m) => (
                  <div key={m.k}>
                    <label className="mb-1 block text-[10px] font-semibold text-slate-500">{m.l}</label>
                    <input
                      type="number"
                      step="1"
                      min={0}
                      max={100}
                      className="input-field py-1.5 text-xs"
                      value={peneiras[m.k as keyof typeof peneiras]}
                      onChange={(e) =>
                        setPeneiras((prev) => ({ ...prev, [m.k]: Number(e.target.value) }))
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CHECKLIST OBRIGATÓRIO DE CoA DO FORNECEDOR */}
          {specAtual && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2.5 dark:border-slate-800 dark:bg-slate-800/50">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">
                <CheckSquare className="h-4 w-4 text-brand-600" />
                Checklist Obrigatório de CoA (Laudo do Fornecedor)
              </div>

              {specAtual.coa_requerido.includes("microbiologico") && (
                <label className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 rounded accent-brand-600"
                    checked={!!coa.microbiologico}
                    onChange={(e) => setCoa({ ...coa, microbiologico: e.target.checked })}
                  />
                  <span>
                    <strong>Laudo Microbiológico conforme (IN 161/2022 ANVISA):</strong> Bolores/leveduras, <em>Salmonella</em> spp., <em>E. coli</em> e <em>Bacillus cereus</em>.
                  </span>
                </label>
              )}

              {specAtual.coa_requerido.includes("micotoxinas") && (
                <label className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 rounded accent-brand-600"
                    checked={!!coa.micotoxinas}
                    onChange={(e) => setCoa({ ...coa, micotoxinas: e.target.checked })}
                  />
                  <span>
                    <strong>Laudo de Micotoxinas conforme (IN 160/2022 ANVISA):</strong> Aflatoxinas (B1+B2+G1+G2), Fumonisinas (B1+B2), Zearalenona e DON.
                  </span>
                </label>
              )}

              {specAtual.coa_requerido.includes("especifico") && (
                <label className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 rounded accent-brand-600"
                    checked={!!coa.especifico}
                    onChange={(e) => setCoa({ ...coa, especifico: e.target.checked })}
                  />
                  <span>
                    <strong>Parâmetro Terceirizado:</strong> {specAtual.coa_especifico_label}
                  </span>
                </label>
              )}

              {preview?.coa_bloqueado && (
                <div className="mt-2 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs font-semibold text-red-700">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  Aprovação bloqueada: sem a confirmação do CoA do fornecedor, o lote será retido em Quarentena!
                </div>
              )}
            </div>
          )}

          <button type="submit" className="btn-primary w-full">
            Registrar Laudo Completo e Finalizar
          </button>
        </form>

        {/* Monitor Regulatório em Tempo Real */}
        <div className="space-y-5 lg:col-span-5">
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
                  <div className="mt-2 flex items-center justify-center gap-2">
                    <StatusBadge status={preview.status_final} />
                    {preview.tipo_mapa && (
                      <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-[11px] font-bold text-white dark:bg-slate-700">
                        {preview.tipo_mapa}
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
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
                Base Legal Aplicada ({insumo})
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

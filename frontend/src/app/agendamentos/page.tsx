"use client";

import React, { useEffect, useState } from "react";
import { CalendarClock, CheckCircle2, AlertTriangle } from "lucide-react";
import { apiFetch, formatDateBR, formatKg } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

interface Fornecedor {
  id: number;
  nome_empresa: string;
  cnpj: string;
}

interface CapacidadeResp {
  data: string;
  ocupadas: number;
  capacidade_maxima: number;
  percentual: number;
  status_doca: string;
  pedidos_erp: { numero_pedido: string; insumo: string; quantidade_autorizada: number }[];
}

export default function AgendamentosPage() {
  const { user } = useAuth();
  const [fornecedores, setFornecedores] = useState<Fornecedor[]>([]);
  const [form, setForm] = useState({
    fornecedor_cnpj: "",
    tipo_insumo: "Milho em grãos",
    quantidade_esperada: 36000,
    placa_caminhao: "",
    nome_motorista: "",
    nota_fiscal: "",
    data_agendada: new Date().toISOString().slice(0, 10),
  });
  const [cap, setCap] = useState<CapacidadeResp | null>(null);
  const [msg, setMsg] = useState("");
  const [erro, setErro] = useState("");

  useEffect(() => {
    if (user?.perfil === "Fornecedor" && user.fornecedor_cnpj) {
      setForm((f) => ({ ...f, fornecedor_cnpj: user.fornecedor_cnpj || "" }));
    } else if (user) {
      apiFetch<Fornecedor[]>("/fornecedores").then(setFornecedores).catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    if (!form.data_agendada || !user) return;
    const cnpjParam = form.fornecedor_cnpj ? `&fornecedor_cnpj=${encodeURIComponent(form.fornecedor_cnpj)}` : "";
    apiFetch<CapacidadeResp>(`/agendamentos/capacidade?data=${form.data_agendada}${cnpjParam}`)
      .then(setCap)
      .catch(() => {});
  }, [form.data_agendada, form.fornecedor_cnpj, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    setErro("");
    try {
      await apiFetch("/agendamentos", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setMsg(`Entrega de ${form.tipo_insumo} agendada com sucesso para ${formatDateBR(form.data_agendada)}!`);
      setForm((f) => ({ ...f, nota_fiscal: "", placa_caminhao: "", nome_motorista: "" }));
    } catch (err: unknown) {
      setErro(err instanceof Error ? err.message : "Erro ao agendar.");
    }
  };

  const fornNome =
    user?.perfil === "Fornecedor"
      ? user.nome
      : fornecedores.find((f) => f.cnpj === form.fornecedor_cnpj)?.nome_empresa || "—";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
          <CalendarClock className="h-6 w-6 text-brand-700" /> Agendamento de Entregas
        </h1>
        <p className="text-sm text-slate-500">Reserve janelas na doca com validação de capacidade e pedidos ERP.</p>
      </div>

      {msg && <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">{msg}</div>}
      {erro && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{erro}</div>}

      <div className="grid gap-6 lg:grid-cols-12">
        <form onSubmit={handleSubmit} className="card space-y-4 p-6 lg:col-span-6">
          <h2 className="text-base font-semibold text-slate-900">Solicitação de Janela</h2>

          {user?.perfil === "Fornecedor" ? (
            <div className="rounded-lg bg-brand-50 px-3.5 py-2.5 text-sm font-medium text-brand-800">
              Empresa Vinculada: <strong>{user.nome}</strong> ({user.fornecedor_cnpj})
            </div>
          ) : (
            <div>
              <label className="label-field">Fornecedor *</label>
              <select
                className="input-field"
                value={form.fornecedor_cnpj}
                onChange={(e) => setForm({ ...form, fornecedor_cnpj: e.target.value })}
                required
              >
                <option value="">Escolha o fornecedor...</option>
                {fornecedores.map((f) => (
                  <option key={f.id} value={f.cnpj}>{f.nome_empresa} ({f.cnpj})</option>
                ))}
              </select>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label-field">Tipo de Insumo *</label>
              <select
                className="input-field"
                value={form.tipo_insumo}
                onChange={(e) => setForm({ ...form, tipo_insumo: e.target.value })}
                required
              >
                {[
                  "Milho em grãos",
                  "Milho de pipoca",
                  "Canjica branca",
                  "Amido de milho",
                  "Pimenta-do-reino",
                  "Extrato de urucum",
                  "Semente de urucum",
                  "Cominho",
                  "Louro",
                  "Orégano",
                  "Aroma de cebola",
                  "Aroma de alho",
                  "Realçador de sabor",
                  "Sal (refinado/moído)",
                ].map((ins) => (
                  <option key={ins} value={ins}>{ins}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-field">Quantidade Esperada (Kg) *</label>
              <input
                type="number"
                min={1}
                step={100}
                className="input-field"
                value={form.quantidade_esperada}
                onChange={(e) => setForm({ ...form, quantidade_esperada: Number(e.target.value) })}
                required
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label-field">Placa do Veículo *</label>
              <input className="input-field uppercase" value={form.placa_caminhao} onChange={(e) => setForm({ ...form, placa_caminhao: e.target.value })} required />
            </div>
            <div>
              <label className="label-field">Motorista</label>
              <input className="input-field" value={form.nome_motorista} onChange={(e) => setForm({ ...form, nome_motorista: e.target.value })} />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label-field">Nota Fiscal (Única) *</label>
              <input className="input-field" value={form.nota_fiscal} onChange={(e) => setForm({ ...form, nota_fiscal: e.target.value })} required />
            </div>
            <div>
              <label className="label-field">Data da Entrega *</label>
              <input type="date" className="input-field" value={form.data_agendada} onChange={(e) => setForm({ ...form, data_agendada: e.target.value })} required />
            </div>
          </div>

          <button type="submit" className="btn-primary w-full">Registrar Agendamento</button>
        </form>

        <div className="space-y-5 lg:col-span-6">
          {/* Preview Ticket */}
          <div className="card p-6">
            <div className="border-b border-dashed border-slate-300 pb-3 text-center">
              <div className="text-sm font-bold uppercase tracking-wider text-slate-800">Ticket de Entrada (Doca)</div>
              <div className="text-[11px] text-slate-400">AUTOGERAÇÃO QUALIHUB</div>
            </div>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-slate-500">Fornecedor</dt><dd className="font-semibold">{fornNome}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Insumo</dt><dd className="font-semibold">{form.tipo_insumo || "—"}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Volume</dt><dd className="font-semibold">{formatKg(form.quantidade_esperada)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Placa</dt><dd className="font-mono font-semibold">{form.placa_caminhao.toUpperCase() || "—"}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Nota Fiscal</dt><dd className="font-semibold">{form.nota_fiscal || "—"}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Data</dt><dd className="font-semibold">{formatDateBR(form.data_agendada)}</dd></div>
            </dl>
          </div>

          {/* Capacidade da Doca */}
          {cap && (
            <div className="card p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">Ocupação da Doca ({formatDateBR(cap.data)})</h3>
                <span className="text-xs font-bold text-slate-700">{cap.ocupadas} / {cap.capacidade_maxima} vagas</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full transition-all ${
                    cap.status_doca === "esgotada" ? "bg-red-600" : cap.status_doca === "critica" ? "bg-amber-500" : "bg-emerald-500"
                  }`}
                  style={{ width: `${cap.percentual}%` }}
                />
              </div>
              {cap.pedidos_erp.length > 0 && (
                <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <div className="mb-1.5 text-xs font-semibold uppercase text-slate-600">Pedidos ERP Abertos</div>
                  {cap.pedidos_erp.map((p) => (
                    <div key={p.numero_pedido} className="flex items-center justify-between text-xs py-1">
                      <span><strong>{p.numero_pedido}</strong> • {p.insumo}</span>
                      <span className="font-semibold text-brand-700">{formatKg(p.quantidade_autorizada)}</span>
                    </div>
                  ))}
                  {cap.pedidos_erp.some((p) => p.insumo.toLowerCase() === form.tipo_insumo.toLowerCase()) ? (
                    <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Insumo presente em Pedido de Compra ERP.
                    </div>
                  ) : (
                    <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-amber-700">
                      <AlertTriangle className="h-3.5 w-3.5" /> Insumo não encontrado nos pedidos ERP abertos deste fornecedor.
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

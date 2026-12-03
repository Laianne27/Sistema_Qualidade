"use client";

import React, { useEffect, useState } from "react";
import { Building2, Plus, Search } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface Fornecedor {
  id: number;
  nome_empresa: string;
  cnpj: string;
  endereco: string;
  email: string;
  telefone: string;
}

export default function FornecedoresPage() {
  const [lista, setLista] = useState<Fornecedor[]>([]);
  const [busca, setBusca] = useState("");
  const [form, setForm] = useState({ nome_empresa: "", cnpj: "", telefone: "", email: "", endereco: "" });
  const [feedback, setFeedback] = useState("");

  const carregar = async (q = "") => {
    const data = await apiFetch<Fornecedor[]>(`/fornecedores?busca=${encodeURIComponent(q)}`);
    setLista(data);
  };

  useEffect(() => {
    carregar();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback("");
    try {
      await apiFetch("/fornecedores", { method: "POST", body: JSON.stringify(form) });
      setForm({ nome_empresa: "", cnpj: "", telefone: "", email: "", endereco: "" });
      setFeedback("Fornecedor cadastrado com sucesso!");
      await carregar(busca);
    } catch (err: unknown) {
      setFeedback(err instanceof Error ? err.message : "Erro ao cadastrar.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
          <Building2 className="h-6 w-6 text-brand-700" /> Cadastro de Fornecedores
        </h1>
        <p className="text-sm text-slate-500">Gerenciamento de parceiros comerciais com validação de CNPJ único.</p>
      </div>

      {feedback && (
        <div className="rounded-lg border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800">
          {feedback}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <form onSubmit={handleSubmit} className="card space-y-4 p-6 lg:col-span-5">
          <h2 className="text-base font-semibold text-slate-900">Novo Fornecedor</h2>
          <div>
            <label className="label-field">Razão Social *</label>
            <input className="input-field" value={form.nome_empresa} onChange={(e) => setForm({ ...form, nome_empresa: e.target.value })} required />
          </div>
          <div>
            <label className="label-field">CNPJ *</label>
            <input className="input-field" value={form.cnpj} onChange={(e) => setForm({ ...form, cnpj: e.target.value })} placeholder="00.000.000/0000-00" required />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label-field">Telefone *</label>
              <input className="input-field" value={form.telefone} onChange={(e) => setForm({ ...form, telefone: e.target.value })} required />
            </div>
            <div>
              <label className="label-field">E-mail *</label>
              <input type="email" className="input-field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </div>
          </div>
          <div>
            <label className="label-field">Endereço *</label>
            <input className="input-field" value={form.endereco} onChange={(e) => setForm({ ...form, endereco: e.target.value })} required />
          </div>
          <button type="submit" className="btn-primary w-full">
            <Plus className="h-4 w-4" /> Salvar Fornecedor
          </button>
        </form>

        <div className="card p-6 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-slate-900">Parceiros Cadastrados ({lista.length})</h2>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                className="input-field pl-9"
                placeholder="Buscar nome ou CNPJ..."
                value={busca}
                onChange={(e) => {
                  setBusca(e.target.value);
                  carregar(e.target.value);
                }}
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-3 py-2">Empresa</th>
                  <th className="px-3 py-2">CNPJ</th>
                  <th className="px-3 py-2">Contato</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {lista.map((f) => (
                  <tr key={f.id}>
                    <td className="px-3 py-2.5 font-medium text-slate-900">{f.nome_empresa}</td>
                    <td className="px-3 py-2.5 font-mono text-xs text-slate-600">{f.cnpj}</td>
                    <td className="px-3 py-2.5 text-xs text-slate-600">
                      <div>{f.email}</div>
                      <div>{f.telefone}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

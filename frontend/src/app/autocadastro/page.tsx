"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Building2, CheckCircle2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { AuthUser, useAuth } from "@/contexts/AuthContext";

export default function AutocadastroPage() {
  const { setSession } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({
    nome_empresa: "",
    cnpj: "",
    telefone: "",
    email: "",
    endereco: "",
  });
  const [erro, setErro] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro("");
    setBusy(true);
    try {
      const res = await apiFetch<{ access_token?: string; user?: AuthUser }>("/fornecedores", {
        method: "POST",
        body: JSON.stringify(form),
      });
      if (res.access_token && res.user) {
        setSession(res.access_token, res.user);
        router.push("/");
      } else {
        router.push("/login");
      }
    } catch (err: unknown) {
      setErro(err instanceof Error ? err.message : "Erro ao cadastrar empresa.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-lg space-y-5">
        <Link href="/login" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-brand-700">
          <ArrowLeft className="h-4 w-4" /> Voltar para o Login
        </Link>

        <div className="card p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Autocadastro de Fornecedor</h1>
              <p className="text-xs text-slate-500">Ambiente isolado e seguro — seus dados são privados.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label-field">Razão Social / Nome da Empresa *</label>
              <input
                className="input-field"
                value={form.nome_empresa}
                onChange={(e) => setForm({ ...form, nome_empresa: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label-field">CNPJ *</label>
              <input
                className="input-field"
                value={form.cnpj}
                onChange={(e) => setForm({ ...form, cnpj: e.target.value })}
                placeholder="00.000.000/0000-00"
                required
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label-field">Telefone *</label>
                <input
                  className="input-field"
                  value={form.telefone}
                  onChange={(e) => setForm({ ...form, telefone: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="label-field">E-mail de Contato *</label>
                <input
                  type="email"
                  className="input-field"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
            </div>
            <div>
              <label className="label-field">Endereço Completo *</label>
              <input
                className="input-field"
                value={form.endereco}
                onChange={(e) => setForm({ ...form, endereco: e.target.value })}
                required
              />
            </div>

            {erro && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
                {erro}
              </div>
            )}

            <button type="submit" disabled={busy} className="btn-primary w-full">
              <CheckCircle2 className="h-4 w-4" />
              {busy ? "Cadastrando..." : "Concluir Autocadastro e Acessar"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

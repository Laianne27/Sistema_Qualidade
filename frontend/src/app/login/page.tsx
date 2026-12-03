"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Building2, KeyRound, Truck } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export default function LoginPage() {
  const { loginInternal, loginSupplier } = useAuth();
  const router = useRouter();
  const [modo, setModo] = useState<"interno" | "fornecedor">("interno");
  const [username, setUsername] = useState("");
  const [senha, setSenha] = useState("");
  const [cnpj, setCnpj] = useState("");
  const [erro, setErro] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro("");
    setBusy(true);
    try {
      if (modo === "interno") {
        await loginInternal(username, senha);
      } else {
        await loginSupplier(cnpj);
      }
      router.push("/");
    } catch (err: unknown) {
      setErro(err instanceof Error ? err.message : "Erro ao autenticar.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-100 via-brand-50/40 to-slate-100 p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-700 text-lg font-extrabold text-white shadow">
            QH
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">QualiHub</h1>
          <p className="mt-1 text-sm text-slate-600">
            Sistema Integrado de Gestão da Qualidade e Recebimento
          </p>
        </div>

        <div className="card p-6">
          <div className="mb-5 grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setModo("interno");
                setErro("");
              }}
              className={`flex items-center justify-center gap-2 rounded-md py-2 text-xs font-semibold transition ${
                modo === "interno" ? "bg-white text-brand-700 shadow-sm" : "text-slate-600"
              }`}
            >
              <Building2 className="h-4 w-4" />
              Equipe Interna
            </button>
            <button
              type="button"
              onClick={() => {
                setModo("fornecedor");
                setErro("");
              }}
              className={`flex items-center justify-center gap-2 rounded-md py-2 text-xs font-semibold transition ${
                modo === "fornecedor" ? "bg-white text-brand-700 shadow-sm" : "text-slate-600"
              }`}
            >
              <Truck className="h-4 w-4" />
              Fornecedor
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {modo === "interno" ? (
              <>
                <div>
                  <label className="label-field">Usuário</label>
                  <input
                    className="input-field"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="admin / portaria / laboratorio"
                    required
                  />
                </div>
                <div>
                  <label className="label-field">Senha</label>
                  <input
                    type="password"
                    className="input-field"
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    placeholder="Digite sua senha"
                    required
                  />
                </div>
              </>
            ) : (
              <div>
                <label className="label-field">CNPJ da Empresa</label>
                <input
                  className="input-field"
                  value={cnpj}
                  onChange={(e) => setCnpj(e.target.value)}
                  placeholder="00.000.000/0000-00"
                  required
                />
                <p className="mt-1.5 text-xs text-slate-500">
                  Novo por aqui?{" "}
                  <Link href="/autocadastro" className="font-semibold text-brand-700 hover:underline">
                    Faça o autocadastro seguro da sua empresa
                  </Link>
                </p>
              </div>
            )}

            {erro && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
                {erro}
              </div>
            )}

            <button type="submit" disabled={busy} className="btn-primary w-full">
              <KeyRound className="h-4 w-4" />
              {busy ? "Autenticando..." : "Entrar no Sistema"}
            </button>
          </form>

          {modo === "interno" && (
            <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
              <div className="mb-1 font-semibold text-slate-700">Credenciais de Demonstração:</div>
              <ul className="space-y-0.5">
                <li><strong>Admin:</strong> <code>admin</code> / <code>admin123</code></li>
                <li><strong>Portaria:</strong> <code>portaria</code> / <code>portaria123</code></li>
                <li><strong>Laboratório:</strong> <code>laboratorio</code> / <code>lab123</code></li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

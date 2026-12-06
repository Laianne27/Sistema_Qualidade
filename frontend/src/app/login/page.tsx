"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Building2, KeyRound, ShieldCheck, Truck } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { ThemeToggle } from "@/contexts/ThemeContext";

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
    <div className="relative flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-100 via-brand-50/50 to-slate-100 p-4 dark:from-slate-950 dark:via-brand-950/60 dark:to-slate-950">
      <div className="absolute right-4 top-4 sm:right-6 sm:top-6">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-700 to-brand-500 text-xl font-extrabold text-white shadow-lg shadow-brand-700/25">
            QH
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            QualiHub
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Sistema Integrado de Gestão da Qualidade e Recebimento
          </p>
        </div>

        <div className="card p-6 sm:p-7 shadow-xl shadow-slate-200/60 dark:shadow-none">
          <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => {
                setModo("interno");
                setErro("");
              }}
              className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-semibold transition ${
                modo === "interno"
                  ? "bg-white text-brand-700 shadow-sm dark:bg-slate-900 dark:text-brand-400"
                  : "text-slate-600 dark:text-slate-400"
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
              className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-semibold transition ${
                modo === "fornecedor"
                  ? "bg-white text-brand-700 shadow-sm dark:bg-slate-900 dark:text-brand-400"
                  : "text-slate-600 dark:text-slate-400"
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
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  Novo por aqui?{" "}
                  <Link href="/autocadastro" className="font-semibold text-brand-700 hover:underline dark:text-brand-400">
                    Faça o autocadastro seguro da sua empresa
                  </Link>
                </p>
              </div>
            )}

            {erro && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700 dark:border-red-800/60 dark:bg-red-950/50 dark:text-red-300">
                {erro}
              </div>
            )}

            <button type="submit" disabled={busy} className="btn-primary w-full">
              <KeyRound className="h-4 w-4" />
              {busy ? "Autenticando..." : "Entrar no Sistema"}
            </button>
          </form>

          {modo === "interno" && (
            <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
              <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                <ShieldCheck className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" />
                Credenciais de Demonstração:
              </div>
              <ul className="space-y-1">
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

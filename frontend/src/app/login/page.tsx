"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Building2,
  Factory,
  FlaskConical,
  KeyRound,
  Plug,
  Scale,
  ShieldCheck,
  Truck,
} from "lucide-react";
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
    <div className="relative grid min-h-screen lg:grid-cols-12 bg-[#f4f6f8] dark:bg-[#090f1c]">
      {/* Painel Industrial Esquerdo */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-slate-900 via-brand-950 to-slate-950 p-10 text-white lg:col-span-6 lg:flex xl:col-span-7">
        <div className="pointer-events-none absolute -left-20 top-1/4 h-72 w-72 rounded-full bg-brand-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -right-16 bottom-10 h-64 w-64 rounded-full bg-amber-500/10 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-lg">
            <Factory className="h-6 w-6 text-white" />
          </div>
          <div>
            <div className="text-xl font-extrabold tracking-tight">QualiHub</div>
            <div className="text-[11px] font-semibold uppercase tracking-widest text-brand-400">
              Ecossistema Industrial de Qualidade
            </div>
          </div>
        </div>

        <div className="relative max-w-lg space-y-6">
          <h2 className="text-3xl font-extrabold leading-tight tracking-tight xl:text-4xl">
            Controle completo da portaria ao laboratório, em um único lugar.
          </h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Projetado para pequenas e médias indústrias alimentícias substituírem planilhas dispersas por um fluxo digital auditável, ágil e conectado ao ERP.
          </p>

          <div className="grid gap-3 sm:grid-cols-2 pt-2">
            {[
              { icon: Truck, title: "Portaria & Docas", desc: "Janelas programadas e fila em tempo real" },
              { icon: Scale, title: "Balança Rodoviária", desc: "Peso bruto, tara e quebra automática" },
              { icon: FlaskConical, title: "Motor MAPA / ANVISA", desc: "Laudos automáticos e certificado HTML" },
              { icon: Plug, title: "Hub ERP & Webhooks", desc: "XML NF-e, CSV de compras e API REST" },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div key={feat.title} className="rounded-xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-sm">
                  <Icon className="mb-2 h-4 w-4 text-brand-400" />
                  <div className="text-xs font-bold text-white">{feat.title}</div>
                  <div className="mt-0.5 text-[11px] text-slate-400">{feat.desc}</div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative text-xs text-slate-400">
          © {new Date().getFullYear()} QualiHub • PostgreSQL + FastAPI + Next.js
        </div>
      </div>

      {/* Painel de Login Direito */}
      <div className="relative flex flex-col items-center justify-center p-6 sm:p-10 lg:col-span-6 xl:col-span-5">
        <div className="absolute right-4 top-4 sm:right-6 sm:top-6">
          <ThemeToggle />
        </div>

        <div className="w-full max-w-md space-y-6">
          <div className="text-center lg:text-left">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-700 text-white shadow lg:hidden">
              <Factory className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Acesse sua conta
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Escolha entre Equipe Interna da planta ou Portal do Fornecedor.
            </p>
          </div>

          <div className="card p-6 sm:p-7">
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
                    Novo parceiro?{" "}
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
    </div>
  );
}

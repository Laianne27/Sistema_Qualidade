"use client";

import React, { useEffect, useState } from "react";
import { Truck, UserPlus } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

interface Fornecedor {
  id: number;
  nome_empresa: string;
}

interface Motorista {
  id: number;
  nome: string;
  cpf: string;
  telefone: string;
  fornecedor_id: number;
  fornecedor_nome: string;
  veiculos: { id: number; placa: string; modelo: string; tipo: string }[];
}

export default function FrotaPage() {
  const { user } = useAuth();
  const [fornecedores, setFornecedores] = useState<Fornecedor[]>([]);
  const [motoristas, setMotoristas] = useState<Motorista[]>([]);
  const [motForm, setMotForm] = useState({ nome: "", cpf: "", telefone: "", fornecedor_id: "" });
  const [veiForm, setVeiForm] = useState({ placa: "", modelo: "", tipo: "Bitrem", motorista_id: "" });
  const [msg, setMsg] = useState("");

  const carregar = async () => {
    const mots = await apiFetch<Motorista[]>("/frota/motoristas");
    setMotoristas(mots);
    if (user?.perfil !== "Fornecedor") {
      const forns = await apiFetch<Fornecedor[]>("/fornecedores");
      setFornecedores(forns);
    }
  };

  useEffect(() => {
    if (user) carregar();
  }, [user]);

  const handleAddMot = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    try {
      await apiFetch("/frota/motoristas", {
        method: "POST",
        body: JSON.stringify({
          nome: motForm.nome,
          cpf: motForm.cpf,
          telefone: motForm.telefone,
          fornecedor_id: user?.perfil === "Fornecedor" ? user.fornecedor_id : Number(motForm.fornecedor_id),
        }),
      });
      setMotForm({ nome: "", cpf: "", telefone: "", fornecedor_id: "" });
      setMsg("Motorista credenciado com sucesso!");
      await carregar();
    } catch (err: unknown) {
      setMsg(err instanceof Error ? err.message : "Erro ao salvar motorista.");
    }
  };

  const handleAddVei = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    try {
      await apiFetch("/frota/veiculos", {
        method: "POST",
        body: JSON.stringify({
          placa: veiForm.placa,
          modelo: veiForm.modelo,
          tipo: veiForm.tipo,
          motorista_id: Number(veiForm.motorista_id),
        }),
      });
      setVeiForm({ placa: "", modelo: "", tipo: "Bitrem", motorista_id: "" });
      setMsg("Veículo cadastrado com sucesso!");
      await carregar();
    } catch (err: unknown) {
      setMsg(err instanceof Error ? err.message : "Erro ao salvar veículo.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
          <Truck className="h-6 w-6 text-brand-700" /> Motoristas e Veículos
        </h1>
        <p className="text-sm text-slate-500">Controle de frotas e credenciamento logístico por fornecedor.</p>
      </div>

      {msg && (
        <div className="rounded-lg border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800">
          {msg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleAddMot} className="card space-y-3 p-6">
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <UserPlus className="h-4 w-4 text-brand-700" /> Cadastrar Motorista
          </h2>
          {user?.perfil !== "Fornecedor" && (
            <select
              className="input-field"
              value={motForm.fornecedor_id}
              onChange={(e) => setMotForm({ ...motForm, fornecedor_id: e.target.value })}
              required
            >
              <option value="">Selecione o Fornecedor...</option>
              {fornecedores.map((f) => (
                <option key={f.id} value={f.id}>{f.nome_empresa}</option>
              ))}
            </select>
          )}
          <input className="input-field" placeholder="Nome Completo *" value={motForm.nome} onChange={(e) => setMotForm({ ...motForm, nome: e.target.value })} required />
          <div className="grid gap-3 sm:grid-cols-2">
            <input className="input-field" placeholder="CPF *" value={motForm.cpf} onChange={(e) => setMotForm({ ...motForm, cpf: e.target.value })} required />
            <input className="input-field" placeholder="Telefone" value={motForm.telefone} onChange={(e) => setMotForm({ ...motForm, telefone: e.target.value })} />
          </div>
          <button type="submit" className="btn-primary w-full">Salvar Motorista</button>
        </form>

        <form onSubmit={handleAddVei} className="card space-y-3 p-6">
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <Truck className="h-4 w-4 text-brand-700" /> Cadastrar Veículo
          </h2>
          <select
            className="input-field"
            value={veiForm.motorista_id}
            onChange={(e) => setVeiForm({ ...veiForm, motorista_id: e.target.value })}
            required
          >
            <option value="">Selecione o Motorista...</option>
            {motoristas.map((m) => (
              <option key={m.id} value={m.id}>{m.nome} ({m.cpf})</option>
            ))}
          </select>
          <div className="grid gap-3 sm:grid-cols-2">
            <input className="input-field uppercase" placeholder="Placa (Ex: AAA1A11) *" value={veiForm.placa} onChange={(e) => setVeiForm({ ...veiForm, placa: e.target.value })} required />
            <input className="input-field" placeholder="Modelo (Ex: Scania R450)" value={veiForm.modelo} onChange={(e) => setVeiForm({ ...veiForm, modelo: e.target.value })} required />
          </div>
          <select className="input-field" value={veiForm.tipo} onChange={(e) => setVeiForm({ ...veiForm, tipo: e.target.value })}>
            {["Truck (Simples)", "Bitrem", "Carreta", "Rodotrem", "Vanderleia", "Outro"].map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <button type="submit" className="btn-primary w-full">Salvar Veículo</button>
        </form>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {motoristas.map((m) => (
          <div key={m.id} className="card p-5">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-slate-900">{m.nome}</h3>
                <p className="text-xs text-slate-500">{m.fornecedor_nome}</p>
              </div>
              <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-700">{m.cpf}</span>
            </div>
            <div className="mt-3 border-t pt-3">
              <div className="mb-1.5 text-xs font-semibold uppercase text-slate-500">
                Veículos Vinculados ({m.veiculos.length})
              </div>
              {m.veiculos.length === 0 ? (
                <p className="text-xs text-slate-400">Nenhum veículo vinculado.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {m.veiculos.map((v) => (
                    <span key={v.id} className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700">
                      <strong>{v.placa}</strong> • {v.modelo} ({v.tipo})
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

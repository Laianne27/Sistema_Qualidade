"use client";

import React, { useEffect, useState } from "react";
import { FileCode2, Plug, Scale, Send, Trash2, Upload } from "lucide-react";
import { API_URL, apiFetch, formatKg } from "@/lib/api";

interface PedidoConciliado {
  id: number;
  numero_pedido: string;
  cnpj_fornecedor: string;
  fornecedor: string;
  insumo: string;
  quantidade_autorizada: number;
  volume_agendado: number;
  saldo: number;
  conciliacao: string;
}

interface WebhookItem { id: number; nome: string; url: string; evento: string; ativo: boolean; }
interface WebhookLogItem { id: number; data_hora: string; evento: string; url: string; status_code: number; sucesso: boolean; resposta: string; }

export default function IntegracoesPage() {
  const [aba, setAba] = useState<"xml" | "csv" | "balanca" | "webhooks" | "api">("xml");
  const [pedidos, setPedidos] = useState<PedidoConciliado[]>([]);
  const [hooks, setHooks] = useState<WebhookItem[]>([]);
  const [logs, setLogs] = useState<WebhookLogItem[]>([]);
  const [whForm, setWhForm] = useState({ nome: "", url: "", evento: "todos" });
  const [balForm, setBalForm] = useState({ nota_fiscal: "", peso_bruto: 51000, peso_tara: 15000, origem_sistema: "Toledo Guardian / Software Balança" });
  const [testUrl, setTestUrl] = useState("https://httpbin.org/post");
  const [msg, setMsg] = useState("");

  const carregar = async () => {
    const [p, h, l] = await Promise.all([
      apiFetch<PedidoConciliado[]>("/integracoes/pedidos"),
      apiFetch<WebhookItem[]>("/integracoes/webhooks"),
      apiFetch<WebhookLogItem[]>("/integracoes/webhooks/logs"),
    ]);
    setPedidos(p);
    setHooks(h);
    setLogs(l);
  };

  useEffect(() => {
    carregar().catch(() => {});
  }, []);

  const uploadArquivo = async (endpoint: string, file: File) => {
    setMsg("");
    const fd = new FormData();
    fd.append("file", file);
    try {
      await apiFetch(endpoint, { method: "POST", body: fd });
      setMsg("Arquivo processado e integrado com sucesso!");
      await carregar();
    } catch (err: unknown) {
      setMsg(err instanceof Error ? err.message : "Erro ao processar arquivo.");
    }
  };

  const criarWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    try {
      await apiFetch("/integracoes/webhooks", { method: "POST", body: JSON.stringify(whForm) });
      setWhForm({ nome: "", url: "", evento: "todos" });
      setMsg("Webhook salvo e ativado!");
      await carregar();
    } catch (err: unknown) {
      setMsg(err instanceof Error ? err.message : "Erro ao salvar webhook.");
    }
  };

  const testarWebhook = async () => {
    setMsg("");
    try {
      const res = await apiFetch<{ sucesso: boolean; status_code: number; resposta: string }>("/integracoes/webhooks/test", {
        method: "POST",
        body: JSON.stringify({ url: testUrl }),
      });
      setMsg(res.sucesso ? `Webhook entregue! HTTP ${res.status_code}` : `Falha (HTTP ${res.status_code}): ${res.resposta}`);
      await carregar();
    } catch (err: unknown) {
      setMsg(err instanceof Error ? err.message : "Erro no disparo.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
          <Plug className="h-6 w-6 text-brand-700" /> Hub de Integrações e Ecossistema
        </h1>
        <p className="text-sm text-slate-500">XML NF-e, Pedidos ERP (CSV), Webhooks HTTP POST reais e API REST FastAPI.</p>
      </div>

      {msg && <div className="rounded-lg border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800">{msg}</div>}

      <div className="flex flex-wrap gap-2">
        {[
          { id: "xml", label: "XML NF-e" },
          { id: "csv", label: "Pedidos ERP (CSV)" },
          { id: "balanca", label: "Balança Externa" },
          { id: "webhooks", label: "Webhooks Reais" },
          { id: "api", label: "API REST & Swagger" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setAba(t.id as typeof aba)}
            className={aba === t.id ? "btn-primary" : "btn-secondary"}
          >
            {t.label}
          </button>
        ))}
      </div>

      {aba === "xml" && (
        <div className="card space-y-4 p-6">
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <FileCode2 className="h-4 w-4 text-brand-700" /> Leitor Inteligente de XML NF-e
          </h2>
          <p className="text-sm text-slate-600">
            Envie o XML de uma Nota Fiscal Eletrônica para autocadastrar o fornecedor (se novo) e agendar a carga automaticamente para hoje.
          </p>
          <label className="btn-primary cursor-pointer w-fit">
            <Upload className="h-4 w-4" /> Selecionar XML NF-e
            <input
              type="file"
              accept=".xml"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && uploadArquivo("/integracoes/xml-nfe", e.target.files[0])}
            />
          </label>
        </div>
      )}

      {aba === "csv" && (
        <div className="space-y-4">
          <div className="card space-y-4 p-6">
            <h2 className="text-base font-semibold text-slate-900">Importar Pedidos de Compra ERP (CSV)</h2>
            <p className="text-xs text-slate-500">
              Colunas esperadas: <code>NumeroPedido,CNPJFornecedor,Insumo,QuantidadeAutorizada</code>
            </p>
            <label className="btn-primary cursor-pointer w-fit">
              <Upload className="h-4 w-4" /> Enviar CSV e Salvar no PostgreSQL
              <input
                type="file"
                accept=".csv"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && uploadArquivo("/integracoes/pedidos-csv", e.target.files[0])}
              />
            </label>
          </div>

          <div className="card p-6">
            <h3 className="mb-3 text-base font-semibold text-slate-900">Conciliação Automática: Pedidos ERP vs. Agendamentos</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b bg-slate-50 uppercase text-slate-500">
                  <tr>
                    <th className="px-3 py-2">Pedido</th>
                    <th className="px-3 py-2">Fornecedor</th>
                    <th className="px-3 py-2">Insumo</th>
                    <th className="px-3 py-2">Autorizado</th>
                    <th className="px-3 py-2">Agendado</th>
                    <th className="px-3 py-2">Conciliação</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {pedidos.map((p) => (
                    <tr key={p.id}>
                      <td className="px-3 py-2 font-mono font-semibold">{p.numero_pedido}</td>
                      <td className="px-3 py-2">{p.fornecedor}</td>
                      <td className="px-3 py-2">{p.insumo}</td>
                      <td className="px-3 py-2">{formatKg(p.quantidade_autorizada)}</td>
                      <td className="px-3 py-2">{formatKg(p.volume_agendado)}</td>
                      <td className="px-3 py-2 font-semibold">{p.conciliacao}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {aba === "balanca" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setMsg("");
              try {
                const res = await apiFetch<{
                  nota_fiscal: string;
                  peso_liquido: number;
                  diferenca_percentual: number;
                  fora_tolerancia: boolean;
                }>("/integracoes/pesagem-balanca", {
                  method: "POST",
                  body: JSON.stringify(balForm),
                });
                setMsg(
                  `Ticket da balança integrado para ${res.nota_fiscal}! Líquido: ${formatKg(res.peso_liquido)} (Desvio: ${res.diferenca_percentual}%${res.fora_tolerancia ? " — FORA DA TOLERÂNCIA" : " — OK"}).`
                );
              } catch (err: unknown) {
                setMsg(err instanceof Error ? err.message : "Erro ao integrar pesagem.");
              }
            }}
            className="card space-y-4 p-6"
          >
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <Scale className="h-4 w-4 text-brand-700" /> Receber Peso de Balança Externa
            </h2>
            <p className="text-xs text-slate-500">
              Se a fábrica já possui software próprio de balança (Toledo, Filizola, Saturno), ele pode enviar o peso bruto e a tara automaticamente para o QualiHub cruzar com a Nota Fiscal e a Qualidade.
            </p>
            <div>
              <label className="label-field">Nota Fiscal do Agendamento *</label>
              <input
                className="input-field"
                placeholder="Ex: NF-261206-01"
                value={balForm.nota_fiscal}
                onChange={(e) => setBalForm({ ...balForm, nota_fiscal: e.target.value })}
                required
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="label-field">Peso Bruto (Kg) *</label>
                <input
                  type="number"
                  step="50"
                  className="input-field"
                  value={balForm.peso_bruto}
                  onChange={(e) => setBalForm({ ...balForm, peso_bruto: Number(e.target.value) })}
                  required
                />
              </div>
              <div>
                <label className="label-field">Peso Tara (Kg) *</label>
                <input
                  type="number"
                  step="50"
                  className="input-field"
                  value={balForm.peso_tara}
                  onChange={(e) => setBalForm({ ...balForm, peso_tara: Number(e.target.value) })}
                  required
                />
              </div>
            </div>
            <div>
              <label className="label-field">Sistema de Origem</label>
              <input
                className="input-field"
                value={balForm.origem_sistema}
                onChange={(e) => setBalForm({ ...balForm, origem_sistema: e.target.value })}
              />
            </div>
            <button type="submit" className="btn-primary w-full">
              Simular Envio do Software da Balança
            </button>
          </form>

          <div className="card space-y-4 p-6">
            <h3 className="text-base font-semibold text-slate-900">Endpoint de Integração Direta (TI / Balança)</h3>
            <p className="text-xs text-slate-500">
              O integrador da balança ou um script leve na guarita faz um <code>POST</code> com o ticket assim que o caminhão sai da balança:
            </p>
            <pre className="overflow-x-auto rounded-xl bg-slate-900 p-4 text-xs text-slate-100">
{`curl -X POST "${API_URL}/integracoes/pesagem-balanca" \\
  -H "Authorization: Bearer SEU_TOKEN_JWT" \\
  -H "Content-Type: application/json" \\
  -d '{
    "nota_fiscal": "NF-261206-01",
    "peso_bruto": 51000,
    "peso_tara": 15000,
    "origem_sistema": "Toledo Guardian"
  }'`}
            </pre>
          </div>
        </div>
      )}

      {aba === "webhooks" && (
        <div className="space-y-6">
          <form onSubmit={criarWebhook} className="card grid gap-3 p-6 sm:grid-cols-4">
            <input className="input-field" placeholder="Nome (ex: ERP / n8n)" value={whForm.nome} onChange={(e) => setWhForm({ ...whForm, nome: e.target.value })} required />
            <input className="input-field sm:col-span-2" placeholder="https://..." value={whForm.url} onChange={(e) => setWhForm({ ...whForm, url: e.target.value })} required />
            <select className="input-field" value={whForm.evento} onChange={(e) => setWhForm({ ...whForm, evento: e.target.value })}>
              <option value="todos">Todos os eventos</option>
              <option value="qualidade.analise.finalizada">Análise finalizada</option>
              <option value="qualidade.quarentena.decisao">Decisão quarentena</option>
            </select>
            <button type="submit" className="btn-primary sm:col-span-4">Salvar Webhook Ativo</button>
          </form>

          <div className="card space-y-3 p-6">
            <h3 className="text-base font-semibold text-slate-900">Webhooks Configurados ({hooks.length})</h3>
            {hooks.map((h) => (
              <div key={h.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-xs">
                <div>
                  <strong>{h.nome}</strong> • <code className="text-brand-700">{h.url}</code> ({h.evento})
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={async () => {
                      await apiFetch(`/integracoes/webhooks/${h.id}/toggle`, { method: "PATCH" });
                      await carregar();
                    }}
                    className="btn-secondary px-2.5 py-1 text-xs"
                  >
                    {h.ativo ? "Pausar" : "Ativar"}
                  </button>
                  <button
                    onClick={async () => {
                      await apiFetch(`/integracoes/webhooks/${h.id}`, { method: "DELETE" });
                      await carregar();
                    }}
                    className="btn-secondary px-2.5 py-1 text-xs text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}

            <div className="flex flex-wrap gap-2 border-t pt-4">
              <input className="input-field flex-1" value={testUrl} onChange={(e) => setTestUrl(e.target.value)} />
              <button onClick={testarWebhook} className="btn-primary">
                <Send className="h-4 w-4" /> Testar HTTP POST Real
              </button>
            </div>
          </div>

          <div className="card p-6">
            <h3 className="mb-3 text-base font-semibold text-slate-900">Logs de Disparo</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b bg-slate-50 uppercase text-slate-500">
                  <tr>
                    <th className="px-3 py-2">Data/Hora</th>
                    <th className="px-3 py-2">Evento</th>
                    <th className="px-3 py-2">URL</th>
                    <th className="px-3 py-2">HTTP</th>
                    <th className="px-3 py-2">Resultado</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {logs.map((l) => (
                    <tr key={l.id}>
                      <td className="px-3 py-2">{l.data_hora}</td>
                      <td className="px-3 py-2 font-mono">{l.evento}</td>
                      <td className="px-3 py-2 truncate max-w-[200px]">{l.url}</td>
                      <td className="px-3 py-2">{l.status_code}</td>
                      <td className="px-3 py-2">{l.sucesso ? "✅ Sucesso" : "❌ Falha"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {aba === "api" && (
        <div className="card space-y-4 p-6">
          <h2 className="text-base font-semibold text-slate-900">API REST Real (FastAPI + OpenAPI)</h2>
          <p className="text-sm text-slate-600">
            Diferente da versão anterior, agora o QualiHub expõe endpoints REST reais prontos para Power BI, ERPs e automações.
          </p>
          <a
            href={`${API_URL.replace("/api/v1", "")}/docs`}
            target="_blank"
            rel="noreferrer"
            className="btn-primary w-fit"
          >
            Abrir Documentação Interativa (Swagger UI)
          </a>
          <pre className="overflow-x-auto rounded-lg bg-slate-900 p-4 text-xs text-slate-100">
{`curl -X GET "${API_URL}/integracoes/laudos" \\
  -H "Authorization: Bearer SEU_TOKEN_JWT" \\
  -H "Content-Type: application/json"`}
          </pre>
        </div>
      )}
    </div>
  );
}

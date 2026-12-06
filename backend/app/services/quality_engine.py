from datetime import datetime
from typing import Any

LISTA_INSUMOS = [
    "Milho em Grão",
    "Milho de Pipoca",
    "Amido de Milho",
    "Farinha de Milho (Fubá)",
    "Canjiquinha / Grits de Milho",
    "Sal Refinado Iodado",
    "Especiarias e Condimentos",
    "Aroma de Queijo / Tempero Pronto",
]


def avaliar_analise(
    insumo: str,
    umidade: float,
    pureza: float | None = None,
    aflatoxina: float | None = None,
    capacidade_expansao: float | None = None,
    peso_hectolitrico: float | None = None,
    teor_cinzas: float | None = None,
    teor_ferro: float | None = None,
) -> dict[str, Any]:
    """
    Motor de Decisão Regulatório MAPA/ANVISA focado em derivados de milho, sal e especiarias.
    Retorna status_final ('Aprovado', 'Aprovado com Restrição', 'Quarentena') e detalhes por parâmetro.
    """
    detalhes: list[dict[str, Any]] = []

    # 1. Umidade específica por insumo
    if insumo in ("Milho em Grão", "Farinha de Milho (Fubá)"):
        if umidade <= 14.0:
            st_u, desc_u = "Aprovado", "Dentro do limite (<= 14,0% — IN 60/2011 MAPA)"
        elif umidade <= 15.0:
            st_u, desc_u = "Aprovado com Restrição", "Tolerado com desconto (14,1% - 15,0%)"
        else:
            st_u, desc_u = "Reprovado", "Excedeu limite máximo (> 15,0%)"
        detalhes.append({"parametro": "Umidade", "status": st_u, "valor": umidade, "unidade": "%", "limite": "<= 14,0%", "descricao": desc_u})

    elif insumo == "Milho de Pipoca":
        if 13.5 <= umidade <= 14.5:
            st_u, desc_u = "Aprovado", "Faixa ideal de estouro (13,5% - 14,5% — IN 61/2011 MAPA)"
        else:
            st_u, desc_u = "Reprovado", "Fora da faixa ideal (gera piruá)"
        detalhes.append({"parametro": "Umidade", "status": st_u, "valor": umidade, "unidade": "%", "limite": "13,5% - 14,5%", "descricao": desc_u})

    elif insumo == "Amido de Milho":
        st_u = "Aprovado" if umidade <= 14.0 else "Reprovado"
        desc_u = "Dentro da RDC 711/2022 ANVISA (<= 14,0%)" if st_u == "Aprovado" else "Umidade excessiva no amido (> 14,0%)"
        detalhes.append({"parametro": "Umidade", "status": st_u, "valor": umidade, "unidade": "%", "limite": "<= 14,0%", "descricao": desc_u})

    elif insumo == "Canjiquinha / Grits de Milho":
        if umidade <= 13.5:
            st_u, desc_u = "Aprovado", "Ideal para extrusão/processamento (<= 13,5%)"
        elif umidade <= 14.5:
            st_u, desc_u = "Aprovado com Restrição", "Tolerado com ajuste de processo (13,6% - 14,5%)"
        else:
            st_u, desc_u = "Reprovado", "Umidade acima do limite (> 14,5%)"
        detalhes.append({"parametro": "Umidade", "status": st_u, "valor": umidade, "unidade": "%", "limite": "<= 13,5%", "descricao": desc_u})

    elif insumo == "Sal Refinado Iodado":
        if umidade <= 0.5:
            st_u, desc_u = "Aprovado", "Sal seco dentro da RDC 604/2022 ANVISA (<= 0,5%)"
        elif umidade <= 1.0:
            st_u, desc_u = "Aprovado com Restrição", "Umidade limítrofe — risco de empedramento (0,6% - 1,0%)"
        else:
            st_u, desc_u = "Reprovado", "Sal úmido fora de especificação (> 1,0%)"
        detalhes.append({"parametro": "Umidade", "status": st_u, "valor": umidade, "unidade": "%", "limite": "<= 0,5%", "descricao": desc_u})

    elif insumo == "Especiarias e Condimentos":
        if umidade <= 12.0:
            st_u, desc_u = "Aprovado", "Dentro da RDC 716/2022 ANVISA (<= 12,0%)"
        elif umidade <= 13.0:
            st_u, desc_u = "Aprovado com Restrição", "Tolerado sob monitoramento microbiológico (12,1% - 13,0%)"
        else:
            st_u, desc_u = "Reprovado", "Risco de fungos/micotoxinas (> 13,0%)"
        detalhes.append({"parametro": "Umidade", "status": st_u, "valor": umidade, "unidade": "%", "limite": "<= 12,0%", "descricao": desc_u})

    elif insumo == "Aroma de Queijo / Tempero Pronto":
        if umidade <= 6.0:
            st_u, desc_u = "Aprovado", "Pó estável sem aglomeração (<= 6,0%)"
        elif umidade <= 7.5:
            st_u, desc_u = "Aprovado com Restrição", "Tolerado com restrição de shelf-life (6,1% - 7,5%)"
        else:
            st_u, desc_u = "Reprovado", "Umidade excessiva em tempero em pó (> 7,5%)"
        detalhes.append({"parametro": "Umidade", "status": st_u, "valor": umidade, "unidade": "%", "limite": "<= 6,0%", "descricao": desc_u})

    else:
        st_u = "Aprovado" if umidade <= 14.0 else ("Aprovado com Restrição" if umidade <= 15.0 else "Reprovado")
        detalhes.append({"parametro": "Umidade", "status": st_u, "valor": umidade, "unidade": "%", "limite": "<= 14,0%", "descricao": "Limite padrão"})

    # 2. Parâmetros específicos por insumo
    if insumo == "Milho em Grão":
        p = pureza if pureza is not None else 99.0
        a = aflatoxina if aflatoxina is not None else 5.0
        st_p = "Aprovado" if p >= 98.0 else ("Aprovado com Restrição" if p >= 97.0 else "Reprovado")
        st_a = "Aprovado" if a <= 20.0 else "Reprovado"
        detalhes.append({"parametro": "Pureza", "status": st_p, "valor": p, "unidade": "%", "limite": ">= 98,0%", "descricao": "IN 60/2011 MAPA"})
        detalhes.append({"parametro": "Aflatoxina", "status": st_a, "valor": a, "unidade": "ppb", "limite": "<= 20,0 ppb", "descricao": "RDC 722/2022 ANVISA"})

    elif insumo == "Milho de Pipoca":
        exp = capacidade_expansao if capacidade_expansao is not None else 38.0
        a = aflatoxina if aflatoxina is not None else 5.0
        st_e = "Aprovado" if exp >= 35.0 else ("Aprovado com Restrição" if exp >= 30.0 else "Reprovado")
        st_a = "Aprovado" if a <= 20.0 else "Reprovado"
        detalhes.append({"parametro": "Capacidade de Expansão", "status": st_e, "valor": exp, "unidade": "ml/g", "limite": ">= 35,0 ml/g", "descricao": "IN 61/2011 MAPA"})
        detalhes.append({"parametro": "Aflatoxina", "status": st_a, "valor": a, "unidade": "ppb", "limite": "<= 20,0 ppb", "descricao": "RDC 722/2022 ANVISA"})

    elif insumo == "Amido de Milho":
        p = pureza if pureza is not None else 99.4
        c = teor_cinzas if teor_cinzas is not None else 0.18
        st_p = "Aprovado" if p >= 99.0 else ("Aprovado com Restrição" if p >= 98.5 else "Reprovado")
        st_c = "Aprovado" if c <= 0.30 else ("Aprovado com Restrição" if c <= 0.50 else "Reprovado")
        detalhes.append({"parametro": "Pureza", "status": st_p, "valor": p, "unidade": "%", "limite": ">= 99,0%", "descricao": "Padrão industrial de amido"})
        detalhes.append({"parametro": "Teor de Cinzas", "status": st_c, "valor": c, "unidade": "%", "limite": "<= 0,30%", "descricao": "RDC 711/2022 ANVISA"})

    elif insumo == "Farinha de Milho (Fubá)":
        f = teor_ferro if teor_ferro is not None else 5.5
        a = aflatoxina if aflatoxina is not None else 5.0
        st_f = "Aprovado" if 4.0 <= f <= 9.0 else "Reprovado"
        st_a = "Aprovado" if a <= 20.0 else "Reprovado"
        detalhes.append({"parametro": "Teor de Ferro", "status": st_f, "valor": f, "unidade": "mg/100g", "limite": "4,0 - 9,0 mg/100g", "descricao": "RDC 150/2017 ANVISA"})
        detalhes.append({"parametro": "Aflatoxina", "status": st_a, "valor": a, "unidade": "ppb", "limite": "<= 20,0 ppb", "descricao": "RDC 722/2022 ANVISA"})

    elif insumo == "Canjiquinha / Grits de Milho":
        p = pureza if pureza is not None else 99.2
        a = aflatoxina if aflatoxina is not None else 4.0
        st_p = "Aprovado" if p >= 99.0 else ("Aprovado com Restrição" if p >= 98.0 else "Reprovado")
        st_a = "Aprovado" if a <= 20.0 else "Reprovado"
        detalhes.append({"parametro": "Pureza", "status": st_p, "valor": p, "unidade": "%", "limite": ">= 99,0%", "descricao": "Especificação extrusão"})
        detalhes.append({"parametro": "Aflatoxina", "status": st_a, "valor": a, "unidade": "ppb", "limite": "<= 20,0 ppb", "descricao": "RDC 722/2022 ANVISA"})

    elif insumo == "Sal Refinado Iodado":
        p = pureza if pureza is not None else 99.4
        c = teor_cinzas if teor_cinzas is not None else 0.10
        st_p = "Aprovado" if p >= 99.0 else ("Aprovado com Restrição" if p >= 98.5 else "Reprovado")
        st_c = "Aprovado" if c <= 0.20 else "Reprovado"
        detalhes.append({"parametro": "Pureza (NaCl)", "status": st_p, "valor": p, "unidade": "%", "limite": ">= 99,0%", "descricao": "RDC 604/2022 ANVISA"})
        detalhes.append({"parametro": "Insolúveis / Cinzas", "status": st_c, "valor": c, "unidade": "%", "limite": "<= 0,20%", "descricao": "Controle de impurezas"})

    elif insumo == "Especiarias e Condimentos":
        c = teor_cinzas if teor_cinzas is not None else 5.5
        a = aflatoxina if aflatoxina is not None else 6.0
        st_c = "Aprovado" if c <= 8.0 else ("Aprovado com Restrição" if c <= 10.0 else "Reprovado")
        st_a = "Aprovado" if a <= 20.0 else "Reprovado"
        detalhes.append({"parametro": "Teor de Cinzas", "status": st_c, "valor": c, "unidade": "%", "limite": "<= 8,0%", "descricao": "RDC 716/2022 ANVISA"})
        detalhes.append({"parametro": "Aflatoxina", "status": st_a, "valor": a, "unidade": "ppb", "limite": "<= 20,0 ppb", "descricao": "RDC 722/2022 ANVISA"})

    elif insumo == "Aroma de Queijo / Tempero Pronto":
        p = pureza if pureza is not None else 99.2
        c = teor_cinzas if teor_cinzas is not None else 11.5
        st_p = "Aprovado" if p >= 99.0 else ("Aprovado com Restrição" if p >= 98.0 else "Reprovado")
        st_c = "Aprovado" if c <= 15.0 else ("Aprovado com Restrição" if c <= 18.0 else "Reprovado")
        detalhes.append({"parametro": "Pureza / Homogeneidade", "status": st_p, "valor": p, "unidade": "%", "limite": ">= 99,0%", "descricao": "Ficha técnica fornecedor"})
        detalhes.append({"parametro": "Teor de Cinzas", "status": st_c, "valor": c, "unidade": "%", "limite": "<= 15,0%", "descricao": "Controle de sais minerais"})

    decisoes = [d["status"] for d in detalhes]
    if "Reprovado" in decisoes:
        status_final = "Quarentena"
    elif "Aprovado com Restrição" in decisoes:
        status_final = "Aprovado com Restrição"
    else:
        status_final = "Aprovado"

    return {
        "status_final": status_final,
        "detalhes": detalhes,
    }


def gerar_html_certificado(
    fornecedor: str,
    insumo: str,
    nota_fiscal: str,
    lote: str,
    analista: str,
    data_hora: str,
    status_final: str,
    detalhes: list[dict[str, Any]],
) -> str:
    linhas_tabela = ""
    for d in detalhes:
        st = d["status"]
        cor = "#16a34a" if st == "Aprovado" else ("#d97706" if st == "Aprovado com Restrição" else "#dc2626")
        val_fmt = f"{d['valor']} {d['unidade']}"
        linhas_tabela += f"""
        <tr>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-weight: 500;">{d['parametro']}</td>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; text-align: center;">{val_fmt}</td>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; text-align: center; color: {cor}; font-weight: 700; text-transform: uppercase; font-size: 12px;">{st}</td>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-size: 13px; color: #64748b;">{d['descricao']}</td>
        </tr>
        """

    status_cor = "#16a34a" if status_final == "Aprovado" else ("#d97706" if status_final in ["Aprovado com Restrição", "Aprovado com Desvio"] else "#dc2626")
    if status_final == "Quarentena":
        status_cor = "#e11d48"

    return f"""<!DOCTYPE html>
<html lang="pt-br">
<head>
  <meta charset="UTF-8" />
  <title>Certificado de Qualidade - QualiHub ({nota_fiscal})</title>
  <style>
    body {{ font-family: Inter, system-ui, sans-serif; margin: 40px; color: #1e293b; background: #fff; }}
    .cert {{ border: 3px double #cbd5e1; border-radius: 12px; padding: 32px; max-width: 820px; margin: 0 auto; }}
    .header {{ text-align: center; border-bottom: 2px solid #cbd5e1; padding-bottom: 18px; margin-bottom: 24px; }}
    .header h1 {{ margin: 0; font-size: 24px; color: #0f172a; letter-spacing: 1px; }}
    .grid {{ display: grid; grid-template-columns: 1fr 1fr; gap: 14px; background: #f8fafc; padding: 16px; border-radius: 8px; margin-bottom: 24px; font-size: 14px; }}
    .badge {{ display: inline-block; padding: 8px 18px; border-radius: 6px; font-weight: 800; color: #fff; background: {status_cor}; text-transform: uppercase; }}
    table {{ width: 100%; border-collapse: collapse; margin-top: 16px; }}
    th {{ background: #f1f5f9; color: #475569; text-align: left; padding: 12px 10px; border-bottom: 2px solid #cbd5e1; font-size: 13px; }}
    .sigs {{ display: flex; justify-content: space-around; margin-top: 48px; }}
    .sig {{ border-top: 1px solid #94a3b8; width: 220px; text-align: center; padding-top: 6px; font-size: 13px; color: #64748b; }}
    .footer {{ text-align: center; margin-top: 36px; font-size: 12px; color: #94a3b8; border-top: 1px dashed #cbd5e1; padding-top: 16px; }}
  </style>
</head>
<body>
  <div class="cert">
    <div class="header">
      <h1>QUALIHUB</h1>
      <p style="margin:4px 0 0;color:#64748b;font-size:13px;">Certificado Digital de Conformidade — Derivados de Milho e Ingredientes</p>
    </div>
    <div class="grid">
      <div><strong>Fornecedor:</strong> {fornecedor}<br/><strong>Insumo:</strong> {insumo}<br/><strong>Lote:</strong> {lote}</div>
      <div><strong>Nota Fiscal:</strong> {nota_fiscal}<br/><strong>Analista:</strong> {analista}<br/><strong>Emissão:</strong> {data_hora}</div>
    </div>
    <div style="text-align:center;margin-bottom:24px;">
      <div style="font-size:12px;text-transform:uppercase;color:#64748b;margin-bottom:8px;">Parecer Técnico Final</div>
      <div class="badge">{status_final}</div>
    </div>
    <table>
      <thead>
        <tr><th>Parâmetro</th><th style="text-align:center;">Medição</th><th style="text-align:center;">Status</th><th>Referência Regulatória</th></tr>
      </thead>
      <tbody>{linhas_tabela}</tbody>
    </table>
    <div class="sigs">
      <div class="sig">Assinatura do Analista<br/><em>{analista}</em></div>
      <div class="sig">Controle de Qualidade<br/><em>QualiHub Indústria</em></div>
    </div>
    <div class="footer">
      Documento gerado eletronicamente pelo QualiHub • © {datetime.now().year}
    </div>
  </div>
</body>
</html>"""

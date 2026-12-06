from datetime import datetime
from typing import Any

# Catálogo oficial de matérias-primas com legislações MAPA / ANVISA vigentes
ESPECIFICACOES_MATERIAS_PRIMAS: dict[str, dict[str, Any]] = {
    "Milho em Grão": {
        "legislacoes": [
            "IN MAPA nº 60/2011 — Regulamento Técnico do Milho (Tipo 1 / Tipo 2)",
            "IN ANVISA nº 160/2022 (atualizada por IN 351/2025 e IN 463/2026) — LMT de Micotoxinas",
        ],
        "parametros": [
            {"key": "umidade", "label": "Umidade", "unit": "%", "step": 0.1, "default": 12.8, "rule": "max", "aprovado": 14.0, "restricao": 15.0, "limite_txt": "<= 14,0%", "norma": "IN MAPA 60/2011"},
            {"key": "ardidos", "label": "Grãos Ardidos", "unit": "%", "step": 0.1, "default": 0.6, "rule": "max", "aprovado": 1.0, "restricao": 2.0, "limite_txt": "<= 1,0% (Tipo 1)", "norma": "IN MAPA 60/2011"},
            {"key": "avariados_total", "label": "Total de Avariados", "unit": "%", "step": 0.1, "default": 3.5, "rule": "max", "aprovado": 6.0, "restricao": 10.0, "limite_txt": "<= 6,0% (Tipo 1)", "norma": "IN MAPA 60/2011"},
            {"key": "quebrados", "label": "Grãos Quebrados", "unit": "%", "step": 0.1, "default": 1.8, "rule": "max", "aprovado": 3.0, "restricao": 4.0, "limite_txt": "<= 3,0% (Tipo 1)", "norma": "IN MAPA 60/2011"},
            {"key": "impurezas", "label": "Matérias Estranhas e Impurezas", "unit": "%", "step": 0.1, "default": 0.5, "rule": "max", "aprovado": 1.0, "restricao": 1.5, "limite_txt": "<= 1,0% (Tipo 1)", "norma": "IN MAPA 60/2011"},
            {"key": "carunchados", "label": "Grãos Carunchados", "unit": "%", "step": 0.1, "default": 0.8, "rule": "max", "aprovado": 2.0, "restricao": 3.0, "limite_txt": "<= 2,0% (Tipo 1)", "norma": "IN MAPA 60/2011"},
            {"key": "aflatoxina", "label": "Aflatoxinas (B1+B2+G1+G2)", "unit": "µg/kg", "step": 0.5, "default": 4.5, "rule": "max", "aprovado": 15.0, "restricao": None, "limite_txt": "<= 15,0 µg/kg", "norma": "IN ANVISA 463/2026"},
            {"key": "fumonisina", "label": "Fumonisinas (B1+B2)", "unit": "µg/kg", "step": 50.0, "default": 1200.0, "rule": "max", "aprovado": 4000.0, "restricao": None, "limite_txt": "<= 4.000 µg/kg", "norma": "IN ANVISA 351/2025"},
            {"key": "zearalenona", "label": "Zearalenona", "unit": "µg/kg", "step": 25.0, "default": 350.0, "rule": "max", "aprovado": 2000.0, "restricao": None, "limite_txt": "<= 2.000 µg/kg", "norma": "IN ANVISA 160/2022"},
        ],
    },
    "Milho de Pipoca": {
        "legislacoes": [
            "IN MAPA nº 61/2011 — Regulamento Técnico do Milho de Pipoca",
            "IN ANVISA nº 160/2022 (atualizada por IN 463/2026) — Micotoxinas",
        ],
        "parametros": [
            {"key": "umidade", "label": "Umidade", "unit": "%", "step": 0.1, "default": 14.0, "rule": "range", "min": 13.5, "max": 14.5, "limite_txt": "13,5% – 14,5%", "norma": "IN MAPA 61/2011 (evita piruá)"},
            {"key": "capacidade_expansao", "label": "Capacidade de Expansão", "unit": "ml/g", "step": 0.5, "default": 38.0, "rule": "min", "aprovado": 35.0, "restricao": 30.0, "limite_txt": ">= 35,0 ml/g", "norma": "IN MAPA 61/2011"},
            {"key": "avariados_total", "label": "Grãos Avariados", "unit": "%", "step": 0.1, "default": 1.2, "rule": "max", "aprovado": 2.0, "restricao": 4.0, "limite_txt": "<= 2,0%", "norma": "IN MAPA 61/2011"},
            {"key": "quebrados", "label": "Grãos Quebrados", "unit": "%", "step": 0.1, "default": 0.6, "rule": "max", "aprovado": 1.0, "restricao": 2.0, "limite_txt": "<= 1,0%", "norma": "IN MAPA 61/2011"},
            {"key": "impurezas", "label": "Matérias Estranhas e Impurezas", "unit": "%", "step": 0.1, "default": 0.3, "rule": "max", "aprovado": 0.5, "restricao": 1.0, "limite_txt": "<= 0,5%", "norma": "IN MAPA 61/2011"},
            {"key": "aflatoxina", "label": "Aflatoxinas (B1+B2+G1+G2)", "unit": "µg/kg", "step": 0.5, "default": 4.0, "rule": "max", "aprovado": 15.0, "restricao": None, "limite_txt": "<= 15,0 µg/kg", "norma": "IN ANVISA 463/2026"},
            {"key": "fumonisina", "label": "Fumonisinas (B1+B2)", "unit": "µg/kg", "step": 50.0, "default": 800.0, "rule": "max", "aprovado": 2000.0, "restricao": None, "limite_txt": "<= 2.000 µg/kg", "norma": "IN ANVISA 160/2022"},
        ],
    },
    "Amido de Milho": {
        "legislacoes": [
            "RDC ANVISA nº 711/2022 — Requisitos Sanitários de Amidos (Máx. 15% umidade)",
            "IN ANVISA nº 160/2022 — Fumonisinas em Amido de Milho (<= 1.000 µg/kg)",
            "Padrão Industrial de Identidade e Qualidade de Amidos",
        ],
        "parametros": [
            {"key": "umidade", "label": "Umidade", "unit": "%", "step": 0.1, "default": 12.2, "rule": "max", "aprovado": 14.0, "restricao": 15.0, "limite_txt": "<= 14,0% (Legal 15%)", "norma": "RDC ANVISA 711/2022"},
            {"key": "pureza", "label": "Pureza / Teor de Amido", "unit": "%", "step": 0.1, "default": 99.4, "rule": "min", "aprovado": 99.0, "restricao": 98.5, "limite_txt": ">= 99,0%", "norma": "Padrão Industrial"},
            {"key": "teor_cinzas", "label": "Teor de Cinzas", "unit": "%", "step": 0.01, "default": 0.18, "rule": "max", "aprovado": 0.30, "restricao": 0.50, "limite_txt": "<= 0,30%", "norma": "Padrão Industrial"},
            {"key": "ph", "label": "pH (solução 10%)", "unit": "pH", "step": 0.1, "default": 5.6, "rule": "range", "min": 4.5, "max": 7.0, "limite_txt": "4,5 – 7,0", "norma": "Padrão Industrial"},
            {"key": "acidez", "label": "Acidez Titulável", "unit": "ml NaOH/100g", "step": 0.1, "default": 1.2, "rule": "max", "aprovado": 2.0, "restricao": 3.0, "limite_txt": "<= 2,0 ml/100g", "norma": "Padrão Industrial"},
            {"key": "fumonisina", "label": "Fumonisinas (B1+B2)", "unit": "µg/kg", "step": 25.0, "default": 320.0, "rule": "max", "aprovado": 1000.0, "restricao": None, "limite_txt": "<= 1.000 µg/kg", "norma": "IN ANVISA 160/2022"},
        ],
    },
    "Farinha de Milho (Fubá)": {
        "legislacoes": [
            "RDC ANVISA nº 711/2022 — Farinhas e Derivados de Cereais",
            "RDC ANVISA nº 604/2022 — Fortificação Obrigatória (Ferro e Ácido Fólico)",
            "IN ANVISA nº 160/2022 (atualizada por IN 351/2025 e IN 463/2026) — Micotoxinas",
        ],
        "parametros": [
            {"key": "umidade", "label": "Umidade", "unit": "%", "step": 0.1, "default": 12.6, "rule": "max", "aprovado": 14.0, "restricao": 15.0, "limite_txt": "<= 14,0%", "norma": "RDC ANVISA 711/2022"},
            {"key": "teor_ferro", "label": "Teor de Ferro", "unit": "mg/100g", "step": 0.1, "default": 5.8, "rule": "range", "min": 4.0, "max": 9.0, "limite_txt": "4,0 – 9,0 mg/100g", "norma": "RDC ANVISA 604/2022"},
            {"key": "acido_folico", "label": "Ácido Fólico", "unit": "µg/100g", "step": 5.0, "default": 175.0, "rule": "range", "min": 140.0, "max": 220.0, "limite_txt": "140 – 220 µg/100g", "norma": "RDC ANVISA 604/2022"},
            {"key": "acidez", "label": "Acidez", "unit": "ml NaOH/100g", "step": 0.1, "default": 2.1, "rule": "max", "aprovado": 3.0, "restricao": 4.0, "limite_txt": "<= 3,0 ml/100g", "norma": "Padrão Industrial"},
            {"key": "teor_cinzas", "label": "Teor de Cinzas", "unit": "%", "step": 0.05, "default": 0.65, "rule": "max", "aprovado": 1.0, "restricao": 1.5, "limite_txt": "<= 1,0%", "norma": "Padrão Industrial"},
            {"key": "aflatoxina", "label": "Aflatoxinas (B1+B2+G1+G2)", "unit": "µg/kg", "step": 0.5, "default": 3.5, "rule": "max", "aprovado": 10.0, "restricao": None, "limite_txt": "<= 10,0 µg/kg", "norma": "IN ANVISA 463/2026"},
            {"key": "fumonisina", "label": "Fumonisinas (B1+B2)", "unit": "µg/kg", "step": 50.0, "default": 850.0, "rule": "max", "aprovado": 2000.0, "restricao": None, "limite_txt": "<= 2.000 µg/kg", "norma": "IN ANVISA 351/2025"},
        ],
    },
    "Canjiquinha / Grits de Milho": {
        "legislacoes": [
            "RDC ANVISA nº 711/2022 — Derivados de Milho",
            "IN ANVISA nº 160/2022 (atualizada por IN 351/2025 e IN 463/2026) — Micotoxinas",
            "Especificação Técnica Industrial de Extrusão / Snacks",
        ],
        "parametros": [
            {"key": "umidade", "label": "Umidade", "unit": "%", "step": 0.1, "default": 12.4, "rule": "max", "aprovado": 13.5, "restricao": 14.5, "limite_txt": "<= 13,5%", "norma": "Padrão Extrusão"},
            {"key": "extrato_etereo", "label": "Teor de Gordura (Extrato Etéreo)", "unit": "%", "step": 0.05, "default": 0.75, "rule": "max", "aprovado": 1.0, "restricao": 1.5, "limite_txt": "<= 1,0%", "norma": "Crítico para Extrusão"},
            {"key": "pureza", "label": "Pureza", "unit": "%", "step": 0.1, "default": 99.3, "rule": "min", "aprovado": 99.0, "restricao": 98.0, "limite_txt": ">= 99,0%", "norma": "Padrão Industrial"},
            {"key": "pontos_pretos", "label": "Pontos Pretos / Casca", "unit": "un/100g", "step": 1.0, "default": 2.0, "rule": "max", "aprovado": 5.0, "restricao": 10.0, "limite_txt": "<= 5 un/100g", "norma": "Padrão Visual"},
            {"key": "aflatoxina", "label": "Aflatoxinas (B1+B2+G1+G2)", "unit": "µg/kg", "step": 0.5, "default": 3.0, "rule": "max", "aprovado": 10.0, "restricao": None, "limite_txt": "<= 10,0 µg/kg", "norma": "IN ANVISA 463/2026"},
            {"key": "fumonisina", "label": "Fumonisinas (B1+B2)", "unit": "µg/kg", "step": 50.0, "default": 750.0, "rule": "max", "aprovado": 2000.0, "restricao": None, "limite_txt": "<= 2.000 µg/kg", "norma": "IN ANVISA 351/2025"},
        ],
    },
    "Sal Refinado Iodado": {
        "legislacoes": [
            "RDC ANVISA nº 604/2022 — Enriquecimento Obrigatório do Sal com Iodo (15 a 45 mg/kg)",
            "Decreto nº 75.697/1975 e Padrão de Identidade de Sal Refinado",
        ],
        "parametros": [
            {"key": "umidade", "label": "Umidade", "unit": "%", "step": 0.05, "default": 0.30, "rule": "max", "aprovado": 0.50, "restricao": 1.0, "limite_txt": "<= 0,50%", "norma": "Padrão Sal Refinado"},
            {"key": "iodo", "label": "Teor de Iodo (Iodato de Potássio)", "unit": "mg/kg", "step": 0.5, "default": 28.0, "rule": "range", "min": 15.0, "max": 45.0, "limite_txt": "15,0 – 45,0 mg/kg", "norma": "RDC ANVISA 604/2022"},
            {"key": "pureza", "label": "Pureza (NaCl base seca)", "unit": "%", "step": 0.1, "default": 99.4, "rule": "min", "aprovado": 99.0, "restricao": 98.5, "limite_txt": ">= 99,0%", "norma": "Padrão Sal Refinado"},
            {"key": "teor_cinzas", "label": "Insolúveis em Água", "unit": "%", "step": 0.01, "default": 0.06, "rule": "max", "aprovado": 0.10, "restricao": 0.20, "limite_txt": "<= 0,10%", "norma": "Padrão Sal Refinado"},
            {"key": "calcio_magnesio", "label": "Cálcio + Magnésio", "unit": "%", "step": 0.01, "default": 0.12, "rule": "max", "aprovado": 0.20, "restricao": 0.35, "limite_txt": "<= 0,20%", "norma": "Padrão Industrial"},
        ],
    },
    "Especiarias e Condimentos": {
        "legislacoes": [
            "RDC ANVISA nº 716/2022 + IN nº 159/2022 — Especiarias e Temperos",
            "RDC ANVISA nº 623/2022 — Limites de Matérias Estranhas",
            "IN ANVISA nº 160/2022 — Aflatoxinas (<= 20 µg/kg) e Ocratoxina A (<= 30 µg/kg)",
        ],
        "parametros": [
            {"key": "umidade", "label": "Umidade", "unit": "%", "step": 0.1, "default": 10.2, "rule": "max", "aprovado": 12.0, "restricao": 13.0, "limite_txt": "<= 12,0%", "norma": "Codex / RDC 716/2022"},
            {"key": "teor_cinzas", "label": "Cinzas Totais", "unit": "%", "step": 0.1, "default": 5.8, "rule": "max", "aprovado": 8.0, "restricao": 10.0, "limite_txt": "<= 8,0%", "norma": "Codex / Farmacopeia"},
            {"key": "cinzas_insoluveis", "label": "Cinzas Insolúveis em Ácido", "unit": "%", "step": 0.1, "default": 0.8, "rule": "max", "aprovado": 1.5, "restricao": 2.0, "limite_txt": "<= 1,5%", "norma": "Controle de Sílica/Areia"},
            {"key": "impurezas", "label": "Matérias Estranhas", "unit": "%", "step": 0.05, "default": 0.2, "rule": "max", "aprovado": 0.5, "restricao": None, "limite_txt": "<= 0,5%", "norma": "RDC ANVISA 623/2022"},
            {"key": "aflatoxina", "label": "Aflatoxinas (B1+B2+G1+G2)", "unit": "µg/kg", "step": 0.5, "default": 6.0, "rule": "max", "aprovado": 20.0, "restricao": None, "limite_txt": "<= 20,0 µg/kg", "norma": "IN ANVISA 160/2022"},
            {"key": "ocratoxina_a", "label": "Ocratoxina A", "unit": "µg/kg", "step": 0.5, "default": 9.0, "rule": "max", "aprovado": 30.0, "restricao": None, "limite_txt": "<= 30,0 µg/kg", "norma": "IN ANVISA 160/2022"},
        ],
    },
    "Aroma de Queijo / Tempero Pronto": {
        "legislacoes": [
            "RDC ANVISA nº 725/2022 — Aditivos Aromatizantes",
            "RDC ANVISA nº 716/2022 — Temperos e Misturas",
            "IN ANVISA nº 161/2022 — Padrões Microbiológicos e Estabilidade (Aw)",
        ],
        "parametros": [
            {"key": "umidade", "label": "Umidade", "unit": "%", "step": 0.1, "default": 4.8, "rule": "max", "aprovado": 6.0, "restricao": 7.5, "limite_txt": "<= 6,0%", "norma": "Especificação Pós/Seasoning"},
            {"key": "atividade_agua", "label": "Atividade de Água (Aw)", "unit": "Aw", "step": 0.01, "default": 0.36, "rule": "max", "aprovado": 0.45, "restricao": 0.55, "limite_txt": "<= 0,45 Aw", "norma": "IN ANVISA 161/2022"},
            {"key": "teor_nacl", "label": "Teor de Sal (NaCl)", "unit": "%", "step": 0.5, "default": 24.0, "rule": "range", "min": 18.0, "max": 35.0, "limite_txt": "18,0% – 35,0%", "norma": "Ficha Técnica"},
            {"key": "teor_cinzas", "label": "Cinzas Totais", "unit": "%", "step": 0.2, "default": 11.5, "rule": "max", "aprovado": 15.0, "restricao": 18.0, "limite_txt": "<= 15,0%", "norma": "Ficha Técnica"},
            {"key": "ph", "label": "pH (solução 10%)", "unit": "pH", "step": 0.1, "default": 5.5, "rule": "range", "min": 4.5, "max": 6.8, "limite_txt": "4,5 – 6,8", "norma": "Ficha Técnica"},
        ],
    },
}

LISTA_INSUMOS = list(ESPECIFICACOES_MATERIAS_PRIMAS.keys())


def avaliar_analise_completa(insumo: str, valores: dict[str, float]) -> dict[str, Any]:
    """
    Avalia todos os parâmetros oficiais configurados para o insumo selecionado.
    """
    spec = ESPECIFICACOES_MATERIAS_PRIMAS.get(insumo)
    if not spec:
        umi = float(valores.get("umidade", 12.0))
        st = "Aprovado" if umi <= 14.0 else ("Aprovado com Restrição" if umi <= 15.0 else "Reprovado")
        return {
            "status_final": "Quarentena" if st == "Reprovado" else st,
            "legislacoes": ["Padrão Geral de Recebimento"],
            "detalhes": [
                {
                    "key": "umidade",
                    "parametro": "Umidade",
                    "status": st,
                    "valor": umi,
                    "unidade": "%",
                    "limite": "<= 14,0%",
                    "descricao": "Padrão Geral",
                }
            ],
        }

    detalhes: list[dict[str, Any]] = []
    for p in spec["parametros"]:
        key = p["key"]
        val = float(valores.get(key, p["default"]))
        rule = p["rule"]

        if rule == "max":
            if val <= p["aprovado"]:
                st = "Aprovado"
            elif p.get("restricao") is not None and val <= p["restricao"]:
                st = "Aprovado com Restrição"
            else:
                st = "Reprovado"
        elif rule == "min":
            if val >= p["aprovado"]:
                st = "Aprovado"
            elif p.get("restricao") is not None and val >= p["restricao"]:
                st = "Aprovado com Restrição"
            else:
                st = "Reprovado"
        elif rule == "range":
            st = "Aprovado" if p["min"] <= val <= p["max"] else "Reprovado"
        else:
            st = "Aprovado"

        detalhes.append(
            {
                "key": key,
                "parametro": p["label"],
                "status": st,
                "valor": val,
                "unidade": p["unit"],
                "limite": p["limite_txt"],
                "descricao": p["norma"],
            }
        )

    decisoes = [d["status"] for d in detalhes]
    if "Reprovado" in decisoes:
        status_final = "Quarentena"
    elif "Aprovado com Restrição" in decisoes:
        status_final = "Aprovado com Restrição"
    else:
        status_final = "Aprovado"

    return {
        "status_final": status_final,
        "legislacoes": spec["legislacoes"],
        "detalhes": detalhes,
    }


def avaliar_analise(
    insumo: str,
    umidade: float,
    pureza: float | None = None,
    aflatoxina: float | None = None,
    capacidade_expansao: float | None = None,
    peso_hectolitrico: float | None = None,
    teor_cinzas: float | None = None,
    teor_ferro: float | None = None,
    parametros: dict[str, float] | None = None,
) -> dict[str, Any]:
    """Wrapper compatível com chamadas legadas e com o dicionário completo de parâmetros."""
    vals: dict[str, float] = {"umidade": umidade}
    if pureza is not None:
        vals["pureza"] = pureza
    if aflatoxina is not None:
        vals["aflatoxina"] = aflatoxina
    if capacidade_expansao is not None:
        vals["capacidade_expansao"] = capacidade_expansao
    if teor_cinzas is not None:
        vals["teor_cinzas"] = teor_cinzas
    if teor_ferro is not None:
        vals["teor_ferro"] = teor_ferro
    if parametros:
        vals.update({k: float(v) for k, v in parametros.items() if v is not None})
    return avaliar_analise_completa(insumo, vals)


def gerar_html_certificado(
    fornecedor: str,
    insumo: str,
    nota_fiscal: str,
    lote: str,
    analista: str,
    data_hora: str,
    status_final: str,
    detalhes: list[dict[str, Any]],
    legislacoes: list[str] | None = None,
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
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; text-align: center; font-size: 12px; color: #475569;">{d['limite']}</td>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; text-align: center; color: {cor}; font-weight: 700; text-transform: uppercase; font-size: 12px;">{st}</td>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-size: 12px; color: #64748b;">{d['descricao']}</td>
        </tr>
        """

    legs_html = ""
    if legislacoes:
        items = "".join(f"<li>{l}</li>" for l in legislacoes)
        legs_html = f"""
        <div style="margin-top:20px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px 16px;font-size:12px;color:#475569;">
          <strong>Base Legal Aplicada:</strong>
          <ul style="margin:6px 0 0 18px;padding:0;">{items}</ul>
        </div>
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
    .cert {{ border: 3px double #cbd5e1; border-radius: 12px; padding: 32px; max-width: 880px; margin: 0 auto; }}
    .header {{ text-align: center; border-bottom: 2px solid #cbd5e1; padding-bottom: 18px; margin-bottom: 24px; }}
    .header h1 {{ margin: 0; font-size: 24px; color: #0f172a; letter-spacing: 1px; }}
    .grid {{ display: grid; grid-template-columns: 1fr 1fr; gap: 14px; background: #f8fafc; padding: 16px; border-radius: 8px; margin-bottom: 24px; font-size: 14px; }}
    .badge {{ display: inline-block; padding: 8px 18px; border-radius: 6px; font-weight: 800; color: #fff; background: {status_cor}; text-transform: uppercase; }}
    table {{ width: 100%; border-collapse: collapse; margin-top: 16px; }}
    th {{ background: #f1f5f9; color: #475569; text-align: left; padding: 10px; border-bottom: 2px solid #cbd5e1; font-size: 12px; }}
    .sigs {{ display: flex; justify-content: space-around; margin-top: 44px; }}
    .sig {{ border-top: 1px solid #94a3b8; width: 220px; text-align: center; padding-top: 6px; font-size: 13px; color: #64748b; }}
    .footer {{ text-align: center; margin-top: 32px; font-size: 12px; color: #94a3b8; border-top: 1px dashed #cbd5e1; padding-top: 16px; }}
  </style>
</head>
<body>
  <div class="cert">
    <div class="header">
      <h1>QUALIHUB</h1>
      <p style="margin:4px 0 0;color:#64748b;font-size:13px;">Certificado Digital de Conformidade — Derivados de Milho, Sal e Especiarias</p>
    </div>
    <div class="grid">
      <div><strong>Fornecedor:</strong> {fornecedor}<br/><strong>Insumo:</strong> {insumo}<br/><strong>Lote:</strong> {lote}</div>
      <div><strong>Nota Fiscal:</strong> {nota_fiscal}<br/><strong>Analista:</strong> {analista}<br/><strong>Emissão:</strong> {data_hora}</div>
    </div>
    <div style="text-align:center;margin-bottom:20px;">
      <div style="font-size:12px;text-transform:uppercase;color:#64748b;margin-bottom:8px;">Parecer Técnico Final</div>
      <div class="badge">{status_final}</div>
    </div>
    <table>
      <thead>
        <tr>
          <th>Parâmetro Analisado</th>
          <th style="text-align:center;">Medição</th>
          <th style="text-align:center;">Limite Legal</th>
          <th style="text-align:center;">Status</th>
          <th>Norma / Referência</th>
        </tr>
      </thead>
      <tbody>{linhas_tabela}</tbody>
    </table>
    {legs_html}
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

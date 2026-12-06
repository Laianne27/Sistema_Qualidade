from datetime import datetime
from typing import Any

# Catálogo Oficial de Recebimento — 14 Matérias-Primas em 3 Fluxos Laboratoriais
ESPECIFICACOES_MATERIAS_PRIMAS: dict[str, dict[str, Any]] = {
    # --- FLUXO A: CLASSIFICAÇÃO OFICIAL MAPA (GRÃOS) ---
    "Milho em grãos": {
        "fluxo": "A",
        "categoria": "Grãos e Cereais",
        "destino": "Processamento (Flocão)",
        "legislacoes": [
            "IN MAPA nº 60/2011 — Regulamento Técnico do Milho (Grupo, Classe e Tipo)",
            "IN ANVISA nº 160/2022 (atualizada por IN 351/2025 e IN 463/2026) — Micotoxinas via CoA",
            "IN ANVISA nº 161/2022 — Padrões Microbiológicos via CoA",
        ],
        "mapa_config": {
            "grupos": ["Duro", "Dentado", "Semiduro", "Misturado"],
            "subgrupos": [],
            "classes": ["Amarela", "Branca", "Cores", "Misturada"],
            "usa_pmg": True,
            "usa_ph": True,
        },
        "coa_requerido": ["microbiologico", "micotoxinas"],
        "parametros": [
            {"key": "umidade", "label": "Umidade", "unit": "%", "step": 0.1, "default": 12.8, "rule": "max", "aprovado": 14.0, "restricao": 15.0, "limite_txt": "<= 14,0%", "norma": "IN MAPA 60/2011"},
            {"key": "peso_hectolitrico", "label": "Peso Hectolítrico (PH)", "unit": "kg/hL", "step": 0.5, "default": 76.0, "rule": "min", "aprovado": 74.0, "restricao": 72.0, "limite_txt": ">= 74,0 kg/hL", "norma": "Rendimento Flocão"},
            {"key": "ardidos", "label": "Grãos Ardidos", "unit": "%", "step": 0.1, "default": 0.6, "rule": "max", "aprovado": 1.0, "restricao": 2.0, "limite_txt": "T1 <= 1,0% | T2 <= 2,0%", "norma": "IN MAPA 60/2011"},
            {"key": "avariados_total", "label": "Total de Avariados", "unit": "%", "step": 0.1, "default": 3.5, "rule": "max", "aprovado": 6.0, "restricao": 10.0, "limite_txt": "T1 <= 6,0% | T2 <= 10,0%", "norma": "IN MAPA 60/2011"},
            {"key": "quebrados", "label": "Grãos Quebrados (5 mm)", "unit": "%", "step": 0.1, "default": 1.8, "rule": "max", "aprovado": 3.0, "restricao": 4.0, "limite_txt": "T1 <= 3,0% | T2 <= 4,0%", "norma": "IN MAPA 60/2011"},
            {"key": "impurezas", "label": "Matérias Estranhas e Impurezas", "unit": "%", "step": 0.1, "default": 0.5, "rule": "max", "aprovado": 1.0, "restricao": 1.5, "limite_txt": "T1 <= 1,0% | T2 <= 1,5%", "norma": "IN MAPA 60/2011"},
            {"key": "carunchados", "label": "Grãos Carunchados", "unit": "%", "step": 0.1, "default": 0.8, "rule": "max", "aprovado": 2.0, "restricao": 3.0, "limite_txt": "T1 <= 2,0% | T2 <= 3,0%", "norma": "IN MAPA 60/2011"},
        ],
    },
    "Milho de pipoca": {
        "fluxo": "A",
        "categoria": "Grãos para Envase",
        "destino": "Recebimento in natura para envase",
        "legislacoes": [
            "IN MAPA nº 61/2011 — Regulamento Técnico do Milho de Pipoca (Classe e Tipo)",
            "IN ANVISA nº 160/2022 e IN 161/2022 — Micotoxinas e Microbiologia via CoA",
        ],
        "mapa_config": {
            "grupos": [],
            "subgrupos": [],
            "classes": ["Amarela", "Branca", "Cores", "Misturada"],
            "usa_pmg": True,
            "usa_ph": True,
        },
        "coa_requerido": ["microbiologico", "micotoxinas"],
        "parametros": [
            {"key": "umidade", "label": "Umidade", "unit": "%", "step": 0.1, "default": 13.4, "rule": "range", "min": 12.5, "max": 14.0, "limite_txt": "12,5% – 14,0%", "norma": "IN MAPA 61/2011"},
            {"key": "capacidade_expansao", "label": "Capacidade de Expansão", "unit": "mL/g", "step": 0.5, "default": 38.0, "rule": "min", "aprovado": 35.0, "restricao": 30.0, "limite_txt": ">= 35 mL/g (Min 30)", "norma": "IN MAPA 61/2011"},
            {"key": "avariados_total", "label": "Grãos Avariados", "unit": "%", "step": 0.1, "default": 1.2, "rule": "max", "aprovado": 2.0, "restricao": 4.0, "limite_txt": "<= 2,0%", "norma": "IN MAPA 61/2011"},
            {"key": "quebrados", "label": "Grãos Quebrados", "unit": "%", "step": 0.1, "default": 0.6, "rule": "max", "aprovado": 1.0, "restricao": 2.0, "limite_txt": "<= 1,0%", "norma": "IN MAPA 61/2011"},
            {"key": "impurezas", "label": "Matérias Estranhas e Impurezas", "unit": "%", "step": 0.1, "default": 0.3, "rule": "max", "aprovado": 0.5, "restricao": 1.0, "limite_txt": "<= 0,5%", "norma": "IN MAPA 61/2011"},
            {"key": "densidade_aparente", "label": "Densidade Aparente", "unit": "g/mL", "step": 0.01, "default": 0.82, "rule": "range", "min": 0.76, "max": 0.88, "limite_txt": "0,76 – 0,88 g/mL", "norma": "Controle de Envase"},
        ],
    },
    "Canjica branca": {
        "fluxo": "A",
        "categoria": "Grãos para Envase",
        "destino": "Recebimento in natura para envase",
        "legislacoes": [
            "Portaria MAPA nº 109/1989 — Norma de Identidade da Canjica de Milho (Grupo, Subgrupo, Classe e Tipo)",
            "IN ANVISA nº 160/2022 e IN 161/2022 — Micotoxinas e Microbiologia via CoA",
        ],
        "mapa_config": {
            "grupos": ["Canjicão", "Canjica", "Misturada"],
            "subgrupos": ["Despeliculada", "Peliculada", "Mesclada"],
            "classes": ["Branca", "Amarela", "Cores", "Misturada"],
            "usa_pmg": True,
            "usa_ph": True,
        },
        "coa_requerido": ["microbiologico", "micotoxinas"],
        "parametros": [
            {"key": "umidade", "label": "Umidade", "unit": "%", "step": 0.1, "default": 12.8, "rule": "max", "aprovado": 14.0, "restricao": 14.5, "limite_txt": "<= 14,0%", "norma": "Portaria MAPA 109/1989"},
            {"key": "avariados_total", "label": "Grãos Avariados (Ardidos/Mofados)", "unit": "%", "step": 0.1, "default": 1.0, "rule": "max", "aprovado": 2.0, "restricao": 4.0, "limite_txt": "T1 <= 2,0% | T2 <= 4,0%", "norma": "Portaria MAPA 109/1989"},
            {"key": "nao_degerminados", "label": "Grãos Não Degerminados", "unit": "%", "step": 0.1, "default": 1.5, "rule": "max", "aprovado": 3.0, "restricao": 5.0, "limite_txt": "<= 3,0%", "norma": "Portaria MAPA 109/1989"},
            {"key": "impurezas", "label": "Matérias Estranhas e Impurezas", "unit": "%", "step": 0.1, "default": 0.2, "rule": "max", "aprovado": 0.5, "restricao": 1.0, "limite_txt": "<= 0,5%", "norma": "Portaria MAPA 109/1989"},
            {"key": "carunchados", "label": "Grãos Carunchados", "unit": "%", "step": 0.1, "default": 0.5, "rule": "max", "aprovado": 1.0, "restricao": 2.0, "limite_txt": "<= 1,0%", "norma": "Portaria MAPA 109/1989"},
            {"key": "densidade_aparente", "label": "Densidade Aparente", "unit": "g/mL", "step": 0.01, "default": 0.74, "rule": "range", "min": 0.68, "max": 0.80, "limite_txt": "0,68 – 0,80 g/mL", "norma": "Controle de Envase"},
        ],
    },

    # --- FLUXO B: AMILÁCEOS ---
    "Amido de milho": {
        "fluxo": "B",
        "categoria": "Amiláceos",
        "destino": "Recebimento in natura para envase",
        "legislacoes": [
            "RDC ANVISA nº 711/2022 — Requisitos Sanitários de Amidos (Máx. 15% umidade)",
            "IN ANVISA nº 160/2022 — Fumonisinas (<= 1.000 µg/kg) via CoA",
            "RDC ANVISA nº 727/2022 — Sulfitos / SO2 (alergênico > 10 ppm; teto 50 ppm) via CoA",
        ],
        "coa_requerido": ["microbiologico", "micotoxinas", "especifico"],
        "coa_especifico_label": "Conferência de Dióxido de Enxofre (SO₂ <= 50 ppm) no CoA",
        "parametros": [
            {"key": "umidade", "label": "Umidade", "unit": "%", "step": 0.1, "default": 12.2, "rule": "max", "aprovado": 14.0, "restricao": 15.0, "limite_txt": "<= 14,0% (Legal 15%)", "norma": "RDC ANVISA 711/2022"},
            {"key": "ph", "label": "pH (solução 10%)", "unit": "pH", "step": 0.1, "default": 5.6, "rule": "range", "min": 4.5, "max": 7.0, "limite_txt": "4,5 – 7,0", "norma": "Padrão Amido"},
            {"key": "viscosidade", "label": "Viscosidade (Brookfield / RVA)", "unit": "cP", "step": 50.0, "default": 2400.0, "rule": "min", "aprovado": 1800.0, "restricao": 1500.0, "limite_txt": ">= 1.800 cP", "norma": "Poder Espessante"},
            {"key": "densidade_aparente", "label": "Densidade Aparente", "unit": "g/mL", "step": 0.01, "default": 0.56, "rule": "range", "min": 0.50, "max": 0.65, "limite_txt": "0,50 – 0,65 g/mL", "norma": "Controle de Envase"},
            {"key": "iaa", "label": "IAA (Absorção de Água a frio)", "unit": "g/g", "step": 0.1, "default": 1.8, "rule": "max", "aprovado": 2.5, "restricao": 3.0, "limite_txt": "<= 2,5 g/g", "norma": "Integridade do Grânulo"},
            {"key": "isa", "label": "ISA (Solubilidade em Água)", "unit": "%", "step": 0.1, "default": 0.8, "rule": "max", "aprovado": 1.5, "restricao": 2.5, "limite_txt": "<= 1,5%", "norma": "Controle de Dextrinização"},
            {"key": "so2_coa", "label": "Dióxido de Enxofre — SO₂ (CoA)", "unit": "ppm", "step": 1.0, "default": 8.0, "rule": "max", "aprovado": 10.0, "restricao": 50.0, "limite_txt": "<= 10 ppm (Teto 50 ppm)", "norma": "Sulfitos / Alergênico"},
        ],
    },

    # --- FLUXO C: ESPECIARIAS E CONDIMENTOS ---
    "Pimenta-do-reino": {
        "fluxo": "C",
        "categoria": "Especiarias e Condimentos",
        "destino": "Formulação de produtos",
        "legislacoes": [
            "RDC ANVISA nº 716/2022 + IN nº 159/2022 — Especiarias",
            "RDC ANVISA nº 623/2022 — Matérias Estranhas",
            "IN ANVISA nº 160/2022 e IN 161/2022 — Micotoxinas e Microbiologia via CoA",
        ],
        "coa_requerido": ["microbiologico", "micotoxinas"],
        "parametros": [
            {"key": "umidade", "label": "Umidade", "unit": "%", "step": 0.1, "default": 10.5, "rule": "max", "aprovado": 12.0, "restricao": 13.0, "limite_txt": "<= 12,0%", "norma": "RDC 716/2022 / Codex"},
            {"key": "densidade_aparente", "label": "Densidade Aparente", "unit": "g/mL", "step": 0.01, "default": 0.54, "rule": "range", "min": 0.46, "max": 0.62, "limite_txt": "0,46 – 0,62 g/mL", "norma": "Antiadulteração / Mistura"},
            {"key": "granulometria_retida", "label": "Granulometria na Faixa Ideal", "unit": "%", "step": 1.0, "default": 92.0, "rule": "min", "aprovado": 85.0, "restricao": 80.0, "limite_txt": ">= 85,0%", "norma": "Uniformidade de Moagem"},
            {"key": "impurezas", "label": "Matérias Estranhas e Impurezas", "unit": "%", "step": 0.05, "default": 0.2, "rule": "max", "aprovado": 0.5, "restricao": None, "limite_txt": "<= 0,5%", "norma": "RDC 623/2022"},
            {"key": "sensorial", "label": "Avaliação Sensorial (1 a 5)", "unit": "pts", "step": 0.5, "default": 4.5, "rule": "min", "aprovado": 4.0, "restricao": 3.0, "limite_txt": ">= 4,0 pts", "norma": "Cor, Odor e Pungência"},
        ],
    },
    "Extrato de urucum": {
        "fluxo": "C",
        "categoria": "Especiarias e Condimentos",
        "destino": "Formulação de produtos",
        "legislacoes": [
            "RDC ANVISA nº 716/2022 — Condimentos e Corantes Naturais",
            "IN ANVISA nº 160/2022 e IN 161/2022 — Contaminantes e Microbiologia via CoA",
        ],
        "coa_requerido": ["microbiologico", "micotoxinas", "especifico"],
        "coa_especifico_label": "Conferência de Teor de Bixina (CoA do fornecedor)",
        "parametros": [
            {"key": "umidade", "label": "Umidade", "unit": "%", "step": 0.1, "default": 6.5, "rule": "max", "aprovado": 8.0, "restricao": 10.0, "limite_txt": "<= 8,0%", "norma": "Estabilidade de Cor"},
            {"key": "bixina_coa", "label": "Teor de Bixina (CoA)", "unit": "%", "step": 0.1, "default": 2.5, "rule": "min", "aprovado": 2.0, "restricao": 1.5, "limite_txt": ">= 2,0%", "norma": "Poder Corante (CoA)"},
            {"key": "densidade_aparente", "label": "Densidade Aparente", "unit": "g/mL", "step": 0.01, "default": 0.58, "rule": "range", "min": 0.50, "max": 0.68, "limite_txt": "0,50 – 0,68 g/mL", "norma": "Padronização"},
            {"key": "impurezas", "label": "Impurezas", "unit": "%", "step": 0.05, "default": 0.1, "rule": "max", "aprovado": 0.5, "restricao": None, "limite_txt": "<= 0,5%", "norma": "RDC 623/2022"},
            {"key": "sensorial", "label": "Avaliação Sensorial (1 a 5)", "unit": "pts", "step": 0.5, "default": 4.5, "rule": "min", "aprovado": 4.0, "restricao": 3.0, "limite_txt": ">= 4,0 pts", "norma": "Cor e Odor"},
        ],
    },
    "Semente de urucum": {
        "fluxo": "C",
        "categoria": "Especiarias e Condimentos",
        "destino": "Formulação de produtos",
        "legislacoes": [
            "RDC ANVISA nº 716/2022 + IN nº 159/2022 — Especiarias",
            "RDC ANVISA nº 623/2022 — Matérias Estranhas",
            "IN ANVISA nº 160/2022 e IN 161/2022 — Micotoxinas e Microbiologia via CoA",
        ],
        "coa_requerido": ["microbiologico", "micotoxinas", "especifico"],
        "coa_especifico_label": "Conferência de Teor de Bixina (CoA do fornecedor)",
        "parametros": [
            {"key": "umidade", "label": "Umidade", "unit": "%", "step": 0.1, "default": 10.0, "rule": "max", "aprovado": 12.0, "restricao": 13.0, "limite_txt": "<= 12,0%", "norma": "RDC 716/2022"},
            {"key": "bixina_coa", "label": "Teor de Bixina (CoA)", "unit": "%", "step": 0.1, "default": 2.8, "rule": "min", "aprovado": 2.5, "restricao": 2.0, "limite_txt": ">= 2,5%", "norma": "Padrão Semente (CoA)"},
            {"key": "densidade_aparente", "label": "Densidade Aparente", "unit": "g/mL", "step": 0.01, "default": 0.62, "rule": "range", "min": 0.55, "max": 0.72, "limite_txt": "0,55 – 0,72 g/mL", "norma": "Integridade"},
            {"key": "impurezas", "label": "Matérias Estranhas e Impurezas", "unit": "%", "step": 0.05, "default": 0.3, "rule": "max", "aprovado": 1.0, "restricao": 1.5, "limite_txt": "<= 1,0%", "norma": "RDC 623/2022"},
            {"key": "sensorial", "label": "Avaliação Sensorial (1 a 5)", "unit": "pts", "step": 0.5, "default": 4.5, "rule": "min", "aprovado": 4.0, "restricao": 3.0, "limite_txt": ">= 4,0 pts", "norma": "Cor e Odor"},
        ],
    },
    "Cominho": {
        "fluxo": "C",
        "categoria": "Especiarias e Condimentos",
        "destino": "Formulação de produtos",
        "legislacoes": [
            "RDC ANVISA nº 716/2022 + IN nº 159/2022 — Especiarias",
            "RDC ANVISA nº 623/2022 — Matérias Estranhas",
            "IN ANVISA nº 160/2022 e IN 161/2022 — Micotoxinas e Microbiologia via CoA",
        ],
        "coa_requerido": ["microbiologico", "micotoxinas"],
        "parametros": [
            {"key": "umidade", "label": "Umidade", "unit": "%", "step": 0.1, "default": 9.5, "rule": "max", "aprovado": 11.0, "restricao": 12.0, "limite_txt": "<= 11,0%", "norma": "Codex / RDC 716/2022"},
            {"key": "densidade_aparente", "label": "Densidade Aparente", "unit": "g/mL", "step": 0.01, "default": 0.48, "rule": "range", "min": 0.42, "max": 0.56, "limite_txt": "0,42 – 0,56 g/mL", "norma": "Antiadulteração"},
            {"key": "granulometria_retida", "label": "Granulometria na Faixa Ideal", "unit": "%", "step": 1.0, "default": 90.0, "rule": "min", "aprovado": 85.0, "restricao": 80.0, "limite_txt": ">= 85,0%", "norma": "Uniformidade"},
            {"key": "impurezas", "label": "Matérias Estranhas e Impurezas", "unit": "%", "step": 0.05, "default": 0.2, "rule": "max", "aprovado": 0.5, "restricao": None, "limite_txt": "<= 0,5%", "norma": "RDC 623/2022"},
            {"key": "sensorial", "label": "Avaliação Sensorial (1 a 5)", "unit": "pts", "step": 0.5, "default": 4.5, "rule": "min", "aprovado": 4.0, "restricao": 3.0, "limite_txt": ">= 4,0 pts", "norma": "Aroma e Cor"},
        ],
    },
    "Louro": {
        "fluxo": "C",
        "categoria": "Especiarias e Condimentos",
        "destino": "Formulação de produtos",
        "legislacoes": [
            "RDC ANVISA nº 716/2022 + IN nº 159/2022 — Folhas e Especiarias",
            "RDC ANVISA nº 623/2022 — Matérias Estranhas",
            "IN ANVISA nº 160/2022 e IN 161/2022 — Micotoxinas e Microbiologia via CoA",
        ],
        "coa_requerido": ["microbiologico", "micotoxinas"],
        "parametros": [
            {"key": "umidade", "label": "Umidade", "unit": "%", "step": 0.1, "default": 8.5, "rule": "max", "aprovado": 10.0, "restricao": 11.5, "limite_txt": "<= 10,0%", "norma": "RDC 716/2022"},
            {"key": "densidade_aparente", "label": "Densidade Aparente", "unit": "g/mL", "step": 0.01, "default": 0.28, "rule": "range", "min": 0.20, "max": 0.36, "limite_txt": "0,20 – 0,36 g/mL", "norma": "Integridade da Folha"},
            {"key": "granulometria_retida", "label": "Granulometria / Flocos Padrão", "unit": "%", "step": 1.0, "default": 90.0, "rule": "min", "aprovado": 85.0, "restricao": 78.0, "limite_txt": ">= 85,0%", "norma": "Aspecto Visual"},
            {"key": "impurezas", "label": "Talos e Matérias Estranhas", "unit": "%", "step": 0.1, "default": 0.5, "rule": "max", "aprovado": 1.0, "restricao": 1.5, "limite_txt": "<= 1,0%", "norma": "RDC 623/2022"},
            {"key": "sensorial", "label": "Avaliação Sensorial (1 a 5)", "unit": "pts", "step": 0.5, "default": 4.5, "rule": "min", "aprovado": 4.0, "restricao": 3.0, "limite_txt": ">= 4,0 pts", "norma": "Cor Verde e Aroma"},
        ],
    },
    "Orégano": {
        "fluxo": "C",
        "categoria": "Especiarias e Condimentos",
        "destino": "Formulação de produtos",
        "legislacoes": [
            "RDC ANVISA nº 716/2022 + IN nº 159/2022 — Especiarias",
            "RDC ANVISA nº 623/2022 — Matérias Estranhas",
            "IN ANVISA nº 160/2022 e IN 161/2022 — Micotoxinas e Microbiologia via CoA",
        ],
        "coa_requerido": ["microbiologico", "micotoxinas"],
        "parametros": [
            {"key": "umidade", "label": "Umidade", "unit": "%", "step": 0.1, "default": 10.0, "rule": "max", "aprovado": 12.0, "restricao": 13.0, "limite_txt": "<= 12,0%", "norma": "RDC 716/2022"},
            {"key": "densidade_aparente", "label": "Densidade Aparente", "unit": "g/mL", "step": 0.01, "default": 0.22, "rule": "range", "min": 0.16, "max": 0.30, "limite_txt": "0,16 – 0,30 g/mL", "norma": "Folha Inteira vs. Pó"},
            {"key": "granulometria_retida", "label": "Granulometria / Flocos Padrão", "unit": "%", "step": 1.0, "default": 90.0, "rule": "min", "aprovado": 85.0, "restricao": 78.0, "limite_txt": ">= 85,0%", "norma": "Uniformidade"},
            {"key": "impurezas", "label": "Talos e Matérias Estranhas", "unit": "%", "step": 0.1, "default": 0.6, "rule": "max", "aprovado": 1.0, "restricao": 1.5, "limite_txt": "<= 1,0%", "norma": "RDC 623/2022"},
            {"key": "sensorial", "label": "Avaliação Sensorial (1 a 5)", "unit": "pts", "step": 0.5, "default": 4.5, "rule": "min", "aprovado": 4.0, "restricao": 3.0, "limite_txt": ">= 4,0 pts", "norma": "Aroma Característico"},
        ],
    },

    # --- FLUXO C: AROMAS E ADITIVOS ---
    "Aroma de cebola": {
        "fluxo": "C",
        "categoria": "Aromas e Aditivos",
        "destino": "Formulação de produtos",
        "legislacoes": [
            "RDC ANVISA nº 725/2022 — Aditivos Aromatizantes",
            "IN ANVISA nº 161/2022 — Padrões Microbiológicos via CoA",
        ],
        "coa_requerido": ["microbiologico"],
        "parametros": [
            {"key": "umidade", "label": "Umidade", "unit": "%", "step": 0.1, "default": 4.5, "rule": "max", "aprovado": 6.0, "restricao": 7.5, "limite_txt": "<= 6,0%", "norma": "Estabilidade em Pó"},
            {"key": "densidade_aparente", "label": "Densidade Aparente", "unit": "g/mL", "step": 0.01, "default": 0.58, "rule": "range", "min": 0.48, "max": 0.68, "limite_txt": "0,48 – 0,68 g/mL", "norma": "Homogeneidade Mistura"},
            {"key": "solubilidade", "label": "Solubilidade em Água", "unit": "%", "step": 0.5, "default": 98.0, "rule": "min", "aprovado": 95.0, "restricao": 90.0, "limite_txt": ">= 95,0%", "norma": "Ficha Técnica"},
            {"key": "sensorial", "label": "Avaliação Sensorial (1 a 5)", "unit": "pts", "step": 0.5, "default": 4.5, "rule": "min", "aprovado": 4.0, "restricao": 3.0, "limite_txt": ">= 4,0 pts", "norma": "Perfil Aromático"},
        ],
    },
    "Aroma de alho": {
        "fluxo": "C",
        "categoria": "Aromas e Aditivos",
        "destino": "Formulação de produtos",
        "legislacoes": [
            "RDC ANVISA nº 725/2022 — Aditivos Aromatizantes",
            "IN ANVISA nº 161/2022 — Padrões Microbiológicos via CoA",
        ],
        "coa_requerido": ["microbiologico"],
        "parametros": [
            {"key": "umidade", "label": "Umidade", "unit": "%", "step": 0.1, "default": 4.8, "rule": "max", "aprovado": 6.0, "restricao": 7.5, "limite_txt": "<= 6,0%", "norma": "Estabilidade em Pó"},
            {"key": "densidade_aparente", "label": "Densidade Aparente", "unit": "g/mL", "step": 0.01, "default": 0.60, "rule": "range", "min": 0.50, "max": 0.70, "limite_txt": "0,50 – 0,70 g/mL", "norma": "Homogeneidade Mistura"},
            {"key": "solubilidade", "label": "Solubilidade em Água", "unit": "%", "step": 0.5, "default": 98.0, "rule": "min", "aprovado": 95.0, "restricao": 90.0, "limite_txt": ">= 95,0%", "norma": "Ficha Técnica"},
            {"key": "sensorial", "label": "Avaliação Sensorial (1 a 5)", "unit": "pts", "step": 0.5, "default": 4.5, "rule": "min", "aprovado": 4.0, "restricao": 3.0, "limite_txt": ">= 4,0 pts", "norma": "Perfil Aromático"},
        ],
    },
    "Realçador de sabor": {
        "fluxo": "C",
        "categoria": "Aromas e Aditivos",
        "destino": "Formulação de produtos",
        "legislacoes": [
            "RDC ANVISA nº 778/2023 e IN nº 211/2023 — Aditivos Alimentares (Glutamato / Inosinato)",
            "IN ANVISA nº 161/2022 — Microbiologia via CoA",
        ],
        "coa_requerido": ["microbiologico"],
        "parametros": [
            {"key": "umidade", "label": "Umidade", "unit": "%", "step": 0.1, "default": 0.3, "rule": "max", "aprovado": 0.5, "restricao": 1.0, "limite_txt": "<= 0,5%", "norma": "Pureza Cristalina"},
            {"key": "densidade_aparente", "label": "Densidade Aparente", "unit": "g/mL", "step": 0.01, "default": 0.78, "rule": "range", "min": 0.70, "max": 0.88, "limite_txt": "0,70 – 0,88 g/mL", "norma": "Homogeneidade Mistura"},
            {"key": "solubilidade", "label": "Solubilidade em Água", "unit": "%", "step": 0.5, "default": 99.5, "rule": "min", "aprovado": 99.0, "restricao": 98.0, "limite_txt": ">= 99,0%", "norma": "Ficha Técnica"},
            {"key": "sensorial", "label": "Avaliação Sensorial (1 a 5)", "unit": "pts", "step": 0.5, "default": 4.5, "rule": "min", "aprovado": 4.0, "restricao": 3.0, "limite_txt": ">= 4,0 pts", "norma": "Aspecto e Sabor Umami"},
        ],
    },

    # --- FLUXO C: MINERAIS / SAIS ---
    "Sal (refinado/moído)": {
        "fluxo": "C",
        "categoria": "Minerais / Sais",
        "destino": "Formulação de produtos",
        "legislacoes": [
            "RDC ANVISA nº 604/2022 — Enriquecimento Obrigatório do Sal com Iodo (15 a 45 mg/kg)",
            "Padrão ASTM/ABNT de Granulometria (30 a 70 mesh) para Misturas Secas",
        ],
        "usa_curva_peneiras": True,
        "coa_requerido": ["microbiologico", "especifico"],
        "coa_especifico_label": "Conferência de Teor de Iodo (15 a 45 mg/kg — RDC 604/2022) no CoA",
        "parametros": [
            {"key": "umidade", "label": "Umidade", "unit": "%", "step": 0.05, "default": 0.30, "rule": "max", "aprovado": 0.50, "restricao": 1.0, "limite_txt": "<= 0,50%", "norma": "Previne Empedramento"},
            {"key": "iodo_coa", "label": "Teor de Iodo (CoA)", "unit": "mg/kg", "step": 0.5, "default": 28.0, "rule": "range", "min": 15.0, "max": 45.0, "limite_txt": "15,0 – 45,0 mg/kg", "norma": "RDC ANVISA 604/2022"},
            {"key": "densidade_aparente", "label": "Densidade Aparente", "unit": "g/mL", "step": 0.01, "default": 1.18, "rule": "range", "min": 1.10, "max": 1.28, "limite_txt": "1,10 – 1,28 g/mL", "norma": "Antisegregação na Mistura"},
            {"key": "retencao_30_70_mesh", "label": "Retenção na Faixa 30–70 Mesh", "unit": "%", "step": 1.0, "default": 88.0, "rule": "min", "aprovado": 80.0, "restricao": 75.0, "limite_txt": ">= 80,0%", "norma": "Curva ASTM (30–70 mesh)"},
        ],
    },
}

LISTA_INSUMOS = list(ESPECIFICACOES_MATERIAS_PRIMAS.keys())


def _calcular_tipo_mapa(insumo: str, valores: dict[str, float]) -> str | None:
    """Enquadramento automático oficial de Tipo MAPA para Fluxo A."""
    if insumo == "Milho em grãos":
        ard = float(valores.get("ardidos", 0))
        ava = float(valores.get("avariados_total", 0))
        que = float(valores.get("quebrados", 0))
        imp = float(valores.get("impurezas", 0))
        car = float(valores.get("carunchados", 0))
        if ard <= 1.0 and ava <= 6.0 and que <= 3.0 and imp <= 1.0 and car <= 2.0:
            return "Tipo 1"
        if ard <= 2.0 and ava <= 10.0 and que <= 4.0 and imp <= 1.5 and car <= 3.0:
            return "Tipo 2"
        if ard <= 3.0 and ava <= 15.0 and que <= 5.0 and imp <= 2.0 and car <= 4.0:
            return "Tipo 3"
        return "Fora de Tipo"

    if insumo == "Milho de pipoca":
        exp = float(valores.get("capacidade_expansao", 38.0))
        ava = float(valores.get("avariados_total", 0))
        que = float(valores.get("quebrados", 0))
        imp = float(valores.get("impurezas", 0))
        if exp < 30.0:
            return "Fora de Tipo"
        if exp >= 35.0 and ava <= 2.0 and que <= 1.0 and imp <= 0.5:
            return "Tipo 1"
        if exp >= 32.0 and ava <= 4.0 and que <= 2.0 and imp <= 1.0:
            return "Tipo 2"
        return "Tipo 3"

    if insumo == "Canjica branca":
        ava = float(valores.get("avariados_total", 0))
        ndeg = float(valores.get("nao_degerminados", 0))
        imp = float(valores.get("impurezas", 0))
        car = float(valores.get("carunchados", 0))
        if ava <= 2.0 and ndeg <= 3.0 and imp <= 0.5 and car <= 1.0:
            return "Tipo 1"
        if ava <= 4.0 and ndeg <= 5.0 and imp <= 1.0 and car <= 2.0:
            return "Tipo 2"
        if ava <= 6.0 and ndeg <= 7.0 and imp <= 1.5 and car <= 3.0:
            return "Tipo 3"
        return "Abaixo do Padrão"

    return None


def avaliar_analise_completa(
    insumo: str,
    valores: dict[str, float],
    classificacao_mapa: dict[str, str] | None = None,
    coa: dict[str, bool] | None = None,
) -> dict[str, Any]:
    spec = ESPECIFICACOES_MATERIAS_PRIMAS.get(insumo)
    if not spec:
        umi = float(valores.get("umidade", 12.0))
        st = "Aprovado" if umi <= 14.0 else ("Aprovado com Restrição" if umi <= 15.0 else "Reprovado")
        return {
            "status_final": "Quarentena" if st == "Reprovado" else st,
            "fluxo": "C",
            "tipo_mapa": None,
            "coa_bloqueado": False,
            "legislacoes": ["Padrão Geral de Recebimento"],
            "detalhes": [
                {"key": "umidade", "parametro": "Umidade", "status": st, "valor": umi, "unidade": "%", "limite": "<= 14,0%", "descricao": "Padrão Geral"}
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

    tipo_mapa = _calcular_tipo_mapa(insumo, valores)

    # Verifica Checklist Obrigatório de CoA (se fornecido)
    coa_bloqueado = False
    if coa is not None:
        for req_key in spec.get("coa_requerido", []):
            if not coa.get(req_key, False):
                coa_bloqueado = True

    decisoes = [d["status"] for d in detalhes]
    if coa_bloqueado or "Reprovado" in decisoes or tipo_mapa in ("Fora de Tipo", "Abaixo do Padrão"):
        status_final = "Quarentena"
    elif "Aprovado com Restrição" in decisoes or tipo_mapa in ("Tipo 2", "Tipo 3"):
        status_final = "Aprovado com Restrição"
    else:
        status_final = "Aprovado"

    return {
        "status_final": status_final,
        "fluxo": spec["fluxo"],
        "tipo_mapa": tipo_mapa,
        "classificacao_mapa": classificacao_mapa or {},
        "coa_bloqueado": coa_bloqueado,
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
    parametros: dict[str, Any] | None = None,
    classificacao_mapa: dict[str, str] | None = None,
    coa: dict[str, bool] | None = None,
) -> dict[str, Any]:
    vals: dict[str, float] = {"umidade": umidade}
    for k, v in [
        ("pureza", pureza),
        ("aflatoxina", aflatoxina),
        ("capacidade_expansao", capacidade_expansao),
        ("peso_hectolitrico", peso_hectolitrico),
        ("teor_cinzas", teor_cinzas),
        ("teor_ferro", teor_ferro),
    ]:
        if v is not None:
            vals[k] = float(v)
    if parametros:
        for k, v in parametros.items():
            if isinstance(v, (int, float)):
                vals[k] = float(v)
    return avaliar_analise_completa(insumo, vals, classificacao_mapa=classificacao_mapa, coa=coa)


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
    tipo_mapa: str | None = None,
    classificacao_mapa: dict[str, str] | None = None,
    pmg_info: dict[str, Any] | None = None,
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

    mapa_html = ""
    if tipo_mapa or (classificacao_mapa and any(classificacao_mapa.values())):
        partes = []
        if classificacao_mapa:
            if classificacao_mapa.get("grupo"):
                partes.append(f"<strong>Grupo:</strong> {classificacao_mapa['grupo']}")
            if classificacao_mapa.get("subgrupo"):
                partes.append(f"<strong>Subgrupo:</strong> {classificacao_mapa['subgrupo']}")
            if classificacao_mapa.get("classe"):
                partes.append(f"<strong>Classe:</strong> {classificacao_mapa['classe']}")
        if tipo_mapa:
            partes.append(f"<strong>Enquadramento Oficial:</strong> {tipo_mapa}")
        if pmg_info and pmg_info.get("pmg"):
            partes.append(f"<strong>PMG:</strong> {pmg_info['pmg']} g")
        mapa_html = f"""
        <div style="margin-bottom:18px;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:8px;padding:12px 16px;font-size:13px;color:#065f46;">
          <strong>Classificação Oficial MAPA:</strong> {" &nbsp;|&nbsp; ".join(partes)}
        </div>
        """

    legs_html = ""
    if legislacoes:
        items = "".join(f"<li>{l}</li>" for l in legislacoes)
        legs_html = f"""
        <div style="margin-top:20px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px 16px;font-size:12px;color:#475569;">
          <strong>Base Legal Aplicada & Política de CoA:</strong>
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
    .grid {{ display: grid; grid-template-columns: 1fr 1fr; gap: 14px; background: #f8fafc; padding: 16px; border-radius: 8px; margin-bottom: 18px; font-size: 14px; }}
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
      <p style="margin:4px 0 0;color:#64748b;font-size:13px;">Certificado Digital de Conformidade — Controle de Recebimento Industrial</p>
    </div>
    <div class="grid">
      <div><strong>Fornecedor:</strong> {fornecedor}<br/><strong>Matéria-Prima:</strong> {insumo}<br/><strong>Lote:</strong> {lote}</div>
      <div><strong>Nota Fiscal:</strong> {nota_fiscal}<br/><strong>Analista:</strong> {analista}<br/><strong>Emissão:</strong> {data_hora}</div>
    </div>
    {mapa_html}
    <div style="text-align:center;margin-bottom:20px;">
      <div style="font-size:12px;text-transform:uppercase;color:#64748b;margin-bottom:8px;">Parecer Técnico Final</div>
      <div class="badge">{status_final}</div>
    </div>
    <table>
      <thead>
        <tr>
          <th>Parâmetro Analisado</th>
          <th style="text-align:center;">Medição</th>
          <th style="text-align:center;">Limite</th>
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

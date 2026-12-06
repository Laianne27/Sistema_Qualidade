from collections import defaultdict
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user, require_roles
from app.models.entities import Agendamento, Analise, Fornecedor
from app.services.seeder import popular_banco

router = APIRouter(prefix="/analytics", tags=["Dashboard & BI Analytics"])


def _inicio_semana(date_str: str) -> str:
    dt = datetime.strptime(date_str[:10], "%Y-%m-%d").date()
    monday = dt - timedelta(days=dt.weekday())
    return monday.strftime("%Y-%m-%d")


@router.get("/dashboard")
def obter_dashboard(
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    is_supplier = user["perfil"] == "Fornecedor"
    hoje_str = datetime.now().strftime("%Y-%m-%d")

    total_fornecedores = 1 if is_supplier else db.query(Fornecedor).count()

    q_agend = db.query(Agendamento)
    q_analise = db.query(Analise)
    if is_supplier:
        q_agend = q_agend.filter(Agendamento.fornecedor_cnpj == user["fornecedor_cnpj"])
        q_analise = q_analise.filter(Analise.fornecedor_id == user["fornecedor_id"])

    agendamentos = q_agend.all()
    analises = q_analise.all()

    cargas_hoje = sum(1 for a in agendamentos if a.data_agendada == hoje_str)
    total_analises = len(analises)
    aprovados_conformes = sum(1 for a in analises if a.status_lote in ("Aprovado", "Aprovado com Restrição"))
    aprovados_primeira = sum(1 for a in analises if a.status_lote == "Aprovado")
    desvio_lotes = sum(1 for a in analises if a.status_lote == "Aprovado com Desvio")
    quarentena_lotes = sum(1 for a in analises if a.status_lote == "Quarentena")
    reprovados_lotes = sum(1 for a in analises if a.status_lote == "Reprovado")

    taxa_conformidade = round((aprovados_conformes / total_analises) * 100, 1) if total_analises > 0 else 100.0
    taxa_geral = round(((aprovados_primeira + desvio_lotes) / total_analises) * 100, 1) if total_analises > 0 else 100.0

    # Evolução semanal da umidade média
    umi_buckets: dict[str, list[float]] = defaultdict(list)
    for a in analises:
        sem = _inicio_semana(a.data_hora)
        umi_buckets[sem].append(a.umidade)

    umidade_semanal = [
        {
            "semana": datetime.strptime(k, "%Y-%m-%d").strftime("%d/%m"),
            "media_umidade": round(sum(vals) / len(vals), 2),
        }
        for k, vals in sorted(umi_buckets.items())[-12:]
    ]

    # Distribuição de status dos lotes
    status_counts: dict[str, int] = defaultdict(int)
    for a in analises:
        status_counts[a.status_lote] += 1
    status_distribuicao = [{"status": k, "total": v} for k, v in sorted(status_counts.items(), key=lambda x: -x[1])]

    # Volume semanal agendado (Kg)
    vol_buckets: dict[str, float] = defaultdict(float)
    for ag in agendamentos:
        sem = _inicio_semana(ag.data_agendada)
        vol_buckets[sem] += ag.quantidade_esperada

    volume_semanal = [
        {
            "semana": datetime.strptime(k, "%Y-%m-%d").strftime("%d/%m"),
            "volume_kg": round(v, 0),
        }
        for k, v in sorted(vol_buckets.items())[-12:]
    ]

    return {
        "kpis": {
            "total_fornecedores": total_fornecedores,
            "cargas_hoje": cargas_hoje,
            "total_analises": total_analises,
            "taxa_conformidade": taxa_conformidade,
        },
        "auditoria": {
            "total_lotes": total_analises,
            "aprovados_primeira": aprovados_primeira,
            "desvio_liberado": desvio_lotes,
            "retidos_quarentena": quarentena_lotes,
            "reprovados": reprovados_lotes,
            "taxa_geral": taxa_geral,
        },
        "umidade_semanal": umidade_semanal,
        "status_distribuicao": status_distribuicao,
        "volume_semanal": volume_semanal,
    }


@router.post("/seed")
def executar_seed(
    db: Session = Depends(get_db),
    _: dict = Depends(require_roles("Administrador")),
):
    resumo = popular_banco(db, limpar_tabelas=True)
    return {"message": "Banco de dados populado com todo o ano de 2026 (20 fornecedores) e próxima semana!", "resumo": resumo}

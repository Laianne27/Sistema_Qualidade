from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import require_roles
from app.models.entities import Agendamento, Analise, Fornecedor
from app.services.webhooks import disparar_evento

router = APIRouter(prefix="/quarentena", tags=["Gestão de Quarentena"])


class DecisaoQuarentenaRequest(BaseModel):
    liberar_desvio: bool
    desconto_comercial_pct: float = Field(default=0.0, ge=0.0, le=50.0)
    autorizador: str
    justificativa: str


@router.get("/pendentes")
def listar_pendentes(
    db: Session = Depends(get_db),
    _: dict = Depends(require_roles("Administrador")),
):
    rows = (
        db.query(Analise, Fornecedor.nome_empresa)
        .join(Fornecedor, Analise.fornecedor_id == Fornecedor.id)
        .filter(Analise.status_lote == "Quarentena")
        .order_by(Analise.data_hora.desc())
        .all()
    )
    return [
        {
            "analise_id": a.id,
            "fornecedor": fnome,
            "insumo": a.insumo,
            "nota_fiscal": a.nota_fiscal,
            "lote_fornecedor": a.lote_fornecedor,
            "umidade": a.umidade,
            "pureza": a.pureza,
            "aflatoxina": a.aflatoxina,
            "capacidade_expansao": a.capacidade_expansao,
            "peso_hectolitrico": a.peso_hectolitrico,
            "teor_cinzas": a.teor_cinzas,
            "teor_ferro": a.teor_ferro,
            "analista": a.analista,
            "data_hora": a.data_hora,
        }
        for a, fnome in rows
    ]


@router.post("/{analise_id}/decisao")
def registrar_decisao(
    analise_id: int,
    payload: DecisaoQuarentenaRequest,
    db: Session = Depends(get_db),
    _: dict = Depends(require_roles("Administrador")),
):
    row = (
        db.query(Analise, Fornecedor.nome_empresa)
        .join(Fornecedor, Analise.fornecedor_id == Fornecedor.id)
        .filter(Analise.id == analise_id)
        .first()
    )
    if not row:
        raise HTTPException(status_code=404, detail="Lote em quarentena não encontrado.")
    a, fnome = row

    if not (payload.autorizador.strip() and payload.justificativa.strip()):
        raise HTTPException(status_code=400, detail="Autorizador e justificativa são obrigatórios.")

    agora = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    if payload.liberar_desvio:
        status_final = "Aprovado com Desvio"
        just_texto = f"Liberado sob desvio com desconto comercial de {payload.desconto_comercial_pct}%. Motivo: {payload.justificativa.strip()}"
    else:
        status_final = "Reprovado"
        just_texto = f"Reprovado na quarentena. Justificativa: {payload.justificativa.strip()}"

    a.status_lote = status_final
    a.desvio_liberado = payload.liberar_desvio
    a.desvio_autorizador = payload.autorizador.strip()
    a.desvio_justificativa = just_texto
    a.desvio_data_hora = agora

    ag = db.query(Agendamento).filter(Agendamento.nota_fiscal == a.nota_fiscal).first()
    if ag:
        ag.status = status_final

    db.commit()

    disparar_evento(
        db,
        "qualidade.quarentena.decisao",
        {
            "analise_id": a.id,
            "fornecedor": fnome,
            "insumo": a.insumo,
            "nota_fiscal": a.nota_fiscal,
            "lote": a.lote_fornecedor,
            "status_final": status_final,
            "desvio_liberado": payload.liberar_desvio,
            "desconto_comercial_pct": payload.desconto_comercial_pct,
            "autorizador": a.desvio_autorizador,
            "justificativa": just_texto,
            "data_hora_decisao": agora,
        },
    )

    return {"analise_id": a.id, "status_final": status_final, "justificativa": just_texto}


@router.get("/historico")
def historico_desvios(
    db: Session = Depends(get_db),
    _: dict = Depends(require_roles("Administrador")),
):
    rows = (
        db.query(Analise, Fornecedor.nome_empresa)
        .join(Fornecedor, Analise.fornecedor_id == Fornecedor.id)
        .filter(Analise.desvio_autorizador.isnot(None))
        .order_by(Analise.desvio_data_hora.desc())
        .all()
    )
    return [
        {
            "id": a.id,
            "fornecedor": fnome,
            "insumo": a.insumo,
            "nota_fiscal": a.nota_fiscal,
            "lote": a.lote_fornecedor,
            "decisao_final": a.status_lote,
            "autorizador": a.desvio_autorizador,
            "justificativa": a.desvio_justificativa,
            "data_hora_decisao": a.desvio_data_hora,
        }
        for a, fnome in rows
    ]

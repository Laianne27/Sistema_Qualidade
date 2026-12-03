from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import HTMLResponse
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import require_roles
from app.models.entities import Agendamento, Analise, Fornecedor
from app.services.quality_engine import LISTA_INSUMOS, avaliar_analise, gerar_html_certificado
from app.services.webhooks import disparar_evento

router = APIRouter(prefix="/analises", tags=["Análise de Recebimento"])


class AnalisePreviewRequest(BaseModel):
    insumo: str
    umidade: float
    pureza: float | None = None
    aflatoxina: float | None = None
    capacidade_expansao: float | None = None
    peso_hectolitrico: float | None = None
    teor_cinzas: float | None = None
    teor_ferro: float | None = None


class AnaliseCreate(AnalisePreviewRequest):
    fornecedor_id: int
    nota_fiscal: str
    lote_fornecedor: str
    analista: str


@router.get("/insumos")
def listar_insumos():
    return LISTA_INSUMOS


@router.post("/preview")
def preview_analise(
    payload: AnalisePreviewRequest,
    _: dict = Depends(require_roles("Administrador", "Laboratório")),
):
    return avaliar_analise(**payload.model_dump())


@router.get("")
def listar_analises(
    limit: int = Query(default=30, le=200),
    db: Session = Depends(get_db),
    _: dict = Depends(require_roles("Administrador", "Laboratório")),
):
    rows = (
        db.query(Analise, Fornecedor.nome_empresa)
        .join(Fornecedor, Analise.fornecedor_id == Fornecedor.id)
        .order_by(Analise.data_hora.desc(), Analise.id.desc())
        .limit(limit)
        .all()
    )
    return [
        {
            "id": a.id,
            "fornecedor_id": a.fornecedor_id,
            "fornecedor_nome": fnome,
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
            "status_lote": a.status_lote,
            "analista": a.analista,
            "data_hora": a.data_hora,
        }
        for a, fnome in rows
    ]


@router.post("", status_code=status.HTTP_201_CREATED)
def registrar_analise(
    payload: AnaliseCreate,
    db: Session = Depends(get_db),
    _: dict = Depends(require_roles("Administrador", "Laboratório")),
):
    forn = db.query(Fornecedor).filter(Fornecedor.id == payload.fornecedor_id).first()
    if not forn:
        raise HTTPException(status_code=404, detail="Fornecedor não encontrado.")

    avaliacao = avaliar_analise(
        insumo=payload.insumo,
        umidade=payload.umidade,
        pureza=payload.pureza,
        aflatoxina=payload.aflatoxina,
        capacidade_expansao=payload.capacidade_expansao,
        peso_hectolitrico=payload.peso_hectolitrico,
        teor_cinzas=payload.teor_cinzas,
        teor_ferro=payload.teor_ferro,
    )
    status_final = avaliacao["status_final"]
    agora = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    analise = Analise(
        fornecedor_id=forn.id,
        insumo=payload.insumo,
        nota_fiscal=payload.nota_fiscal.strip(),
        lote_fornecedor=payload.lote_fornecedor.strip(),
        umidade=payload.umidade,
        pureza=payload.pureza,
        aflatoxina=payload.aflatoxina,
        capacidade_expansao=payload.capacidade_expansao,
        peso_hectolitrico=payload.peso_hectolitrico,
        teor_cinzas=payload.teor_cinzas,
        teor_ferro=payload.teor_ferro,
        status_lote=status_final,
        analista=payload.analista.strip(),
        data_hora=agora,
    )
    db.add(analise)

    ag = db.query(Agendamento).filter(Agendamento.nota_fiscal == payload.nota_fiscal.strip()).first()
    if ag:
        ag.status = status_final

    db.commit()
    db.refresh(analise)

    disparar_evento(
        db,
        "qualidade.analise.finalizada",
        {
            "analise_id": analise.id,
            "fornecedor": forn.nome_empresa,
            "insumo": analise.insumo,
            "nota_fiscal": analise.nota_fiscal,
            "lote": analise.lote_fornecedor,
            "status_qualidade": status_final,
            "umidade_medida": analise.umidade,
            "analista": analise.analista,
            "data_hora_inspecao": agora,
        },
    )

    return {
        "id": analise.id,
        "fornecedor_nome": forn.nome_empresa,
        "insumo": analise.insumo,
        "nota_fiscal": analise.nota_fiscal,
        "lote_fornecedor": analise.lote_fornecedor,
        "analista": analise.analista,
        "data_hora": agora,
        "status_final": status_final,
        "detalhes": avaliacao["detalhes"],
    }


@router.get("/{analise_id}/certificado", response_class=HTMLResponse)
def baixar_certificado(
    analise_id: int,
    db: Session = Depends(get_db),
    _: dict = Depends(require_roles("Administrador", "Laboratório")),
):
    row = (
        db.query(Analise, Fornecedor.nome_empresa)
        .join(Fornecedor, Analise.fornecedor_id == Fornecedor.id)
        .filter(Analise.id == analise_id)
        .first()
    )
    if not row:
        raise HTTPException(status_code=404, detail="Análise não encontrada.")
    a, fnome = row
    avaliacao = avaliar_analise(
        insumo=a.insumo,
        umidade=a.umidade,
        pureza=a.pureza,
        aflatoxina=a.aflatoxina,
        capacidade_expansao=a.capacidade_expansao,
        peso_hectolitrico=a.peso_hectolitrico,
        teor_cinzas=a.teor_cinzas,
        teor_ferro=a.teor_ferro,
    )
    html = gerar_html_certificado(
        fornecedor=fnome,
        insumo=a.insumo,
        nota_fiscal=a.nota_fiscal,
        lote=a.lote_fornecedor,
        analista=a.analista,
        data_hora=a.data_hora,
        status_final=a.status_lote,
        detalhes=avaliacao["detalhes"],
    )
    return HTMLResponse(
        content=html,
        headers={"Content-Disposition": f'attachment; filename="certificado_qualidade_NF_{a.nota_fiscal}.html"'},
    )

from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import require_roles
from app.models.entities import Agendamento, Fornecedor, Pesagem

router = APIRouter(prefix="/pesagens", tags=["Controle de Pesagem"])


class PesagemEntradaRequest(BaseModel):
    agendamento_id: int
    peso_bruto: float = Field(..., gt=0)
    peso_nota_fiscal: float = Field(..., gt=0)


class PesagemSaidaRequest(BaseModel):
    pesagem_id: int
    peso_tara: float = Field(..., gt=0)


@router.get("/pendentes-entrada")
def listar_pendentes_entrada(
    db: Session = Depends(get_db),
    _: dict = Depends(require_roles("Administrador", "Portaria")),
):
    rows = (
        db.query(Agendamento, Fornecedor.nome_empresa)
        .join(Fornecedor, Agendamento.fornecedor_cnpj == Fornecedor.cnpj)
        .outerjoin(Pesagem, Pesagem.agendamento_id == Agendamento.id)
        .filter(Pesagem.id.is_(None), ~Agendamento.status.in_(["Reprovado", "Concluído"]))
        .order_by(Agendamento.data_agendada.asc(), Agendamento.id.asc())
        .all()
    )
    return [
        {
            "agendamento_id": a.id,
            "fornecedor_nome": fnome,
            "tipo_insumo": a.tipo_insumo,
            "placa_caminhao": a.placa_caminhao,
            "quantidade_esperada": a.quantidade_esperada,
            "nota_fiscal": a.nota_fiscal,
            "data_agendada": a.data_agendada,
        }
        for a, fnome in rows
    ]


@router.get("/pendentes-saida")
def listar_pendentes_saida(
    db: Session = Depends(get_db),
    _: dict = Depends(require_roles("Administrador", "Portaria")),
):
    rows = (
        db.query(Pesagem, Agendamento, Fornecedor.nome_empresa)
        .join(Agendamento, Pesagem.agendamento_id == Agendamento.id)
        .join(Fornecedor, Agendamento.fornecedor_cnpj == Fornecedor.cnpj)
        .filter(Pesagem.peso_tara.is_(None), Agendamento.status != "Reprovado")
        .order_by(Pesagem.data_hora_entrada.asc())
        .all()
    )
    return [
        {
            "pesagem_id": p.id,
            "agendamento_id": a.id,
            "fornecedor_nome": fnome,
            "tipo_insumo": a.tipo_insumo,
            "placa_caminhao": a.placa_caminhao,
            "nota_fiscal": a.nota_fiscal,
            "peso_bruto": p.peso_bruto,
            "peso_nota_fiscal": p.peso_nota_fiscal,
            "data_hora_entrada": p.data_hora_entrada,
        }
        for p, a, fnome in rows
    ]


@router.post("/entrada", status_code=status.HTTP_201_CREATED)
def registrar_entrada(
    payload: PesagemEntradaRequest,
    db: Session = Depends(get_db),
    _: dict = Depends(require_roles("Administrador", "Portaria")),
):
    ag = db.query(Agendamento).filter(Agendamento.id == payload.agendamento_id).first()
    if not ag:
        raise HTTPException(status_code=404, detail="Agendamento não encontrado.")
    if db.query(Pesagem).filter(Pesagem.agendamento_id == ag.id).first():
        raise HTTPException(status_code=409, detail="Pesagem de entrada já registrada para esta carga.")

    p = Pesagem(
        agendamento_id=ag.id,
        peso_bruto=payload.peso_bruto,
        peso_nota_fiscal=payload.peso_nota_fiscal,
        data_hora_entrada=datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
    )
    ag.status = "Em Pesagem"
    db.add(p)
    db.commit()
    db.refresh(p)
    return {"id": p.id, "agendamento_id": ag.id, "placa": ag.placa_caminhao, "status": ag.status}


@router.post("/saida")
def registrar_saida(
    payload: PesagemSaidaRequest,
    db: Session = Depends(get_db),
    _: dict = Depends(require_roles("Administrador", "Portaria")),
):
    p = db.query(Pesagem).filter(Pesagem.id == payload.pesagem_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Registro de pesagem não encontrado.")
    if payload.peso_tara >= p.peso_bruto:
        raise HTTPException(status_code=400, detail="O peso tara não pode ser maior ou igual ao peso bruto.")

    peso_liquido = p.peso_bruto - payload.peso_tara
    diferenca_kg = peso_liquido - p.peso_nota_fiscal
    diferenca_pct = (diferenca_kg / p.peso_nota_fiscal) * 100

    p.peso_tara = payload.peso_tara
    p.peso_liquido = peso_liquido
    p.diferenca_percentual = round(diferenca_pct, 2)
    p.data_hora_saida = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    ag = db.query(Agendamento).filter(Agendamento.id == p.agendamento_id).first()
    if ag and ag.status not in ("Quarentena", "Reprovado"):
        ag.status = "Concluído"

    db.commit()
    return {
        "pesagem_id": p.id,
        "placa": ag.placa_caminhao if ag else "",
        "peso_bruto": p.peso_bruto,
        "peso_tara": p.peso_tara,
        "peso_liquido": peso_liquido,
        "peso_nota_fiscal": p.peso_nota_fiscal,
        "diferenca_kg": round(diferenca_kg, 2),
        "diferenca_percentual": round(diferenca_pct, 2),
        "fora_tolerancia": abs(diferenca_pct) > 0.5,
        "status_carga": ag.status if ag else "Concluído",
    }


@router.get("/historico")
def historico_pesagens(
    db: Session = Depends(get_db),
    _: dict = Depends(require_roles("Administrador", "Portaria")),
):
    rows = (
        db.query(Pesagem, Agendamento, Fornecedor.nome_empresa)
        .join(Agendamento, Pesagem.agendamento_id == Agendamento.id)
        .join(Fornecedor, Agendamento.fornecedor_cnpj == Fornecedor.cnpj)
        .order_by(Pesagem.data_hora_entrada.desc())
        .limit(100)
        .all()
    )
    return [
        {
            "id": p.id,
            "placa": a.placa_caminhao,
            "fornecedor": fnome,
            "insumo": a.tipo_insumo,
            "peso_bruto": p.peso_bruto,
            "peso_tara": p.peso_tara,
            "peso_liquido": p.peso_liquido,
            "peso_nota_fiscal": p.peso_nota_fiscal,
            "diferenca_percentual": round(p.diferenca_percentual, 2) if p.diferenca_percentual is not None else None,
            "data_hora_entrada": p.data_hora_entrada,
            "data_hora_saida": p.data_hora_saida,
            "status": a.status,
        }
        for p, a, fnome in rows
    ]

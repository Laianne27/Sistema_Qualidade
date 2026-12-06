from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import require_roles
from app.models.entities import Agendamento, Fornecedor, PedidoCompra

router = APIRouter(prefix="/agendamentos", tags=["Agendamentos e Janelas"])

CAPACIDADE_MAXIMA_DIARIA = 15


class AgendamentoCreate(BaseModel):
    fornecedor_cnpj: str | None = None
    tipo_insumo: str
    quantidade_esperada: float = Field(..., gt=0)
    placa_caminhao: str
    nome_motorista: str = ""
    nota_fiscal: str
    data_agendada: str  # YYYY-MM-DD


@router.get("")
def listar_agendamentos(
    data: str | None = Query(default=None),
    db: Session = Depends(get_db),
    user: dict = Depends(require_roles("Administrador", "Portaria", "Laboratório", "Fornecedor")),
):
    q = db.query(Agendamento, Fornecedor.nome_empresa).join(
        Fornecedor, Agendamento.fornecedor_cnpj == Fornecedor.cnpj
    )
    if user["perfil"] == "Fornecedor":
        q = q.filter(Agendamento.fornecedor_cnpj == user["fornecedor_cnpj"])
    if data:
        q = q.filter(Agendamento.data_agendada == data)

    rows = q.order_by(Agendamento.data_agendada.desc(), Agendamento.id.desc()).all()
    return [
        {
            "id": a.id,
            "fornecedor_cnpj": a.fornecedor_cnpj,
            "fornecedor_nome": fnome,
            "tipo_insumo": a.tipo_insumo,
            "quantidade_esperada": a.quantidade_esperada,
            "placa_caminhao": a.placa_caminhao,
            "nome_motorista": a.nome_motorista,
            "nota_fiscal": a.nota_fiscal,
            "data_agendada": a.data_agendada,
            "status": a.status,
            "data_cadastro": a.data_cadastro,
        }
        for a, fnome in rows
    ]


@router.get("/capacidade")
def consultar_capacidade(
    data: str = Query(...),
    fornecedor_cnpj: str | None = Query(default=None),
    db: Session = Depends(get_db),
    user: dict = Depends(require_roles("Administrador", "Portaria", "Fornecedor")),
):
    total_global = db.query(Agendamento).filter(Agendamento.data_agendada == data).count()

    target_cnpj = user["fornecedor_cnpj"] if user["perfil"] == "Fornecedor" else fornecedor_cnpj
    pedidos_abertos = []
    if target_cnpj:
        peds = (
            db.query(PedidoCompra)
            .filter(PedidoCompra.cnpj_fornecedor == target_cnpj, PedidoCompra.status == "Aberto")
            .all()
        )
        pedidos_abertos = [
            {
                "numero_pedido": p.numero_pedido,
                "insumo": p.insumo,
                "quantidade_autorizada": p.quantidade_autorizada,
            }
            for p in peds
        ]

    return {
        "data": data,
        "ocupadas": total_global,
        "capacidade_maxima": CAPACIDADE_MAXIMA_DIARIA,
        "percentual": min(100, int((total_global / CAPACIDADE_MAXIMA_DIARIA) * 100)),
        "status_doca": "esgotada" if total_global >= CAPACIDADE_MAXIMA_DIARIA else ("critica" if total_global >= 12 else "disponivel"),
        "pedidos_erp": pedidos_abertos,
    }


@router.post("", status_code=status.HTTP_201_CREATED)
def criar_agendamento(
    payload: AgendamentoCreate,
    db: Session = Depends(get_db),
    user: dict = Depends(require_roles("Administrador", "Portaria", "Fornecedor")),
):
    cnpj = user["fornecedor_cnpj"] if user["perfil"] == "Fornecedor" else payload.fornecedor_cnpj
    if not cnpj:
        raise HTTPException(status_code=400, detail="CNPJ do fornecedor é obrigatório.")
    if not db.query(Fornecedor).filter(Fornecedor.cnpj == cnpj).first():
        raise HTTPException(status_code=404, detail="Fornecedor não encontrado.")
    if db.query(Agendamento).filter(Agendamento.nota_fiscal == payload.nota_fiscal.strip()).first():
        raise HTTPException(status_code=409, detail=f"A Nota Fiscal '{payload.nota_fiscal}' já foi utilizada em outro agendamento.")

    ag = Agendamento(
        fornecedor_cnpj=cnpj,
        tipo_insumo=payload.tipo_insumo.strip(),
        quantidade_esperada=payload.quantidade_esperada,
        placa_caminhao=payload.placa_caminhao.strip().upper(),
        nome_motorista=payload.nome_motorista.strip(),
        nota_fiscal=payload.nota_fiscal.strip(),
        data_agendada=payload.data_agendada.strip(),
        status="Pendente",
        data_cadastro=datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
    )
    db.add(ag)
    db.commit()
    db.refresh(ag)
    return {
        "id": ag.id,
        "nota_fiscal": ag.nota_fiscal,
        "status": ag.status,
        "data_agendada": ag.data_agendada,
    }

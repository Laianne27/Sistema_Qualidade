from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import require_roles
from app.models.entities import Fornecedor, Motorista, Veiculo

router = APIRouter(prefix="/frota", tags=["Motoristas e Veículos"])


class MotoristaCreate(BaseModel):
    nome: str
    cpf: str
    telefone: str = ""
    fornecedor_id: int | None = None


class VeiculoCreate(BaseModel):
    placa: str
    modelo: str
    tipo: str
    motorista_id: int


@router.get("/motoristas")
def listar_motoristas(
    fornecedor_id: int | None = Query(default=None),
    db: Session = Depends(get_db),
    user: dict = Depends(require_roles("Administrador", "Portaria", "Fornecedor")),
):
    q = db.query(Motorista)
    if user["perfil"] == "Fornecedor":
        q = q.filter(Motorista.fornecedor_id == user["fornecedor_id"])
    elif fornecedor_id is not None:
        q = q.filter(Motorista.fornecedor_id == fornecedor_id)

    mots = q.order_by(Motorista.nome.asc()).all()
    result = []
    for m in mots:
        result.append(
            {
                "id": m.id,
                "nome": m.nome,
                "cpf": m.cpf,
                "telefone": m.telefone,
                "fornecedor_id": m.fornecedor_id,
                "fornecedor_nome": m.fornecedor.nome_empresa if m.fornecedor else "",
                "veiculos": [
                    {"id": v.id, "placa": v.placa, "modelo": v.modelo, "tipo": v.tipo}
                    for v in m.veiculos
                ],
            }
        )
    return result


@router.post("/motoristas", status_code=status.HTTP_201_CREATED)
def cadastrar_motorista(
    payload: MotoristaCreate,
    db: Session = Depends(get_db),
    user: dict = Depends(require_roles("Administrador", "Portaria", "Fornecedor")),
):
    target_forn_id = user["fornecedor_id"] if user["perfil"] == "Fornecedor" else payload.fornecedor_id
    if not target_forn_id:
        raise HTTPException(status_code=400, detail="Selecione o fornecedor.")
    if not db.query(Fornecedor).filter(Fornecedor.id == target_forn_id).first():
        raise HTTPException(status_code=404, detail="Fornecedor não encontrado.")
    if db.query(Motorista).filter(Motorista.cpf == payload.cpf.strip()).first():
        raise HTTPException(status_code=409, detail=f"O CPF '{payload.cpf}' já está cadastrado.")

    m = Motorista(
        nome=payload.nome.strip(),
        cpf=payload.cpf.strip(),
        telefone=payload.telefone.strip(),
        fornecedor_id=target_forn_id,
    )
    db.add(m)
    db.commit()
    db.refresh(m)
    return {"id": m.id, "nome": m.nome, "cpf": m.cpf, "telefone": m.telefone, "fornecedor_id": m.fornecedor_id}


@router.post("/veiculos", status_code=status.HTTP_201_CREATED)
def cadastrar_veiculo(
    payload: VeiculoCreate,
    db: Session = Depends(get_db),
    user: dict = Depends(require_roles("Administrador", "Portaria", "Fornecedor")),
):
    mot = db.query(Motorista).filter(Motorista.id == payload.motorista_id).first()
    if not mot:
        raise HTTPException(status_code=404, detail="Motorista não encontrado.")
    if user["perfil"] == "Fornecedor" and mot.fornecedor_id != user["fornecedor_id"]:
        raise HTTPException(status_code=403, detail="Você só pode cadastrar veículos para seus próprios motoristas.")

    placa_fmt = payload.placa.strip().upper()
    if not placa_fmt:
        raise HTTPException(status_code=400, detail="Placa obrigatória.")
    if db.query(Veiculo).filter(Veiculo.placa == placa_fmt).first():
        raise HTTPException(status_code=409, detail=f"A placa '{placa_fmt}' já está registrada.")

    v = Veiculo(
        placa=placa_fmt,
        modelo=payload.modelo.strip() or "Não informado",
        tipo=payload.tipo.strip(),
        motorista_id=mot.id,
    )
    db.add(v)
    db.commit()
    db.refresh(v)
    return {"id": v.id, "placa": v.placa, "modelo": v.modelo, "tipo": v.tipo, "motorista_id": v.motorista_id}

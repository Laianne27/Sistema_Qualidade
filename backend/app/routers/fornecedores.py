from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import criar_token_jwt, get_optional_user, require_roles
from app.models.entities import Fornecedor
from app.routers.auth import formatar_cnpj

router = APIRouter(prefix="/fornecedores", tags=["Fornecedores"])


class FornecedorCreate(BaseModel):
    nome_empresa: str
    cnpj: str
    endereco: str
    email: str
    telefone: str


@router.get("")
def listar_fornecedores(
    busca: str = Query(default=""),
    db: Session = Depends(get_db),
    _: dict = Depends(require_roles("Administrador", "Portaria", "Laboratório")),
):
    q = db.query(Fornecedor)
    if busca.strip():
        like = f"%{busca.strip()}%"
        q = q.filter((Fornecedor.nome_empresa.ilike(like)) | (Fornecedor.cnpj.ilike(like)))
    rows = q.order_by(Fornecedor.nome_empresa.asc()).all()
    return [
        {
            "id": f.id,
            "nome_empresa": f.nome_empresa,
            "cnpj": f.cnpj,
            "endereco": f.endereco,
            "email": f.email,
            "telefone": f.telefone,
        }
        for f in rows
    ]


@router.post("", status_code=status.HTTP_201_CREATED)
def cadastrar_fornecedor(
    payload: FornecedorCreate,
    db: Session = Depends(get_db),
    current_user: dict | None = Depends(get_optional_user),
):
    """
    Permite cadastro pelo Administrador ou autocadastro público/isolado por novos fornecedores.
    Quando chamado sem sessão interna (autocadastro), já devolve o JWT do fornecedor recém-criado.
    """
    if not all([
        payload.nome_empresa.strip(),
        payload.cnpj.strip(),
        payload.endereco.strip(),
        payload.email.strip(),
        payload.telefone.strip(),
    ]):
        raise HTTPException(status_code=400, detail="Preencha todos os campos obrigatórios.")

    cnpj_fmt = formatar_cnpj(payload.cnpj)
    cnpj_limpo = "".join(filter(str.isdigit, payload.cnpj))
    exists = (
        db.query(Fornecedor)
        .filter((Fornecedor.cnpj == cnpj_fmt) | (Fornecedor.cnpj == cnpj_limpo))
        .first()
    )
    if exists:
        raise HTTPException(status_code=409, detail="Já existe um fornecedor cadastrado com este CNPJ.")

    forn = Fornecedor(
        nome_empresa=payload.nome_empresa.strip(),
        cnpj=cnpj_fmt,
        endereco=payload.endereco.strip(),
        email=payload.email.strip(),
        telefone=payload.telefone.strip(),
    )
    db.add(forn)
    db.commit()
    db.refresh(forn)

    resp = {
        "id": forn.id,
        "nome_empresa": forn.nome_empresa,
        "cnpj": forn.cnpj,
        "endereco": forn.endereco,
        "email": forn.email,
        "telefone": forn.telefone,
    }

    if current_user is None or current_user.get("perfil") == "Fornecedor":
        token_data = {
            "sub": f"fornecedor:{forn.id}",
            "username": forn.cnpj,
            "nome": forn.nome_empresa,
            "perfil": "Fornecedor",
            "fornecedor_id": forn.id,
            "fornecedor_cnpj": forn.cnpj,
        }
        resp["access_token"] = criar_token_jwt(token_data)
        resp["user"] = token_data

    return resp

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import (
    criar_token_jwt,
    gerar_hash_senha,
    get_current_user,
    require_roles,
    verificar_senha,
)
from app.models.entities import Fornecedor, Usuario

router = APIRouter(prefix="/auth", tags=["Autenticação"])


class LoginRequest(BaseModel):
    username: str
    senha: str


class SupplierLoginRequest(BaseModel):
    cnpj: str


class CreateUserRequest(BaseModel):
    username: str = Field(..., min_length=3)
    nome: str = Field(..., min_length=2)
    perfil: str  # Administrador, Portaria, Laboratório
    senha: str = Field(..., min_length=4)


class ResetPasswordRequest(BaseModel):
    nova_senha: str = Field(..., min_length=4)


def formatar_cnpj(raw: str) -> str:
    dig = "".join(filter(str.isdigit, raw))
    if len(dig) == 14:
        return f"{dig[0:2]}.{dig[2:5]}.{dig[5:8]}/{dig[8:12]}-{dig[12:14]}"
    return raw.strip()


@router.post("/login")
def login_interno(payload: LoginRequest, db: Session = Depends(get_db)):
    user = (
        db.query(Usuario)
        .filter(Usuario.username == payload.username.strip().lower(), Usuario.ativo.is_(True))
        .first()
    )
    if not user or not verificar_senha(payload.senha, user.senha_hash, user.salt):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Usuário ou senha inválidos.")

    token_data = {
        "sub": str(user.id),
        "username": user.username,
        "nome": user.nome,
        "perfil": user.perfil,
        "fornecedor_id": None,
        "fornecedor_cnpj": None,
    }
    return {"access_token": criar_token_jwt(token_data), "token_type": "bearer", "user": token_data}


@router.post("/supplier-login")
def login_fornecedor(payload: SupplierLoginRequest, db: Session = Depends(get_db)):
    cnpj_fmt = formatar_cnpj(payload.cnpj)
    cnpj_limpo = "".join(filter(str.isdigit, payload.cnpj))
    forn = (
        db.query(Fornecedor)
        .filter((Fornecedor.cnpj == cnpj_fmt) | (Fornecedor.cnpj == cnpj_limpo))
        .first()
    )
    if not forn:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="CNPJ não cadastrado. Realize o autocadastro para acessar o portal.",
        )

    token_data = {
        "sub": f"fornecedor:{forn.id}",
        "username": forn.cnpj,
        "nome": forn.nome_empresa,
        "perfil": "Fornecedor",
        "fornecedor_id": forn.id,
        "fornecedor_cnpj": forn.cnpj,
    }
    return {"access_token": criar_token_jwt(token_data), "token_type": "bearer", "user": token_data}


@router.get("/me")
def me(user: dict = Depends(get_current_user)):
    return user


@router.get("/users")
def listar_usuarios(
    db: Session = Depends(get_db),
    _: dict = Depends(require_roles("Administrador")),
):
    users = db.query(Usuario).order_by(Usuario.perfil.asc(), Usuario.nome.asc()).all()
    return [
        {
            "id": u.id,
            "username": u.username,
            "nome": u.nome,
            "perfil": u.perfil,
            "ativo": u.ativo,
        }
        for u in users
    ]


@router.post("/users", status_code=status.HTTP_201_CREATED)
def criar_usuario(
    payload: CreateUserRequest,
    db: Session = Depends(get_db),
    _: dict = Depends(require_roles("Administrador")),
):
    if payload.perfil not in ("Administrador", "Portaria", "Laboratório"):
        raise HTTPException(status_code=400, detail="Perfil inválido.")
    uname = payload.username.strip().lower()
    if db.query(Usuario).filter(Usuario.username == uname).first():
        raise HTTPException(status_code=409, detail=f"O usuário '{uname}' já existe.")
    s_hash, salt = gerar_hash_senha(payload.senha)
    u = Usuario(username=uname, nome=payload.nome.strip(), perfil=payload.perfil, senha_hash=s_hash, salt=salt, ativo=True)
    db.add(u)
    db.commit()
    db.refresh(u)
    return {"id": u.id, "username": u.username, "nome": u.nome, "perfil": u.perfil, "ativo": u.ativo}


@router.put("/users/{username}/password")
def redefinir_senha(
    username: str,
    payload: ResetPasswordRequest,
    db: Session = Depends(get_db),
    _: dict = Depends(require_roles("Administrador")),
):
    u = db.query(Usuario).filter(Usuario.username == username.strip().lower()).first()
    if not u:
        raise HTTPException(status_code=404, detail="Usuário não encontrado.")
    s_hash, salt = gerar_hash_senha(payload.nova_senha)
    u.senha_hash = s_hash
    u.salt = salt
    db.commit()
    return {"message": "Senha atualizada com sucesso!"}

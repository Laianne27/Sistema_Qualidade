# utils/auth.py

import hashlib
import hmac
import secrets
import sqlite3
from utils.db import executar_query, executar_dml

ITERACOES_PBKDF2 = 120_000


def gerar_hash_senha(senha: str, salt: str = None) -> tuple[str, str]:
    """Gera um hash seguro usando PBKDF2-HMAC-SHA256 com salt aleatório."""
    if not salt:
        salt = secrets.token_hex(16)
    hash_bytes = hashlib.pbkdf2_hmac(
        "sha256",
        senha.encode("utf-8"),
        salt.encode("utf-8"),
        ITERACOES_PBKDF2,
    )
    return hash_bytes.hex(), salt


def verificar_senha(senha: str, senha_hash: str, salt: str) -> bool:
    """Verifica se a senha informada corresponde ao hash armazenado em tempo constante."""
    hash_calculado, _ = gerar_hash_senha(senha, salt)
    return hmac.compare_digest(hash_calculado, senha_hash)


def garantir_usuarios_padrao():
    """Garante a existência dos usuários internos padrão caso a tabela esteja vazia."""
    df_check = executar_query("SELECT COUNT(*) as total FROM usuarios")
    if not df_check.empty and int(df_check["total"].iloc[0]) > 0:
        return

    usuarios_iniciais = [
        ("admin", "Administrador QualiHub", "Administrador", "admin123"),
        ("portaria", "Operador de Portaria", "Portaria", "portaria123"),
        ("laboratorio", "Analista de Laboratório", "Laboratório", "lab123"),
    ]

    for username, nome, perfil, senha in usuarios_iniciais:
        senha_hash, salt = gerar_hash_senha(senha)
        try:
            executar_dml(
                """
                INSERT OR IGNORE INTO usuarios (Username, Nome, Perfil, SenhaHash, Salt, Ativo)
                VALUES (?, ?, ?, ?, ?, 1)
                """,
                (username, nome, perfil, senha_hash, salt),
            )
        except sqlite3.Error:
            pass


def autenticar_usuario(username: str, senha: str) -> dict | None:
    """Valida credenciais de um usuário interno e retorna seus dados se autenticado."""
    user_clean = username.strip().lower()
    if not user_clean or not senha:
        return None

    df = executar_query(
        """
        SELECT ID, Username, Nome, Perfil, SenhaHash, Salt, Ativo
        FROM usuarios
        WHERE LOWER(Username) = ? AND Ativo = 1
        """,
        (user_clean,),
    )
    if df.empty:
        return None

    row = df.iloc[0]
    if verificar_senha(senha, row["SenhaHash"], row["Salt"]):
        return {
            "id": int(row["ID"]),
            "username": row["Username"],
            "nome": row["Nome"],
            "perfil": row["Perfil"],
        }
    return None


def criar_usuario(username: str, nome: str, perfil: str, senha: str) -> tuple[bool, str]:
    """Cadastra um novo usuário interno com senha criptografada."""
    user_clean = username.strip().lower()
    if not (user_clean and nome.strip() and perfil and len(senha) >= 4):
        return False, "Preencha todos os campos (a senha deve ter ao menos 4 caracteres)."

    senha_hash, salt = gerar_hash_senha(senha)
    try:
        executar_dml(
            """
            INSERT INTO usuarios (Username, Nome, Perfil, SenhaHash, Salt, Ativo)
            VALUES (?, ?, ?, ?, ?, 1)
            """,
            (user_clean, nome.strip(), perfil, senha_hash, salt),
        )
        return True, f"Usuário '{user_clean}' criado com sucesso!"
    except sqlite3.IntegrityError:
        return False, f"O nome de usuário '{user_clean}' já existe."
    except sqlite3.Error as e:
        return False, f"Erro no banco de dados: {e}"


def alterar_senha(username: str, nova_senha: str) -> tuple[bool, str]:
    """Atualiza a senha de um usuário existente."""
    if len(nova_senha) < 4:
        return False, "A nova senha deve ter pelo menos 4 caracteres."

    senha_hash, salt = gerar_hash_senha(nova_senha)
    try:
        executar_dml(
            "UPDATE usuarios SET SenhaHash = ?, Salt = ? WHERE LOWER(Username) = ?",
            (senha_hash, salt, username.strip().lower()),
        )
        return True, "Senha atualizada com sucesso!"
    except sqlite3.Error as e:
        return False, f"Erro ao atualizar senha: {e}"


def listar_usuarios():
    """Retorna todos os usuários internos cadastrados (sem expor hashes)."""
    return executar_query(
        """
        SELECT ID, Username, Nome, Perfil,
               CASE WHEN Ativo = 1 THEN 'Ativo' ELSE 'Inativo' END as Status
        FROM usuarios
        ORDER BY Perfil ASC, Nome ASC
        """
    )

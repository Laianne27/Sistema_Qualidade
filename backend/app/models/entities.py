from datetime import datetime
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import relationship

from app.core.database import Base


class Usuario(Base):
    __tablename__ = "usuarios"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(80), unique=True, nullable=False, index=True)
    nome = Column(String(150), nullable=False)
    perfil = Column(String(40), nullable=False)  # Administrador, Portaria, Laboratório
    senha_hash = Column(String(128), nullable=False)
    salt = Column(String(64), nullable=False)
    ativo = Column(Boolean, default=True, nullable=False)
    criado_em = Column(DateTime, default=datetime.utcnow, nullable=False)


class Fornecedor(Base):
    __tablename__ = "fornecedores"

    id = Column(Integer, primary_key=True, index=True)
    nome_empresa = Column(String(200), nullable=False, index=True)
    cnpj = Column(String(32), unique=True, nullable=False, index=True)
    endereco = Column(String(300), nullable=True)
    email = Column(String(160), nullable=True)
    telefone = Column(String(40), nullable=True)

    motoristas = relationship("Motorista", back_populates="fornecedor", cascade="all, delete-orphan")
    agendamentos = relationship("Agendamento", back_populates="fornecedor")
    analises = relationship("Analise", back_populates="fornecedor")


class Motorista(Base):
    __tablename__ = "motoristas"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(150), nullable=False)
    cpf = Column(String(20), unique=True, nullable=False, index=True)
    telefone = Column(String(40), nullable=True)
    fornecedor_id = Column(Integer, ForeignKey("fornecedores.id", ondelete="CASCADE"), nullable=False, index=True)

    fornecedor = relationship("Fornecedor", back_populates="motoristas")
    veiculos = relationship("Veiculo", back_populates="motorista", cascade="all, delete-orphan")


class Veiculo(Base):
    __tablename__ = "veiculos"

    id = Column(Integer, primary_key=True, index=True)
    placa = Column(String(16), unique=True, nullable=False, index=True)
    modelo = Column(String(120), nullable=False)
    tipo = Column(String(60), nullable=True)
    motorista_id = Column(Integer, ForeignKey("motoristas.id", ondelete="CASCADE"), nullable=False, index=True)

    motorista = relationship("Motorista", back_populates="veiculos")


class Agendamento(Base):
    __tablename__ = "agendamentos"
    __table_args__ = (
        Index("idx_agendamentos_data_cnpj", "data_agendada", "fornecedor_cnpj"),
    )

    id = Column(Integer, primary_key=True, index=True)
    fornecedor_cnpj = Column(String(32), ForeignKey("fornecedores.cnpj"), nullable=False, index=True)
    tipo_insumo = Column(String(120), nullable=False)
    quantidade_esperada = Column(Float, nullable=False)
    placa_caminhao = Column(String(16), nullable=False)
    nome_motorista = Column(String(150), nullable=True)
    nota_fiscal = Column(String(80), unique=True, nullable=False, index=True)
    data_agendada = Column(String(10), nullable=False, index=True)  # YYYY-MM-DD
    status = Column(String(40), nullable=False, default="Pendente")
    data_cadastro = Column(String(25), nullable=False)

    fornecedor = relationship("Fornecedor", back_populates="agendamentos")
    pesagem = relationship("Pesagem", back_populates="agendamento", uselist=False)


class Analise(Base):
    __tablename__ = "analises"

    id = Column(Integer, primary_key=True, index=True)
    fornecedor_id = Column(Integer, ForeignKey("fornecedores.id"), nullable=False, index=True)
    insumo = Column(String(120), nullable=False)
    nota_fiscal = Column(String(80), nullable=False, index=True)
    lote_fornecedor = Column(String(80), nullable=False)
    umidade = Column(Float, nullable=False)
    pureza = Column(Float, nullable=True)
    aflatoxina = Column(Float, nullable=True)
    capacidade_expansao = Column(Float, nullable=True)
    peso_hectolitrico = Column(Float, nullable=True)
    teor_cinzas = Column(Float, nullable=True)
    teor_ferro = Column(Float, nullable=True)
    status_lote = Column(String(40), nullable=False, index=True)
    analista = Column(String(120), nullable=False)
    data_hora = Column(String(25), nullable=False, index=True)
    desvio_liberado = Column(Boolean, default=False, nullable=False)
    desvio_autorizador = Column(String(120), nullable=True)
    desvio_justificativa = Column(Text, nullable=True)
    desvio_data_hora = Column(String(25), nullable=True)
    parametros_extras = Column(Text, nullable=True)

    fornecedor = relationship("Fornecedor", back_populates="analises")


class Pesagem(Base):
    __tablename__ = "pesagens"

    id = Column(Integer, primary_key=True, index=True)
    agendamento_id = Column(Integer, ForeignKey("agendamentos.id"), unique=True, nullable=False)
    peso_bruto = Column(Float, nullable=False)
    peso_tara = Column(Float, nullable=True)
    peso_liquido = Column(Float, nullable=True)
    peso_nota_fiscal = Column(Float, nullable=False)
    diferenca_percentual = Column(Float, nullable=True)
    data_hora_entrada = Column(String(25), nullable=False)
    data_hora_saida = Column(String(25), nullable=True)

    agendamento = relationship("Agendamento", back_populates="pesagem")


class PedidoCompra(Base):
    __tablename__ = "pedidos_compra"

    id = Column(Integer, primary_key=True, index=True)
    numero_pedido = Column(String(80), unique=True, nullable=False, index=True)
    cnpj_fornecedor = Column(String(32), nullable=False, index=True)
    insumo = Column(String(120), nullable=False)
    quantidade_autorizada = Column(Float, nullable=False)
    data_importacao = Column(String(25), nullable=False)
    status = Column(String(30), nullable=False, default="Aberto")


class WebhookConfig(Base):
    __tablename__ = "webhooks_config"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(120), nullable=False)
    url = Column(String(500), nullable=False)
    evento = Column(String(80), nullable=False, default="todos")
    ativo = Column(Boolean, default=True, nullable=False)
    data_criacao = Column(String(25), nullable=False)


class WebhookLog(Base):
    __tablename__ = "webhooks_logs"

    id = Column(Integer, primary_key=True, index=True)
    evento = Column(String(80), nullable=False)
    url = Column(String(500), nullable=False)
    payload = Column(Text, nullable=False)
    status_code = Column(Integer, nullable=True)
    resposta = Column(Text, nullable=True)
    sucesso = Column(Boolean, default=False, nullable=False)
    data_hora = Column(String(25), nullable=False, index=True)

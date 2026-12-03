# utils/db.py

import sqlite3
import pandas as pd
import os

DB_NAME = "fornecedores.db"

def get_connection():
    """Retorna uma conexão com o banco de dados SQLite."""
    return sqlite3.connect(DB_NAME)

def inicializar_banco():
    """
    Inicializa todas as tabelas do sistema se elas não existirem.
    Centraliza a criação do schema do banco de dados.
    """
    with get_connection() as conn:
        cursor = conn.cursor()
        
        # 1. Tabela de Fornecedores
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS fornecedores (
            ID INTEGER PRIMARY KEY AUTOINCREMENT,
            NomeEmpresa TEXT NOT NULL,
            CNPJ TEXT UNIQUE NOT NULL,
            Endereco TEXT,
            Email TEXT,
            Telefone TEXT
        );
        """)
        
        # 2. Tabela de Motoristas
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS motoristas (
            ID INTEGER PRIMARY KEY AUTOINCREMENT,
            Nome TEXT NOT NULL,
            CPF TEXT UNIQUE NOT NULL,
            Telefone TEXT,
            FornecedorID INTEGER NOT NULL,
            FOREIGN KEY (FornecedorID) REFERENCES fornecedores (ID)
        );
        """)
        
        # 3. Tabela de Veículos
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS veiculos (
            ID INTEGER PRIMARY KEY AUTOINCREMENT,
            Placa TEXT UNIQUE NOT NULL,
            Modelo TEXT NOT NULL,
            Tipo TEXT,
            MotoristaID INTEGER NOT NULL,
            FOREIGN KEY (MotoristaID) REFERENCES motoristas (ID)
        );
        """)
        
        # 4. Tabela de Agendamentos
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS agendamentos (
            ID INTEGER PRIMARY KEY AUTOINCREMENT,
            FornecedorCNPJ TEXT NOT NULL,
            TipoInsumo TEXT NOT NULL,
            QuantidadeEsperada REAL NOT NULL,
            PlacaCaminhao TEXT NOT NULL,
            NomeMotorista TEXT,
            NotaFiscal TEXT UNIQUE,
            DataAgendada TEXT NOT NULL,
            Status TEXT NOT NULL,
            DataCadastro TEXT NOT NULL,
            FOREIGN KEY (FornecedorCNPJ) REFERENCES fornecedores (CNPJ)
        );
        """)

        # 5. Tabela de Análises
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS analises (
            ID INTEGER PRIMARY KEY AUTOINCREMENT,
            FornecedorID INTEGER NOT NULL,
            Insumo TEXT NOT NULL,
            NotaFiscal TEXT NOT NULL,
            LoteFornecedor TEXT NOT NULL,
            Umidade REAL NOT NULL,
            Pureza REAL,
            Aflatoxina REAL,
            CapacidadeExpansao REAL,
            PesoHectolitrico REAL,
            TeorCinzas REAL,
            TeorFerro REAL,
            StatusLote TEXT NOT NULL,
            Analista TEXT NOT NULL,
            DataHora TEXT NOT NULL,
            FOREIGN KEY (FornecedorID) REFERENCES fornecedores (ID)
        );
        """)

        # 6. Tabela de Pesagens
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS pesagens (
            ID INTEGER PRIMARY KEY AUTOINCREMENT,
            AgendamentoID INTEGER UNIQUE NOT NULL,
            PesoBruto REAL NOT NULL,
            PesoTara REAL,
            PesoLiquido REAL,
            PesoNotaFiscal REAL NOT NULL,
            DiferencaPercentual REAL,
            DataHoraEntrada TEXT NOT NULL,
            DataHoraSaida TEXT,
            FOREIGN KEY (AgendamentoID) REFERENCES agendamentos (ID)
        );
        """)

        # 7. Tabela de Usuários (Autenticação Interna)
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS usuarios (
            ID INTEGER PRIMARY KEY AUTOINCREMENT,
            Username TEXT UNIQUE NOT NULL,
            Nome TEXT NOT NULL,
            Perfil TEXT NOT NULL,
            SenhaHash TEXT NOT NULL,
            Salt TEXT NOT NULL,
            Ativo INTEGER DEFAULT 1
        );
        """)

        # 8. Tabela de Pedidos de Compra ERP (Importação CSV)
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS pedidos_compra (
            ID INTEGER PRIMARY KEY AUTOINCREMENT,
            NumeroPedido TEXT UNIQUE NOT NULL,
            CNPJFornecedor TEXT NOT NULL,
            Insumo TEXT NOT NULL,
            QuantidadeAutorizada REAL NOT NULL,
            DataImportacao TEXT NOT NULL,
            Status TEXT NOT NULL DEFAULT 'Aberto'
        );
        """)

        # 9. Tabela de Configuração de Webhooks
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS webhooks_config (
            ID INTEGER PRIMARY KEY AUTOINCREMENT,
            Nome TEXT NOT NULL,
            Url TEXT NOT NULL,
            Evento TEXT NOT NULL,
            Ativo INTEGER DEFAULT 1,
            DataCriacao TEXT NOT NULL
        );
        """)

        # 10. Tabela de Logs de Disparo de Webhooks
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS webhooks_logs (
            ID INTEGER PRIMARY KEY AUTOINCREMENT,
            Evento TEXT NOT NULL,
            Url TEXT NOT NULL,
            Payload TEXT NOT NULL,
            StatusCode INTEGER,
            Resposta TEXT,
            Sucesso INTEGER DEFAULT 0,
            DataHora TEXT NOT NULL
        );
        """)

        # Código de migração de banco para compatibilidade se o banco já existir
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='analises';")
        if cursor.fetchone():
            cursor.execute("PRAGMA table_info(analises);")
            columns = [col[1] for col in cursor.fetchall()]
            if "Insumo" not in columns:
                cursor.execute("ALTER TABLE analises ADD COLUMN Insumo TEXT NOT NULL DEFAULT 'Milho em Grão';")
            if "NotaFiscal" not in columns:
                cursor.execute("ALTER TABLE analises ADD COLUMN NotaFiscal TEXT DEFAULT '';")
            if "CapacidadeExpansao" not in columns:
                cursor.execute("ALTER TABLE analises ADD COLUMN CapacidadeExpansao REAL;")
            if "PesoHectolitrico" not in columns:
                cursor.execute("ALTER TABLE analises ADD COLUMN PesoHectolitrico REAL;")
            if "TeorCinzas" not in columns:
                cursor.execute("ALTER TABLE analises ADD COLUMN TeorCinzas REAL;")
            if "TeorFerro" not in columns:
                cursor.execute("ALTER TABLE analises ADD COLUMN TeorFerro REAL;")
            if "DesvioLiberado" not in columns:
                cursor.execute("ALTER TABLE analises ADD COLUMN DesvioLiberado INTEGER DEFAULT 0;")
            if "DesvioAutorizador" not in columns:
                cursor.execute("ALTER TABLE analises ADD COLUMN DesvioAutorizador TEXT;")
            if "DesvioJustificativa" not in columns:
                cursor.execute("ALTER TABLE analises ADD COLUMN DesvioJustificativa TEXT;")
            if "DesvioDataHora" not in columns:
                cursor.execute("ALTER TABLE analises ADD COLUMN DesvioDataHora TEXT;")
        
        # 11. Índices de Otimização de Performance
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_agendamentos_data ON agendamentos (DataAgendada);")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_analises_datahora ON analises (DataHora);")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_agendamentos_cnpj ON agendamentos (FornecedorCNPJ);")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_analises_fornecedor ON analises (FornecedorID);")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_pedidos_cnpj ON pedidos_compra (CNPJFornecedor);")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_webhooks_logs_data ON webhooks_logs (DataHora);")
        
        conn.commit()

def executar_query(query, params=()):
    """
    Executa uma consulta SELECT e retorna os resultados como um DataFrame do Pandas.
    Garante o fechamento correto da conexão.
    """
    with get_connection() as conn:
        return pd.read_sql_query(query, conn, params=params)

def executar_dml(query, params=()):
    """
    Executa uma instrução DML (INSERT, UPDATE, DELETE) e retorna o ID do último registro inserido.
    Lança exceções do SQLite para controle detalhado na camada de interface.
    """
    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute(query, params)
        conn.commit()
        return cursor.lastrowid

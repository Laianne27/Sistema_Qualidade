# 🏢 QualiHub 2.0 — Sistema Integrado de Gestão da Qualidade (SaaS)

*Plataforma full-stack para automação, governança e integração do recebimento físico e regulatório de insumos em pequenas e médias indústrias alimentícias.*

---

[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16%2B-336791?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Python%203.11%2B-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Next.js](https://img.shields.io/badge/Next.js-15%20(App%20Router)-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

---

### 🚀 Aplicação em Produção

* **Frontend (Vercel):** **[https://sistema-qualidade-chi.vercel.app](https://sistema-qualidade-chi.vercel.app)**
* **Banco de Dados:** PostgreSQL gerenciado na nuvem (**Neon**)
* **Backend / API:** FastAPI hospedado no **Render** *(deploy automático via branch `main`)*

---

## 🏗️ Arquitetura Monorepo

```
Sistema_Qualidade/
├── backend/                     # API REST em FastAPI + SQLAlchemy 2.0 + PostgreSQL
│   ├── app/
│   │   ├── core/                # config (.env), database (PostgreSQL), security (JWT + PBKDF2)
│   │   ├── models/              # 10 modelos relacionais SQLAlchemy (com índices e FKs)
│   │   ├── services/            # Motor regulatório MAPA/ANVISA, Webhooks HTTP POST reais, Seeder 90 dias
│   │   ├── routers/             # 9 módulos REST sob /api/v1 (Swagger automático em /docs)
│   │   └── main.py              # App FastAPI + CORS + inicialização automática do banco
│   ├── .env.example             # Modelo de configuração (PostgreSQL local ou Supabase/Neon)
│   ├── setup_postgres.sh        # Script rápido para criar usuário e banco no PostgreSQL local
│   └── requirements.txt
│
├── frontend/                    # Aplicação SaaS em Next.js 15 (TypeScript) + Tailwind CSS
│   └── src/
│       ├── app/                 # Rotas: /, /login, /autocadastro, /fornecedores, /frota,
│       │                        #        /agendamentos, /janelas, /analises, /pesagem,
│       │                        #        /quarentena, /integracoes
│       ├── components/          # AppShell (Sidebar RBAC responsiva), StatusBadge
│       ├── contexts/            # AuthContext (JWT Equipe Interna + Portal Fornecedor)
│       └── lib/                 # Cliente tipado da API e formatadores PT-BR
│
├── legacy_streamlit/            # Versão protótipo original em Streamlit + SQLite (arquivada)
├── docker-compose.yml           # PostgreSQL 16 pronto para subir via Docker (opcional)
└── README.md
```

---

## 🧩 Módulos Implementados

1. **Autenticação JWT + RBAC Real (`/login`, `/autocadastro`)**:
   * **Equipe Interna:** Login com usuário e senha criptografados (`PBKDF2-HMAC-SHA256`) + painel de gestão de usuários para o Administrador.
   * **Portal do Fornecedor:** Login por CNPJ com isolamento total de dados e fluxo de autocadastro sem exposição de outros parceiros.
   * **Credenciais padrão de demonstração:**
     * **Administrador:** `admin` / `admin123`
     * **Portaria:** `portaria` / `portaria123`
     * **Laboratório:** `laboratorio` / `lab123`
2. **Dashboard Executivo & BI Analytics (`/`)**: KPIs em tempo real, umidade média semanal, distribuição de status, volume semanal em Kg, resumo de auditoria e botão de Seeder (90 dias de histórico).
3. **Fornecedores (`/fornecedores`)**: Cadastro com validação de CNPJ único e busca em tempo real.
4. **Motoristas e Veículos (`/frota`)**: Gestão hierárquica de frotas com validação de CPF e placa única.
5. **Agendamento Inteligente (`/agendamentos`)**: Preview do ticket em tempo real, barra de ocupação diária da doca (limite de 5 vagas) e cruzamento automático com Pedidos de Compra ERP.
6. **Painel de Janelas (`/janelas`)**: Fila diária em cards com badges de status e calendário dos próximos 7 dias.
7. **Análise de Recebimento (`/analises`)**: Motor regulatório MAPA/ANVISA em tempo real por insumo (Milho, Pipoca, Soja, Trigo, Farinhas) e download de **Certificado de Qualidade em HTML**.
8. **Controle de Pesagem (`/pesagem`)**: Entrada (Bruto), Saída (Tara), cálculo de peso líquido e alerta de quebra (±0,5% vs. NF).
9. **Gestão de Quarentena (`/quarentena`)**: Liberação sob desvio comercial com desconto parametrizado ou reprovação definitiva com auditoria.
10. **Hub de Integrações (`/integracoes`)**: Upload de XML NF-e, importação/conciliação de Pedidos ERP (CSV), cadastro e disparo real de Webhooks HTTP POST com tabela de logs e **API REST real documentada em `/docs` (Swagger UI)**.

---

## 🚀 Como Executar Localmente

### 1. Configurar o PostgreSQL
**Opção A — PostgreSQL já instalado no Linux:**
```bash
./backend/setup_postgres.sh
```
**Opção B — Docker:**
```bash
docker compose up -d
```
**Opção C — Nuvem (Supabase / Neon):**
Edite `backend/.env` e informe sua `DATABASE_URL` no formato:
```env
DATABASE_URL=postgresql+psycopg://USUARIO:SENHA@HOST:5432/BANCO
```

### 2. Iniciar o Backend (FastAPI)
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
* API disponível em: `http://localhost:8000`
* Documentação interativa (Swagger): `http://localhost:8000/docs`

### 3. Iniciar o Frontend (Next.js + Tailwind CSS)
Em outro terminal:
```bash
cd frontend
npm install
npm run dev
```
* Interface disponível em: `http://localhost:3000`

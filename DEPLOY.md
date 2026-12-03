# 🚀 Guia de Deploy Gratuito — QualiHub 2.0 (Neon + Render + Vercel)

Siga esta ordem exata para colocar o **QualiHub 2.0** no ar gratuitamente com HTTPS e banco PostgreSQL persistente.

---

## Passo 0: Enviar o código para o GitHub
No terminal da pasta raiz (`Sistema_Qualidade`), envie seus commits locais:
```bash
git push origin main
```
*(Se pedir autenticação, use um Personal Access Token do GitHub ou `gh auth login`.)*

---

## Passo 1: Criar o PostgreSQL gratuito no Neon
1. Acesse **[neon.tech](https://neon.tech)** e crie sua conta gratuita (pode entrar com GitHub).
2. Clique em **New Project** → nome: `qualihub` → região mais próxima (ex: `US East` ou `São Paulo` se disponível).
3. No painel do projeto, clique em **Connect** e copie a **Connection String** (algo como `postgresql://neondb_owner:...@ep-xxx.neon.tech/neondb?sslmode=require`).
4. Guarde essa string — ela será a variável `DATABASE_URL` no Render.

*(O QualiHub já converte automaticamente `postgresql://` para `postgresql+psycopg://`, então basta colar exatamente como o Neon fornecer.)*

---

## Passo 2: Publicar o Backend (FastAPI) no Render
1. Acesse **[render.com](https://render.com)** e entre com sua conta do GitHub.
2. Clique em **New +** → **Web Service** e conecte o repositório `Sistema_Qualidade`.
3. Preencha os campos:
   * **Name:** `qualihub-api`
   * **Root Directory:** `backend`
   * **Runtime:** `Python 3`
   * **Build Command:** `pip install -r requirements.txt`
   * **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   * **Instance Type:** `Free`
4. Em **Environment Variables**, adicione:
   * `PYTHON_VERSION` = `3.12.7`
   * `DATABASE_URL` = *(cole a Connection String do Neon)*
   * `JWT_SECRET` = *(crie uma senha longa aleatória, ex: 32+ caracteres)*
   * `JWT_EXPIRE_HOURS` = `12`
   * `CORS_ORIGINS` = `http://localhost:3000` *(vamos atualizar com a URL da Vercel no Passo 4)*
5. Clique em **Create Web Service**.
6. Ao finalizar, copie a URL gerada (ex: `https://qualihub-api.onrender.com`) e teste abrindo `https://qualihub-api.onrender.com/docs`.
   * *Na primeira inicialização, o QualiHub cria automaticamente as 10 tabelas no Neon, os 3 usuários padrão e os 90 dias de dados de demonstração!*

---

## Passo 3: Publicar o Frontend (Next.js) na Vercel
1. Acesse **[vercel.com](https://vercel.com)** e entre com sua conta do GitHub.
2. Clique em **Add New...** → **Project** e importe o repositório `Sistema_Qualidade`.
3. Em **Root Directory**, clique em **Edit** e selecione a pasta **`frontend`**.
4. Em **Environment Variables**, adicione:
   * `NEXT_PUBLIC_API_URL` = `https://SUA-URL-DO-RENDER.onrender.com/api/v1` *(atenção ao `/api/v1` no final!)*
5. Clique em **Deploy**.
6. Ao concluir, copie a URL pública gerada pela Vercel (ex: `https://qualihub.vercel.app`).

---

## Passo 4: Liberar o CORS no Render
1. Volte ao seu serviço `qualihub-api` no **Render** → aba **Environment**.
2. Edite a variável `CORS_ORIGINS` colocando a URL final da Vercel (sem barra `/` no final):
   ```
   https://qualihub.vercel.app,http://localhost:3000
   ```
3. Salve (o Render reinicia o serviço automaticamente em poucos segundos).

---

## ✅ Pronto!
Acesse sua URL da Vercel (`https://qualihub.vercel.app`) e faça login com:
* **Admin:** `admin` / `admin123`
* **Portaria:** `portaria` / `portaria123`
* **Laboratório:** `laboratorio` / `lab123`

> **Dica de segurança em produção:** assim que entrar como `admin`, redefina as senhas padrão no painel de Gestão de Usuários da tela inicial!

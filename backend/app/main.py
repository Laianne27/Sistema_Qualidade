from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.database import Base, SessionLocal, engine
from app.models.entities import Fornecedor
from app.routers import (
    agendamentos,
    analises,
    analytics,
    auth,
    fornecedores,
    frota,
    integracoes,
    pesagens,
    quarentena,
)
from app.services.seeder import garantir_usuarios_padrao, popular_banco


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        garantir_usuarios_padrao(db)
        if db.query(Fornecedor).count() == 0:
            popular_banco(db, limpar_tabelas=False)
    finally:
        db.close()
    yield


app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="API REST do QualiHub — Gestão da Qualidade, Recebimento de Insumos e Integrações ERP.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", tags=["Sistema"])
def health_check():
    return {"status": "ok", "service": settings.PROJECT_NAME, "version": settings.VERSION}


API_PREFIX = "/api/v1"
app.include_router(auth.router, prefix=API_PREFIX)
app.include_router(fornecedores.router, prefix=API_PREFIX)
app.include_router(frota.router, prefix=API_PREFIX)
app.include_router(agendamentos.router, prefix=API_PREFIX)
app.include_router(analises.router, prefix=API_PREFIX)
app.include_router(pesagens.router, prefix=API_PREFIX)
app.include_router(quarentena.router, prefix=API_PREFIX)
app.include_router(integracoes.router, prefix=API_PREFIX)
app.include_router(analytics.router, prefix=API_PREFIX)

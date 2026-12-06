import csv
import io
import xml.etree.ElementTree as ET
from datetime import datetime

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from pydantic import BaseModel
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import require_roles
from app.models.entities import Agendamento, Analise, Fornecedor, PedidoCompra, Pesagem, WebhookConfig, WebhookLog
from app.routers.auth import formatar_cnpj
from app.services.webhooks import disparar_webhook_url

router = APIRouter(prefix="/integracoes", tags=["Hub de Integrações"])


class WebhookCreate(BaseModel):
    nome: str
    url: str
    evento: str = "todos"


class WebhookTestRequest(BaseModel):
    url: str


class PesagemExternaRequest(BaseModel):
    nota_fiscal: str
    peso_bruto: float
    peso_tara: float
    origem_sistema: str = "Software Balança Externa"


@router.post("/xml-nfe")
async def importar_xml_nfe(
    file: UploadFile = File(...),
    registrar: bool = Query(default=True),
    db: Session = Depends(get_db),
    _: dict = Depends(require_roles("Administrador")),
):
    content = await file.read()
    try:
        root = ET.fromstring(content)
        for elem in root.iter():
            if "}" in elem.tag:
                elem.tag = elem.tag.split("}", 1)[1]

        nome_emit = root.find(".//emit/xNome")
        cnpj_emit = root.find(".//emit/CNPJ")
        num_nf = root.find(".//ide/nNF")
        prod_nome = root.find(".//det/prod/xProd")
        qtd = root.find(".//det/prod/qCom")

        dados = {
            "fornecedor": nome_emit.text.strip() if nome_emit is not None and nome_emit.text else "Emitente Não Identificado",
            "cnpj": formatar_cnpj(cnpj_emit.text.strip() if cnpj_emit is not None and cnpj_emit.text else "00000000000000"),
            "nf": num_nf.text.strip() if num_nf is not None and num_nf.text else "000000",
            "insumo": prod_nome.text.strip() if prod_nome is not None and prod_nome.text else "Insumo Genérico",
            "quantidade": float(qtd.text) if qtd is not None and qtd.text else 0.0,
        }
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Erro ao analisar XML: {exc}")

    fornecedor_criado = False
    agendamento_criado = False
    if registrar:
        forn = db.query(Fornecedor).filter(Fornecedor.cnpj == dados["cnpj"]).first()
        if not forn:
            forn = Fornecedor(
                nome_empresa=dados["fornecedor"],
                cnpj=dados["cnpj"],
                endereco="Endereço extraído via XML",
                email="xml@fornecedor.com",
                telefone="(00) 0000-0000",
            )
            db.add(forn)
            db.flush()
            fornecedor_criado = True

        nf_key = f"NF-{dados['nf']}"
        if db.query(Agendamento).filter(Agendamento.nota_fiscal == nf_key).first():
            raise HTTPException(status_code=409, detail=f"Já existe um agendamento registrado para {nf_key}.")

        ag = Agendamento(
            fornecedor_cnpj=dados["cnpj"],
            tipo_insumo=dados["insumo"],
            quantidade_esperada=dados["quantidade"],
            placa_caminhao="PLA-0000",
            nome_motorista="Motorista via XML",
            nota_fiscal=nf_key,
            data_agendada=datetime.now().strftime("%Y-%m-%d"),
            status="Pendente",
            data_cadastro=datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        )
        db.add(ag)
        db.commit()
        agendamento_criado = True

    return {
        "dados": dados,
        "fornecedor_criado": fornecedor_criado,
        "agendamento_criado": agendamento_criado,
    }


@router.post("/pedidos-csv")
async def importar_pedidos_csv(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    _: dict = Depends(require_roles("Administrador")),
):
    raw = (await file.read()).decode("utf-8-sig", errors="replace")
    reader = csv.DictReader(io.StringIO(raw))
    esperadas = {"NumeroPedido", "CNPJFornecedor", "Insumo", "QuantidadeAutorizada"}
    if not reader.fieldnames or not esperadas.issubset(set(reader.fieldnames)):
        raise HTTPException(status_code=400, detail=f"O CSV deve conter as colunas: {', '.join(sorted(esperadas))}")

    agora = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    salvos = 0
    for row in reader:
        num = str(row["NumeroPedido"]).strip()
        if not num:
            continue
        existente = db.query(PedidoCompra).filter(PedidoCompra.numero_pedido == num).first()
        if existente:
            existente.cnpj_fornecedor = formatar_cnpj(str(row["CNPJFornecedor"]))
            existente.insumo = str(row["Insumo"]).strip()
            existente.quantidade_autorizada = float(row["QuantidadeAutorizada"])
            existente.data_importacao = agora
        else:
            db.add(
                PedidoCompra(
                    numero_pedido=num,
                    cnpj_fornecedor=formatar_cnpj(str(row["CNPJFornecedor"])),
                    insumo=str(row["Insumo"]).strip(),
                    quantidade_autorizada=float(row["QuantidadeAutorizada"]),
                    data_importacao=agora,
                    status="Aberto",
                )
            )
        salvos += 1
    db.commit()
    return {"salvos": salvos}


@router.get("/pedidos")
def listar_pedidos_conciliados(
    db: Session = Depends(get_db),
    _: dict = Depends(require_roles("Administrador", "Portaria")),
):
    pedidos = db.query(PedidoCompra).order_by(PedidoCompra.data_importacao.desc()).all()
    result = []
    for p in pedidos:
        forn = db.query(Fornecedor).filter(Fornecedor.cnpj == p.cnpj_fornecedor).first()
        vol_agend = (
            db.query(func.coalesce(func.sum(Agendamento.quantidade_esperada), 0.0))
            .filter(
                Agendamento.fornecedor_cnpj == p.cnpj_fornecedor,
                func.lower(Agendamento.tipo_insumo) == p.insumo.lower(),
                ~Agendamento.status.in_(["Reprovado", "Recusado"]),
            )
            .scalar()
        )
        vol_agend = float(vol_agend or 0.0)
        if vol_agend == 0:
            conc = "Sem Agendamento"
        elif vol_agend <= p.quantidade_autorizada:
            conc = "Dentro do Pedido"
        else:
            conc = "Excede Autorizado"
        result.append(
            {
                "id": p.id,
                "numero_pedido": p.numero_pedido,
                "cnpj_fornecedor": p.cnpj_fornecedor,
                "fornecedor": forn.nome_empresa if forn else "Fornecedor Não Cadastrado",
                "insumo": p.insumo,
                "quantidade_autorizada": p.quantidade_autorizada,
                "volume_agendado": vol_agend,
                "saldo": p.quantidade_autorizada - vol_agend,
                "conciliacao": conc,
                "data_importacao": p.data_importacao,
            }
        )
    return result


@router.get("/webhooks")
def listar_webhooks(
    db: Session = Depends(get_db),
    _: dict = Depends(require_roles("Administrador")),
):
    hooks = db.query(WebhookConfig).order_by(WebhookConfig.id.desc()).all()
    return [
        {
            "id": h.id,
            "nome": h.nome,
            "url": h.url,
            "evento": h.evento,
            "ativo": h.ativo,
            "data_criacao": h.data_criacao,
        }
        for h in hooks
    ]


@router.post("/webhooks", status_code=status.HTTP_201_CREATED)
def criar_webhook(
    payload: WebhookCreate,
    db: Session = Depends(get_db),
    _: dict = Depends(require_roles("Administrador")),
):
    if not payload.url.strip().startswith(("http://", "https://")):
        raise HTTPException(status_code=400, detail="URL deve começar com http:// ou https://.")
    h = WebhookConfig(
        nome=payload.nome.strip(),
        url=payload.url.strip(),
        evento=payload.evento,
        ativo=True,
        data_criacao=datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
    )
    db.add(h)
    db.commit()
    db.refresh(h)
    return {"id": h.id, "nome": h.nome, "url": h.url, "evento": h.evento, "ativo": h.ativo}


@router.patch("/webhooks/{hook_id}/toggle")
def alternar_webhook(
    hook_id: int,
    db: Session = Depends(get_db),
    _: dict = Depends(require_roles("Administrador")),
):
    h = db.query(WebhookConfig).filter(WebhookConfig.id == hook_id).first()
    if not h:
        raise HTTPException(status_code=404, detail="Webhook não encontrado.")
    h.ativo = not h.ativo
    db.commit()
    return {"id": h.id, "ativo": h.ativo}


@router.delete("/webhooks/{hook_id}", status_code=status.HTTP_204_NO_CONTENT)
def excluir_webhook(
    hook_id: int,
    db: Session = Depends(get_db),
    _: dict = Depends(require_roles("Administrador")),
):
    h = db.query(WebhookConfig).filter(WebhookConfig.id == hook_id).first()
    if not h:
        raise HTTPException(status_code=404, detail="Webhook não encontrado.")
    db.delete(h)
    db.commit()


@router.post("/webhooks/test")
def testar_webhook(
    payload: WebhookTestRequest,
    db: Session = Depends(get_db),
    _: dict = Depends(require_roles("Administrador")),
):
    last = (
        db.query(Analise, Fornecedor.nome_empresa)
        .join(Fornecedor, Analise.fornecedor_id == Fornecedor.id)
        .order_by(Analise.data_hora.desc())
        .first()
    )
    if last:
        a, fnome = last
        data = {
            "analise_id": a.id,
            "fornecedor": fnome,
            "insumo": a.insumo,
            "nota_fiscal": a.nota_fiscal,
            "status_qualidade": a.status_lote,
            "umidade_medida": a.umidade,
            "data_hora_inspecao": a.data_hora,
        }
    else:
        data = {"teste": True, "mensagem": "Payload de teste do QualiHub"}

    envelope = {
        "event": "qualidade.analise.finalizada",
        "timestamp": datetime.now().strftime("%Y-%m-%dT%H:%M:%S"),
        "data": data,
    }
    return disparar_webhook_url(db, payload.url.strip(), envelope["event"], envelope)


@router.get("/webhooks/logs")
def listar_logs_webhooks(
    db: Session = Depends(get_db),
    _: dict = Depends(require_roles("Administrador")),
):
    logs = db.query(WebhookLog).order_by(WebhookLog.id.desc()).limit(30).all()
    return [
        {
            "id": lg.id,
            "data_hora": lg.data_hora,
            "evento": lg.evento,
            "url": lg.url,
            "status_code": lg.status_code,
            "sucesso": lg.sucesso,
            "resposta": lg.resposta,
        }
        for lg in logs
    ]


@router.post("/pesagem-balanca")
def receber_pesagem_balanca_externa(
    payload: PesagemExternaRequest,
    db: Session = Depends(get_db),
    _: dict = Depends(require_roles("Administrador", "Portaria")),
):
    """
    Recebe automaticamente o ticket de pesagem (Bruto e Tara) enviado por softwares
    externos de balança rodoviária (Toledo, Filizola, Saturno, Líder) e cruza com a NF.
    """
    if payload.peso_bruto <= 0 or payload.peso_tara <= 0 or payload.peso_tara >= payload.peso_bruto:
        raise HTTPException(status_code=400, detail="Peso bruto deve ser maior que o peso tara e ambos positivos.")

    ag = db.query(Agendamento).filter(Agendamento.nota_fiscal == payload.nota_fiscal.strip()).first()
    if not ag:
        raise HTTPException(
            status_code=404,
            detail=f"Agendamento com Nota Fiscal '{payload.nota_fiscal}' não encontrado.",
        )

    peso_liquido = payload.peso_bruto - payload.peso_tara
    peso_nf = ag.quantidade_esperada
    diferenca_kg = peso_liquido - peso_nf
    diferenca_pct = round((diferenca_kg / peso_nf) * 100, 2) if peso_nf > 0 else 0.0
    agora = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    pesagem = db.query(Pesagem).filter(Pesagem.agendamento_id == ag.id).first()
    if pesagem:
        pesagem.peso_bruto = payload.peso_bruto
        pesagem.peso_tara = payload.peso_tara
        pesagem.peso_liquido = peso_liquido
        pesagem.peso_nota_fiscal = peso_nf
        pesagem.diferenca_percentual = diferenca_pct
        pesagem.data_hora_saida = agora
    else:
        pesagem = Pesagem(
            agendamento_id=ag.id,
            peso_bruto=payload.peso_bruto,
            peso_tara=payload.peso_tara,
            peso_liquido=peso_liquido,
            peso_nota_fiscal=peso_nf,
            diferenca_percentual=diferenca_pct,
            data_hora_entrada=agora,
            data_hora_saida=agora,
        )
        db.add(pesagem)

    if ag.status not in ("Quarentena", "Reprovado", "Aprovado com Desvio"):
        ag.status = "Concluído"

    db.commit()
    return {
        "origem": payload.origem_sistema,
        "nota_fiscal": ag.nota_fiscal,
        "placa": ag.placa_caminhao,
        "peso_bruto": payload.peso_bruto,
        "peso_tara": payload.peso_tara,
        "peso_liquido": peso_liquido,
        "peso_nota_fiscal": peso_nf,
        "diferenca_kg": round(diferenca_kg, 2),
        "diferenca_percentual": diferenca_pct,
        "fora_tolerancia": abs(diferenca_pct) > 0.5,
        "status_agendamento": ag.status,
    }


@router.get("/laudos")
def api_publica_laudos(
    limit: int = Query(default=20, le=100),
    db: Session = Depends(get_db),
    _: dict = Depends(require_roles("Administrador", "Laboratório")),
):
    """Endpoint REST real para consumo por ERPs e Power BI."""
    rows = (
        db.query(Analise, Fornecedor)
        .join(Fornecedor, Analise.fornecedor_id == Fornecedor.id)
        .order_by(Analise.data_hora.desc())
        .limit(limit)
        .all()
    )
    return {
        "status": "success",
        "count": len(rows),
        "data": [
            {
                "id": a.id,
                "fornecedor": f.nome_empresa,
                "cnpj": f.cnpj,
                "insumo": a.insumo,
                "nota_fiscal": a.nota_fiscal,
                "lote": a.lote_fornecedor,
                "status_qualidade": a.status_lote,
                "parametros": {
                    "umidade_pct": a.umidade,
                    "pureza_pct": a.pureza,
                    "aflatoxina_ppb": a.aflatoxina,
                    "expansao_ml_g": a.capacidade_expansao,
                    "ph_kg_hl": a.peso_hectolitrico,
                    "cinzas_pct": a.teor_cinzas,
                    "ferro_mg_100g": a.teor_ferro,
                },
                "analista": a.analista,
                "data_hora": a.data_hora,
            }
            for a, f in rows
        ],
    }

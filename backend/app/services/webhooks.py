import json
import urllib.error
import urllib.request
from datetime import datetime
from typing import Any

from sqlalchemy.orm import Session

from app.models.entities import WebhookConfig, WebhookLog


def disparar_webhook_url(db: Session, url: str, evento: str, payload: dict[str, Any], timeout: int = 5) -> dict[str, Any]:
    data_hora = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    payload_str = json.dumps(payload, ensure_ascii=False)

    if not url or not url.startswith(("http://", "https://")):
        resposta = "URL inválida (deve começar com http:// ou https://)."
        _registrar_log(db, evento, url or "", payload_str, 0, resposta, False, data_hora)
        return {"sucesso": False, "status_code": 0, "resposta": resposta, "data_hora": data_hora}

    req = urllib.request.Request(
        url,
        data=payload_str.encode("utf-8"),
        headers={
            "Content-Type": "application/json; charset=utf-8",
            "User-Agent": "QualiHub-Webhook/2.0",
            "X-QualiHub-Event": evento,
        },
        method="POST",
    )

    status_code = 0
    sucesso = False
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            status_code = resp.getcode()
            body = resp.read().decode("utf-8", errors="replace")[:500]
            sucesso = 200 <= status_code < 300
            resposta = body if body else f"HTTP {status_code} OK"
    except urllib.error.HTTPError as exc:
        status_code = exc.code
        try:
            body = exc.read().decode("utf-8", errors="replace")[:500]
        except Exception:
            body = str(exc.reason)
        resposta = f"HTTPError {exc.code}: {body}"
    except urllib.error.URLError as exc:
        resposta = f"Erro de conexão: {exc.reason}"
    except Exception as exc:
        resposta = f"Erro inesperado: {exc}"

    _registrar_log(db, evento, url, payload_str, status_code, resposta, sucesso, data_hora)
    return {"sucesso": sucesso, "status_code": status_code, "resposta": resposta, "data_hora": data_hora}


def _registrar_log(
    db: Session,
    evento: str,
    url: str,
    payload_str: str,
    status_code: int,
    resposta: str,
    sucesso: bool,
    data_hora: str,
) -> None:
    try:
        log = WebhookLog(
            evento=evento,
            url=url,
            payload=payload_str,
            status_code=status_code,
            resposta=resposta,
            sucesso=sucesso,
            data_hora=data_hora,
        )
        db.add(log)
        db.commit()
    except Exception:
        db.rollback()


def disparar_evento(db: Session, evento: str, dados: dict[str, Any]) -> list[dict[str, Any]]:
    hooks = (
        db.query(WebhookConfig)
        .filter(WebhookConfig.ativo.is_(True))
        .filter((WebhookConfig.evento == evento) | (WebhookConfig.evento == "todos"))
        .all()
    )
    if not hooks:
        return []

    envelope = {
        "event": evento,
        "timestamp": datetime.now().strftime("%Y-%m-%dT%H:%M:%S"),
        "data": dados,
    }
    resultados = []
    for hook in hooks:
        res = disparar_webhook_url(db, hook.url, evento, envelope)
        res["nome"] = hook.nome
        res["url"] = hook.url
        resultados.append(res)
    return resultados

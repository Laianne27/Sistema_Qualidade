# utils/webhooks.py

import json
import urllib.request
import urllib.error
from datetime import datetime
from utils.db import executar_query, executar_dml


def disparar_webhook_url(url: str, evento: str, payload: dict, timeout: int = 5) -> dict:
    """
    Executa um disparo HTTP POST real para a URL especificada e registra o resultado em webhooks_logs.
    """
    data_hora = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    payload_str = json.dumps(payload, ensure_ascii=False)

    if not url or not (url.startswith("http://") or url.startswith("https://")):
        resposta = "URL inválida (deve começar com http:// ou https://)."
        _registrar_log(evento, url or "", payload_str, 0, resposta, 0, data_hora)
        return {
            "sucesso": False,
            "status_code": 0,
            "resposta": resposta,
            "data_hora": data_hora,
        }

    req = urllib.request.Request(
        url,
        data=payload_str.encode("utf-8"),
        headers={
            "Content-Type": "application/json; charset=utf-8",
            "User-Agent": "QualiHub-Webhook/1.0",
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
    except urllib.error.HTTPError as e:
        status_code = e.code
        try:
            body = e.read().decode("utf-8", errors="replace")[:500]
        except Exception:
            body = str(e.reason)
        resposta = f"HTTPError {e.code}: {body}"
    except urllib.error.URLError as e:
        resposta = f"Erro de conexão: {e.reason}"
    except Exception as e:
        resposta = f"Erro inesperado: {e}"

    _registrar_log(evento, url, payload_str, status_code, resposta, 1 if sucesso else 0, data_hora)

    return {
        "sucesso": sucesso,
        "status_code": status_code,
        "resposta": resposta,
        "data_hora": data_hora,
    }


def _registrar_log(evento: str, url: str, payload_str: str, status_code: int, resposta: str, sucesso: int, data_hora: str):
    """Salva o registro do disparo na tabela webhooks_logs."""
    try:
        executar_dml(
            """
            INSERT INTO webhooks_logs (Evento, Url, Payload, StatusCode, Resposta, Sucesso, DataHora)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (evento, url, payload_str, status_code, resposta, sucesso, data_hora),
        )
    except Exception:
        pass


def disparar_evento(evento: str, dados: dict) -> list[dict]:
    """
    Busca todos os webhooks ativos configurados para o evento (ou 'todos') e dispara o payload JSON.
    """
    try:
        df_hooks = executar_query(
            """
            SELECT ID, Nome, Url, Evento
            FROM webhooks_config
            WHERE Ativo = 1 AND (Evento = ? OR Evento = 'todos')
            """,
            (evento,),
        )
    except Exception:
        return []

    if df_hooks.empty:
        return []

    envelope = {
        "event": evento,
        "timestamp": datetime.now().strftime("%Y-%m-%dT%H:%M:%S"),
        "data": dados,
    }

    resultados = []
    for _, hook in df_hooks.iterrows():
        res = disparar_webhook_url(hook["Url"], evento, envelope)
        res["nome"] = hook["Nome"]
        res["url"] = hook["Url"]
        resultados.append(res)

    return resultados

import random
from datetime import datetime, timedelta
from sqlalchemy.orm import Session

from app.core.security import gerar_hash_senha
from app.models.entities import (
    Agendamento,
    Analise,
    Fornecedor,
    Motorista,
    PedidoCompra,
    Pesagem,
    Usuario,
    Veiculo,
)
from app.services.quality_engine import LISTA_INSUMOS


def garantir_usuarios_padrao(db: Session) -> None:
    if db.query(Usuario).count() > 0:
        return
    iniciais = [
        ("admin", "Administrador QualiHub", "Administrador", "admin123"),
        ("portaria", "Operador de Portaria", "Portaria", "portaria123"),
        ("laboratorio", "Analista de Laboratório", "Laboratório", "lab123"),
    ]
    for username, nome, perfil, senha in iniciais:
        s_hash, salt = gerar_hash_senha(senha)
        db.add(
            Usuario(
                username=username,
                nome=nome,
                perfil=perfil,
                senha_hash=s_hash,
                salt=salt,
                ativo=True,
            )
        )
    db.commit()


def popular_banco(db: Session, limpar_tabelas: bool = True) -> dict:
    garantir_usuarios_padrao(db)

    if limpar_tabelas:
        db.query(Pesagem).delete()
        db.query(Analise).delete()
        db.query(Agendamento).delete()
        db.query(Veiculo).delete()
        db.query(Motorista).delete()
        db.query(PedidoCompra).delete()
        db.query(Fornecedor).delete()
        db.commit()

    fornecedores_dados = [
        ("Cerealista Amambai Ltda", "12.345.678/0001-90", "Rodovia BR-163, Km 45, Dourados - MS", "qualidade@cerealistaamambai.com", "(67) 3421-9988"),
        ("Cooperativa AgroIndustrial Vale", "98.765.432/0001-21", "Av. Paraná, 1200, Cascavel - PR", "recebimento@coopervale.coop.br", "(45) 3220-4400"),
        ("Moinho Central do Brasil S/A", "45.678.901/0001-34", "Rua Industrial, 75, Porto Alegre - RS", "laudos@moinhocentral.com.br", "(51) 3344-5566"),
    ]
    forn_map: dict[str, Fornecedor] = {}
    for nome, cnpj, end, email, tel in fornecedores_dados:
        f = Fornecedor(nome_empresa=nome, cnpj=cnpj, endereco=end, email=email, telefone=tel)
        db.add(f)
        db.flush()
        forn_map[nome] = f

    motoristas_dados = [
        ("José Carlos Silva", "111.222.333-44", "(45) 99911-2233", "Cooperativa AgroIndustrial Vale"),
        ("Marcos Souza Santos", "555.666.777-88", "(67) 99888-7766", "Cerealista Amambai Ltda"),
        ("Ronaldo de Oliveira", "999.888.777-66", "(51) 98765-4321", "Moinho Central do Brasil S/A"),
        ("Claudio Rodrigues", "222.333.444-55", "(45) 99922-3344", "Cooperativa AgroIndustrial Vale"),
        ("Lucas Mendes Pinto", "777.888.999-00", "(67) 99811-2233", "Cerealista Amambai Ltda"),
    ]
    mot_map: dict[str, Motorista] = {}
    for nome, cpf, tel, fnome in motoristas_dados:
        m = Motorista(nome=nome, cpf=cpf, telefone=tel, fornecedor_id=forn_map[fnome].id)
        db.add(m)
        db.flush()
        mot_map[nome] = m

    veiculos_dados = [
        ("AAA1A11", "Volvo FH 540", "Rodotrem", "José Carlos Silva"),
        ("BBB2B22", "Scania R450", "Bitrem", "Marcos Souza Santos"),
        ("CCC3C33", "Mercedes-Benz Actros", "Vanderleia", "Ronaldo de Oliveira"),
        ("DDD4D44", "Volvo FH 460", "Carreta", "Claudio Rodrigues"),
        ("EEE5E55", "Scania R500", "Rodotrem", "Lucas Mendes Pinto"),
    ]
    mot_placa: dict[str, str] = {}
    for placa, mod, tipo, mnome in veiculos_dados:
        db.add(Veiculo(placa=placa, modelo=mod, tipo=tipo, motorista_id=mot_map[mnome].id))
        mot_placa[mnome] = placa

    agora_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    for num_ped, cnpj_ped, ins_ped, qtd_ped in [
        ("PED-2026-901", "12.345.678/0001-90", "Milho em Grão", 250000.0),
        ("PED-2026-902", "98.765.432/0001-21", "Soja", 300000.0),
        ("PED-2026-903", "45.678.901/0001-34", "Trigo", 200000.0),
    ]:
        db.add(
            PedidoCompra(
                numero_pedido=num_ped,
                cnpj_fornecedor=cnpj_ped,
                insumo=ins_ped,
                quantidade_autorizada=qtd_ped,
                data_importacao=agora_str,
                status="Aberto",
            )
        )

    hoje = datetime.now().date()
    rng = random.Random(42)
    total_agend = 0
    total_analises = 0
    total_pesagens = 0

    for d in range(90, -3, -1):
        data_corrente = hoje - timedelta(days=d)
        data_str = data_corrente.strftime("%Y-%m-%d")
        num_cargas = rng.randint(1, 4)

        for i in range(num_cargas):
            forn_nome = rng.choice(list(forn_map.keys()))
            forn = forn_map[forn_nome]
            insumo = rng.choice(LISTA_INSUMOS)
            mots_forn = [m[0] for m in motoristas_dados if m[3] == forn_nome]
            mot_nome = rng.choice(mots_forn)
            placa = mot_placa[mot_nome]
            vol_nf = float(rng.choice([32000, 36000, 40000, 48000]))
            nf_num = f"NF-{data_corrente.strftime('%y%m%d')}{i + 1:02d}"
            data_cad = (data_corrente - timedelta(days=rng.randint(1, 5))).strftime("%Y-%m-%d 10:00:00")

            rq = rng.random()
            if rq < 0.85:
                umi = round(rng.uniform(11.5, 13.9), 1)
                status_q = "Aprovado"
            elif rq < 0.95:
                umi = round(rng.uniform(14.1, 15.0), 1)
                status_q = "Aprovado com Restrição"
            elif rq < 0.98:
                umi = round(rng.uniform(15.1, 15.5), 1)
                status_q = "Quarentena"
            else:
                umi = round(rng.uniform(15.6, 16.5), 1)
                status_q = "Reprovado"

            if data_corrente < hoje:
                if status_q == "Quarentena":
                    final_status = rng.choice(["Aprovado com Desvio", "Reprovado"])
                else:
                    final_status = "Concluído" if status_q in ["Aprovado", "Aprovado com Restrição"] else "Reprovado"
            elif data_corrente == hoje:
                final_status = rng.choice(["Pendente", "Em Pesagem", "Quarentena", "Concluído"])
            else:
                final_status = "Pendente"

            ag = Agendamento(
                fornecedor_cnpj=forn.cnpj,
                tipo_insumo=insumo,
                quantidade_esperada=vol_nf,
                placa_caminhao=placa,
                nome_motorista=mot_nome,
                nota_fiscal=nf_num,
                data_agendada=data_str,
                status=final_status,
                data_cadastro=data_cad,
            )
            db.add(ag)
            db.flush()
            total_agend += 1

            if final_status in ["Concluído", "Aprovado com Desvio", "Reprovado", "Em Pesagem", "Quarentena"]:
                peso_bruto = vol_nf + 15000.0 + rng.randint(-150, 150)
                dt_ent = f"{data_str} {rng.choice(['08:15:00', '09:30:00', '10:45:00', '14:20:00'])}"
                if final_status in ["Concluído", "Aprovado com Desvio", "Reprovado"] or (final_status == "Quarentena" and rng.choice([True, False])):
                    peso_tara = 15000.0
                    peso_liq = peso_bruto - peso_tara
                    diff_pct = ((peso_liq - vol_nf) / vol_nf) * 100
                    dt_sai = f"{data_str} {rng.choice(['11:00:00', '12:30:00', '13:15:00', '16:45:00'])}"
                else:
                    peso_tara = peso_liq = diff_pct = dt_sai = None

                db.add(
                    Pesagem(
                        agendamento_id=ag.id,
                        peso_bruto=peso_bruto,
                        peso_tara=peso_tara,
                        peso_liquido=peso_liq,
                        peso_nota_fiscal=vol_nf,
                        diferenca_percentual=diff_pct,
                        data_hora_entrada=dt_ent,
                        data_hora_saida=dt_sai,
                    )
                )
                total_pesagens += 1

                if final_status != "Em Pesagem":
                    status_lote_ef = final_status if final_status in ["Aprovado com Desvio", "Reprovado"] else status_q
                    desv_lib = False
                    desv_aut = desv_just = desv_dt = None
                    if final_status == "Aprovado com Desvio":
                        desv_lib = True
                        desv_aut = "Roberto Souza"
                        desv_just = f"Liberado sob desvio com desconto comercial de 2.0%. Motivo: Umidade de {umi}% acima do limite padrão."
                        desv_dt = dt_ent
                    elif final_status == "Reprovado" and status_q == "Quarentena":
                        desv_aut = "Ana Lúcia"
                        desv_just = f"Reprovado na quarentena. Motivo: Umidade de {umi}% inviabiliza armazenamento."
                        desv_dt = dt_ent

                    db.add(
                        Analise(
                            fornecedor_id=forn.id,
                            insumo=insumo,
                            nota_fiscal=nf_num,
                            lote_fornecedor=f"LOTE-{data_corrente.strftime('%y')}-{rng.randint(100, 999)}",
                            umidade=umi,
                            pureza=round(rng.uniform(98.2, 99.8), 1) if insumo in ["Milho em Grão", "Soja"] else None,
                            aflatoxina=round(rng.uniform(2.0, 15.0), 1) if insumo in ["Milho em Grão", "Milho Pipoca"] else None,
                            capacidade_expansao=round(rng.uniform(32.0, 42.0), 1) if insumo == "Milho Pipoca" else None,
                            peso_hectolitrico=round(rng.uniform(76.0, 82.0), 1) if insumo == "Trigo" else None,
                            teor_cinzas=round(rng.uniform(0.4, 0.75), 2) if insumo == "Farinha de Trigo" else None,
                            teor_ferro=round(rng.uniform(4.5, 8.5), 1) if insumo in ["Farinha de Trigo", "Farinha de Milho"] else None,
                            status_lote=status_lote_ef,
                            analista=rng.choice(["Roberto Souza", "Ana Lúcia"]),
                            data_hora=dt_ent,
                            desvio_liberado=desv_lib,
                            desvio_autorizador=desv_aut,
                            desvio_justificativa=desv_just,
                            desvio_data_hora=desv_dt,
                        )
                    )
                    total_analises += 1

    db.commit()
    return {
        "fornecedores": len(forn_map),
        "agendamentos": total_agend,
        "pesagens": total_pesagens,
        "analises": total_analises,
        "pedidos_erp": 3,
    }

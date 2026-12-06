import random
from datetime import date, datetime, timedelta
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


FORNECEDORES_20 = [
    ("Cerealista Amambai Ltda", "12.345.678/0001-90", "Rodovia BR-163, Km 45, Dourados - MS", "qualidade@cerealistaamambai.com", "(67) 3421-9988"),
    ("Cooperativa AgroIndustrial Vale", "98.765.432/0001-21", "Av. Paraná, 1200, Cascavel - PR", "recebimento@coopervale.coop.br", "(45) 3220-4400"),
    ("Moinho Central do Brasil S/A", "45.678.901/0001-34", "Rua Industrial, 75, Porto Alegre - RS", "laudos@moinhocentral.com.br", "(51) 3344-5566"),
    ("AgroGrãos Sorriso S/A", "11.222.333/0001-81", "Rodovia BR-163, Km 742, Sorriso - MT", "logistica@agrograossorriso.com.br", "(66) 3544-1100"),
    ("Cooperativa Rio Verde Ltda", "22.333.444/0001-72", "Av. Presidente Vargas, 890, Rio Verde - GO", "qualidade@cooprioverde.coop.br", "(64) 3611-2200"),
    ("Cerealista Campos Gerais", "33.444.555/0001-63", "Distrito Industrial, Ponta Grossa - PR", "contato@camposgeraisgraos.com.br", "(42) 3229-3300"),
    ("Moinho Santa Catarina Ltda", "44.555.666/0001-54", "Rodovia BR-282, Chapecó - SC", "comercial@moinhosc.com.br", "(49) 3322-4400"),
    ("Grãos do Cerrado Trading", "55.666.777/0001-45", "Av. Brasil, 2400, Uberlândia - MG", "operacoes@graosdocerrado.com.br", "(34) 3234-5500"),
    ("Sementes & Grãos Lucas Ltda", "66.777.888/0001-36", "MT-449, Km 12, Lucas do Rio Verde - MT", "expedicao@sementeslucas.com.br", "(65) 3549-6600"),
    ("Agropecuária Planalto Sul", "77.888.999/0001-27", "RS-324, Km 108, Passo Fundo - RS", "qualidade@planaltosul.com.br", "(54) 3311-7700"),
    ("Cerealista Oeste Baiano S/A", "88.999.000/0001-18", "BR-242, Km 801, Luís Eduardo Magalhães - BA", "recebimento@oestebaiano.com.br", "(77) 3628-8800"),
    ("Moinho Paulista de Trigo", "10.987.654/0001-09", "Av. Anhanguera, 550, Ribeirão Preto - SP", "laudos@moinhopaulista.com.br", "(16) 3610-9900"),
    ("Cooperativa Integrada Norte", "20.876.543/0001-98", "Rodovia PR-445, Londrina - PR", "logistica@integradanorte.coop.br", "(43) 3375-1010"),
    ("Farinheira Dourados Indústria", "30.765.432/0001-87", "Distrito Industrial II, Dourados - MS", "sac@farinheiradourados.com.br", "(67) 3424-2020"),
    ("Pipocas Premium Maringá", "40.654.321/0001-76", "Av. Colombo, 4100, Maringá - PR", "qualidade@pipocaspremium.com.br", "(44) 3262-3030"),
    ("AgroSilvânia Armazéns Gerais", "50.543.210/0001-65", "GO-010, Km 64, Silvânia - GO", "armazem@agrosilvania.com.br", "(62) 3332-4040"),
    ("Triângulo Grãos & Derivados", "60.432.109/0001-54", "BR-050, Km 172, Uberaba - MG", "faturamento@triangulograos.com.br", "(34) 3312-5050"),
    ("Sinop Cerealista Exportadora", "70.321.098/0001-43", "Av. dos Tarumãs, 980, Sinop - MT", "export@sinopcerealista.com.br", "(66) 3531-6060"),
    ("Moinho Gaúcho Tradição", "80.210.987/0001-32", "BR-285, Km 460, Ijuí - RS", "qualidade@moinhogaucho.com.br", "(55) 3332-7070"),
    ("Bandeirantes Agronegócios Ltda", "90.109.876/0001-21", "Rodovia SP-270, Assis - SP", "comercial@bandeirantesagro.com.br", "(18) 3322-8080"),
]

NOMES_MOTORISTAS = [
    "José Carlos Silva", "Marcos Souza Santos", "Ronaldo de Oliveira", "Claudio Rodrigues",
    "Lucas Mendes Pinto", "Anderson Ferreira", "Ricardo Almeida", "Paulo Henrique Costa",
    "Eduardo Pereira", "Sérgio Augusto Lima", "Fábio Júnior Rocha", "Rafael Nascimento",
    "Thiago Barbosa", "Daniel Carvalho", "Bruno César Martins", "Rodrigo Teixeira",
    "Marcelo Vieira", "Leandro Gomes", "Diego Moreira", "André Luiz Ribeiro",
    "Gustavo Henrique Dias", "Fernando Cardoso", "Jeferson Batista", "Alex Sandro Melo",
    "Vagner Lopes", "César Augusto Nunes", "Everton Freitas", "Robson Duarte",
    "Wellington Araújo", "Edson Aparecido", "Gilberto Monteiro", "Valdir Santana",
    "Adriano Moura", "Flávio Corrêa", "Cleiton Machado", "Márcio Antônio Braga",
    "renato Pires", "Luciano Campos", "Tiago Rezende", "Júlio César Fonseca",
]

MODELOS_VEICULOS = [
    ("Volvo FH 540", "Rodotrem"),
    ("Scania R450", "Bitrem"),
    ("Mercedes-Benz Actros", "Vanderleia"),
    ("Volvo FH 460", "Carreta"),
    ("Scania R500", "Rodotrem"),
    ("DAF XF 530", "Bitrem"),
    ("Iveco S-Way 480", "Carreta"),
    ("MAN TGX 28.440", "Vanderleia"),
]

ANALISTAS = ["Roberto Souza", "Ana Lúcia", "Camila Fernandes", "Diego Martins"]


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
    """
    Popula 2026 inteiro (01/01/2026 até hoje + próxima semana inteira programada):
    - 20 fornecedores distintos
    - 40 motoristas e 40 veículos (2 por fornecedor)
    - 10 a 15 caminhões/dia de segunda a sexta, 4 caminhões aos sábados, fechado aos domingos
    - Inserção em lote (bulk) para alta performance no PostgreSQL em nuvem (Neon).
    """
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

    # 1. Fornecedores (20)
    fornecedores_objs: list[Fornecedor] = []
    for nome, cnpj, end, email, tel in FORNECEDORES_20:
        fornecedores_objs.append(
            Fornecedor(nome_empresa=nome, cnpj=cnpj, endereco=end, email=email, telefone=tel)
        )
    db.add_all(fornecedores_objs)
    db.flush()

    # 2. Motoristas (40 -> 2 por fornecedor) e Veículos (40)
    motoristas_objs: list[Motorista] = []
    forn_mots: dict[int, list[tuple[str, str]]] = {}

    for idx_f, forn in enumerate(fornecedores_objs):
        forn_mots[forn.id] = []
        for slot in range(2):
            idx_m = idx_f * 2 + slot
            nome_m = NOMES_MOTORISTAS[idx_m].title()
            cpf_num = 10000000000 + idx_m * 1234567
            cpf_s = f"{cpf_num:011d}"
            cpf_fmt = f"{cpf_s[0:3]}.{cpf_s[3:6]}.{cpf_s[6:9]}-{cpf_s[9:11]}"
            tel_m = f"(45) 9{8000 + idx_m:04d}-{1000 + idx_m * 17:04d}"
            m = Motorista(nome=nome_m, cpf=cpf_fmt, telefone=tel_m, fornecedor_id=forn.id)
            motoristas_objs.append(m)

    db.add_all(motoristas_objs)
    db.flush()

    veiculos_objs: list[Veiculo] = []
    letras = "ABCDEFGHJKLMNPRSTUVWXYZ"
    for idx_m, mot in enumerate(motoristas_objs):
        l1 = letras[idx_m % len(letras)]
        l2 = letras[(idx_m * 3 + 5) % len(letras)]
        l3 = letras[(idx_m * 7 + 2) % len(letras)]
        placa = f"{l1}{l2}{l3}{(idx_m % 9) + 1}{letras[(idx_m + 4) % len(letras)]}{(idx_m * 11) % 90 + 10:02d}"
        modelo, tipo = MODELOS_VEICULOS[idx_m % len(MODELOS_VEICULOS)]
        veiculos_objs.append(Veiculo(placa=placa, modelo=modelo, tipo=tipo, motorista_id=mot.id))
        forn_mots[mot.fornecedor_id].append((mot.nome, placa))

    db.add_all(veiculos_objs)

    # 3. Pedidos de Compra ERP (20 pedidos abertos, 1 por fornecedor)
    agora_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    pedidos_objs: list[PedidoCompra] = []
    for idx_f, forn in enumerate(fornecedores_objs):
        insumo_ped = LISTA_INSUMOS[idx_f % len(LISTA_INSUMOS)]
        pedidos_objs.append(
            PedidoCompra(
                numero_pedido=f"PED-2026-{1001 + idx_f}",
                cnpj_fornecedor=forn.cnpj,
                insumo=insumo_ped,
                quantidade_autorizada=float(random.Random(idx_f + 10).choice([250000, 400000, 600000, 800000])),
                data_importacao=agora_str,
                status="Aberto",
            )
        )
    db.add_all(pedidos_objs)

    # 4. Geração de 2026 inteiro (01/01/2026 até hoje + 7 dias da semana seguinte)
    hoje = datetime.now().date()
    inicio_2026 = date(2026, 1, 1)
    fim_programacao = hoje + timedelta(days=7)
    if fim_programacao < inicio_2026:
        inicio_2026 = hoje - timedelta(days=90)

    rng = random.Random(2026)

    agendamentos_objs: list[Agendamento] = []
    agend_meta: list[dict] = []

    dia_atual = inicio_2026
    while dia_atual <= fim_programacao:
        wd = dia_atual.weekday()  # 0=Seg ... 5=Sab, 6=Dom
        if wd == 6:
            # Domingo: planta fechada
            dia_atual += timedelta(days=1)
            continue
        elif wd == 5:
            # Sábado: 4 carros
            num_cargas = 4
        else:
            # Segunda a Sexta: 10 a 15 carros
            num_cargas = rng.randint(10, 15)

        data_str = dia_atual.strftime("%Y-%m-%d")

        for i in range(num_cargas):
            forn = rng.choice(fornecedores_objs)
            insumo = rng.choice(LISTA_INSUMOS)
            mot_nome, placa = rng.choice(forn_mots[forn.id])
            vol_nf = float(rng.choice([30000, 32000, 36000, 40000, 45000, 48000]))
            nf_num = f"NF-{dia_atual.strftime('%y%m%d')}-{i + 1:02d}"
            data_cad = (dia_atual - timedelta(days=rng.randint(1, 5))).strftime("%Y-%m-%d 10:00:00")

            rq = rng.random()
            if rq < 0.84:
                umi = round(rng.uniform(11.4, 13.9), 1)
                status_q = "Aprovado"
            elif rq < 0.94:
                umi = round(rng.uniform(14.1, 15.0), 1)
                status_q = "Aprovado com Restrição"
            elif rq < 0.975:
                umi = round(rng.uniform(15.1, 15.6), 1)
                status_q = "Quarentena"
            else:
                umi = round(rng.uniform(15.7, 16.8), 1)
                status_q = "Reprovado"

            if dia_atual < hoje:
                if status_q == "Quarentena":
                    final_status = rng.choice(["Aprovado com Desvio", "Reprovado"])
                else:
                    final_status = "Concluído" if status_q in ("Aprovado", "Aprovado com Restrição") else "Reprovado"
            elif dia_atual == hoje:
                final_status = rng.choice(["Pendente", "Pendente", "Em Pesagem", "Quarentena", "Concluído"])
            else:
                # Semana seguinte: janelas já programadas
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
            agendamentos_objs.append(ag)
            agend_meta.append(
                {
                    "forn_id": forn.id,
                    "insumo": insumo,
                    "vol_nf": vol_nf,
                    "nf_num": nf_num,
                    "data_str": data_str,
                    "ano2": dia_atual.strftime("%y"),
                    "umi": umi,
                    "status_q": status_q,
                    "final_status": final_status,
                }
            )

        dia_atual += timedelta(days=1)

    # Bulk insert de todos os agendamentos (1 único flush para obter IDs)
    db.add_all(agendamentos_objs)
    db.flush()

    pesagens_objs: list[Pesagem] = []
    analises_objs: list[Analise] = []

    for ag, meta in zip(agendamentos_objs, agend_meta):
        final_status = meta["final_status"]
        if final_status not in ("Concluído", "Aprovado com Desvio", "Reprovado", "Em Pesagem", "Quarentena"):
            continue

        vol_nf = meta["vol_nf"]
        data_str = meta["data_str"]
        insumo = meta["insumo"]
        umi = meta["umi"]
        status_q = meta["status_q"]

        peso_bruto = vol_nf + 15000.0 + rng.randint(-180, 180)
        dt_ent = f"{data_str} {rng.choice(['07:45:00', '08:30:00', '09:45:00', '11:10:00', '13:40:00', '15:15:00'])}"

        if final_status in ("Concluído", "Aprovado com Desvio", "Reprovado") or (
            final_status == "Quarentena" and rng.choice([True, False])
        ):
            peso_tara = 15000.0
            peso_liq = peso_bruto - peso_tara
            diff_pct = round(((peso_liq - vol_nf) / vol_nf) * 100, 2)
            dt_sai = f"{data_str} {rng.choice(['10:30:00', '12:00:00', '14:20:00', '16:15:00', '17:30:00'])}"
        else:
            peso_tara = peso_liq = diff_pct = dt_sai = None

        pesagens_objs.append(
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

        if final_status != "Em Pesagem":
            status_lote_ef = final_status if final_status in ("Aprovado com Desvio", "Reprovado") else status_q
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

            analises_objs.append(
                Analise(
                    fornecedor_id=meta["forn_id"],
                    insumo=insumo,
                    nota_fiscal=meta["nf_num"],
                    lote_fornecedor=f"LOTE-{meta['ano2']}-{rng.randint(1000, 9999)}",
                    umidade=umi,
                    pureza=round(rng.uniform(98.1, 99.8), 1) if insumo in ("Milho em Grão", "Soja") else None,
                    aflatoxina=round(rng.uniform(2.0, 16.0), 1) if insumo in ("Milho em Grão", "Milho Pipoca") else None,
                    capacidade_expansao=round(rng.uniform(32.0, 42.0), 1) if insumo == "Milho Pipoca" else None,
                    peso_hectolitrico=round(rng.uniform(76.0, 82.0), 1) if insumo == "Trigo" else None,
                    teor_cinzas=round(rng.uniform(0.42, 0.78), 2) if insumo == "Farinha de Trigo" else None,
                    teor_ferro=round(rng.uniform(4.4, 8.6), 1) if insumo in ("Farinha de Trigo", "Farinha de Milho") else None,
                    status_lote=status_lote_ef,
                    analista=rng.choice(ANALISTAS),
                    data_hora=dt_ent,
                    desvio_liberado=desv_lib,
                    desvio_autorizador=desv_aut,
                    desvio_justificativa=desv_just,
                    desvio_data_hora=desv_dt,
                )
            )

    db.add_all(pesagens_objs)
    db.add_all(analises_objs)
    db.commit()

    return {
        "fornecedores": len(fornecedores_objs),
        "motoristas": len(motoristas_objs),
        "veiculos": len(veiculos_objs),
        "agendamentos": len(agendamentos_objs),
        "pesagens": len(pesagens_objs),
        "analises": len(analises_objs),
        "pedidos_erp": len(pedidos_objs),
    }

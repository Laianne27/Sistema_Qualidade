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


# 20 Fornecedores especializados em derivados de milho, amido, sal e especiarias
FORNECEDORES_20 = [
    ("Cerealista Amambai Milho Ltda", "12.345.678/0001-90", "Rodovia BR-163, Km 45, Dourados - MS", "qualidade@cerealistaamambai.com", "(67) 3421-9988"),
    ("Cooperativa AgroIndustrial Vale", "98.765.432/0001-21", "Av. Paraná, 1200, Cascavel - PR", "recebimento@coopervale.coop.br", "(45) 3220-4400"),
    ("Moinho de Milho Dourados S/A", "45.678.901/0001-34", "Distrito Industrial II, Dourados - MS", "laudos@moinhodourados.com.br", "(67) 3424-5566"),
    ("Pipocas Premium Maringá Ltda", "40.654.321/0001-76", "Av. Colombo, 4100, Maringá - PR", "qualidade@pipocaspremium.com.br", "(44) 3262-3030"),
    ("Amidos do Brasil Indústria S/A", "11.222.333/0001-81", "Rodovia PR-317, Km 18, Campo Mourão - PR", "tecnica@amidosdobrasil.com.br", "(44) 3525-1100"),
    ("Fecularia & Amido Paraná Ltda", "22.333.444/0001-72", "Estrada Municipal, 450, Paranavaí - PR", "qualidade@feculariapr.com.br", "(44) 3423-2200"),
    ("Salina Mossoró Refinaria S/A", "33.444.555/0001-63", "BR-110, Km 12, Mossoró - RN", "comercial@salinamossoro.com.br", "(84) 3317-3300"),
    ("Sal Norte Alimentos Ltda", "44.555.666/0001-54", "Av. das Salinas, 800, Macau - RN", "laudos@salnorte.com.br", "(84) 3521-4400"),
    ("Especiarias do Cerrado Ltda", "55.666.777/0001-45", "Distrito Agroindustrial, Anápolis - GO", "qualidade@especiariasdocerrado.com.br", "(62) 3314-5500"),
    ("Condimentos & Aromas Paulista", "66.777.888/0001-36", "Rodovia Anhanguera, Km 110, Sumaré - SP", "sac@condimentospaulista.com.br", "(19) 3873-6600"),
    ("SaborTech Ingredientes Ltda", "77.888.999/0001-27", "Rua dos Aromas, 320, Jundiaí - SP", "pdi@sabortech.com.br", "(11) 4582-7700"),
    ("Milharina Sul-Mato-Grossense", "88.999.000/0001-18", "BR-060, Km 215, Sidrolândia - MS", "expedicao@milharinams.com.br", "(67) 3272-8800"),
    ("Grits & Canjicas Triângulo", "10.987.654/0001-09", "Av. Industrial, 910, Uberlândia - MG", "qualidade@gritstriangulo.com.br", "(34) 3210-9900"),
    ("AgroGrãos Sorriso Milho S/A", "20.876.543/0001-98", "Rodovia BR-163, Km 742, Sorriso - MT", "logistica@agrograossorriso.com.br", "(66) 3544-1010"),
    ("Cooperativa Rio Verde Grãos", "30.765.432/0001-87", "Av. Presidente Vargas, 890, Rio Verde - GO", "qualidade@cooprioverde.coop.br", "(64) 3611-2020"),
    ("Pipoca Ouro Verde Campo Novo", "50.543.210/0001-65", "MT-235, Km 8, Campo Novo do Parecis - MT", "vendas@pipocaouroverde.com.br", "(65) 3382-4040"),
    ("Temperos & Ervas Santa Catarina", "60.432.109/0001-54", "BR-101, Km 115, Itajaí - SC", "qualidade@temperossc.com.br", "(47) 3348-5050"),
    ("Moinho Bandeirantes Fubá Ltda", "70.321.098/0001-43", "Rodovia SP-270, Assis - SP", "laudos@moinhobandeirantes.com.br", "(18) 3322-6060"),
    ("BioAmido & Derivados de Milho", "80.210.987/0001-32", "Distrito Industrial, Ponta Grossa - PR", "qualidade@bioamido.com.br", "(42) 3229-7070"),
    ("MixSeasonings Alimentos S/A", "90.109.876/0001-21", "Av. das Indústrias, 1500, Campinas - SP", "tecnica@mixseasonings.com.br", "(19) 3241-8080"),
]

# Mapeia cada fornecedor aos insumos oficiais do catálogo (14 matérias-primas — sem Fubá e sem Canjiquinha)
FORNECEDOR_INSUMOS = [
    ["Milho em grãos"],
    ["Milho em grãos", "Milho de pipoca"],
    ["Milho em grãos", "Canjica branca"],
    ["Milho de pipoca"],
    ["Amido de milho"],
    ["Amido de milho"],
    ["Sal (refinado/moído)"],
    ["Sal (refinado/moído)"],
    ["Pimenta-do-reino", "Cominho"],
    ["Extrato de urucum", "Semente de urucum"],
    ["Aroma de cebola", "Aroma de alho"],
    ["Canjica branca", "Milho em grãos"],
    ["Canjica branca"],
    ["Milho em grãos"],
    ["Milho em grãos", "Milho de pipoca"],
    ["Milho de pipoca"],
    ["Louro", "Orégano"],
    ["Pimenta-do-reino", "Orégano"],
    ["Amido de milho"],
    ["Realçador de sabor", "Aroma de cebola", "Aroma de alho"],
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
    "Renato Pires", "Luciano Campos", "Tiago Rezende", "Júlio César Fonseca",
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


def _gerar_umidade_por_insumo(insumo: str, status_q: str, rng: random.Random) -> float:
    if insumo in ("Sal (refinado/moído)", "Realçador de sabor"):
        if status_q == "Aprovado":
            return round(rng.uniform(0.15, 0.45), 2)
        if status_q == "Aprovado com Restrição":
            return round(rng.uniform(0.55, 0.95), 2)
        return round(rng.uniform(1.1, 1.7), 2)
    if insumo in ("Aroma de cebola", "Aroma de alho"):
        if status_q == "Aprovado":
            return round(rng.uniform(3.5, 5.8), 1)
        if status_q == "Aprovado com Restrição":
            return round(rng.uniform(6.2, 7.4), 1)
        return round(rng.uniform(7.8, 9.2), 1)
    if insumo == "Extrato de urucum":
        if status_q == "Aprovado":
            return round(rng.uniform(5.2, 7.8), 1)
        if status_q == "Aprovado com Restrição":
            return round(rng.uniform(8.2, 9.8), 1)
        return round(rng.uniform(10.5, 12.0), 1)
    if insumo in ("Pimenta-do-reino", "Semente de urucum", "Cominho", "Louro", "Orégano"):
        if status_q == "Aprovado":
            return round(rng.uniform(7.8, 10.2), 1)
        if status_q == "Aprovado com Restrição":
            return round(rng.uniform(10.8, 11.9), 1)
        return round(rng.uniform(12.5, 14.2), 1)
    if insumo == "Milho de pipoca":
        if status_q == "Aprovado":
            return round(rng.uniform(12.6, 13.9), 1)
        return round(rng.choice([rng.uniform(11.2, 12.3), rng.uniform(14.3, 15.6)]), 1)
    # Milho em grãos, Canjica branca, Amido de milho
    if status_q == "Aprovado":
        return round(rng.uniform(11.4, 13.9), 1)
    if status_q == "Aprovado com Restrição":
        return round(rng.uniform(14.1, 14.9), 1)
    return round(rng.uniform(15.2, 16.5), 1)


def _volume_por_insumo(insumo: str, rng: random.Random) -> float:
    if insumo in ("Pimenta-do-reino", "Extrato de urucum", "Semente de urucum", "Cominho", "Louro", "Orégano", "Aroma de cebola", "Aroma de alho", "Realçador de sabor"):
        return float(rng.choice([2000, 4000, 6000, 8000]))
    if insumo in ("Sal (refinado/moído)", "Amido de milho"):
        return float(rng.choice([18000, 24000, 28000, 32000]))
    return float(rng.choice([30000, 36000, 40000, 45000, 48000]))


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
    Popula 2026 inteiro (01/01/2026 até hoje + próxima semana programada)
    focado em derivados de milho, sal e especiarias:
    - 20 fornecedores especializados
    - 40 motoristas e 40 veículos
    - 10 a 15 caminhões/dia de segunda a sexta, 4 aos sábados, fechado aos domingos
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

    forn_insumos_map: dict[int, list[str]] = {
        forn.id: FORNECEDOR_INSUMOS[idx] for idx, forn in enumerate(fornecedores_objs)
    }

    # 2. Motoristas (40) e Veículos (40)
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
            motoristas_objs.append(Motorista(nome=nome_m, cpf=cpf_fmt, telefone=tel_m, fornecedor_id=forn.id))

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

    # 3. Pedidos de Compra ERP (20 pedidos coerentes com os insumos de cada fornecedor)
    agora_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    pedidos_objs: list[PedidoCompra] = []
    for idx_f, forn in enumerate(fornecedores_objs):
        insumo_ped = forn_insumos_map[forn.id][0]
        vol_ped = 80000.0 if insumo_ped in ("Especiarias e Condimentos", "Aroma de Queijo / Tempero Pronto") else float(
            random.Random(idx_f + 20).choice([300000, 500000, 750000])
        )
        pedidos_objs.append(
            PedidoCompra(
                numero_pedido=f"PED-2026-{1001 + idx_f}",
                cnpj_fornecedor=forn.cnpj,
                insumo=insumo_ped,
                quantidade_autorizada=vol_ped,
                data_importacao=agora_str,
                status="Aberto",
            )
        )
    db.add_all(pedidos_objs)

    # 4. Geração de 2026 inteiro (01/01/2026 até hoje + próxima semana programada)
    hoje = datetime.now().date()
    inicio_2026 = date(2026, 1, 1)
    fim_programacao = hoje + timedelta(days=7)
    if fim_programacao < inicio_2026:
        inicio_2026 = hoje - timedelta(days=90)

    rng = random.Random(202606)
    agendamentos_objs: list[Agendamento] = []
    agend_meta: list[dict] = []

    dia_atual = inicio_2026
    while dia_atual <= fim_programacao:
        wd = dia_atual.weekday()
        if wd == 6:
            dia_atual += timedelta(days=1)
            continue
        num_cargas = 4 if wd == 5 else rng.randint(10, 15)
        data_str = dia_atual.strftime("%Y-%m-%d")

        for i in range(num_cargas):
            forn = rng.choice(fornecedores_objs)
            insumo = rng.choice(forn_insumos_map[forn.id])
            mot_nome, placa = rng.choice(forn_mots[forn.id])
            vol_nf = _volume_por_insumo(insumo, rng)
            nf_num = f"NF-{dia_atual.strftime('%y%m%d')}-{i + 1:02d}"
            data_cad = (dia_atual - timedelta(days=rng.randint(1, 5))).strftime("%Y-%m-%d 10:00:00")

            rq = rng.random()
            if rq < 0.85:
                status_q = "Aprovado"
            elif rq < 0.94:
                status_q = "Aprovado com Restrição"
            elif rq < 0.975:
                status_q = "Quarentena"
            else:
                status_q = "Reprovado"

            umi = _gerar_umidade_por_insumo(insumo, status_q, rng)

            if dia_atual < hoje:
                if status_q == "Quarentena":
                    final_status = rng.choice(["Aprovado com Desvio", "Reprovado"])
                else:
                    final_status = "Concluído" if status_q in ("Aprovado", "Aprovado com Restrição") else "Reprovado"
            elif dia_atual == hoje:
                final_status = rng.choice(["Pendente", "Pendente", "Em Pesagem", "Quarentena", "Concluído"])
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

        tara_base = 8000.0 if vol_nf <= 12000 else 15000.0
        peso_bruto = vol_nf + tara_base + rng.randint(-120, 120)
        dt_ent = f"{data_str} {rng.choice(['07:45:00', '08:30:00', '09:45:00', '11:10:00', '13:40:00', '15:15:00'])}"

        if final_status in ("Concluído", "Aprovado com Desvio", "Reprovado") or (
            final_status == "Quarentena" and rng.choice([True, False])
        ):
            peso_tara = tara_base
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
                desv_just = f"Liberado sob desvio com desconto comercial de 2.0%. Motivo: Umidade de {umi}% acima do limite padrão de {insumo}."
                desv_dt = dt_ent
            elif final_status == "Reprovado" and status_q == "Quarentena":
                desv_aut = "Ana Lúcia"
                desv_just = f"Reprovado na quarentena. Motivo: Umidade de {umi}% fora da especificação técnica de {insumo}."
                desv_dt = dt_ent

            analises_objs.append(
                Analise(
                    fornecedor_id=meta["forn_id"],
                    insumo=insumo,
                    nota_fiscal=meta["nf_num"],
                    lote_fornecedor=f"LOTE-{meta['ano2']}-{rng.randint(1000, 9999)}",
                    umidade=umi,
                    pureza=round(rng.uniform(98.5, 99.8), 1)
                    if insumo in ("Milho em Grão", "Amido de Milho", "Canjiquinha / Grits de Milho", "Sal Refinado Iodado", "Aroma de Queijo / Tempero Pronto")
                    else None,
                    aflatoxina=round(rng.uniform(1.5, 15.0), 1)
                    if insumo in ("Milho em Grão", "Milho de Pipoca", "Farinha de Milho (Fubá)", "Canjiquinha / Grits de Milho", "Especiarias e Condimentos")
                    else None,
                    capacidade_expansao=round(rng.uniform(33.0, 42.0), 1) if insumo == "Milho de Pipoca" else None,
                    peso_hectolitrico=None,
                    teor_cinzas=round(rng.uniform(0.08, 0.25), 2)
                    if insumo in ("Amido de Milho", "Sal Refinado Iodado")
                    else (
                        round(rng.uniform(4.2, 7.6), 2)
                        if insumo == "Especiarias e Condimentos"
                        else (round(rng.uniform(9.5, 14.0), 2) if insumo == "Aroma de Queijo / Tempero Pronto" else None)
                    ),
                    teor_ferro=round(rng.uniform(4.4, 8.6), 1) if insumo == "Farinha de Milho (Fubá)" else None,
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

#!/usr/bin/env python3
"""Compara um jogador de qualquer classe com o grupo do ranking baixado por log/baixar.py.

Uso: python3 log/comparar.py PASTA [--grupo faixa] [--kills OUTRA_PASTA] [--lutas 1,9] [--db db.json]
--kills  pasta com os kill-N do jogador, se forem de outro pedido.
--lutas  só estas lutas. Tire as que o jogador morreu antes de julgar a rotação.
--db     assets/database/db.json do WoWSims, para trocar IDs de item e encantamento por nomes.
Mostra o que ele faz e o que usa ao lado da média do grupo. A média dá o mesmo peso a cada boss.
"""
import argparse, collections, gzip, json, statistics as st
from pathlib import Path

SLOTS = ["cabeça", "pescoço", "ombro", "camisa", "peito", "cinto", "calça", "bota", "bracelete", "luva", "anel 1", "anel 2", "trinket 1", "trinket 2",
         "capa", "arma 1", "arma 2", "arma 3"]
ENCANTA = (0, 1, 2, 4, 6, 7, 8, 9, 14, 15, 16)
RECURSO = {1: "Rage", 3: "Energy", 4: "Combo points", 0: "Mana"}


def ler(p):
    return json.load(gzip.open(p))


def medir(d, nomes):
    ini, dur = d["luta"]["startTime"], (d["luta"]["endTime"] - d["luta"]["startTime"]) / 1000
    nome = lambda e: str(nomes.get(e.get("abilityGameID")) or e.get("abilityGameID")).split(" (")[0]
    seg = lambda e: (e["timestamp"] - ini) / 1000
    golpes = [e for e in d["golpes"] if e["type"] == "cast" and nome(e) != "Melee"]
    m = {"dps": sum(e.get("amount", 0) + e.get("absorbed", 0) for e in d["dano"]) / dur, "duração (s)": dur}
    por_min, fonte, hits, crit = (collections.defaultdict(float) for _ in range(4))
    gasto, soma_r = collections.defaultdict(float), collections.defaultdict(list)
    for e in golpes:
        por_min[nome(e)] += 60 / dur
        for c in e.get("classResources") or []:
            if e.get("resourceActor") != 1 or c.get("type") not in RECURSO:
                continue
            v = c["amount"] / (10 if c["type"] == 1 else 1)  # antes de pagar o custo
            soma_r[RECURSO[c["type"]]].append(v)
            if c["type"] == 4:
                gasto[nome(e)] += v / dur * 60
    lista = collections.defaultdict(list)
    for e in d["dano"]:
        fonte[nome(e)] += (e.get("amount", 0) + e.get("absorbed", 0)) / dur
        if not e.get("tick") and e.get("amount", 0) > 0:
            lista[nome(e)].append(e)
    for n, l in lista.items():
        hits[n], crit[n] = st.mean(e["amount"] for e in l), 100 * sum(e.get("hitType") == 2 for e in l) / len(l)
    # tempo de cada buff. Um remove sem apply quer dizer que ele já veio de antes da luta
    abre, ativo = {}, collections.defaultdict(float)
    for e in d["buffs"]:
        n, t = nome(e), seg(e)
        if e["type"] == "applybuff":
            abre.setdefault(n, t)
        elif e["type"] == "removebuff":
            ativo[n] += t - abre.pop(n, 0)
    for n, t in abre.items():
        ativo[n] += dur - t
    # parado: mais de 4 s sem golpe nem dano direto. Inclui morte e fuga do boss
    ts = sorted([0, dur] + [seg(e) for e in golpes] + [seg(e) for l in lista.values() for e in l])
    m["parado (% da luta)"] = 100 * sum(b - a for a, b in zip(ts, ts[1:]) if b - a > 4) / dur
    for r, v in soma_r.items():
        if r != "Combo points":
            m[f"{r} médio ao apertar"] = st.mean(v)
    eq = (d["equipamento"] or [{}])[0]
    gear = eq.get("gear", [])
    for k in ("agility", "strength"):
        if eq.get(k):
            m[k] = eq[k]
    m["peças encantadas"] = sum(bool(gear[i].get("permanentEnchant")) for i in ENCANTA if i < len(gear))
    return {"geral": m, "golpes por minuto": por_min, "combo points por minuto": gasto, "DPS por fonte": fonte, "dano por acerto": hits,
            "crítico %": crit, "tempo de buff %": {n: min(100, 100 * v / dur) for n, v in ativo.items()}, "_gear": gear,
            "_talentos": {t["id"]: t["rank"] for t in eq.get("talentTree") or []}, "_usou": {nome(e) for e in golpes}}


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("pasta", type=Path); a.add_argument("--grupo", default="faixa"); a.add_argument("--kills", type=Path)
    a.add_argument("--lutas"); a.add_argument("--db", type=Path)
    a = a.parse_args()
    pk = a.kills or a.pasta
    nomes = {x["gameID"]: x["name"] for x in json.loads((pk / "resumo.json").read_text())["masterData"]["abilities"]}
    itens, encs = {}, {}
    if a.db:
        db = json.loads(a.db.read_text())
        itens = {x["id"]: x["name"] for x in db["items"]}
        for x in db["enchants"]:
            encs.setdefault(x.get("effectId"), x["name"])
    quer = {int(x) for x in a.lutas.split(",")} if a.lutas else None
    eu, eles = [], []
    for p in sorted(a.pasta.glob("topo-*.json.gz"), key=lambda p: int(p.name[5:].split(".")[0])):
        n = int(p.name[5:].split(".")[0])
        if (quer and n not in quer) or not (pk / f"kill-{n}.json.gz").exists():
            continue
        g = [medir(d, {int(k): v for k, v in d["nomes"].items()}) for d in ler(p) if d["grupo"] == a.grupo]
        if g:
            eu.append(medir(ler(pk / f"kill-{n}.json.gz"), nomes)); eles.append(g)
    if not eu:
        raise SystemExit(f"Nenhuma luta com kill e grupo {a.grupo}.")
    todos = [m for g in eles for m in g]
    print(f"{len(eu)} lutas, {len(todos)} kills no grupo {a.grupo}\n")
    corta = {"geral": 0, "golpes por minuto": .3, "combo points por minuto": .3, "DPS por fonte": 5, "dano por acerto": 1, "crítico %": 1, "tempo de buff %": 10}
    for bloco, piso in corta.items():
        # quem não usou o golpe entra como zero nas contagens, mas não na média de dano por acerto
        zero = bloco not in ("dano por acerto", "crítico %", "geral")
        def media(ms, k):
            # há logs que não gravam certos buffs: se ele usou o golpe e o buff não aparece, o dado falta, não é zero
            v = [m[bloco].get(k, 0) for m in ms if k in m[bloco] or (zero and not (bloco == "tempo de buff %" and k in m["_usou"]))]
            return st.mean(v) if v else None
        linhas = []
        for k in dict.fromkeys(k for m in eu + todos for k in m[bloco]):
            if not zero and bloco != "geral" and sum(k in m[bloco] for m in todos) < len(todos) / 2:
                continue
            x = media(eu, k)
            v = [y for g in eles if (y := media(g, k)) is not None]
            y = st.mean(v) if v else None
            if max(x or 0, y or 0) >= piso:
                linhas.append((k, x, y))
        if bloco != "geral":
            linhas.sort(key=lambda l: -(l[2] or 0))
        if linhas:
            f = lambda v: "-" if v is None else f"{v:.1f}"
            print(f"## {bloco}\n{'':34}{'ele':>9}{'grupo':>9}")
            for k, x, y in linhas[:22]:
                print(f"{k[:33]:34}{f(x):>9}{f(y):>9}")
            print()
    n = len(todos)
    print("## talentos diferentes (id: ele | quantos do grupo em cada rank)")
    for t in sorted({t for m in todos + eu[:1] for t in m["_talentos"]}):
        meu, c = eu[0]["_talentos"].get(t, 0), collections.Counter(m["_talentos"].get(t, 0) for m in todos)
        if c[meu] < .6 * n:
            print(f"  {t}: {meu} | " + ", ".join(f"{r}: {q}" for r, q in c.most_common()))
    print("\n## equipamento (ele | mais usados no grupo)")
    ni = lambda i: itens.get(i, str(i)) if i else "vazio"
    ne = lambda e: encs.get(e, str(e)) if e else "sem"
    for s, rot in enumerate(SLOTS):
        gs = [m["_gear"][s] for m in todos if s < len(m["_gear"])]
        if rot == "camisa" or not gs or s >= len(eu[0]["_gear"]):
            continue
        meu = eu[0]["_gear"][s]
        ci, ce = collections.Counter(x.get("id") for x in gs), collections.Counter(x.get("permanentEnchant") for x in gs)
        print(f"  {rot}: {ni(meu.get('id'))} | " + ", ".join(f"{ni(i)} {q}" for i, q in ci.most_common(3)))
        if s in ENCANTA:
            print(f"      encantamento: {ne(meu.get('permanentEnchant'))} | " + ", ".join(f"{ne(e)} {q}" for e, q in ce.most_common(3)))
    print("\n## usos com diferença grande (% das lutas)")
    for k in sorted(set().union(*(m["_usou"] for m in todos + eu))):
        x, y = (100 * sum(k in m["_usou"] for m in ms) / len(ms) for ms in (eu, todos))
        if abs(x - y) >= 35:
            print(f"  {k}: ele {x:.0f}%, grupo {y:.0f}%")


if __name__ == "__main__":
    main()

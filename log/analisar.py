#!/usr/bin/env python3
"""Mede os dados baixados por log/baixar.py. Uso: python3 log/analisar.py PASTA [AAAA-MM-DD]

Imprime as medidas de cada kill e do topo. Com uma data, compara com raids/AAAA-MM-DD.json.
"""
import gzip, json, statistics as st, sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
BOSS = {3337: "bandalar", 3338: "gloomlurker", 3339: "battalion", 3340: "sylvestris", 3341: "anara", 3342: "minderel", 3343: "stillwind",
        3344: "decay", 3345: "gharalis", 3346: "kathris", 3347: "council", 3348: "nythus", 3349: "wildking", 3489: "khalith"}


def medir(d, nomes, chefes=()):
    """Medidas de um jogador em uma luta. Horários em segundos desde o início."""
    ini, fim = d["luta"]["startTime"], d["luta"]["endTime"]
    seg = lambda e: (e["timestamp"] - ini) / 1000
    nome = lambda e: nomes.get(e["abilityGameID"], str(e["abilityGameID"])).split(" (Rank")[0]
    golpes = [(seg(e), nome(e), e) for e in d["golpes"] if e["type"] == "cast"]
    dano = [(seg(e), nome(e), e) for e in d["dano"]]
    quando = lambda n: [t for t, x, _ in golpes if x == n]
    dur = (fim - ini) / 1000
    # começo do Execute: o primeiro de uma sequência de 3 em 15 s no boss. Um golpe solto ou em add não conta
    ex = [t for t, n, e in golpes if n == "Execute" and (not chefes or e["targetID"] in chefes)]
    ex = [a for a, c in zip(ex, ex[2:]) if c - a <= 15][:1]
    antes = ex[0] if ex else dur
    # a Rage em cada golpe é a de antes de pagar o custo
    hs = [e["classResources"][0]["amount"] / 10 for t, n, e in golpes if n == "Heroic Strike" and t < antes and e.get("classResources")]
    por_min = lambda *ns: round(sum(1 for t, n, _ in golpes if n in ns and t < antes) / antes * 60, 1)
    wf = [t for t, n, _ in dano if n.startswith("Windfury")]
    marcos = [0, *wf, dur]
    furos = [[int(a), int(b)] for a, b in zip(marcos, marcos[1:]) if b - a > 40]
    ft = lambda a, b: sum(1 for t, n, _ in dano if n.startswith("Flametongue") and a < t < b)
    pocao = [int(t) for t, n, _ in golpes if n in ("Major Frenzy Potion", "Mighty Rage Potion", "Mighty Rage")]
    soma = {}
    for _, n, e in dano:
        soma[n] = soma.get(n, 0) + e.get("amount", 0) + e.get("absorbed", 0)
    total = sum(soma.values()) or 1
    tabela = [e.get("hitType") for _, n, e in dano if n == "Melee"]  # 0 errou, 1 normal, 2 critico, 6 de raspao, 7 esquivou, 8 aparou
    tex = [e.get("hitType") for _, n, e in dano if n == "Execute"]
    pct = lambda lista, x: round(lista.count(x) / len(lista) * 100, 1) if lista else None
    ts = sorted([0, dur] + [t for t, _, _ in golpes] + [t for t, n, _ in dano if n == "Melee"])
    ap = [e["attackPower"] for _, _, e in golpes if e.get("resourceActor") == 1 and e.get("attackPower")]
    extra = {"cleavePorMin": por_min("Cleave"), "ap": round(st.mean(ap)) if ap else None, "criticoBranco": pct(tabela, 2), "erroBranco": pct(tabela, 0),
             "criticoExecute": pct(tex, 2), "paradoPct": round(sum(b - a for a, b in zip(ts, ts[1:]) if b - a > 4) / dur * 100, 1),
             "windfuryPct": round(sum(v for n, v in soma.items() if n.startswith("Windfury")) / total * 100, 1),
             "falhasWF": len(furos), "pocoes": len(pocao), "fontes": {n: v / dur for n, v in soma.items()}}
    return {**extra, "duracao": int(dur), "execute": int(ex[0]) if ex else None, "dps": round(sum(e["amount"] + e.get("absorbed", 0) for _, _, e in dano) / dur),
            "deathWish": [int(t) for t in quando("Death Wish")], "recklessness": [int(t) for t in quando("Recklessness")], "pocao": pocao,
            "semWindfury": furos, "flametongueNoFuro": [ft(a, b) for a, b in furos],
            "hsPorMin": por_min("Heroic Strike"), "rageNoHS": round(st.median(hs)) if hs else None,
            "overpowerRend": por_min("Overpower", "Rend"), "bloodthirst": round(por_min("Bloodthirst") / 10 * 100), "whirlwind": round(por_min("Whirlwind") / 7.5 * 100),
            "itens": [x["id"] for x in (d["equipamento"] or [{}])[0].get("gear", [])]}


def main():
    pasta = Path(sys.argv[1])
    r = json.loads((pasta / "resumo.json").read_text())
    nomes = {a["gameID"]: a["name"] for a in r["masterData"]["abilities"]}
    parse = {}
    for l in r["rankings"]["data"]:
        for papel in l["roles"].values():
            for c in papel["characters"]:
                parse[l["fightID"], c["name"]] = (c["rankPercent"], round(c["amount"]))
    eu = {a["id"]: a["name"] for a in r["masterData"]["actors"]}
    chefes = {a["id"] for a in r["masterData"]["actors"] if a["subType"] == "Boss"}
    salvo = json.loads((RAIZ / f"raids/{sys.argv[2]}.json").read_text())["kills"] if len(sys.argv) > 2 else {}
    for p in sorted(pasta.glob("kill-*.json.gz"), key=lambda p: int(p.name[5:].split(".")[0])):
        d = json.load(gzip.open(p))
        b = BOSS.get(d["luta"]["encounterID"], d["luta"]["name"])
        m = medir(d, nomes, chefes)
        m["parse"], m["dpsRanking"] = parse.get((d["luta"]["id"], eu[d["id"]]), (None, None))
        print(f"\n{b} (fight {d['luta']['id']})", {k: v for k, v in m.items() if k not in ("itens", "fontes")})
        for k, v in salvo.get(b, {}).items():
            if k in m and m[k] != v:
                print(f"   difere em {k}: salvo {v}, API {m[k]}")
    # comparacao por grupo: primeiro por boss, depois a media dos bosses
    MOSTRA = ("dps", "duracao", "ap", "hsPorMin", "cleavePorMin", "rageNoHS", "overpowerRend", "bloodthirst", "whirlwind", "criticoBranco", "erroBranco",
              "criticoExecute", "paradoPct", "windfuryPct", "falhasWF", "pocoes")
    media = lambda ms: {k: round(st.mean(v), 1) for k in MOSTRA if (v := [m[k] for m in ms if m[k] is not None])}
    geral = {}
    for p in sorted(pasta.glob("topo-*.json.gz"), key=lambda p: int(p.name[5:].split(".")[0])):
        n = p.name[5:].split(".")[0]
        por = {}
        if (pasta / f"kill-{n}.json.gz").exists():
            por["voce"] = [medir(json.load(gzip.open(pasta / f"kill-{n}.json.gz")), nomes, chefes)]
        for d in json.load(gzip.open(p)):
            por.setdefault(d.get("grupo", "topo"), []).append(medir(d, {int(k): v for k, v in d["nomes"].items()}, set(d.get("chefes", []))))
        print(f"\nluta {n}")
        for g, ms in por.items():
            geral.setdefault(g, []).append(ms)
            print(f"  {g:9} ({len(ms)})", media(ms))
    print("\nMEDIA DOS BOSSES")
    fonte = lambda g, x: st.mean(st.mean(m["fontes"].get(x, 0) for m in ms) for ms in geral[g])
    for g, lutas in geral.items():
        linhas = [media(ms) for ms in lutas]
        print(f"  {g:9}", {k: round(st.mean(l[k] for l in linhas if k in l), 1) for k in MOSTRA if any(k in l for l in linhas)})
        nomes_f = {x for ms in lutas for m in ms for x in m["fontes"]}
        print("            fontes", dict(sorted(((x, round(fonte(g, x))) for x in nomes_f if fonte(g, x) >= 2), key=lambda y: -y[1])))


if __name__ == "__main__":
    main()

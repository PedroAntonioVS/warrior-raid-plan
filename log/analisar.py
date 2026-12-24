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
    return {"duracao": int(dur), "execute": int(ex[0]) if ex else None, "dps": round(sum(e["amount"] + e.get("absorbed", 0) for _, _, e in dano) / dur),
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
        print(f"\n{b} (fight {d['luta']['id']})", {k: v for k, v in m.items() if k != "itens"})
        for k, v in salvo.get(b, {}).items():
            if k in m and m[k] != v:
                print(f"   difere em {k}: salvo {v}, API {m[k]}")
    for p in sorted(pasta.glob("topo-*.json.gz")):
        ms = [medir(d, {int(k): v for k, v in d["nomes"].items()}) for d in json.load(gzip.open(p))]
        md = lambda k: round(st.mean(x[k] for x in ms if x[k] is not None), 1)
        print(f"\ntopo {p.name}: {len(ms)} jogadores", {k: md(k) for k in ("duracao", "dps", "hsPorMin", "rageNoHS", "overpowerRend", "bloodthirst", "whirlwind")})


if __name__ == "__main__":
    main()

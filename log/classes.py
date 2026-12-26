#!/usr/bin/env python3
"""Mede todos os DPS da raid contra o grupo da mesma spec, para a aba Classes.

Uso: python3 log/classes.py PASTA [--so NOME] [--json raids/AAAA-MM-DD.json]
PASTA vem de um pedido com "dps" em log/pedido.json. Sem --json, só mostra as medidas.
--json grava os números em "classes" e mantém os textos ("fortes" e "melhorar") de quem já estiver lá.
Cada boss tem o mesmo peso, e o jogador só é comparado nos bosses em que o grupo da spec também tem kill.
"""
import argparse, collections, gzip, json, re, statistics as st
from pathlib import Path

ENCANTA = (0, 1, 2, 4, 6, 7, 8, 9, 14, 15, 16)
limpo = lambda n: re.sub(r" \(Rank \d+\)", "", n)


def medir(k):
    seg = (k["luta"]["endTime"] - k["luta"]["startTime"]) / 1000
    m = {b: collections.defaultdict(float) for b in ("DPS por fonte", "golpes por minuto", "tempo ativo %", "crítico %", "buffs %")}
    acertos = collections.defaultdict(lambda: [0, 0])
    for e in (k["dano"] or {}).get("entries", []):
        n = limpo(e["name"])
        m["DPS por fonte"][n] += e["total"] / seg
        if e.get("tickCount") and e.get("uptime"):
            m["tempo ativo %"][n] = max(m["tempo ativo %"][n], min(100, e["uptime"] / seg / 10))
        acertos[n][0] += e.get("critHitCount", 0); acertos[n][1] += e.get("hitCount", 0)
    m["crítico %"].update({n: 100 * c / t for n, (c, t) in acertos.items() if t >= 5})
    for e in (k["golpes"] or {}).get("entries", []):
        m["golpes por minuto"][limpo(e["name"])] += e["total"] * 60 / seg
    for a in (k["buffs"] or {}).get("auras", []):
        n = limpo(a["name"])
        m["buffs %"][n] = max(m["buffs %"][n], min(100, a["totalUptime"] / seg / 10))
    gear = (k["info"] or {}).get("gear") or []
    m["geral"] = {"DPS": sum(m["DPS por fonte"].values()), "duração (s)": seg, "parse": k["parse"] or 0,
                  "peças encantadas": sum(bool(gear[i].get("permanentEnchant")) for i in ENCANTA if i < len(gear)),
                  "item level": st.mean([g["itemLevel"] for i, g in enumerate(gear) if g.get("id") and i not in (3, 18)] or [0])}
    return m


def media(kills, bloco, nome):
    return st.mean(m[bloco].get(nome, 0) for m in kills)


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("pasta", type=Path); a.add_argument("--so"); a.add_argument("--json", type=Path)
    a = a.parse_args()
    d = json.load(gzip.open(a.pasta / "dps.json.gz"))
    grupo, eles = collections.defaultdict(lambda: collections.defaultdict(list)), collections.defaultdict(dict)
    for k in d["grupo"]:
        grupo[k["classe"], k["spec"]][k["fight"]].append(medir(k))
    for k in d["jogadores"]:
        eles[k["nome"], k["classe"], k["spec"]][k["fight"]] = medir(k)
    sai = []
    for (nome, classe, spec), kills in sorted(eles.items(), key=lambda x: -st.mean(m["geral"]["parse"] for m in x[1].values())):
        lutas = [n for n in kills if grupo[classe, spec].get(n)]
        if not lutas or (a.so and a.so.casefold() not in nome.casefold()):
            continue
        ele, topo = [kills[n] for n in lutas], [grupo[classe, spec][n] for n in lutas]
        dele = lambda b, n: media(ele, b, n)
        deles = lambda b, n: st.mean(media(g, b, n) for g in topo)
        print(f"\n===== {nome}, {classe} {spec}: {len(lutas)} kills dele, {sum(map(len, topo))} do grupo")
        for b in ("geral", "DPS por fonte", "golpes por minuto", "tempo ativo %", "crítico %", "buffs %"):
            nomes = dict.fromkeys(n for m in ele + [m for g in topo for m in g] for n in m[b])
            linhas = [(n, dele(b, n), deles(b, n)) for n in nomes]
            piso = {"DPS por fonte": 5, "golpes por minuto": .15, "buffs %": 15}.get(b, 0)
            linhas = [l for l in linhas if max(l[1:]) >= piso]
            if b != "geral":
                linhas.sort(key=lambda l: -max(l[1:]))
            if b == "buffs %":
                linhas = [l for l in linhas if abs(l[1] - l[2]) >= 20]
            print(f"## {b}\n" + "\n".join(f"  {n[:34]:35}{x:8.1f}{y:8.1f}" for n, x, y in linhas[:18]))
        for n in lutas:
            print(f"  luta {n}: {kills[n]['geral']['DPS']:.0f} de DPS, parse {kills[n]['geral']['parse']}, grupo {st.mean(m['geral']['DPS'] for m in grupo[classe, spec][n]):.0f}")
        fontes = sorted(((n, dele("DPS por fonte", n), deles("DPS por fonte", n)) for n in
                         dict.fromkeys(n for m in ele + [m for g in topo for m in g] for n in m["DPS por fonte"])), key=lambda l: -max(l[1:]))
        resto = [sum(l[i] for l in fontes[7:]) for i in (1, 2)]
        sai.append({"nome": nome, "classe": classe, "spec": spec, "kills": len(lutas), "comparadas": sum(map(len, topo)),
                    "parse": round(st.mean(m["geral"]["parse"] for m in ele)), "dps": round(dele("geral", "DPS")), "topo": round(deles("geral", "DPS")),
                    "fontes": [[n, round(x), round(y)] for n, x, y in fontes[:7]] + ([["Outros", *map(round, resto)]] if max(resto) >= 1 else [])})
    if a.json:
        r = json.loads(a.json.read_text())
        antes = {j["nome"]: j for j in r.get("classes", {}).get("jogadores", [])}
        for j in sai:
            j.update({c: antes.get(j["nome"], {}).get(c, []) for c in ("melhorar", "fortes")})
        r["classes"] = {"rotulo": "Parse 90 a 100", "jogadores": sai}
        a.json.write_text(json.dumps(r, ensure_ascii=False, indent=1) + "\n")


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Mede no WoWSims quanto vale cada troca que o grupo do ranking usa, com o gear do jogador tirado do log.

Uso: python3 log/sim/simular.py --sim /caminho/wowsims --perfil fury --kill PASTA/kill-1.json.gz --topo PASTA2 [--talentos TEXTO] [--dur 220]
Testa: hoje, encantamentos mais usados, cada item que 30% ou mais do grupo usa e tudo junto.
Boss parado e buffs padrão do site: compare as diferenças entre as linhas, nunca o DPS com o do log.
Uma linha só vale se a diferença for maior que 2 vezes o erro.
"""
import argparse, collections, copy, gzip, json, subprocess, tempfile
from pathlib import Path

ENCANTA = (0, 1, 2, 4, 6, 7, 8, 9, 14, 15, 16)
SLOTS = {0: "cabeça", 1: "pescoço", 2: "ombro", 4: "peito", 5: "cinto", 6: "calça", 7: "bota", 8: "bracelete", 9: "luva", 14: "capa", 15: "arma 1", 16: "arma 2", 17: "arma 3"}
RAID = {"powerWordFortitude": True, "markOfTheWild": True, "strengthOfEarthTotem": 1, "windfuryTotem": True, "graceOfAirTotem": 1, "leaderOfThePack": True}
W_CONS = {"flaskId": 274274, "foodId": 20452, "mhImbueId": 18262, "ohImbueId": 18262, "extraIds": [10646, 12451, 12460, 5206, 8410, 12217], "elixirIds": [13452], "resourcePotId": 13442}
W_OPT = {"dpsWarrior": {"options": {"classOptions": {"queueDelay": 250, "startingRage": 50, "useBattleShout": True, "defaultStance": "WarriorStanceBerserker", "stanceSnapshot": True}}}}
W_DEB = {"giftOfArthas": True, "exposeArmor": True, "faerieFire": True, "sunderArmor": True, "curseOfRecklessness": True}
R_CONS = {"elixirIds": [13452], "foodId": 250072, "offensivePotId": 250943, "conjuredId": 7676, "mhImbueId": 18262, "ohImbueId": 18262, "mhWeaponImbueId": 8985, "ohWeaponImbueId": 8928}
PERFIS = {  # talentos padrão são os do preset do site
    "fury": dict(classe="ClassWarrior", raca="RaceOrc", spec=W_OPT, cons=W_CONS, deb=W_DEB, raid=RAID, apl="warrior/dps/apls/fury.apl.json", talentos="30303213102-050530035122100231", dist=25),
    "arms": dict(classe="ClassWarrior", raca="RaceOrc", spec=W_OPT, cons={**W_CONS, "ohImbueId": 0}, deb=W_DEB, raid=RAID, apl="warrior/dps/apls/arms.apl.json", talentos="30303213132215201-05050005012-1", dist=25),
    "sub": dict(classe="ClassRogue", raca="RaceHuman", spec={"rogue": {"options": {"classOptions": {}}}}, cons=R_CONS, raid={**RAID, "battleShout": 1},
                deb={"curseOfRecklessness": True, "giftOfArthas": True, "sunderArmor": True, "curseOfElements": True}, apl="rogue/dps/apls/default.apl.json", talentos="005320012-320002-025210231321101151", dist=5),
}


class Sim:
    def __init__(self, pasta, perfil, dur=220, iteracoes=4000):
        self.p, self.pf, self.dur, self.it = Path(pasta), PERFIS[perfil], dur, iteracoes
        self.apl = json.loads((self.p / "wf/ui/specs" / self.pf["apl"]).read_text())
        db = json.loads((self.p / "wf/assets/database/db.json").read_text())
        self.itens = {x["id"]: x for x in db["items"]}
        self.nome = lambda i: self.itens.get(i, {}).get("name", str(i))

    def pedido(self, gear, talentos=None, apl=None, cons=None):
        f = self.pf
        j = {"name": "J", "class": f["classe"], "race": f["raca"], "equipment": {"items": gear}, "talentsString": talentos or f["talentos"], "rotation": apl or self.apl,
             "reactionTimeMs": 150, "distanceFromTarget": f["dist"], "profession1": "Engineering", "buffs": {"greaterBlessingOfKings": True, "greaterBlessingOfMight": 1},
             "consumables": {**f["cons"], **(cons or {})}, **f["spec"]}
        return {"raid": {"parties": [{"players": [j], "buffs": {}}], "buffs": f["raid"], "debuffs": f["deb"]},
                "encounter": {"duration": self.dur, "durationVariation": 20, "executeProportion20": .2, "executeProportion35": .35},
                "simOptions": {"iterations": self.it, "randomSeed": 7}}

    def roda(self, pedidos):
        with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False) as t:
            json.dump(pedidos, t)
        r = subprocess.run([str(self.p / "zsim"), t.name], capture_output=True, text=True, cwd=self.p / "wf")
        Path(t.name).unlink()
        if r.returncode:
            raise SystemExit(r.stderr[-1500:])
        sai = []
        for l in r.stdout.splitlines():
            if l.startswith("{"):
                x = json.loads(l)
                sai.append((x["erro"], 0) if "erro" in x else (x["dps"]["avg"], x["dps"]["stdev"] / self.it ** .5))
        return sai


def gear_do_log(d):
    """Lista na ordem dos slots do log. A camisa fica de fora ao virar pedido."""
    return [{"id": g["id"], **({"enchant": g["permanentEnchant"]} if g.get("permanentEnchant") else {})} if g.get("id") else {} for g in d["equipamento"][0]["gear"]]


limpo = lambda g: [x for i, x in enumerate(g) if i not in (3, 18)]


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("--sim", required=True); a.add_argument("--perfil", choices=PERFIS, required=True); a.add_argument("--kill", required=True)
    a.add_argument("--topo", required=True); a.add_argument("--grupo", default="faixa"); a.add_argument("--talentos"); a.add_argument("--dur", type=int, default=220)
    a = a.parse_args()
    s = Sim(a.sim, a.perfil, a.dur)
    meu = gear_do_log(json.load(gzip.open(a.kill)))
    outros = [gear_do_log(d) for p in Path(a.topo).glob("topo-*.json.gz") for d in json.load(gzip.open(p)) if d["grupo"] == a.grupo]
    casos, enc = [("hoje", meu)], copy.deepcopy(meu)
    conta = lambda i, k: collections.Counter(g[i].get(k) for g in outros if i < len(g) and g[i])
    for i in ENCANTA:
        if i < len(enc) and enc[i]:
            m = [e for e, q in conta(i, "enchant").most_common(1) if e and q >= .4 * len(outros)]
            if m and enc[i].get("enchant") != m[0]:
                enc[i]["enchant"] = m[0]
                um = copy.deepcopy(meu); um[i]["enchant"] = m[0]
                casos.append((f"encantar {SLOTS[i]}", um))
    casos.append(("todos os encantamentos", enc))
    tudo = copy.deepcopy(enc)
    for i, rot in SLOTS.items():
        for n, q in conta(i, "id").most_common(2):
            if i < len(meu) and n and n not in [x.get("id") for x in meu] and q >= .3 * len(outros):
                g = copy.deepcopy(enc); g[i] = {**g[i], "id": n}
                casos.append((f"  + {rot}: {s.nome(n)} ({q} de {len(outros)})", g))
    # anéis e trinkets: a ordem não importa, então conta o par
    for par, rot in (((10, 11), "anel"), ((12, 13), "trinket")):
        c = collections.Counter(x for g in outros for x in {g[i].get("id") for i in par if i < len(g)} if x)
        for n, q in c.most_common(3):
            if q >= .3 * len(outros) and n not in [meu[i].get("id") for i in par]:
                for i in par:
                    g = copy.deepcopy(enc); g[i] = {"id": n}
                    casos.append((f"  + {rot}: {s.nome(n)} no lugar de {s.nome(meu[i].get('id'))} ({q} de {len(outros)})", g))
    r = s.roda([s.pedido(limpo(g), a.talentos) for _, g in casos])
    base = r[0][0]
    ref = next(x[0] for c, x in zip(casos, r) if c[0] == "todos os encantamentos")
    for (n, _), (v, e) in zip(casos, r):
        print(f"{n:78}" + (f"{v:7.0f} ±{e:.1f}  {v - (ref if n.startswith('  +') else base):+6.0f}" if isinstance(v, float) else f" erro: {v[:90]}"))
    # junta os encantamentos com a melhor troca de cada peça que subiu o DPS
    melhor = {}
    for (n, g), (v, e) in zip(casos, r):
        if n.startswith("  +") and isinstance(v, float) and v - ref > 2 * e:
            for i, x in enumerate(g):
                if x != enc[i] and v > melhor.get(i, (0,))[0]:
                    melhor[i] = (v, x)
    usados = set()
    for i, (v, x) in sorted(melhor.items(), key=lambda y: -y[1][0]):
        if x["id"] not in usados:
            tudo[i] = x; usados.add(x["id"])
    v, e = s.roda([s.pedido(limpo(tudo), a.talentos)])[0]
    print(f"{'tudo que subiu, junto':78}{v:7.0f} ±{e:.1f}  {v - base:+6.0f}")


if __name__ == "__main__":
    main()

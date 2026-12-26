#!/usr/bin/env python3
"""Confere os arquivos de raids/ antes de subir. Uso: python3 conferir.py"""
import hashlib, json, re, sys
from pathlib import Path

RAIZ = Path(__file__).parent
guia = (RAIZ / "guia.js").read_text()
BOSSES = set(re.findall(r"^\['([a-z]+)','(?:Hyjal|Barrow|Onyxia)", guia, re.M))
ITENS = set(re.findall(r"'([^']+)':\[\d+,'", guia))
erros, avisos = [], []


def confere(nome, r, ultima):
    e = lambda t: erros.append(f"{nome}: {t}")
    for c in ("data", "zona", "report", "kills"):
        if c not in r:
            e(f"falta {c}")
    if not nome.startswith(r.get("data", "?")):
        e("a data não bate com o nome do arquivo")
    dele = r.get("presente", True)
    for b, k in r.get("kills", {}).items():
        if b not in BOSSES:
            e(f"boss desconhecido: {b}")
        t = k.get("duracao", 0)
        if not 30 <= t <= 1200:
            e(f"{b}: duração {t} em segundos parece errada")
        if dele and not 0 <= k.get("parse", -1) <= 100:
            e(f"{b}: falta o parse, de 0 a 100")
        horas = [k.get("execute") or 0] + [x for c in ("deathWish", "recklessness", "pocao") for x in k.get(c, [])]
        horas += [x for trecho in k.get("semWindfury", []) for x in trecho]
        if any(not 0 <= x <= t + 1 for x in horas):
            e(f"{b}: há horário fora da luta")
        if any(a >= z for a, z in k.get("semWindfury", [])):
            e(f"{b}: trecho sem Windfury invertido")
        if ultima:
            for c in ("dps", "execute", "deathWish", "recklessness", "pocao", "semWindfury"):
                if c not in k:
                    e(f"{b}: falta {c}, usado nas abas Logs e Grupo")
    comp = r.get("comparacao")
    if comp and "texto" not in comp and comp.get("boss") not in r["kills"]:
        e("comparacao precisa de texto ou de um boss que esteja em kills")
    for item in r.get("gear", {}).values():
        if item not in ITENS:
            avisos.append(f"{nome}: {item} não está em guia.js, então aparece sem foto e sem link")
    for j in r.get("classes", {}).get("jogadores", []):
        for c in ("classe", "spec", "parse", "dps", "topo", "kills", "comparadas", "fontes", "melhorar", "fortes"):
            if not j.get(c):
                e(f"classes: falta {c} de {j.get('nome')}")
    if ultima:
        for c in ("pocao", "destaques", "grupo", "gear"):
            if c not in r:
                e(f"falta {c} na última raid")


lista = json.loads((RAIZ / "raids/index.json").read_text())
raids = {n: json.loads((RAIZ / "raids" / n).read_text()) for n in lista}
for solto in {p.name for p in (RAIZ / "raids").glob("*.json")} - {*lista, "index.json"}:
    erros.append(f"{solto} existe, mas não está em raids/index.json")
dele = [n for n in raids if raids[n].get("presente", True)]
ultima = max(dele, key=lambda n: raids[n]["data"])
for n, r in raids.items():
    confere(n, r, n == ultima)
if "claude.ai/" in "".join(p.read_text() for p in RAIZ.rglob("*") if p.suffix in {".html", ".js", ".json", ".md"}):
    erros.append("há um link privado do Claude nos arquivos públicos")
# cada versão do código ganha um endereço próprio, para o navegador não misturar código antigo com dados novos
pagina = RAIZ / "index.html"
antes = depois = pagina.read_text()
for js in ("guia.js", "app.js"):
    marca = hashlib.sha256((RAIZ / js).read_bytes()).hexdigest()[:8]
    depois = re.sub(rf'src="{js}(\?v=\w+)?"', f'src="{js}?v={marca}"', depois)
if depois != antes:
    pagina.write_text(depois)
    avisos.append("index.html atualizado para a versão nova do código: suba este arquivo também")
print("\n".join(["ERRO " + x for x in erros] + ["aviso " + x for x in avisos]) or f"Tudo certo: {len(raids)} raids, última em {raids[ultima]['data']}.")
sys.exit(bool(erros))

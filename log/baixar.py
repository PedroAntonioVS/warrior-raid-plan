#!/usr/bin/env python3
"""Baixa um log do Warcraft Logs (WoW Forever) pela API v2 e grava os dados em uma pasta.

Uso: WCL_ID=... WCL_SEGREDO=... python3 log/baixar.py log/pedido.json SAIDA
A chave vem só do ambiente. Ela nunca é impressa nem gravada.
Sempre grava SAIDA/status.json, com o resultado ou o motivo da falha.
"""
import base64, gzip, json, os, re, sys, time, urllib.error, urllib.parse, urllib.request
from pathlib import Path

BASE = os.environ.get("WCL_BASE", "https://forever.warcraftlogs.com")
ESPERA = float(os.environ.get("WCL_ESPERA", "5"))
AGENTE = "warrior-raid-plan (+https://github.com/PedroAntonioVS/warrior-raid-plan)"
RESERVA = 200  # pontos por hora que ficam sem uso


class Falha(Exception):
    pass


class SemChave(Falha):
    """Ainda não configurado: avisa, mas não conta como erro."""


def pedir(url, corpo, cab):
    """POST com até 3 tentativas para queda de rede e erro do servidor."""
    for vez in range(3):
        try:
            r = urllib.request.Request(url, corpo, {"User-Agent": AGENTE, "Accept": "application/json", **cab})
            with urllib.request.urlopen(r, timeout=90) as resp:
                return json.load(resp)
        except urllib.error.HTTPError as e:
            texto = e.read().decode("utf-8", "replace")[:400]
            if e.code == 429:
                raise Falha("O limite de pontos da hora acabou. Rode de novo em até uma hora.")
            if e.code < 500:
                raise Falha(f"HTTP {e.code} em {urllib.parse.urlsplit(url).path}: {explica(e.code, url, texto)}")
            motivo = f"HTTP {e.code}"
        except (urllib.error.URLError, TimeoutError, ConnectionError, json.JSONDecodeError) as e:
            motivo = type(e).__name__
        time.sleep(ESPERA * (vez + 1))
    raise Falha(f"O Warcraft Logs não respondeu depois de 3 tentativas ({motivo}).")


def explica(codigo, url, texto):
    if url.endswith("/oauth/token"):
        if "invalid_client" not in texto:
            return "o site recusou o pedido de acesso: " + re.sub(r"[^a-z_ ]", "", texto.lower())[:80]
        return "a chave não foi aceita. Confira WCL_ID e WCL_SEGREDO nos Secrets do repositório."
    if codigo == 401 and "limit" in texto.lower():
        return "a chave existe, mas falta ligar os novos limites em https://forever.warcraftlogs.com/profile, na parte Web API."
    if codigo == 403:
        return "o site recusou o acesso deste servidor."
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", texto))[:200] or "sem detalhes"


def chave():
    """Lê a chave do ambiente, tira espaços e aspas colados junto e desfaz a troca entre ID e segredo."""
    limpa = lambda n: os.environ[n].strip().strip("\"'").strip()
    ident, segredo = limpa("WCL_ID"), limpa("WCL_SEGREDO")
    uuid = lambda x: bool(re.fullmatch(r"[0-9a-fA-F]{8}(-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}", x))
    if uuid(segredo) and not uuid(ident):
        ident, segredo = segredo, ident
    # só o formato vai para o status, nunca o valor
    formato = {"id_parece_id": uuid(ident), "segredo_parece_segredo": bool(re.fullmatch(r"[A-Za-z0-9]{40}", segredo)),
               "segredo_parece_id": uuid(segredo), "segredo_parece_chave_v1": bool(re.fullmatch(r"[0-9a-f]{32}", segredo)),
               "id_parece_chave_v1": bool(re.fullmatch(r"[0-9a-f]{32}", ident)), "iguais": ident == segredo}
    return ident, segredo, formato


class Api:
    def __init__(self, ident, segredo):
        basic = base64.b64encode(f"{ident}:{segredo}".encode()).decode()
        r = pedir(BASE + "/oauth/token", b"grant_type=client_credentials",
                  {"Authorization": "Basic " + basic, "Content-Type": "application/x-www-form-urlencoded"})
        self.cab = {"Authorization": "Bearer " + r["access_token"], "Content-Type": "application/json"}
        self.pontos, self.chamadas = {}, 0

    def q(self, corpo, **v):
        tipos = {"code": "String!", "f": "[Int]", "ini": "Float", "fim": "Float", "alvo": "Int", "enc": "Int", "cl": "String", "sp": "String", "pag": "Int"}
        cab = ", ".join(f"${k}: {tipos[k]}" for k in v)
        texto = f"query({cab}) {{ rateLimitData {{ limitPerHour pointsSpentThisHour pointsResetIn databaseLimitPerHour databasePointsSpentThisHour }} {corpo} }}"
        r = pedir(BASE + "/api/v2/client", json.dumps({"query": texto, "variables": v}).encode(), self.cab)
        self.chamadas += 1
        d = r.get("data") or {}
        self.pontos = d.get("rateLimitData") or self.pontos
        if r.get("errors"):
            raise Falha("A API recusou a consulta: " + "; ".join(e.get("message", "?") for e in r["errors"])[:300])
        return d

    def sobra(self):
        p = self.pontos
        return p.get("limitPerHour", 1e9) - p.get("pointsSpentThisHour", 0)

    def report(self, code, corpo, **v):
        r = self.q(f"reportData {{ report(code: $code) {{ {corpo} }} }}", code=code, **v)["reportData"]["report"]
        if not r:
            raise Falha(f"O log {code} não existe ou é privado.")
        return r

    def eventos(self, code, luta, pedidos, alvo):
        """Vários tipos de evento de uma luta em um pedido só. Cada um segue até o seu nextPageTimestamp vir vazio."""
        sai, falta = {k: [] for k in pedidos}, {k: luta["startTime"] for k in pedidos}
        while falta:
            corpo = " ".join(f"{k}: events(fightIDs: $f, startTime: {ini!r}, endTime: $fim, limit: 10000, {pedidos[k]}) {{ data nextPageTimestamp }}"
                             for k, ini in falta.items())
            r = self.report(code, corpo, f=[luta["id"]], fim=luta["endTime"], alvo=alvo)
            for k, ini in list(falta.items()):
                sai[k] += r[k]["data"] or []
                prox = r[k]["nextPageTimestamp"]
                if prox is None:
                    del falta[k]
                elif prox <= ini:
                    raise Falha("A paginação dos eventos não avançou.")
                else:
                    falta[k] = prox
        return sai


FIGHTS = "id name encounterID kill startTime endTime size difficulty fightPercentage friendlyPlayers"


def jogador(atores, nome):
    igual = lambda a: a["name"].casefold().split("-")[0].strip() == nome.casefold().split("-")[0].strip()
    a = [x for x in atores if x["type"] == "Player" and igual(x)]
    if not a:
        raise Falha(f"{nome} não aparece neste log.")
    return a


def do_jogador(api, code, luta, ids):
    """Golpes com Rage, dano, buffs recebidos e equipamento de um jogador em uma luta."""
    eu = next((i for i in ids if i in (luta.get("friendlyPlayers") or [])), ids[0])
    return {"id": eu, **api.eventos(code, luta, {
        "golpes": "dataType: Casts, sourceID: $alvo, includeResources: true",
        "dano": "dataType: DamageDone, sourceID: $alvo, includeResources: true",
        "buffs": "dataType: Buffs, targetID: $alvo",
        "equipamento": "dataType: CombatantInfo, sourceID: $alvo",
    }, eu)}


def grava(p, dado):
    texto = json.dumps(dado, ensure_ascii=False, separators=(",", ":")).encode()
    p.write_bytes(gzip.compress(texto, 9, mtime=0) if p.suffix == ".gz" else texto)


def total_da_spec(api, l, topo):
    """Quantos parses a spec tem no boss. Serve quando ela não é a do jogador: lê do log de quem está no ranking."""
    k = api.q("worldData { encounter(id: $enc) { characterRankings(className: $cl, specName: $sp, metric: dps, page: $pag) } }",
              enc=l["encounterID"], cl=topo["classe"], sp=topo["spec"], pag=1)["worldData"]["encounter"]["characterRankings"]
    for x in ((k or {}).get("rankings") or [])[:4]:
        r = api.report(x["report"]["code"], "rankings(fightIDs: $f, playerMetric: dps)", f=[x["report"]["fightID"]])["rankings"]
        for papel in (y for d in r.get("data", []) for y in d["roles"].values()):
            for c in papel["characters"]:
                if c.get("name") == x["name"] and c.get("spec") == topo["spec"] and c.get("totalParses"):
                    return c["totalParses"]
    return None


def escolher(api, l, topo, total):
    """Quem comparar com a luta l: topo (os primeiros), parecidos (os melhores com duração perto da dele) mediana (parse perto de 50)
    e faixa (espalhados por igual do parse 100 ao 90)."""
    def pagina(n):
        k = api.q("worldData { encounter(id: $enc) { characterRankings(className: $cl, specName: $sp, metric: dps, page: $pag) } }",
                  enc=l["encounterID"], cl=topo["classe"], sp=topo["spec"], pag=n)["worldData"]["encounter"]["characterRankings"]
        return (k or {}).get("rankings") or []
    dur = l["endTime"] - l["startTime"]
    perto = lambda x, folga: abs(x["duration"] / dur - 1) <= folga
    grupos, primeira = {}, []
    if topo.get("quantos") or topo.get("parecidos"):
        primeira = pagina(1)
    if topo.get("quantos"):
        grupos["topo"] = (primeira, int(topo["quantos"]))
    if topo.get("parecidos"):
        lista, n = [x for x in primeira if perto(x, .12)], 2
        while len(lista) < 2 * int(topo["parecidos"]) and n <= 4:
            lista, n = lista + [x for x in pagina(n) if perto(x, .12)], n + 1
        grupos["parecidos"] = (lista, int(topo["parecidos"]))
    if topo.get("mediana") and total:
        n = max(1, round(total / 200))
        lista = pagina(n)
        while not lista and n > 1:  # o ranking pode acabar antes do parse 50
            n = n * 2 // 3
            lista = pagina(n)
        topo.setdefault("paginas", {})[l["id"]] = {"pagina": n, "parsePerto": round(100 - n * 1e4 / total)}
        grupos["mediana"] = ([x for x in lista if perto(x, .25)] or lista, int(topo["mediana"]))
    if topo.get("faixa") and total:
        quer, paginas = int(topo["faixa"]), {1: primeira} if primeira else {}
        def le(n):
            if n not in paginas:
                paginas[n] = pagina(n)
            return paginas[n]
        fim = max(1, -(-round(total * .10) // 100))
        while fim > 1 and not le(fim):  # o ranking da API pode acabar antes do parse 90
            fim -= 1
        ate = min(round(total * .10), (fim - 1) * 100 + len(le(fim)))
        escolhidos, reserva = [], []
        for i in range(quer):
            pos = int(ate * (i + .5) / quer)
            lista, j = le(pos // 100 + 1), pos % 100
            for k, x in enumerate(lista[j:j + 3]):
                (reserva if k else escolhidos).append({**x, "posicao": pos + k + 1, "parse": round(100 - 100 * (pos + k) / total, 1)})
        topo.setdefault("paginas", {}).setdefault(l["id"], {})["faixaAte"] = round(100 - 100 * ate / total, 1)
        grupos["faixa"] = (escolhidos + reserva, quer)
    return grupos


TABELAS = {
    "dano": "dataType: DamageDone, sourceID: {id}", "golpes": "dataType: Casts, sourceID: {id}",
    "buffs": "dataType: Buffs, targetID: {id}",
}


def tabelas(api, code, luta, ids):
    """Tabelas prontas de um ou mais jogadores em uma luta, em um pedido só. Incluem os pets e gastam menos que os eventos."""
    corpo = " ".join(" ".join(f"{k}_{i}: table(fightIDs: $f, {t.format(id=i)})" for k, t in TABELAS.items())
                     + f" info_{i}: events(fightIDs: $f, dataType: CombatantInfo, sourceID: {i}) {{ data }}" for i in ids)
    r = api.report(code, corpo, f=[luta["id"]])
    return {i: {**{k: (r[f"{k}_{i}"] or {}).get("data") for k in TABELAS}, "info": ((r[f"info_{i}"] or {}).get("data") or [None])[0]} for i in ids}


def baixar_dps(api, code, r, kills, pedido, saida, status):
    """Todos os DPS da raid e, para cada spec, jogadores espalhados do parse 100 ao 90 nos mesmos bosses."""
    por_id, eles, grupo, mortes = {l["id"]: l for l in kills}, [], [], {}
    lutas, reserva = pedido.get("fights") or list(por_id), pedido.get("reserva", RESERVA)
    specs = {}  # (luta, classe, spec) -> total de parses
    for x in r["rankings"]["data"]:
        for c in x["roles"]["dps"]["characters"]:
            if x["fightID"] in lutas and c.get("spec") and (not pedido.get("specs") or c["spec"] in pedido["specs"]):
                specs[(x["fightID"], c["class"], c["spec"])] = c.get("totalParses") or 0
                eles.append({"nome": c["name"], "classe": c["class"], "spec": c["spec"], "fight": x["fightID"], "parse": c.get("rankPercent"), "dps": c.get("amount")})
    if pedido.get("jogadores", True):
        for n, l in por_id.items():
            mortes[n] = api.report(code, "m: table(fightIDs: $f, dataType: Deaths)", f=[n])["m"]["data"]
            meus = [e for e in eles if e["fight"] == n]
            for e in meus:
                achados = [a["id"] for a in jogador(r["masterData"]["actors"], e["nome"])]
                e["id"] = next((i for i in achados if i in l["friendlyPlayers"]), achados[0])
            for k in range(0, len(meus), 5):
                t = tabelas(api, code, l, [e["id"] for e in meus[k:k + 5]])
                for e in meus[k:k + 5]:
                    e.update(t[e["id"]], luta=l)
        status["pontosJogadores"] = dict(api.pontos)
    else:
        eles = []
    quer = int(pedido.get("faixa", 3))
    paginas = {}

    def pagina(n, cl, sp, p):
        chave = (n, cl, sp, p)
        if chave not in paginas:
            k = api.q("worldData { encounter(id: $enc) { characterRankings(className: $cl, specName: $sp, metric: dps, page: $pag) } }",
                      enc=por_id[n]["encounterID"], cl=cl, sp=sp, pag=p)["worldData"]["encounter"]["characterRankings"]
            paginas[chave] = (k or {}).get("rankings") or []
        return paginas[chave]

    # do meio da faixa para as pontas: se os pontos acabarem, o que já veio continua equilibrado
    for i in sorted(range(quer), key=lambda i: abs(i + .5 - quer / 2)):
        for (n, cl, sp), total in specs.items():
            if api.sobra() < reserva:
                status["avisos"].append(f"Parei na rodada {i} do grupo, em {sp}, para não estourar o limite da hora.")
                return grava(saida / "dps.json.gz", {"jogadores": eles, "grupo": grupo, "mortes": mortes})
            pos = int(min(total * .10, 2000) * (i + .5) / quer)  # a API só mostra 2.000 posições
            try:
                lista = pagina(n, cl, sp, pos // 100 + 1)[pos % 100:][:3]
            except Falha as e:
                status["avisos"].append(f"{sp}, luta {n}: {e}")
                continue
            for k, x in enumerate(lista):
                try:
                    cod, ft = x["report"]["code"], x["report"]["fightID"]
                    rp = api.report(cod, f"fights(fightIDs: $f) {{ {FIGHTS} }} masterData {{ actors(type: \"Player\") {{ id name type subType }} }}", f=[ft])
                    l, achados = rp["fights"][0], [a["id"] for a in jogador(rp["masterData"]["actors"], x["name"])]
                    eu = next((a for a in achados if a in (l.get("friendlyPlayers") or [])), achados[0])
                    grupo.append({"classe": cl, "spec": sp, "fight": n, "parse": round(100 - 100 * (pos + k) / total, 1), "dps": x["amount"],
                                  "luta": l, **tabelas(api, cod, l, [eu])[eu]})
                    break
                except (Falha, KeyError, IndexError, TypeError) as e:
                    status["avisos"].append(f"Pulei {x.get('name', '?')} ({sp}, luta {n}): {e}")
    grava(saida / "dps.json.gz", {"jogadores": eles, "grupo": grupo, "mortes": mortes})


def baixar(pedido, saida, status):
    code, nome = str(pedido["report"]), str(pedido["jogador"])
    code = (re.search(r"reports/(\w+)", code) or [None, code])[1]
    if not re.fullmatch(r"[A-Za-z0-9]{16}", code):
        raise Falha("O código do log precisa ter 16 letras e números.")
    status["report"] = code
    ident, segredo, status["formato"] = chave()
    api = status["_api"] = Api(ident, segredo)
    del status["formato"]  # só interessa quando a chave é recusada
    r = api.report(code, f"title startTime endTime zone {{ id name }} fights(killType: Encounters) {{ {FIGHTS} }} "
                         "masterData { actors { id name type subType petOwner gameID } abilities { gameID name } }")
    kills = [l for l in r["fights"] if l["kill"]]
    ids = [a["id"] for a in jogador(r["masterData"]["actors"], nome)]
    if kills:
        r["rankings"] = api.report(code, "rankings(fightIDs: $f, playerMetric: dps)", f=[l["id"] for l in kills])["rankings"]
    grava(saida / "resumo.json", r)
    for l in kills if pedido.get("kills", True) else []:
        d = {"luta": l, **do_jogador(api, code, l, ids)}
        d["raid"] = api.report(code, "dano: table(fightIDs: $f, dataType: DamageDone) debuffs: table(fightIDs: $f, dataType: Debuffs, hostilityType: Enemies) "
                                     "mortes: table(fightIDs: $f, dataType: Deaths)", f=[l["id"]])
        grava(saida / f"kill-{l['id']}.json.gz", d)
        status["kills"].append({"fight": l["id"], "boss": l["name"], **{k: len(d[k]) for k in ("golpes", "dano", "buffs", "equipamento")}})
    if pedido.get("dps"):
        baixar_dps(api, code, r, kills, pedido["dps"], saida, status)
    topo = pedido.get("topo") or {}
    totais = {x["fightID"]: c.get("totalParses") for x in (r.get("rankings") or {}).get("data", []) for papel in x["roles"].values()
              for c in papel["characters"] if c.get("name", "").casefold() == nome.casefold()}
    specs = {x["fightID"]: c.get("spec") for x in (r.get("rankings") or {}).get("data", []) for papel in x["roles"].values()
             for c in papel["characters"] if c.get("name", "").casefold() == nome.casefold()}
    por_id = {l["id"]: l for l in kills}
    for l in (por_id[i] for i in topo.get("fights", []) if i in por_id):
        feitos, conta = [], {}
        if topo.get("spec") != specs.get(l["id"]):
            totais[l["id"]] = total_da_spec(api, l, topo)
            if not totais[l["id"]]:
                status["avisos"].append(f"Não achei o total de parses de {topo.get('spec')} em {l['name']}.")
        for grupo, (lista, quer) in escolher(api, l, topo, totais.get(l["id"])).items():
            conta[grupo] = 0
            for x in lista[: quer * 2 + 2]:
                if conta[grupo] == quer:
                    break
                if api.sobra() < RESERVA:
                    status["avisos"].append(f"Parei em {l['name']}, no grupo {grupo}, para não estourar o limite da hora.")
                    break
                try:
                    cod, ft = x["report"]["code"], x["report"]["fightID"]
                    rp = api.report(cod, f"fights(fightIDs: $f) {{ {FIGHTS} }} masterData {{ actors {{ id name type subType }} abilities {{ gameID name }} }}", f=[ft])
                    d = do_jogador(api, cod, rp["fights"][0], [a["id"] for a in jogador(rp["masterData"]["actors"], x["name"])])
                    usadas = {e.get("abilityGameID") for k in ("golpes", "dano", "buffs") for e in d[k]}
                    nomes = {a["gameID"]: a["name"] for a in rp["masterData"].get("abilities") or [] if a["gameID"] in usadas}
                    chefes = [a["id"] for a in rp["masterData"]["actors"] if a.get("subType") == "Boss"]
                    feitos.append({"grupo": grupo, "rank": x, "luta": rp["fights"][0], "nomes": nomes, "chefes": chefes, **d})
                    conta[grupo] += 1
                except (Falha, KeyError, IndexError, TypeError) as e:
                    status["avisos"].append(f"Pulei {x.get('name', '?')} em {l['name']}: {e}")
        grava(saida / f"topo-{l['id']}.json.gz", feitos)
        status["topo"].append({"fight": l["id"], "boss": l["name"], **conta, **topo.get("paginas", {}).get(l["id"], {})})


def main():
    pedido, saida = json.loads(Path(sys.argv[1]).read_text()), Path(sys.argv[2])
    saida.mkdir(parents=True, exist_ok=True)
    status = {"ok": False, "vez": pedido.get("vez"), "kills": [], "topo": [], "avisos": []}
    falta = False
    try:
        if not (os.environ.get("WCL_ID") and os.environ.get("WCL_SEGREDO")):
            falta_qual = " e ".join(n for n in ("WCL_ID", "WCL_SEGREDO") if not os.environ.get(n))
            status["achados"] = os.environ.get("WCL_ACHADOS", "").split()
            raise SemChave(f"Falta guardar {falta_qual} nos Secrets do repositório.")
        baixar(pedido, saida, status)
        status["ok"] = True
    except Falha as e:
        status["erro"], falta = str(e), isinstance(e, SemChave)
    except Exception as e:  # resposta em formato inesperado: diz onde foi, sem despejar o conteúdo
        tb = e.__traceback__
        while tb.tb_next:
            tb = tb.tb_next
        status["erro"] = f"Resposta inesperada ({type(e).__name__} na linha {tb.tb_lineno}: {str(e)[:120]})"
    api = status.pop("_api", None)
    if api:
        status["pontos"], status["chamadas"] = api.pontos, api.chamadas
    (saida / "status.json").write_text(json.dumps(status, ensure_ascii=False, indent=1) + "\n")
    print(json.dumps(status, ensure_ascii=False, indent=1))
    return 0 if status["ok"] or falta else 1


if __name__ == "__main__":
    sys.exit(main())

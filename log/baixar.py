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
        tipos = {"code": "String!", "f": "[Int]", "ini": "Float", "fim": "Float", "alvo": "Int", "enc": "Int", "cl": "String", "sp": "String"}
        cab = ", ".join(f"${k}: {tipos[k]}" for k in v)
        texto = f"query({cab}) {{ rateLimitData {{ limitPerHour pointsSpentThisHour pointsResetIn }} {corpo} }}"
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

    def eventos(self, code, luta, args, **v):
        """Todas as páginas de eventos de uma luta. Só para quando nextPageTimestamp vem vazio."""
        sai, ini = [], luta["startTime"]
        while ini is not None:
            e = self.report(code, f"events(fightIDs: $f, startTime: $ini, endTime: $fim, limit: 10000, {args}) {{ data nextPageTimestamp }}",
                            f=[luta["id"]], ini=ini, fim=luta["endTime"], **v)["events"]
            sai += e["data"] or []
            prox = e["nextPageTimestamp"]
            if prox is not None and prox <= ini:
                raise Falha("A paginação dos eventos não avançou.")
            ini = prox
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
    return {
        "id": eu,
        "golpes": api.eventos(code, luta, "dataType: Casts, sourceID: $alvo, includeResources: true", alvo=eu),
        "dano": api.eventos(code, luta, "dataType: DamageDone, sourceID: $alvo, includeResources: true", alvo=eu),
        "buffs": api.eventos(code, luta, "dataType: Buffs, targetID: $alvo", alvo=eu),
        "equipamento": api.eventos(code, luta, "dataType: CombatantInfo, sourceID: $alvo", alvo=eu),
    }


def grava(p, dado):
    texto = json.dumps(dado, ensure_ascii=False, separators=(",", ":")).encode()
    p.write_bytes(gzip.compress(texto, 9, mtime=0) if p.suffix == ".gz" else texto)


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
    for l in kills:
        d = {"luta": l, **do_jogador(api, code, l, ids)}
        d["raid"] = api.report(code, "dano: table(fightIDs: $f, dataType: DamageDone) debuffs: table(fightIDs: $f, dataType: Debuffs, hostilityType: Enemies) "
                                     "mortes: table(fightIDs: $f, dataType: Deaths)", f=[l["id"]])
        grava(saida / f"kill-{l['id']}.json.gz", d)
        status["kills"].append({"fight": l["id"], "boss": l["name"], **{k: len(d[k]) for k in ("golpes", "dano", "buffs", "equipamento")}})
    topo = pedido.get("topo") or {}
    for l in kills:
        if l["id"] not in topo.get("fights", []):
            continue
        k = api.q("worldData { encounter(id: $enc) { characterRankings(className: $cl, specName: $sp, metric: dps) } }",
                  enc=l["encounterID"], cl=topo["classe"], sp=topo["spec"])["worldData"]["encounter"]["characterRankings"]
        lista, feitos = (k or {}).get("rankings") or [], []
        for x in lista[: int(topo.get("quantos", 8))]:
            if api.sobra() < RESERVA:
                status["avisos"].append(f"Parei no {len(feitos)}º do topo de {l['name']} para não estourar o limite da hora.")
                break
            try:
                rp = api.report(x["report"]["code"], f"fights(fightIDs: $f) {{ {FIGHTS} }} masterData {{ actors(type: \"Player\") {{ id name type }} abilities {{ gameID name }} }}", f=[x["report"]["fightID"]])
                meus = [a["id"] for a in jogador(rp["masterData"]["actors"], x["name"])]
                d = do_jogador(api, x["report"]["code"], rp["fights"][0], meus)
                usadas = {e.get("abilityGameID") for k in ("golpes", "dano", "buffs") for e in d[k]}
                nomes = {a["gameID"]: a["name"] for a in rp["masterData"].get("abilities") or [] if a["gameID"] in usadas}
                feitos.append({"rank": x, "luta": rp["fights"][0], "nomes": nomes, **d})
            except (Falha, KeyError, IndexError, TypeError) as e:
                status["avisos"].append(f"Pulei {x.get('name', '?')} no topo de {l['name']}: {e}")
        grava(saida / f"topo-{l['id']}.json.gz", feitos)
        status["topo"].append({"fight": l["id"], "boss": l["name"], "jogadores": len(feitos)})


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

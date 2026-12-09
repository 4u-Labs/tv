#!/usr/bin/env python3
"""
Builds grounded structured search metadata (js/search-data.js) and
precomputed local semantic embeddings (data/semantic-index.json + .bin)
for TV Retrô using self-hosted static-similarity-mrl-multilingual-v1 (256d INT8).
"""

import hashlib
import json
import os
import re
import unicodedata
import numpy as np

APP_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CATALOG_PATH = os.path.join(APP_DIR, "js", "catalog.js")
CURADORIA_PATH = os.path.join(APP_DIR, "docs", "curadoria-registro.json")
MODEL_DIR = os.path.join(APP_DIR, "models", "static-mrl-multilingual-v1-d256-int8")
DATA_DIR = os.path.join(APP_DIR, "data")
OUT_JS = os.path.join(APP_DIR, "js", "search-data.js")
OUT_JSON = os.path.join(DATA_DIR, "semantic-index.json")
OUT_BIN = os.path.join(DATA_DIR, "semantic-index.bin")


def strip_accents(s: str) -> str:
    return "".join(ch for ch in unicodedata.normalize("NFD", s) if unicodedata.category(ch) != "Mn")


def norm_text(s: str) -> str:
    s = strip_accents(s.lower())
    s = re.sub(r"[^a-z0-9]+", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def load_catalog():
    src = open(CATALOG_PATH, encoding="utf-8").read()
    m = re.search(r"export const VIDEO_META = (\{[\s\S]*?\n\});", src)
    if not m:
        raise RuntimeError("Could not parse VIDEO_META from js/catalog.js")
    video_meta = json.loads(m.group(1))

    # Map video ID -> list of tape IDs (active + reserve)
    tape_blocks = re.findall(
        r"id:\s*'([^']+)'[\s\S]*?videos:\s*\[([\s\S]*?)\](?:,\s*reserveVideos:\s*\[([\s\S]*?)\])?",
        src,
    )
    video_tapes = {}
    for tape_id, active_blk, reserve_blk in tape_blocks:
        if not tape_id.startswith("vhs-"):
            continue
        for vid in re.findall(r"v\('([^']+)'\)", active_blk):
            video_tapes.setdefault(vid, []).append(tape_id)
        if reserve_blk:
            for vid in re.findall(r"v\('([^']+)'\)", reserve_blk):
                video_tapes.setdefault(vid, []).append(tape_id)
    return video_meta, video_tapes


def load_curadoria():
    if not os.path.exists(CURADORIA_PATH):
        return {}
    data = json.load(open(CURADORIA_PATH, encoding="utf-8"))
    return {r["id"]: r for r in data.get("records", []) if "id" in r}


# Canonical entities strictly grounded in catalog content
ENTITIES = {
    "ent-ayrton-senna": {
        "id": "ent-ayrton-senna",
        "labelPt": "Ayrton Senna",
        "labelEn": "Ayrton Senna",
        "type": "person",
        "aliases": ["ayrton senna", "senna", "ayrton"],
        "contextPt": "Piloto brasileiro de Fórmula 1",
        "contextEn": "Brazilian Formula 1 driver",
    },
    "ent-lula-politica": {
        "id": "ent-lula-politica",
        "labelPt": "Lula (política)",
        "labelEn": "Lula (politics)",
        "type": "person",
        "aliases": ["lula", "luiz inacio lula da silva", "presidente lula", "ex-presidente lula"],
        "contextPt": "Política brasileira • ex-presidente e presidente",
        "contextEn": "Brazilian politics • President Lula",
    },
    "ent-zoio-de-lula": {
        "id": "ent-zoio-de-lula",
        "labelPt": "Zóio de Lula (música)",
        "labelEn": "Zóio de Lula (music)",
        "type": "music",
        "aliases": ["zoio de lula", "charlie brown jr", "lula"],
        "contextPt": "Música • Charlie Brown Jr.",
        "contextEn": "Music • Charlie Brown Jr.",
    },
    "ent-silvio-santos": {
        "id": "ent-silvio-santos",
        "labelPt": "Silvio Santos",
        "labelEn": "Silvio Santos",
        "type": "person",
        "aliases": ["silvio santos", "sbt", "senor abravanel"],
        "contextPt": "Apresentador de TV e fundador do SBT",
        "contextEn": "Brazilian TV host & SBT founder",
    },
    "ent-chaves": {
        "id": "ent-chaves",
        "labelPt": "Chaves (Chespirito)",
        "labelEn": "Chaves / El Chavo del Ocho",
        "type": "program",
        "aliases": ["chaves", "chespirito", "el chavo", "vila do chaves"],
        "contextPt": "Série de comédia mexicana (SBT)",
        "contextEn": "Classic Mexican comedy series",
    },
    "ent-roque-santeiro": {
        "id": "ent-roque-santeiro",
        "labelPt": "Roque Santeiro",
        "labelEn": "Roque Santeiro",
        "type": "program",
        "aliases": ["roque santeiro", "sinhozinho malta", "viuva porcina"],
        "contextPt": "Novela clássica da TV Globo (1985)",
        "contextEn": "Classic 1985 Brazilian soap opera",
    },
    "ent-chacrinha": {
        "id": "ent-chacrinha",
        "labelPt": "Cassino do Chacrinha",
        "labelEn": "Cassino do Chacrinha",
        "type": "program",
        "aliases": ["chacrinha", "cassino do chacrinha", "velho guerreiro", "abelardo barbosa"],
        "contextPt": "Programa de auditório • apresentador Chacrinha",
        "contextEn": "Classic Brazilian variety TV show",
    },
    "ent-ovelha-dolly": {
        "id": "ent-ovelha-dolly",
        "labelPt": "Ovelha Dolly (ciência)",
        "labelEn": "Dolly the Sheep (science)",
        "type": "topic",
        "aliases": ["ovelha dolly", "dolly", "clonagem"],
        "contextPt": "Ciência • 1º mamífero clonado",
        "contextEn": "Science • First cloned mammal",
    },
    "ent-dolly-guarana": {
        "id": "ent-dolly-guarana",
        "labelPt": "Dolly Guaraná (comercial)",
        "labelEn": "Dolly Guaraná (commercial)",
        "type": "brand",
        "aliases": ["dolly guarana", "dollynho", "dolly"],
        "contextPt": "Comercial de refrigerante",
        "contextEn": "Brazilian soda commercial",
    },
    "ent-bolsonaro": {
        "id": "ent-bolsonaro",
        "labelPt": "Jair Bolsonaro",
        "labelEn": "Jair Bolsonaro",
        "type": "person",
        "aliases": ["bolsonaro", "jair bolsonaro"],
        "contextPt": "Política brasileira",
        "contextEn": "Brazilian politics",
    },
    "ent-trump": {
        "id": "ent-trump",
        "labelPt": "Donald Trump",
        "labelEn": "Donald Trump",
        "type": "person",
        "aliases": ["trump", "donald trump"],
        "contextPt": "Política internacional (EUA)",
        "contextEn": "US politics",
    },
    "ent-kennedy": {
        "id": "ent-kennedy",
        "labelPt": "John F. Kennedy (JFK)",
        "labelEn": "John F. Kennedy (JFK)",
        "type": "person",
        "aliases": ["kennedy", "john f kennedy", "jfk"],
        "contextPt": "História e política dos EUA",
        "contextEn": "US history & politics",
    },
    "ent-alan-turing": {
        "id": "ent-alan-turing",
        "labelPt": "Alan Turing / IA",
        "labelEn": "Alan Turing / AI",
        "type": "person",
        "aliases": ["alan turing", "turing", "inteligencia artificial", "ia", "alphago", "deep blue"],
        "contextPt": "Computação e Inteligência Artificial",
        "contextEn": "Computing & Artificial Intelligence",
    },
    "ent-apollo-11": {
        "id": "ent-apollo-11",
        "labelPt": "Apollo 11 / Lua",
        "labelEn": "Apollo 11 / Moon",
        "type": "topic",
        "aliases": ["apollo 11", "neil armstrong", "lua", "caminhada na lua"],
        "contextPt": "Exploração espacial (1969)",
        "contextEn": "Space exploration (1969)",
    },
    "ent-apple-jobs": {
        "id": "ent-apple-jobs",
        "labelPt": "Steve Jobs / Apple",
        "labelEn": "Steve Jobs / Apple",
        "type": "person",
        "aliases": ["steve jobs", "apple", "iphone", "macbook air"],
        "contextPt": "Tecnologia e lançamentos Apple",
        "contextEn": "Technology & Apple keynotes",
    },
    "ent-tesla-musk": {
        "id": "ent-tesla-musk",
        "labelPt": "Elon Musk / Tesla",
        "labelEn": "Elon Musk / Tesla",
        "type": "person",
        "aliases": ["elon musk", "tesla", "cybertruck", "cyber truck", "roadster"],
        "contextPt": "Tecnologia e veículos elétricos",
        "contextEn": "Technology & electric vehicles",
    },
    "ent-mtv-brasil": {
        "id": "ent-mtv-brasil",
        "labelPt": "MTV Brasil (VJs)",
        "labelEn": "MTV Brasil (VJs)",
        "type": "program",
        "aliases": ["mtv brasil", "mtv", "joao gordo", "marina person", "cazé", "thunderbird"],
        "contextPt": "Música, VJs e TV jovem dos anos 90/2000",
        "contextEn": "Brazilian music TV & VJs",
    },
    "ent-faustao": {
        "id": "ent-faustao",
        "labelPt": "Domingão do Faustão",
        "labelEn": "Domingão do Faustão",
        "type": "program",
        "aliases": ["faustao", "fausto silva", "domingao do faustao"],
        "contextPt": "Programa de auditório da TV Globo",
        "contextEn": "Brazilian Sunday TV show",
    },
    "ent-xuxa": {
        "id": "ent-xuxa",
        "labelPt": "Xuxa",
        "labelEn": "Xuxa",
        "type": "person",
        "aliases": ["xuxa", "xou da xuxa", "xuxa meneghel"],
        "contextPt": "Programa infantil e cultura pop brasileira",
        "contextEn": "Brazilian children's TV icon",
    },
    "ent-trapalhoes": {
        "id": "ent-trapalhoes",
        "labelPt": "Os Trapalhões",
        "labelEn": "Os Trapalhões",
        "type": "program",
        "aliases": ["trapalhoes", "os trapalhoes", "didi", "mussum", "zacarias", "dede"],
        "contextPt": "Humor clássico brasileiro",
        "contextEn": "Classic Brazilian comedy group",
    },
    "ent-gisele": {
        "id": "ent-gisele",
        "labelPt": "Gisele Bündchen",
        "labelEn": "Gisele Bündchen",
        "type": "person",
        "aliases": ["gisele bundchen", "gisele", "supermodelos"],
        "contextPt": "Moda e cultura pop",
        "contextEn": "Fashion & pop culture",
    },
    "ent-pele": {
        "id": "ent-pele",
        "labelPt": "Pelé",
        "labelEn": "Pelé",
        "type": "person",
        "aliases": ["pele", "edson arantes", "rei pele"],
        "contextPt": "Futebol brasileiro",
        "contextEn": "Brazilian football legend",
    },
    "ent-michael-jackson": {
        "id": "ent-michael-jackson",
        "labelPt": "Michael Jackson",
        "labelEn": "Michael Jackson",
        "type": "person",
        "aliases": ["michael jackson", "thriller"],
        "contextPt": "Música pop internacional",
        "contextEn": "International pop music",
    },
    "ent-mamonas": {
        "id": "ent-mamonas",
        "labelPt": "Mamonas Assassinas",
        "labelEn": "Mamonas Assassinas",
        "type": "music",
        "aliases": ["mamonas assassinas", "mamonas"],
        "contextPt": "Banda brasileira de rock/humor (anos 90)",
        "contextEn": "90s Brazilian rock/comedy band",
    },
    "ent-legiao-urbana": {
        "id": "ent-legiao-urbana",
        "labelPt": "Legião Urbana / Renato Russo",
        "labelEn": "Legião Urbana / Renato Russo",
        "type": "music",
        "aliases": ["legiao urbana", "renato russo"],
        "contextPt": "Rock brasileiro (anos 80/90)",
        "contextEn": "Brazilian rock (80s/90s)",
    },
    "ent-nirvana": {
        "id": "ent-nirvana",
        "labelPt": "Nirvana",
        "labelEn": "Nirvana",
        "type": "music",
        "aliases": ["nirvana", "kurt cobain"],
        "contextPt": "Rock / grunge (anos 90)",
        "contextEn": "90s grunge rock",
    },
}

AMBIGUOUS_TERMS = {
    "lula": [
        {"entityId": "ent-lula-politica", "labelPt": "Lula — política", "labelEn": "Lula — politics"},
        {"entityId": "ent-zoio-de-lula", "labelPt": "Zóio de Lula — música", "labelEn": "Zóio de Lula — music"},
    ],
    "dolly": [
        {"entityId": "ent-ovelha-dolly", "labelPt": "Ovelha Dolly — ciência", "labelEn": "Dolly the Sheep — science"},
        {"entityId": "ent-dolly-guarana", "labelPt": "Dolly Guaraná — comercial", "labelEn": "Dolly Guaraná — commercial"},
    ],
}

QUERY_ALIASES = {
    "airton": "ayrton",
    "sena": "senna",
    "lulla": "lula",
    "silvo": "silvio",
    "roqui": "roque",
    "poltica": "politica",
    "artifical": "artificial",
    "inteligencia": "inteligencia",
    "gerry": "jerry",
    "tamy": "thammy",
    "kenedy": "kennedy",
    "xaves": "chaves",
    "xacrinha": "chacrinha",
    "saude": "saude",
    "formulas": "formula",
    "f1": "formula 1",
    "ia": "inteligencia artificial",
    "ai": "artificial intelligence",
    "cibertruck": "cybertruck",
    "macbook": "macbook air",
}


def classify_video(vid: str, meta: dict, tape_ids: list[str], cur_rec: dict | None):
    title = meta.get("title", "")
    tags = meta.get("tags", "")
    kind = meta.get("kind", "")
    low = norm_text(f"{title} {tags}")
    title_low = norm_text(title)

    entity_ids = []
    subjects = []
    summary_parts_pt = []
    summary_parts_en = []

    # --- Strict Entity Assignment (grounded in actual title/tags/ID) ---
    if re.search(r"\bayrton senna\b|\bsenna\b", low):
        entity_ids.append("ent-ayrton-senna")
        subjects.extend(["automobilismo", "fórmula 1", "esporte"])
        summary_parts_pt.append("Piloto brasileiro Ayrton Senna, Fórmula 1 e automobilismo")
        summary_parts_en.append("Brazilian Formula 1 driver Ayrton Senna and motorsport")

    if vid == "HzbOhR_b0XM":
        entity_ids.append("ent-zoio-de-lula")
        subjects.extend(["música", "rock nacional"])
        summary_parts_pt.append("Música 'Zóio de Lula' da banda Charlie Brown Jr.")
        summary_parts_en.append("Song 'Zóio de Lula' by Brazilian rock band Charlie Brown Jr.")
    elif re.search(r"\blula\b|\bluiz inacio\b", low) and "celula" not in title_low:
        entity_ids.append("ent-lula-politica")
        subjects.extend(["política", "governo", "história do brasil"])
        summary_parts_pt.append("Política brasileira: Luiz Inácio Lula da Silva")
        summary_parts_en.append("Brazilian politics: President Luiz Inácio Lula da Silva")

    if re.search(r"\bsilvio santos\b", low):
        entity_ids.append("ent-silvio-santos")
        subjects.extend(["televisão", "auditório", "sbt"])
        summary_parts_pt.append("Apresentador Silvio Santos e história do SBT")
        summary_parts_en.append("TV host Silvio Santos and SBT television history")

    if re.search(r"\bchaves\b|\bchespirito\b", low) and kind in ("humor", "tv", "retrospectiva", "programa"):
        entity_ids.append("ent-chaves")
        subjects.extend(["humor", "comédia", "televisão"])
        summary_parts_pt.append("Série de comédia mexicana Chaves (Chespirito), exibida no SBT")
        summary_parts_en.append("Classic Mexican comedy series Chaves (El Chavo del Ocho)")

    if "roque santeiro" in low:
        entity_ids.append("ent-roque-santeiro")
        subjects.extend(["novela", "teledramaturgia", "televisão"])
        summary_parts_pt.append("Novela Roque Santeiro (TV Globo, 1985)")
        summary_parts_en.append("Brazilian soap opera Roque Santeiro (1985)")

    if "chacrinha" in low:
        entity_ids.append("ent-chacrinha")
        subjects.extend(["auditório", "televisão", "música"])
        summary_parts_pt.append("Programa de auditório Cassino do Chacrinha na TV Globo")
        summary_parts_en.append("Variety TV show Cassino do Chacrinha")

    if "ovelha dolly" in low or "dolly the sheep" in low:
        entity_ids.append("ent-ovelha-dolly")
        subjects.extend(["ciência", "clonagem", "genética", "biologia", "medicina"])
        summary_parts_pt.append("Clonagem animal em laboratório: Ovelha Dolly a partir de célula adulta")
        summary_parts_en.append("Animal cloning in laboratory: Dolly the Sheep from adult somatic cell")
    elif "dolly guarana" in low or "dollynho" in low:
        entity_ids.append("ent-dolly-guarana")
        subjects.extend(["comercial", "propaganda", "refrigerante"])
        summary_parts_pt.append("Comercial clássico do refrigerante Dolly Guaraná")
        summary_parts_en.append("Dolly Guaraná soda commercial")

    if "bolsonaro" in low:
        entity_ids.append("ent-bolsonaro")
        subjects.extend(["política", "eleições", "história do brasil"])
        summary_parts_pt.append("Política brasileira: Jair Bolsonaro")
        summary_parts_en.append("Brazilian politics: Jair Bolsonaro")

    if "trump" in low:
        entity_ids.append("ent-trump")
        subjects.extend(["política", "estados unidos", "eleições"])
        summary_parts_pt.append("Política dos Estados Unidos: Donald Trump")
        summary_parts_en.append("US politics: Donald Trump")

    if "kennedy" in low or "jfk" in low:
        entity_ids.append("ent-kennedy")
        subjects.extend(["política", "história", "estados unidos"])
        summary_parts_pt.append("História política dos EUA: presidente John F. Kennedy")
        summary_parts_en.append("US political history: President John F. Kennedy")

    if re.search(r"\binteligencia artificial\b|\bartificial intelligence\b|\balan turing\b|\balphago\b|\bdeep blue\b", low):
        entity_ids.append("ent-alan-turing")
        subjects.extend(["inteligência artificial", "computação", "tecnologia", "ciência"])
        summary_parts_pt.append("Inteligência artificial, computação e marcos tecnológicos")
        summary_parts_en.append("Artificial intelligence, computing and tech milestones")

    if "apollo 11" in low or "caminhada humana na lua" in low or "first moonwalk" in low:
        entity_ids.append("ent-apollo-11")
        subjects.extend(["espaço", "astronomia", "ciência", "história"])
        summary_parts_pt.append("Missão Apollo 11 e primeiro homem a caminhar na Lua (1969)")
        summary_parts_en.append("Apollo 11 mission and first human walk on the Moon (1969)")

    if re.search(r"\bsteve jobs\b|\bmacbook air\b|\biphone\b", low):
        entity_ids.append("ent-apple-jobs")
        subjects.extend(["tecnologia", "computação", "inovação"])
        summary_parts_pt.append("Tecnologia Apple e apresentações de Steve Jobs")
        summary_parts_en.append("Apple technology and Steve Jobs keynotes")

    if re.search(r"\belon musk\b|\btesla\b|\bcybertruck\b|\broadster\b", low):
        entity_ids.append("ent-tesla-musk")
        subjects.extend(["tecnologia", "automobilismo", "veículos elétricos"])
        summary_parts_pt.append("Veículos elétricos Tesla e apresentações de Elon Musk")
        summary_parts_en.append("Tesla electric vehicles and Elon Musk demonstrations")

    if "mtv" in low or "joao gordo" in low or "marina person" in low:
        entity_ids.append("ent-mtv-brasil")
        subjects.extend(["música", "televisão", "cultura jovem"])
        summary_parts_pt.append("MTV Brasil, VJs e música jovem dos anos 90 e 2000")
        summary_parts_en.append("MTV Brasil VJs and youth music culture")

    if "faustao" in low or "fausto silva" in low:
        entity_ids.append("ent-faustao")
        subjects.extend(["auditório", "televisão", "entretenimento"])

    if "xuxa" in low:
        entity_ids.append("ent-xuxa")
        subjects.extend(["televisão", "infantil", "música"])

    if "trapalhoes" in low:
        entity_ids.append("ent-trapalhoes")
        subjects.extend(["humor", "comédia", "televisão"])

    if "gisele" in low:
        entity_ids.append("ent-gisele")
        subjects.extend(["moda", "cultura pop"])

    if re.search(r"\bpele\b", low):
        entity_ids.append("ent-pele")
        subjects.extend(["futebol", "esporte"])

    if "michael jackson" in low:
        entity_ids.append("ent-michael-jackson")
        subjects.extend(["música", "pop"])

    if "mamonas" in low:
        entity_ids.append("ent-mamonas")
        subjects.extend(["música", "humor", "rock nacional"])

    if "legiao urbana" in low or "renato russo" in low:
        entity_ids.append("ent-legiao-urbana")
        subjects.extend(["música", "rock nacional"])

    if "nirvana" in low:
        entity_ids.append("ent-nirvana")
        subjects.extend(["música", "rock", "grunge"])

    # --- Strict Subject Classification (ONLY from actual video content, NOT Tape 8 name) ---
    # Politics: only when video title/tags genuinely refer to politics, elections, constitution, presidents, congress, etc.
    political_pat = (
        r"\b(politica|presidente|presidencial|eleic|urna eletronica|constituicao|diretas ja|"
        r"anistia|impeachment|senado|congresso nacional|ditadura|collor|lula|bolsonaro|trump|"
        r"kennedy|tancredo|plano real|lava jato|mensalao|petrobras|guerra fria|uniao sovietica|"
        r"muro de berlim|torres gemeas|atentado|datena|debate)\b"
    )
    if re.search(political_pat, low) and vid != "HzbOhR_b0XM":
        subjects.append("política")
        if "economia" in low or "plano real" in low or "industrializacao" in low:
            subjects.append("economia")

    if re.search(r"\b(industrializacao|economia|superpotencia economica|plano real|inflacao|bamerindus)\b", low):
        subjects.extend(["economia", "indústria"])

    if re.search(r"\b(vacina|variola|sus|saude|medicina|bebe de proveta|transplante|coracao artificial|butantan|aids|ze gotinha|clonagem|celula)\b", low):
        subjects.extend(["medicina", "saúde", "ciência"])

    if re.search(r"\b(formula 1|\bf1\b|piloto|automobilismo|gp do brasil|interlagos|senna|piquet|fittipaldi)\b", low):
        subjects.extend(["automobilismo", "esporte"])

    if re.search(r"\b(futebol|copa do mundo|olimpiad|ufc|boxe|tyson|anderson silva|bolt|atletismo|maracanazo|basquete|tenis)\b", low):
        subjects.append("esporte")

    if re.search(r"\b(computador|microcomputador|internet|tecnologia|tk 85|nokia|celular|fita vhs|videocassete|macbook|iphone|bug do milenio|y2k)\b", low):
        subjects.extend(["tecnologia", "computação"])

    if re.search(r"\b(espaco|astronauta|lua|apollo|challenger|voyager|carl sagan|iss|foguete|alcantara|eclipse|santos dumont)\b", low):
        subjects.extend(["espaço", "ciência"])

    if re.search(r"\b(nuclear|radioativo|chernobyl|cesio 137|hiroshima)\b", low):
        subjects.extend(["energia nuclear", "história", "ciência"])

    # Kind-based grounded subjects (never guessing politics from tape label)
    kind_subjects = {
        "comercial": ["comercial", "propaganda"],
        "clipe": ["música"],
        "humor": ["humor"],
        "novela": ["novela", "televisão"],
        "trailer": ["cinema", "filme"],
        "esporte": ["esporte"],
        "ciencia": ["ciência"],
        "reportagem": ["jornalismo"],
        "retrospectiva": ["história"],
    }
    subjects.extend(kind_subjects.get(kind, []))

    # Deduplicate preserving order
    entity_ids = list(dict.fromkeys(entity_ids))
    subjects = list(dict.fromkeys(subjects))

    if not summary_parts_pt:
        # Grounded editorial context strictly from title + kind + decade
        decade = meta.get("decade", "")
        cur_subj = cur_rec.get("subject", "") if cur_rec else ""
        parts = [title]
        if cur_subj and cur_subj not in title.lower():
            parts.append(cur_subj)
        if decade:
            parts.append(f"década {decade}")
        summary_pt = " — ".join(parts)
        summary_en = title
    else:
        summary_pt = ". ".join(dict.fromkeys(summary_parts_pt))
        summary_en = ". ".join(dict.fromkeys(summary_parts_en)) if summary_parts_en else summary_pt

    return {
        "entityIds": entity_ids,
        "subjects": subjects,
        "summary": summary_pt,
        "summaryEn": summary_en,
    }


def load_model():
    vocab_path = os.path.join(MODEL_DIR, "vocab.txt")
    vocab = {}
    with open(vocab_path, encoding="utf-8") as f:
        for idx, line in enumerate(f):
            vocab[line.rstrip("\n")] = idx
    scales = np.fromfile(os.path.join(MODEL_DIR, "scales.f32"), dtype=np.float32)
    emb_q = np.fromfile(os.path.join(MODEL_DIR, "embeddings.int8"), dtype=np.int8).reshape(scales.size, 256)
    manifest = json.load(open(os.path.join(MODEL_DIR, "model-manifest.json"), encoding="utf-8"))
    return vocab, scales, emb_q, manifest


def wordpiece_tokenize(text: str, vocab: dict, unk_id: int) -> list[int]:
    # Exact BertNormalizer(lowercase=True, strip_accents=True)
    text = strip_accents(text.lower())
    basic = []
    buf = []
    for ch in text:
        cat = unicodedata.category(ch)
        if ch.isspace() or cat.startswith("C"):
            if buf:
                basic.append("".join(buf))
                buf = []
        elif cat.startswith("P") or cat.startswith("S"):
            if buf:
                basic.append("".join(buf))
                buf = []
            basic.append(ch)
        else:
            buf.append(ch)
    if buf:
        basic.append("".join(buf))

    ids = []
    for tok in basic:
        if len(tok) > 100:
            ids.append(unk_id)
            continue
        start, sub_ids, bad = 0, [], False
        while start < len(tok):
            end, cur = len(tok), None
            while start < end:
                sub = ("##" if start > 0 else "") + tok[start:end]
                if sub in vocab:
                    cur = vocab[sub]
                    break
                end -= 1
            if cur is None:
                bad = True
                break
            sub_ids.append(cur)
            start = end
        ids.extend([unk_id] if bad else sub_ids)
    return ids


def encode_text(text: str, vocab: dict, scales: np.ndarray, emb_q: np.ndarray, unk_id: int) -> np.ndarray:
    ids = wordpiece_tokenize(text, vocab, unk_id)
    if not ids:
        return np.zeros(256, dtype=np.float32)
    vecs = emb_q[ids].astype(np.float32) * scales[ids, None]
    mean = vecs.mean(axis=0)
    norm = float(np.linalg.norm(mean))
    return mean / norm if norm > 1e-12 else mean


def main():
    os.makedirs(DATA_DIR, exist_ok=True)
    video_meta, video_tapes = load_catalog()
    curadoria = load_curadoria()
    vocab, scales, emb_q, model_manifest = load_model()
    unk_id = model_manifest["unkTokenId"]

    enrichment = {}
    ordered_ids = list(video_meta.keys())
    vectors_f32 = []

    for vid in ordered_ids:
        meta = video_meta[vid]
        info = classify_video(vid, meta, video_tapes.get(vid, []), curadoria.get(vid))
        enrichment[vid] = info

        # Prepare text representation for semantic embedding
        entity_labels = " ".join(ENTITIES[eid]["labelPt"] for eid in info["entityIds"] if eid in ENTITIES)
        subjects_txt = " ".join(info["subjects"])
        doc = f"{meta['title']}. {meta.get('tags', '')}. {entity_labels}. {subjects_txt}. {info['summary']}"
        vec = encode_text(doc, vocab, scales, emb_q, unk_id)
        vectors_f32.append(vec)

    mat_f32 = np.vstack(vectors_f32).astype(np.float32)
    # Quantize catalog vectors to int8 + per-row float32 scale for compact storage (~138 KB)
    row_max = np.max(np.abs(mat_f32), axis=1)
    row_scales = np.where(row_max > 1e-12, row_max / 127.0, 1.0).astype(np.float32)
    mat_int8 = np.clip(np.round(mat_f32 / row_scales[:, None]), -127, 127).astype(np.int8)

    # Canonical catalog hash over ordered IDs + titles + enrichment
    hash_payload = json.dumps(
        {
            "ids": ordered_ids,
            "titles": [video_meta[vid]["title"] for vid in ordered_ids],
            "enrichment": enrichment,
            "modelId": model_manifest["modelId"],
            "modelVariant": model_manifest["modelVariant"],
            "modelVersion": model_manifest["modelVersion"],
            "tokenizer": model_manifest["tokenizer"],
            "dim": model_manifest["dim"],
        },
        ensure_ascii=False,
        sort_keys=True,
    ).encode("utf-8")
    catalog_hash = hashlib.sha256(hash_payload).hexdigest()[:16]

    # Write binary file: first N * 256 int8, then N float32 scales
    with open(OUT_BIN, "wb") as f:
        f.write(mat_int8.tobytes())
        f.write(row_scales.tobytes())

    index_manifest = {
        "schemaVersion": 1,
        "catalogVersion": "2.5.0",
        "catalogHash": catalog_hash,
        "modelId": model_manifest["modelId"],
        "modelVariant": model_manifest["modelVariant"],
        "modelVersion": model_manifest["modelVersion"],
        "tokenizer": model_manifest["tokenizer"],
        "dim": model_manifest["dim"],
        "quantization": "int8-per-row-absmax-scales-f32",
        "videoCount": len(ordered_ids),
        "ids": ordered_ids,
        "binFile": "semantic-index.bin",
        "binBytes": os.path.getsize(OUT_BIN),
    }
    with open(OUT_JSON, "w", encoding="utf-8") as f:
        json.dump(index_manifest, f, ensure_ascii=False)

    # Write js/search-data.js
    js_content = (
        "// Auto-generated by scripts/build-search-index.py — grounded catalog enrichment\n"
        f"export const SEARCH_INDEX_HASH = {json.dumps(catalog_hash)};\n\n"
        f"export const SEARCH_ENTITIES = {json.dumps(ENTITIES, ensure_ascii=False, indent=2)};\n\n"
        f"export const AMBIGUOUS_TERMS = {json.dumps(AMBIGUOUS_TERMS, ensure_ascii=False, indent=2)};\n\n"
        f"export const QUERY_ALIASES = {json.dumps(QUERY_ALIASES, ensure_ascii=False, indent=2)};\n\n"
        f"export const VIDEO_ENRICHMENT = {json.dumps(enrichment, ensure_ascii=False, indent=2)};\n"
    )
    with open(OUT_JS, "w", encoding="utf-8") as f:
        f.write(js_content)

    print(f"Built search index for {len(ordered_ids)} videos (hash={catalog_hash})")
    print(f"  {OUT_JS}: {os.path.getsize(OUT_JS)} bytes")
    print(f"  {OUT_JSON}: {os.path.getsize(OUT_JSON)} bytes")
    print(f"  {OUT_BIN}: {os.path.getsize(OUT_BIN)} bytes")


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""
Generates static indexable catalog pages (acervo.html + fitas/*.html)
and sitemap.xml for TV Retrô from js/catalog.js and js/search-data.js.
"""

import html
import json
import os
import re

APP_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CATALOG_PATH = os.path.join(APP_DIR, "js", "catalog.js")
SEARCH_DATA_PATH = os.path.join(APP_DIR, "js", "search-data.js")
FITAS_DIR = os.path.join(APP_DIR, "fitas")
ACERVO_PATH = os.path.join(APP_DIR, "acervo.html")
SITEMAP_PATH = os.path.join(APP_DIR, "sitemap.xml")

BASE_URL = "https://4u.ia.br/app/tv"
VERSION = "2.5.1"
LASTMOD = "2026-12-08"

TAPE_SLUGS = {
    "vhs-comerciais": "comerciais-e-jingles",
    "vhs-musica": "musica-e-clipes",
    "vhs-humor": "humor-e-comedia",
    "vhs-auditorio-tv": "auditorio-e-tv",
    "vhs-novelas-cinema": "novelas-e-cinema",
    "vhs-esporte": "esporte-historico",
    "vhs-ciencia-espaco": "ciencia-medicina-e-espaco",
    "vhs-historia-mundo": "historia-politica-e-mundo",
    "vhs-casos": "casos-e-repercussao",
    "vhs-internet-tech": "internet-e-tecnologia",
}

KIND_LABELS = {
    "comercial": "Comercial",
    "clipe": "Clipe / Música",
    "humor": "Humor",
    "tv": "TV / Abertura",
    "novela": "Novela",
    "trailer": "Trailer",
    "bastidores": "Bastidores",
    "programa": "Programa integral",
    "reportagem": "Reportagem",
    "retrospectiva": "Retrospectiva",
    "esporte": "Esporte",
    "ciencia": "Ciência / Espaço",
}


def parse_catalog():
    src = open(CATALOG_PATH, encoding="utf-8").read()
    meta = json.loads(re.search(r"export const VIDEO_META = (\{[\s\S]*?\n\});", src).group(1))

    # Parse TV_CHANNELS
    ch_block = re.search(r"export const TV_CHANNELS = \[([\s\S]*?)\n\];", src).group(1)
    channels = []
    for m in re.finditer(
        r"number:\s*'(\d+)'[\s\S]*?name:\s*'([^']+)'[\s\S]*?subtitle:\s*'([^']+)'[\s\S]*?videos:\s*\[([\s\S]*?)\]",
        ch_block,
    ):
        vids = re.findall(r"v\('([^']+)'\)", m.group(4))
        channels.append({
            "number": m.group(1),
            "name": m.group(2),
            "subtitle": m.group(3),
            "videos": vids,
        })

    # Parse DEFAULT_VHS_TAPES
    tapes_block = re.search(r"export const DEFAULT_VHS_TAPES = \[([\s\S]*?)\n\];", src).group(1)
    tapes = []
    for blk in tapes_block.split("\n  {\n"):
        id_m = re.search(r'id:\s*"([^"]+)"', blk)
        if not id_m:
            continue
        tid = id_m.group(1)
        if tid not in TAPE_SLUGS:
            continue
        lbl = re.search(r'label:\s*"([^"]+)"', blk).group(1)
        lbl_en = re.search(r'labelEn:\s*"([^"]+)"', blk).group(1)
        desc = re.search(r'description:\s*"([^"]+)"', blk).group(1)
        brand = re.search(r'brand:\s*"([^"]+)"', blk).group(1)
        accent = re.search(r'accent:\s*"([^"]+)"', blk).group(1)
        vids_blk = re.search(r'videos:\s*\[([\s\S]*?)\]\.map\(v\)', blk).group(1)
        vids = re.findall(r'"([^"]+)"', vids_blk)
        tapes.append({
            "id": tid,
            "slug": TAPE_SLUGS[tid],
            "label": lbl,
            "labelEn": lbl_en,
            "description": desc,
            "brand": brand,
            "accent": accent,
            "videos": vids,
        })
    return meta, channels, tapes


def parse_enrichment():
    src = open(SEARCH_DATA_PATH, encoding="utf-8").read()
    m = re.search(r"export const VIDEO_ENRICHMENT = (\{[\s\S]*?\n\});", src)
    return json.loads(m.group(1)) if m else {}


def footer_html(prefix: str) -> str:
    return f"""  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-col">
          <h4>TV Retrô · 4u-Labs</h4>
          <p style="margin:0 0 12px; font-size:0.86rem; color:var(--text-dim);">
            Projeto gratuito e sem login do ecossistema 4U.IA.BR. Os vídeos reproduzem no áudio original disponível no YouTube.
          </p>
          <a href="{prefix}docs/acervo-curadoria.md" style="font-size:0.82rem; color:var(--amber-soft);">📄 Registro aberto de curadoria e validação</a>
        </div>
        <div class="footer-col">
          <h4>Institucional &amp; Suporte</h4>
          <div class="footer-links">
            <a href="https://4u.ia.br/" target="_blank" rel="noopener noreferrer">Portal 4U</a>
            <a href="https://4u.ia.br/loja/index.php" target="_blank" rel="noopener noreferrer">Loja de Apps</a>
            <a href="https://4u.ia.br/suporte.html" target="_blank" rel="noopener noreferrer">Central de Ajuda</a>
            <a href="https://4u.ia.br/sobre.html" target="_blank" rel="noopener noreferrer">Sobre 4U</a>
            <a href="https://4u.ia.br/termos.html" target="_blank" rel="noopener noreferrer">Termos</a>
            <a href="https://4u.ia.br/politica.html" target="_blank" rel="noopener noreferrer">Privacidade</a>
          </div>
        </div>
        <div class="footer-col">
          <h4>Comunidade &amp; Redes</h4>
          <div class="footer-links">
            <a href="https://github.com/4u-Labs" target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href="https://4u-labs.github.io/" target="_blank" rel="noopener noreferrer">Blog Dev</a>
            <a href="https://alternativeto.net/user/4u-ia-br/added/" target="_blank" rel="noopener noreferrer">AlternativeTo</a>
            <a href="https://www.youtube.com/@fbr4g4" target="_blank" rel="noopener noreferrer">YouTube</a>
            <a href="https://www.instagram.com/fbr4g4/" target="_blank" rel="noopener noreferrer">Instagram</a>
            <a href="https://www.facebook.com/fbr4g4/" target="_blank" rel="noopener noreferrer">Facebook</a>
            <a href="https://x.com/fbr4g4" target="_blank" rel="noopener noreferrer">X / Twitter</a>
            <a href="https://www.linkedin.com/in/fbr4g4/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          </div>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© 2026 4u-Labs · 4U.IA.BR</span>
        <a href="https://www.paypal.com/ncp/payment/L7YRCS984T33N" target="_blank" rel="noopener noreferrer" class="paypal-pill">☕ Apoiar projeto via PayPal</a>
      </div>
    </div>
  </footer>"""


def build_tape_page(tape, all_tapes, meta, enrichment):
    slug = tape["slug"]
    canonical = f"{BASE_URL}/fitas/{slug}.html"
    label_title = tape["label"].title()
    count = len(tape["videos"])
    title = f"{label_title} ({count} vídeos) — Fita VHS TV Retrô | 4u-Labs"
    desc = f"{tape['description']} Assista gratuitamente na TV CRT Blaupunkt e videocassete Panasonic NV-G9 do TV Retrô ({count} vídeos selecionados)."

    item_elements = []
    video_rows = []
    for pos, vid in enumerate(tape["videos"], 1):
        v = meta.get(vid, {"title": vid, "decade": "", "kind": ""})
        vtitle = v.get("title", vid)
        decade = v.get("decade", "")
        kind = KIND_LABELS.get(v.get("kind", ""), v.get("kind", ""))
        summary = enrichment.get(vid, {}).get("summary", "")

        item_elements.append({
            "@type": "ListItem",
            "position": pos,
            "name": vtitle,
            "url": f"{BASE_URL}/?tape={tape['id']}&v={vid}",
        })

        badges = []
        if kind:
            badges.append(f'<span class="catalog-badge">{html.escape(kind)}</span>')
        if decade:
            badges.append(f'<span class="catalog-badge">{html.escape(decade)}</span>')

        summary_html = (
            f'<p class="catalog-video-summary">{html.escape(summary)}</p>'
            if summary and summary.lower() != vtitle.lower()
            else ""
        )
        video_rows.append(
            f"""          <article class="catalog-video-card">
            <div class="catalog-video-info">
              <h3>{html.escape(vtitle)}</h3>
              {summary_html}
              <div class="catalog-video-badges">{"".join(badges)}</div>
            </div>
            <a href="../index.html?tape={tape['id']}&amp;v={vid}" class="btn-primary catalog-watch-link">▶ Assistir na TV</a>
          </article>"""
        )

    other_tapes_html = []
    for ot in all_tapes:
        if ot["id"] == tape["id"]:
            continue
        other_tapes_html.append(
            f'<a href="{ot["slug"]}.html" class="tape-card catalog-other-link">'
            f'<span class="tape-brand">{html.escape(ot["brand"])}</span>'
            f'<h3>{html.escape(ot["label"])}</h3>'
            f'<p>{len(ot["videos"])} vídeos</p>'
            f'</a>'
        )

    json_ld = json.dumps({
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": "TV Retrô", "item": f"{BASE_URL}/"},
                    {"@type": "ListItem", "position": 2, "name": "Acervo VHS", "item": f"{BASE_URL}/acervo.html"},
                    {"@type": "ListItem", "position": 3, "name": label_title, "item": canonical},
                ],
            },
            {
                "@type": "CollectionPage",
                "name": title,
                "description": desc,
                "url": canonical,
                "inLanguage": "pt-BR",
                "isPartOf": {"@type": "WebSite", "name": "TV Retrô — 4u-Labs", "url": f"{BASE_URL}/"},
                "mainEntity": {
                    "@type": "ItemList",
                    "numberOfItems": count,
                    "itemListElement": item_elements[:50],
                },
            },
        ],
    }, ensure_ascii=False)

    return f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>{html.escape(title)}</title>
  <meta name="description" content="{html.escape(desc)}" />
  <meta name="robots" content="index, follow, max-image-preview:large" />
  <meta name="theme-color" content="#120e0b" />
  <link rel="canonical" href="{canonical}" />
  <meta property="og:site_name" content="TV Retrô — 4u-Labs" />
  <meta property="og:locale" content="pt_BR" />
  <meta property="og:title" content="{html.escape(title)}" />
  <meta property="og:description" content="{html.escape(desc)}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="{canonical}" />
  <meta property="og:image" content="{BASE_URL}/og-card-v2.jpg" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="{html.escape(title)}" />
  <meta name="twitter:description" content="{html.escape(desc)}" />
  <meta name="twitter:image" content="{BASE_URL}/og-card-v2.jpg" />
  <link rel="icon" type="image/x-icon" href="../favicon.ico?v={VERSION}" />
  <link rel="icon" type="image/png" sizes="32x32" href="../favicon-32x32.png?v={VERSION}" />
  <link rel="icon" type="image/png" sizes="16x16" href="../favicon-16x16.png?v={VERSION}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@600;700&family=Outfit:wght@300;400;600;700&family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=VT323&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="../css/landing.css?v={VERSION}" />
  <script type="application/ld+json">{json_ld}</script>
</head>
<body>
  <div class="backdrop-glow" aria-hidden="true"></div>
  <div class="scanlines-overlay" aria-hidden="true"></div>

  <header class="site-header">
    <div class="container header-inner">
      <a href="../index.html" class="brand">
        <span class="brand-led" aria-hidden="true"></span>
        <span>TV Retrô</span>
        <span class="brand-sub">4u-Labs</span>
      </a>
      <nav class="nav-links" aria-label="Navegação principal">
        <a href="../landing.html">Apresentação</a>
        <a href="../acervo.html">Acervo completo</a>
        <a href="../index.html">Abrir TV</a>
      </nav>
      <div class="header-actions">
        <a href="../index.html?tape={tape['id']}" class="btn-primary">▶ Abrir esta Fita na TV</a>
      </div>
    </div>
  </header>

  <main>
    <section class="hero catalog-hero">
      <div class="container">
        <div class="catalog-breadcrumb">
          <a href="../index.html">TV Retrô</a> › <a href="../acervo.html">Acervo VHS</a> › <span>{html.escape(label_title)}</span>
        </div>
        <div class="hero-badge">{html.escape(tape['brand'])} · {count} VÍDEOS VERIFICADOS</div>
        <h1>{html.escape(label_title)}</h1>
        <p class="hero-lead">{html.escape(tape['description'])}</p>
        <div class="hero-ctas">
          <a href="../index.html?tape={tape['id']}" class="btn-primary">▶ Inserir Fita e Ligar a TV</a>
          <a href="../acervo.html" class="btn-secondary">📼 Ver todas as 10 Fitas</a>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head">
          <span class="section-kicker">Programação da Fita</span>
          <h2>{count} vídeos selecionados</h2>
          <p>Clique em qualquer título para abrir o TV Retrô já sintonizado exatamente no vídeo escolhido.</p>
        </div>
        <div class="catalog-video-list">
{chr(10).join(video_rows)}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head">
          <span class="section-kicker">Continue Explorando</span>
          <h2>Outras Fitas Temáticas</h2>
        </div>
        <div class="tapes-grid">
          {"".join(other_tapes_html)}
        </div>
      </div>
    </section>
  </main>

{footer_html("../")}
</body>
</html>
"""


def build_acervo_page(tapes, channels, meta):
    canonical = f"{BASE_URL}/acervo.html"
    total_active = len({vid for t in tapes for vid in t["videos"]})
    title = f"Acervo Completo TV Retrô — 10 Fitas VHS e 9 Canais ({total_active} vídeos) | 4u-Labs"
    desc = f"Explore todas as 10 fitas VHS temáticas e os 9 canais de TV do TV Retrô ({total_active} vídeos históricos brasileiros e internacionais). Gratuito, bilíngue e sem login."

    tape_cards = []
    item_elements = []
    for idx, t in enumerate(tapes, 1):
        item_elements.append({
            "@type": "ListItem",
            "position": idx,
            "name": t["label"],
            "url": f"{BASE_URL}/fitas/{t['slug']}.html",
        })
        tape_cards.append(
            f"""          <div class="tape-card" style="border-top:3px solid {html.escape(t['accent'])};">
            <span class="tape-brand">{html.escape(t['brand'])}</span>
            <h3>{html.escape(t['label'])}</h3>
            <p>{html.escape(t['description'])}</p>
            <div class="catalog-card-actions">
              <a href="fitas/{t['slug']}.html" class="btn-secondary">Ver {len(t['videos'])} vídeos</a>
              <a href="index.html?tape={t['id']}" class="btn-primary">▶ Inserir na TV</a>
            </div>
          </div>"""
        )

    channel_cards = []
    for ch in channels:
        channel_cards.append(
            f"""          <a href="index.html?ch={int(ch['number'])}" class="channel-card" style="text-decoration:none; color:inherit;">
            <span class="channel-num">CH {html.escape(ch['number'])}</span>
            <div>
              <h3>{html.escape(ch['name'])}</h3>
              <p>{html.escape(ch['subtitle'])} · {len(ch['videos'])} vídeos</p>
            </div>
          </a>"""
        )

    json_ld = json.dumps({
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": "TV Retrô", "item": f"{BASE_URL}/"},
                    {"@type": "ListItem", "position": 2, "name": "Acervo VHS", "item": canonical},
                ],
            },
            {
                "@type": "CollectionPage",
                "name": title,
                "description": desc,
                "url": canonical,
                "inLanguage": "pt-BR",
                "mainEntity": {"@type": "ItemList", "numberOfItems": len(tapes), "itemListElement": item_elements},
            },
        ],
    }, ensure_ascii=False)

    return f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>{html.escape(title)}</title>
  <meta name="description" content="{html.escape(desc)}" />
  <meta name="robots" content="index, follow, max-image-preview:large" />
  <meta name="theme-color" content="#120e0b" />
  <link rel="canonical" href="{canonical}" />
  <meta property="og:site_name" content="TV Retrô — 4u-Labs" />
  <meta property="og:locale" content="pt_BR" />
  <meta property="og:title" content="{html.escape(title)}" />
  <meta property="og:description" content="{html.escape(desc)}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="{canonical}" />
  <meta property="og:image" content="{BASE_URL}/og-card-v2.jpg" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="{html.escape(title)}" />
  <meta name="twitter:description" content="{html.escape(desc)}" />
  <meta name="twitter:image" content="{BASE_URL}/og-card-v2.jpg" />
  <link rel="icon" type="image/x-icon" href="favicon.ico?v={VERSION}" />
  <link rel="icon" type="image/png" sizes="32x32" href="favicon-32x32.png?v={VERSION}" />
  <link rel="icon" type="image/png" sizes="16x16" href="favicon-16x16.png?v={VERSION}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@600;700&family=Outfit:wght@300;400;600;700&family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=VT323&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="css/landing.css?v={VERSION}" />
  <script type="application/ld+json">{json_ld}</script>
</head>
<body>
  <div class="backdrop-glow" aria-hidden="true"></div>
  <div class="scanlines-overlay" aria-hidden="true"></div>

  <header class="site-header">
    <div class="container header-inner">
      <a href="index.html" class="brand">
        <span class="brand-led" aria-hidden="true"></span>
        <span>TV Retrô</span>
        <span class="brand-sub">4u-Labs</span>
      </a>
      <nav class="nav-links" aria-label="Navegação principal">
        <a href="landing.html">Apresentação</a>
        <a href="#fitas">10 Fitas</a>
        <a href="#canais">9 Canais</a>
      </nav>
      <div class="header-actions">
        <a href="index.html" class="btn-primary">▶ Ligar a TV</a>
      </div>
    </div>
  </header>

  <main>
    <section class="hero catalog-hero">
      <div class="container">
        <div class="catalog-breadcrumb">
          <a href="index.html">TV Retrô</a> › <span>Acervo Completo</span>
        </div>
        <div class="hero-badge">ACERVO OFICIAL · {total_active} VÍDEOS ATIVOS</div>
        <h1>10 Fitas VHS &amp; 9 Canais de TV</h1>
        <p class="hero-lead">Navegue por todas as fitas temáticas e canais da TV Retrô ou abra diretamente qualquer vídeo no videocassete Panasonic NV-G9.</p>
        <div class="hero-ctas">
          <a href="index.html" class="btn-primary">▶ Abrir o TV Retrô</a>
          <a href="landing.html" class="btn-secondary">Sobre o projeto</a>
        </div>
      </div>
    </section>

    <section class="section" id="fitas">
      <div class="container">
        <div class="section-head">
          <span class="section-kicker">Estante Oficial</span>
          <h2>10 Fitas Temáticas VHS</h2>
        </div>
        <div class="tapes-grid">
{chr(10).join(tape_cards)}
        </div>
      </div>
    </section>

    <section class="section" id="canais">
      <div class="container">
        <div class="section-head">
          <span class="section-kicker">Zapping 1–9</span>
          <h2>9 Canais de TV</h2>
        </div>
        <div class="channels-grid">
{chr(10).join(channel_cards)}
        </div>
      </div>
    </section>
  </main>

{footer_html("")}
</body>
</html>
"""


def build_sitemap(tapes):
    urls = [
        (f"{BASE_URL}/", "weekly", "1.0"),
        (f"{BASE_URL}/landing.html", "weekly", "0.9"),
        (f"{BASE_URL}/acervo.html", "weekly", "0.85"),
    ]
    for t in tapes:
        urls.append((f"{BASE_URL}/fitas/{t['slug']}.html", "weekly", "0.8"))

    entries = []
    for loc, freq, prio in urls:
        entries.append(
            f"""  <url>
    <loc>{loc}</loc>
    <lastmod>{LASTMOD}</lastmod>
    <changefreq>{freq}</changefreq>
    <priority>{prio}</priority>
  </url>"""
        )
    return f"""<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
{chr(10).join(entries)}
</urlset>
"""


def main():
    os.makedirs(FITAS_DIR, exist_ok=True)
    meta, channels, tapes = parse_catalog()
    enrichment = parse_enrichment()

    for tape in tapes:
        out_path = os.path.join(FITAS_DIR, f"{tape['slug']}.html")
        with open(out_path, "w", encoding="utf-8") as f:
            f.write(build_tape_page(tape, tapes, meta, enrichment))

    with open(ACERVO_PATH, "w", encoding="utf-8") as f:
        f.write(build_acervo_page(tapes, channels, meta))

    with open(SITEMAP_PATH, "w", encoding="utf-8") as f:
        f.write(build_sitemap(tapes))

    print(f"Generated {len(tapes)} tape pages in {FITAS_DIR}, {ACERVO_PATH}, and {SITEMAP_PATH}")


if __name__ == "__main__":
    main()

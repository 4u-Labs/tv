# Registro de Curadoria e Validação — TV Retrô (`v1.2.0`)

Este documento registra a curadoria, o enquadramento histórico e a **validação empírica em player incorporado (`YT.Player`)** de todos os candidatos avaliados na evolução `v1.2.0` do webapp **TV Retrô**.

## Critérios Editoriais e Técnicos

1. **Validação real de reprodução incorporada (`YT.Player`):**
   - Nenhum vídeo foi aprovado apenas por HTTP 200, página `watch`, thumbnail ou `oEmbed`.
   - Todos os candidatos foram submetidos ao player oficial `https://www.youtube.com/iframe_api` em `http://localhost:8767/` no dia **2026-12-07**, exigindo estado `YT.PlayerState.PLAYING (1)` **e** avanço efetivo de `getCurrentTime()` (`t2 > t1` após ~1,1s).
2. **Enquadramento histórico e transparência:**
   - **Retrospectivas e trailers comemorativos** (ex.: 25º/35º/40º aniversário) e **versões remontadas** (ex.: *Rocky IV: Rocky vs. Drago*, 2021) são explicitamente rotulados no título para não passarem por transmissão ou trailer original da época.
   - **Reuploads de terceiros** sem chancela oficial do anunciante/emissora são identificados como `(reupload)` e evitam afirmações não comprovadas sobre ano exato quando a fonte original não traz data inequívoca.
   - **Recorte temporal:** Itens fora dos anos 80/90 relevantes ao acervo (como *Rocky* de 1976, *Columbia* de 2003 e *Avatar* de 2009) recebem indicação explícita (`pré-anos 80` / `pós-anos 80/90` / `2003`).
   - **Medicina e saúde:** Vídeos sobre erradicação da varíola (OMS), HIV/AIDS (CBS) e Barney Clark (ABC Nightline, 1º paciente com coração artificial permanente, implantado em dez/1982) são **documentos históricos/jornalísticos**, sem caráter de orientação médica atual.
   - **Fitas VHS:** Mantiveram-se **exatamente as 5 fitas VHS padrão** do móvel (`vhs-comerciais`, `vhs-mtv`, `vhs-vinhetas`, `vhs-politica-br`, `vhs-giro-mundo`), enquanto a programação de TV foi ampliada para **9 canais** (`CH 01` a `CH 09 — CINEMA — TRAILERS`).

---

## 1. Candidatos Aprovados e Incorporados (`58` novos IDs únicos)

### Publicidade Anos 80 (`CH 01` + `vhs-comerciais`)
| ID | URL | Título editorial | Título original (YouTube) | Canal de origem | Data obra/evento | Publicação YT | Tipo | Idioma | Destinos | Validação (2026-12-07) |
|---|---|---|---|---|---|---|---|---|---|---|
| `WyNSh1e7vIc` | https://youtu.be/WyNSh1e7vIc | Faber-Castell — Lápis de cor Aquarela (1983, reupload) | Comercial antigo - Faber Castell, Aquarela, 1983 | Grandes Nomes da Propaganda | 1983 | 2016-01-11 | reupload | PT-BR | `CH 01`, `CH 06`, `vhs-comerciais` | PASS (`t1=0.77s -> t2=1.80s`, 71s) |
| `JHrtKoJKErA` | https://youtu.be/JHrtKoJKErA | Duchas Corona — Comercial (1980, Arquivo Nacional) | Comercial das "Duchas Corona" (1980) | Arquivo Nacional | 1980 | 2023-01-09 | arquivo original | PT-BR | `CH 01`, `vhs-comerciais` | PASS (`t1=0.79s -> t2=1.80s`, 6s) |
| `Q5M63fGbuIk` | https://youtu.be/Q5M63fGbuIk | Tec Toy — Pense Bem (1989, reupload) | PENSE BEM - Comercial Tec Toy 1989 | TV 80's Memória | 1989 | 2016-12-20 | reupload | PT-BR | `CH 01`, `vhs-comerciais` | PASS (`t1=0.41s -> t2=1.43s`, 29s) |
| `ISwJdVBJ_wE` | https://youtu.be/ISwJdVBJ_wE | Nestlé Suflair — Comercial (1985, reupload) | 1985 - Comercial chocolate Suflair - Nestle | Coisas do Meu Tempo | 1985 | 2021-02-15 | reupload | PT-BR | `CH 01`, `vhs-comerciais` | PASS (`t1=0.13s -> t2=1.18s`, 46s) |
| `Q5Rq2fcTkBQ` | https://youtu.be/Q5Rq2fcTkBQ | Banco Nacional — Comercial de Natal (1987, reupload) | Banco Nacional (Natal) - 1987 | Propagandas Históricas | 1987 | 2013-06-24 | reupload | PT-BR | `CH 01`, `vhs-comerciais` | PASS (`t1=0.28s -> t2=1.36s`, 67s) |
| `iGaWpvvzGvA` | https://youtu.be/iGaWpvvzGvA | Omo — Comercial Clássico (Anos 80, reupload) | Comercial Omo - anos 80 | RenaTube comerciais | Anos 80 | 2018-09-16 | reupload | PT-BR | `CH 01`, `vhs-comerciais` | PASS (`t1=0.16s -> t2=1.22s`, 45s) *(substituto de `8B57JdTkhm0`)* |

### Publicidade Anos 90 (`CH 02` + `vhs-comerciais`)
| ID | URL | Título editorial | Título original (YouTube) | Canal de origem | Data obra/evento | Publicação YT | Tipo | Idioma | Destinos | Validação (2026-12-07) |
|---|---|---|---|---|---|---|---|---|---|---|
| `5Uyadzv2UBA` | https://youtu.be/5Uyadzv2UBA | Guaraná Antarctica — Pizza com Guaraná (1991, reupload) | Pizza com Guaraná - Antarctica - 1991 | Clube do Jingle | 1991 | 2025-07-01 | reupload | PT-BR | `CH 02`, `CH 06`, `vhs-comerciais` | PASS (`t1=0.06s -> t2=1.10s`, 50s) |
| `B00StChRw1M` | https://youtu.be/B00StChRw1M | Gelol — Comercial Clássico (1990, reupload) | Gelol - 1990 | Propagandas Históricas | 1990 | 2014-07-13 | reupload | PT-BR | `CH 02`, `vhs-comerciais` | PASS (`t1=0.50s -> t2=1.57s`, 34s) |
| `WyVHfEZEoYs` | https://youtu.be/WyVHfEZEoYs | Honda — Na Cama com Pijama (1994, reupload) | Honda (Na Cama com Pijama) - 1994 | Propagandas Históricas | 1994 | 2013-09-29 | reupload | PT-BR | `CH 02`, `vhs-comerciais` | PASS (`t1=0.08s -> t2=1.13s`, 38s) |
| `oIq_l3BQv_s` | https://youtu.be/oIq_l3BQv_s | Casas Bahia — Antonio Casale (1995, reupload) | Comercial Casas Bahia 1995 - com Antonio Casale | Braz Fábio | 1995 | 2012-10-20 | reupload | PT-BR | `CH 02`, `vhs-comerciais` | PASS (`t1=0.20s -> t2=1.22s`, 30s) |
| `lE8HUZhc6zE` | https://youtu.be/lE8HUZhc6zE | Banco Itaú — Comercial Clássico (Anos 90, reupload) | Comercial antigo Banco Itaú - 1991 | alxqueiroz | Anos 90 | 2010-08-13 | reupload | PT-BR | `CH 02`, `vhs-comerciais` | PASS (`t1=0.05s -> t2=1.14s`, 30s) |
| `2nO1wekYB2A` | https://youtu.be/2nO1wekYB2A | Mundial — Tesourinha Mickey e Minnie (1992, reupload) | Tesourinha Mickey e Minnie (Mundial) - 1992 | Propagandas Históricas | 1992 | 2013-09-25 | reupload | PT-BR | `CH 02`, `vhs-comerciais` | PASS (`t1=0.09s -> t2=1.16s`, 23s) |

### MTV Anos 80 (`CH 03` + `vhs-mtv`)
| ID | URL | Título editorial | Título original (YouTube) | Canal de origem | Data obra/evento | Publicação YT | Tipo | Idioma | Destinos | Validação (2026-12-07) |
|---|---|---|---|---|---|---|---|---|---|---|
| `qeMFqkcPYcg` | https://youtu.be/qeMFqkcPYcg | Eurythmics - Sweet Dreams (Are Made Of This) (1983) | Eurythmics, Annie Lennox, Dave Stewart - Sweet Dreams (Are Made Of This) (Official Video) | EurythmicsVEVO | 1983 | 2009-10-25 | arquivo original | EN | `CH 03`, `CH 06`, `vhs-mtv` | PASS (`t1=0.09s -> t2=1.16s`, 214s) |
| `wTP2RUD_cL0` | https://youtu.be/wTP2RUD_cL0 | Dire Straits - Money For Nothing (1985) | Dire Straits - Money For Nothing (Official Music Video) | DireStraitsVEVO | 1985 | 2010-02-23 | arquivo original | EN | `CH 03`, `vhs-mtv` | PASS (`t1=0.18s -> t2=1.23s`, 279s) |
| `OMOGaugKpzs` | https://youtu.be/OMOGaugKpzs | The Police - Every Breath You Take (1983) | The Police - Every Breath You Take (Official Music Video) | ThePoliceVEVO | 1983 | 2010-02-23 | arquivo original | EN | `CH 03`, `vhs-mtv` | PASS (`t1=0.04s -> t2=1.10s`, 229s) |
| `VbD_kBJc_gI` | https://youtu.be/VbD_kBJc_gI | David Bowie - Let's Dance (1983) | David Bowie - Let's Dance (Official Video) [HD] | David Bowie | 1983 | 2018-06-14 | reedição HD oficial | EN | `CH 03`, `vhs-mtv` | PASS (`t1=0.11s -> t2=1.15s`, 248s) |
| `MDkU8dYHCwk` | https://youtu.be/MDkU8dYHCwk | Lulu Santos - Tempos Modernos (1982, reupload) | Lulu Santos - Tempos Modernos - Ano 1982 | Silvio Waltrick | 1982 | 2009-09-27 | reupload | PT-BR | `CH 03`, `vhs-mtv` | PASS (`t1=1.63s -> t2=2.30s`, 228s) |
| `47ZKNyqn2RU` | https://youtu.be/47ZKNyqn2RU | Cazuza - Exagerado (1985, Vídeo Oficial) | Cazuza - Exagerado (Vídeo Oficial) | Cazuza | 1985 | 2020-12-03 | arquivo original | PT-BR | `CH 03`, `vhs-mtv` | PASS (`t1=0.22s -> t2=1.34s`, 216s) *(substituto de `KmVmoHg9zuU`)* |

### MTV Anos 90 & Rock BR (`CH 04` + `vhs-mtv`)
| ID | URL | Título editorial | Título original (YouTube) | Canal de origem | Data obra/evento | Publicação YT | Tipo | Idioma | Destinos | Validação (2026-12-07) |
|---|---|---|---|---|---|---|---|---|---|---|
| `CD-E-LDc384` | https://youtu.be/CD-E-LDc384 | Metallica - Enter Sandman (1991) | Metallica: Enter Sandman (Official Music Video) | Metallica | 1991 | 2012-03-19 | arquivo original | EN | `CH 04`, `CH 06`, `vhs-mtv` | PASS (`t1=0.91s -> t2=1.82s`, 331s) |
| `6Ejga4kJUts` | https://youtu.be/6Ejga4kJUts | The Cranberries - Zombie (1994) | The Cranberries - Zombie (Official Music Video) | TheCranberriesVEVO | 1994 | 2009-06-16 | arquivo original | EN | `CH 04`, `vhs-mtv` | PASS (`t1=1.16s -> t2=2.08s`, 307s) |
| `XFkzRNyygfk` | https://youtu.be/XFkzRNyygfk | Radiohead - Creep (1992/1993) | Radiohead - Creep | Radiohead | 1992/1993 | 2008-07-18 | arquivo original | EN | `CH 04`, `vhs-mtv` | PASS (`t1=1.18s -> t2=2.12s`, 237s) |
| `vF1Ad3hrdzY` | https://youtu.be/vF1Ad3hrdzY | O Rappa - Minha Alma (A Paz Que Eu Não Quero) (1999) | Minha Alma (A Paz Que Eu Não Quero) - O Rappa | Warner Music Brasil | 1999 | 2009-10-26 | arquivo original | PT-BR | `CH 04`, `vhs-mtv` | PASS (`t1=0.06s -> t2=1.15s`, 351s) |
| `2AcgAJZ5MvA` | https://youtu.be/2AcgAJZ5MvA | Cidade Negra - Onde Você Mora (1994, reupload) | Cidade Negra - Onde Você Mora (1994) - Clipe Original | Canal CMB - Central da Música | 1994 | 2023-08-06 | reupload | PT-BR | `CH 04`, `vhs-mtv` | PASS (`t1=0.02s -> t2=1.11s`, 296s) |
| `UVab41Zn7Yc` | https://youtu.be/UVab41Zn7Yc | Chico Science & Nação Zumbi - A Cidade (1994, reupload) | A Cidade (Clipe) - Chico Science & Nação Zumbi | Oriam00 | 1994 | 2009-06-20 | reupload | PT-BR | `CH 04`, `vhs-mtv` | PASS (`t1=0.06s -> t2=1.12s`, 291s) |

### Arquivo TV Brasil (`CH 05` + `vhs-vinhetas`)
| ID | URL | Título editorial | Título original (YouTube) | Canal de origem | Data obra/evento | Publicação YT | Tipo | Idioma | Destinos | Validação (2026-12-07) |
|---|---|---|---|---|---|---|---|---|---|---|
| `T2_KNPT-TNg` | https://youtu.be/T2_KNPT-TNg | Mundo da Lua — Abertura, TV Cultura (1991, reupload) | Mundo da Lua (TV Cultura) - 1991 | Propagandas Históricas | 1991 | 2013-07-03 | reupload | PT-BR | `CH 05`, `CH 06`, `vhs-vinhetas` | PASS (`t1=0.02s -> t2=1.09s`, 49s) |
| `wZER3S_cd8Q` | https://youtu.be/wZER3S_cd8Q | Rá-Tim-Bum — Abertura, TV Cultura (1990, reupload) | Rá Tim Bum (TV Cultura) - 1990 | Propagandas Históricas | 1990 | 2013-03-20 | reupload | PT-BR | `CH 05`, `vhs-vinhetas` | PASS (`t1=0.06s -> t2=1.13s`, 61s) |
| `gpPUsXyqh3s` | https://youtu.be/gpPUsXyqh3s | Roda Viva — Ayrton Senna (1986, TV Cultura) | Roda Viva \| Ayrton Senna \| 1986 | Roda Viva | 1986 | 2014-04-23 | arquivo original | PT-BR | `CH 05`, `vhs-vinhetas` | PASS (`t1=0.19s -> t2=1.30s`, 6123s) |
| `YvE09tDb_Ls` | https://youtu.be/YvE09tDb_Ls | Roda Viva Retrô — Hebe Camargo (1987, TV Cultura) | Roda Viva Retrô \| Hebe Camargo \| 1987 | Roda Viva | 1987 | 2012-10-02 | arquivo original | PT-BR | `CH 05`, `vhs-vinhetas` | PASS (`t1=0.05s -> t2=1.10s`, 6697s) |
| `jafojDhGEfM` | https://youtu.be/jafojDhGEfM | Roda Viva — Dercy Gonçalves (06/04/1987, TV Cultura) | Roda Viva \| Dercy Gonçalves \| 06/04/1987 | Roda Viva | 1987-04-06 | 2012-01-24 | arquivo original | PT-BR | `CH 05`, `vhs-vinhetas` | PASS (`t1=0.07s -> t2=1.17s`, 6262s) |

### Política Brasil (`CH 07` + `vhs-politica-br`)
| ID | URL | Título editorial | Título original (YouTube) | Canal de origem | Data obra/evento | Publicação YT | Tipo | Idioma | Destinos | Validação (2026-12-07) |
|---|---|---|---|---|---|---|---|---|---|---|
| `QGL9uYoCFOo` | https://youtu.be/QGL9uYoCFOo | Roda Viva — Ulysses Guimarães sobre o sistema eleitoral (1989, TV Cultura) | Ulysses Guimarães fala sobre o sistema eleitoral brasileiro \| 1989 | Roda Viva | 1989 | 2019-10-03 | arquivo original | PT-BR | `CH 07`, `vhs-politica-br` | PASS (`t1=0.22s -> t2=1.16s`, 133s) |
| `QySRA-vYnPU` | https://youtu.be/QySRA-vYnPU | Lei da Anistia (1979) — Sessão no Congresso Nacional (Senado Federal, retrospectiva) | Em 1979, a Lei da Anistia era aprovada em sessão tensa | Senado Federal | 1979 | 2019-08-05 | retrospectiva | PT-BR | `CH 07`, `vhs-politica-br` | PASS (`t1=0.14s -> t2=1.19s`, 350s) |
| `OZ1g0G_F9Mo` | https://youtu.be/OZ1g0G_F9Mo | Plano Real: 25 anos — Capítulo 1 (Câmara dos Deputados, retrospectiva) | Plano Real 25 anos - Capítulo 1 | Câmara dos Deputados | 1994 | 2019-07-02 | retrospectiva | PT-BR | `CH 07`, `vhs-politica-br` | PASS (`t1=0.21s -> t2=1.24s`, 389s) |
| `ildN6lyXDNE` | https://youtu.be/ildN6lyXDNE | Discurso de Ailton Krenak na Assembleia Nacional Constituinte (1987, reupload) | Discurso Ailton Krenak Assembléia Nacional Constituinte - 1987. | Karioka multimedia | 1987 | 2020-04-16 | reupload | PT-BR | `CH 07`, `vhs-politica-br` | PASS (`t1=0.10s -> t2=1.16s`, 213s) |
| `0g2xt7LVPjM` | https://youtu.be/0g2xt7LVPjM | Roda Viva Retrô — Paulo Brossard (1986, TV Cultura) | Roda Viva Retrô \| Paulo Brossard \| 1986 | Roda Viva | 1986 | 2020-09-02 | arquivo original | PT-BR | `CH 07`, `vhs-politica-br` | PASS (`t1=0.02s -> t2=1.07s`, 7305s) |
| `b9E5xUGj8qc` | https://youtu.be/b9E5xUGj8qc | Senado 200 anos: Processos de Impeachment na história (TV Senado, retrospectiva) | Senado 200 anos: Impeachment | TV Senado | 1992/2016 (série) | 2024-04-12 | retrospectiva | PT-BR | `CH 07`, `vhs-politica-br` | PASS (`t1=0.10s -> t2=1.19s`, 120s) |

### Medicina, Ciência e Exploração Espacial (`CH 08` + `vhs-giro-mundo`)
| ID | URL | Título editorial | Título original (YouTube) | Canal de origem | Data obra/evento | Publicação YT | Tipo | Idioma | Destinos | Validação (2026-12-07) |
|---|---|---|---|---|---|---|---|---|---|---|
| `freX6WB8Cag` | https://youtu.be/freX6WB8Cag | Erradicação da varíola (marco 1980) — 40 anos, OMS (2020, retrospectiva histórica) | 2020 - 40th anniversary of smallpox eradication | World Health Organization | 1980 | 2020-05-08 | retrospectiva | EN | `CH 08`, `vhs-giro-mundo` | PASS (`t1=0.04s -> t2=1.12s`, 121s) |
| `lk1UZSObwjs` | https://youtu.be/lk1UZSObwjs | HIV/AIDS — 36 anos depois, CBS Sunday Morning (2017, retrospectiva histórica) | HIV/AIDS, 36 years later | CBS Sunday Morning | 1981–2017 | 2017-06-04 | retrospectiva | EN | `CH 08`, `vhs-giro-mundo` | PASS (`t1=0.03s -> t2=1.08s`, 520s) |
| `nt2kbjjkC1o` | https://youtu.be/nt2kbjjkC1o | Barney Clark (1982): 1º paciente com coração artificial permanente — ABC Nightline (1983, arquivo) | Barney Clark, o primeiro paciente a receber um coração artificial - NIGHTLINE (ABC; 03/1983) | Nightly Network News Archive | 1982 / 1983-03 | 2024-06-15 | arquivo original | EN | `CH 08`, `vhs-giro-mundo` | PASS (`t1=0.28s -> t2=1.38s`, 262s) |
| `XvVOgS9jWn0` | https://youtu.be/XvVOgS9jWn0 | Mars Pathfinder (1997) — Especial 20 anos, NASA JPL (2017, retrospectiva) | Mars Pathfinder - 20th Anniversary Special | NASA JPL | 1997 | 2017-07-05 | retrospectiva | EN | `CH 08`, `vhs-giro-mundo` | PASS (`t1=0.07s -> t2=1.16s`, 3544s) |
| `aty-PMtS7Dc` | https://youtu.be/aty-PMtS7Dc | Voyager (1990): "Retrato de Família" e o Pálido Ponto Azul — NASA JPL (arquivo) | Vintage NASA: Voyager’s 1990 ‘Family Portrait’ News Conference | NASA JPL | 1990 | 2025-09-05 | arquivo original | EN | `CH 08`, `vhs-giro-mundo` | PASS (`t1=0.10s -> t2=1.22s`, 5414s) |
| `hgA4HUfpyF4` | https://youtu.be/hgA4HUfpyF4 | Acidente do Ônibus Espacial Challenger (1986) — CBS News (arquivo) | From the archives: 1986 Space Shuttle Challenger explosion | CBS News | 1986-01-28 | 2022-11-15 | arquivo original | EN | `CH 08`, `vhs-giro-mundo` | PASS (`t1=0.03s -> t2=1.08s`, 875s) *(complementa clipe curto `g0-yCZ4NqQg`)* |
| `-euNiLdcu_I` | https://youtu.be/-euNiLdcu_I | Acidente do Ônibus Espacial Columbia (01/02/2003, reentrada) — ABC News (arquivo) | Feb. 1, 2003: Space shuttle Columbia disaster | ABC News | 2003-02-01 | 2024-02-01 | arquivo original | EN | `CH 08`, `vhs-giro-mundo` | PASS (`t1=0.04s -> t2=1.10s`, 219s) |
| `dwvKE9-4jc8` | https://youtu.be/dwvKE9-4jc8 | Acidente do Ônibus Espacial Columbia (2003, reentrada) — Jornal Nacional (Globo, arquivo) | JN - Acidente do ônibus espacial Columbia (Globo/2003) | Arquivo Marckezini | 2003-02-01 | 2020-02-28 | reupload | PT-BR | `CH 08`, `vhs-giro-mundo` | PASS (`t1=0.06s -> t2=1.14s`, 573s) |
| `2X0Hghl3SYk` | https://youtu.be/2X0Hghl3SYk | Telescópio Hubble: 1ª Missão de Manutenção (1993) — NASA Goddard (retrospectiva) | Hubble’s Servicing Mission 1 | NASA Goddard | 1993 | 2020-12-02 | retrospectiva | EN | `CH 08`, `vhs-giro-mundo` | PASS (`t1=0.05s -> t2=1.10s`, 316s) |
| `Gr_AF_AB1AU` | https://youtu.be/Gr_AF_AB1AU | Telescópio Hubble: Hubble Deep Field (1995) — NASA Goddard (retrospectiva) | The Hubble Deep Field: Looking Back In Time | NASA Goddard | 1995 | 2021-08-02 | retrospectiva | EN | `CH 08`, `CH 06`, `vhs-giro-mundo` | PASS (`t1=0.03s -> t2=1.08s`, 257s) |

### Cinema — Trailers & Bastidores (`CH 09` + encaixados em `vhs-giro-mundo`)
| ID | URL | Título editorial | Título original (YouTube) | Canal de origem | Data obra/evento | Publicação YT | Tipo | Idioma | Destinos | Validação (2026-12-07) |
|---|---|---|---|---|---|---|---|---|---|---|
| `nGrW-OR2uDk` | https://youtu.be/nGrW-OR2uDk | O Exterminador do Futuro (1984) — Trailer oficial (MGM) | THE TERMINATOR (1984) \| Official Trailer \| MGM | Amazon MGM Studios | 1984 | 2024-05-06 | arquivo original | EN | `CH 09`, `CH 06`, `vhs-giro-mundo` | PASS (`t1=0.03s -> t2=1.09s`, 125s) |
| `BuBD2s2NmEM` | https://youtu.be/BuBD2s2NmEM | O Exterminador do Futuro 2 (1991) — Trailer comemorativo de 35 anos (STUDIOCANAL) | TERMINATOR 2: JUDGMENT DAY \| 35th Anniversary Trailer \| STUDIOCANAL | STUDIOCANAL | 1991 | 2026-07-07 | reedição/trailer comemorativo | EN | `CH 09`, `vhs-giro-mundo` | PASS (`t1=0.06s -> t2=1.16s`, 61s) |
| `ez6WQ7IX72U` | https://youtu.be/ez6WQ7IX72U | De Volta para o Futuro (1985) — Trailer comemorativo de 40 anos (Universal Pictures) | Back to the Future \| 40th Anniversary Trailer | Universal Pictures | 1985 | 2025-08-29 | reedição/trailer comemorativo | EN | `CH 09`, `vhs-giro-mundo` | PASS (`t1=0.02s -> t2=1.07s`, 92s) |
| `g24fYA3pXKI` | https://youtu.be/g24fYA3pXKI | Jurassic Park (1993) — Trailer original (Universal Pictures) | Jurassic Park - Original Trailer | Universal Pictures At Home | 1993 | 2011-01-26 | arquivo original | EN | `CH 09`, `CH 06`, `vhs-giro-mundo` | PASS (`t1=0.04s -> t2=1.13s`, 78s) |
| `wZNInG8kSiA` | https://youtu.be/wZNInG8kSiA | E.T. — O Extraterrestre (1982) — Trailer oficial (Universal Pictures) | E.T. The Extra-Terrestrial - Trailer | Universal Pictures At Home | 1982 | 2012-10-11 | arquivo original | EN | `CH 09`, `vhs-giro-mundo` | PASS (`t1=0.07s -> t2=1.17s`, 118s) |
| `D4eJx-0g3Do` | https://youtu.be/D4eJx-0g3Do | Matrix (1999) — Trailer original de cinema (Warner Bros.) | The Matrix \| Original Theatrical Trailer \| World of Warner Bros. | Warner Bros. Rewind | 1999 | 2018-03-15 | arquivo original | EN | `CH 09`, `CH 06`, `vhs-giro-mundo` | PASS (`t1=0.03s -> t2=1.10s`, 146s) |
| `oHY7D7K58BM` | https://youtu.be/oHY7D7K58BM | Titanic (1997) — Trailer comemorativo de 25 anos (Paramount Pictures) | Titanic 25th Anniversary \| Official Trailer | Paramount Pictures | 1997 | 2023-01-10 | reedição/trailer comemorativo | EN | `CH 09`, `vhs-giro-mundo` | PASS (`t1=0.06s -> t2=1.16s`, 98s) |
| `-Hk-LYcavrw` | https://youtu.be/-Hk-LYcavrw | Rocky: Um Lutador (1976, pré-anos 80) — Trailer oficial (MGM) | ROCKY (1976) \| Official Trailer \| MGM | Amazon MGM Studios | 1976 | 2022-04-13 | arquivo original | EN | `CH 09`, `vhs-giro-mundo` | PASS (`t1=0.10s -> t2=1.15s`, 219s) |
| `4qjV0bB2V0Q` | https://youtu.be/4qjV0bB2V0Q | Rocky IV: Rocky vs. Drago (versão remontada 2021) — Trailer oficial (MGM) | Rocky IV: Rocky vs. Drago \| The Ultimate Director’s Cut \| Official Trailer | Amazon MGM Studios | 1985 / 2021 | 2021-09-30 | reedição | EN | `CH 09`, `vhs-giro-mundo` | PASS (`t1=0.10s -> t2=1.20s`, 185s) |
| `5PSNL1qE6VY` | https://youtu.be/5PSNL1qE6VY | Avatar (2009, pós-anos 80/90) — Trailer oficial HD (20th Century Studios) | Avatar \| Trailer Oficial (HD) \| 20th Century FOX | 20th Century Studios | 2009 | 2009-11-09 | arquivo original | EN | `CH 09`, `vhs-giro-mundo` | PASS (`t1=0.08s -> t2=1.14s`, 211s) |
| `8r01mk6F_Pk` | https://youtu.be/8r01mk6F_Pk | Jurassic Park (1993) — Bastidores: Criando os Dinossauros (documentário/making-of) | Making The Dinosaurs \| Jurassic Park Documentary (1993) \| Screen Bites | Screen Bites | 1993 | 2023-09-30 | retrospectiva / making-of | EN | `CH 09`, `vhs-giro-mundo` | PASS (`t1=0.03s -> t2=1.10s`, 1102s) |
| `AfUgRg4tjSY` | https://youtu.be/AfUgRg4tjSY | O Exterminador do Futuro 2 (1991) — Bastidores e efeitos visuais (making-of) | Terminator 2 Behind the Scenes — The Making of James Cameron's Sci-Fi Action Epic | StudioBinder | 1991 | 2023-03-13 | retrospectiva / making-of | EN | `CH 09`, `vhs-giro-mundo` | PASS (`t1=0.04s -> t2=1.12s`, 1171s) |
| `SJp8Csbm5AY` | https://youtu.be/SJp8Csbm5AY | Titanic (1997) — Bastidores das filmagens (making-of) | TITANIC (1997) \| Bastidores do filme cult de Leonardo DiCaprio | Epic Scenes | 1997 | 2021-07-14 | retrospectiva / making-of | EN | `CH 09`, `vhs-giro-mundo` | PASS (`t1=0.13s -> t2=1.32s`, 757s) |

---

## 2. Candidatos Rejeitados ou Não Incluídos (com Motivo e Substituto)

| ID | URL | Título / Assunto | Resultado YT.Player (2026-12-07) | Motivo da rejeição / decisão | Substituto adotado / Pendência |
|---|---|---|---|---|---|
| `8B57JdTkhm0` | https://youtu.be/8B57JdTkhm0 | Propaganda - Casas Pernambucanas - Ano 1982 | `ERROR: 150` (`playableInEmbed: false`) | Incorporação bloqueada pelo uploader | Substituído por `iGaWpvvzGvA` (Omo anos 80, `PASS`) |
| `KmVmoHg9zuU` | https://youtu.be/KmVmoHg9zuU | Cazuza - Exagerado (Video Oficial) | `ERROR: 150` (`UNPLAYABLE`) | Vídeo indisponível / bloqueado para embed | Substituído por `47ZKNyqn2RU` (Cazuza oficial, `PASS`) |
| `mAIj1w9TYyQ` | https://youtu.be/mAIj1w9TYyQ | Ayrton Senna — 1991 Brazilian GP Highlights (FORMULA 1) | `ERROR: 150` | FOM/F1 bloqueia incorporação externa no YouTube | Testados também `CVSgOIAOW7g`, `V-nPjHurBgA`, `NJIzaL3yMrQ`, `WSpTlkLw2IQ`, `e5sX4Xd4LFQ` — todos retornaram `ERROR: 150`. **Pendência aberta:** aguarda clipe da vitória de 1991 com embed liberado. O catálogo já conta com `gpPUsXyqh3s` (Senna no Roda Viva 1986) e `lmX2WY5XNVg` (Senna Banco Nacional 1991). |
| `CVSgOIAOW7g` | https://youtu.be/CVSgOIAOW7g | Ayrton Senna Wins The 1991 Brazilian GP (FORMULA 1) | `ERROR: 150` | FOM/F1 bloqueia incorporação externa | Ver pendência acima |
| `tEcL49XI1Io` | https://youtu.be/tEcL49XI1Io | Cazuza - Exagerado (Ao Vivo / Mixto Quente) | `PASS` | Descartado para evitar redundância com o clipe oficial `47ZKNyqn2RU` | Mantido `47ZKNyqn2RU` |
| `QOQFYULkvhU` | https://youtu.be/QOQFYULkvhU | Comercial da Cofap anos 80 ao 90 | `PASS` | Descartado por ser compilação de 135s; preferido spot único de 45s | Mantido `iGaWpvvzGvA` |
| `Y8LM6TeKv8Q` | https://youtu.be/Y8LM6TeKv8Q | Explosão do Columbia - Jornal Nacional | `PASS` | Descartado para evitar duplicação da mesma cobertura brasileira | Mantido `dwvKE9-4jc8` |
| `GU374D5B4Uc` | https://youtu.be/GU374D5B4Uc | AVATAR Behind The Scenes (2009) 4K | `PASS` | Descartado para manter proporção equilibrada (máximo 3 making-of no canal Cinema) | Mantidos `8r01mk6F_Pk`, `AfUgRg4tjSY`, `SJp8Csbm5AY` |

---

## 3. Evolução `v2.0.0` — 10 Fitas Temáticas, Prioridade PT-BR e Reserva Internacional (`+64` novos IDs únicos -> `276` totais)

Todos os 64 novos candidatos listados abaixo foram validados em `YT.Player` real em `http://localhost:8767/` no dia **2026-12-07**, confirmando estado `YT.PlayerState.PLAYING (1)` e avanço de `getCurrentTime()` (`t2 > t1`).

### Classificação de Idioma e Legendas
- **Português confirmado (`pt`):** áudio original em português ou dublagem brasileira legítima.
- **Legendado PT confirmado (`pt-sub`):** áudio original estrangeiro com legenda em português gravada ou faixa `pt-BR` confirmada (`E9pJa7GIR1Y`).
- **Reserva estrangeira (`en-reserve`):** vídeo estrangeiro sem áudio nem legenda manual em português confirmada; mantido em `reserveVideos` sem inclusão automática na programação principal.
- **Sem diálogos (`silent`):** `rHLcRS35yvs` (Jerry Lewis na máquina de escrever — cena muda).

### Novos Vídeos Validados em `v2.0.0` (`64/64 PASS`)
| ID | URL | Título editorial | Canal de origem | Época | Upload YT | Tipo | Idioma / Legendas | Fita destino | Validação (2026-12-07) |
|---|---|---|---|---|---|---|---|---|---|
| `Rora-tWsEsE` | https://youtu.be/Rora-tWsEsE | Fábio Jr. — Sem Limites Pra Sonhar (ao vivo) | fabiojrVEVO | Não confirmada | 2012-08-05 | clipe | PT confirmado | `vhs-musica` | PASS (`t1=0.21 -> t2=1.31`, 91s) |
| `vKMblxgqdaU` | https://youtu.be/vKMblxgqdaU | Fábio Jr. canta "Pai" no Domingão (1997, reupload) | Canal Recordação Sertaneja | 1997 | 2022-11-07 | clipe | PT confirmado | `vhs-musica` | PASS (`t1=0.19 -> t2=1.28`, 344s) |
| `DyO7vCWmTWI` | https://youtu.be/DyO7vCWmTWI | Fábio Jr. — Alma Gêmea no Estação Globo (2006) | Canal Recordando | 2006 | 2020-01-02 | clipe | PT confirmado | `vhs-musica` | PASS (`t1=0.04 -> t2=1.08`, 260s) |
| `tdtmU6WAWvM` | https://youtu.be/tdtmU6WAWvM | Gretchen — Freak le Boom Boom (TV Tupi, 1980) | Arquivo Nacional | 1980 | 2022-12-26 | clipe | PT confirmado | `vhs-musica` | PASS (`t1=0.02 -> t2=1.09`, 40s) |
| `WopxDvNGv8I` | https://youtu.be/WopxDvNGv8I | Gretchen — Conga Conga Conga no Globo de Ouro (reupload) | ANINHA TAGARELA | Anos 80 | 2010-05-06 | clipe | PT confirmado | `vhs-musica` | PASS (`t1=0.03 -> t2=1.11`, 151s) |
| `aZfhZ1wVTV0` | https://youtu.be/aZfhZ1wVTV0 | Rita Cadillac — É Bom Para o Moral (1984, reupload) | Meu Pedacinho | 1984 | 2025-11-29 | clipe | PT confirmado | `vhs-musica` | PASS (`t1=0.02 -> t2=1.07`, 194s) |
| `rHLcRS35yvs` | https://youtu.be/rHLcRS35yvs | Jerry Lewis — A Máquina de Escrever (1963) | Jérôme Labbé | 1963 | 2017-11-18 | humor | Sem diálogos (`silent`) | `vhs-humor` | PASS (`t1=0.05 -> t2=1.13`, 122s) |
| `bewXLpN8wxc` | https://youtu.be/bewXLpN8wxc | Jerry Lewis — The Nutty Professor (1963, trailer EN) | Paramount Movies Digital | 1963 | 2014-10-09 | trailer | Reserva EN | `vhs-humor` (reserva) | PASS (`t1=0.02 -> t2=1.07`, 135s) |
| `N8ejlvWLxzI` | https://youtu.be/N8ejlvWLxzI | Os Trapalhões — Abertura histórica (TV Globo) | TV Globo | Anos 80 | 2015-08-27 | tv | PT confirmado | `vhs-humor` | PASS (`t1=0.03 -> t2=1.11`, 83s) |
| `xu7P9MXqV2A` | https://youtu.be/xu7P9MXqV2A | Os Trapalhões — Programa completo (18/05/1986) | Videoteca do Jota | 1986-05-18 | 2023-10-31 | programa | PT confirmado | `vhs-humor` | PASS (`t1=0.02 -> t2=1.07`, 3011s) |
| `ywqUVs4Ntao` | https://youtu.be/ywqUVs4Ntao | A Praça É Nossa — Túnel do Tempo (30/08/1990) | A Praça É Nossa | 1990-08-30 | 2025-10-28 | programa | PT confirmado | `vhs-humor` | PASS (`t1=0.02 -> t2=1.06`, 4613s) |
| `1OUHVBhzb54` | https://youtu.be/1OUHVBhzb54 | Chaves — Um Porquinho de Cada Vez, pt. 1 (1974) | CanalCH | 1974 | 2024-12-30 | humor | PT dublagem SBT | `vhs-humor` | PASS (`t1=0.40 -> t2=1.50`, 712s) |
| `vvGZuUjCIvE` | https://youtu.be/vvGZuUjCIvE | Chaves — Remédio Duro de Engolir (1972) | FUCHTube | 1972 | 2015-01-30 | humor | PT dublagem SBT | `vhs-humor` | PASS (`t1=0.03 -> t2=1.09`, 440s) |
| `bAt5vWdX0YM` | https://youtu.be/bAt5vWdX0YM | Cassino do Chacrinha — Abertura (1982) | Douglas Zaffa | 1982 | 2014-02-01 | tv | PT confirmado | `vhs-auditorio-tv` | PASS (`t1=0.02 -> t2=1.07`, 29s) |
| `TOuiKWKhrzY` | https://youtu.be/TOuiKWKhrzY | Ritchie no Cassino do Chacrinha (28/05/1983) | lwramones | 1983-05-28 | 2023-10-26 | tv | PT confirmado | `vhs-auditorio-tv` | PASS (`t1=0.03 -> t2=1.09`, 317s) |
| `522LAo6dgYI` | https://youtu.be/522LAo6dgYI | Raul Gil — Arquivo do Raul: Raulzinho | Raul Gil Oficial | Retrospectiva | 2018-07-16 | retrospectiva | PT confirmado | `vhs-auditorio-tv` | PASS (`t1=0.07 -> t2=1.17`, 253s) |
| `bHCIrJRzv0o` | https://youtu.be/bHCIrJRzv0o | Clube do Bolinha — Abertura na Band (1988) | Canal Fita VT | 1988 | 2017-01-04 | tv | PT confirmado | `vhs-auditorio-tv` | PASS (`t1=0.03 -> t2=1.13`, 38s) |
| `MStynP79uRE` | https://youtu.be/MStynP79uRE | Clube do Bolinha — Abertura clássica (Band) | Silvio Cesar Moreira | Anos 80 | 2015-02-21 | tv | PT confirmado | `vhs-auditorio-tv` | PASS (`t1=0.03 -> t2=1.12`, 129s) |
| `TrO6VNxLbZI` | https://youtu.be/TrO6VNxLbZI | Domingão do Faustão — Chamada (04/1989) | alxqueiroz | 1989-04 | 2011-09-12 | tv | PT confirmado | `vhs-auditorio-tv` | PASS (`t1=0.03 -> t2=1.09`, 31s) |
| `ImtAUe9RV4s` | https://youtu.be/ImtAUe9RV4s | Faustão — Paralamas no Perdidos na Noite | Band Entretê | Retrospectiva | 2023-07-31 | retrospectiva | PT + legenda PT | `vhs-auditorio-tv` | PASS (`t1=0.02 -> t2=1.07`, 124s) |
| `bvEnM4HvIl0` | https://youtu.be/bvEnM4HvIl0 | Ira! no Perdidos na Noite (Band, 1988) | lwramones | 1988 | 2011-08-18 | tv | PT confirmado | `vhs-auditorio-tv` | PASS (`t1=0.05 -> t2=1.15`, 683s) |
| `tps5LOd009o` | https://youtu.be/tps5LOd009o | Inauguração do SBT com Silvio Santos (1981) | ABERT / Acervo SBT | 1981 | 2020-09-15 | tv | PT confirmado | `vhs-auditorio-tv` | PASS (`t1=0.02 -> t2=1.07`, 15s) |
| `eBRf_Eqeo-g` | https://youtu.be/eBRf_Eqeo-g | Programa Silvio Santos — Especial 40 anos SBT | Programa Silvio Santos | 2021-08-08 | 2021-08-08 | retrospectiva | PT confirmado | `vhs-auditorio-tv` | PASS (`t1=0.03 -> t2=1.13`, 7368s) |
| `wXoIjmei8k8` | https://youtu.be/wXoIjmei8k8 | Gugu — Estreia do Domingo Legal (1993) | Reuber Diirr | 1993 | 2023-01-17 | tv | PT confirmado | `vhs-auditorio-tv` | PASS (`t1=0.04 -> t2=1.13`, 900s) |
| `LKaoYR8GKjk` | https://youtu.be/LKaoYR8GKjk | Gugu — Passa ou Repassa com Beth Guzzo (1990) | Arquivo Marckezini | 1990 | 2017-03-17 | tv | PT confirmado | `vhs-auditorio-tv` | PASS (`t1=0.03 -> t2=1.09`, 540s) |
| `MJ5S5GIESdY` | https://youtu.be/MJ5S5GIESdY | Roque Santeiro — Abertura original (1985) | TV Globo | 1985 | 2015-08-11 | novela | PT confirmado | `vhs-novelas-cinema` | PASS (`t1=0.04 -> t2=1.14`, 53s) |
| `8Lbj2Ij4yTs` | https://youtu.be/8Lbj2Ij4yTs | Roque Santeiro — Bastidores José Wilker | Globoplay Novelas | 1985 | 2025-05-18 | bastidores | PT confirmado | `vhs-novelas-cinema` | PASS (`t1=0.03 -> t2=1.08`, 317s) |
| `LIvxtftrlxA` | https://youtu.be/LIvxtftrlxA | Roque Santeiro — Regina Duarte bastidores | Se Lig - Oficial | 1985 | 2025-03-22 | bastidores | PT confirmado | `vhs-novelas-cinema` | PASS (`t1=0.02 -> t2=1.07`, 345s) |
| `8Btq9PuwSxc` | https://youtu.be/8Btq9PuwSxc | O Exterminador do Futuro (1984) — Trailer Legendado | Repassando Oficial | 1984 | 2021-03-02 | trailer | Legendado PT | `vhs-novelas-cinema` | PASS (`t1=0.01 -> t2=1.07`, 189s) |
| `ezbkl0oafVg` | https://youtu.be/ezbkl0oafVg | O Exterminador do Futuro 2 (1991) — Trailer Dublado | Movie Trailers | 1991 | 2021-07-27 | trailer | PT dublado | `vhs-novelas-cinema` | PASS (`t1=0.01 -> t2=1.06`, 105s) |
| `D4lmusKvbHc` | https://youtu.be/D4lmusKvbHc | De Volta para o Futuro — Trailer 40 anos Legendado | Repassando Oficial | 1985 / 2025 | 2025-11-05 | trailer | Legendado PT | `vhs-novelas-cinema` | PASS (`t1=0.03 -> t2=1.10`, 54s) |
| `fLDR-YYK7jQ` | https://youtu.be/fLDR-YYK7jQ | Jurassic Park (1993) — Trailer Legendado | Repassando Oficial | 1993 | 2021-11-28 | trailer | Legendado PT | `vhs-novelas-cinema` | PASS (`t1=0.01 -> t2=1.07`, 80s) |
| `mPYfd6PCmYY` | https://youtu.be/mPYfd6PCmYY | Matrix (1999) — Trailer Dublado | PortalTrailers | 1999 | 2023-12-11 | trailer | PT dublado | `vhs-novelas-cinema` | PASS (`t1=0.02 -> t2=1.11`, 147s) |
| `2KnZac176Hs` | https://youtu.be/2KnZac176Hs | Matrix (1999) — Trailer Legendado | Arquivo de Trailers | 1999 | 2017-09-12 | trailer | Legendado PT | `vhs-novelas-cinema` | PASS (`t1=0.02 -> t2=1.12`, 142s) |
| `IH6_CA_ocqY` | https://youtu.be/IH6_CA_ocqY | Titanic (1997) — Trailer Oficial Legendado | 20th Century Studios Brasil | 1997 | 2023-01-10 | trailer | Legendado PT | `vhs-novelas-cinema` | PASS (`t1=0.02 -> t2=1.07`, 99s) |
| `E9pJa7GIR1Y` | https://youtu.be/E9pJa7GIR1Y | Rocky (1976) — Trailer Legendado | Repassando Oficial | 1976 | 2020-05-21 | trailer | Legendado PT (`pt-BR`) | `vhs-novelas-cinema` | PASS (`t1=0.05 -> t2=1.15`, 216s) |
| `kbwG-40uxWg` | https://youtu.be/kbwG-40uxWg | Avatar (2009) — Trailer Dublado | TeleFilms Plus | 2009 | 2025-03-09 | trailer | PT dublado | `vhs-novelas-cinema` | PASS (`t1=0.02 -> t2=1.11`, 99s) |
| `4_tiv9v964k` | https://youtu.be/4_tiv9v964k | Pálido Ponto Azul (Carl Sagan) — Guilherme Briggs | Guilherme Briggs | 1990 | 2012-08-10 | ciencia | PT confirmado | `vhs-ciencia-espaco` | PASS (`t1=0.02 -> t2=1.09`, 334s) |
| `Z5oIcZGnXps` | https://youtu.be/Z5oIcZGnXps | A última foto da Sonda Voyager (PT) | Mistérios do Espaço | 1990 | 2021-12-31 | ciencia | PT confirmado (`pt-BR`) | `vhs-ciencia-espaco` | PASS (`t1=0.06 -> t2=1.16`, 713s) |
| `nZYKDTenTIE` | https://youtu.be/nZYKDTenTIE | Telescópio Hubble completa 30 anos — Olhar Digital | Olhar Digital | 1990–2020 | 2020-04-24 | retrospectiva | PT confirmado | `vhs-ciencia-espaco` | PASS (`t1=0.04 -> t2=1.13`, 65s) |
| `w9IVexNZG6E` | https://youtu.be/w9IVexNZG6E | Telescópio Hubble 30 anos (PT) | Fatos Impactantes | 1990–2020 | 2020-12-26 | retrospectiva | PT confirmado | `vhs-ciencia-espaco` | PASS (`t1=0.03 -> t2=1.13`, 545s) |
| `iY8ulbAO6pE` | https://youtu.be/iY8ulbAO6pE | Mars Pathfinder (1997) — SpaceToday PT | SpaceToday | 1997 | 2019-03-16 | retrospectiva | PT confirmado | `vhs-ciencia-espaco` | PASS (`t1=0.04 -> t2=1.14`, 769s) |
| `AGNOOz5dzno` | https://youtu.be/AGNOOz5dzno | História da vacinação e erradicação da varíola no Brasil | Educação em Saúde | Retrospectiva | 2023-08-23 | ciencia | PT confirmado | `vhs-ciencia-espaco` | PASS (`t1=0.02 -> t2=1.12`, 882s) |
| `-AxIzuJt6Yo` | https://youtu.be/-AxIzuJt6Yo | Crime da Rua Cuba — Arquivo Vivo Ep. 01 | RECORD | 1988 | 2021-08-12 | retrospectiva | PT confirmado | `vhs-casos` | PASS (`t1=0.03 -> t2=1.12`, 1157s) |
| `aFYQQ4pfYJo` | https://youtu.be/aFYQQ4pfYJo | Caso Marcos Matsunaga (Yoki) — Depoimentos (2013) | Jornal da Gazeta | 2013-01-30 | 2013-01-30 | reportagem | PT confirmado | `vhs-casos` | PASS (`t1=0.02 -> t2=1.10`, 111s) |
| `n-BhbMPXZrY` | https://youtu.be/n-BhbMPXZrY | Caso Marcos Matsunaga (Yoki) — Detalhes investigação | Jornal da Gazeta | 2012-06-05 | 2012-06-05 | reportagem | PT confirmado | `vhs-casos` | PASS (`t1=0.01 -> t2=1.07`, 143s) |
| `sDNGGjUIPcI` | https://youtu.be/sDNGGjUIPcI | Caso Eliza Samudio — Sentença de Bruno (08/03/2013) | TV Brasil | 2013-03-08 | 2013-03-08 | reportagem | PT confirmado | `vhs-casos` | PASS (`t1=0.01 -> t2=1.07`, 39s) |
| `nQP8dfOPtj8` | https://youtu.be/nQP8dfOPtj8 | Caso Richthofen — SBT Repórter (2025) | SBT News | 2002 / 2025 | 2025-09-03 | retrospectiva | PT confirmado | `vhs-casos` | PASS (`t1=0.03 -> t2=1.09`, 3049s) |
| `vGRIuXESqco` | https://youtu.be/vGRIuXESqco | Escola Base — 20 anos depois (TV Brasil) | Kâmera Libre (TV Brasil) | 1994 / 2014 | 2014-03-21 | retrospectiva | PT confirmado | `vhs-casos` | PASS (`t1=0.01 -> t2=1.07`, 3039s) |
| `ZG2ekHDa9do` | https://youtu.be/ZG2ekHDa9do | Escola Base — Chamada Caminhos da Reportagem | TV Brasil | 2014-03-13 | 2014-03-13 | tv | PT confirmado | `vhs-casos` | PASS (`t1=0.01 -> t2=1.07`, 121s) |
| `SkX6MKU9gAQ` | https://youtu.be/SkX6MKU9gAQ | Evolução da Inteligência Artificial (BBC News Brasil) | BBC News Brasil | Retrospectiva | 2025-11-23 | retrospectiva | PT confirmado | `vhs-internet-tech` | PASS (`t1=0.02 -> t2=1.08`, 798s) |
| `mvU9-HrnhEM` | https://youtu.be/mvU9-HrnhEM | História da Inteligência Artificial (PT) | IA CLUBE | Retrospectiva | 2024-09-22 | retrospectiva | PT confirmado | `vhs-internet-tech` | PASS (`t1=0.03 -> t2=1.13`, 1729s) |
| `0_yLS5mB5-k` | https://youtu.be/0_yLS5mB5-k | Fantástico (1995) — O primeiro e-mail do programa | MCC | 1995 | 2022-06-23 | tv | PT confirmado | `vhs-internet-tech` | PASS (`t1=0.02 -> t2=1.11`, 42s) |
| `P9hitC7Szfo` | https://youtu.be/P9hitC7Szfo | Encerramento do Orkut (Jornal da Gazeta, 30/09/2014) | Jornal da Gazeta | 2014-09-30 | 2014-09-30 | reportagem | PT confirmado | `vhs-internet-tech` | PASS (`t1=0.04 -> t2=1.14`, 183s) |
| `sd6gF7G5aqo` | https://youtu.be/sd6gF7G5aqo | Orkut é encerrado (TV Brasil, 30/09/2014) | TV Brasil | 2014-09-30 | 2014-09-30 | reportagem | PT confirmado | `vhs-internet-tech` | PASS (`t1=0.02 -> t2=1.07`, 102s) |
| `ZfDw5l4gvDs` | https://youtu.be/ZfDw5l4gvDs | 20 anos das redes sociais — TV Cultura (2024) | Jornalismo TV Cultura | 2024-02-26 | 2024-02-26 | reportagem | PT confirmado | `vhs-internet-tech` | PASS (`t1=0.05 -> t2=1.14`, 401s) |
| `OKOhEd7nDdk` | https://youtu.be/OKOhEd7nDdk | MSN, ICQ e mIRC no Brasil (PT) | A VHS Antiga | Anos 90/2000 | 2025-11-13 | retrospectiva | PT confirmado | `vhs-internet-tech` | PASS (`t1=0.02 -> t2=1.08`, 789s) |
| `xHC2m3Ii3_M` | https://youtu.be/xHC2m3Ii3_M | A história do Orkut — TecMundo (PT) | TecMundo | 2004–2014 | 2018-07-31 | retrospectiva | PT confirmado | `vhs-internet-tech` | PASS (`t1=0.05 -> t2=1.15`, 737s) |
| `ZJLHdQ6VqAg` | https://youtu.be/ZJLHdQ6VqAg | Do Orkut ao Facebook no Brasil (PT) | Depois do Game Over | 2004–2014 | 2026-12-03 | retrospectiva | PT confirmado | `vhs-internet-tech` | PASS (`t1=0.16 -> t2=1.26`, 449s) |
| `KFSVZlkHHmM` | https://youtu.be/KFSVZlkHHmM | Deep Blue — Murray Campbell (IBM Research, EN) | IBM Research | 1997 / 2012 | 2012-05-10 | retrospectiva | Reserva EN | `vhs-internet-tech` (reserva) | PASS (`t1=0.05 -> t2=1.15`, 205s) |
| `NGZx5GAUPys` | https://youtu.be/NGZx5GAUPys | Artificial Intelligence (Computer History Museum, EN) | Computer History Museum | 2014 | 2014-11-17 | retrospectiva | Reserva EN | `vhs-internet-tech` (reserva) | PASS (`t1=0.07 -> t2=1.17`, 534s) |
| `qoinGjj60Fo` | https://youtu.be/qoinGjj60Fo | AlphaGo: 10 anos (Google DeepMind, EN) | Google DeepMind | 2016–2026 | 2026-03-10 | retrospectiva | Reserva EN | `vhs-internet-tech` (reserva) | PASS (`t1=0.03 -> t2=1.12`, 3228s) |
| `WXuK6gekU1Y` | https://youtu.be/WXuK6gekU1Y | AlphaGo: The Movie (Google DeepMind, EN) | Google DeepMind | 2017 | 2020-03-13 | programa | Reserva EN | `vhs-internet-tech` (reserva) | PASS (`t1=0.05 -> t2=1.15`, 5428s) |
| `g_cXa7_RQrM` | https://youtu.be/g_cXa7_RQrM | The Weird Story of YouTube's First Videos (EN) | toastedcherries | 2005 / 2024 | 2024-05-17 | retrospectiva | Reserva EN | `vhs-internet-tech` (reserva) | PASS (`t1=0.03 -> t2=1.08`, 728s) |

### Candidato Rejeitado / Indisponível na `v2.0.0`
| ID | URL | Assunto | Situação | Motivo |
|---|---|---|---|---|
| `6ysZtF-d0Cg` | https://youtu.be/6ysZtF-d0Cg | João Mineiro & Marciano no Clube do Bolinha | **Rejeitado (`ERROR`)** | Link indisponível na sondagem (`playabilityStatus: ERROR`). Mantidas as aberturas do Clube do Bolinha (`bHCIrJRzv0o`, `MStynP79uRE`). |

---

## 4. Curadoria Incremental `v2.1.0` — Limpeza de Idioma, Duplicação Editorial e Clássicos PT-BR (2026-12-08)

Registro estruturado completo disponível em [docs/curadoria-registro.json](curadoria-registro.json) (`305` registros).

### 4.1 Política de Áudio e Reaproveitamento Incremental
- **Reaproveitamento:** todos os IDs em português já validados em `YT.Player` em `v1.2.0`/`v2.0.0` tiveram seu status de incorporação reaproveitado sem re-teste desnecessário.
- **Áudio (`audioQuality`):** em ambiente de teste automatizado headless com iframe cross-origin do YouTube, **não há medição acústica confiável do áudio interno**; portanto, todos os itens registram honestamente `áudio pendente (não verificado acusticamente em headless)`.

### 4.2 Remoção Estrita de Vídeos em Inglês sem Legenda PT da Programação Ativa
- **Clipes musicais EN sem legenda PT (`21` IDs movidos para `reserveVideos`):** `PIb6AZdTr-A`, `sOnqjkJTMaA`, `lDK9QqIzhwk`, `1w7OgIMMRc4`, `f4Mc-NYPHaQ`, `k2C5TjS2sh4`, `Rauz5mvzVyo`, `s__rX_WL100`, `6p-lDYPR2P8`, `GaJcBJQi7bY`, `qeMFqkcPYcg`, `VbD_kBJc_gI`, `hTWKbfoikeg`, `6hzrDeceEKc`, `xwtdhWltSIg`, `CxKWTzr-k6s`, `GLvohMXgcBo`, `n6P0SitRwy8`, `CD-E-LDc384`, `6Ejga4kJUts`, `XFkzRNyygfk`.
- **Clipes musicais EN mantidos com faixa `pt`/`pt-BR` manual verificada no `YT.Player` (`8` IDs):** `djV11Xbc914`, `aGCdLKXNF3w`, `aGSKrC7dGcY`, `dQw4w9WgXcQ`, `yPYZpwSpKmA`, `C2xel6q0yao`, `wTP2RUD_cL0`, `OMOGaugKpzs`.
- **Esportes EN sem legenda PT (`3` IDs movidos para `reserveVideos`):** `Yi_5xbd5xdE`, `VlbC8q4VkL4`, `o-urnlaJpOA` (substituídos na grade ativa por `HIBXtZkc3KA` Basquete Feminino Mundial 1994 e `2lRTPtpk67g` César Cielo Pequim 2008 em PT).
- **Canal `CH 08` (`GIRO PELO MUNDO`) e `bVDu_i5GSoU`:** removidos todos os `14` itens `en-reserve` de `CH 08` + `bVDu_i5GSoU`, substituindo por programação 100% em português (`27` itens PT).

### 4.3 Eliminação de Duplicações Editoriais (`9` IDs removidos)
| ID removido | Motivo da remoção | Versão mantida |
|---|---|---|
| `iB_fwzOE4_Q` | Upload duplicado do clipe *Tempo Perdido* | `qHJ8CIM4jCw` (+ `tI9kSZgMLsc` ao vivo) |
| `MStynP79uRE` | Segunda abertura do *Clube do Bolinha* | `bHCIrJRzv0o` (Band 1988) |
| `2KnZac176Hs` | Trailer legendado redundante de *Matrix* | `mPYfd6PCmYY` (trailer dublado PT) |
| `w9IVexNZG6E` | Segunda retrospectiva dos 30 anos do *Hubble* | `nZYKDTenTIE` (Olhar Digital) |
| `sd6gF7G5aqo` | Segunda cobertura do encerramento do *Orkut* | `P9hitC7Szfo` (Jornal da Gazeta) |
| `ZG2ekHDa9do` | Chamada curta da íntegra de *Escola Base* | `vGRIuXESqco` (íntegra TV Brasil, 50 min) |
| `tGACrYf63w8` | Terceira retrospectiva sobre fertilização in vitro | `8zA7DFpplZY` e `GdvrjQ5zLSU` |
| `mvU9-HrnhEM` | Documentário redundante sobre História da IA | `SkX6MKU9gAQ` (BBC News Brasil) |
| `Z6giPh_qD9k` | Segunda reportagem curta sobre Rock in Rio 1985 | `l4KK7ec16XA` (+ retrospectiva `ftPdUVeAp-c`) |

### 4.4 Novos Clássicos Icônicos em PT-BR Acrescentados (`25` IDs — `25/25 PASS` em `YT.Player`)
- **Fita 2 (`MÚSICA & CLIPES`):** `VBAzZ9FNSHY` (Tim Maia 1986), `KQ16qIe2qns` (Raul Seixas 1981), `Pia8EBfzhF8` (Balão Mágico), `wzXWlWPPHU0` (Elis Regina 1976), `ITg7bmIsi7s` (Kid Abelha), `3IIeLgFXFGc` (Blitz 1982), `kiyvRs7JEAU` (Ultraje a Rigor), `QhoFgl8ov4Y` (Roupa Nova).
- **Fita 3 (`HUMOR & COMÉDIA`):** `KfsmDmN7Hy8` (Escolinha do Professor Raimundo 1989), `HJsZhcJHh9E` (TV Pirata abertura Globo), `SdIEOvyGfHs` (Sai de Baixo).
- **Fita 5 (`NOVELAS & CINEMA`):** `VADMqDK9W9k` (Vale Tudo 1988/1989), `Bw1WBruxjDE` (O Rei do Gado 1996), `JSWgOhRjJmo` (Central do Brasil 1998 trailer), `XPuMu_ENzlg` (O Auto da Compadecida 2000 trailer).
- **Fita 6 (`ESPORTE HISTÓRICO`):** `HIBXtZkc3KA` (Basquete Feminino Mundial 1994 Band), `2lRTPtpk67g` (César Cielo Pequim 2008).
- **Fita 7 (`CIÊNCIA, MEDICINA & ESPAÇO`):** `BWqIL4-RJ70` (Marcos Pontes Missão Centenário 2006 AEB), `NVkJA5difuk` (Projeto Genoma Xylella 2000).
- **Fita 8 (`HISTÓRIA, POLÍTICA & MUNDO`):** `LMlp7dy1g5M` (Guerra no Golfo 1991 Plantão Globo).
- **Fita 9 (`CASOS & REPERCUSSÃO`):** `I1wBnsDe7fY` (Caso Isabella Nardoni JN 18/04/2008), `P7Th38wufo0` (Sequestro do ônibus 174, 2000, Jornal da Record).
- **Fita 10 (`INTERNET & TECNOLOGIA`):** `AJr0No21Ibk` (Início da Internet no Brasil 1996), `AA_A7KeZn24` (TK-85 anos 80), `mWtCyENIezg` (Microcomputadores anos 80).

---

## 5. Adendo `v2.1.1` — Retorno dos Clipes Musicais Internacionais (`2026-12-08`)

- **Exceção autorizada pelo usuário:** videoclipes musicais clássicos dos anos 80 e 90 no idioma original (`lang: "music-en"`) não precisam de legenda em português e retornam à programação ativa.
- **Clipes restaurados (`21` IDs):** movidos de `vhs-musica.reserveVideos` para `vhs-musica.videos` (`65` clipes ativos), `CH 03` (`MTV ANOS 80`, `36` itens) e `CH 04` (`MTV 90s & ROCK BR`, `27` itens), com correção de década (`"80"` → `"90"`) para os `6` clipes de 1991–1995 (`hTWKbfoikeg`, `6hzrDeceEKc`, `xwtdhWltSIg`, `CxKWTzr-k6s`, `GLvohMXgcBo`, `n6P0SitRwy8`).
- **Totais atualizados (`v2.1.1`):** **`255` IDs únicos ativos** (`PT`, `pt-sub`, `silent` e `music-en`) e **`37` IDs únicos opcionais em `reserveVideos`** (apenas conteúdos falados em inglês fora da música).

---

## 6. Adendo `v2.2.0` — VJs da MTV Brasil, Memória Afetiva e Coberturas Históricas (`30` novos IDs PT-BR)

- **VJs da MTV Brasil (`11` IDs + Mamonas no Faustão → `vhs-musica` / `CH 04`):** João Gordo (`3voTni5vJm4`), Marina Person (`wEYCpfJBE6E`), Luiz Thunderbird (`kgbUt-rkByw`, `gh1InVSR_oA`), Zeca Camargo (`MqDQGzgO1YI`, `rJXRERTeSco`), Cazé Peçanha (`uP061WtlPsk`), Gastão Moreira (`0BOleHflcT4`), Sabrina Parlatore (`iurCtqJfinw`), Marcos Mion (`LMrVMKlmDco`), Astrid Fontenelle (`df3ytUaQJy0`) e Mamonas Assassinas no Faustão (`6aXnl_Lpn3U`).
- **Humor & Memória Afetiva (`3` IDs → `vhs-humor` / `CH 05`):** Hermes e Renato — *Piróquio* (`BOpI1oavSKY`), Hebe/Nair Bello/Lolita Rodrigues no Jô (`O6BliZJIb5Q`) e Ruth Lemos — *"Sanduíche-iche"* (`m7CGm2qPtBo`).
- **Auditório, Thammy & Gretchen (Antes/Depois) e Clássicos da TV BR (`11` IDs → `vhs-auditorio-tv` / `CH 05`):** Gretchen e Thammy no Programa H (`WISxeY0vYI8`, antes da transição), Thammy Miranda no Programa do Porchat (`pkknnbkhWj0`, após transição de gênero), Van Damme & Gretchen no Domingo Legal (`fDlLB98tah4`), Mamonas no Programa Livre (`8UhZE2-SCrI`), Olimpíadas do Faustão (`n-TR1vI-Ud0`), TV CRUJ (`nCpfNwChiWU`), Telecurso 2000 (`8S9NMUF7eCY`), Show do Milhão (`go7T_YKomWs`), Sítio do Picapau Amarelo 1977 (`EJVNU8GXOmA`), Bozo 1981 (`gwanzvIPGpM`) e Concurso Morena do Tchan 1997 (`cv1l6sZvA4M`).
- **Novelas (`2` IDs → `vhs-novelas-cinema` / `CH 09`):** *Vamp* 1991 (`StJQRYRSy90`) e *A Viagem* 1994 (`7noQL2oXpZw`).
- **Política Brasil & Mundo (`2` IDs → `vhs-historia-mundo` / `CH 07` e `CH 08`):** Plantão Globo do ataque a Jair Bolsonaro em Juiz de Fora em 06/09/2018 (`RsgjuLfvk1s`) e Análise do Fantástico sobre o atentado contra Donald Trump na Pensilvânia em 13/07/2024 (`DL5YUGtQLUo`).
- **Totais atualizados (`v2.2.0`):** **`285` IDs únicos ativos**, **`37` IDs na reserva opcional** e **`322` IDs únicos totais no `VIDEO_META`**.

---

## 7. Adendo `v2.3.0` — Expansão de Memória Afetiva e Marcos Sui Generis (`+102` IDs)

- **10 novos marcos por fita temática + 2 demonstrações icônicas da Tesla (`102` IDs verificados com `playableInEmbed=true`, `status=OK` e `oEmbed HTTP 200`):**
  - **Fita 1 (`COMERCIAIS & JINGLES`, `+10` → `63`):** *Um Novo Tempo* (Globo), Embratel DDD, C&A Sebastian, Chocolate Surpresa, Estrela Genius, Havaianas Chico Anysio, Baixinho da Kaiser, Nescau, Grendene/Xuxa e Dollynho.
  - **Fita 2 (`MÚSICA & CLIPES`, `+10` → `87`):** Trem da Alegria, Kaoma (*Lambada*), Menudo no Brasil (1985), Xuxa (*Ilariê*), Angélica (*Vou de Táxi*), Chitãozinho & Xororó (*Evidências*), Sidney Magal, Wando, Michael Jackson (*Pelourinho/Dona Marta*) e Jorge Ben Jor (*País Tropical*).
  - **Fita 3 (`HUMOR & COMÉDIA`, `+10` → `22`):** *Porta dos Desesperados*, *Organizações Tabajara*, *Câmera Escondida* (Ivo Holanda), *Chapolin Colorado*, *Viva o Gordo* (Zé da Galera), Ronald Golias (*Bronco*), Tom Cavalcante (*João Canabrava*), Mussum & Zacarias, *Pânico na TV* (*Sandálias da Humildade*) e *CQC Top Five*.
  - **Fita 4 (`AUDITÓRIO & TV`, `+10` → `53`):** *Churrasqueira Controle Remoto* (Faustão 1994), Silvio Santos no tanque d'água (1992), *Banheira do Gugu*, *Teste de DNA* (Ratinho), *Cassino do Chacrinha* (1984), Fofão no *Balão Mágico*, Clodovil (*Provocações*), selinhos da Hebe, *Glub-Glub* e *Zebrinha do Fantástico*.
  - **Fita 5 (`NOVELAS & CINEMA`, `+10` → `27`):** *Pantanal* (1990), *Tieta* (1989), *Senhora do Destino* (Nazaré Tedesco), *Avenida Brasil*, *O Clone*, *Carrossel* (1991), *Cidade de Deus*, *Tropa de Elite*, *E.T. — O Extraterrestre* (legendado PT) e *Os Saltimbancos Trapalhões*.
  - **Fita 6 (`ESPORTE HISTÓRICO`, `+10` → `20`):** fratura de Anderson Silva (UFC 168), 1ª derrota de Mike Tyson para Buster Douglas (1990), Brasil 1 × 7 Alemanha (2014), Especial Ayrton Senna, Vanderlei Cordeiro de Lima (Atenas 2004), Daiane dos Santos (2003), cabeçada de Zidane (2006), Maradona (*La Mano de Dios*, 1986), Maguila × Holyfield e gol de falta de Ronaldinho (2002).
  - **Fita 7 (`CIÊNCIA, MEDICINA & ESPAÇO`, `+10` → `24`):** Apollo 11 / 1ª caminhada na Lua (1969), Césio-137 (1987), Cometa Halley (1986), AIDS no Brasil (TV Cultura), 1ª foto de Buraco Negro (2019), James Webb (2022), pouso Falcon Heavy (2018), Instituto Butantan, Base de Alcântara (2003) e Mônica Calazans (1ª vacinada Covid-19 no Brasil, 2021).
  - **Fita 8 (`HISTÓRIA, POLÍTICA & MUNDO`, `+10` → `51`):** assassinato de JFK (1963), cadeirada de Datena em Pablo Marçal (TV Cultura 2024), debate Lula × Collor (1989), Boate Kiss (2013), TAM 3054 (2007), Brumadinho (2019), Junho de 2013, Greve dos Caminhoneiros (2018), início da pandemia no Brasil (2020) e Praça da Paz Celestial (1989).
  - **Fita 9 (`CASOS & REPERCUSSÃO`, `+10` → `18`):** ET de Varginha (1996), Grávida de Taubaté (2012), Caso Eloá (2008), Daniella Perez (1992), Maníaco do Parque (1998), Tim Lopes (2002), PC Farias (1996), Caso Evandro (1992), Lázaro Barbosa (2021) e Lava Jato.
  - **Fita 10 (`INTERNET & TECNOLOGIA`, `+12` → `22`):** internet discada (56k), história do Windows 95/98, Bug do Milênio (1999), Mega Drive/consoles Tectoy, Lan Houses anos 2000, evolução dos celulares, 1º iPhone (2007, legendado PT), Deep Blue × Kasparov (1997), primeiros memes do YouTube Brasil, fim das locadoras VHS/DVD, vidro do Tesla Cybertruck quebrando (2019) e novo Tesla Roadster "voando" (out/2026).
- **Totais atualizados (`v2.3.0`):** **`387` IDs únicos ativos**, **`37` IDs na reserva opcional** e **`424` IDs únicos totais no `VIDEO_META`**.

---

## 8. Adendo `v2.4.0` — Nostalgia, Cultura e Conhecimento Escolar (`+100` IDs)

- **10 novos marcos por fita temática (`100` IDs verificados com `playableInEmbed=true`, `status=OK` e `oEmbed HTTP 200`):**
  - **Fita 1 (`COMERCIAIS & JINGLES`, `+10` → `73`):** Folha de S.Paulo "Hitler" (Washington Olivetto), Zé Gotinha, Ação da Cidadania (Betinho), Kolynos, Despedida da Kombi, Pogobol Estrela, Skol, Yakult (Sandy & Júnior), Natal SBT (1989) e Anos 70 (censura e comunicação).
  - **Fita 2 (`MÚSICA & CLIPES`, `+10` → `97`):** Festivais da MPB, Bossa Nova (*Garota de Ipanema*), Luiz Gonzaga (*Asa Branca*), Cartola (*O Mundo É um Moinho*), Secos & Molhados (1973), Roberto Carlos Especial (1987), Racionais MC's (VMB 1998), Gilberto Gil (*Aquele Abraço*), Milton Nascimento (*Maria, Maria*) e Queen no Live Aid (1985).
  - **Fita 3 (`HUMOR & COMÉDIA`, `+10` → `32`):** Charles Chaplin (*Tempos Modernos* 1936, mudo), Mazzaropi (*Jeca Tatu*), Chico Anysio (Justo Veríssimo), Costinha, Paulo Silvino (*Severino*), *A Grande Família*, *Os Normais*, *Mr. Bean* (mudo), *Porta dos Fundos* e Paulo Gustavo (*Dona Hermínia*).
  - **Fita 4 (`AUDITÓRIO & TV`, `+10` → `63`):** Inauguração da TV Tupi (1950), 1ª transmissão em cores (Festa da Uva 1972), 1º Jornal Nacional (1969), *Cocoricó*, *X-Tudo*, *Jô Soares Onze e Meia* (SBT), *Globo Rural*, BBB 1 (2002), 1º Teleton (1998) e último dia da Rede Manchete (1999).
  - **Fita 5 (`NOVELAS & CINEMA`, `+10` → `37`):** *Escrava Isaura* (1976), *O Pagador de Promessas* em Cannes (1962, legendado PT), Cinema Novo / Glauber Rocha, *Viagem à Lua* (1902), *O Bem-Amado* (1973), *Chiquititas* (1997), *Que Rei Sou Eu?* (1989), *Toy Story* (1995), *Star Wars* (1977) e Oscar de *Ainda Estou Aqui* (2025).
  - **Fita 6 (`ESPORTE HISTÓRICO`, `+10` → `30`):** Milésimo gol de Pelé (1969), Maracanazo (1950), Joaquim Cruz (1984), Maria Esther Bueno, Rebeca Andrade (Paris 2024), Rayssa Leal (Tóquio 2020), Usain Bolt (Rio 2016 PT), Nadia Comăneci (1976 PT), Michael Jordan (1998 PT) e Ouro Olímpico no Maracanã (Rio 2016).
  - **Fita 7 (`CIÊNCIA, MEDICINA & ESPAÇO`, `+10` → `34`):** Santos Dumont / 14-Bis (1906), Eclipse de Sobral (1919), Yuri Gagarin (1961), Carlos Chagas (1909), Rosalind Franklin / DNA (1953), Penicilina (1928), Marie Curie, Estação Espacial Internacional (ISS), Bóson de Higgs (2012) e Camada de Ozônio (1987).
  - **Fita 8 (`HISTÓRIA, POLÍTICA & MUNDO`, `+10` → `61`):** Inauguração de Brasília (1960), Ditadura Militar e AI-5, FEB na 2ª Guerra, Hiroshima & Nagasaki (1945), Martin Luther King (*Eu Tenho um Sonho*, legendado PT), Fim da URSS (1991), Criação do SUS (1988), Eco-92, Tsunami de 2004 e Invasão da Ucrânia (2022).
  - **Fita 9 (`CASOS & REPERCUSSÃO`, `+10` → `28`):** Noite Oficial dos OVNIs (1986), Assalto ao Banco Central em Fortaleza (2005), Vladimir Herzog (1975), Chico Mendes (1988), Bateau Mouche (1988), Palace II (1998), Sequestro de Patrícia Abravanel / Silvio Santos (2001), Mensalão (2012), Dorothy Stang (2005) e Operação Prato (1977).
  - **Fita 10 (`INTERNET & TECNOLOGIA`, `+10` → `32`):** Alan Turing & Enigma, Tim Berners-Lee / WWW, Como funciona o VHS, Walkman/K7/Discman/CD, História da Kodak, Orelhão/Fax/Pager 1995, Início do YouTube (2005), AlphaGo (2016), Urna Eletrônica Brasileira (1996) e PIX (2020).
- **Totais atualizados (`v2.4.0`):** **`487` IDs únicos ativos**, **`37` IDs na reserva opcional** e **`524` IDs únicos totais no `VIDEO_META`**.

---

## 9. Adendo `v2.4.1` — Marcos Históricos, Moda e Tecnologia (`+6` IDs)

- **História, Política & Mundo (`vhs-historia-mundo` / `CH 07` e `CH 08`, `+3` → `64`):** Massacre de Munique 1972 (`o8awEOR61i0`, DW Brasil), Industrialização da China (`3esZkmffbOI`, BBC News Brasil) e Prisão de Lula em 07/04/2018 (`QVKhQhk0RIY`, Jornal O Globo).
- **Auditório & TV (`vhs-auditorio-tv` / `CH 05`, `+2` → `65`):** A Era das Supermodelos e Moda nos Anos 90 (`Buh5bBtmnPM`) e Gisele Bündchen na abertura da Rio 2016 (`cAHc0hPRKAA`).
- **Internet & Tecnologia (`vhs-internet-tech`, `+1` → `33`):** Steve Jobs apresenta o 1º MacBook Air no envelope pardo (Macworld 2008, legendado em PT, `Uo9LL0-zTCg`).
- **Totais atualizados (`v2.4.1`):** **`493` IDs únicos ativos**, **`37` IDs na reserva opcional** e **`530` IDs únicos totais no `VIDEO_META`**.

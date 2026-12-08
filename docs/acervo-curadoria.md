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

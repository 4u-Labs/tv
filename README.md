# TV Retrô — 4u-Labs

Experiência nostálgica interativa no navegador com uma **TV CRT Blaupunkt**, um **videocassete Panasonic NV-G9**, controle remoto retrô e um móvel de madeira com fitas VHS fotorrealistas — reproduzindo comerciais clássicos, videoclipes da MTV, apresentações históricas e reportagens da TV brasileira e mundial via **YouTube IFrame Player API**.

🌐 **Acessar Online:** [https://4u.ia.br/app/tv/](https://4u.ia.br/app/tv/) · **Apresentação:** [landing.html](landing.html)

## Recursos Principais
- **Hardware Interativo Fotorrealista + Controle Remoto Compacto:** Botões físicos mapeados em cima do aparelho (`POWER`, `EJECT`, `VCR/TV`, `PLAY`, `PAUSE`, `STOP`, `REW`, `FF`, `REC`, teclado numérico `0–9`, `CHANNEL ▲/▼`, tampa de ajustes e **10 fitas temáticas em duas colunas no móvel**) acompanhados de controle remoto compacto com 10 botões (`PWR`, `PLAY/PAUS`, `ANT/PREV`, `PRÓX/NEXT`, `CH−`, `CH+`, `VOL−`, `VOL+`, `MUDO/MUTE`, `FITAS/TAPES`) com alvos de toque `>= 44×44 px` no celular.
- **Visores Dinâmicos VFD & LED:** Visor verde fluorescente do videocassete (`CH01`..`CH09`, `PLAY`, `PAUS`, `STOP`, `EJCT`, `FF>>`, `<<RW`) e display LED vermelho de 2 dígitos da TV (`01`..`09`, `AV`).
- **Busca Inteligente Local + IA Semântica Opcional (`v2.5.0`):**
  - Barra de busca discreta no topo do computador (substituindo o antigo aviso de ligar) e botão de lupa (`>= 44×44 px`) com modal adaptado no celular, unificados com a busca da estante VHS ([js/search-engine.js](js/search-engine.js)).
  - **Motor Híbrido 100% Local:** normalização de acentos e pontuação, correspondência por fronteira de palavra, tolerância conservadora a erros de digitação, entidades estruturadas com desambiguação (ex.: `Lula — política` vs. `Zóio de Lula — música`) e camada opcional de **IA semântica local** em Web Worker usando o modelo auto-hospedado [`sentence-transformers/static-similarity-mrl-multilingual-v1`](models/static-mrl-multilingual-v1-d256-int8/) (`256d INT8`, ~27,08 MiB / 28,4 MB, licença **Apache-2.0**, carregamento sob demanda sem envio de consultas a terceiros). Documentação completa em [docs/busca-inteligente.md](docs/busca-inteligente.md).
- **493 Vídeos Únicos Ativos + 37 Reservas EN (10 Fitas Temáticas + 9 Canais):** Veja a curadoria completa em [docs/acervo-curadoria.md](docs/acervo-curadoria.md) e [docs/curadoria-registro.json](docs/curadoria-registro.json).
- **Gravar Minha Fita (VHS Customizada):** Cole seus próprios links ou IDs do YouTube para criar fitas VHS salvas localmente no navegador (`localStorage`).
- **Efeitos CRT & Áudio Sintetizado:** Scanlines sutis opcionais, trava de toque na tela CRT com desbloqueio em 3 toques, tela azul clássica de videocassete no `STOP`, chuvisco animado em Canvas e efeitos sonoros gerados via Web Audio API.
- **Bilíngue (PT-BR / EN), Acessível & PWA:** Seletor `PT | EN` completo, modais com gestão de foco (`Tab`/`Shift+Tab`, `Escape`, `inert`), Service Worker isolado (`tv-retro-*`) e botão de instalação PWA. A interface pode funcionar offline em cache local, mas assistir aos vídeos do YouTube exige conexão com a internet.

## Testes
```bash
node --check sw.js js/app.js js/catalog.js js/audio.js js/i18n.js js/modal-a11y.js js/pwa.js
node --test tests/*.test.cjs
```

## Licença
Distribuído sob a licença **MIT**. Desenvolvido por [Fabiano Braga / 4U.IA.BR](https://4u.ia.br/).

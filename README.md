# TV Retrô — 4u-Labs

Experiência nostálgica interativa no navegador com uma **TV CRT Blaupunkt**, um **videocassete Panasonic NV-G9**, controle remoto retrô e um móvel de madeira com fitas VHS fotorrealistas — reproduzindo comerciais clássicos, videoclipes da MTV, apresentações históricas e reportagens da TV brasileira e mundial via **YouTube IFrame Player API**.

🌐 **Acessar Online:** [https://4u.ia.br/app/tv/](https://4u.ia.br/app/tv/)

## Recursos Principais
- **Hardware Interativo Fotorrealista + Controle Remoto Compacto:** Botões físicos mapeados em cima do aparelho (`POWER`, `EJECT`, `VCR/TV`, `PLAY`, `PAUSE`, `STOP`, `REW`, `FF`, `REC`, teclado numérico `0–9`, `CHANNEL ▲/▼`, tampa de ajustes e 5 fitas no móvel) acompanhados de controle remoto compacto com 10 botões (`PWR`, `PLAY/PAUS`, `ANT/PREV`, `PRÓX/NEXT`, `CH−`, `CH+`, `VOL−`, `VOL+`, `MUDO/MUTE`, `FITAS/TAPES`) adaptado para desktop, tablet e celular.
- **Visores Dinâmicos VFD & LED:** Visor verde fluorescente do videocassete (`CH01`..`CH09`, `PLAY`, `PAUS`, `STOP`, `EJCT`, `FF>>`, `<<RW`) e display LED vermelho de 2 dígitos da TV (`01`..`09`, `AV`).
- **212 Vídeos Verificados em 9 Canais + 5 Fitas VHS Ampliadas:**
  - `COMERCIAIS 80/90` (`49` entradas — comerciais brasileiros dos anos 80 e 90)
  - `CLIPES MTV` (`48` entradas — clipes internacionais 80s/90s, Rock BR, Rock in Rio 1985 e estreia da MTV Brasil)
  - `ARQUIVO TV BRASIL` (`32` entradas — aberturas clássicas, vinhetas, esporte, medicina, ciência e entrevistas históricas do *Roda Viva*)
  - `POLÍTICA BRASIL` (`29` entradas — acontecimentos históricos e registros institucionais neutros)
  - `GIRO PELO MUNDO` (`48` entradas — marcos mundiais, esporte, medicina, ciência, exploração espacial e trailers/bastidores de cinema do `CH 09`)
  - Canal dedicado `CH 09 — CINEMA — TRAILERS` (`13` entradas) e `CH 06 — MIX RETRÔ` (`33` entradas), com fallback automático em caso de erro de incorporação e documentação completa de curadoria em [docs/acervo-curadoria.md](docs/acervo-curadoria.md).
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

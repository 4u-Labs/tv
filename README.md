# TV Retrô — 4u-Labs

Experiência nostálgica interativa no navegador com uma **TV CRT Blaupunkt**, um **videocassete Panasonic NV-G9**, controle remoto retrô e um móvel de madeira com fitas VHS fotorrealistas — reproduzindo comerciais clássicos, videoclipes da MTV, apresentações históricas e reportagens da TV brasileira e mundial via **YouTube IFrame Player API**.

🌐 **Acessar Online:** [https://4u.ia.br/app/tv/](https://4u.ia.br/app/tv/) · **Apresentação:** [landing.html](landing.html)

## Recursos Principais
- **Hardware Interativo Fotorrealista + Controle Remoto Compacto:** Botões físicos mapeados em cima do aparelho (`POWER`, `EJECT`, `VCR/TV`, `PLAY`, `PAUSE`, `STOP`, `REW`, `FF`, `REC`, teclado numérico `0–9`, `CHANNEL ▲/▼`, tampa de ajustes e **10 fitas temáticas em duas colunas no móvel**) acompanhados de controle remoto compacto com 10 botões (`PWR`, `PLAY/PAUS`, `ANT/PREV`, `PRÓX/NEXT`, `CH−`, `CH+`, `VOL−`, `VOL+`, `MUDO/MUTE`, `FITAS/TAPES`) com alvos de toque `>= 44×44 px` no celular.
- **Visores Dinâmicos VFD & LED:** Visor verde fluorescente do videocassete (`CH01`..`CH09`, `PLAY`, `PAUS`, `STOP`, `EJCT`, `FF>>`, `<<RW`) e display LED vermelho de 2 dígitos da TV (`01`..`09`, `AV`).
- **276 Vídeos Verificados em 10 Fitas Temáticas + 9 Canais:**
  1. `COMERCIAIS & JINGLES`
  2. `MÚSICA & CLIPES`
  3. `HUMOR & COMÉDIA`
  4. `AUDITÓRIO & TV`
  5. `NOVELAS & CINEMA`
  6. `ESPORTE HISTÓRICO`
  7. `CIÊNCIA, MEDICINA & ESPAÇO`
  8. `HISTÓRIA, POLÍTICA & MUNDO`
  9. `CASOS & REPERCUSSÃO`
  10. `INTERNET & TECNOLOGIA`
  - Prioridade explícita para áudio em português, dublagem legítima e legendas em português verificadas; acervo estrangeiro sem PT mantido em reserva opcional sem entrar automaticamente na programação principal.
  - Busca sem acentos, filtros por década/formato/reserva e documentação completa em [docs/acervo-curadoria.md](docs/acervo-curadoria.md).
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

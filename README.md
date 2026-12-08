# TV Retrô — 4u-Labs

Experiência nostálgica interativa no navegador com uma **TV CRT Blaupunkt**, um **videocassete Panasonic NV-G9**, controle remoto retrô e um móvel de madeira com fitas VHS fotorrealistas — reproduzindo comerciais clássicos, videoclipes da MTV, apresentações históricas e reportagens da TV brasileira e mundial via **YouTube IFrame Player API**.

🌐 **Acessar Online:** [https://4u.ia.br/app/tv/](https://4u.ia.br/app/tv/) · **Apresentação:** [landing.html](landing.html)

## Recursos Principais
- **Hardware Interativo Fotorrealista + Controle Remoto Compacto:** Botões físicos mapeados em cima do aparelho (`POWER`, `EJECT`, `VCR/TV`, `PLAY`, `PAUSE`, `STOP`, `REW`, `FF`, `REC`, teclado numérico `0–9`, `CHANNEL ▲/▼`, tampa de ajustes e **10 fitas temáticas em duas colunas no móvel**) acompanhados de controle remoto compacto com 10 botões (`PWR`, `PLAY/PAUS`, `ANT/PREV`, `PRÓX/NEXT`, `CH−`, `CH+`, `VOL−`, `VOL+`, `MUDO/MUTE`, `FITAS/TAPES`) com alvos de toque `>= 44×44 px` no celular.
- **Visores Dinâmicos VFD & LED:** Visor verde fluorescente do videocassete (`CH01`..`CH09`, `PLAY`, `PAUS`, `STOP`, `EJCT`, `FF>>`, `<<RW`) e display LED vermelho de 2 dígitos da TV (`01`..`09`, `AV`).
- **234 Vídeos Únicos Ativos em Português/Legendados (10 Fitas Temáticas + 9 Canais):**
  1. `COMERCIAIS & JINGLES` (`53` entradas)
  2. `MÚSICA & CLIPES` (`44` entradas ativas em PT ou com legenda PT verificada + `21` reserva EN)
  3. `HUMOR & COMÉDIA` (`9` entradas ativas + `1` reserva EN)
  4. `AUDITÓRIO & TV` (`32` entradas)
  5. `NOVELAS & CINEMA` (`15` entradas ativas + `13` reserva EN)
  6. `ESPORTE HISTÓRICO` (`10` entradas ativas + `3` reserva EN)
  7. `CIÊNCIA, MEDICINA & ESPAÇO` (`14` entradas ativas + `15` reserva EN)
  8. `HISTÓRIA, POLÍTICA & MUNDO` (`39` entradas)
  9. `CASOS & REPERCUSSÃO` (`8` entradas)
  10. `INTERNET & TECNOLOGIA` (`10` entradas ativas + `5` reserva EN)
  - Grade ativa com `234` entradas nas 10 fitas e `234` entradas nos 9 canais (`0` vídeos EN sem legenda PT na programação principal; `58` itens estrangeiros preservados apenas em reserva opcional).
  - Busca sem acentos, filtros por década/formato/reserva e documentação completa em [docs/acervo-curadoria.md](docs/acervo-curadoria.md) e [docs/curadoria-registro.json](docs/curadoria-registro.json).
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

# Busca Inteligente Local — TV Retrô (`v2.5.0`)

## Visão geral

A busca inteligente do **TV Retrô** funciona 100% no dispositivo do usuário (sem login, sem APIs pagas, sem telemetria e sem envio de consultas para terceiros) e unifica a barra superior do computador, a janela de busca no celular e o filtro da estante VHS (`#shelf-search`) no mesmo motor híbrido ([js/search-engine.js](../js/search-engine.js)).

## Camadas do mecanismo híbrido

1. **Busca textual com limites de palavra e tolerância conservadora a erros (`js/search-engine.js`)**
   - Normalização de caixa, acentos (`NFD`) e pontuação.
   - Correspondência por fronteira de palavra e expressão exata (eliminando falsos positivos por substring como `sena -> senado` ou `lula -> celula`).
   - Apelidos e correções ortográficas revisadas (`airton -> ayrton`, `sena -> senna`, `lulla -> lula`, `poltica -> politica`, `roqui -> roque`, `silvo -> silvio`, `artifical -> artificial`).
   - Distância Damerau-Levenshtein conservadora para palavras médias/longas (tokens curtos `<= 4` caracteres não fazem fuzzy genérico).

2. **Entidades estruturadas, assuntos e desambiguação (`js/search-data.js`)**
   - Índice estruturado gerado por [scripts/build-search-index.py](../scripts/build-search-index.py) a partir dos metadados reais do acervo (`VIDEO_META` e `curadoria-registro.json`).
   - Separa entidades homônimas ou ambíguas (ex.: `Lula (política)` vs. `Zóio de Lula (música — Charlie Brown Jr.)`, `Ovelha Dolly (ciência)` vs. `Dolly Guaraná (comercial)`).
   - Não classifica vídeos de `História, Política & Mundo` como `política` apenas pelo nome da fita.

3. **IA semântica local sob demanda (`js/semantic-worker.js`)**
   - **Modelo:** `sentence-transformers/static-similarity-mrl-multilingual-v1` (Matryoshka 256 dimensões, quantização INT8 por linha + escalas float32), licença **Apache-2.0**.
   - **Hospedagem própria:** servido em `models/static-mrl-multilingual-v1-d256-int8/` (~27,08 MiB / 28,4 MB no total: `embeddings.int8`, `scales.f32`, `vocab.txt` + `model-manifest.json`).
   - **Execução:** Web Worker dedicado (`js/semantic-worker.js`) com tokenizador WordPiece (`BertNormalizer`: `lowercase=true`, `strip_accents=true`), comparando o embedding da consulta com os vetores pré-computados do catálogo (`data/semantic-index.json` + `data/semantic-index.bin`).
   - **Privacidade e carregamento:** nenhum download do modelo ocorre ao abrir a página; a ativação é explícita (opt-in) e os arquivos ficam em cache exclusivo `tv-retro-ai-v1`.

## Limitações honestas

- A busca indexa **títulos, tags, entidades, assuntos e resumos editoriais revisados** do acervo. Não há transcrição integral do áudio dos vídeos do YouTube nem inspeção automática dos iframes.
- Consultas que exigem conhecimento fora do acervo retornam vazio com sugestões quando aplicável, nunca vídeos aleatórios ou busca externa no YouTube.
- Com o app e o modelo em cache, a pesquisa funciona offline; assistir aos vídeos continua exigindo conexão com a internet.

## Regerar índice e vetores

Sempre que `js/catalog.js` for atualizado:

```bash
python3 scripts/build-search-index.py
```

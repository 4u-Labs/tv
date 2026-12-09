import {
  SEARCH_ENTITIES,
  AMBIGUOUS_TERMS,
  QUERY_ALIASES,
  VIDEO_ENRICHMENT
} from './search-data.js?v=2.5.3';

const STOPWORDS = new Set([
  'a', 'o', 'as', 'os', 'um', 'uma', 'uns', 'umas',
  'de', 'da', 'do', 'das', 'dos', 'e', 'em', 'no', 'na', 'nos', 'nas',
  'para', 'por', 'com', 'que', 'sobre', 'ao', 'aos', 'se',
  'como', 'qual', 'quais', 'quem', 'onde', 'quando', 'porque', 'nao',
  'mais', 'muito', 'foi', 'era', 'sao', 'esta', 'este', 'essa', 'esse',
  'the', 'of', 'in', 'on', 'and', 'to', 'for', 'an', 'with', 'about',
  'how', 'what', 'who', 'where', 'when', 'why', 'is', 'are', 'was'
]);

const PHRASE_ALIASES = [
  [/\bcyber truck\b/g, 'cybertruck'],
  [/\bciber truck\b/g, 'cybertruck'],
  [/\bshopt?\s+time\b/g, 'shoptime'],
  [/\bvideo\s+cassete\b/g, 'videocassete'],
  [/\bplay\s+station\b/g, 'playstation'],
  [/\byou\s+tube\b/g, 'youtube'],
  [/\bface\s+book\b/g, 'facebook'],
  [/\bmac\s+book\b/g, 'macbook'],
  [/\bf 1\b/g, 'formula 1']
];

const ENTITY_LIST = Object.values(SEARCH_ENTITIES);
const ITEM_INDEX_CACHE = new WeakMap();

export function normalizeSearchText(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenize(str) {
  const norm = normalizeSearchText(str);
  return norm ? norm.split(' ') : [];
}

export function damerauLevenshtein(a, b, maxDist = 2) {
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > maxDist) return maxDist + 1;
  if (a === b) return 0;

  const dp = Array.from({ length: la + 1 }, () => new Int16Array(lb + 1));
  for (let i = 0; i <= la; i++) dp[i][0] = i;
  for (let j = 0; j <= lb; j++) dp[0][j] = j;

  for (let i = 1; i <= la; i++) {
    let rowMin = maxDist + 1;
    for (let j = 1; j <= lb; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        val = Math.min(val, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = val;
      if (val < rowMin) rowMin = val;
    }
    if (rowMin > maxDist && i < la) {
      // Continue conservatively; small strings only
    }
  }
  return dp[la][lb];
}

function expandQueryTokens(rawTokens) {
  const expanded = [];
  for (const tok of rawTokens) {
    const alias = QUERY_ALIASES[tok];
    if (alias) {
      const parts = alias.split(' ');
      expanded.push({ raw: tok, canonical: parts, isAlias: true });
    } else {
      expanded.push({ raw: tok, canonical: [tok], isAlias: false });
    }
  }
  return expanded;
}

function maxFuzzyDistance(token) {
  const len = token.length;
  if (len <= 3) return 0;
  if (len === 4) return 0; // 4-char tokens use exact or curated aliases only (avoids sena->senado, lula->luna)
  if (len <= 7) return 1;
  return 2;
}

function matchTokenAgainstSet(token, tokenSet, tokenArray) {
  if (tokenSet.has(token)) {
    return { matched: true, exact: true, matchedToken: token };
  }
  const maxDist = maxFuzzyDistance(token);
  if (maxDist === 0) {
    return { matched: false, exact: false, matchedToken: null };
  }
  let bestDist = maxDist + 1;
  let bestTok = null;
  for (const cand of tokenArray) {
    if (cand.length <= 2) continue;
    // Prevent short query typo matching much longer unrelated words
    if (Math.abs(cand.length - token.length) > maxDist) continue;
    const d = damerauLevenshtein(token, cand, maxDist);
    if (d <= maxDist && d < bestDist) {
      bestDist = d;
      bestTok = cand;
      if (d === 1) break;
    }
  }
  return bestTok
    ? { matched: true, exact: false, matchedToken: bestTok, distance: bestDist }
    : { matched: false, exact: false, matchedToken: null };
}

function getBaseItemIndex(item) {
  let cached = ITEM_INDEX_CACHE.get(item);
  if (cached) return cached;

  const enrich = VIDEO_ENRICHMENT[item.id] || null;
  const entityIds = enrich?.entityIds || [];
  const entities = entityIds.map((eid) => SEARCH_ENTITIES[eid]).filter(Boolean);
  const entityText = entities.map((e) => `${e.labelPt} ${e.aliases.join(' ')}`).join(' ');
  const subjectsText = (enrich?.subjects || []).join(' ');
  const summaryText = enrich ? `${enrich.summary} ${enrich.summaryEn || ''}` : '';

  const titleNorm = normalizeSearchText(item.title);
  const titleTokens = titleNorm ? titleNorm.split(' ') : [];
  const entityNorm = normalizeSearchText(entityText);
  const entityTokens = entityNorm ? entityNorm.split(' ') : [];
  const subjectNorm = normalizeSearchText(subjectsText);
  const subjectTokens = subjectNorm ? subjectNorm.split(' ') : [];
  const tagNorm = normalizeSearchText(item.tags || '');
  const tagTokens = tagNorm ? tagNorm.split(' ') : [];
  const summaryNorm = normalizeSearchText(summaryText);
  const summaryTokens = summaryNorm ? summaryNorm.split(' ') : [];
  const allTokens = Array.from(new Set([
    ...titleTokens,
    ...entityTokens,
    ...subjectTokens,
    ...tagTokens,
    ...summaryTokens
  ]));

  cached = {
    enrich,
    entityIds,
    entities,
    titleNorm,
    titleTokens,
    titleTokenSet: new Set(titleTokens),
    entityNorm,
    entityTokenSet: new Set(entityTokens),
    subjectNorm,
    subjectTokenSet: new Set(subjectTokens),
    tagTokenSet: new Set(tagTokens),
    summaryTokenSet: new Set(summaryTokens),
    allTokens,
    allTokenSet: new Set(allTokens)
  };
  ITEM_INDEX_CACHE.set(item, cached);
  return cached;
}

function buildCandidateIndex(tapes, { decade = 'all', kind = 'all', includeReserve = false } = {}) {
  const byId = new Map();

  for (const tape of tapes || []) {
    const pushItem = (item, index, isReserve) => {
      if (!item || !item.id) return;
      if (decade !== 'all' && item.decade !== decade) return;
      if (kind !== 'all' && item.kind !== kind) return;

      const dest = {
        tapeId: tape.id,
        tapeLabel: tape.label,
        tapeLabelEn: tape.labelEn || tape.label,
        index,
        isReserve,
        custom: Boolean(tape.custom)
      };

      if (byId.has(item.id)) {
        const existing = byId.get(item.id);
        existing.destinations.push(dest);
        existing.tapes.push(tape);
        if (existing.isReserve && !isReserve) {
          existing.tape = tape;
          existing.index = index;
          existing.isReserve = false;
        }
        return;
      }

      const base = getBaseItemIndex(item);
      let allTokens = base.allTokens;
      let allTokenSet = base.allTokenSet;
      if (tape.custom) {
        const customTapeTokens = tokenize(tape.label);
        if (customTapeTokens.length) {
          allTokens = Array.from(new Set([...base.allTokens, ...customTapeTokens]));
          allTokenSet = new Set(allTokens);
        }
      }

      byId.set(item.id, {
        item,
        tape,
        tapes: [tape],
        destinations: [dest],
        index,
        isReserve,
        ...base,
        allTokens,
        allTokenSet
      });
    };

    (tape.videos || []).forEach((item, idx) => pushItem(item, idx, false));
    if (includeReserve) {
      (tape.reserveVideos || []).forEach((item, idx) => {
        pushItem(item, (tape.videos?.length || 0) + idx, true);
      });
    }
  }

  return Array.from(byId.values());
}

function buildContextLine(cand, lang) {
  if (cand.entities.length > 0) {
    return lang === 'en' ? cand.entities[0].contextEn : cand.entities[0].contextPt;
  }
  if (cand.enrich?.subjects?.length) {
    return cand.enrich.subjects.slice(0, 3).join(' • ');
  }
  return '';
}

function findEntityMatchesForQuery(queryNorm, expandedTokens) {
  const matchedEntityIds = new Set();
  const canonicalNorm = expandedTokens.flatMap((t) => t.canonical).join(' ');

  for (const ent of ENTITY_LIST) {
    for (const alias of ent.aliases) {
      const aNorm = normalizeSearchText(alias);
      if (!aNorm) continue;
      // Word-boundary phrase check
      const paddedQ = ` ${queryNorm} `;
      const paddedCanon = ` ${canonicalNorm} `;
      if (paddedQ.includes(` ${aNorm} `) || paddedCanon.includes(` ${aNorm} `)) {
        matchedEntityIds.add(ent.id);
        break;
      }
    }
  }
  return matchedEntityIds;
}

export function searchCatalog(tapes, query = '', options = {}) {
  const {
    decade = 'all',
    kind = 'all',
    includeReserve = false,
    entityFilter = null,
    semanticScores = null,
    lang = 'pt',
    limit = 60
  } = options;

  const candidates = buildCandidateIndex(tapes, { decade, kind, includeReserve });
  let queryNorm = normalizeSearchText(query);
  for (const [rx, rep] of PHRASE_ALIASES) {
    queryNorm = queryNorm.replace(rx, rep);
  }

  if (!queryNorm) {
    const filtered = entityFilter
      ? candidates.filter((c) => c.entityIds.includes(entityFilter))
      : candidates;
    const results = filtered.slice(0, limit).map((c) => ({
      ...c,
      score: 1,
      matchType: 'filter',
      semanticScore: 0,
      context: buildContextLine(c, lang)
    }));
    return {
      results,
      total: filtered.length,
      groups: [],
      suggestions: [],
      usedSemantic: false,
      queryNormalized: ''
    };
  }

  let rawTokens = queryNorm.split(' ');
  const contentRawTokens = rawTokens.filter((t) => !STOPWORDS.has(t));
  let activeTokens = contentRawTokens.length ? contentRawTokens : rawTokens;
  let expanded = expandQueryTokens(activeTokens);
  const canonicalQueryNorm = expanded.flatMap((t) => t.canonical).join(' ');
  const queryEntities = findEntityMatchesForQuery(queryNorm, expanded);

  const suggestionSet = new Set();
  const scored = [];
  const runScoring = (curExpanded, curActiveTokens, curCanonicalNorm) => {
    scored.length = 0;
    for (const cand of candidates) {
      if (entityFilter && !cand.entityIds.includes(entityFilter)) continue;

      let lexicalScore = 0;
      let exactPhrase = false;
      let entityMatched = false;
      let exactTokens = 0;
      let fuzzyTokens = 0;
      let missingTokens = 0;

      // 1. Exact phrase in title or entity label/alias
      const paddedTitle = ` ${cand.titleNorm} `;
      if (
        (queryNorm.length >= 3 && paddedTitle.includes(` ${queryNorm} `)) ||
        (curCanonicalNorm.length >= 3 && paddedTitle.includes(` ${curCanonicalNorm} `))
      ) {
        exactPhrase = true;
        lexicalScore += 1200;
        if (cand.titleNorm === queryNorm || cand.titleNorm === curCanonicalNorm) {
          lexicalScore += 300;
        }
      }

      // 2. Confirmed entity match
      for (const eid of cand.entityIds) {
        if (queryEntities.has(eid)) {
          entityMatched = true;
          lexicalScore += 820;
        }
      }

      // 3. Per-token word-boundary + conservative fuzzy evaluation
      for (const entry of curExpanded) {
        let groupMatchedExact = true;
        let groupMatchedAny = true;
        let groupFieldBonus = 0;

        for (const tok of entry.canonical) {
          const titleHit = matchTokenAgainstSet(tok, cand.titleTokenSet, cand.titleTokens);
          const entityHit = matchTokenAgainstSet(tok, cand.entityTokenSet, cand.allTokens);
          const subjHit = matchTokenAgainstSet(tok, cand.subjectTokenSet, cand.allTokens);
          const tagHit = matchTokenAgainstSet(tok, cand.tagTokenSet, cand.allTokens);
          const sumHit = matchTokenAgainstSet(tok, cand.summaryTokenSet, cand.allTokens);

          const bestHit = [titleHit, entityHit, subjHit, tagHit, sumHit].find((h) => h.matched);
          if (!bestHit) {
            groupMatchedAny = false;
            groupMatchedExact = false;
            break;
          }
          const isExact = (titleHit.exact || entityHit.exact || subjHit.exact || tagHit.exact || sumHit.exact) && !entry.isAlias;
          if (!isExact) groupMatchedExact = false;

          if (titleHit.matched) groupFieldBonus += titleHit.exact && !entry.isAlias ? 180 : 110;
          else if (entityHit.matched) groupFieldBonus += entityHit.exact && !entry.isAlias ? 160 : 95;
          else if (subjHit.matched) groupFieldBonus += subjHit.exact && !entry.isAlias ? 130 : 80;
          else if (tagHit.matched) groupFieldBonus += tagHit.exact && !entry.isAlias ? 105 : 65;
          else groupFieldBonus += 55;

          if ((entry.isAlias || !bestHit.exact) && bestHit.matchedToken) {
            suggestionSet.add(bestHit.matchedToken);
          }
        }

        if (groupMatchedAny) {
          if (groupMatchedExact) exactTokens++;
          else fuzzyTokens++;
          lexicalScore += groupFieldBonus;
        } else {
          missingTokens++;
        }
      }

      // Bonus when all query content tokens matched
      const allMatched = missingTokens === 0 && curActiveTokens.length > 0;
      if (allMatched && exactTokens === curExpanded.length) {
        lexicalScore += 450;
      } else if (allMatched) {
        lexicalScore += 240;
      } else if (!exactPhrase && !entityMatched && curExpanded.length > 1) {
        const matchedCount = exactTokens + fuzzyTokens;
        if (matchedCount < Math.ceil(curExpanded.length * 0.6)) {
          lexicalScore = 0;
        }
      }

      // 4. Semantic similarity fusion (only when Worker vectors are supplied)
      const semRaw = semanticScores instanceof Map ? (semanticScores.get(cand.item.id) || 0) : 0;
      const semanticScore = Number.isFinite(semRaw) ? semRaw : 0;
      let semanticBonus = 0;
      if (lexicalScore > 0 && semanticScore >= 0.25) {
        semanticBonus = Math.round((semanticScore - 0.24) * 260);
      } else if (lexicalScore === 0 && semanticScore >= 0.34) {
        semanticBonus = Math.round(semanticScore * 200);
      }

      const totalScore = lexicalScore + semanticBonus;
      if (totalScore <= 0) continue;

      let matchType = 'lexical';
      if (exactPhrase) matchType = 'exact';
      else if (entityMatched && allMatched) matchType = 'entity';
      else if (lexicalScore === 0 && semanticBonus > 0) matchType = 'semantic';
      else if (fuzzyTokens > 0 && exactTokens === 0) matchType = 'fuzzy';
      else if (entityMatched) matchType = 'entity';

      scored.push({
        ...cand,
        score: totalScore,
        lexicalScore,
        semanticScore,
        matchType,
        allMatched,
        context: buildContextLine(cand, lang)
      });
    }
  };

  runScoring(expanded, activeTokens, canonicalQueryNorm);

  // Safe 2-token compound join fallback (e.g. "shopt time" -> "shoptime")
  if (!scored.some((r) => r.lexicalScore > 0) && rawTokens.length === 2) {
    const joined = rawTokens[0] + rawTokens[1];
    if (joined.length >= 6) {
      activeTokens = [joined];
      expanded = expandQueryTokens(activeTokens);
      runScoring(expanded, activeTokens, joined);
    }
  }

  // Sort strictly by score desc, then active before reserve, then title
  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.isReserve !== b.isReserve) return a.isReserve ? 1 : -1;
    return a.item.title.localeCompare(b.item.title);
  });

  // Calibrated semantic tail pruning: if no lexical hits exist, keep only strong semantic cluster near top hit
  let finalResults = scored;
  const hasAnyLexical = scored.some((r) => r.lexicalScore > 0);
  if (!hasAnyLexical && scored.length > 0) {
    const topSem = scored[0].semanticScore;
    if (topSem < 0.36) {
      finalResults = [];
    } else {
      finalResults = scored.filter((r) => r.semanticScore >= Math.max(0.34, topSem - 0.14)).slice(0, 12);
    }
  } else if (hasAnyLexical && expanded.length >= 2) {
    // Drop weak 1-token partial noise when strong full matches exist unless semantic backs it strongly
    const hasFullMatch = scored.some((r) => r.allMatched || r.matchType === 'exact');
    if (hasFullMatch) {
      finalResults = scored.filter((r) => r.allMatched || r.matchType === 'exact' || r.matchType === 'entity' || r.semanticScore >= 0.36);
    }
  }

  // Build disambiguation groups (from AMBIGUOUS_TERMS or distinct entities present in results)
  const groups = [];
  const ambig = AMBIGUOUS_TERMS[queryNorm];
  if (ambig) {
    for (const g of ambig) {
      const count = finalResults.filter((r) => r.entityIds.includes(g.entityId)).length;
      if (count > 0) groups.push({ ...g, count });
    }
  } else if (finalResults.length > 1) {
    const counts = new Map();
    for (const r of finalResults) {
      for (const eid of r.entityIds) {
        counts.set(eid, (counts.get(eid) || 0) + 1);
      }
    }
    if (counts.size > 1) {
      for (const [eid, count] of counts.entries()) {
        const ent = SEARCH_ENTITIES[eid];
        if (ent) {
          groups.push({
            entityId: eid,
            labelPt: ent.labelPt,
            labelEn: ent.labelEn,
            count
          });
        }
      }
    }
  }

  // Grounded "did you mean" suggestions when fuzzy/alias was used or zero hits
  const suggestions = [];
  if (finalResults.length === 0 && rawTokens.length <= 3) {
    // Check close entity labels or subjects for helpful suggestion without random results
    const allVocab = new Set();
    for (const c of candidates) {
      for (const t of c.allTokens) {
        if (t.length >= 4) allVocab.add(t);
      }
    }
    const vocabArr = Array.from(allVocab);
    for (const tok of activeTokens) {
      const alias = QUERY_ALIASES[tok];
      if (alias) {
        suggestions.push(alias);
      } else if (tok.length >= 5) {
        const hit = matchTokenAgainstSet(tok, allVocab, vocabArr);
        if (hit.matched && hit.matchedToken) suggestions.push(hit.matchedToken);
      }
    }
  } else if (suggestionSet.size > 0 && finalResults.some((r) => r.matchType === 'fuzzy')) {
    for (const s of suggestionSet) suggestions.push(s);
  }

  return {
    results: finalResults.slice(0, limit),
    total: finalResults.length,
    groups,
    suggestions: Array.from(new Set(suggestions)).slice(0, 4),
    usedSemantic: Boolean(semanticScores && semanticScores.size > 0),
    queryNormalized: queryNorm
  };
}

export function searchCatalogItems(tapes, query = '', filters = {}) {
  return searchCatalog(tapes, query, filters).results;
}

export function resolveVideoPlaybackTarget(tapes, { tapeId, videoId, isReserve = false } = {}) {
  if (!videoId || !Array.isArray(tapes)) return null;

  let tape = tapes.find((t) => t.id === tapeId) || null;
  const findInTape = (t) => {
    if (!t) return null;
    const activeIdx = (t.videos || []).findIndex((v) => v.id === videoId);
    if (activeIdx !== -1) {
      return { tape: t, index: activeIdx, isReserve: false, video: t.videos[activeIdx] };
    }
    if (isReserve && Array.isArray(t.reserveVideos)) {
      const resIdx = t.reserveVideos.findIndex((v) => v.id === videoId);
      if (resIdx !== -1) {
        return {
          tape: t,
          index: (t.videos?.length || 0) + resIdx,
          isReserve: true,
          video: t.reserveVideos[resIdx]
        };
      }
    }
    return null;
  };

  let target = findInTape(tape);
  if (!target) {
    for (const t of tapes) {
      target = findInTape(t);
      if (target) break;
    }
  }
  return target;
}

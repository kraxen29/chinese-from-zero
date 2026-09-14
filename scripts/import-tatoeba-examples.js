"use strict";

const fs = require("node:fs");
const path = require("node:path");
const OpenCC = require("opencc-js");
const { pinyin, segment } = require("pinyin-pro");

const projectRoot = path.resolve(__dirname, "..");
const alignedProfiles = {
  "--opus": {
    pairAttribution: "Tatoeba via OPUS v2026-07-08",
    pairUrl: "https://tatoeba.org/",
    provenance: "Selected from the Tatoeba v2026-07-08 Mandarin-English release distributed by OPUS; Chinese was converted to simplified form and pinyin was generated with pinyin-pro. Teacher review is still required.",
    source: {
      name: "Tatoeba Mandarin-English sentence pairs via OPUS",
      url: "https://opus.nlpl.eu/datasets/Tatoeba",
      corpusDate: "2026-07-08",
      license: "CC BY 2.0 France",
      attribution: "Tatoeba contributors and OPUS"
    }
  },
  "--wikimatrix": {
    pairAttribution: "Wikipedia via WikiMatrix v1 and OPUS",
    pairUrl: "https://opus.nlpl.eu/datasets/WikiMatrix",
    provenance: "Selected from the WikiMatrix v1 English-Chinese release distributed by OPUS after strict bilingual-sense and readability filtering; Chinese was converted to simplified form and pinyin was generated with pinyin-pro. Mined alignments require teacher review.",
    strictMined: true,
    maximumHanziLength: 24,
    maximumEnglishLength: 18,
    source: {
      name: "WikiMatrix v1 English-Chinese aligned sentences via OPUS",
      url: "https://opus.nlpl.eu/datasets/WikiMatrix",
      corpusDate: "2019",
      license: "CC BY-SA 4.0",
      attribution: "Wikipedia contributors, WikiMatrix, and OPUS"
    }
  }
};
const alignedProfile = alignedProfiles[process.argv[2]] || null;
const alignedMode = Boolean(alignedProfile);
const englishCorpusPath = alignedMode && process.argv[3]
  ? path.resolve(process.argv[3])
  : "";
const corpusPath = process.argv[alignedMode ? 4 : 2]
  ? path.resolve(process.argv[alignedMode ? 4 : 2])
  : "";
const outputPath = process.argv[alignedMode ? 5 : 3]
  ? path.resolve(process.argv[alignedMode ? 5 : 3])
  : path.join(projectRoot, "data", "corpus-examples.json");

if (
  !corpusPath ||
  !fs.existsSync(corpusPath) ||
  (alignedMode && (!englishCorpusPath || !fs.existsSync(englishCorpusPath)))
) {
  console.error(
      "Usage: node scripts/import-tatoeba-examples.js <cmn.txt> [output.json]\n" +
      "   or: node scripts/import-tatoeba-examples.js <--opus|--wikimatrix> <english.txt> <chinese.txt> [output.json]"
  );
  process.exit(1);
}

const convertToSimplified = OpenCC.Converter({ from: "tw", to: "cn" });
const editorialExamples = require(path.join(
  projectRoot,
  "data",
  "editorial-examples.json"
));
const englishStopWords = new Set([
  "about",
  "also",
  "and",
  "are",
  "can",
  "classifier",
  "for",
  "from",
  "have",
  "into",
  "measure",
  "one",
  "particle",
  "person",
  "some",
  "someone",
  "something",
  "that",
  "the",
  "this",
  "through",
  "with",
  "word"
]);
const unsuitablePattern = new RegExp(
  [
    "\\b(?:fuck|shit|bitch|bastard|porn|suicide|rape|raped|murder|murdered|kill|killed|torture|abuse)\\b",
    "https?://",
    "@[a-z0-9_]"
  ].join("|"),
  "iu"
);
const overusedNamePattern = /汤姆|玛丽|约翰/u;

function getHeadwordForm(hanzi) {
  return String(hanzi || "")
    .normalize("NFKC")
    .replace(/[（(][^）)]*[）)]/gu, "")
    .trim();
}

function getEnglishTokens(value) {
  return new Set(
    (String(value || "").toLowerCase().match(/[a-z]{3,}/g) || [])
      .map(function (token) {
        return token.endsWith("s") && token.length > 4
          ? token.slice(0, -1)
          : token;
      })
      .filter(function (token) {
        return !englishStopWords.has(token);
      })
  );
}

function getSemanticOverlap(word, sentence) {
  const glossTokens = getEnglishTokens(word.meaning);
  const sentenceTokens = getEnglishTokens(sentence.english);
  let overlap = 0;

  glossTokens.forEach(function (token) {
    if (sentenceTokens.has(token)) {
      overlap += 1;
    }
  });

  return overlap;
}

function formatPinyin(hanzi) {
  const rendered = pinyin(hanzi, {
    toneType: "symbol",
    type: "string"
  })
    .replace(/。/gu, ".")
    .replace(/，/gu, ",")
    .replace(/！/gu, "!")
    .replace(/？/gu, "?")
    .replace(/；/gu, ";")
    .replace(/：/gu, ":")
    .replace(/\s+([，。！？；：,.!?;:])/gu, "$1")
    .replace(/([“‘（(])\s+/gu, "$1")
    .replace(/\s+([”’）)])/gu, "$1")
    .replace(/\s+/gu, " ")
    .trim();

  return rendered.charAt(0).toUpperCase() + rendered.slice(1);
}

function parseCorpus() {
  const seenPairs = new Set();
  const chineseLines = fs.readFileSync(corpusPath, "utf8").split(/\r?\n/u);
  const sourceRows = alignedMode
    ? fs
        .readFileSync(englishCorpusPath, "utf8")
        .split(/\r?\n/u)
        .map(function (english, index) {
          return [
            english,
            chineseLines[index] || "",
            alignedProfile.pairAttribution + " · aligned pair " +
              (index + 1) +
              " · " +
              alignedProfile.pairUrl
          ];
        })
    : chineseLines.map(function (line) {
        const parts = line.split("\t");
        return [parts[0], parts[1], parts.slice(2).join("\t")];
      });

  return sourceRows
    .filter(function (parts) {
      return Boolean(parts[0] && parts[1]);
    })
    .map(function (parts) {
      const english = String(parts[0] || "").trim();
      const hanzi = convertToSimplified(String(parts[1] || "").trim())
        .normalize("NFKC")
        .replace(/\s+/gu, "")
        .replace(/,/gu, "，")
        .replace(/\./gu, "。")
        .replace(/!/gu, "！")
        .replace(/\?/gu, "？")
        .replace(/;/gu, "；")
        .replace(/:/gu, "：");
      const attribution = String(parts[2] || "").trim();
      const pairKey = hanzi + "\u0000" + english;
      const hanziLength = (hanzi.match(/[\u3400-\u9fff]/gu) || []).length;
      const englishLength = (english.match(/[A-Za-z]+/g) || []).length;
      const maximumHanziLength = alignedProfile && alignedProfile.maximumHanziLength || 30;
      const maximumEnglishLength = alignedProfile && alignedProfile.maximumEnglishLength || 24;
      const valid =
        hanziLength >= 2 &&
        hanziLength <= maximumHanziLength &&
        englishLength >= 1 &&
        englishLength <= maximumEnglishLength &&
        !/[A-Za-z0-9]/u.test(hanzi) &&
        !(alignedProfile && alignedProfile.strictMined && /[「」『』《》“”"（）()]/u.test(hanzi)) &&
        !overusedNamePattern.test(hanzi) &&
        !unsuitablePattern.test(english) &&
        !seenPairs.has(pairKey);

      if (valid) {
        seenPairs.add(pairKey);
      }

      return valid
        ? { english, hanzi, attribution, hanziLength, englishLength }
        : null;
    })
    .filter(Boolean);
}

function loadWords() {
  const rows = [];
  const levelCharacters = new Map();

  for (let level = 1; level <= 6; level += 1) {
    const curriculum = JSON.parse(
      fs.readFileSync(
        path.join(projectRoot, "data", "hsk" + level + ".json"),
        "utf8"
      )
    );

    const characters = new Set();
    curriculum.units.forEach(function (unit) {
      unit.words.forEach(function (word) {
        Array.from(getHeadwordForm(word.hanzi)).forEach(function (character) {
          if (/^[\u3400-\u9fff]$/u.test(character)) {
            characters.add(character);
          }
        });
        rows.push({
          ...word,
          level,
          unitId: unit.id,
          form: getHeadwordForm(word.hanzi)
        });
      });
    });
    levelCharacters.set(level, characters);
  }

  const cumulativeCharacters = new Map();
  const known = new Set();
  for (let level = 1; level <= 6; level += 1) {
    levelCharacters.get(level).forEach(function (character) {
      known.add(character);
    });
    cumulativeCharacters.set(level, new Set(known));
  }

  return rows.map(function (word) {
    return {
      ...word,
      knownCharacters: cumulativeCharacters.get(word.level)
    };
  });
}

function getCandidateScore(word, sentence) {
  const semanticOverlap = getSemanticOverlap(word, sentence);
  const sentenceCharacters = Array.from(sentence.hanzi).filter(function (
    character
  ) {
    return /^[\u3400-\u9fff]$/u.test(character);
  });
  const familiarCharacters = sentenceCharacters.filter(function (character) {
    return word.knownCharacters.has(character);
  }).length;
  const familiarity = sentenceCharacters.length
    ? familiarCharacters / sentenceCharacters.length
    : 0;
  const occurrences = sentence.hanzi.split(word.form).length - 1;

  return (
    semanticOverlap * 40 +
    familiarity * 30 +
    Math.max(0, 24 - Math.abs(sentence.hanziLength - 12)) +
    (occurrences === 1 ? 8 : 0) -
    Math.max(0, sentence.englishLength - 14)
  );
}

function buildCandidateMap(words, corpus) {
  const wordsByFirstCharacter = new Map();
  const candidates = new Map();

  words.forEach(function (word) {
    if (
      !word.form ||
      word.level < 3 ||
      editorialExamples.examples[word.id] ||
      (word.example && word.example.hanzi)
    ) {
      return;
    }

    const firstCharacter = word.form.charAt(0);
    if (!wordsByFirstCharacter.has(firstCharacter)) {
      wordsByFirstCharacter.set(firstCharacter, []);
    }
    wordsByFirstCharacter.get(firstCharacter).push(word);
    candidates.set(word.id, []);
  });

  corpus.forEach(function (sentence, sentenceIndex) {
    const checkedWordIds = new Set();
    const segmentedForms = new Set(
      segment(sentence.hanzi).map(function (item) {
        return item.origin;
      })
    );

    Array.from(sentence.hanzi).forEach(function (character) {
      (wordsByFirstCharacter.get(character) || []).forEach(function (word) {
        if (checkedWordIds.has(word.id) || !sentence.hanzi.includes(word.form)) {
          return;
        }

        checkedWordIds.add(word.id);
        const semanticOverlap = getSemanticOverlap(word, sentence);
        const glossTokenCount = getEnglishTokens(word.meaning).size;
        const senseSensitive =
          word.form.length === 1 || /[（(]/u.test(word.hanzi);
        const sentenceCharacters = Array.from(sentence.hanzi).filter(function (
          candidate
        ) {
          return /^[\u3400-\u9fff]$/u.test(candidate);
        });
        const familiarCharacters = sentenceCharacters.filter(function (
          candidate
        ) {
          return word.knownCharacters.has(candidate);
        }).length;
        const familiarity = sentenceCharacters.length
          ? familiarCharacters / sentenceCharacters.length
          : 0;
        const minimumFamiliarity = {
          3: 0.92,
          4: 0.9,
          5: 0.86,
          6: 0.82
        }[word.level];

        if (
          alignedProfile &&
          alignedProfile.strictMined &&
          (!segmentedForms.has(word.form) ||
            semanticOverlap < Math.max(1, Math.min(2, glossTokenCount)) ||
            familiarity < minimumFamiliarity)
        ) {
          return;
        }

        if (
          (senseSensitive &&
            (!segmentedForms.has(word.form) || semanticOverlap === 0)) ||
          (!senseSensitive &&
            !segmentedForms.has(word.form) &&
            semanticOverlap === 0)
        ) {
          return;
        }

        candidates.get(word.id).push({
          sentenceIndex,
          score: getCandidateScore(word, sentence)
        });
      });
    });
  });

  candidates.forEach(function (items) {
    items.sort(function (left, right) {
      return right.score - left.score || left.sentenceIndex - right.sentenceIndex;
    });
  });

  return candidates;
}

function assignExamples(words, corpus, candidates) {
  const usedSentences = new Set();
  const examples = {};
  const eligibleWords = words
    .filter(function (word) {
      return candidates.has(word.id);
    })
    .sort(function (left, right) {
      return (
        candidates.get(left.id).length - candidates.get(right.id).length ||
        Number(left.officialOrder) - Number(right.officialOrder)
      );
    });

  eligibleWords.forEach(function (word) {
    const match = candidates.get(word.id).find(function (candidate) {
      return !usedSentences.has(corpus[candidate.sentenceIndex].hanzi);
    });

    if (!match) {
      return;
    }

    const sentence = corpus[match.sentenceIndex];
    usedSentences.add(sentence.hanzi);
    examples[word.id] = {
      hanzi: sentence.hanzi,
      pinyin: formatPinyin(sentence.hanzi),
      meaning: sentence.english,
      attribution: sentence.attribution
    };
  });

  return Object.fromEntries(
    Object.entries(examples).sort(function (left, right) {
      const leftOrder = words.find(function (word) {
        return word.id === left[0];
      }).officialOrder;
      const rightOrder = words.find(function (word) {
        return word.id === right[0];
      }).officialOrder;
      return Number(leftOrder) - Number(rightOrder);
    })
  );
}

const corpus = parseCorpus();
const words = loadWords();
const candidates = buildCandidateMap(words, corpus);
const examples = assignExamples(words, corpus, candidates);
const output = {
  version: 1,
  reviewStatus: "corpus-draft",
  provenance: alignedMode
    ? alignedProfile.provenance
    : "Selected from the ManyThings filtered Mandarin-English Tatoeba export; Chinese was converted to simplified form and pinyin was generated with pinyin-pro. Teacher review is still required.",
  source: alignedMode
    ? alignedProfile.source
    : {
        name: "Tatoeba Mandarin-English sentence pairs via ManyThings",
        url: "https://www.manythings.org/anki/",
        corpusDate: "2026-02-13",
        license: "CC BY 2.0 France",
        attribution: "www.manythings.org/anki and tatoeba.org"
      },
  examples
};

fs.writeFileSync(outputPath, JSON.stringify(output, null, 2) + "\n", "utf8");
console.log(
  "Imported " +
    Object.keys(examples).length +
    " unique contextual examples from " +
    corpus.length +
    " eligible sentence pairs into " +
    outputPath
);

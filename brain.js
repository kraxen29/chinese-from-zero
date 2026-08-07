"use strict";

const LEVEL_IDS = ["hsk1", "hsk2", "hsk3", "hsk4", "hsk5", "hsk6"];

const TOPIC_GROUPS = [
  {
    id: "introductions",
    label: "Meeting people",
    description: "Greetings, names, identity, and first conversations",
    terms: ["你好", "名字", "叫", "认识", "朋友", "高兴"]
  },
  {
    id: "study",
    label: "Learning and school",
    description: "Studying Chinese, teachers, students, and classroom life",
    terms: ["学习", "汉语", "中文", "学校", "老师", "学生", "书", "字"]
  },
  {
    id: "travel",
    label: "Travel and places",
    description: "Movement, destinations, transport, and visiting China",
    terms: ["旅游", "中国", "去", "来", "飞机", "火车", "北京", "饭店"]
  },
  {
    id: "daily-life",
    label: "Everyday life",
    description: "Home, food, work, time, and daily activities",
    terms: ["家", "吃", "喝", "工作", "今天", "明天", "时候", "喜欢"]
  },
  {
    id: "shopping",
    label: "Shopping and numbers",
    description: "Buying things, prices, quantities, and money",
    terms: ["买", "钱", "多少", "商店", "块", "个", "几"]
  }
];

const GRAMMAR_PATTERNS = [
  {
    id: "because-so",
    label: "Cause and result",
    form: "因为…所以…",
    explanation:
      "因为 introduces the reason. 所以 can introduce the result, but it is often omitted when the connection is already clear.",
    test: function (text) {
      return text.includes("因为");
    }
  },
  {
    id: "shi-de",
    label: "Emphasising details",
    form: "是…的",
    explanation:
      "是…的 highlights a detail about a completed event, such as when, where, or how it happened.",
    test: function (text) {
      return text.includes("是") && text.includes("的") && text.indexOf("是") < text.lastIndexOf("的");
    }
  },
  {
    id: "ba-sentence",
    label: "Handling an object",
    form: "把 + object + action",
    explanation:
      "把 moves the object before the action and focuses attention on what happens to that object.",
    test: function (text) {
      return text.includes("把");
    }
  },
  {
    id: "comparison-bi",
    label: "Making a comparison",
    form: "A 比 B + description",
    explanation:
      "比 places the thing being used as the comparison after it: A is more… than B.",
    test: function (text) {
      return text.includes("比");
    }
  },
  {
    id: "completed-le",
    label: "A completed action or new state",
    form: "verb + 了",
    explanation:
      "了 can show that an action is complete or that a situation has changed. Its exact job depends on its position.",
    test: function (text) {
      return text.includes("了");
    }
  },
  {
    id: "progressive-zai",
    label: "An action in progress",
    form: "正在 / 在 + action",
    explanation:
      "正在 or 在 before an action shows that it is happening now or around the current time.",
    test: function (text) {
      return text.includes("正在") || /在[^，。！？]{0,5}(学习|工作|吃|喝|看|听|说|写|做)/u.test(text);
    }
  },
  {
    id: "although-but",
    label: "Acknowledging a contrast",
    form: "虽然…但是 / 可是…",
    explanation:
      "虽然 introduces the situation that creates one expectation. 但是 or 可是 introduces the contrasting reality.",
    test: function (text) {
      return text.includes("虽然") && (text.includes("但是") || text.includes("可是"));
    }
  },
  {
    id: "except-besides",
    label: "Adding or excluding information",
    form: "除了…以外，…都 / 还 / 也…",
    explanation:
      "除了…以外 creates an exception or adds another item. 都 normally excludes; 还 or 也 normally adds.",
    test: function (text) {
      return text.includes("除了") && text.includes("以外");
    }
  },
  {
    id: "simultaneous",
    label: "Two simultaneous actions",
    form: "一边…一边…",
    explanation:
      "一边…一边… connects two actions performed by the same subject during the same period.",
    test: function (text) {
      return (text.match(/一边/gu) || []).length >= 2;
    }
  },
  {
    id: "increasing-change",
    label: "A continuing change",
    form: "越来越 + quality / action",
    explanation:
      "越来越 presents a quality or action as changing progressively over time.",
    test: function (text) {
      return text.includes("越来越");
    }
  },
  {
    id: "condition-result",
    label: "A sufficient condition",
    form: "只要…就…",
    explanation:
      "只要 introduces the condition that is sufficient for the result introduced by 就.",
    test: function (text) {
      return text.includes("只要") && text.includes("就");
    }
  },
  {
    id: "addition",
    label: "Adding a stronger point",
    form: "不但…而且…",
    explanation:
      "不但 introduces one true point and 而且 adds another, often stronger, point.",
    test: function (text) {
      return text.includes("不但") && text.includes("而且");
    }
  },
  {
    id: "preference",
    label: "Choosing the better option",
    form: "与其…不如…",
    explanation:
      "与其 presents the less desirable option; 不如 introduces the preferred alternative.",
    test: function (text) {
      return text.includes("与其") && text.includes("不如");
    }
  },
  {
    id: "concession",
    label: "A result despite a condition",
    form: "即使…也…",
    explanation:
      "即使 introduces an extreme or hypothetical condition and 也 shows that the result still holds.",
    test: function (text) {
      return text.includes("即使") && text.includes("也");
    }
  },
  {
    id: "unconditional",
    label: "A result under every condition",
    form: "无论…都 / 也…",
    explanation:
      "无论 introduces alternatives or changing conditions; 都 or 也 presents the result that stays the same.",
    test: function (text) {
      return text.includes("无论") && (text.includes("都") || text.includes("也"));
    }
  },
  {
    id: "reason-emphasis",
    label: "Emphasising the reason",
    form: "之所以…是因为…",
    explanation:
      "之所以 marks the result being explained; 是因为 introduces its reason.",
    test: function (text) {
      return text.includes("之所以") && text.includes("是因为");
    }
  },
  {
    id: "given-condition",
    label: "Acting on an accepted fact",
    form: "既然…就…",
    explanation:
      "既然 treats a condition as already accepted, then 就 introduces the natural decision or conclusion.",
    test: function (text) {
      return text.includes("既然") && text.includes("就");
    }
  },
  {
    id: "means-method",
    label: "Explaining a method",
    form: "通过 + method + result",
    explanation:
      "通过 introduces the method, channel, or process used to reach a result.",
    test: function (text) {
      return text.includes("通过");
    }
  },
  {
    id: "question-ma",
    label: "Yes-or-no question",
    form: "statement + 吗？",
    explanation:
      "吗 turns a statement into a neutral yes-or-no question without changing the basic word order.",
    test: function (text) {
      return text.includes("吗");
    }
  },
  {
    id: "negation",
    label: "Making something negative",
    form: "不 / 没 + action or description",
    explanation:
      "不 usually negates habits, intentions, or descriptions. 没 commonly negates completed actions or possession.",
    test: function (text) {
      return text.includes("不") || text.includes("没");
    }
  }
];

const SUBJECT_WORDS = ["我", "我们", "你", "你们", "他", "他们", "她", "她们", "大家", "人"];
const TIME_WORDS = ["今天", "明天", "昨天", "现在", "时候", "早上", "上午", "中午", "下午", "晚上", "年", "月", "日", "星期"];
const COMMON_VERBS = [
  "是", "有", "叫", "认识", "学习", "想", "去", "来", "喜欢", "吃", "喝", "看", "听", "说", "写", "读", "做", "买", "工作", "住", "会", "能", "要", "给", "问", "开", "坐", "爱"
];

function createBrainAnalyzer(curricula) {
  const vocabulary = buildVocabulary(curricula);
  const wordsByFirstCharacter = buildFirstCharacterIndex(vocabulary);

  return function analyzeBrainText(text, knownWordIds) {
    const sourceText = String(text || "").trim();
    const knownIds = new Set(Array.isArray(knownWordIds) ? knownWordIds : []);
    const sentences = splitSentences(sourceText);
    const sentenceOccurrences = sentences.map(function () {
      return [];
    });
    const conceptMap = new Map();
    const unknownCharacters = new Set();
    let cursor = 0;
    let matchedOccurrences = 0;
    let matchedHanCharacters = 0;

    while (cursor < sourceText.length) {
      const character = sourceText[cursor];

      if (isSeparator(character)) {
        cursor += 1;
        continue;
      }

      const candidates = wordsByFirstCharacter.get(character) || [];
      const match = candidates.find(function (word) {
        return sourceText.startsWith(word.hanzi, cursor);
      });

      if (!match) {
        if (isHanCharacter(character)) {
          unknownCharacters.add(character);
        }
        cursor += 1;
        continue;
      }

      const sentenceIndex = findSentenceIndex(sentences, cursor);
      const existing = conceptMap.get(match.id) || {
        ...match,
        frequency: 0,
        sentenceIndexes: [],
        contexts: [],
        known: knownIds.has(match.id)
      };

      existing.frequency += 1;
      matchedOccurrences += 1;
      matchedHanCharacters += match.hanzi.length;

      if (sentenceIndex >= 0) {
        const sentence = sentences[sentenceIndex];
        sentenceOccurrences[sentenceIndex].push({
          id: match.id,
          hanzi: match.hanzi,
          pinyin: match.pinyin,
          meaning: match.meaning,
          level: match.level,
          levelLabel: match.levelLabel,
          known: knownIds.has(match.id),
          start: cursor - sentence.start,
          end: cursor - sentence.start + match.hanzi.length
        });

        if (!existing.sentenceIndexes.includes(sentenceIndex)) {
          existing.sentenceIndexes.push(sentenceIndex);
          existing.contexts.push(sentence.text);
        }
      }

      conceptMap.set(match.id, existing);
      cursor += match.hanzi.length;
    }

    const concepts = Array.from(conceptMap.values()).sort(function (a, b) {
      return (
        LEVEL_IDS.indexOf(a.level) - LEVEL_IDS.indexOf(b.level) ||
        b.frequency - a.frequency ||
        a.officialOrder - b.officialOrder
      );
    });
    const levels = buildLevelSummary(concepts);
    const sentenceDetails = sentences.map(function (sentence, index) {
      return buildSentenceLesson(sentence, index, sentenceOccurrences[index]);
    });
    const grammar = buildGrammarSummary(sentenceDetails);
    const topic = detectTopic(sourceText);
    const estimatedLevel = estimateLevel(concepts);
    const totalHanCharacters = Array.from(sourceText).filter(isHanCharacter).length;
    const coverage = totalHanCharacters
      ? Math.min(100, Math.round((matchedHanCharacters / totalHanCharacters) * 100))
      : 0;
    const exercises = buildExercises(sentenceDetails, concepts, vocabulary);
    const newConcepts = concepts.filter(function (concept) {
      return !concept.known;
    });

    return {
      source: {
        text: sourceText,
        characterCount: sourceText.length,
        sentenceCount: sentences.length,
        hanCharacterCount: totalHanCharacters
      },
      overview: {
        topic: topic,
        estimatedLevel: estimatedLevel,
        vocabularyCoverage: coverage,
        goals: buildLearningGoals(sentences.length, newConcepts.length, grammar.length, exercises.length)
      },
      summary: {
        uniqueConcepts: concepts.length,
        matchedOccurrences: matchedOccurrences,
        knownConcepts: concepts.filter(function (concept) {
          return concept.known;
        }).length,
        newConcepts: newConcepts.length,
        grammarPatterns: grammar.length
      },
      sentences: sentenceDetails,
      levels: levels,
      concepts: concepts,
      grammar: grammar,
      exercises: exercises,
      reviewPlan: {
        newWordIds: newConcepts.map(function (concept) {
          return concept.id;
        }),
        grammarIds: grammar.map(function (pattern) {
          return pattern.id;
        }),
        sentenceCount: sentences.length,
        suggestion: buildReviewSuggestion(newConcepts.length, grammar.length, sentences.length)
      },
      unknownCharacters: Array.from(unknownCharacters).slice(0, 60),
      quality: {
        vocabularyMatching: "longest known HSK word first",
        grammarPatternsAvailable: GRAMMAR_PATTERNS.length,
        translationMode: "vocabulary gloss, not automatic full-sentence translation",
        limitation:
          "Offline analysis cannot reliably judge every unfamiliar grammar pattern, natural translation, or open-ended sentence."
      },
      method: "offline-structured-hsk-analysis-v3"
    };
  };
}

function buildVocabulary(curricula) {
  const uniqueByHanzi = new Map();

  curricula.forEach(function (curriculum, levelIndex) {
    const level = LEVEL_IDS[levelIndex];

    curriculum.units.forEach(function (unit) {
      unit.words.forEach(function (word) {
        if (!word.hanzi || uniqueByHanzi.has(word.hanzi)) {
          return;
        }

        uniqueByHanzi.set(word.hanzi, {
          id: word.id,
          hanzi: word.hanzi,
          pinyin: word.pinyin,
          meaning: word.meaning,
          example: word.example || null,
          officialOrder: Number(word.officialOrder) || 0,
          level: level,
          levelLabel: "HSK " + (levelIndex + 1),
          unitId: unit.id,
          unitTitle: unit.title
        });
      });
    });
  });

  return Array.from(uniqueByHanzi.values());
}

function buildFirstCharacterIndex(vocabulary) {
  const index = new Map();

  vocabulary.forEach(function (word) {
    const firstCharacter = word.hanzi[0];
    const candidates = index.get(firstCharacter) || [];
    candidates.push(word);
    index.set(firstCharacter, candidates);
  });

  index.forEach(function (candidates) {
    candidates.sort(function (a, b) {
      return b.hanzi.length - a.hanzi.length || a.officialOrder - b.officialOrder;
    });
  });

  return index;
}

function splitSentences(text) {
  const sentences = [];
  const pattern = /[^。！？!?\n]+[。！？!?]?/gu;
  let match = pattern.exec(text);

  while (match) {
    const leadingSpaceCount = match[0].length - match[0].trimStart().length;
    const sentenceText = match[0].trim();

    if (sentenceText) {
      sentences.push({
        text: sentenceText,
        start: match.index + leadingSpaceCount,
        end: match.index + match[0].length
      });
    }

    match = pattern.exec(text);
  }

  return sentences;
}

function findSentenceIndex(sentences, position) {
  return sentences.findIndex(function (sentence) {
    return position >= sentence.start && position < sentence.end;
  });
}

function buildSentenceLesson(sentence, index, occurrences) {
  const sortedOccurrences = occurrences.slice().sort(function (a, b) {
    return a.start - b.start;
  });
  const grammar = detectGrammar(sentence.text).map(function (pattern) {
    return { ...pattern, sentenceIndex: index, example: sentence.text };
  });
  const segments = buildSentenceSegments(sentence.text, sortedOccurrences);

  return {
    index: index,
    text: sentence.text,
    segments: segments,
    chunks: segments.filter(function (segment) {
      return segment.text.trim() && !/^[，。！？、；：,.!?;:]$/u.test(segment.text.trim());
    }),
    structure: buildSentenceStructure(sentence.text, sortedOccurrences),
    grammar: grammar,
    vocabularyGloss: buildVocabularyGloss(sortedOccurrences)
  };
}

function buildSentenceSegments(text, occurrences) {
  const segments = [];
  let position = 0;

  occurrences.forEach(function (occurrence) {
    if (occurrence.start > position) {
      segments.push({
        type: "text",
        text: text.slice(position, occurrence.start)
      });
    }

    segments.push({
      type: "concept",
      text: occurrence.hanzi,
      id: occurrence.id,
      pinyin: occurrence.pinyin,
      meaning: occurrence.meaning,
      level: occurrence.level,
      levelLabel: occurrence.levelLabel,
      known: occurrence.known
    });
    position = occurrence.end;
  });

  if (position < text.length) {
    segments.push({ type: "text", text: text.slice(position) });
  }

  return segments;
}

function buildVocabularyGloss(occurrences) {
  const seen = new Set();
  const meanings = [];

  occurrences.forEach(function (occurrence) {
    if (!seen.has(occurrence.id)) {
      seen.add(occurrence.id);
      meanings.push(occurrence.meaning);
    }
  });

  return meanings.length
    ? meanings.join(" · ")
    : "No reliable HSK vocabulary gloss is available for this sentence.";
}

function buildSentenceStructure(text, occurrences) {
  const parts = [];
  const subject = occurrences.find(function (occurrence) {
    return SUBJECT_WORDS.includes(occurrence.hanzi) && occurrence.start <= 4;
  });
  const time = occurrences.find(function (occurrence) {
    return TIME_WORDS.includes(occurrence.hanzi);
  });
  const verb = occurrences.find(function (occurrence) {
    return COMMON_VERBS.includes(occurrence.hanzi) && (!subject || occurrence.start > subject.start);
  });

  if (subject) {
    parts.push({ role: "Subject", hint: "who or what", text: subject.hanzi });
  }
  if (time && (!subject || time.id !== subject.id)) {
    parts.push({ role: "Time", hint: "when", text: time.hanzi });
  }

  const placeMatch = text.match(/在([^，。！？；]{1,8})/u);
  if (placeMatch && placeMatch[1] && (!verb || !placeMatch[0].includes(verb.hanzi))) {
    parts.push({ role: "Place", hint: "where", text: "在" + placeMatch[1] });
  }

  if (verb) {
    parts.push({ role: "Action", hint: "what happens", text: verb.hanzi });
    const objectText = text
      .slice(verb.end)
      .replace(/[，。！？；：,.!?;:].*$/u, "")
      .trim();

    if (objectText && objectText.length <= 14) {
      parts.push({ role: "Object / detail", hint: "what or more information", text: objectText });
    }
  }

  return parts;
}

function detectGrammar(text) {
  return GRAMMAR_PATTERNS.filter(function (pattern) {
    return pattern.test(text);
  }).map(function (pattern) {
    return {
      id: pattern.id,
      label: pattern.label,
      form: pattern.form,
      explanation: pattern.explanation
    };
  });
}

function buildGrammarSummary(sentences) {
  const summary = new Map();

  sentences.forEach(function (sentence) {
    sentence.grammar.forEach(function (pattern) {
      const existing = summary.get(pattern.id) || {
        id: pattern.id,
        label: pattern.label,
        form: pattern.form,
        explanation: pattern.explanation,
        sentenceIndexes: [],
        examples: []
      };

      if (!existing.sentenceIndexes.includes(sentence.index)) {
        existing.sentenceIndexes.push(sentence.index);
        existing.examples.push(sentence.text);
      }
      summary.set(pattern.id, existing);
    });
  });

  return Array.from(summary.values());
}

function buildLevelSummary(concepts) {
  return LEVEL_IDS.map(function (level, index) {
    const levelConcepts = concepts.filter(function (concept) {
      return concept.level === level;
    });

    return {
      id: level,
      label: "HSK " + (index + 1),
      uniqueConcepts: levelConcepts.length,
      occurrences: levelConcepts.reduce(function (total, concept) {
        return total + concept.frequency;
      }, 0)
    };
  }).filter(function (level) {
    return level.uniqueConcepts > 0;
  });
}

function detectTopic(text) {
  const scores = TOPIC_GROUPS.map(function (topic) {
    return {
      ...topic,
      score: topic.terms.reduce(function (total, term) {
        return total + (text.includes(term) ? 1 : 0);
      }, 0)
    };
  }).sort(function (a, b) {
    return b.score - a.score;
  });
  const best = scores[0];

  if (!best || best.score === 0) {
    return {
      id: "general",
      label: "Your Chinese material",
      description: "A mixed passage ready for sentence, grammar, and vocabulary study"
    };
  }

  return { id: best.id, label: best.label, description: best.description };
}

function estimateLevel(concepts) {
  if (!concepts.length) {
    return {
      id: "unrated",
      label: "Not enough matched vocabulary",
      reason: "The offline HSK lists could not estimate this material reliably."
    };
  }

  const highestIndex = concepts.reduce(function (highest, concept) {
    return Math.max(highest, LEVEL_IDS.indexOf(concept.level));
  }, 0);

  return {
    id: LEVEL_IDS[highestIndex],
    label: "Around HSK " + (highestIndex + 1),
    reason: "Based on the highest matched traditional HSK vocabulary in this material."
  };
}

function buildLearningGoals(sentenceCount, newWordCount, grammarCount, exerciseCount) {
  const goals = [
    "Understand " + sentenceCount + (sentenceCount === 1 ? " sentence" : " sentences") + " in context"
  ];

  if (newWordCount) {
    goals.push("Learn " + newWordCount + (newWordCount === 1 ? " new HSK word" : " new HSK words"));
  }
  if (grammarCount) {
    goals.push("Notice " + grammarCount + (grammarCount === 1 ? " grammar pattern" : " grammar patterns"));
  }
  if (exerciseCount) {
    goals.push("Complete " + exerciseCount + (exerciseCount === 1 ? " practice task" : " practice tasks"));
  }

  return goals;
}

function buildExercises(sentences, concepts, vocabulary) {
  if (!sentences.length || !concepts.length) {
    return [];
  }

  const exercises = [];
  const target = concepts.find(function (concept) {
    return !concept.known;
  }) || concepts[0];
  const targetSentence = sentences.find(function (sentence) {
    return sentence.segments.some(function (segment) {
      return segment.type === "concept" && segment.id === target.id;
    });
  }) || sentences[0];
  const hanziOptions = buildOptions(target, concepts, vocabulary, "hanzi");
  const meaningOptions = buildOptions(target, concepts, vocabulary, "meaning");

  exercises.push({
    id: "meaning-1",
    type: "choice",
    skill: "Meaning",
    prompt: "Choose the closest meaning",
    question: target.hanzi + " · " + target.pinyin,
    options: meaningOptions,
    answer: target.meaning,
    explanation: target.hanzi + " means “" + target.meaning + "”."
  });

  exercises.push({
    id: "blank-1",
    type: "choice",
    skill: "Fill the gap",
    prompt: "Complete the sentence from your material",
    question: replaceFirst(targetSentence.text, target.hanzi, "＿＿"),
    options: hanziOptions,
    answer: target.hanzi,
    explanation: targetSentence.text
  });

  const reorderSentence = sentences.find(function (sentence) {
    return sentence.chunks.length >= 3 && sentence.chunks.length <= 10;
  });

  if (reorderSentence) {
    const orderedTokens = reorderSentence.chunks.map(function (chunk) {
      return chunk.text.trim();
    }).filter(Boolean);

    exercises.push({
      id: "order-1",
      type: "reveal",
      skill: "Sentence order",
      prompt: "Put these chunks into natural Mandarin order",
      question: rotateTokens(orderedTokens).join("　/　"),
      answer: orderedTokens.join(" "),
      explanation: reorderSentence.text
    });
  }

  const grammarSentence = sentences.find(function (sentence) {
    return sentence.grammar.length > 0;
  });

  if (grammarSentence) {
    exercises.push({
      id: "grammar-1",
      type: "reveal",
      skill: "Grammar",
      prompt: "Identify the pattern doing the important work",
      question: grammarSentence.text,
      answer: grammarSentence.grammar[0].form,
      explanation: grammarSentence.grammar[0].explanation
    });
  }

  exercises.push({
    id: "produce-1",
    type: "production",
    skill: "Produce",
    prompt: "Write or say a new sentence",
    question: "Use " + target.hanzi + " (" + target.meaning + ") in your own sentence.",
    answer: target.example && target.example.hanzi
      ? target.example.hanzi
      : targetSentence.text,
    explanation: "A model answer is one possibility. Your sentence can be different and still be correct."
  });

  return exercises.slice(0, 5);
}

function buildOptions(target, concepts, vocabulary, field) {
  const options = [target[field]];
  const sources = concepts.concat(vocabulary);

  sources.forEach(function (candidate) {
    if (
      options.length < 4 &&
      candidate.id !== target.id &&
      candidate[field] &&
      !options.includes(candidate[field])
    ) {
      options.push(candidate[field]);
    }
  });

  if (options.length > 1) {
    const first = options.shift();
    options.splice(Math.min(1, options.length), 0, first);
  }

  return options;
}

function rotateTokens(tokens) {
  if (tokens.length < 2) {
    return tokens;
  }

  return tokens.slice(1).concat(tokens[0]);
}

function replaceFirst(text, search, replacement) {
  const index = text.indexOf(search);

  if (index < 0) {
    return text;
  }

  return text.slice(0, index) + replacement + text.slice(index + search.length);
}

function buildReviewSuggestion(newWords, grammar, sentences) {
  if (!newWords && !grammar) {
    return "Read the material aloud once today, then return tomorrow for a quick sentence review.";
  }

  return (
    "Review " +
    newWords +
    (newWords === 1 ? " new word" : " new words") +
    (grammar ? " and " + grammar + (grammar === 1 ? " grammar pattern" : " grammar patterns") : "") +
    " across " +
    sentences +
    (sentences === 1 ? " source sentence." : " source sentences.")
  );
}

function isSeparator(character) {
  return /[\s，。！？、；：,.!?;:“”'"（）()\[\]{}《》…—\-0-9A-Za-z]/u.test(character);
}

function isHanCharacter(character) {
  return /\p{Script=Han}/u.test(character);
}

module.exports = { createBrainAnalyzer: createBrainAnalyzer };

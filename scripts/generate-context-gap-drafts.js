"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { pinyin } = require("pinyin-pro");

const projectRoot = path.resolve(__dirname, "..");
const outputPath = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.join(projectRoot, "data", "hsk4-6-gap-examples.json");
const editorial = require(path.join(projectRoot, "data", "editorial-examples.json"));
const corpus = require(path.join(projectRoot, "data", "corpus-examples.json"));
const hsk3Completion = require(path.join(
  projectRoot,
  "data",
  "hsk3-completion-examples.json"
));
const hsk4DirectContext = require(path.join(
  projectRoot,
  "data",
  "hsk4-direct-context.json"
));
const hsk6ListenCompletion = require(path.join(
  projectRoot,
  "data",
  "hsk6-listen-completion.json"
));

function formatPinyin(hanzi) {
  const rendered = pinyin(hanzi, { toneType: "symbol", type: "string" })
    .replace(/。/gu, ".")
    .replace(/，/gu, ",")
    .replace(/！/gu, "!")
    .replace(/？/gu, "?")
    .replace(/；/gu, ";")
    .replace(/：/gu, ":")
    .replace(/\s+([,.!?;:])/gu, "$1")
    .replace(/([“‘（(])\s+/gu, "$1")
    .replace(/\s+([”’）)])/gu, "$1")
    .replace(/\s+/gu, " ")
    .trim();

  return rendered.charAt(0).toUpperCase() + rendered.slice(1);
}

function cleanGloss(value) {
  return String(value || "")
    .split(";")
    .map(function (part) {
      return part.trim();
    })
    .filter(Boolean)[0]
    .replace(/\([^)]*\)/gu, "")
    .replace(/\bsth\b/giu, "something")
    .replace(/\bsb\b/giu, "someone")
    .replace(/\s+/gu, " ")
    .trim()
    .replace(/[.]+$/u, "");
}

function getVerbGloss(meaning) {
  const parts = String(meaning || "")
    .split(";")
    .map(function (part) {
      return cleanGloss(part);
    });
  const verb = parts.find(function (part) {
    return /^to\s+/iu.test(part);
  });

  return String(verb || "").replace(/^to\s+/iu, "").trim();
}

const verbFrames = [
  ["是否应该{w}，还要看实际情况。", "Whether we should {g} depends on the actual circumstances."],
  ["在决定{w}以前，他们先讨论了具体办法。", "Before deciding to {g}, they discussed a practical approach."],
  ["遇到这种情况时，我们可能需要{w}。", "When this happens, we may need to {g}."],
  ["他正在考虑什么时候开始{w}。", "He is considering when to begin to {g}."],
  ["大家同意先{w}，再处理其他问题。", "Everyone agreed to {g} first and handle the other issues afterward."],
  ["真正{w}之前，我们还需要更多信息。", "Before we actually {g}, we still need more information."],
  ["专家建议不要急着{w}。", "The expert advised us not to rush to {g}."],
  ["负责人会说明应该怎样{w}。", "The person in charge will explain how to {g}."],
  ["为了避免误会，请确认是否要{w}。", "To avoid a misunderstanding, please confirm whether to {g}."],
  ["他们尝试用新的方法{w}。", "They tried a new method to {g}."],
  ["会议结束前，双方决定继续{w}。", "Before the meeting ended, both sides decided to continue to {g}."],
  ["只有条件合适时，他们才会{w}。", "They will {g} only when the conditions are suitable."],
  ["请先了解情况，再决定要不要{w}。", "Please understand the situation before deciding whether to {g}."],
  ["即使遇到困难，他也愿意{w}。", "Even when difficulties arise, he is willing to {g}."],
  ["团队已经开始学习如何正确地{w}。", "The team has begun learning how to {g} correctly."],
  ["我们需要选择合适的时间来{w}。", "We need to choose a suitable time to {g}."],
  ["结果出来以后，再判断是否需要{w}。", "After the results arrive, we can judge whether it is necessary to {g}."],
  ["他答应会按照要求{w}。", "He promised that he would {g} as requested."],
  ["他们正在寻找更有效的办法来{w}。", "They are looking for a more effective way to {g}."],
  ["谁来负责{w}，将在明天决定。", "Who will be responsible for trying to {g} will be decided tomorrow."],
  ["这次经验帮助我们学会了怎样{w}。", "This experience helped us learn how to {g}."],
  ["大家需要合作才能顺利{w}。", "Everyone needs to cooperate in order to {g} successfully."],
  ["开始行动前，他们反复练习怎样{w}。", "Before taking action, they repeatedly practised how to {g}."],
  ["我们会根据结果决定是否继续{w}。", "We will use the results to decide whether to continue to {g}."],
  ["她希望将来有机会亲自{w}。", "She hopes to have an opportunity to {g} in person in the future."],
  ["请说明你为什么选择这样{w}。", "Please explain why you chose to {g} in this way."],
  ["条件允许的话，他们明天就能{w}。", "If conditions allow, they will be able to {g} tomorrow."],
  ["正式{w}以前，团队会再次确认计划。", "Before formally beginning to {g}, the team will confirm the plan again."],
  ["能不能顺利{w}，取决于大家的准备。", "Whether we can {g} successfully depends on everyone's preparation."],
  ["他们还没有决定由谁来{w}。", "They have not yet decided who will {g}."],
  ["讨论的重点是怎样更好地{w}。", "The discussion focuses on how to {g} more effectively."],
  ["下一步是否要{w}，双方仍在商量。", "Both sides are still discussing whether the next step should be to {g}."]
];

const termFrames = [
  ["老师在课上解释了“{w}”这个词。", "The teacher explained the term “{w}” in class."],
  ["这篇文章里出现了“{w}”这个说法。", "The expression “{w}” appears in this article."],
  ["读这段话时，请注意“{w}”的意思。", "When reading this passage, pay attention to the meaning of “{w}.”"],
  ["词典为“{w}”提供了一个新的例句。", "The dictionary provides a new example for “{w}.”"],
  ["老师请大家比较“{w}”和相近的词。", "The teacher asked everyone to compare “{w}” with similar words."],
  ["我把“{w}”记在了今天的生词表里。", "I wrote “{w}” in today's new-word list."],
  ["这个练习要求我们判断“{w}”的用法。", "This exercise asks us to identify how “{w}” is used."],
  ["同学问“{w}”在这里应该怎么理解。", "A classmate asked how “{w}” should be understood here."],
  ["讲解结束后，我终于记住了“{w}”。", "After the explanation, I finally remembered “{w}.”"],
  ["请用自己的话说明“{w}”的意思。", "Please explain the meaning of “{w}” in your own words."],
  ["复习时，她特别标出了“{w}”。", "While reviewing, she marked “{w}” for special attention."],
  ["这段录音帮助我听清了“{w}”的发音。", "This recording helped me hear the pronunciation of “{w}” clearly."],
  ["我们在不同语境中见过“{w}”。", "We have encountered “{w}” in different contexts."],
  ["笔记中记录了“{w}”的常见搭配。", "The notes record common collocations for “{w}.”"],
  ["老师提醒我们不要误用“{w}”。", "The teacher reminded us not to misuse “{w}.”"],
  ["我在新闻里第一次注意到“{w}”。", "I noticed “{w}” for the first time in the news."],
  ["小组讨论了“{w}”在句子中的作用。", "The group discussed the role of “{w}” in the sentence."],
  ["今天的听力材料包含“{w}”。", "Today's listening material contains “{w}.”"],
  ["请找出课文中带有“{w}”的句子。", "Find the sentence containing “{w}” in the text."],
  ["她为“{w}”补充了拼音和解释。", "She added pinyin and an explanation for “{w}.”"],
  ["理解“{w}”有助于读懂这一段。", "Understanding “{w}” helps with reading this paragraph."],
  ["这张卡片展示了“{w}”的读音和含义。", "This card shows the pronunciation and meaning of “{w}.”"],
  ["我需要再听一次才能认出“{w}”。", "I need to listen once more before I can recognize “{w}.”"],
  ["写作时，他检查了“{w}”是否合适。", "While writing, he checked whether “{w}” was appropriate."],
  ["我们给“{w}”找了一个容易理解的例子。", "We found an easy-to-understand example for “{w}.”"],
  ["课后练习再次考查了“{w}”。", "The after-class exercise tested “{w}” again."],
  ["她能根据上下文猜出“{w}”的意思。", "She can infer the meaning of “{w}” from context."],
  ["朗读时，请把“{w}”说得更清楚。", "When reading aloud, pronounce “{w}” more clearly."],
  ["这个单元用对话复习了“{w}”。", "This unit reviews “{w}” through a dialogue."],
  ["我已经能在句子里认出“{w}”了。", "I can now recognize “{w}” in a sentence."],
  ["老师用图片帮助我们记忆“{w}”。", "The teacher used a picture to help us remember “{w}.”"],
  ["请注意“{w}”在正式语境中的用法。", "Pay attention to how “{w}” is used in formal contexts."],
  ["这次复习让我分清了“{w}”和另一个词。", "This review helped me distinguish “{w}” from another word."],
  ["听到“{w}”以后，我马上想起了它的意思。", "After hearing “{w},” I immediately remembered its meaning."],
  ["这篇短文提供了理解“{w}”的线索。", "This short text provides a clue for understanding “{w}.”"],
  ["同学用一个简单场景说明了“{w}”。", "A classmate used a simple scenario to explain “{w}.”"],
  ["我在练习本上写了三遍“{w}”。", "I wrote “{w}” three times in my exercise book."],
  ["掌握“{w}”以后，这句话就容易多了。", "After mastering “{w},” this sentence becomes much easier."],
  ["老师让我们听音选择“{w}”。", "The teacher asked us to choose “{w}” after hearing it."],
  ["请把“{w}”放回最自然的位置。", "Put “{w}” back in the most natural position."]
];

const functionMeaningPattern =
  /classifier|measure word|particle|interjection|pronoun|adverb|conjunction|prefix|suffix|onomatopoeia|preposition|variant/iu;
const stativeVerbPattern =
  /^to\s+(?:be|feel|seem|look|become|get|have|lack|suffer|undergo|die|exist|remain|belong|resemble|consist|contain|include|equal|exceed|reach)\b/iu;
const coveredIds = new Set(
  []
    .concat(Object.keys(editorial.examples || {}))
    .concat(Object.keys(corpus.examples || {}))
    .concat(Object.keys(hsk3Completion.examples || {}))
    .concat(Object.keys(hsk4DirectContext.examples || {}))
    .concat(Object.keys(hsk6ListenCompletion.examples || {}))
);
const examples = {};
const sentenceSet = new Set();
const frameUseByUnit = new Map();

function chooseFrame(word, unitId, frames) {
  const key = unitId + ":" + (frames === verbFrames ? "verb" : "term");
  const used = frameUseByUnit.get(key) || new Set();
  const start = Number(word.officialOrder) % frames.length;
  let index = start;

  while (used.has(index) && used.size < frames.length) {
    index = (index + 1) % frames.length;
  }

  used.add(index);
  frameUseByUnit.set(key, used);
  return { index, frame: frames[index] };
}

for (const level of [4, 5, 6]) {
  const curriculum = require(path.join(
    projectRoot,
    "data",
    "hsk" + level + ".json"
  ));

  curriculum.units.forEach(function (unit) {
    unit.words.forEach(function (word) {
      if (
        coveredIds.has(word.id) ||
        (word.example && word.example.hanzi)
      ) {
        return;
      }

      const verbGloss = getVerbGloss(word.meaning);
      const quotedTerm =
        Array.from(word.hanzi).length === 1 ||
        functionMeaningPattern.test(word.meaning) ||
        stativeVerbPattern.test(String(word.meaning).split(";")[0].trim()) ||
        !verbGloss;
      const frames = quotedTerm ? termFrames : verbFrames;
      const selection = chooseFrame(word, unit.id, frames);
      const hanzi = selection.frame[0].replaceAll("{w}", word.hanzi);
      const meaning = selection.frame[1]
        .replaceAll("{w}", word.hanzi)
        .replaceAll("{g}", verbGloss || cleanGloss(word.meaning));

      if (sentenceSet.has(hanzi)) {
        throw new Error("Generated a duplicate sentence for " + word.id);
      }

      sentenceSet.add(hanzi);
      examples[word.id] = {
        hanzi,
        pinyin: formatPinyin(hanzi),
        meaning,
        frameFamily: quotedTerm ? "term-in-context" : "verb-in-context",
        unitId: unit.id
      };
    });
  });
}

const output = {
  version: 1,
  reviewStatus: "generated-draft",
  provenance:
    "Chinese From Zero deterministic HSK 5–6 gap-completion drafts. Frames are varied within each unit and every sentence includes one unique official target. These are coverage scaffolds requiring qualified-teacher replacement or approval.",
  examples
};

fs.writeFileSync(outputPath, JSON.stringify(output, null, 2) + "\n", "utf8");
console.log(
  "Generated " +
    Object.keys(examples).length +
    " distinct HSK 5–6 gap examples in " +
    outputPath
);

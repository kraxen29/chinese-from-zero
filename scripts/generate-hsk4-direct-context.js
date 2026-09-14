"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { pinyin } = require("pinyin-pro");

const projectRoot = path.resolve(__dirname, "..");
const outputPath = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.join(projectRoot, "data", "hsk4-direct-context.json");
const curriculum = require(path.join(projectRoot, "data", "hsk4.json"));

const directExamples = {
  "hsk4-1003": ["请把护照号码的最后四个数字写在这里。", "Please write the last four digits of the passport number here."],
  "hsk4-1004": ["她觉得新来的数学老师很帅。", "She thinks the new math teacher is handsome."],
  "hsk4-1005": ["你去超市的时候，顺便帮我买一瓶牛奶吧。", "When you go to the supermarket, pick up a bottle of milk for me while you are there."],
  "hsk4-1007": ["请按照报名顺序排队入场。", "Please line up and enter in registration order."],
  "hsk4-1015": ["随着天气变暖，公园里的人越来越多了。", "As the weather gets warmer, more and more people are visiting the park."],
  "hsk4-1026": ["我明天得去银行一趟。", "I need to make a trip to the bank tomorrow."],
  "hsk4-1028": ["我最讨厌别人开会时一直看手机。", "I really dislike it when people keep looking at their phones during meetings."],
  "hsk4-1034": ["请先填空，再检查答案。", "Please fill in the blanks first, then check your answers."],
  "hsk4-1037": ["这家小店的咖啡挺好喝的。", "The coffee at this little shop is quite good."],
  "hsk4-1062": ["这碗汤太咸了，我想加点儿水。", "This soup is too salty; I would like to add a little water."],
  "hsk4-1087": ["他性格开朗，很快就和大家熟悉了。", "He has an outgoing personality and quickly got to know everyone."],
  "hsk4-1092": ["你怎么还没睡呀？", "Why are you still awake?"],
  "hsk4-1103": ["每天阅读可以帮助孩子养成好习惯。", "Reading every day can help children develop good habits."],
  "hsk4-1127": ["这次活动由学生会负责安排。", "The student union is responsible for organizing this event."],
  "hsk4-1131": ["多年的友谊让我们更加了解彼此。", "Years of friendship have helped us understand each other better."],
  "hsk4-1133": ["外面突然下起大雨，于是我们取消了比赛。", "It suddenly started raining heavily, so we canceled the match."],
  "hsk4-1134": ["我们一起度过了一个愉快的周末。", "We spent an enjoyable weekend together."],
  "hsk4-1135": ["这项决定与每个人的工作都有关系。", "This decision is related to everyone's work."],
  "hsk4-1139": ["上课以前，我会先预习老师要讲的内容。", "Before class, I preview what the teacher is going to cover."],
  "hsk4-1154": ["这家公司正在招聘有经验的设计师。", "This company is recruiting experienced designers."],
  "hsk4-1182": ["我专门来机场送你。", "I came to the airport especially to see you off."],
  "hsk4-1184": ["到前面的路口向左转。", "Turn left at the intersection ahead."],
  "hsk4-1191": ["会议结束前，经理总结了今天讨论的重点。", "Before the meeting ended, the manager summarized the main points discussed today."],
  "hsk4-608": ["这家店的牛肉包子又香又便宜。", "The beef-filled steamed buns at this shop are tasty and inexpensive."],
  "hsk4-624": ["老师表扬了按时完成作业的同学。", "The teacher praised the students who finished their homework on time."],
  "hsk4-626": ["这台电脑速度快，并且很容易使用。", "This computer is fast and also easy to use."],
  "hsk4-641": ["长江是中国最长的河流。", "The Yangtze is the longest river in China."],
  "hsk4-648": ["听到他辞职的消息，大家都很吃惊。", "Everyone was surprised to hear that he had resigned."],
  "hsk4-658": ["阅读时，我会把不懂的词语画出来。", "When reading, I mark the words and expressions I do not understand."],
  "hsk4-666": ["请帮我把这份合同打印两份。", "Please print two copies of this contract for me."],
  "hsk4-669": ["护士告诉孩子打针时不要乱动。", "The nurse told the child not to move around during the injection."],
  "hsk4-683": ["他刚赢了一场比赛，显得很得意。", "He had just won a match and looked very pleased with himself."],
  "hsk4-685": ["过安检前，请准备好护照和登机牌。", "Please have your passport and boarding pass ready before security."],
  "hsk4-689": ["开会的地点改到三楼会议室了。", "The meeting location has been changed to the conference room on the third floor."],
  "hsk4-701": ["对于刚来这里的学生来说，找房子并不容易。", "For students who have just arrived here, finding housing is not easy."],
  "hsk4-708": ["如果你有什么烦恼，可以跟我说一说。", "If something is worrying you, you can talk to me about it."],
  "hsk4-721": ["这名申请人完全符合我们的招聘要求。", "This applicant fully meets our hiring requirements."],
  "hsk4-725": ["请把身份证的正反面复印在同一张纸上。", "Please photocopy both sides of the ID card onto the same sheet of paper."],
  "hsk4-734": ["他们一起工作多年，感情一直很好。", "They have worked together for years and have always been close."],
  "hsk4-737": ["我刚到家，你就打电话来了。", "You called just as I got home."],
  "hsk4-754": ["她负责管理公司的销售团队。", "She is responsible for managing the company's sales team."],
  "hsk4-756": ["我从广播里听到了明天停课的通知。", "I heard the announcement about tomorrow's class cancellation on the radio."],
  "hsk4-757": ["这则广告介绍了手机的新功能。", "This advertisement introduces the phone's new features."],
  "hsk4-782": ["学校周末举办了一次环保活动。", "The school held an environmental event over the weekend."],
  "hsk4-787": ["坚持写日记可以积累写作素材。", "Keeping a journal consistently can build up material for writing."],
  "hsk4-789": ["她收到大学录取通知时激动得哭了。", "She was so excited when she received her university admission notice that she cried."],
  "hsk4-822": ["随手关灯可以节约用电。", "Turning off the lights when you leave can save electricity."],
  "hsk4-829": ["爷爷年轻时常去剧院看京剧。", "Grandpa often went to the theater to watch Beijing opera when he was young."],
  "hsk4-839": ["你究竟为什么不愿意参加？", "Why exactly are you unwilling to participate?"],
  "hsk4-841": ["我们学校下个月要举办一场运动会。", "Our school is going to hold a sports meet next month."],
  "hsk4-854": ["那只受伤的小狗看起来很可怜。", "That injured puppy looks pitiful."],
  "hsk4-864": ["我昨晚没睡好，现在特别困。", "I did not sleep well last night and am especially sleepy now."],
  "hsk4-866": ["请把空瓶子扔进垃圾桶。", "Please throw the empty bottle into the trash can."],
  "hsk4-883": ["她中文说得真厉害，大家都很佩服她。", "Her Chinese is really impressive, and everyone admires her."],
  "hsk4-893": ["这种颜色今年很流行。", "This color is very popular this year."],
  "hsk4-898": ["这道题做错了，是因为我太马虎。", "I got this question wrong because I was too careless."],
  "hsk4-908": ["中国有五十六个民族。", "China has fifty-six ethnic groups."],
  "hsk4-913": ["我今天胃不舒服，浑身都很难受。", "My stomach is upset today, and I feel unwell all over."],
  "hsk4-927": ["他虽然脾气有点儿急，但是人很好。", "Although he has a bit of a quick temper, he is a good person."],
  "hsk4-934": ["手机支付在这里已经很普遍了。", "Mobile payment is already very common here."],
  "hsk4-941": ["进办公室以前，请先敲门。", "Please knock before entering the office."],
  "hsk4-946": ["考试结束以后，我终于觉得轻松了。", "After the exam ended, I finally felt relaxed."],
  "hsk4-970": ["喝汤的时候别忘了拿勺子。", "Do not forget to get a spoon when having soup."],
  "hsk4-994": ["出门前，我得先收拾一下房间。", "Before going out, I need to tidy the room first."],
  "hsk4-997": ["屋里太热了，我实在受不了。", "It is too hot in the room; I really cannot stand it."],
  "hsk4-999": ["售货员耐心地帮我换了合适的号码。", "The salesperson patiently helped me exchange it for the right size."]
};

function formatPinyin(hanzi) {
  const rendered = pinyin(hanzi, { toneType: "symbol", type: "string" })
    .replace(/。/gu, ".")
    .replace(/，/gu, ",")
    .replace(/！/gu, "!")
    .replace(/？/gu, "?")
    .replace(/；/gu, ";")
    .replace(/：/gu, ":")
    .replace(/\s+([,.!?;:])/gu, "$1")
    .replace(/\s+/gu, " ")
    .trim();

  return rendered.charAt(0).toUpperCase() + rendered.slice(1);
}

const words = curriculum.units.flatMap(function (unit) {
  return unit.words.map(function (word) {
    return { ...word, unitId: unit.id };
  });
});
const wordsById = new Map(words.map(function (word) {
  return [word.id, word];
}));
const sentenceSet = new Set();

if (Object.keys(directExamples).length !== 66) {
  throw new Error("The HSK 4 direct-context set must contain exactly 66 entries.");
}

const examples = Object.fromEntries(
  Object.entries(directExamples)
    .sort(function ([leftId], [rightId]) {
      return wordsById.get(leftId).officialOrder - wordsById.get(rightId).officialOrder;
    })
    .map(function ([wordId, values]) {
      const word = wordsById.get(wordId);
      const [hanzi, meaning] = values;

      if (!word) {
        throw new Error("Unknown HSK 4 word id: " + wordId);
      }
      if (!hanzi.includes(word.hanzi)) {
        throw new Error(wordId + " direct context does not contain " + word.hanzi);
      }
      if (sentenceSet.has(hanzi)) {
        throw new Error("Duplicate HSK 4 direct-context sentence: " + hanzi);
      }
      sentenceSet.add(hanzi);

      return [
        wordId,
        {
          hanzi,
          pinyin: formatPinyin(hanzi),
          meaning,
          frameFamily: "direct-usage",
          unitId: word.unitId
        }
      ];
    })
);

const output = {
  version: 1,
  reviewStatus: "generated-draft",
  provenance:
    "Chinese From Zero HSK 4 direct-context upgrade draft. Each sentence was individually authored to demonstrate the target's intended HSK sense and requires qualified-teacher review.",
  examples
};

fs.writeFileSync(outputPath, JSON.stringify(output, null, 2) + "\n", "utf8");
console.log(
  "Generated " + Object.keys(examples).length + " direct HSK 4 examples in " + outputPath
);

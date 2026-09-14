"use strict";

const {
  ADVANCED_PATTERNS,
  INTERMEDIATE_PATTERNS
} = require("./grammar-blueprints");
const EDITORIAL_EXAMPLES = require("./data/editorial-examples.json");
const HSK1_PILOT = require("./data/hsk1-pilot.json");
const HSK3_PILOT = require("./data/hsk3-pilot.json");
const HSK3_COMPLETION_EXAMPLES = require("./data/hsk3-completion-examples.json");
const HSK4_DIRECT_CONTEXT = require("./data/hsk4-direct-context.json");
const HSK4_6_GAP_EXAMPLES = require("./data/hsk4-6-gap-examples.json");
const HSK6_LISTEN_COMPLETION = require("./data/hsk6-listen-completion.json");
const LESSON_ALIGNMENTS = require("./data/lesson-alignments.json");
const CORPUS_EXAMPLES = require("./data/corpus-examples.json");

const STAGE_ORDER = ["listen", "words", "pattern", "build", "dialogue", "produce"];
const MIN_BLUEPRINT_ALIGNMENT_SCORE = 16;

function phrase(hanzi, pinyin, meaning) {
  return { hanzi, pinyin, meaning };
}

function example(hanzi, pinyin, meaning) {
  return { hanzi, pinyin, meaning };
}

function exercise(meaning, tokens, answer, hint) {
  return { meaning, tokens, answer, sentence: answer.join(""), hint };
}

const BLUEPRINTS = {
  hsk3: [
    {
      key: "ba",
      listen: [
        phrase("我把书放在桌子上。", "Wǒ bǎ shū fàng zài zhuōzi shàng.", "I put the book on the desk."),
        phrase("请把门关上。", "Qǐng bǎ mén guān shàng.", "Please close the door."),
        phrase("他已经把作业做完了。", "Tā yǐjīng bǎ zuòyè zuò wán le.", "He has already finished the homework.")
      ],
      pattern: {
        title: "Bring the affected object forward with 把",
        instruction: "Use 把 when a specific object is changed, moved, or completed.",
        formula: "Person + 把 + object + action + result / destination",
        explanation: "把 places a known object before an action that clearly affects it. The action normally needs a result, direction, location, or other completion.",
        confirmation: "I can use 把 with a clear effect on an object",
        examples: [
          example("我把书放在桌子上。", "Wǒ bǎ shū fàng zài zhuōzi shàng.", "I put the book on the desk."),
          example("请把门关上。", "Qǐng bǎ mén guān shàng.", "Please close the door."),
          example("她把饭吃完了。", "Tā bǎ fàn chī wán le.", "She finished the meal.")
        ]
      },
      build: [
        exercise("Please close the door.", ["门", "请", "。", "关上", "把"], ["请", "把", "门", "关上", "。"], "Use person/request + 把 + object + result."),
        exercise("I put the book on the desk.", ["桌子上", "放在", "书", "。", "把", "我"], ["我", "把", "书", "放在", "桌子上", "。"], "The destination follows the action 放在.")
      ],
      dialogue: {
        title: "Explain where an object went",
        scenario: "A friend asks where you put their phone.",
        lines: [
          ["Friend", "你把我的手机放在哪儿了？", "Nǐ bǎ wǒ de shǒujī fàng zài nǎr le?", "Where did you put my phone?"],
          ["You", "我把它放在桌子上了。", "Wǒ bǎ tā fàng zài zhuōzi shàng le.", "I put it on the desk."]
        ],
        question: "Which reply uses 把 with a clear destination?",
        options: ["我把它放在桌子上了。", "我把在桌子它放了。", "它把我桌子上。", "我放把它桌子。"],
        answer: "我把它放在桌子上了。",
        explanation: "把 introduces the affected object 它, and 放在桌子上 gives its resulting location.",
        retryHint: "Look for 把 + object before the action and destination."
      },
      produce: {
        title: "Describe two changes you make",
        prompt: "Write two 把 sentences that move, close, finish, or prepare something.",
        frame: "我把____放在____。我把____做完了。",
        model: "我把书放在桌子上。我把作业做完了。",
        requiredText: ["把"],
        requiredGroups: [["放在", "关上", "打开"], ["做完", "吃完", "准备好"]]
      }
    },
    {
      key: "bei",
      listen: [
        phrase("我的杯子被他拿走了。", "Wǒ de bēizi bèi tā ná zǒu le.", "My cup was taken away by him."),
        phrase("门被风打开了。", "Mén bèi fēng dǎkāi le.", "The door was opened by the wind."),
        phrase("这个问题被大家解决了。", "Zhè ge wèntí bèi dàjiā jiějué le.", "This problem was solved by everyone.")
      ],
      pattern: {
        title: "Focus on what was affected with 被",
        instruction: "Use 被 when the affected person or thing is the topic.",
        formula: "Affected object + 被 + agent + action + result",
        explanation: "被 introduces the person or force responsible for an action. As with 把, the action normally presents a clear result.",
        confirmation: "I can describe an affected object with 被",
        examples: [
          example("我的杯子被他拿走了。", "Wǒ de bēizi bèi tā ná zǒu le.", "My cup was taken away by him."),
          example("门被风打开了。", "Mén bèi fēng dǎkāi le.", "The door was opened by the wind."),
          example("作业被老师看完了。", "Zuòyè bèi lǎoshī kàn wán le.", "The homework was completely read by the teacher.")
        ]
      },
      build: [
        exercise("The door was opened by the wind.", ["风", "门", "。", "打开了", "被"], ["门", "被", "风", "打开了", "。"], "Start with the affected object, then 被 + agent + result."),
        exercise("My cup was taken away by him.", ["拿走了", "我的杯子", "。", "他", "被"], ["我的杯子", "被", "他", "拿走了", "。"], "Place the agent after 被.")
      ],
      dialogue: {
        title: "Report what happened",
        scenario: "A classmate asks why the door is open.",
        lines: [
          ["Classmate", "门怎么开了？", "Mén zěnme kāi le?", "How did the door open?"],
          ["You", "门被风打开了。", "Mén bèi fēng dǎkāi le.", "The door was opened by the wind."]
        ],
        question: "Which reply focuses naturally on the affected door?",
        options: ["门被风打开了。", "被门风打开了。", "风门被打开。", "门打开被风吗。"],
        answer: "门被风打开了。",
        explanation: "门 is the affected topic, 风 follows 被 as the cause, and 打开了 gives the result.",
        retryHint: "Use affected object + 被 + agent + completed result."
      },
      produce: {
        title: "Describe two affected objects",
        prompt: "Write two 被 sentences showing what happened and who or what caused it.",
        frame: "____被____拿走了。____被____打开了。",
        model: "我的杯子被弟弟拿走了。门被风打开了。",
        requiredText: ["被"],
        requiredGroups: [["拿走", "带走", "吃完"], ["打开", "关上", "看完"]]
      }
    }
  ],
  hsk4: [
    {
      key: "although",
      listen: [
        phrase("虽然下雨，但是我们还是出发了。", "Suīrán xiàyǔ, dànshì wǒmen háishi chūfā le.", "Although it was raining, we still set out."),
        phrase("虽然任务很难，但是他没有放弃。", "Suīrán rènwu hěn nán, dànshì tā méiyǒu fàngqì.", "Although the task was difficult, he did not give up."),
        phrase("虽然我很累，但是我想继续学习。", "Suīrán wǒ hěn lèi, dànshì wǒ xiǎng jìxù xuéxí.", "Although I am tired, I want to continue studying.")
      ],
      pattern: {
        title: "Acknowledge contrast with 虽然…但是…",
        instruction: "State the obstacle first and the contrasting reality second.",
        formula: "虽然 + situation， 但是 + contrasting result",
        explanation: "虽然 introduces a fact that might lead to one expectation. 但是 introduces what actually happens instead.",
        confirmation: "I can connect an obstacle to a contrasting result",
        examples: [
          example("虽然下雨，但是我们还是出发了。", "Suīrán xiàyǔ, dànshì wǒmen háishi chūfā le.", "Although it was raining, we still set out."),
          example("虽然很贵，但是质量很好。", "Suīrán hěn guì, dànshì zhìliàng hěn hǎo.", "Although it is expensive, the quality is good."),
          example("虽然失败了，但是他没有放弃。", "Suīrán shībài le, dànshì tā méiyǒu fàngqì.", "Although he failed, he did not give up.")
        ]
      },
      build: [
        exercise("Although it was raining, we still set out.", ["我们还是出发了", "虽然", "，", "下雨", "。", "但是"], ["虽然", "下雨", "，", "但是", "我们还是出发了", "。"], "Put the obstacle after 虽然 and the contrast after 但是."),
        exercise("Although I am tired, I want to continue studying.", ["我想继续学习", "，", "虽然", "。", "我很累", "但是"], ["虽然", "我很累", "，", "但是", "我想继续学习", "。"], "Keep both complete clauses around 但是.")
      ],
      dialogue: {
        title: "Explain a determined decision",
        scenario: "A friend asks whether the rain changed your plan.",
        lines: [
          ["Friend", "下雨了，你们还去吗？", "Xiàyǔ le, nǐmen hái qù ma?", "It is raining. Are you still going?"],
          ["You", "虽然下雨，但是我们还是去。", "Suīrán xiàyǔ, dànshì wǒmen háishi qù.", "Although it is raining, we are still going."]
        ],
        question: "Which reply acknowledges the obstacle and decision?",
        options: ["虽然下雨，但是我们还是去。", "但是下雨虽然我们去。", "我们下雨但是虽然。", "虽然但是去下雨吗。"],
        answer: "虽然下雨，但是我们还是去。",
        explanation: "The rain follows 虽然, while the unchanged decision follows 但是.",
        retryHint: "Place the obstacle before the comma and the real decision after 但是."
      },
      produce: {
        title: "Express two meaningful contrasts",
        prompt: "Write two 虽然…但是… sentences about effort, cost, weather, or plans.",
        frame: "虽然____，但是____。虽然____，但是____。",
        model: "虽然任务很难，但是我没有放弃。虽然很累，但是我继续学习。",
        requiredText: ["虽然", "但是"],
        requiredGroups: [["难", "贵", "累", "下雨"], ["继续", "没有放弃", "还是"]]
      }
    },
    {
      key: "simultaneous",
      listen: [
        phrase("她一边听音乐，一边做作业。", "Tā yìbiān tīng yīnyuè, yìbiān zuò zuòyè.", "She listens to music while doing homework."),
        phrase("我们一边走，一边聊天。", "Wǒmen yìbiān zǒu, yìbiān liáotiān.", "We chat while walking."),
        phrase("他一边做饭，一边看新闻。", "Tā yìbiān zuòfàn, yìbiān kàn xīnwén.", "He watches the news while cooking.")
      ],
      pattern: {
        title: "Describe simultaneous actions with 一边…一边…",
        instruction: "Place one ongoing action after each 一边.",
        formula: "Person + 一边 + action A， 一边 + action B",
        explanation: "一边…一边… connects two actions performed by the same person during the same period.",
        confirmation: "I can connect two simultaneous actions",
        examples: [
          example("她一边听音乐，一边做作业。", "Tā yìbiān tīng yīnyuè, yìbiān zuò zuòyè.", "She listens to music while doing homework."),
          example("我们一边走，一边聊天。", "Wǒmen yìbiān zǒu, yìbiān liáotiān.", "We chat while walking."),
          example("他一边做饭，一边看新闻。", "Tā yìbiān zuòfàn, yìbiān kàn xīnwén.", "He watches the news while cooking.")
        ]
      },
      build: [
        exercise("We chat while walking.", ["聊天", "我们", "，", "。", "一边", "走", "一边"], ["我们", "一边", "走", "，", "一边", "聊天", "。"], "Use one 一边 before each simultaneous action."),
        exercise("He watches the news while cooking.", ["看新闻", "，", "他", "。", "一边", "做饭", "一边"], ["他", "一边", "做饭", "，", "一边", "看新闻", "。"], "Keep the same subject for both actions.")
      ],
      dialogue: {
        title: "Describe how someone studies",
        scenario: "A friend asks what Li Ming is doing.",
        lines: [
          ["Friend", "李明在做什么？", "Lǐ Míng zài zuò shénme?", "What is Li Ming doing?"],
          ["You", "他一边听音乐，一边写作业。", "Tā yìbiān tīng yīnyuè, yìbiān xiě zuòyè.", "He is listening to music while writing homework."]
        ],
        question: "Which reply presents two simultaneous actions?",
        options: ["他一边听音乐，一边写作业。", "他一边音乐写一边。", "一边他作业音乐。", "他听一边一边吗。"],
        answer: "他一边听音乐，一边写作业。",
        explanation: "Each 一边 introduces one action performed by the same person.",
        retryHint: "Find the pattern person + 一边 + action A， 一边 + action B."
      },
      produce: {
        title: "Describe two simultaneous routines",
        prompt: "Write two sentences showing actions that can naturally happen together.",
        frame: "我一边____，一边____。____一边____，一边____。",
        model: "我一边走路，一边听音乐。他一边做饭，一边看新闻。",
        requiredText: ["一边"],
        requiredGroups: [["走路", "做饭", "运动", "学习"], ["听音乐", "聊天", "看新闻", "思考"]]
      }
    }
  ],
  hsk5: [
    {
      key: "regardless",
      listen: [
        phrase("无论遇到什么困难，他都不会放弃。", "Wúlùn yùdào shénme kùnnan, tā dōu bú huì fàngqì.", "No matter what difficulties he encounters, he will not give up."),
        phrase("无论天气怎么样，我们都按时出发。", "Wúlùn tiānqì zěnmeyàng, wǒmen dōu ànshí chūfā.", "Whatever the weather is like, we depart on time."),
        phrase("无论你选择哪种方法，都要坚持练习。", "Wúlùn nǐ xuǎnzé nǎ zhǒng fāngfǎ, dōu yào jiānchí liànxí.", "Whichever method you choose, you must practise consistently.")
      ],
      pattern: {
        title: "Express an unchanged result with 无论…都…",
        instruction: "State the changing condition after 无论 and the constant result after 都.",
        formula: "无论 + variable condition， subject + 都 + unchanged result",
        explanation: "无论 introduces possibilities that may vary. 都 states what remains true in every case.",
        confirmation: "I can keep one result constant across different conditions",
        examples: [
          example("无论多忙，我都坚持学习。", "Wúlùn duō máng, wǒ dōu jiānchí xuéxí.", "No matter how busy I am, I keep studying."),
          example("无论谁来，都要遵守规定。", "Wúlùn shéi lái, dōu yào zūnshǒu guīdìng.", "Whoever comes must follow the rules."),
          example("无论结果如何，我们都应该尝试。", "Wúlùn jiéguǒ rúhé, wǒmen dōu yīnggāi chángshì.", "Whatever the result, we should try.")
        ]
      },
      build: [
        exercise("No matter how busy I am, I keep studying.", ["我都坚持学习", "，", "无论", "。", "多忙"], ["无论", "多忙", "，", "我都坚持学习", "。"], "Put the variable condition after 无论 and the constant result after 都."),
        exercise("Whoever comes must follow the rules.", ["谁来", "，", "都要遵守规定", "。", "无论"], ["无论", "谁来", "，", "都要遵守规定", "。"], "Use 都 in the result that applies to everyone.")
      ],
      dialogue: {
        title: "Commit to a long-term goal",
        scenario: "A colleague asks whether difficulty will change your plan.",
        lines: [
          ["Colleague", "如果遇到困难，你会放弃吗？", "Rúguǒ yùdào kùnnan, nǐ huì fàngqì ma?", "If you encounter difficulties, will you give up?"],
          ["You", "无论遇到什么困难，我都不会放弃。", "Wúlùn yùdào shénme kùnnan, wǒ dōu bú huì fàngqì.", "No matter what difficulties I encounter, I will not give up."]
        ],
        question: "Which reply makes the commitment unconditional?",
        options: ["无论遇到什么困难，我都不会放弃。", "无论我都困难放弃。", "困难都无论什么。", "我不会无论都吗。"],
        answer: "无论遇到什么困难，我都不会放弃。",
        explanation: "无论 opens the range of possible difficulties and 都 marks the unchanged commitment.",
        retryHint: "Find a complete variable condition after 无论 and a stable result with 都."
      },
      produce: {
        title: "State two unconditional commitments",
        prompt: "Write two commitments that remain true across changing conditions.",
        frame: "无论____，我都____。无论____，我们都____。",
        model: "无论多忙，我都坚持学习。无论结果如何，我们都认真面对。",
        requiredText: ["无论", "都"],
        requiredGroups: [["多忙", "多难", "发生什么", "结果如何"], ["坚持", "认真", "不会放弃", "按时"]]
      }
    },
    {
      key: "since",
      listen: [
        phrase("既然决定了，就不要轻易放弃。", "Jìrán juédìng le, jiù búyào qīngyì fàngqì.", "Since you have decided, do not give up easily."),
        phrase("既然大家都同意，我们就开始行动。", "Jìrán dàjiā dōu tóngyì, wǒmen jiù kāishǐ xíngdòng.", "Since everyone agrees, we will begin taking action."),
        phrase("既然问题已经出现了，就应该想办法解决。", "Jìrán wèntí yǐjīng chūxiàn le, jiù yīnggāi xiǎng bànfǎ jiějué.", "Since the problem has appeared, we should find a way to solve it.")
      ],
      pattern: {
        title: "Draw a decision from an accepted fact with 既然…就…",
        instruction: "State the accepted situation after 既然 and the logical decision after 就.",
        formula: "既然 + accepted fact， 就 + decision / conclusion",
        explanation: "既然 treats the first clause as established. 就 introduces the action or conclusion that logically follows.",
        confirmation: "I can derive a decision from an accepted fact",
        examples: [
          example("既然来了，就多住几天吧。", "Jìrán lái le, jiù duō zhù jǐ tiān ba.", "Since you are here, stay a few more days."),
          example("既然你知道，就告诉大家。", "Jìrán nǐ zhīdào, jiù gàosu dàjiā.", "Since you know, tell everyone."),
          example("既然决定了，就认真去做。", "Jìrán juédìng le, jiù rènzhēn qù zuò.", "Since you have decided, do it seriously.")
        ]
      },
      build: [
        exercise("Since you know, tell everyone.", ["告诉大家", "既然", "，", "。", "你知道", "就"], ["既然", "你知道", "，", "就", "告诉大家", "。"], "Use 既然 for the known fact and 就 for the resulting action."),
        exercise("Since we have decided, we will act seriously.", ["我们就认真行动", "已经决定了", "，", "。", "既然"], ["既然", "已经决定了", "，", "我们就认真行动", "。"], "Place 就 inside the conclusion clause.")
      ],
      dialogue: {
        title: "Turn agreement into action",
        scenario: "A team has agreed on a plan and asks what to do next.",
        lines: [
          ["Teammate", "大家都同意这个计划，下一步怎么办？", "Dàjiā dōu tóngyì zhè ge jìhuà, xià yí bù zěnme bàn?", "Everyone agrees with this plan. What should we do next?"],
          ["You", "既然大家都同意，我们就开始行动。", "Jìrán dàjiā dōu tóngyì, wǒmen jiù kāishǐ xíngdòng.", "Since everyone agrees, we will begin taking action."]
        ],
        question: "Which reply turns the accepted fact into a decision?",
        options: ["既然大家都同意，我们就开始行动。", "既然我们就同意大家。", "大家行动既然开始。", "就既然计划吗。"],
        answer: "既然大家都同意，我们就开始行动。",
        explanation: "The agreement is treated as established, and 就 introduces the next logical action.",
        retryHint: "Look for 既然 + accepted fact followed by 就 + decision."
      },
      produce: {
        title: "Make two reasoned decisions",
        prompt: "Write two decisions that logically follow from accepted facts.",
        frame: "既然____，就____。既然____，我们就____。",
        model: "既然决定了，就认真去做。既然大家同意，我们就开始行动。",
        requiredText: ["既然", "就"],
        requiredGroups: [["决定", "知道", "同意", "出现"], ["认真", "告诉", "开始", "解决"]]
      }
    }
  ],
  hsk6: [
    {
      key: "even-if",
      listen: [
        phrase("即使面临巨大的压力，他也保持冷静。", "Jíshǐ miànlín jùdà de yālì, tā yě bǎochí lěngjìng.", "Even when facing enormous pressure, he remains calm."),
        phrase("即使暂时看不到成果，也不能否定努力的价值。", "Jíshǐ zànshí kàn bu dào chéngguǒ, yě bùnéng fǒudìng nǔlì de jiàzhí.", "Even if results are not visible yet, we cannot deny the value of the effort."),
        phrase("即使意见不同，我们也应该尊重彼此。", "Jíshǐ yìjiàn bùtóng, wǒmen yě yīnggāi zūnzhòng bǐcǐ.", "Even if opinions differ, we should respect one another.")
      ],
      pattern: {
        title: "Maintain a result despite a hypothetical obstacle",
        instruction: "Present the obstacle after 即使 and the unchanged response after 也.",
        formula: "即使 + hypothetical condition， subject + 也 + unchanged response",
        explanation: "即使 introduces an extreme or hypothetical concession. 也 emphasizes that the second clause remains true despite it.",
        confirmation: "I can express a resilient result with 即使…也…",
        examples: [
          example("即使失败了，我也会继续尝试。", "Jíshǐ shībài le, wǒ yě huì jìxù chángshì.", "Even if I fail, I will continue trying."),
          example("即使情况复杂，也要保持耐心。", "Jíshǐ qíngkuàng fùzá, yě yào bǎochí nàixīn.", "Even if the situation is complicated, remain patient."),
          example("即使没人理解，他也坚持自己的判断。", "Jíshǐ méi rén lǐjiě, tā yě jiānchí zìjǐ de pànduàn.", "Even if nobody understands, he maintains his judgment.")
        ]
      },
      build: [
        exercise("Even if I fail, I will continue trying.", ["我也会继续尝试", "即使", "，", "。", "失败了"], ["即使", "失败了", "，", "我也会继续尝试", "。"], "Place the unchanged response with 也 after the hypothetical obstacle."),
        exercise("Even if the situation is complicated, remain patient.", ["也要保持耐心", "，", "即使", "。", "情况复杂"], ["即使", "情况复杂", "，", "也要保持耐心", "。"], "Use 也 in the response that survives the condition.")
      ],
      dialogue: {
        title: "Respond to pressure with resilience",
        scenario: "A colleague worries that a difficult situation will stop the project.",
        lines: [
          ["Colleague", "如果情况更复杂，我们还继续吗？", "Rúguǒ qíngkuàng gèng fùzá, wǒmen hái jìxù ma?", "If the situation becomes more complicated, will we continue?"],
          ["You", "即使情况复杂，我们也会继续寻找解决办法。", "Jíshǐ qíngkuàng fùzá, wǒmen yě huì jìxù xúnzhǎo jiějué bànfǎ.", "Even if the situation is complicated, we will keep looking for a solution."]
        ],
        question: "Which reply keeps the response unchanged despite the obstacle?",
        options: ["即使情况复杂，我们也会继续寻找解决办法。", "即使我们也复杂情况。", "情况继续即使办法。", "也即使解决吗。"],
        answer: "即使情况复杂，我们也会继续寻找解决办法。",
        explanation: "即使 introduces the obstacle, while 也 marks the response that remains unchanged.",
        retryHint: "Find 即使 + condition followed by a complete response containing 也."
      },
      produce: {
        title: "Express two resilient positions",
        prompt: "Write two responses that remain true despite difficult hypothetical conditions.",
        frame: "即使____，我也____。即使____，我们也____。",
        model: "即使失败了，我也继续尝试。即使意见不同，我们也尊重彼此。",
        requiredText: ["即使", "也"],
        requiredGroups: [["失败", "复杂", "压力", "不同"], ["继续", "保持", "尊重", "坚持"]]
      }
    },
    {
      key: "reason-emphasis",
      listen: [
        phrase("他之所以成功，是因为长期坚持。", "Tā zhī suǒyǐ chénggōng, shì yīnwèi chángqī jiānchí.", "The reason he succeeded is that he persisted for a long time."),
        phrase("这个方案之所以有效，是因为充分考虑了实际情况。", "Zhè ge fāng'àn zhī suǒyǐ yǒuxiào, shì yīnwèi chōngfèn kǎolǜ le shíjì qíngkuàng.", "The reason this plan is effective is that it fully considered the real situation."),
        phrase("人们之所以信任她，是因为她始终诚实负责。", "Rénmen zhī suǒyǐ xìnrèn tā, shì yīnwèi tā shǐzhōng chéngshí fùzé.", "The reason people trust her is that she is consistently honest and responsible.")
      ],
      pattern: {
        title: "Emphasize the true cause with 之所以…是因为…",
        instruction: "State the outcome after 之所以 and reveal its emphasized cause after 是因为.",
        formula: "Subject + 之所以 + outcome， 是因为 + emphasized cause",
        explanation: "This structure foregrounds an outcome and then identifies the cause the speaker considers decisive.",
        confirmation: "I can emphasize the decisive cause of an outcome",
        examples: [
          example("他之所以进步，是因为每天反思。", "Tā zhī suǒyǐ jìnbù, shì yīnwèi měitiān fǎnsī.", "The reason he improved is that he reflects every day."),
          example("大家之所以支持这个决定，是因为它比较公平。", "Dàjiā zhī suǒyǐ zhīchí zhè ge juédìng, shì yīnwèi tā bǐjiào gōngpíng.", "The reason everyone supports this decision is that it is relatively fair."),
          example("她之所以保持沉默，是因为还需要观察。", "Tā zhī suǒyǐ bǎochí chénmò, shì yīnwèi hái xūyào guānchá.", "The reason she remains silent is that she still needs to observe.")
        ]
      },
      build: [
        exercise("The reason he improved is that he reflects every day.", ["是因为每天反思", "他之所以进步", "，", "。"], ["他之所以进步", "，", "是因为每天反思", "。"], "Present the outcome first and the decisive cause after 是因为."),
        exercise("The reason everyone supports it is that it is fair.", ["是因为它很公平", "，", "。", "大家之所以支持它"], ["大家之所以支持它", "，", "是因为它很公平", "。"], "Keep 之所以 with the outcome and 是因为 with the cause.")
      ],
      dialogue: {
        title: "Explain the decisive cause",
        scenario: "A colleague asks why a plan produced good results.",
        lines: [
          ["Colleague", "这个方案为什么有效？", "Zhè ge fāng'àn wèishénme yǒuxiào?", "Why is this plan effective?"],
          ["You", "它之所以有效，是因为充分考虑了实际情况。", "Tā zhī suǒyǐ yǒuxiào, shì yīnwèi chōngfèn kǎolǜ le shíjì qíngkuàng.", "It is effective because it fully considered the real situation."]
        ],
        question: "Which reply emphasizes the decisive cause?",
        options: ["它之所以有效，是因为充分考虑了实际情况。", "它是因为之所以有效。", "实际情况有效所以。", "因为方案之所以吗。"],
        answer: "它之所以有效，是因为充分考虑了实际情况。",
        explanation: "The outcome follows 之所以 and the emphasized explanation follows 是因为.",
        retryHint: "Look for outcome after 之所以 and cause after 是因为."
      },
      produce: {
        title: "Explain two decisive causes",
        prompt: "Write two outcomes and emphasize the cause you consider most important.",
        frame: "____之所以____，是因为____。____之所以____，是因为____。",
        model: "他之所以进步，是因为每天反思。这个方案之所以有效，是因为考虑得很全面。",
        requiredText: ["之所以", "是因为"],
        requiredGroups: [["进步", "成功", "有效", "信任"], ["坚持", "反思", "考虑", "负责"]]
      }
    }
  ]
};

function rotate(items, distance) {
  const normalizedDistance =
    ((Number(distance) || 0) % items.length + items.length) % items.length;

  return items.slice(normalizedDistance).concat(items.slice(0, normalizedDistance));
}

function mixTokens(tokens, distance) {
  if (!Array.isArray(tokens) || tokens.length < 2) {
    return Array.isArray(tokens) ? tokens.slice() : [];
  }

  return rotate(tokens, Math.max(1, Number(distance) % tokens.length));
}

function createPatternBlueprint(pattern, library, patternIndex) {
  const examples = pattern.examples.map(function (item) {
    return example(item.hanzi, item.pinyin, item.meaning);
  });
  const dialogueCandidates = [0, 1, 2, 3].map(function (offset) {
    const candidate = library[(patternIndex + offset) % library.length];
    return candidate.examples[0].hanzi;
  });
  const dialogueOptions = rotate(dialogueCandidates, patternIndex % 4);
  const model = pattern.examples[0].hanzi + pattern.examples[1].hanzi;

  return {
    key: pattern.key,
    listen: pattern.examples.map(function (item) {
      return phrase(item.hanzi, item.pinyin, item.meaning);
    }),
    pattern: {
      title: pattern.title,
      instruction: pattern.instruction,
      formula: pattern.formula,
      explanation: pattern.explanation,
      confirmation: pattern.confirmation,
      examples
    },
    build: pattern.examples.slice(0, 2).map(function (item, exampleIndex) {
      const answer = item.segments.slice();

      return exercise(
        item.meaning,
        mixTokens(answer, patternIndex + exampleIndex + 1),
        answer,
        "Use this relationship: " + pattern.formula
      );
    }),
    dialogue: {
      title: "Recognize " + pattern.title.toLowerCase(),
      scenario:
        "Your tutor asks you to identify the sentence that uses today’s target relationship naturally.",
      lines: [
        {
          speaker: "Tutor",
          hanzi: "请选出使用目标结构的句子。",
          pinyin: "Qǐng xuǎn chū shǐyòng mùbiāo jiégòu de jùzi.",
          meaning: "Choose the sentence that uses the target structure."
        },
        {
          speaker: "You",
          hanzi: pattern.examples[0].hanzi,
          pinyin: pattern.examples[0].pinyin,
          meaning: pattern.examples[0].meaning
        }
      ],
      question: "Which sentence naturally uses " + pattern.formula + "?",
      options: dialogueOptions,
      answer: pattern.examples[0].hanzi,
      explanation: pattern.explanation,
      retryHint: "Look for this complete relationship: " + pattern.formula
    },
    produce: {
      title: "Apply " + pattern.title.toLowerCase(),
      prompt:
        "Write two original sentences with the target relationship, then connect them to this unit’s vocabulary.",
      frame: pattern.frame,
      model,
      requiredText: Array.isArray(pattern.requiredText)
        ? pattern.requiredText.slice()
        : [],
      requiredAny: Array.isArray(pattern.requiredAny)
        ? pattern.requiredAny.slice()
        : [],
      requiredGroups: pattern.requiredGroups.map(function (group) {
        return group.slice();
      })
    }
  };
}

function createBlueprintLibrary(patterns) {
  return patterns.map(function (pattern, patternIndex) {
    return createPatternBlueprint(pattern, patterns, patternIndex);
  });
}

BLUEPRINTS.hsk3 = createBlueprintLibrary(INTERMEDIATE_PATTERNS);
BLUEPRINTS.hsk4 = createBlueprintLibrary(rotate(INTERMEDIATE_PATTERNS, 3));
BLUEPRINTS.hsk5 = createBlueprintLibrary(ADVANCED_PATTERNS);
BLUEPRINTS.hsk6 = createBlueprintLibrary(rotate(ADVANCED_PATTERNS, 5));

function buildContextualListenStage(level, unit, lesson) {
  if (
    !String(lesson.generatedBy || "").startsWith("level-blueprint") ||
    !lesson.listen ||
    !Array.isArray(lesson.listen.phrases)
  ) {
    return lesson.listen;
  }

  const seenSentences = new Set();
  const contextualPhrases = [];

  (unit.words || []).forEach(function (word) {
    const wordExample = word.example;

    if (
      contextualPhrases.length >= 2 ||
      !wordExample ||
      !wordExample.hanzi ||
      !wordExample.pinyin ||
      !wordExample.meaning ||
      (wordExample.reviewStatus === "generated-draft" &&
        !String(wordExample.provenance || "").includes(
          "HSK 6 listening completion draft"
        )) ||
      seenSentences.has(wordExample.hanzi)
    ) {
      return;
    }

    seenSentences.add(wordExample.hanzi);
    contextualPhrases.push({
      id:
        level +
        "-" +
        unit.id +
        "-context-listen-" +
        (contextualPhrases.length + 1),
      hanzi: wordExample.hanzi,
      pinyin: wordExample.pinyin,
      meaning: wordExample.meaning,
      listeningFocus:
        "Listen for “" + word.hanzi + "” in this unit-specific sentence."
    });
  });

  const grammarPhraseIndex = (Number(unit.order) - 1) % lesson.listen.phrases.length;
  const fallbackPhrases = lesson.listen.phrases
    .slice(grammarPhraseIndex)
    .concat(lesson.listen.phrases.slice(0, grammarPhraseIndex))
    .filter(function (item) {
      return !seenSentences.has(item.hanzi);
    });
  const phrases = contextualPhrases.concat(
    fallbackPhrases.slice(0, 3 - contextualPhrases.length)
  );

  return {
    ...lesson.listen,
    title: "Hear " + unit.title + " in context",
    instruction:
      contextualPhrases.length >= 2
        ? "Listen for two of this unit’s words, then notice today’s grammar relationship in a complete sentence."
        : "Listen for this unit’s vocabulary, then notice today’s grammar relationship in complete sentences.",
    phrases
  };
}

function addUnitLearningTargets(level, unit, lesson) {
  if (!lesson) {
    return null;
  }

  const unitVocabulary = (unit.words || []).map(function (word) {
    return {
      id: word.id,
      hanzi: word.hanzi,
      pinyin: word.pinyin,
      meaning: word.meaning
    };
  });

  return {
    ...lesson,
    listen: buildContextualListenStage(level, unit, lesson),
    words: {
      ...lesson.words,
      challengeCount: 3
    },
    produce: {
      ...lesson.produce,
      prompt:
        lesson.produce.prompt +
        " Include at least two different words from this unit.",
      unitVocabulary,
      unitWordMinimum: 2,
      unitLevel: level.toUpperCase(),
      unitContext: {
        title: unit.title,
        description: unit.description,
        anchorWords: unitVocabulary.slice(0, 4)
      },
      readinessHint:
        lesson.produce.readinessHint ||
        "Use the target relationship, include the required unit ideas, and finish both self-checks."
    }
  };
}

function getSearchableUnitText(unit) {
  return [
    unit.title,
    unit.description,
    ...(unit.words || []).flatMap(function (word) {
      return [word.hanzi, word.meaning];
    })
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function getEnglishTokens(text) {
  return new Set(
    String(text || "")
      .toLowerCase()
      .match(/[a-z]{4,}/g) || []
  );
}

function scoreBlueprintForUnit(blueprint, unit) {
  const unitText = getSearchableUnitText(unit);
  const blueprintText = JSON.stringify(blueprint).toLowerCase();
  const blueprintTokens = getEnglishTokens(blueprintText);
  const unitTokens = getEnglishTokens(unitText);
  const exactMarkers = []
    .concat(blueprint.produce.requiredText || [])
    .concat(blueprint.produce.requiredAny || [])
    .concat(...(blueprint.produce.requiredGroups || []));
  let score = 0;
  let topicMatches = 0;

  (unit.words || []).forEach(function (word) {
    if (exactMarkers.includes(word.hanzi)) {
      score += 24;
    } else if (word.hanzi.length > 1 && blueprintText.includes(word.hanzi)) {
      score += 8;
    }
  });

  unitTokens.forEach(function (token) {
    if (blueprintTokens.has(token)) {
      topicMatches += 1;
    }
  });

  score += Math.min(topicMatches, 3);

  return score;
}

function selectBlueprintForUnit(level, unit, options = {}) {
  const blueprints = BLUEPRINTS[level];
  const fallbackIndex = (Number(unit.order) - 1) % blueprints.length;
  const excludedBlueprints = new Set(options.excludedBlueprints || []);
  const editorialAlignment =
    LESSON_ALIGNMENTS &&
    LESSON_ALIGNMENTS.alignments &&
    LESSON_ALIGNMENTS.alignments[level + ":" + unit.id];
  const editorialIndex = editorialAlignment
    ? blueprints.findIndex(function (blueprint) {
        return blueprint.key === editorialAlignment.blueprint;
      })
    : -1;

  if (
    editorialIndex >= 0 &&
    !excludedBlueprints.has(blueprints[editorialIndex].key)
  ) {
    return {
      blueprint: blueprints[editorialIndex],
      index: editorialIndex,
      score: 100,
      distance: 0,
      editorial: true,
      method: "editorial-unit-alignment",
      rationale: editorialAlignment.reason
    };
  }

  const scored = blueprints.map(function (blueprint, index) {
    return {
      blueprint,
      index,
      score: scoreBlueprintForUnit(blueprint, unit),
      distance:
        (index - fallbackIndex + blueprints.length) % blueprints.length
    };
  });

  scored.sort(function (left, right) {
    return right.score - left.score || left.distance - right.distance;
  });

  const stronglyAligned = scored.find(function (candidate) {
    return (
      candidate.score >= MIN_BLUEPRINT_ALIGNMENT_SCORE &&
      !excludedBlueprints.has(candidate.blueprint.key)
    );
  });

  if (stronglyAligned) {
    return {
      ...stronglyAligned,
      editorial: false,
      method: "unit-vocabulary-and-topic",
      rationale:
        "Selected from explicit vocabulary found in the pattern examples or required structure."
    };
  }

  let balancedCandidate;
  for (let offset = 0; offset < blueprints.length; offset += 1) {
    const candidateIndex = (fallbackIndex + offset) % blueprints.length;
    const candidate = scored.find(function (item) {
      return item.index === candidateIndex;
    });

    if (candidate && !excludedBlueprints.has(candidate.blueprint.key)) {
      balancedCandidate = candidate;
      break;
    }
  }

  return {
    ...balancedCandidate,
    editorial: false,
    method: "balanced-level-rotation",
    rationale:
      editorialIndex >= 0
        ? "The editorial suggestion matched the previous lesson, so the balanced level rotation prevents immediate repetition."
        : "No strong unit-specific grammar match was found, so the level pattern rotation preserves variety."
  };
}

function createGeneratedLesson(level, unit, selectionOptions) {
  const blueprints = BLUEPRINTS[level];
  if (!blueprints || !blueprints.length) {
    return unit.lesson || null;
  }

  const selection = selectBlueprintForUnit(level, unit, selectionOptions);
  const blueprint = selection.blueprint;
  const activityPrefix = level + "-" + unit.id + "-" + blueprint.key;

  return {
    version: "gold-standard-2",
    generatedBy: "level-blueprint-2",
    blueprint: blueprint.key,
    alignment: {
      method: selection.method,
      evidenceScore: selection.score,
      unitTitle: unit.title,
      rationale: selection.rationale || ""
    },
    stageOrder: STAGE_ORDER.slice(),
    listen: {
      title: "Hear the pattern in real sentences",
      instruction: blueprint.pattern.instruction,
      phrases: blueprint.listen.map(function (item, index) {
        return {
          ...item,
          id: activityPrefix + "-listen-" + (index + 1)
        };
      })
    },
    words: {
      title: "Activate " + unit.title,
      instruction:
        "Explore all ten unit words, hear each one, and connect them to the level pattern before continuing."
    },
    pattern: {
      ...blueprint.pattern
    },
    build: {
      title: "Build the pattern in natural Chinese order",
      instruction:
        "Assemble both sentences and use the relationship, not English word order, as your guide.",
      exercises: blueprint.build.map(function (item, index) {
        return {
          ...item,
          id: activityPrefix + "-build-" + (index + 1)
        };
      })
    },
    dialogue: {
      ...blueprint.dialogue,
      instruction:
        "Read the situation, choose the response that applies the level pattern, and use the feedback to repair the relationship.",
      settingLabel: level.toUpperCase() + " GUIDED ROLEPLAY",
      settingSeal: blueprint.pattern.formula.charAt(0)
    },
    produce: {
      ...blueprint.produce,
      inputLabel: "Write your two applied sentences",
      placeholder: blueprint.produce.frame,
      minimumLength: 12,
      minimumSentences: 2,
      requiredOccurrences:
        blueprint.key === "simultaneous" ? { "一边": 2 } : {},
      readinessHint:
        "Use the complete target relationship, include both required idea groups, and finish both self-checks.",
      checklist: [
        "I used the complete relationship rather than translating word by word.",
        "I read both sentences aloud and checked whether their meaning is logical."
      ]
    }
  };
}

const UNIT_TOPIC_GROUPS = [
  {
    label: "People and Relationships",
    keywords: [
      "person", "people", "family", "friend", "love", "marriage", "teacher",
      "student", "class", "respect", "comfort", "compassion"
    ]
  },
  {
    label: "Learning and Communication",
    keywords: [
      "study", "learn", "school", "knowledge", "research", "language", "book",
      "read", "write", "speak", "explain", "report", "opinion"
    ]
  },
  {
    label: "Work and Organization",
    keywords: [
      "work", "business", "company", "job", "manage", "arrange", "plan",
      "install", "office", "responsible", "profession"
    ]
  },
  {
    label: "Travel and Places",
    keywords: [
      "travel", "transport", "road", "shore", "place", "journey", "arrive",
      "depart", "vehicle", "settle", "location"
    ]
  },
  {
    label: "Ideas and Decisions",
    keywords: [
      "idea", "reason", "result", "decide", "consider", "believe", "method",
      "choice", "attitude", "meaning", "purpose"
    ]
  },
  {
    label: "Society and Culture",
    keywords: [
      "society", "culture", "government", "history", "law", "public", "nation",
      "tradition", "economy", "education"
    ]
  },
  {
    label: "Health and Nature",
    keywords: [
      "health", "disease", "medical", "body", "weather", "animal", "plant",
      "water", "earth", "environment", "cancer"
    ]
  },
  {
    label: "Actions and Change",
    keywords: [
      "change", "move", "action", "finish", "process", "increase", "decrease",
      "continue", "begin", "stop", "develop"
    ]
  },
  {
    label: "Qualities and Description",
    keywords: [
      "quality", "safe", "peace", "vague", "serene", "dark", "beautiful",
      "important", "clear", "strong", "weak", "possible"
    ]
  }
];

function createThemedUnitCopy(unit) {
  if (!/→/u.test(unit.title)) {
    return unit;
  }

  const source = (unit.words || [])
    .map(function (word) {
      return word.meaning;
    })
    .join(" ")
    .toLowerCase();
  const topics = UNIT_TOPIC_GROUPS.map(function (topic, index) {
    return {
      ...topic,
      index,
      score: topic.keywords.reduce(function (total, keyword) {
        return total + (source.includes(keyword) ? 1 : 0);
      }, 0)
    };
  })
    .filter(function (topic) {
      return topic.score > 0;
    })
    .sort(function (left, right) {
      return right.score - left.score || left.index - right.index;
    })
    .slice(0, 2);
  const title = topics.length
    ? topics.map(function (topic) {
        return topic.label;
      }).join(" · ")
    : "Useful Words in Context";

  return {
    ...unit,
    sourceTitle: unit.title,
    title,
    description:
      "Use this unit’s ten words to discuss " +
      title.toLowerCase() +
      " in complete Chinese sentences."
  };
}

function getVocabularyForms(hanzi) {
  const source = String(hanzi || "").trim();
  const optionalMatch = source.match(/^([^（）]+)（([^（）]+)）$/u);

  if (!optionalMatch) {
    return source ? [source] : [];
  }

  return Array.from(
    new Set([source, optionalMatch[2], optionalMatch[1]].filter(Boolean))
  );
}

function createKnownVocabularyForms(units) {
  return Array.from(
    new Set(
      units.flatMap(function (unit) {
        return (unit.words || []).flatMap(function (word) {
          return getVocabularyForms(word.hanzi);
        });
      })
    )
  ).sort(function (left, right) {
    return right.length - left.length;
  });
}

function segmentKnownVocabulary(text, knownForms) {
  const source = String(text || "");
  const matches = [];
  let index = 0;

  while (index < source.length) {
    const match = knownForms.find(function (form) {
      return source.startsWith(form, index);
    });

    if (match) {
      matches.push(match);
      index += match.length;
    } else {
      index += 1;
    }
  }

  return matches;
}

function collectLessonExampleCandidates(lesson) {
  if (!lesson) {
    return [];
  }

  return []
    .concat(lesson.listen && Array.isArray(lesson.listen.phrases)
      ? lesson.listen.phrases
      : [])
    .concat(lesson.pattern && Array.isArray(lesson.pattern.examples)
      ? lesson.pattern.examples
      : [])
    .concat(lesson.dialogue && Array.isArray(lesson.dialogue.lines)
      ? lesson.dialogue.lines
      : [])
    .filter(function (candidate) {
      return Boolean(
        candidate &&
          typeof candidate === "object" &&
          candidate.hanzi &&
          candidate.pinyin &&
          candidate.meaning
      );
    });
}

function attachContextualVocabularyExamples(unit, lesson, knownForms) {
  const candidates = collectLessonExampleCandidates(lesson).map(function (
    candidate
  ) {
    return {
      candidate,
      matchedForms: new Set(
        segmentKnownVocabulary(candidate.hanzi, knownForms)
      )
    };
  });
  const generated = String(lesson && lesson.generatedBy || "").startsWith(
    "level-blueprint"
  );

  return {
    ...unit,
    words: (unit.words || []).map(function (word) {
      const editorialExample =
        EDITORIAL_EXAMPLES &&
        EDITORIAL_EXAMPLES.examples &&
        EDITORIAL_EXAMPLES.examples[word.id];
      const corpusExample =
        CORPUS_EXAMPLES &&
        CORPUS_EXAMPLES.examples &&
        CORPUS_EXAMPLES.examples[word.id];
      const hsk3CompletionExample =
        HSK3_COMPLETION_EXAMPLES &&
        HSK3_COMPLETION_EXAMPLES.examples &&
        HSK3_COMPLETION_EXAMPLES.examples[word.id];
      const hsk4DirectContext =
        HSK4_DIRECT_CONTEXT &&
        HSK4_DIRECT_CONTEXT.examples &&
        HSK4_DIRECT_CONTEXT.examples[word.id];
      const hsk46GapExample =
        HSK4_6_GAP_EXAMPLES &&
        HSK4_6_GAP_EXAMPLES.examples &&
        HSK4_6_GAP_EXAMPLES.examples[word.id];
      const hsk6ListenExample =
        HSK6_LISTEN_COMPLETION &&
        HSK6_LISTEN_COMPLETION.examples &&
        HSK6_LISTEN_COMPLETION.examples[word.id];

      if (
        word.example &&
        word.example.hanzi &&
        word.example.pinyin &&
        word.example.meaning
      ) {
        return {
          ...word,
          example: {
            ...word.example,
            provenance: word.example.provenance || "curriculum-authored",
            reviewStatus: word.example.reviewStatus || "editorial"
          }
        };
      }

      if (editorialExample) {
        return {
          ...word,
          example: {
            ...editorialExample,
            provenance:
              EDITORIAL_EXAMPLES.provenance || "CFZ editorial example",
            reviewStatus:
              EDITORIAL_EXAMPLES.reviewStatus || "editorial"
          }
        };
      }

      if (hsk3CompletionExample) {
        return {
          ...word,
          example: {
            ...hsk3CompletionExample,
            provenance: HSK3_COMPLETION_EXAMPLES.provenance,
            reviewStatus: HSK3_COMPLETION_EXAMPLES.reviewStatus
          }
        };
      }

      if (hsk4DirectContext) {
        return {
          ...word,
          example: {
            ...hsk4DirectContext,
            provenance: HSK4_DIRECT_CONTEXT.provenance,
            reviewStatus: HSK4_DIRECT_CONTEXT.reviewStatus
          }
        };
      }

      if (corpusExample) {
        return {
          ...word,
          example: {
            hanzi: corpusExample.hanzi,
            pinyin: corpusExample.pinyin,
            meaning: corpusExample.meaning,
            attribution: corpusExample.attribution,
            provenance:
              CORPUS_EXAMPLES.provenance || "Tatoeba corpus example",
            reviewStatus:
              CORPUS_EXAMPLES.reviewStatus || "corpus-draft"
          }
        };
      }

      if (hsk6ListenExample) {
        return {
          ...word,
          example: {
            ...hsk6ListenExample,
            provenance: HSK6_LISTEN_COMPLETION.provenance,
            reviewStatus: HSK6_LISTEN_COMPLETION.reviewStatus
          }
        };
      }

      if (hsk46GapExample) {
        return {
          ...word,
          example: {
            ...hsk46GapExample,
            provenance: HSK4_6_GAP_EXAMPLES.provenance,
            reviewStatus: HSK4_6_GAP_EXAMPLES.reviewStatus
          }
        };
      }

      const forms = getVocabularyForms(word.hanzi);
      const match = candidates.find(function (item) {
        return forms.some(function (form) {
          return item.matchedForms.has(form);
        });
      });

      if (!match) {
        return word;
      }

      return {
        ...word,
        example: {
          hanzi: match.candidate.hanzi,
          pinyin: match.candidate.pinyin,
          meaning: match.candidate.meaning,
          provenance: generated
            ? "generated-lesson-context"
            : "authored-lesson-context",
          reviewStatus: generated ? "generated-draft" : "editorial"
        }
      };
    })
  };
}

function applyEditorialPilot(level, unit) {
  const pilotSource =
    level === "hsk1"
      ? HSK1_PILOT
      : level === "hsk3"
        ? HSK3_PILOT
        : null;
  const pilot =
    pilotSource &&
    pilotSource.units &&
    pilotSource.units[unit.id];

  if (!pilot) {
    return unit;
  }

  return {
    ...unit,
    title: pilot.title || unit.title,
    description: pilot.description || unit.description,
    scenario: pilot.scenario || unit.scenario,
    learningObjectives:
      pilot.learningObjectives || unit.learningObjectives || [],
    contentVersion: pilotSource.version,
    reviewStatus: pilotSource.reviewStatus,
    provenance: pilotSource.provenance,
    contentReview: pilot.contentReview || unit.contentReview || null,
    exampleReviews: Array.isArray(pilot.exampleReviews)
      ? pilot.exampleReviews
      : unit.exampleReviews || [],
    words: (unit.words || []).map(function (word) {
      const editorialWord = pilot.words && pilot.words[word.id];

      if (!editorialWord) {
        return word;
      }

      return {
        ...word,
        ...editorialWord,
        example: editorialWord.example
          ? {
              ...editorialWord.example,
              provenance: pilotSource.provenance,
              reviewStatus: pilotSource.reviewStatus
            }
          : word.example
      };
    }),
    lesson: pilot.lesson
      ? {
          ...pilot.lesson,
          provenance: pilotSource.provenance
        }
      : {
          ...unit.lesson,
          learningObjectives:
            pilot.learningObjectives || unit.lesson.learningObjectives || [],
          reviewStatus: pilotSource.reviewStatus,
          provenance: pilotSource.provenance
        }
  };
}

function normalizeMeaning(value) {
  return String(value || "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^a-z0-9\u3400-\u9fff]/gu, "");
}

function attachMeaningContrastNotes(units) {
  const groups = new Map();

  (units || []).forEach(function (unit) {
    (unit.words || []).forEach(function (word) {
      const key = normalizeMeaning(word.meaning);
      if (!groups.has(key)) {
        groups.set(key, []);
      }
      groups.get(key).push(word);
    });
  });

  return (units || []).map(function (unit) {
    return {
      ...unit,
      words: (unit.words || []).map(function (word) {
        const peers = (groups.get(normalizeMeaning(word.meaning)) || []).filter(
          function (candidate) {
            return candidate.id !== word.id;
          }
        );

        if (!peers.length || word.confusedWith) {
          return word;
        }

        return {
          ...word,
          confusedWith:
            "Compare with " +
            peers
              .map(function (peer) {
                return peer.hanzi + " (" + peer.pinyin + ")";
              })
              .join(" / ") +
            ". These words share a broad English gloss but are not interchangeable in every context."
        };
      })
    };
  });
}

function enrichCurriculum(level, curriculum) {
  if (!curriculum || !Array.isArray(curriculum.units)) {
    return curriculum;
  }

  const knownForms = createKnownVocabularyForms(curriculum.units);
  const contrastedUnits = attachMeaningContrastNotes(curriculum.units);

  let previousGeneratedBlueprint = "";

  return {
    ...curriculum,
    units: contrastedUnits.map(function (unit) {
      const enhancedUnit = createThemedUnitCopy(
        applyEditorialPilot(level, unit)
      );
      const lesson =
        enhancedUnit.lesson ||
        (BLUEPRINTS[level]
          ? createGeneratedLesson(level, enhancedUnit, {
              excludedBlueprints: previousGeneratedBlueprint
                ? [previousGeneratedBlueprint]
                : []
            })
          : null);
      previousGeneratedBlueprint = lesson && lesson.blueprint
        ? lesson.blueprint
        : "";
      const contextualUnit = attachContextualVocabularyExamples(
        enhancedUnit,
        lesson,
        knownForms
      );

      return {
        ...contextualUnit,
        lesson: addUnitLearningTargets(level, contextualUnit, lesson)
      };
    })
  };
}

module.exports = {
  BLUEPRINTS,
  STAGE_ORDER,
  attachContextualVocabularyExamples,
  createGeneratedLesson,
  enrichCurriculum
};

"use strict";

function sample(hanzi, pinyin, meaning, segments) {
  return { hanzi, pinyin, meaning, segments };
}

const INTERMEDIATE_PATTERNS = [
  {
    key: "ba",
    title: "Show what happens to an object with 把",
    instruction: "Move a specific object before an action that changes, moves, or completes it.",
    formula: "Subject + 把 + object + action + result / destination",
    explanation: "把 introduces a known object before an action with a clear result, direction, or destination.",
    confirmation: "I can use 把 when an action clearly affects an object",
    examples: [
      sample("我把作业做完了。", "Wǒ bǎ zuòyè zuò wán le.", "I finished the homework.", ["我", "把", "作业", "做完了", "。"]),
      sample("请把窗户打开。", "Qǐng bǎ chuānghu dǎkāi.", "Please open the window.", ["请", "把", "窗户", "打开", "。"]),
      sample("她把钥匙放在桌上了。", "Tā bǎ yàoshi fàng zài zhuō shàng le.", "She put the key on the table.", ["她", "把", "钥匙", "放在桌上了", "。"])
    ],
    frame: "我把____做完了。请把____打开。",
    requiredText: ["把"],
    requiredGroups: [["做完", "打开", "放在"], ["作业", "窗户", "钥匙"]]
  },
  {
    key: "bei",
    title: "Focus on the affected thing with 被",
    instruction: "Place the affected person or thing first, then identify the agent and result.",
    formula: "Affected thing + 被 + agent + action + result",
    explanation: "被 presents an event from the perspective of the person or thing affected by it.",
    confirmation: "I can use 被 to explain what happened to something",
    examples: [
      sample("我的自行车被弟弟骑走了。", "Wǒ de zìxíngchē bèi dìdi qí zǒu le.", "My bicycle was ridden away by my younger brother.", ["我的自行车", "被", "弟弟", "骑走了", "。"]),
      sample("窗户被风吹开了。", "Chuānghu bèi fēng chuī kāi le.", "The window was blown open by the wind.", ["窗户", "被", "风", "吹开了", "。"]),
      sample("这个问题已经被解决了。", "Zhè ge wèntí yǐjīng bèi jiějué le.", "This problem has already been solved.", ["这个问题", "已经", "被", "解决了", "。"])
    ],
    frame: "____被____骑走了。____被____吹开了。",
    requiredText: ["被"],
    requiredGroups: [["骑走", "吹开", "解决"], ["自行车", "窗户", "问题"]]
  },
  {
    key: "bi",
    title: "Make a direct comparison with 比",
    instruction: "Put the item used as the comparison after 比 and the difference at the end.",
    formula: "A + 比 + B + adjective / difference",
    explanation: "比 directly compares A with B. Do not add 很 before the final adjective in a basic comparison.",
    confirmation: "I can compare two people or things with 比",
    examples: [
      sample("今天比昨天暖和。", "Jīntiān bǐ zuótiān nuǎnhuo.", "Today is warmer than yesterday.", ["今天", "比", "昨天", "暖和", "。"]),
      sample("这本书比那本书有意思。", "Zhè běn shū bǐ nà běn shū yǒuyìsi.", "This book is more interesting than that one.", ["这本书", "比", "那本书", "有意思", "。"]),
      sample("坐地铁比坐出租车快。", "Zuò dìtiě bǐ zuò chūzūchē kuài.", "Taking the subway is faster than taking a taxi.", ["坐地铁", "比", "坐出租车", "快", "。"])
    ],
    frame: "____比____暖和。____比____有意思。",
    requiredText: ["比"],
    requiredGroups: [["暖和", "有意思", "快"], ["昨天", "那本书", "出租车"]]
  },
  {
    key: "although",
    title: "Acknowledge a contrast with 虽然…但是…",
    instruction: "State the obstacle after 虽然 and the contrasting reality after 但是.",
    formula: "虽然 + situation，但是 + contrasting result",
    explanation: "虽然 introduces a fact that creates one expectation; 但是 introduces what actually happens.",
    confirmation: "I can connect an obstacle to a contrasting result",
    examples: [
      sample("虽然下雨，但是我们还是出发了。", "Suīrán xiàyǔ, dànshì wǒmen háishi chūfā le.", "Although it rained, we still set out.", ["虽然", "下雨", "，", "但是", "我们还是出发了", "。"]),
      sample("虽然这件衣服很贵，但是质量很好。", "Suīrán zhè jiàn yīfu hěn guì, dànshì zhìliàng hěn hǎo.", "Although this clothing is expensive, its quality is good.", ["虽然", "这件衣服很贵", "，", "但是", "质量很好", "。"]),
      sample("虽然他很累，但是他没有放弃。", "Suīrán tā hěn lèi, dànshì tā méiyǒu fàngqì.", "Although he was tired, he did not give up.", ["虽然", "他很累", "，", "但是", "他没有放弃", "。"])
    ],
    frame: "虽然____，但是____。虽然____，但是____。",
    requiredText: ["虽然", "但是"],
    requiredGroups: [["下雨", "很贵", "很累"], ["出发", "质量", "没有放弃"]]
  },
  {
    key: "increasingly",
    title: "Describe continuing change with 越来越",
    instruction: "Place 越来越 directly before the quality or action that keeps changing.",
    formula: "Subject + 越来越 + adjective / verb phrase + 了",
    explanation: "越来越 shows that a condition changes progressively over time.",
    confirmation: "I can describe a change that continues over time",
    examples: [
      sample("天气越来越冷了。", "Tiānqì yuèláiyuè lěng le.", "The weather is getting colder and colder.", ["天气", "越来越", "冷了", "。"]),
      sample("她的汉语说得越来越好了。", "Tā de Hànyǔ shuō de yuèláiyuè hǎo le.", "Her spoken Chinese is getting better and better.", ["她的汉语", "说得", "越来越", "好了", "。"]),
      sample("来这里参观的人越来越多。", "Lái zhèlǐ cānguān de rén yuèláiyuè duō.", "More and more people are coming here to visit.", ["来这里参观的人", "越来越", "多", "。"])
    ],
    frame: "天气越来越____了。我的汉语越来越____了。",
    requiredText: ["越来越"],
    requiredGroups: [["天气", "汉语", "人"], ["冷", "好", "多"]]
  },
  {
    key: "besides",
    title: "Add or exclude information with 除了…以外",
    instruction: "Name the item after 除了, close the phrase with 以外, and use 都 or 还 to show the relationship.",
    formula: "除了 + item + 以外，subject + 都 / 还 + predicate",
    explanation: "除了…以外 can exclude one item with 都 or add another item with 还 or 也.",
    confirmation: "I can say everyone except one person or add another item",
    examples: [
      sample("除了小王以外，大家都来了。", "Chúle Xiǎo Wáng yǐwài, dàjiā dōu lái le.", "Everyone came except Xiao Wang.", ["除了", "小王", "以外", "，", "大家都来了", "。"]),
      sample("除了汉语以外，她还会说英语。", "Chúle Hànyǔ yǐwài, tā hái huì shuō Yīngyǔ.", "Besides Chinese, she can also speak English.", ["除了", "汉语", "以外", "，", "她还会说英语", "。"]),
      sample("除了周末以外，我每天都运动。", "Chúle zhōumò yǐwài, wǒ měitiān dōu yùndòng.", "Except on weekends, I exercise every day.", ["除了", "周末", "以外", "，", "我每天都运动", "。"])
    ],
    frame: "除了____以外，大家都____。除了____以外，我还____。",
    requiredText: ["除了", "以外"],
    requiredGroups: [["都", "还", "也"], ["小王", "汉语", "周末"]]
  },
  {
    key: "simultaneous",
    title: "Connect simultaneous actions with 一边…一边…",
    instruction: "Put one action after each 一边 and keep the same subject for both.",
    formula: "Subject + 一边 + action A，一边 + action B",
    explanation: "一边…一边… connects two actions performed during the same period.",
    confirmation: "I can describe two actions happening at the same time",
    examples: [
      sample("她一边听音乐，一边做作业。", "Tā yìbiān tīng yīnyuè, yìbiān zuò zuòyè.", "She listens to music while doing homework.", ["她", "一边", "听音乐", "，", "一边", "做作业", "。"]),
      sample("我们一边走，一边聊天。", "Wǒmen yìbiān zǒu, yìbiān liáotiān.", "We chat while walking.", ["我们", "一边", "走", "，", "一边", "聊天", "。"]),
      sample("他一边做饭，一边看新闻。", "Tā yìbiān zuòfàn, yìbiān kàn xīnwén.", "He watches the news while cooking.", ["他", "一边", "做饭", "，", "一边", "看新闻", "。"])
    ],
    frame: "我一边____，一边____。他一边____，一边____。",
    requiredText: ["一边"],
    requiredGroups: [["听音乐", "走", "做饭"], ["做作业", "聊天", "看新闻"]]
  },
  {
    key: "early-jiu",
    title: "Present an early or quick result with 就",
    instruction: "Place 就 before the result that happened earlier or more quickly than expected.",
    formula: "Subject + time / condition + 就 + result",
    explanation: "就 can present an action as early, quick, or following immediately from a condition.",
    confirmation: "I can use 就 to show that a result came early or quickly",
    examples: [
      sample("我只用了十分钟就做完了。", "Wǒ zhǐ yòng le shí fēnzhōng jiù zuò wán le.", "I finished it in only ten minutes.", ["我", "只用了十分钟", "就", "做完了", "。"]),
      sample("她今天八点就到了。", "Tā jīntiān bā diǎn jiù dào le.", "She arrived as early as eight today.", ["她", "今天八点", "就", "到了", "。"]),
      sample("你准备好了，我们就出发。", "Nǐ zhǔnbèi hǎo le, wǒmen jiù chūfā.", "Once you are ready, we will set out.", ["你准备好了", "，", "我们", "就", "出发", "。"])
    ],
    frame: "我只用了____就____了。你准备好了，我们就____。",
    requiredText: ["就"],
    requiredGroups: [["十分钟", "八点", "准备好"], ["做完", "到", "出发"]]
  },
  {
    key: "interested",
    title: "Name an interest with 对…感兴趣",
    instruction: "Introduce the topic with 对 before saying 感兴趣.",
    formula: "Subject + 对 + topic + 很 / 不 + 感兴趣",
    explanation: "对 introduces the object or topic that someone is interested in.",
    confirmation: "I can say what someone is or is not interested in",
    examples: [
      sample("我对中国历史很感兴趣。", "Wǒ duì Zhōngguó lìshǐ hěn gǎn xìngqù.", "I am very interested in Chinese history.", ["我", "对", "中国历史", "很感兴趣", "。"]),
      sample("妹妹对画画儿感兴趣。", "Mèimei duì huà huàr gǎn xìngqù.", "My younger sister is interested in drawing.", ["妹妹", "对", "画画儿", "感兴趣", "。"]),
      sample("他对这个话题不感兴趣。", "Tā duì zhè ge huàtí bù gǎn xìngqù.", "He is not interested in this topic.", ["他", "对", "这个话题", "不感兴趣", "。"])
    ],
    frame: "我对____很感兴趣。____对____不感兴趣。",
    requiredText: ["对", "感兴趣"],
    requiredGroups: [["历史", "画画", "话题"], ["我", "妹妹", "他"]]
  },
  {
    key: "shi-de",
    title: "Emphasize past details with 是…的",
    instruction: "Place the important time, place, or manner between 是 and the past action ending in 的.",
    formula: "Subject + 是 + emphasized detail + action + 的",
    explanation: "是…的 highlights a detail about a completed event rather than reporting that the event happened.",
    confirmation: "I can emphasize when, where, or how a past event happened",
    examples: [
      sample("我是昨天到北京的。", "Wǒ shì zuótiān dào Běijīng de.", "It was yesterday that I arrived in Beijing.", ["我", "是", "昨天", "到北京", "的", "。"]),
      sample("这张照片是在上海拍的。", "Zhè zhāng zhàopiàn shì zài Shànghǎi pāi de.", "This photo was taken in Shanghai.", ["这张照片", "是", "在上海", "拍", "的", "。"]),
      sample("我们是坐火车来的。", "Wǒmen shì zuò huǒchē lái de.", "We came by train.", ["我们", "是", "坐火车", "来", "的", "。"])
    ],
    frame: "我是____到北京的。我们是____来的。",
    requiredText: ["是", "的"],
    requiredGroups: [["昨天", "在上海", "坐火车"], ["到", "拍", "来"]]
  },
  {
    key: "result-complements",
    title: "Show an action’s result with a result complement",
    instruction: "Put 完, 好, or 懂 directly after the verb to show its result.",
    formula: "Subject + verb + result complement + 了 + object",
    explanation: "A result complement tells whether an action was finished, prepared successfully, or understood.",
    confirmation: "I can add a result directly after a verb",
    examples: [
      sample("我已经看完这本书了。", "Wǒ yǐjīng kàn wán zhè běn shū le.", "I have already finished reading this book.", ["我", "已经", "看完", "这本书了", "。"]),
      sample("她写好作业了。", "Tā xiě hǎo zuòyè le.", "She finished writing the homework properly.", ["她", "写好", "作业了", "。"]),
      sample("老师的话你听懂了吗？", "Lǎoshī de huà nǐ tīng dǒng le ma?", "Did you understand what the teacher said?", ["老师的话", "你", "听懂了", "吗", "？"])
    ],
    frame: "我已经看____这本书了。她写____作业了。",
    requiredAny: ["完", "好", "懂"],
    requiredGroups: [["看完", "写好", "听懂"], ["书", "作业", "老师"]]
  },
  {
    key: "even-lian",
    title: "Highlight a surprising case with 连…都…",
    instruction: "Put the surprising item after 连 and place 都 before the predicate.",
    formula: "连 + surprising item + 都 / 也 + predicate",
    explanation: "连…都… emphasizes that something is true even for an unexpected person or thing.",
    confirmation: "I can emphasize a surprising example",
    examples: [
      sample("连老师都不知道这个答案。", "Lián lǎoshī dōu bù zhīdào zhè ge dá'àn.", "Even the teacher does not know this answer.", ["连", "老师", "都", "不知道这个答案", "。"]),
      sample("他连自己的名字都写错了。", "Tā lián zìjǐ de míngzi dōu xiě cuò le.", "He even wrote his own name incorrectly.", ["他", "连", "自己的名字", "都", "写错了", "。"]),
      sample("这么简单的问题，连孩子也会回答。", "Zhème jiǎndān de wèntí, lián háizi yě huì huídá.", "Even a child can answer such a simple question.", ["这么简单的问题", "，", "连", "孩子", "也", "会回答", "。"])
    ],
    frame: "连____都不知道____。他连____都____了。",
    requiredText: ["连"],
    requiredGroups: [["都", "也"], ["老师", "名字", "孩子"]]
  }
];

const ADVANCED_PATTERNS = [
  {
    key: "regardless",
    title: "Keep a result constant with 无论…都…",
    instruction: "State the variable condition after 无论 and the unchanged result after 都.",
    formula: "无论 + variable condition，subject + 都 + unchanged result",
    explanation: "无论 opens a range of possibilities; 都 states what remains true in every case.",
    confirmation: "I can state a result that remains true under every condition",
    examples: [
      sample("无论多忙，我都坚持学习。", "Wúlùn duō máng, wǒ dōu jiānchí xuéxí.", "No matter how busy I am, I keep studying.", ["无论", "多忙", "，", "我都坚持学习", "。"]),
      sample("无论谁来，都要遵守规定。", "Wúlùn shéi lái, dōu yào zūnshǒu guīdìng.", "Whoever comes must follow the rules.", ["无论", "谁来", "，", "都要遵守规定", "。"]),
      sample("无论结果如何，我们都应该认真面对。", "Wúlùn jiéguǒ rúhé, wǒmen dōu yīnggāi rènzhēn miànduì.", "Whatever the result, we should face it seriously.", ["无论", "结果如何", "，", "我们都应该认真面对", "。"])
    ],
    frame: "无论____，我都____。无论____，我们都____。",
    requiredText: ["无论", "都"],
    requiredGroups: [["多忙", "谁来", "结果如何"], ["坚持", "遵守", "认真面对"]]
  },
  {
    key: "rather-than",
    title: "Recommend the better choice with 与其…不如…",
    instruction: "Put the less useful choice after 与其 and the preferred choice after 不如.",
    formula: "与其 + less suitable option，不如 + preferred option",
    explanation: "与其…不如… compares two actions and recommends the second one.",
    confirmation: "I can compare two choices and recommend the better one",
    examples: [
      sample("与其抱怨，不如马上行动。", "Yǔqí bàoyuàn, bùrú mǎshàng xíngdòng.", "Rather than complain, it is better to act immediately.", ["与其", "抱怨", "，", "不如", "马上行动", "。"]),
      sample("与其坐出租车，不如坐地铁。", "Yǔqí zuò chūzūchē, bùrú zuò dìtiě.", "Rather than take a taxi, it is better to take the subway.", ["与其", "坐出租车", "，", "不如", "坐地铁", "。"]),
      sample("与其等别人帮助，不如自己试一试。", "Yǔqí děng biérén bāngzhù, bùrú zìjǐ shì yi shì.", "Rather than wait for others to help, it is better to try yourself.", ["与其", "等别人帮助", "，", "不如", "自己试一试", "。"])
    ],
    frame: "与其____，不如____。与其____，不如____。",
    requiredText: ["与其", "不如"],
    requiredGroups: [["抱怨", "出租车", "等别人"], ["行动", "地铁", "自己试"]]
  },
  {
    key: "despite",
    title: "Maintain a result with 尽管…还是…",
    instruction: "State the real obstacle after 尽管 and the persisting result after 还是.",
    formula: "尽管 + real situation，subject + 还是 + result",
    explanation: "尽管 introduces a real difficulty; 还是 shows that the following result remains unchanged.",
    confirmation: "I can acknowledge a difficulty while maintaining the result",
    examples: [
      sample("尽管很累，他还是继续工作。", "Jǐnguǎn hěn lèi, tā háishi jìxù gōngzuò.", "Although he was tired, he still continued working.", ["尽管", "很累", "，", "他还是继续工作", "。"]),
      sample("尽管天气不好，我们还是按时出发了。", "Jǐnguǎn tiānqì bù hǎo, wǒmen háishi ànshí chūfā le.", "Although the weather was bad, we still departed on time.", ["尽管", "天气不好", "，", "我们还是按时出发了", "。"]),
      sample("尽管意见不同，大家还是互相尊重。", "Jǐnguǎn yìjiàn bùtóng, dàjiā háishi hùxiāng zūnzhòng.", "Although opinions differ, everyone still respects one another.", ["尽管", "意见不同", "，", "大家还是互相尊重", "。"])
    ],
    frame: "尽管____，我还是____。尽管____，我们还是____。",
    requiredText: ["尽管", "还是"],
    requiredGroups: [["很累", "天气不好", "意见不同"], ["继续", "出发", "尊重"]]
  },
  {
    key: "since",
    title: "Draw a conclusion with 既然…就…",
    instruction: "State the accepted fact after 既然 and its logical action or conclusion after 就.",
    formula: "既然 + accepted fact，就 + decision / conclusion",
    explanation: "既然 treats the first clause as established; 就 introduces what logically follows.",
    confirmation: "I can derive an action from an accepted fact",
    examples: [
      sample("既然决定了，就认真去做。", "Jìrán juédìng le, jiù rènzhēn qù zuò.", "Since you have decided, do it seriously.", ["既然", "决定了", "，", "就", "认真去做", "。"]),
      sample("既然大家都同意，我们就开始行动。", "Jìrán dàjiā dōu tóngyì, wǒmen jiù kāishǐ xíngdòng.", "Since everyone agrees, we will begin taking action.", ["既然", "大家都同意", "，", "我们就开始行动", "。"]),
      sample("既然你知道答案，就告诉大家吧。", "Jìrán nǐ zhīdào dá'àn, jiù gàosu dàjiā ba.", "Since you know the answer, tell everyone.", ["既然", "你知道答案", "，", "就", "告诉大家吧", "。"])
    ],
    frame: "既然____，就____。既然____，我们就____。",
    requiredText: ["既然", "就"],
    requiredGroups: [["决定", "同意", "知道"], ["认真", "行动", "告诉"]]
  },
  {
    key: "only-if",
    title: "State a necessary condition with 只有…才…",
    instruction: "Put the necessary condition after 只有 and the possible result after 才.",
    formula: "只有 + necessary condition，才 + possible result",
    explanation: "只有…才… means that the result can occur only when the stated condition is met.",
    confirmation: "I can distinguish a necessary condition from its result",
    examples: [
      sample("只有认真准备，才可能成功。", "Zhǐyǒu rènzhēn zhǔnbèi, cái kěnéng chénggōng.", "Only through serious preparation is success possible.", ["只有", "认真准备", "，", "才", "可能成功", "。"]),
      sample("只有坚持练习，汉语才会进步。", "Zhǐyǒu jiānchí liànxí, Hànyǔ cái huì jìnbù.", "Only by practising consistently will your Chinese improve.", ["只有", "坚持练习", "，", "汉语才会进步", "。"]),
      sample("只有了解原因，才能解决问题。", "Zhǐyǒu liǎojiě yuányīn, cái néng jiějué wèntí.", "Only by understanding the cause can the problem be solved.", ["只有", "了解原因", "，", "才能", "解决问题", "。"])
    ],
    frame: "只有____，才可能____。只有____，才能____。",
    requiredText: ["只有", "才"],
    requiredGroups: [["准备", "练习", "了解"], ["成功", "进步", "解决"]]
  },
  {
    key: "even-if",
    title: "Keep a result under a hypothetical condition with 即使…也…",
    instruction: "State the hypothetical obstacle after 即使 and the unchanged result after 也.",
    formula: "即使 + hypothetical condition，subject + 也 + unchanged result",
    explanation: "即使…也… shows that a result would remain true even under a hypothetical condition.",
    confirmation: "I can keep a result unchanged under a hypothetical condition",
    examples: [
      sample("即使下雨，比赛也会继续。", "Jíshǐ xiàyǔ, bǐsài yě huì jìxù.", "Even if it rains, the match will continue.", ["即使", "下雨", "，", "比赛也会继续", "。"]),
      sample("即使失败了，我也不会放弃。", "Jíshǐ shībài le, wǒ yě bú huì fàngqì.", "Even if I fail, I will not give up.", ["即使", "失败了", "，", "我也不会放弃", "。"]),
      sample("即使没人提醒，他也会按时完成。", "Jíshǐ méi rén tíxǐng, tā yě huì ànshí wánchéng.", "Even if nobody reminds him, he will finish on time.", ["即使", "没人提醒", "，", "他也会按时完成", "。"])
    ],
    frame: "即使____，我也____。即使____，他也____。",
    requiredText: ["即使", "也"],
    requiredGroups: [["下雨", "失败", "没人提醒"], ["继续", "不放弃", "完成"]]
  },
  {
    key: "reason",
    title: "Present a result before its cause with 之所以…是因为…",
    instruction: "Put the observed result after 之所以 and its explanation after 是因为.",
    formula: "Subject + 之所以 + result，是因为 + cause",
    explanation: "之所以…是因为… foregrounds a result and then supplies the reason behind it.",
    confirmation: "I can explain why an observed result occurred",
    examples: [
      sample("他之所以进步，是因为每天坚持练习。", "Tā zhī suǒyǐ jìnbù, shì yīnwèi měitiān jiānchí liànxí.", "The reason he improved is that he practised every day.", ["他", "之所以", "进步", "，", "是因为", "每天坚持练习", "。"]),
      sample("计划之所以成功，是因为大家互相信任。", "Jìhuà zhī suǒyǐ chénggōng, shì yīnwèi dàjiā hùxiāng xìnrèn.", "The plan succeeded because everyone trusted one another.", ["计划", "之所以", "成功", "，", "是因为", "大家互相信任", "。"]),
      sample("这个方法之所以有效，是因为考虑得很全面。", "Zhè ge fāngfǎ zhī suǒyǐ yǒuxiào, shì yīnwèi kǎolǜ de hěn quánmiàn.", "This method is effective because it considers the issue comprehensively.", ["这个方法", "之所以", "有效", "，", "是因为", "考虑得很全面", "。"])
    ],
    frame: "我之所以____，是因为____。____之所以成功，是因为____。",
    requiredText: ["之所以", "是因为"],
    requiredGroups: [["进步", "成功", "有效"], ["练习", "信任", "考虑"]]
  },
  {
    key: "prefer",
    title: "Express a firm preference with 宁可…也不…",
    instruction: "Put the preferred choice after 宁可 and the rejected alternative after 也不.",
    formula: "Subject + 宁可 + preferred choice，也不 + rejected choice",
    explanation: "宁可…也不… presents a strong preference, even when the preferred option is difficult.",
    confirmation: "I can state a firm preference and reject the alternative",
    examples: [
      sample("我宁可走路，也不坐出租车。", "Wǒ nìngkě zǒulù, yě bù zuò chūzūchē.", "I would rather walk than take a taxi.", ["我", "宁可", "走路", "，", "也不", "坐出租车", "。"]),
      sample("他宁可重新开始，也不接受这个结果。", "Tā nìngkě chóngxīn kāishǐ, yě bù jiēshòu zhè ge jiéguǒ.", "He would rather start again than accept this result.", ["他", "宁可", "重新开始", "，", "也不", "接受这个结果", "。"]),
      sample("我们宁可多花时间，也不降低质量。", "Wǒmen nìngkě duō huā shíjiān, yě bù jiàngdī zhìliàng.", "We would rather spend more time than lower the quality.", ["我们", "宁可", "多花时间", "，", "也不", "降低质量", "。"])
    ],
    frame: "我宁可____，也不____。我们宁可____，也不____。",
    requiredText: ["宁可", "也不"],
    requiredGroups: [["走路", "重新开始", "多花时间"], ["出租车", "接受", "降低"]]
  },
  {
    key: "correction",
    title: "Replace a mistaken interpretation with 并非…而是…",
    instruction: "Put the rejected interpretation after 并非 and the correct one after 而是.",
    formula: "Subject + 并非 + rejected idea，而是 + correct idea",
    explanation: "并非…而是… explicitly rejects one explanation and replaces it with another.",
    confirmation: "I can correct an interpretation precisely",
    examples: [
      sample("问题并非钱，而是时间。", "Wèntí bìngfēi qián, érshì shíjiān.", "The problem is not money, but time.", ["问题", "并非", "钱", "，", "而是", "时间", "。"]),
      sample("他并非不同意，而是需要更多证据。", "Tā bìngfēi bù tóngyì, érshì xūyào gèng duō zhèngjù.", "It is not that he disagrees; rather, he needs more evidence.", ["他", "并非", "不同意", "，", "而是", "需要更多证据", "。"]),
      sample("这并非偶然，而是长期努力的结果。", "Zhè bìngfēi ǒurán, érshì chángqī nǔlì de jiéguǒ.", "This is not accidental, but the result of long-term effort.", ["这", "并非", "偶然", "，", "而是", "长期努力的结果", "。"])
    ],
    frame: "问题并非____，而是____。这并非____，而是____。",
    requiredText: ["并非", "而是"],
    requiredGroups: [["钱", "不同意", "偶然"], ["时间", "证据", "努力"]]
  },
  {
    key: "the-more",
    title: "Link two changing degrees with 越…越…",
    instruction: "Place 越 before each action or quality whose degree changes.",
    formula: "Subject + 越 + condition / action，越 + changing result",
    explanation: "越…越… links two degrees so that one changes together with the other.",
    confirmation: "I can show how one change increases with another",
    examples: [
      sample("他越练习，说得越流利。", "Tā yuè liànxí, shuō de yuè liúlì.", "The more he practises, the more fluently he speaks.", ["他", "越练习", "，", "说得", "越流利", "。"]),
      sample("这本书我越看越喜欢。", "Zhè běn shū wǒ yuè kàn yuè xǐhuan.", "The more I read this book, the more I like it.", ["这本书", "我", "越看", "越喜欢", "。"]),
      sample("问题越复杂，我们越需要冷静。", "Wèntí yuè fùzá, wǒmen yuè xūyào lěngjìng.", "The more complex the problem, the more we need to remain calm.", ["问题", "越复杂", "，", "我们", "越需要冷静", "。"])
    ],
    frame: "我越____，越____。问题越____，我们越____。",
    requiredText: ["越"],
    requiredGroups: [["练习", "看", "复杂"], ["流利", "喜欢", "冷静"]]
  },
  {
    key: "two-sides",
    title: "Present two parallel sides with 一方面…另一方面…",
    instruction: "Use 一方面 for the first consideration and 另一方面 for the second.",
    formula: "一方面 + first aspect，另一方面 + second aspect",
    explanation: "一方面…另一方面… organizes two related sides of an issue without implying that one causes the other.",
    confirmation: "I can present two sides of an issue in parallel",
    examples: [
      sample("一方面价格很高，另一方面质量也很一般。", "Yì fāngmiàn jiàgé hěn gāo, lìng yì fāngmiàn zhìliàng yě hěn yìbān.", "On one hand the price is high; on the other, the quality is average.", ["一方面", "价格很高", "，", "另一方面", "质量也很一般", "。"]),
      sample("一方面要提高速度，另一方面也要保证安全。", "Yì fāngmiàn yào tígāo sùdù, lìng yì fāngmiàn yě yào bǎozhèng ānquán.", "On one hand we must increase speed; on the other, we must ensure safety.", ["一方面", "要提高速度", "，", "另一方面", "也要保证安全", "。"]),
      sample("一方面他经验丰富，另一方面他愿意听取意见。", "Yì fāngmiàn tā jīngyàn fēngfù, lìng yì fāngmiàn tā yuànyì tīngqǔ yìjiàn.", "On one hand he is experienced; on the other, he is willing to listen to suggestions.", ["一方面", "他经验丰富", "，", "另一方面", "他愿意听取意见", "。"])
    ],
    frame: "一方面____，另一方面____。一方面要____，另一方面也要____。",
    requiredText: ["一方面", "另一方面"],
    requiredGroups: [["价格", "速度", "经验"], ["质量", "安全", "意见"]]
  },
  {
    key: "unless",
    title: "State the only escape condition with 除非…否则…",
    instruction: "Put the only condition that avoids the result after 除非 and the consequence after 否则.",
    formula: "除非 + required condition，否则 + consequence",
    explanation: "除非…否则… says that without the stated condition, the following consequence will occur.",
    confirmation: "I can state the sole condition that avoids a consequence",
    examples: [
      sample("除非你现在出发，否则会迟到。", "Chúfēi nǐ xiànzài chūfā, fǒuzé huì chídào.", "Unless you leave now, you will be late.", ["除非", "你现在出发", "，", "否则", "会迟到", "。"]),
      sample("除非改变方法，否则问题很难解决。", "Chúfēi gǎibiàn fāngfǎ, fǒuzé wèntí hěn nán jiějué.", "Unless the method changes, the problem will be difficult to solve.", ["除非", "改变方法", "，", "否则", "问题很难解决", "。"]),
      sample("除非双方同意，否则计划不能实施。", "Chúfēi shuāngfāng tóngyì, fǒuzé jìhuà bù néng shíshī.", "Unless both sides agree, the plan cannot be implemented.", ["除非", "双方同意", "，", "否则", "计划不能实施", "。"])
    ],
    frame: "除非____，否则会____。除非____，否则不能____。",
    requiredText: ["除非", "否则"],
    requiredGroups: [["出发", "改变方法", "双方同意"], ["迟到", "解决", "实施"]]
  }
];

module.exports = {
  ADVANCED_PATTERNS,
  INTERMEDIATE_PATTERNS
};

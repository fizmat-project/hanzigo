// HanziGo course content. Each word: [hanzi, pinyin, english, exampleHanzi, examplePinyin, exampleEnglish, note?]
// Pinyin is given in standard citation form; examples show tone changes as spoken (e.g. 一个 yí ge, 不是 bú shì).

const RAW = [
  {
    id: 'basics', title: 'Basics', blurb: 'Your first Chinese words', color: '#304B70', icon: '你',
    lessons: [
      { id: 'greetings', title: 'Greetings', tip: 'Chinese greetings are short and friendly. 你好 works almost anywhere.', words: [
        ['你好', 'nǐ hǎo', 'Hello', '你好！你好吗？', 'Nǐ hǎo! Nǐ hǎo ma?', 'Hello! How are you?', 'Two third tones in a row: the first one is said like a rising tone, so it sounds like "ní hǎo".'],
        ['您好', 'nín hǎo', 'Hello (polite)', '老师，您好！', 'Lǎoshī, nín hǎo!', 'Hello, teacher!', '您 is the respectful form of 你. Use it with teachers and older people.'],
        ['早上好', 'zǎoshang hǎo', 'Good morning', '妈妈，早上好！', 'Māma, zǎoshang hǎo!', 'Good morning, Mom!'],
        ['晚上好', 'wǎnshang hǎo', 'Good evening', '大家晚上好！', 'Dàjiā wǎnshang hǎo!', 'Good evening, everyone!'],
        ['再见', 'zàijiàn', 'Goodbye', '明天见！再见！', 'Míngtiān jiàn! Zàijiàn!', 'See you tomorrow! Goodbye!', 'Literally "again see".'],
        ['谢谢', 'xièxie', 'Thank you', '谢谢你的茶。', 'Xièxie nǐ de chá.', 'Thank you for the tea.', 'The second 谢 is said in the light neutral tone.'],
        ['不客气', 'bú kèqi', "You're welcome", '谢谢！— 不客气。', 'Xièxie! — Bú kèqi.', "Thanks! — You're welcome."],
      ] },
      { id: 'introductions', title: 'Introductions', tip: 'To say who you are, use 我是… (I am…) or 我叫… (I am called…).', words: [
        ['我', 'wǒ', 'I / Me', '我是学生。', 'Wǒ shì xuésheng.', 'I am a student.'],
        ['你', 'nǐ', 'You', '你是老师吗？', 'Nǐ shì lǎoshī ma?', 'Are you a teacher?'],
        ['叫', 'jiào', 'To be called', '我叫小明。', 'Wǒ jiào Xiǎo Míng.', 'My name is Xiao Ming.'],
        ['名字', 'míngzi', 'Name', '你叫什么名字？', 'Nǐ jiào shénme míngzi?', 'What is your name?'],
        ['是', 'shì', 'To be', '他是我朋友。', 'Tā shì wǒ péngyou.', 'He is my friend.', '是 links two nouns: "A 是 B" means "A is B".'],
        ['认识', 'rènshi', 'To know / to meet', '认识你很高兴。', 'Rènshi nǐ hěn gāoxìng.', 'Nice to meet you.'],
        ['高兴', 'gāoxìng', 'Happy / Glad', '我很高兴。', 'Wǒ hěn gāoxìng.', 'I am very happy.'],
      ] },
      { id: 'numbers', title: 'Numbers', tip: 'Chinese numbers are very regular: 十一 is "ten-one" (11), 二十 is "two-ten" (20).', words: [
        ['一', 'yī', 'One', '一个人', 'yí ge rén', 'one person', '一 changes tone before other syllables: yí before a 4th tone, yì before tones 1, 2 and 3.'],
        ['二', 'èr', 'Two', '二月', 'èryuè', 'February', 'Before a measure word, "two" is usually 两 liǎng.'],
        ['三', 'sān', 'Three', '三本书', 'sān běn shū', 'three books'],
        ['四', 'sì', 'Four', '现在四点。', 'Xiànzài sì diǎn.', "It's four o'clock now."],
        ['五', 'wǔ', 'Five', '五个苹果', 'wǔ ge píngguǒ', 'five apples'],
        ['六', 'liù', 'Six', '六杯茶', 'liù bēi chá', 'six cups of tea'],
        ['七', 'qī', 'Seven', '一个星期有七天。', 'Yí ge xīngqī yǒu qī tiān.', 'A week has seven days.'],
        ['八', 'bā', 'Eight', '八块钱', 'bā kuài qián', 'eight yuan'],
        ['九', 'jiǔ', 'Nine', '九点半', 'jiǔ diǎn bàn', 'half past nine'],
        ['十', 'shí', 'Ten', '十个学生', 'shí ge xuésheng', 'ten students'],
      ] },
      { id: 'time', title: 'Days and Time', tip: 'Time words usually come right after the subject or at the start: 我今天很忙 (I today very busy).', words: [
        ['今天', 'jīntiān', 'Today', '今天很冷。', 'Jīntiān hěn lěng.', "It's cold today."],
        ['明天', 'míngtiān', 'Tomorrow', '明天见！', 'Míngtiān jiàn!', 'See you tomorrow!'],
        ['昨天', 'zuótiān', 'Yesterday', '昨天我很忙。', 'Zuótiān wǒ hěn máng.', 'I was busy yesterday.'],
        ['星期', 'xīngqī', 'Week', '今天星期一。', 'Jīntiān xīngqīyī.', 'Today is Monday.', 'Days are numbered: 星期一 is Monday, 星期二 is Tuesday… 星期天 is Sunday.'],
        ['现在', 'xiànzài', 'Now', '现在几点？', 'Xiànzài jǐ diǎn?', 'What time is it now?'],
        ['点', 'diǎn', "O'clock", '我八点去学校。', 'Wǒ bā diǎn qù xuéxiào.', "I go to school at eight o'clock."],
        ['几', 'jǐ', 'How many / Which', '你有几个朋友？', 'Nǐ yǒu jǐ ge péngyou?', 'How many friends do you have?', '几 asks about small numbers, usually under ten.'],
      ] },
      { id: 'expressions', title: 'Common Expressions', tip: 'These little phrases make you sound natural from day one.', words: [
        ['好', 'hǎo', 'Good', '这个很好。', 'Zhège hěn hǎo.', 'This is very good.'],
        ['对不起', 'duìbuqǐ', 'Sorry', '对不起，我来晚了。', 'Duìbuqǐ, wǒ lái wǎn le.', "Sorry, I'm late."],
        ['没关系', 'méi guānxi', "It doesn't matter", '没关系！', 'Méi guānxi!', "It's okay!"],
        ['好的', 'hǎo de', 'OK / Sure', '好的，没问题。', 'Hǎo de, méi wèntí.', 'OK, no problem.'],
        ['请', 'qǐng', 'Please', '请喝茶。', 'Qǐng hē chá.', 'Please have some tea.'],
        ['对', 'duì', 'Correct / Right', '对，我是学生。', 'Duì, wǒ shì xuésheng.', "Yes, I'm a student."],
        ['不', 'bù', 'No / Not', '我不忙。', 'Wǒ bù máng.', "I'm not busy.", '不 becomes bú before a 4th tone: 不是 bú shì.'],
        ['加油', 'jiāyóu', 'Keep going!', '加油！你可以！', 'Jiāyóu! Nǐ kěyǐ!', 'Keep going! You can do it!', 'Literally "add oil". Used to cheer someone on.'],
      ] },
    ],
  },
  {
    id: 'life', title: 'Everyday Life', blurb: 'Words for home, food and getting around', color: '#45A879', icon: '家',
    lessons: [
      { id: 'family', title: 'Family', tip: 'Chinese has different words for older and younger siblings.', words: [
        ['家', 'jiā', 'Home / Family', '我家有四口人。', 'Wǒ jiā yǒu sì kǒu rén.', 'There are four people in my family.'],
        ['爸爸', 'bàba', 'Dad', '我爸爸是医生。', 'Wǒ bàba shì yīshēng.', 'My dad is a doctor.'],
        ['妈妈', 'māma', 'Mom', '妈妈很好。', 'Māma hěn hǎo.', 'Mom is well.'],
        ['哥哥', 'gēge', 'Older brother', '我有一个哥哥。', 'Wǒ yǒu yí ge gēge.', 'I have an older brother.'],
        ['姐姐', 'jiějie', 'Older sister', '我姐姐很高。', 'Wǒ jiějie hěn gāo.', 'My older sister is tall.'],
        ['弟弟', 'dìdi', 'Younger brother', '弟弟喜欢喝水。', 'Dìdi xǐhuan hē shuǐ.', 'My younger brother likes drinking water.'],
        ['妹妹', 'mèimei', 'Younger sister', '我妹妹八岁。', 'Wǒ mèimei bā suì.', 'My younger sister is eight.'],
      ] },
      { id: 'food', title: 'Food and Drinks', tip: 'Use 我要… (I want…) to order anything in a café or restaurant.', words: [
        ['水', 'shuǐ', 'Water', '我要一杯水。', 'Wǒ yào yì bēi shuǐ.', "I'd like a glass of water."],
        ['茶', 'chá', 'Tea', '你喝茶吗？', 'Nǐ hē chá ma?', 'Do you drink tea?'],
        ['咖啡', 'kāfēi', 'Coffee', '我喜欢喝咖啡。', 'Wǒ xǐhuan hē kāfēi.', 'I like drinking coffee.'],
        ['米饭', 'mǐfàn', 'Rice', '我们吃米饭吧。', 'Wǒmen chī mǐfàn ba.', "Let's eat rice."],
        ['面条', 'miàntiáo', 'Noodles', '这碗面条很好吃。', 'Zhè wǎn miàntiáo hěn hǎochī.', 'This bowl of noodles is delicious.'],
        ['吃', 'chī', 'To eat', '你想吃什么？', 'Nǐ xiǎng chī shénme?', 'What do you want to eat?'],
        ['喝', 'hē', 'To drink', '我想喝茶。', 'Wǒ xiǎng hē chá.', 'I want to drink tea.'],
      ] },
      { id: 'shopping', title: 'Shopping', tip: '这个多少钱？ (How much is this?) is the most useful shopping question.', words: [
        ['买', 'mǎi', 'To buy', '我想买这个。', 'Wǒ xiǎng mǎi zhège.', 'I want to buy this.', 'Do not mix it up with 卖 mài, "to sell".'],
        ['钱', 'qián', 'Money', '我没有钱。', 'Wǒ méiyǒu qián.', "I don't have any money."],
        ['多少', 'duōshao', 'How much / How many', '这个多少钱？', 'Zhège duōshao qián?', 'How much is this?'],
        ['块', 'kuài', 'Yuan (spoken)', '十块钱。', 'Shí kuài qián.', 'Ten yuan.', 'In everyday speech 块 is used for 元, the Chinese yuan.'],
        ['贵', 'guì', 'Expensive', '太贵了！', 'Tài guì le!', 'Too expensive!'],
        ['便宜', 'piányi', 'Cheap', '这个很便宜。', 'Zhège hěn piányi.', 'This is cheap.'],
        ['要', 'yào', 'To want', '我要两个。', 'Wǒ yào liǎng ge.', 'I want two.'],
      ] },
      { id: 'school', title: 'School', tip: '学 means "to study". You will see it in 学生, 学校 and 学习.', words: [
        ['学生', 'xuésheng', 'Student', '他是学生。', 'Tā shì xuésheng.', 'He is a student.'],
        ['老师', 'lǎoshī', 'Teacher', '我们的老师很好。', 'Wǒmen de lǎoshī hěn hǎo.', 'Our teacher is very nice.'],
        ['学校', 'xuéxiào', 'School', '我的学校很大。', 'Wǒ de xuéxiào hěn dà.', 'My school is big.'],
        ['书', 'shū', 'Book', '这是我的书。', 'Zhè shì wǒ de shū.', 'This is my book.'],
        ['学习', 'xuéxí', 'To study', '我每天学习中文。', 'Wǒ měitiān xuéxí Zhōngwén.', 'I study Chinese every day.'],
        ['中文', 'Zhōngwén', 'Chinese (language)', '中文不难。', 'Zhōngwén bù nán.', "Chinese isn't hard."],
        ['朋友', 'péngyou', 'Friend', '她是我的好朋友。', 'Tā shì wǒ de hǎo péngyou.', 'She is my good friend.'],
      ] },
      { id: 'transport', title: 'Transportation', tip: 'Use 坐 (to sit) for riding buses, trains and planes: 坐地铁, "take the subway".', words: [
        ['车', 'chē', 'Car / Vehicle', '这是我的车。', 'Zhè shì wǒ de chē.', 'This is my car.'],
        ['公共汽车', 'gōnggòng qìchē', 'Bus', '我坐公共汽车去学校。', 'Wǒ zuò gōnggòng qìchē qù xuéxiào.', 'I take the bus to school.'],
        ['地铁', 'dìtiě', 'Subway', '地铁很快。', 'Dìtiě hěn kuài.', 'The subway is fast.'],
        ['飞机', 'fēijī', 'Airplane', '我坐飞机去北京。', 'Wǒ zuò fēijī qù Běijīng.', "I'm flying to Beijing."],
        ['出租车', 'chūzūchē', 'Taxi', '我们坐出租车吧。', 'Wǒmen zuò chūzūchē ba.', "Let's take a taxi."],
        ['去', 'qù', 'To go', '你去哪儿？', 'Nǐ qù nǎr?', 'Where are you going?'],
        ['坐', 'zuò', 'To sit / To take (transport)', '请坐！', 'Qǐng zuò!', 'Please sit down!'],
      ] },
    ],
  },
  {
    id: 'talk', title: 'Communication', blurb: 'Ask, describe and make plans', color: '#E9B949', icon: '说',
    lessons: [
      { id: 'questions-words', title: 'Asking Questions', tip: 'Question words stay where the answer would go: 这是什么？ "This is what?"', words: [
        ['什么', 'shénme', 'What', '这是什么？', 'Zhè shì shénme?', 'What is this?'],
        ['谁', 'shéi', 'Who', '他是谁？', 'Tā shì shéi?', 'Who is he?'],
        ['哪儿', 'nǎr', 'Where', '洗手间在哪儿？', 'Xǐshǒujiān zài nǎr?', 'Where is the restroom?'],
        ['为什么', 'wèi shénme', 'Why', '你为什么学中文？', 'Nǐ wèi shénme xué Zhōngwén?', 'Why are you learning Chinese?'],
        ['怎么', 'zěnme', 'How', '这个字怎么读？', 'Zhège zì zěnme dú?', 'How do you read this character?'],
        ['吗', 'ma', 'Yes/no question particle', '你忙吗？', 'Nǐ máng ma?', 'Are you busy?', 'Add 吗 to the end of a statement to make it a yes/no question.'],
        ['呢', 'ne', 'And you? (particle)', '我很好，你呢？', 'Wǒ hěn hǎo, nǐ ne?', "I'm fine, and you?"],
      ] },
      { id: 'describing', title: 'Describing People', tip: 'Adjectives usually need 很 in front: 他很高 "he is tall".', words: [
        ['高', 'gāo', 'Tall', '我哥哥很高。', 'Wǒ gēge hěn gāo.', 'My older brother is tall.'],
        ['矮', 'ǎi', 'Short (height)', '我不矮。', 'Wǒ bù ǎi.', "I'm not short."],
        ['漂亮', 'piàoliang', 'Pretty', '你的姐姐很漂亮。', 'Nǐ de jiějie hěn piàoliang.', 'Your older sister is pretty.'],
        ['帅', 'shuài', 'Handsome', '他很帅。', 'Tā hěn shuài.', 'He is handsome.'],
        ['年轻', 'niánqīng', 'Young', '我们的老师很年轻。', 'Wǒmen de lǎoshī hěn niánqīng.', 'Our teacher is young.'],
        ['聪明', 'cōngming', 'Clever', '她很聪明。', 'Tā hěn cōngming.', 'She is clever.'],
        ['可爱', 'kě’ài', 'Cute', '这只猫很可爱。', 'Zhè zhī māo hěn kě’ài.', 'This cat is cute.'],
      ] },
      { id: 'hobbies', title: 'Talking About Hobbies', tip: '我喜欢 + activity is all you need to talk about what you enjoy.', words: [
        ['喜欢', 'xǐhuan', 'To like', '我喜欢中国菜。', 'Wǒ xǐhuan Zhōngguó cài.', 'I like Chinese food.'],
        ['爱好', 'àihào', 'Hobby', '你的爱好是什么？', 'Nǐ de àihào shì shénme?', 'What is your hobby?'],
        ['看书', 'kàn shū', 'To read', '我每天晚上看书。', 'Wǒ měitiān wǎnshang kàn shū.', 'I read every evening.'],
        ['音乐', 'yīnyuè', 'Music', '我爱听音乐。', 'Wǒ ài tīng yīnyuè.', 'I love listening to music.'],
        ['电影', 'diànyǐng', 'Movie', '我们去看电影吧。', 'Wǒmen qù kàn diànyǐng ba.', "Let's go see a movie."],
        ['运动', 'yùndòng', 'Sports / Exercise', '我喜欢运动。', 'Wǒ xǐhuan yùndòng.', 'I like sports.'],
        ['唱歌', 'chàng gē', 'To sing', '她唱歌很好听。', 'Tā chàng gē hěn hǎotīng.', 'She sings beautifully.'],
      ] },
      { id: 'plans', title: 'Making Plans', tip: 'End a suggestion with 吧 to make it sound friendly: 我们走吧 "let\'s go".', words: [
        ['一起', 'yìqǐ', 'Together', '我们一起去吧。', 'Wǒmen yìqǐ qù ba.', "Let's go together."],
        ['时间', 'shíjiān', 'Time', '你明天有时间吗？', 'Nǐ míngtiān yǒu shíjiān ma?', 'Do you have time tomorrow?'],
        ['周末', 'zhōumò', 'Weekend', '周末你做什么？', 'Zhōumò nǐ zuò shénme?', 'What are you doing this weekend?'],
        ['想', 'xiǎng', 'To want / Would like', '我想去中国。', 'Wǒ xiǎng qù Zhōngguó.', 'I want to go to China.'],
        ['可以', 'kěyǐ', 'Can / May', '我可以去吗？', 'Wǒ kěyǐ qù ma?', 'Can I go?'],
        ['见面', 'jiànmiàn', 'To meet', '我们几点见面？', 'Wǒmen jǐ diǎn jiànmiàn?', 'What time shall we meet?'],
        ['吧', 'ba', 'Suggestion particle', '我们走吧！', 'Wǒmen zǒu ba!', "Let's go!"],
      ] },
      { id: 'conversations', title: 'Everyday Conversations', tip: 'Short reactions like 真的吗？ and 太好了！ keep a conversation going.', words: [
        ['怎么样', 'zěnmeyàng', 'How is it? / How about?', '今天怎么样？', 'Jīntiān zěnmeyàng?', 'How was today?'],
        ['忙', 'máng', 'Busy', '我今天很忙。', 'Wǒ jīntiān hěn máng.', "I'm busy today."],
        ['累', 'lèi', 'Tired', '你累吗？', 'Nǐ lèi ma?', 'Are you tired?'],
        ['没问题', 'méi wèntí', 'No problem', '没问题，我帮你。', 'Méi wèntí, wǒ bāng nǐ.', "No problem, I'll help you."],
        ['当然', 'dāngrán', 'Of course', '当然可以！', 'Dāngrán kěyǐ!', 'Of course you can!'],
        ['真的', 'zhēn de', 'Really', '真的吗？', 'Zhēn de ma?', 'Really?'],
        ['太好了', 'tài hǎo le', 'Great!', '太好了！谢谢你！', 'Tài hǎo le! Xièxie nǐ!', 'Great! Thank you!'],
      ] },
    ],
  },
  {
    id: 'grammar', title: 'Grammar', blurb: 'How Chinese sentences fit together', color: '#17243A', icon: '文',
    lessons: [
      { id: 'structure', title: 'Basic Sentence Structure', tip: 'Chinese word order is Subject + Verb + Object, just like English: 我 + 看 + 书 = "I read books". Verbs never change form.', words: [
        ['看', 'kàn', 'To look / To watch', '我看书。', 'Wǒ kàn shū.', 'I read books.'],
        ['听', 'tīng', 'To listen', '我听音乐。', 'Wǒ tīng yīnyuè.', 'I listen to music.'],
        ['说', 'shuō', 'To speak', '他说中文。', 'Tā shuō Zhōngwén.', 'He speaks Chinese.'],
        ['有', 'yǒu', 'To have', '我有一个妹妹。', 'Wǒ yǒu yí ge mèimei.', 'I have a younger sister.'],
        ['在', 'zài', 'To be at / In', '我在家。', 'Wǒ zài jiā.', "I'm at home."],
        ['做', 'zuò', 'To do / To make', '你做什么？', 'Nǐ zuò shénme?', 'What are you doing?'],
        ['很', 'hěn', 'Very', '她很忙。', 'Tā hěn máng.', 'She is busy.', 'Before an adjective, 很 often just links the words and is not stressed.'],
      ] },
      { id: 'pronouns', title: 'Pronouns', tip: 'Add 们 to make a pronoun plural: 我 → 我们 (we). Add 的 to show possession: 我的 (my).', words: [
        ['他', 'tā', 'He', '他是我哥哥。', 'Tā shì wǒ gēge.', 'He is my older brother.'],
        ['她', 'tā', 'She', '她是老师。', 'Tā shì lǎoshī.', 'She is a teacher.', '他, 她 and 它 all sound exactly the same: tā.'],
        ['我们', 'wǒmen', 'We', '我们是朋友。', 'Wǒmen shì péngyou.', 'We are friends.'],
        ['你们', 'nǐmen', 'You (plural)', '你们好！', 'Nǐmen hǎo!', 'Hello, everyone!'],
        ['他们', 'tāmen', 'They', '他们是学生。', 'Tāmen shì xuésheng.', 'They are students.'],
        ['它', 'tā', 'It', '它是我的猫。', 'Tā shì wǒ de māo.', "It's my cat."],
        ['的', 'de', 'Possessive particle', '我的名字是安娜。', 'Wǒ de míngzi shì Ānnà.', 'My name is Anna.'],
      ] },
      { id: 'questions', title: 'Questions', tip: 'Another way to ask: say a verb, then 不, then the verb again. 你是不是学生？ "Are you a student or not?"', words: [
        ['是不是', 'shì bu shì', 'Is it or not?', '你是不是中国人？', 'Nǐ shì bu shì Zhōngguó rén?', 'Are you Chinese?'],
        ['好不好', 'hǎo bu hǎo', 'OK or not?', '我们去吃饭，好不好？', 'Wǒmen qù chī fàn, hǎo bu hǎo?', "Let's go eat, OK?"],
        ['还是', 'háishi', 'Or (in questions)', '你喝茶还是咖啡？', 'Nǐ hē chá háishi kāfēi?', 'Do you drink tea or coffee?'],
        ['几岁', 'jǐ suì', 'How old', '你几岁？', 'Nǐ jǐ suì?', 'How old are you?', 'Use 几岁 for children. For adults, 多大 is more natural.'],
        ['哪个', 'nǎge', 'Which one', '你要哪个？', 'Nǐ yào nǎge?', 'Which one do you want?'],
        ['有没有', 'yǒu méiyǒu', 'Have or not?', '你有没有哥哥？', 'Nǐ yǒu méiyǒu gēge?', 'Do you have an older brother?'],
        ['对不对', 'duì bu duì', 'Right?', '这个字是“好”，对不对？', 'Zhège zì shì “hǎo”, duì bu duì?', 'This character is "hǎo", right?'],
      ] },
      { id: 'negation', title: 'Negation', tip: 'Use 不 for the present and future, 没 for the past and with 有: 我没有车 "I don\'t have a car".', words: [
        ['没', 'méi', 'Not (past) / Did not', '我没去。', 'Wǒ méi qù.', "I didn't go."],
        ['没有', 'méiyǒu', 'Not have', '我没有车。', 'Wǒ méiyǒu chē.', "I don't have a car."],
        ['不是', 'bú shì', 'Is not', '我不是老师。', 'Wǒ bú shì lǎoshī.', "I'm not a teacher."],
        ['不要', 'bú yào', "Don't want / Don't", '我不要咖啡。', 'Wǒ bú yào kāfēi.', "I don't want coffee."],
        ['别', 'bié', "Don't (command)", '别担心！', 'Bié dānxīn!', "Don't worry!"],
        ['不会', 'bú huì', "Can't / Won't", '我不会说日语。', 'Wǒ bú huì shuō Rìyǔ.', "I can't speak Japanese."],
        ['不对', 'bú duì', 'Incorrect', '不对，是四。', 'Bú duì, shì sì.', "No, it's four."],
      ] },
      { id: 'measure', title: 'Measure Words', tip: 'Between a number and a noun you need a measure word: 一个人 "one person", 两本书 "two books".', words: [
        ['个', 'gè', 'General measure word', '一个朋友', 'yí ge péngyou', 'a friend', '个 is the most common measure word. When unsure, 个 is a safe guess.'],
        ['本', 'běn', 'For books', '两本书', 'liǎng běn shū', 'two books'],
        ['杯', 'bēi', 'Cup / Glass of', '一杯咖啡', 'yì bēi kāfēi', 'a cup of coffee'],
        ['只', 'zhī', 'For animals', '三只猫', 'sān zhī māo', 'three cats'],
        ['张', 'zhāng', 'For flat things', '一张票', 'yì zhāng piào', 'a ticket'],
        ['件', 'jiàn', 'For clothes and items', '一件衣服', 'yí jiàn yīfu', 'a piece of clothing'],
        ['口', 'kǒu', 'For family members', '我家有三口人。', 'Wǒ jiā yǒu sān kǒu rén.', 'There are three people in my family.'],
      ] },
    ],
  },
];

export const CATEGORIES = RAW.map((c) => ({
  ...c,
  lessons: c.lessons.map((l) => ({
    ...l,
    categoryId: c.id,
    words: l.words.map(([hanzi, pinyin, english, ex, exPinyin, exEnglish, note]) => ({
      id: `${l.id}:${hanzi}`, hanzi, pinyin, english, ex, exPinyin, exEnglish, note, lessonId: l.id,
    })),
  })),
}));

export const LESSONS = CATEGORIES.flatMap((c) => c.lessons);
LESSONS.forEach((l, i) => { l.index = i; l.number = i + 1; l.minutes = Math.max(3, Math.round(l.words.length * 0.8)); });
export const WORDS = LESSONS.flatMap((l) => l.words);
export const WORD_BY_ID = Object.fromEntries(WORDS.map((w) => [w.id, w]));
export const LESSON_BY_ID = Object.fromEntries(LESSONS.map((l) => [l.id, l]));

// "Complete the sentence" bank. lesson = lesson the sentence belongs to.
export const CLOZES = [
  { s: '我 ___ 学生。', a: '是', o: ['是', '好', '你'], p: 'Wǒ shì xuésheng.', e: 'I am a student.', lesson: 'introductions' },
  { s: '___ 好！', a: '你', o: ['你', '是', '不'], p: 'Nǐ hǎo!', e: 'Hello!', lesson: 'greetings' },
  { s: '谢谢！— 不 ___。', a: '客气', o: ['客气', '好', '是'], p: 'Xièxie! — Bú kèqi.', e: "Thanks! — You're welcome.", lesson: 'greetings' },
  { s: '我 ___ 小明。', a: '叫', o: ['叫', '吃', '去'], p: 'Wǒ jiào Xiǎo Míng.', e: 'My name is Xiao Ming.', lesson: 'introductions' },
  { s: '你叫什么 ___？', a: '名字', o: ['名字', '学生', '朋友'], p: 'Nǐ jiào shénme míngzi?', e: 'What is your name?', lesson: 'introductions' },
  { s: '我有 ___ 个哥哥。', a: '一', o: ['一', '是', '很'], p: 'Wǒ yǒu yí ge gēge.', e: 'I have one older brother.', lesson: 'numbers' },
  { s: '现在几 ___？', a: '点', o: ['点', '个', '书'], p: 'Xiànzài jǐ diǎn?', e: 'What time is it now?', lesson: 'time' },
  { s: '对不起！— 没 ___。', a: '关系', o: ['关系', '问题', '名字'], p: 'Duìbuqǐ! — Méi guānxi.', e: "Sorry! — It's okay.", lesson: 'expressions' },
  { s: '我 ___ 忙。', a: '不', o: ['不', '吗', '的'], p: 'Wǒ bù máng.', e: "I'm not busy.", lesson: 'expressions' },
  { s: '我家有四 ___ 人。', a: '口', o: ['口', '本', '杯'], p: 'Wǒ jiā yǒu sì kǒu rén.', e: 'There are four people in my family.', lesson: 'family' },
  { s: '我喜欢喝 ___。', a: '咖啡', o: ['咖啡', '米饭', '书'], p: 'Wǒ xǐhuan hē kāfēi.', e: 'I like drinking coffee.', lesson: 'food' },
  { s: '这个多少 ___？', a: '钱', o: ['钱', '水', '书'], p: 'Zhège duōshao qián?', e: 'How much is this?', lesson: 'shopping' },
  { s: '太 ___ 了！', a: '贵', o: ['贵', '书', '我'], p: 'Tài guì le!', e: 'Too expensive!', lesson: 'shopping' },
  { s: '我每天 ___ 中文。', a: '学习', o: ['学习', '老师', '学校'], p: 'Wǒ měitiān xuéxí Zhōngwén.', e: 'I study Chinese every day.', lesson: 'school' },
  { s: '我 ___ 公共汽车去学校。', a: '坐', o: ['坐', '吃', '买'], p: 'Wǒ zuò gōnggòng qìchē qù xuéxiào.', e: 'I take the bus to school.', lesson: 'transport' },
  { s: '我很好，你 ___？', a: '呢', o: ['呢', '吗', '吧'], p: 'Wǒ hěn hǎo, nǐ ne?', e: "I'm fine, and you?", lesson: 'questions-words' },
  { s: '你忙 ___？', a: '吗', o: ['吗', '呢', '的'], p: 'Nǐ máng ma?', e: 'Are you busy?', lesson: 'questions-words' },
  { s: '我哥哥很 ___。', a: '高', o: ['高', '书', '水'], p: 'Wǒ gēge hěn gāo.', e: 'My older brother is tall.', lesson: 'describing' },
  { s: '我们去看 ___ 吧。', a: '电影', o: ['电影', '米饭', '钱'], p: 'Wǒmen qù kàn diànyǐng ba.', e: "Let's go see a movie.", lesson: 'hobbies' },
  { s: '我们一起去 ___。', a: '吧', o: ['吧', '吗', '呢'], p: 'Wǒmen yìqǐ qù ba.', e: "Let's go together.", lesson: 'plans' },
  { s: '真的 ___？', a: '吗', o: ['吗', '吧', '的'], p: 'Zhēn de ma?', e: 'Really?', lesson: 'conversations' },
  { s: '他 ___ 中文。', a: '说', o: ['说', '吃', '坐'], p: 'Tā shuō Zhōngwén.', e: 'He speaks Chinese.', lesson: 'structure' },
  { s: '这是我 ___ 书。', a: '的', o: ['的', '是', '吗'], p: 'Zhè shì wǒ de shū.', e: 'This is my book.', lesson: 'pronouns' },
  { s: '你喝茶 ___ 咖啡？', a: '还是', o: ['还是', '很', '吧'], p: 'Nǐ hē chá háishi kāfēi?', e: 'Do you drink tea or coffee?', lesson: 'questions' },
  { s: '我 ___ 去。', a: '没', o: ['没', '很', '是'], p: 'Wǒ méi qù.', e: "I didn't go.", lesson: 'negation' },
  { s: '我有两 ___ 书。', a: '本', o: ['本', '只', '杯'], p: 'Wǒ yǒu liǎng běn shū.', e: 'I have two books.', lesson: 'measure' },
];

export const WRITING_CHARS = [
  ['你', 'nǐ', 'You'], ['好', 'hǎo', 'Good'], ['我', 'wǒ', 'I / Me'], ['是', 'shì', 'To be'], ['人', 'rén', 'Person'],
  ['大', 'dà', 'Big'], ['小', 'xiǎo', 'Small'], ['中', 'zhōng', 'Middle'], ['国', 'guó', 'Country'], ['学', 'xué', 'Study / Learn'],
  ['一', 'yī', 'One'], ['二', 'èr', 'Two'], ['三', 'sān', 'Three'], ['口', 'kǒu', 'Mouth'], ['日', 'rì', 'Sun / Day'],
  ['月', 'yuè', 'Moon / Month'], ['水', 'shuǐ', 'Water'], ['火', 'huǒ', 'Fire'], ['山', 'shān', 'Mountain'], ['木', 'mù', 'Tree / Wood'],
  ['天', 'tiān', 'Sky / Day'], ['不', 'bù', 'No / Not'], ['他', 'tā', 'He'], ['家', 'jiā', 'Home / Family'],
].map(([c, p, m]) => ({ c, p, m }));

export const TONES = [
  { n: 1, name: 'First tone', syl: 'mā', hz: '妈', mean: 'mother', desc: 'High and level. Hold it steady, like singing one note.', path: 'M10 18 L110 18' },
  { n: 2, name: 'Second tone', syl: 'má', hz: '麻', mean: 'hemp / numb', desc: 'Rising. Like asking "what?" in English.', path: 'M10 62 Q70 56 110 16' },
  { n: 3, name: 'Third tone', syl: 'mǎ', hz: '马', mean: 'horse', desc: 'Low and dipping. Start mid-low, go down, then up a little.', path: 'M10 46 Q45 86 75 76 Q95 70 110 44' },
  { n: 4, name: 'Fourth tone', syl: 'mà', hz: '骂', mean: 'to scold', desc: 'Falling sharply. Like a firm "No!"', path: 'M10 16 L110 74' },
  { n: 0, name: 'Neutral tone', syl: 'ma', hz: '吗', mean: 'question particle', desc: 'Light and short, with no fixed pitch.', path: 'M50 52 L70 52' },
];

export const TONE_EXAMPLES = [
  { hz: '书', p: 'shū', e: 'book', t: 1 }, { hz: '茶', p: 'chá', e: 'tea', t: 2 }, { hz: '我', p: 'wǒ', e: 'I', t: 3 }, { hz: '去', p: 'qù', e: 'to go', t: 4 },
  { hz: '吃', p: 'chī', e: 'to eat', t: 1 }, { hz: '来', p: 'lái', e: 'to come', t: 2 }, { hz: '好', p: 'hǎo', e: 'good', t: 3 }, { hz: '是', p: 'shì', e: 'to be', t: 4 },
  { hz: '天', p: 'tiān', e: 'sky', t: 1 }, { hz: '人', p: 'rén', e: 'person', t: 2 }, { hz: '水', p: 'shuǐ', e: 'water', t: 3 }, { hz: '大', p: 'dà', e: 'big', t: 4 },
];

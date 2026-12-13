export const LANGS = [
  {
    code: 'en',
    name: '英语',
    native: 'English',
    glyph: 'A',
    roman: 'EN',
    tagline: '从日常对话，到清晰表达',
    intro: '以真实生活场景为线索，把词汇、句型与声音连成一条线。',
    voice: 'en-US',
    sample: 'Hello, world.',
    mood: 'sage'
  },
  {
    code: 'ja',
    name: '日语',
    native: '日本語',
    glyph: 'あ',
    roman: 'JA',
    tagline: '在细节里，理解另一种礼貌',
    intro: '从寒暄与街头对话开始，逐步走进更细腻的表达方式。',
    voice: 'ja-JP',
    sample: 'はじめまして。',
    mood: 'clay'
  },
  {
    code: 'ko',
    name: '韩语',
    native: '한국어',
    glyph: '한',
    roman: 'KO',
    tagline: '让音节落进真实的对话',
    intro: '在收音与语调之间，练出可以自然开口的韩语。',
    voice: 'ko-KR',
    sample: '안녕하세요.',
    mood: 'indigo'
  }
]

export const LEVELS = [
  {
    code: 'A1',
    label: '入门',
    en: 'Beginner',
    desc: '建立发音与高频表达的底气，能完成最基础的问候与询问。',
    units: [
      { title: '初次见面', subs: { en: 'First Words', ja: 'はじめての言葉', ko: '첫 만남의 말' } },
      { title: '城市漫步', subs: { en: 'Around Town', ja: '街を歩く', ko: '거리 산책' } }
    ]
  },
  {
    code: 'A2',
    label: '基础',
    en: 'Elementary',
    desc: '在熟悉的场景中串联完整的句子，应对出行、校园与日常交流。',
    units: [
      { title: '校园节奏', subs: { en: 'Campus Life', ja: 'キャンパスの日々', ko: '캠퍼스 리듬' } },
      { title: '城市穿行', subs: { en: 'Getting Around', ja: '街をめぐる', ko: '도시 속으로' } }
    ]
  },
  {
    code: 'B1',
    label: '进阶',
    en: 'Intermediate',
    desc: '理解信息密度更高的内容，并能用自己的话表达观点与理由。',
    units: [
      { title: '表达观点', subs: { en: 'Voicing Ideas', ja: '意見を言う', ko: '의견 말하기' } },
      { title: '协作成长', subs: { en: 'Growing Together', ja: 'ともに成長する', ko: '함께 성장하기' } }
    ]
  }
]

export const GOALS = [
  { id: 'travel', label: '旅行与生活', desc: '更看重听得懂、说得出', focus: ['listening', 'speaking'] },
  { id: 'career', label: '工作与进阶', desc: '更看重表达的准确与体面', focus: ['vocab', 'grammar'] },
  { id: 'exam', label: '考试备考', desc: '更看重语法结构与听力理解', focus: ['grammar', 'listening'] },
  { id: 'interest', label: '兴趣与文化', desc: '更看重词汇积累与真实语料', focus: ['vocab', 'listening'] }
]

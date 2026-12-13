const HOUR = 3600 * 1000

export const SEED_LEARNERS = [
  { name: '陈砚', xp: 3260, streak: 18, lang: 'ja' },
  { name: 'Kaito', xp: 2740, streak: 12, lang: 'en' },
  { name: '林小满', xp: 2360, streak: 9, lang: 'ja' },
  { name: 'Minji', xp: 1980, streak: 7, lang: 'ko' },
  { name: 'Emma', xp: 1640, streak: 5, lang: 'en' },
  { name: '苏沐', xp: 1210, streak: 4, lang: 'ko' }
]

export function buildSeedPosts(now = Date.now()) {
  return [
    {
      id: 'seed-1',
      author: '陈砚',
      lang: 'ja',
      tag: '打卡',
      content: '从 A1 到 B1，最大的变化不是词汇量，而是敢在听不懂的时候说一句「すみません、もう一度お願いします」。不再假装听懂，反而进步更快。',
      createdAt: now - 3 * HOUR,
      baseLikes: 52,
      likedBy: [],
      comments: [
        { id: 'c1-1', author: '林小满', text: '这句话太真实了，我也要练熟它。', createdAt: now - 2 * HOUR },
        { id: 'c1-2', author: 'Minji', text: '同感，承认没听懂反而轻松。', createdAt: now - 1.5 * HOUR }
      ]
    },
    {
      id: 'seed-2',
      author: 'Kaito',
      lang: 'en',
      tag: '分享',
      content: 'Day 30 of shadowing. I used to freeze when speaking English, but recording myself every morning changed that. My tip: don\'t aim for perfect — aim for finished.',
      createdAt: now - 5 * HOUR,
      baseLikes: 41,
      likedBy: [],
      comments: [
        { id: 'c2-1', author: 'Emma', text: '“Aim for finished” — stealing this for my Korean practice.', createdAt: now - 4 * HOUR }
      ]
    },
    {
      id: 'seed-3',
      author: '林小满',
      lang: 'ja',
      tag: '分享',
      content: '五十音终于全部默写过关了。分享一个笨办法：每天睡前把容易混淆的假名写在便签上，第二天早上再读一遍，记忆真的会黏住。',
      createdAt: now - 9 * HOUR,
      baseLikes: 34,
      likedBy: ['Kaito', 'Minji'],
      comments: []
    },
    {
      id: 'seed-4',
      author: '苏沐',
      lang: 'ko',
      tag: '提问',
      content: '韩语的收音真的磨人……今天把「같아요 / 좋아요」反复跟读了二十遍，终于被语音评分打到 92 分。有没有一起练收音的朋友？',
      createdAt: now - 13 * HOUR,
      baseLikes: 18,
      likedBy: ['林小满'],
      comments: [
        { id: 'c4-1', author: 'Minji', text: 'ㄹ 收音可以先慢读，再慢慢加速，亲测有效。', createdAt: now - 12 * HOUR }
      ]
    },
    {
      id: 'seed-5',
      author: 'Emma',
      lang: 'en',
      tag: '打卡',
      content: 'Tiny win: ordered coffee in English today without switching to Chinese first. Small, but real.',
      createdAt: now - 22 * HOUR,
      baseLikes: 27,
      likedBy: ['陈砚'],
      comments: []
    },
    {
      id: 'seed-6',
      author: 'Minji',
      lang: 'ja',
      tag: '分享',
      content: '日本語の敬語、まだまだ苦戦中です。でも「よろしくお願いします」を自然に言えるようになったのは嬉しい。小さな一歩も、一歩。',
      createdAt: now - 30 * HOUR,
      baseLikes: 15,
      likedBy: [],
      comments: []
    },
    {
      id: 'seed-7',
      author: '林夕',
      lang: 'ko',
      tag: '打卡',
      content: '今天把韩语 A2 的听力课刷完了。以前总想逐字翻译，现在试着先抓语气和关键词，反而能听懂整句。慢慢来，比较快。',
      createdAt: now - 36 * HOUR,
      baseLikes: 12,
      likedBy: ['苏沐'],
      comments: [
        { id: 'c7-1', author: '苏沐', text: '先抓关键词这个方法真的有用，我也在练。', createdAt: now - 35 * HOUR }
      ]
    }
  ]
}

export const COMMUNITY_TOPICS = ['全部', '英语', '日语', '韩语', '打卡']

export const POST_TAGS = ['分享', '打卡', '提问']

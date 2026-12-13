export const ACHIEVEMENTS = [
  {
    id: 'first-lesson',
    name: '初次启程',
    desc: '完成第一节课程',
    icon: 'sprout',
    tier: 'bronze',
    check: (p, s) => s.lessonCount >= 1
  },
  {
    id: 'streak-3',
    name: '三日不辍',
    desc: '连续学习 3 天',
    icon: 'flame',
    tier: 'bronze',
    check: (p) => (p.streak || 0) >= 3
  },
  {
    id: 'streak-7',
    name: '七日成林',
    desc: '连续学习 7 天',
    icon: 'flame',
    tier: 'silver',
    check: (p) => (p.streak || 0) >= 7
  },
  {
    id: 'words-30',
    name: '三十个词',
    desc: '累计学习 30 个单词',
    icon: 'cards',
    tier: 'bronze',
    check: (p, s) => s.words >= 30
  },
  {
    id: 'words-60',
    name: '词汇成林',
    desc: '累计学习 60 个单词',
    icon: 'cards',
    tier: 'gold',
    check: (p, s) => s.words >= 60
  },
  {
    id: 'grammar-15',
    name: '句法入门',
    desc: '完成 15 道语法练习',
    icon: 'grammar',
    tier: 'silver',
    check: (p, s) => s.drills.grammar >= 15
  },
  {
    id: 'listening-9',
    name: '耳力渐长',
    desc: '完成 9 道听力训练',
    icon: 'headphones',
    tier: 'silver',
    check: (p, s) => s.drills.listening >= 9
  },
  {
    id: 'speaking-9',
    name: '敢于开口',
    desc: '完成 9 次口语跟读',
    icon: 'mic',
    tier: 'silver',
    check: (p, s) => s.drills.speaking >= 9
  },
  {
    id: 'perfect-5',
    name: '满星学者',
    desc: '5 节课获得最高星级',
    icon: 'star',
    tier: 'gold',
    check: (p, s) => s.perfect >= 5
  },
  {
    id: 'xp-800',
    name: '行至半山',
    desc: '累计获得 800 经验',
    icon: 'trophy',
    tier: 'silver',
    check: (p) => (p.xp || 0) >= 800
  },
  {
    id: 'polyglot',
    name: '多语旅人',
    desc: '同时学习至少 2 种语言',
    icon: 'globe',
    tier: 'gold',
    check: (p, s) => s.languages >= 2
  },
  {
    id: 'community-1',
    name: '社区初鸣',
    desc: '在社区发布第一条分享',
    icon: 'community',
    tier: 'bronze',
    check: (p, s, posts) => posts >= 1
  },
  {
    id: 'review-20',
    name: '温故知新',
    desc: '累计复习 20 次词汇卡片',
    icon: 'refresh',
    tier: 'silver',
    check: (p, s) => (s.reviewed || 0) >= 20
  },
  {
    id: 'lexicon-master-30',
    name: '词库行家',
    desc: '让 30 个词达到「牢记」',
    icon: 'book',
    tier: 'gold',
    check: (p, s) => (s.mastered || 0) >= 30
  },
  {
    id: 'politics-first',
    name: '思政启程',
    desc: '完成第一个考研政治专题',
    icon: 'flag',
    tier: 'bronze',
    check: (p, s) => (s.politicsCount || 0) >= 1
  },
  {
    id: 'politics-three',
    name: '理论行者',
    desc: '完成 3 个考研政治专题',
    icon: 'book',
    tier: 'silver',
    check: (p, s) => (s.politicsCount || 0) >= 3
  },
  {
    id: 'politics-all',
    name: '六门贯通',
    desc: '完成全部 6 个考研政治专题',
    icon: 'trophy',
    tier: 'gold',
    check: (p, s) => (s.politicsCount || 0) >= 6
  },
  {
    id: 'politics-perfect',
    name: '满分判断',
    desc: '在考研政治专题练习中取得 100% 准确率',
    icon: 'star',
    tier: 'gold',
    check: (p) => Object.values(p.politicsLessons || {}).some((record) => (record.accuracy || 0) >= 100)
  },
  {
    id: 'politics-practice-3',
    name: '自测成习',
    desc: '完成 3 次考研政治随机自测',
    icon: 'target',
    tier: 'silver',
    check: (p, s) => (s.politicsPracticeCount || 0) >= 3
  },
  {
    id: 'politics-handbook-12',
    name: '腹有诗书',
    desc: '在背诵手册中标记 12 个核心考点',
    icon: 'book',
    tier: 'gold',
    check: (p, s) => (s.politicsMasteredCards || 0) >= 12
  },
  {
    id: 'politics-mistake-10',
    name: '错题克星',
    desc: '在错题重练中订正 10 道题',
    icon: 'refresh',
    tier: 'gold',
    check: (p, s) => (s.politicsMistakeFixes || 0) >= 10
  }
]

export const LEVEL_TIERS = [
  { n: 1, name: '萌芽', min: 0 },
  { n: 2, name: '拾穗者', min: 400 },
  { n: 3, name: '行路人', min: 1000 },
  { n: 4, name: '林间客', min: 2200 },
  { n: 5, name: '语林主人', min: 4000 }
]

export function getTier(xp) {
  const total = xp || 0
  let current = LEVEL_TIERS[0]
  let next = null
  for (let i = 0; i < LEVEL_TIERS.length; i += 1) {
    if (total >= LEVEL_TIERS[i].min) {
      current = LEVEL_TIERS[i]
      next = LEVEL_TIERS[i + 1] || null
    }
  }
  const span = next ? next.min - current.min : 1
  const gained = Math.min(total - current.min, span)
  return {
    current,
    next,
    percent: next ? Math.round((gained / span) * 100) : 100,
    remaining: next ? Math.max(next.min - total, 0) : 0
  }
}

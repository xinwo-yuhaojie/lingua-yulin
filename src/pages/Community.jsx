import React, { useMemo, useState } from 'react'
import { Icon } from '../components/Icon.jsx'
import { Avatar, Tag, formatRelative } from '../components/ui.jsx'
import { useStore } from '../lib/store.jsx'
import { LANGUAGES, LANG_MAP } from '../data/curriculum.js'
import { SEED_LEARNERS, POST_TAGS } from '../data/community.js'

const FILTERS = [
  { id: 'all', label: '全部' },
  { id: 'en', label: '英语' },
  { id: 'ja', label: '日语' },
  { id: 'ko', label: '韩语' },
  { id: 'checkin', label: '打卡' },
  { id: 'question', label: '提问' }
]

export default function Community() {
  const { user, progress, posts, addPost, toggleLike, addComment, pushToast } = useStore()
  const [filter, setFilter] = useState('all')
  const [draft, setDraft] = useState('')
  const [draftLang, setDraftLang] = useState(progress.prefs?.lang || '')
  const [draftTag, setDraftTag] = useState('分享')
  const [openComments, setOpenComments] = useState({})
  const [commentDrafts, setCommentDrafts] = useState({})

  const name = user?.displayName || user?.username || '学习者'

  const filtered = useMemo(() => {
    return [...posts]
      .sort((a, b) => b.createdAt - a.createdAt)
      .filter((post) => {
        if (filter === 'all') return true
        if (filter === 'checkin') return post.tag === '打卡'
        if (filter === 'question') return post.tag === '提问'
        return post.lang === filter
      })
  }, [posts, filter])

  const publish = () => {
    if (draft.trim().length < 2) return
    addPost({ content: draft, lang: draftLang || null, tag: draftTag })
    setDraft('')
    pushToast('已发布，社区收到你的回声了', 'success', 'community')
  }

  const submitComment = (postId) => {
    const text = commentDrafts[postId]
    if (!text?.trim()) return
    addComment(postId, text)
    setCommentDrafts((prev) => ({ ...prev, [postId]: '' }))
  }

  const toggleComments = (postId) => {
    setOpenComments((prev) => ({ ...prev, [postId]: !prev[postId] }))
  }

  const leaderboard = useMemo(() => {
    const rows = SEED_LEARNERS.map((l) => ({ ...l, me: false }))
    rows.push({
      name,
      xp: progress.xp || 0,
      streak: progress.streak || 0,
      lang: progress.prefs?.lang || 'en',
      me: true
    })
    rows.sort((a, b) => b.xp - a.xp)
    const top = rows.slice(0, 6)
    if (!top.some((row) => row.me)) {
      top[5] = rows.find((row) => row.me)
    }
    return top
  }, [name, progress])

  const interactions = posts.reduce((n, p) => n + (p.comments?.length || 0) + (p.baseLikes || 0) + (p.likedBy?.length || 0), 0)
  const totalCheckins = posts.filter((p) => p.tag === '打卡').length

  return (
    <div className="community">
      <header className="page-head">
        <div>
          <p className="kicker"><span>COMMUNITY</span> 学习者社区</p>
          <h1>把今天的进步，说出来。</h1>
          <p className="page-sub">分享方法、记录打卡、坦白卡壳。这里不需要完美的学习者。</p>
        </div>
        <div className="head-badges">
          <Tag tone="soft"><Icon name="users" size={14} /> {posts.length} 条分享</Tag>
          <Tag tone="line">{totalCheckins} 次打卡</Tag>
        </div>
      </header>

      <div className="community-grid">
        <div className="feed">
          <section className="composer">
            <Avatar name={name} size={40} />
            <div className="composer-body">
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value.slice(0, 500))}
                placeholder="分享今天的一个小进步，或者一个还没想明白的问题…"
                rows={3}
                aria-label="发布社区内容"
              />
              <div className="composer-foot">
                <div className="composer-tools">
                  <label className="mini-select">
                    <Icon name="globe" size={15} />
                    <select value={draftLang} onChange={(e) => setDraftLang(e.target.value)} aria-label="选择语言">
                      <option value="">不限语言</option>
                      {LANGUAGES.map((l) => (
                        <option key={l.code} value={l.code}>{l.name}</option>
                      ))}
                    </select>
                  </label>
                  <div className="tag-pills">
                    {POST_TAGS.map((tag) => (
                      <button
                        type="button"
                        key={tag}
                        className={draftTag === tag ? 'active' : ''}
                        onClick={() => setDraftTag(tag)}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                  <span className="char-count">{draft.length}/500</span>
                </div>
                <button type="button" className="btn btn-primary btn-sm" disabled={draft.trim().length < 2} onClick={publish}>
                  发布 <Icon name="send" size={15} />
                </button>
              </div>
            </div>
          </section>

          <div className="feed-filters">
            {FILTERS.map((f) => (
              <button
                type="button"
                key={f.id}
                className={filter === f.id ? 'active' : ''}
                onClick={() => setFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="post-list">
            {filtered.length === 0 && (
              <div className="feed-empty">
                <p>这个分类还没有内容，成为第一个发言的人吧。</p>
                <button type="button" className="text-link" onClick={() => setFilter('all')}>查看全部讨论</button>
              </div>
            )}
            {filtered.map((post) => {
              const liked = post.likedBy?.includes(user?.username)
              const likeCount = (post.baseLikes || 0) + (post.likedBy?.length || 0)
              const comments = post.comments || []
              const isOpen = openComments[post.id]
              return (
                <article className="post" key={post.id}>
                  <header className="post-head">
                    <Avatar name={post.author} size={40} />
                    <div className="post-author">
                      <strong>{post.author}</strong>
                      <span>{formatRelative(post.createdAt)} · {post.tag}</span>
                    </div>
                    {post.lang && <Tag tone="line">{LANG_MAP[post.lang]?.name}</Tag>}
                  </header>
                  <p className="post-content">{post.content}</p>
                  <footer className="post-actions">
                    <button type="button" className={`post-action ${liked ? 'liked' : ''}`} onClick={() => toggleLike(post.id)}>
                      <Icon name="heart" size={17} /> {likeCount}
                    </button>
                    <button type="button" className={`post-action ${isOpen ? 'active' : ''}`} onClick={() => toggleComments(post.id)}>
                      <Icon name="comment" size={17} /> {comments.length}
                    </button>
                    <span className="post-lang">
                      {post.lang ? `${LANG_MAP[post.lang]?.native} 学习记录` : '语言学习记录'}
                    </span>
                  </footer>

                  {isOpen && (
                    <div className="comments">
                      {comments.map((comment) => (
                        <div className="comment" key={comment.id}>
                          <Avatar name={comment.author} size={28} />
                          <div>
                            <p>
                              <strong>{comment.author}</strong>
                              <span>{formatRelative(comment.createdAt)}</span>
                            </p>
                            <p className="comment-text">{comment.text}</p>
                          </div>
                        </div>
                      ))}
                      <form
                        className="comment-form"
                        onSubmit={(e) => {
                          e.preventDefault()
                          submitComment(post.id)
                        }}
                      >
                        <Avatar name={name} size={28} />
                        <input
                          value={commentDrafts[post.id] || ''}
                          onChange={(e) => setCommentDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))}
                          placeholder="写一句回应…"
                          maxLength={200}
                          aria-label="评论内容"
                        />
                        <button type="submit" className="icon-btn" aria-label="发送评论">
                          <Icon name="send" size={16} />
                        </button>
                      </form>
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        </div>

        <aside className="community-rail">
          <section className="rail-block">
            <div className="rail-head">
              <h3>学习榜</h3>
              <span>按累计 XP</span>
            </div>
            <ol className="leaderboard">
              {leaderboard.map((row, i) => (
                <li key={`${row.name}-${i}`} className={row.me ? 'me' : ''}>
                  <span className={`rank rank-${i + 1}`}>{i + 1}</span>
                  <Avatar name={row.name} size={30} />
                  <span className="leader-copy">
                    <strong>{row.name}{row.me && <em>我</em>}</strong>
                    <span>{LANG_MAP[row.lang]?.name || '学习'} · 连续 {row.streak} 天</span>
                  </span>
                  <span className="leader-xp">{row.xp}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="rail-block">
            <div className="rail-head">
              <h3>社区此刻</h3>
            </div>
            <div className="rail-stats">
              <div><strong>{posts.length}</strong><span>条分享</span></div>
              <div><strong>{interactions}</strong><span>次互动</span></div>
              <div><strong>{totalCheckins}</strong><span>次打卡</span></div>
            </div>
          </section>

          <section className="rail-block">
            <div className="rail-head">
              <h3>社区公约</h3>
            </div>
            <ul className="rail-rules">
              <li>友善纠错，先肯定，再建议。</li>
              <li>不评判别人的进度，只分享自己的方法。</li>
              <li>提问时注明语言与等级，更容易被看见。</li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  )
}

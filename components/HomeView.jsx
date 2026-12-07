'use client'

import Link from 'next/link'
import AnimatedIcon from './AnimatedIcon'
import ProfilePeel from './ProfilePeel'
import s from './HomeView.module.css'
import {QuietGlass, FeaturedBackdrop} from './QuietEffects'

function Arrow() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

export default function HomeView({projects = [], notes = [], author}) {
  const featured = projects.find((p) => p.featured) ?? projects[0]
  const others = projects.filter((p) => p !== featured).slice(0, 3)
  const latest = [...notes].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 4)

  return (
    <div className={`m3-container ${s.home}`}>
      {/* 顶部编排式导语通栏 */}
      <header className={`m3-grid ${s.introBand}`}>
        <div className={s.introTitleCol}>
          <h1 id="home-title" className={s.heroTitle}>
            你好，我是 <span>{author.name}。</span>
          </h1>
          <p className={s.heroBio}>{author.bio}</p>
        </div>
        <div className={s.introActionCol}>
          <Link className="m3-btn-filled" href="/projects">
            <AnimatedIcon name="文件夹" size={18} />
            <span>探索全部作品</span>
            <Arrow />
          </Link>
          <Link className="m3-btn-text" href="/about">
            关于我
          </Link>
        </div>
      </header>

      {/* 首屏主角展台：8 列深海青墨精选作品 + 4 列个人揭角名片 */}
      <section className={`m3-grid ${s.heroGrid}`} aria-label="精选作品与个人名片">
        <div className={s.featuredSlot}>
          {featured ? (
            <Link className={s.featuredCard} href={`/projects/${featured.slug}`}>
              <FeaturedBackdrop enabled />
              {featured.coverUrl && (
                <div className={s.featuredMedia}>
                  <QuietGlass>
                    <img src={featured.coverUrl} alt="" loading="lazy" className={s.featuredCover} />
                  </QuietGlass>
                  <div className={s.featuredMelt} aria-hidden="true" />
                </div>
              )}
              <div className={s.featuredContent}>
                <div className={s.featuredMeta}>
                  <span>精选作品 · {featured.year} · {featured.status}</span>
                </div>
                <h2>{featured.name}</h2>
                <p>{featured.tagline}</p>
              </div>
              <div className={s.featuredFoot}>
                <span className={s.featuredStack}>{(featured.stack ?? []).join(' / ')}</span>
                <span className={s.fabArrow} aria-hidden="true">
                  <Arrow />
                </span>
              </div>
            </Link>
          ) : (
            <div className="m3-empty" style={{width: '100%', justifyContent: 'center'}}>
              <h3>作品整理中</h3>
              <p>欢迎先读读下面的技术笔记。</p>
            </div>
          )}
        </div>

        <div className={s.introSlot}>
          <ProfilePeel className={s.introCard}>
            <div className={s.profileHead}>
              <div className={s.monogramRow}>
                <QuietGlass>
                  <span className={s.monogram} aria-hidden="true">
                    {Array.from(author.name || 'A')[0]}
                  </span>
                </QuietGlass>
                <div className={s.profileIdentity}>
                  <strong>{author.name}</strong>
                  <span>{author.role}</span>
                </div>
              </div>
              <p className={s.profileNote}>
                独立项目实验室与技术笔记存档。翻看卡片右侧边缘，可以随时找到我的联系方式。
              </p>
            </div>

            <div className={s.indexRows}>
              <Link href="/projects" className={s.indexRow}>
                <span>作品集</span>
                <strong>{projects.length} 个</strong>
              </Link>
              <Link href="/notes" className={s.indexRow}>
                <span>技术笔记</span>
                <strong>{notes.length} 篇</strong>
              </Link>
            </div>
          </ProfilePeel>
        </div>
      </section>

      {/* 第二行：12 列无框杂志作品陈列 */}
      <section className={s.section} aria-labelledby="work-title">
        <header className={s.sectionHeader}>
          <h2 id="work-title" className={s.sectionTitle}>
            <AnimatedIcon name="文件夹" size={24} />
            <span>把想法，做成作品。</span>
          </h2>
          <Link className="m3-btn-text" href="/projects">
            <span>全部作品</span>
            <Arrow />
          </Link>
        </header>

        <div className="m3-grid">
          {others.length > 0 ? (
            others.map((p, index) => (
              <Link className={s.projectItem} key={p.slug} href={`/projects/${p.slug}`}>
                <div>
                  {p.coverUrl && (
                    <QuietGlass>
                      <img src={p.coverUrl} alt="" loading="lazy" className={s.projectCover} />
                    </QuietGlass>
                  )}
                  <div className={s.projectMeta}>
                    <span>0{index + 1} / {p.year} · {p.status}</span>
                  </div>
                  <h3>{p.name}</h3>
                  <p>{p.tagline}</p>
                </div>
                <div className={s.projectFoot}>
                  <span>{(p.stack ?? []).slice(0, 3).join(' · ')}</span>
                  <Arrow />
                </div>
              </Link>
            ))
          ) : (
            <div className={`m3-empty ${s.fullSpan}`}>
              <p>更多想法，正在慢慢实现。</p>
            </div>
          )}
        </div>
      </section>

      {/* 第三行：4 列导语 + 8 列无框结构细线笔记目录 */}
      <section className={`m3-grid ${s.notesSection}`} aria-labelledby="notes-title">
        <div className={s.notesIntro}>
          <h2 id="notes-title" className={s.sectionTitle}>
            <AnimatedIcon name="文档" size={24} />
            <span>边做，边记录。</span>
          </h2>
          <p>项目之外的思考，与学习路上的小小收获。</p>
          <Link className="m3-btn-tonal" href="/notes">
            <span>所有笔记</span>
            <Arrow />
          </Link>
        </div>

        <div className={s.notesListCol}>
          {latest.length > 0 ? (
            latest.map((n) => (
              <Link className={s.noteRow} key={n.slug} href={`/notes/${n.slug}`}>
                <div className={s.noteRowInner}>
                  {n.coverUrl && (
                    <img src={n.coverUrl} alt="" loading="lazy" className={s.noteThumb} />
                  )}
                  <div className={s.noteContent}>
                    <div className={s.noteMeta}>
                      <time dateTime={n.date}>{String(n.date ?? '').slice(0, 10)}</time>
                      <span>·</span>
                      <span>{n.readingTime} 分钟阅读</span>
                    </div>
                    <div className={s.noteTitleRow}>
                      <h3>{n.title}</h3>
                      <Arrow />
                    </div>
                    <p className={s.noteExcerpt}>{n.excerpt}</p>
                  </div>
                </div>
              </Link>
            ))
          ) : (
            <div className="m3-empty">
              <p>还没有笔记，新的记录很快就来。</p>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

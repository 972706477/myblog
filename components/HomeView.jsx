'use client'

import Link from 'next/link'
import AnimatedIcon from './AnimatedIcon'
import ProfilePeel from './ProfilePeel'
import s from './HomeView.module.css'
import {QuietGlass, FeaturedBackdrop} from './QuietEffects'

function Arrow() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
      {/* Row 1: 12-Column M3 Hero Grid (8 Cols Featured + 4 Cols Profile Card) */}
      <section className={`m3-grid ${s.heroGrid}`} aria-label="精选内容与个人介绍">
        <div className={s.featuredSlot}>
          {featured ? (
            <Link className={s.featuredCard} href={`/projects/${featured.slug}`}>
              <FeaturedBackdrop enabled />
              {featured.coverUrl && (
                <QuietGlass>
                  <img src={featured.coverUrl} alt="" loading="lazy" className={s.featuredCover} />
                </QuietGlass>
              )}
              <div className={s.featuredMeta}>
                <span className={s.featuredPill}>精选作品</span>
                <span>{featured.year} / {featured.status}</span>
              </div>
              <div className={s.featuredBody}>
                <h2>{featured.name}</h2>
                <p>{featured.tagline}</p>
              </div>
              <div className={s.featuredFoot}>
                <div className={s.featuredTags}>
                  {(featured.stack ?? []).map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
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
            <div className={s.introTop}>
              <div className={s.monogramRow}>
                <QuietGlass>
                  <span className={s.monogram} aria-hidden="true">
                    {Array.from(author.name || 'A')[0]}
                  </span>
                </QuietGlass>
                <p className={s.roleText}>{author.role}</p>
              </div>
              <h1 id="home-title">
                你好，我是 <span>{author.name}。</span>
              </h1>
              <p className={s.bio}>{author.bio}</p>
            </div>

            <div className={s.introBottom}>
              <div className={s.statGrid}>
                <Link href="/projects" className={s.statTile}>
                  <strong>{projects.length}</strong>
                  <span>个作品</span>
                </Link>
                <Link href="/notes" className={s.statTile}>
                  <strong>{notes.length}</strong>
                  <span>篇笔记</span>
                </Link>
              </div>

              <div className={s.introActions}>
                <Link className="m3-btn-filled" href="/projects">
                  <AnimatedIcon name="文件夹" size={18} />
                  <span>探索作品</span>
                  <Arrow />
                </Link>
                <Link className="m3-btn-text" href="/about">
                  关于我
                </Link>
              </div>
            </div>
          </ProfilePeel>
        </div>
      </section>

      {/* Row 2: 12-Column Projects Grid (3 cards x 4 cols) */}
      <section className={s.section} aria-labelledby="work-title">
        <header className={s.sectionHeader}>
          <h2 id="work-title" className={s.sectionTitle}>
            <AnimatedIcon name="文件夹" size={26} />
            <span>把想法，做成作品。</span>
          </h2>
          <Link className="m3-btn-text" href="/projects">
            <span>全部作品</span>
            <Arrow />
          </Link>
        </header>

        <div className="m3-grid">
          {others.length > 0 ? (
            others.map((p) => (
              <Link className={s.projectCard} key={p.slug} href={`/projects/${p.slug}`}>
                <div>
                  {p.coverUrl && (
                    <QuietGlass>
                      <img src={p.coverUrl} alt="" loading="lazy" className={s.projectCover} style={{marginBottom: 14}} />
                    </QuietGlass>
                  )}
                  <div className={s.projectMeta}>
                    <span>{p.year}</span>
                    <span className="m3-badge m3-badge-secondary">{p.status}</span>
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

      {/* Row 3: 12-Column Latest Notes (4 cols intro + 8 cols grouped list) */}
      <section className="m3-grid" aria-labelledby="notes-title">
        <div className={s.notesIntro}>
          <h2 id="notes-title" className={s.sectionTitle}>
            <AnimatedIcon name="文档" size={26} />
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
            <div className={s.notesCard}>
              {latest.map((n) => (
                <Link className={s.noteRow} key={n.slug} href={`/notes/${n.slug}`}>
                  <div className={s.noteRowInner}>
                    {n.coverUrl && (
                      <img src={n.coverUrl} alt="" loading="lazy" className={s.noteThumb} />
                    )}
                    <div className={s.noteContent}>
                      <div className={s.noteMeta}>
                        <time dateTime={n.date}>{String(n.date ?? '').slice(0, 10)}</time>
                        <span className="m3-badge">{n.readingTime} 分钟阅读</span>
                      </div>
                      <div className={s.noteTitleRow}>
                        <h3>{n.title}</h3>
                        <Arrow />
                      </div>
                      <p className={s.noteExcerpt}>{n.excerpt}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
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

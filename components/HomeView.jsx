'use client'

import {useEffect, useRef, useState} from 'react'
import Link from 'next/link'
import AnimatedIcon from './AnimatedIcon'
import HeroCrystalStage from './HeroCrystalStage'
import ProfilePeel from './ProfilePeel'
import s from './HomeView.module.css'
import {QuietGlass, FeaturedBackdrop} from './QuietEffects'

function FeaturedCover({src}) {
  const imgRef = useRef(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setLoaded(Boolean(imgRef.current?.complete))
  }, [src])

  return (
    <div className={`${s.featuredMedia} ${loaded ? s.featuredMediaLoaded : ''}`}>
      <QuietGlass>
        <img
          ref={imgRef}
          src={src}
          alt=""
          fetchPriority="high"
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setLoaded(true)}
          className={`${s.featuredCover} ${loaded ? s.featuredCoverLoaded : ''}`}
        />
      </QuietGlass>
      <div className={s.featuredMelt} aria-hidden="true" />
    </div>
  )
}

function Arrow() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
      {/* 顶部科技风导语通栏 */}
      <header className={`m3-grid ${s.introBand}`}>
        <div className={s.introTitleCol}>
          <div className={s.introBrandRow}>
            <HeroCrystalStage />
            <div className={s.introTextGroup}>
              <div className={s.brandPill}>
                <span className={s.brandPillDot} aria-hidden="true" />
                <span>颢华科技 · 独立开发与技术实验室</span>
              </div>
              <h1 id="home-title" className={s.heroTitle}>
                你好，我是 <span className={s.heroNameHolo}>{author.name}</span>
              </h1>
              <p className={s.heroBio}>{author.bio}</p>
            </div>
          </div>
        </div>
        <div className={s.introActionCol}>
          <Link className="m3-btn-filled" href="/projects">
            <AnimatedIcon name="文件夹" size={18} />
            <span>探索作品</span>
            <Arrow />
          </Link>
        </div>
      </header>

      {/* 首屏主角展台：8 列深海碳黑精选作品 + 4 列个人揭角名片 */}
      <section className={`m3-grid ${s.heroGrid}`} aria-label="精选作品与个人名片">
        <div className={s.featuredSlot}>
          {featured ? (
            <Link className={s.featuredCard} href={`/projects/${featured.slug}`}>
              <FeaturedBackdrop enabled />
              {featured.coverUrl && <FeaturedCover src={featured.coverUrl} />}
              <div className={s.featuredContent}>
                <h2>{featured.name}</h2>
                <p>{featured.tagline}</p>
              </div>
              <div className={s.featuredFoot}>
                <span className={s.featuredMetaLine}>
                  {featured.year} · {featured.status} · {(featured.stack ?? []).join(' / ')}
                </span>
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
                  <h2>{author.name}</h2>
                  <span>{author.role}</span>
                </div>
              </div>
              <p className={s.profileNote}>
                独立项目实验与前端工程笔记。翻看卡片右侧边缘，可以获取联系方式。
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

      {/* 第二行：更多作品 */}
      <section className={s.section} aria-labelledby="work-title">
        <header className={s.sectionHeader}>
          <h2 id="work-title" className={s.sectionTitle}>
            <AnimatedIcon name="文件夹" size={22} />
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
              <Link className={s.projectItem} key={p.slug} href={`/projects/${p.slug}`}>
                <div>
                  {p.coverUrl && (
                    <QuietGlass>
                      <img src={p.coverUrl} alt="" loading="lazy" className={s.projectCover} />
                    </QuietGlass>
                  )}
                  <h3>{p.name}</h3>
                  <p>{p.tagline}</p>
                </div>
                <div className={s.projectFoot}>
                  <span>
                    {p.year} · {p.status} · {(p.stack ?? []).slice(0, 2).join(' / ')}
                  </span>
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

      {/* 第三行：最新笔记 */}
      <section className={`m3-grid ${s.notesSection}`} aria-labelledby="notes-title">
        <div className={s.notesIntro}>
          <h2 id="notes-title" className={s.sectionTitle}>
            <AnimatedIcon name="文档" size={22} />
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
                    <div className={s.noteTitleRow}>
                      <h3>{n.title}</h3>
                      <Arrow />
                    </div>
                    <p className={s.noteExcerpt}>{n.excerpt}</p>
                    <div className={s.noteMeta}>
                      <time dateTime={n.date}>{String(n.date ?? '').slice(0, 10)}</time>
                      <span>·</span>
                      <span>{n.readingTime} 分钟阅读</span>
                    </div>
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

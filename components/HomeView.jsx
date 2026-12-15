'use client'

import {useEffect, useRef, useState} from 'react'
import Link from 'next/link'
import AnimatedIcon from './AnimatedIcon'
import HeroCrystalStage from './HeroCrystalStage'
import HertzLiveCover from './HertzLiveCover'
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

const CORE_STACK = ['Java', 'Spring', 'Nginx', 'Vue / React', 'AI Agent', 'MySQL']

function handleSpotlightMove(event) {
  const el = event.currentTarget
  const rect = el.getBoundingClientRect()
  el.style.setProperty('--mx', `${(event.clientX - rect.left).toFixed(1)}px`)
  el.style.setProperty('--my', `${(event.clientY - rect.top).toFixed(1)}px`)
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
              <h1 id="home-title" className={s.heroTitle}>
                把复杂系统，做成<span className={s.heroNameHolo}>极简体验</span>
              </h1>
              <p className={s.heroBio}>
                {author.name} · 全栈开发，专注业务架构、工程提效与 AI Agent 落地，收录真实项目与复盘。
              </p>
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
            <Link
              className={s.featuredCard}
              href={`/projects/${featured.slug}`}
              onPointerMove={handleSpotlightMove}
            >
              <FeaturedBackdrop enabled />
              <span className={s.cardSpotlight} aria-hidden="true" />
              {featured.slug === 'hertz-battery-system' ? (
                <HertzLiveCover variant="featured" />
              ) : (
                featured.coverUrl && <FeaturedCover src={featured.coverUrl} />
              )}
              <div className={s.featuredContent}>
                <span className={s.featuredEyebrow}>FEATURED · 精选作品</span>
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
                专注全栈系统架构、工程化提效与 AI 落地实践。
              </p>

              <div className={s.stackBlock} aria-label="核心技术栈">
                <span className={s.stackLabel}>核心技术栈</span>
                <div className={s.stackGrid}>
                  {CORE_STACK.map((item) => (
                    <span key={item} className={s.stackChip}>
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className={s.profileFoot}>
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
              <div className={s.peelHint} aria-hidden="true">
                <span>右侧边缘揭角 · 查看微信与电话</span>
                <span className={s.peelHintArrow}>↗</span>
              </div>
            </div>
          </ProfilePeel>
        </div>
      </section>

      {/* 第二行：更多作品（有多个项目时自动展示，避免空占位） */}
      {others.length > 0 && (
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
            {others.map((p) => (
              <Link
                className={s.projectItem}
                key={p.slug}
                href={`/projects/${p.slug}`}
                onPointerMove={handleSpotlightMove}
              >
                <span className={s.itemSpotlight} aria-hidden="true" />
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
            ))}
          </div>
        </section>
      )}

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
                      <div className={s.noteMetaLeft}>
                        <time dateTime={n.date}>{String(n.date ?? '').slice(0, 10)}</time>
                        <span>·</span>
                        <span>{n.readingTime} 分钟阅读</span>
                      </div>
                      {(n.tags ?? []).length > 0 && (
                        <div className={s.noteTags}>
                          {n.tags.slice(0, 3).map((tag) => (
                            <span key={tag} className={s.noteTag}>
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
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

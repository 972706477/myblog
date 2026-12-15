'use client'

import {useEffect, useRef, useState} from 'react'
import {useRouter} from 'next/navigation'
import {useSiteTheme} from '@/app/providers'
import {api} from '@/lib/api'
import s from './GeekTerminal.module.css'

const QUICK_COMMANDS = ['whoami', 'skills', 'projects', 'notes', 'theme', 'clear']

const WELCOME_LINES = [
  {type: 'accent', text: 'HaoHua Tech // Interactive Engineering Terminal v2.6'},
  {type: 'muted', text: '输入 help 查看可用命令，或点击下方快捷指令。按 Esc 关闭。'},
]

const SKILLS_DATA = [
  {name: 'Java / Spring Boot', level: 92},
  {name: 'Vue / React / Next.js', level: 90},
  {name: 'AI Agent / LLM 落地', level: 88},
  {name: 'Nginx / 运维发布', level: 85},
  {name: 'MySQL / 架构优化', level: 88},
]

function makeBar(pct) {
  const filled = Math.round(pct / 10)
  return '█'.repeat(filled) + '░'.repeat(10 - filled)
}

export default function GeekTerminal({isOpen, onClose}) {
  const router = useRouter()
  const {resolvedMode, changeMode} = useSiteTheme()
  const inputRef = useRef(null)
  const bodyRef = useRef(null)

  const [input, setInput] = useState('')
  const [lines, setLines] = useState(WELCOME_LINES)
  const [history, setHistory] = useState([])
  const [histIdx, setHistIdx] = useState(-1)
  const [running, setRunning] = useState(false)

  useEffect(() => {
    if (isOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 40)
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight
    }
  }, [lines])

  if (!isOpen) return null

  const pushLines = (next) => {
    setLines((prev) => [...prev, ...next])
  }

  const runCommand = async (raw) => {
    const cmd = raw.trim()
    if (!cmd) return
    const lower = cmd.toLowerCase()

    setHistory((prev) => [cmd, ...prev.filter((c) => c !== cmd)].slice(0, 20))
    setHistIdx(-1)
    setInput('')

    if (lower === 'clear' || lower === 'cls') {
      setLines(WELCOME_LINES)
      return
    }
    if (lower === 'exit' || lower === 'quit') {
      onClose()
      return
    }

    pushLines([{type: 'cmd', text: `fhh@haohua:~$ ${cmd}`}])

    if (lower === 'help') {
      pushLines([
        {type: 'text', text: '  whoami     查看工程师档案与技术定位'},
        {type: 'text', text: '  skills     展示全栈与 AI 工程技术矩阵'},
        {type: 'text', text: '  projects   拉取线上项目列表（可点击直达）'},
        {type: 'text', text: '  notes      拉取最新技术笔记（可点击直达）'},
        {type: 'text', text: '  theme      切换网站浅色 / 暗色模式'},
        {type: 'text', text: '  clear      清空终端输出'},
      ])
      return
    }

    if (lower === 'whoami') {
      setRunning(true)
      try {
        const info = await api.getSettings().catch(() => null)
        const name = info?.author?.name || 'FHH'
        const role = info?.author?.role || '全栈工程师 / AI 工程实践'
        pushLines([
          {type: 'accent', text: `${name} · ${role}`},
          {type: 'text', text: '站点：颢华科技 (lovehps.fun)'},
          {type: 'text', text: '方向：高并发业务架构、工程化提效、前后端全栈与 AI Agent 落地。'},
        ])
      } finally {
        setRunning(false)
      }
      return
    }

    if (lower === 'skills') {
      pushLines(
        SKILLS_DATA.map((item) => ({
          type: 'skill',
          text: `${item.name.padEnd(22, ' ')} [${makeBar(item.level)}] ${item.level}%`,
        }))
      )
      return
    }

    if (lower === 'theme') {
      const next = resolvedMode === 'dark' ? 'light' : 'dark'
      changeMode(next)
      pushLines([{type: 'accent', text: `已切换至 ${next === 'dark' ? '暗色（Obsidian）' : '浅色（Optical Frost）'} 模式`}])
      return
    }

    if (lower === 'projects') {
      setRunning(true)
      try {
        const list = await api.listProjects()
        if (!Array.isArray(list) || list.length === 0) {
          pushLines([{type: 'muted', text: '暂无已发布项目。'}])
        } else {
          pushLines([
            {type: 'muted', text: `共找到 ${list.length} 个项目（点击直达详情）：`},
            ...list.map((p) => ({
              type: 'link',
              href: `/projects/${p.slug}`,
              text: `→ ${p.name}`,
              meta: `${p.year || ''} · ${p.status || ''}`,
            })),
          ])
        }
      } catch (err) {
        pushLines([{type: 'error', text: `读取项目失败：${err.message}`}])
      } finally {
        setRunning(false)
      }
      return
    }

    if (lower === 'notes') {
      setRunning(true)
      try {
        const list = await api.listNotes()
        if (!Array.isArray(list) || list.length === 0) {
          pushLines([{type: 'muted', text: '暂无已发布笔记。'}])
        } else {
          pushLines([
            {type: 'muted', text: `最新 ${Math.min(list.length, 6)} 篇技术笔记（点击直达）：`},
            ...list.slice(0, 6).map((n) => ({
              type: 'link',
              href: `/notes/${n.slug}`,
              text: `→ ${n.title}`,
              meta: String(n.date ?? '').slice(0, 10),
            })),
          ])
        }
      } catch (err) {
        pushLines([{type: 'error', text: `读取笔记失败：${err.message}`}])
      } finally {
        setRunning(false)
      }
      return
    }

    pushLines([{type: 'error', text: `未识别的命令: "${cmd}"，输入 help 查看支持列表。`}])
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      runCommand(input)
    } else if (e.key === 'ArrowUp' && history.length > 0) {
      e.preventDefault()
      const nextIdx = Math.min(histIdx + 1, history.length - 1)
      setHistIdx(nextIdx)
      setInput(history[nextIdx])
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (histIdx <= 0) {
        setHistIdx(-1)
        setInput('')
      } else {
        const nextIdx = histIdx - 1
        setHistIdx(nextIdx)
        setInput(history[nextIdx])
      }
    } else if (e.key === 'Tab') {
      e.preventDefault()
      const match = QUICK_COMMANDS.find((c) => c.startsWith(input.trim().toLowerCase()))
      if (match) setInput(match)
    }
  }

  return (
    <div className={s.backdrop} onClick={onClose} role="dialog" aria-modal="true" aria-label="极客交互终端">
      <div className={s.window} onClick={(e) => e.stopPropagation()}>
        <div className={s.titleBar}>
          <div className={s.dots} aria-hidden="true">
            <button type="button" className={`${s.dot} ${s.dotClose}`} onClick={onClose} aria-label="关闭终端" />
            <span className={`${s.dot} ${s.dotMin}`} />
            <span className={`${s.dot} ${s.dotMax}`} />
          </div>
          <span className={s.title}>fhh@haohua — zsh</span>
          <span className={s.shortcut}>Ctrl \</span>
        </div>

        <div ref={bodyRef} className={s.body} onClick={() => inputRef.current?.focus()}>
          {lines.map((line, idx) => {
            if (line.type === 'link') {
              return (
                <button
                  key={idx}
                  type="button"
                  className={s.linkLine}
                  onClick={() => {
                    onClose()
                    router.push(line.href)
                  }}
                >
                  <span>{line.text}</span>
                  <span className={s.linkMeta}>{line.meta}</span>
                </button>
              )
            }
            return (
              <div key={idx} className={`${s.line} ${s[`line_${line.type}`] || ''}`}>
                {line.text}
              </div>
            )
          })}

          <div className={s.promptRow}>
            <span className={s.prompt}>fhh@haohua:~$</span>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={running}
              placeholder={running ? '查询中…' : '输入命令 (help / whoami / projects)...'}
              className={s.input}
              spellCheck={false}
              autoComplete="off"
            />
          </div>
        </div>

        <div className={s.quickBar}>
          {QUICK_COMMANDS.map((cmd) => (
            <button key={cmd} type="button" className={s.quickChip} onClick={() => runCommand(cmd)}>
              {cmd}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

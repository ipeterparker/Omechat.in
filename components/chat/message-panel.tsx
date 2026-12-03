'use client'

import { ChatIdleAd } from '@/components/ads'
import { useCallback, useEffect, useRef, useState, type CSSProperties, type FormEvent, type PointerEvent as RPointerEvent } from 'react'
import { cn } from '@/lib/utils'
import type { PublicProfile } from '@/components/identity'
import { countryName, flagOf } from './country'
import { blockText, getSocket } from './socket'
import { BlockNotice } from './block-notice'
import { warnColor, type ChatTheme } from './themes'

type Reply = { text: string; byYou: boolean }
type Msg = { id: number; from: 'stranger' | 'you' | 'notice'; text: string; mid?: string; reply?: Reply; edited?: boolean }
const newMid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
type Phase = 'idle' | 'searching' | 'connected' | 'ended'

type Props = {
  me: PublicProfile
  country: string | null
  onSearchingChange?: (searching: boolean) => void
  theme?: ChatTheme
  sameCountry: boolean
  onSameCountryChange: (v: boolean) => void
}

export function MessagePanel({ me, country, onSearchingChange, theme, sameCountry, onSameCountryChange }: Props) {
  const socket = getSocket()
  const [phase, setPhase] = useState<Phase>('idle')
  const [blockUntil, setBlockUntil] = useState<number | null>(null)
  const [agreed, setAgreed] = useState(false)
  // Pull-down refresh stays on the "I Agree" screen; once agreed (start screen and chat) it is off, a refresh would end the chat.
  useEffect(() => {
    if (!agreed) return
    const html = document.documentElement
    const body = document.body
    const before = [html.style.overscrollBehaviorY, body.style.overscrollBehaviorY]
    html.style.overscrollBehaviorY = 'none'
    body.style.overscrollBehaviorY = 'none'
    return () => {
      html.style.overscrollBehaviorY = before[0]
      body.style.overscrollBehaviorY = before[1]
    }
  }, [agreed])
  const warn = theme ? warnColor(theme) : '#ff5a5a'
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [draft, setDraft] = useState('')
  const [typing, setTyping] = useState(false)
  const [confirmSkip, setConfirmSkip] = useState(false)
  // false while the page is not connected to the chat server yet (cold start / no internet)
  const [linked, setLinked] = useState(() => !!socket && socket.connected)
  const typingOn = useRef(false)
  const typingSentAt = useRef(0)
  const peerTypingTimer = useRef<number | undefined>(undefined)
  const [peer, setPeer] = useState<PublicProfile | null>(null)
  // Reconnect: a small status chip (stranger disconnected / reconnected / you are offline)
  const [status, setStatus] = useState<null | { kind: 'away' } | { kind: 'back' } | { kind: 'offline' }>(null)
  const resumeRef = useRef<{ id: string; token: string } | null>(null)
  const awayTick = useRef<number | undefined>(undefined)
  const phaseRef = useRef<Phase>('idle')
  const [confirmExit, setConfirmExit] = useState(false)
  const leavingRef = useRef(false)
  const endRef = useRef<HTMLDivElement>(null)
  // Reply (swipe a message to the right) and edit (hold your own message): phones / tablets only
  const [replyTo, setReplyTo] = useState<Reply | null>(null)
  const [editing, setEditing] = useState<{ id: number; mid: string } | null>(null)
  const [menu, setMenu] = useState<Msg | null>(null)
  const editingRef = useRef(false)

  // Back button: while a chat is connected (phones) it asks "Leave this chat?"; on laptops, or while searching,
  // it goes straight to the 18+ start screen. From the start screen, back leaves the page as usual.
  const leaveToIdleRef = useRef<() => void>(() => {})
  useEffect(() => {
    window.history.pushState(null, '', window.location.href)
    const onPop = () => {
      if (leavingRef.current) return
      const p = phaseRef.current
      if (p === 'connected' || p === 'searching') {
        window.history.pushState(null, '', window.location.href)
        if (p === 'connected' && window.matchMedia('(pointer: coarse)').matches) setConfirmExit(true)
        else leaveToIdleRef.current()
      } else {
        leavingRef.current = true
        window.history.back()
      }
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const timers = useRef<number[]>([])
  const typingOff = useRef<number | undefined>(undefined)
  const meRef = useRef(me)
  const sameRef = useRef(sameCountry)
  const countryRef = useRef(country)

  useEffect(() => {
    meRef.current = me
    sameRef.current = sameCountry
    countryRef.current = country
  }, [me, sameCountry, country])

  useEffect(() => {
    phaseRef.current = phase
  }, [phase])

  // Leaving this page (any way) must also leave the queue / chat, otherwise a stranger could be matched with someone who is already gone
  useEffect(() => {
    return () => {
      socket?.emit('stop')
    }
  }, [socket])

  const clearAway = useCallback(() => {
    if (awayTick.current) window.clearInterval(awayTick.current)
    awayTick.current = undefined
  }, [])
  const resetLink = useCallback(() => {
    resumeRef.current = null
    clearAway()
    setStatus(null)
    setReplyTo(null)
    setMenu(null)
    setEditing(null)
    if (editingRef.current) setDraft('')
    editingRef.current = false
  }, [clearAway])

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }
  const clearTimers = () => {
    timers.current.forEach((id) => clearTimeout(id))
    timers.current = []
  }
  const add = useCallback((from: Msg['from'], text: string, extra: Partial<Msg> = {}) => {
    setMsgs((p) => [...p, { id: Date.now() + Math.random(), from, text, ...extra }])
  }, [])

  const endChat = useCallback(
    (reason: 'left' | 'disconnected') => {
      resetLink()
      setTyping(false)
      add('notice', reason === 'left' ? 'Stranger left.' : 'Stranger disconnected.')
      setPhase('ended')
    },
    [add, resetLink],
  )

  const start = useCallback(() => {
    if (!socket) {
      // No server connected: never fake a stranger.
      setTyping(false)
      setPeer(null)
      setMsgs([{ id: Date.now(), from: 'notice', text: 'Chat server is not connected right now. Please try again in a moment.' }])
      setPhase('idle')
      return
    }
    resetLink()
    setMsgs([])
    setTyping(false)
    setConfirmSkip(false)
    setPeer(null)
    phaseRef.current = 'searching'
    setPhase('searching')
    // not connected yet: the 'connect' handler sends the join as soon as the server answers (never twice)
    if (socket.connected) socket.emit('join', { mode: 'text', profile: { ...meRef.current, country: countryRef.current }, sameCountry: sameRef.current })
  }, [socket, resetLink])

  // Real server events
  useEffect(() => {
    if (!socket) return
    const onMatched = (d: { peer: PublicProfile; room?: { id: string; token: string } }) => {
      if (phaseRef.current !== 'searching') {
        // we pressed Stop while the server was matching us: tell the server again so the other person is not left waiting
        socket.emit('stop')
        return
      }
      resumeRef.current = d.room ?? null
      clearAway()
      setStatus(null)
      setPeer(d.peer)
      setPhase('connected')
    }
    const onMessage = (d: { text: string; mid?: string; reply?: { text: string; mine: boolean } }) => {
      setTyping(false)
      add('stranger', d.text, { mid: d.mid, reply: d.reply ? { text: d.reply.text, byYou: !d.reply.mine } : undefined })
    }
    // The stranger edited one of THEIR OWN messages (never one of ours)
    const onEdit = (d: { mid: string; text: string }) => {
      setMsgs((p) => p.map((x) => (x.from === 'stranger' && x.mid && x.mid === d.mid ? { ...x, text: d.text, edited: true } : x)))
    }
    const onTyping = (on: boolean) => {
      setTyping(on)
      // if the "stopped typing" signal is ever lost, never leave the dots on screen
      window.clearTimeout(peerTypingTimer.current)
      if (on) peerTypingTimer.current = window.setTimeout(() => setTyping(false), 6000)
    }
    const onLeft = (d: { reason: 'left' | 'disconnected' }) => {
      endChat(d.reason)
    }
    // Stranger closed the site / tab or lost internet: small chip. If they come back it turns into "reconnected".
    const onAway = () => {
      clearAway()
      setTyping(false)
      setStatus({ kind: 'away' })
    }
    const onBack = () => {
      clearAway()
      setStatus({ kind: 'back' })
      window.setTimeout(() => setStatus((s) => (s && s.kind === 'back' ? null : s)), 4000)
    }
    // Our own connection dropped and came back.
    const onDisconnect = () => {
      setLinked(false)
      if (phaseRef.current === 'connected') setStatus({ kind: 'offline' })
    }
    const onConnect = () => {
      setLinked(true)
      if (phaseRef.current === 'connected' && resumeRef.current) socket.emit('resume', resumeRef.current)
      else if (phaseRef.current === 'searching') {
        socket.emit('join', { mode: 'text', profile: { ...meRef.current, country: countryRef.current }, sameCountry: sameRef.current })
      }
    }
    const onResumed = (d: { peer: PublicProfile }) => {
      setPeer(d.peer)
      setStatus(null)
    }
    const onResumeFailed = () => {
      start()
      add('notice', 'That chat has ended. Searching for a new stranger...')
    }
    // The server ignored our Start (too many in a few seconds): go back to the start screen instead of searching forever
    const onSlowDown = () => {
      resetLink()
      setTyping(false)
      setPeer(null)
      setConfirmSkip(false)
      setMsgs([{ id: Date.now(), from: 'notice', text: 'You are pressing Start too fast. Wait a few seconds and try again.' }])
      setPhase('idle')
    }
    // Blocked for 3 minutes (banned word): back to the start screen with a notice
    const onBlocked = (d: { ms: number }) => {
      setBlockUntil(Date.now() + d.ms)
      resetLink()
      setTyping(false)
      setPeer(null)
      setConfirmSkip(false)
      setStatus(null)
      setMsgs([{ id: Date.now(), from: 'notice', text: `You are blocked for ${blockText(d.ms)}. You were disturbing other users. Please be respectful and try again after that.` }])
      setPhase('idle')
    }
    setLinked(socket.connected)
    socket.on('blocked', onBlocked)
    socket.on('slow-down', onSlowDown)
    socket.on('matched', onMatched)
    socket.on('peer-away', onAway)
    socket.on('peer-back', onBack)
    socket.on('message', onMessage)
    socket.on('edit', onEdit)
    socket.on('typing', onTyping)
    socket.on('peer-left', onLeft)
    socket.on('disconnect', onDisconnect)
    socket.on('connect', onConnect)
    socket.on('resumed', onResumed)
    socket.on('resume-failed', onResumeFailed)
    return () => {
      socket.off('blocked', onBlocked)
      socket.off('slow-down', onSlowDown)
      socket.off('matched', onMatched)
      socket.off('peer-away', onAway)
      socket.off('peer-back', onBack)
      socket.off('message', onMessage)
      socket.off('edit', onEdit)
      socket.off('typing', onTyping)
      socket.off('peer-left', onLeft)
      socket.off('disconnect', onDisconnect)
      socket.off('connect', onConnect)
      socket.off('resumed', onResumed)
      socket.off('resume-failed', onResumeFailed)
      clearAway()
      window.clearTimeout(peerTypingTimer.current)
    }
  }, [socket, add, endChat, start, clearAway])

  // Phase driver
  useEffect(() => {
    onSearchingChange?.(phase === 'searching')
    return clearTimers
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  useEffect(() => {
    // scroll only the message list (scrollIntoView also scrolls the whole page and pushes the input behind the keyboard)
    const list = endRef.current?.parentElement
    if (list) list.scrollTop = list.scrollHeight
  }, [msgs, typing, phase, status])

  function onInput(v: string) {
    setDraft(v)
    if (!socket || phase !== 'connected') return
    const now = Date.now()
    if (!typingOn.current || now - typingSentAt.current > 3000) {
      typingOn.current = true
      typingSentAt.current = now
      socket.emit('typing', true)
    }
    window.clearTimeout(typingOff.current)
    typingOff.current = window.setTimeout(() => {
      typingOn.current = false
      socket.emit('typing', false)
    }, 1500)
  }

  function send(e: FormEvent) {
    e.preventDefault()
    sendText(draft)
    inputRef.current?.focus() // keep the keyboard open after sending
  }

  function sendText(raw: string) {
    const text = raw.trim().slice(0, 500)
    if (!text || phase !== 'connected') return
    // offline: keep the text in the box (the "You are offline" chip is showing); a message sent now would look sent but never arrive
    if (!socket || !socket.connected) return
    if (editing) {
      const target = editing
      setMsgs((p) => p.map((x) => (x.id === target.id ? { ...x, text, edited: true } : x)))
      socket?.emit('edit', { mid: target.mid, text })
      setEditing(null)
      editingRef.current = false
    } else {
      const mid = newMid()
      add('you', text, { mid, reply: replyTo ?? undefined })
      socket?.emit('message', { text, mid, reply: replyTo ? { text: replyTo.text.slice(0, 120), mine: replyTo.byYou } : undefined })
      setReplyTo(null)
    }
    setDraft('')
    window.clearTimeout(typingOff.current)
    typingOn.current = false
    socket?.emit('typing', false)
  }

  function startReply(m: Msg) {
    if (phase !== 'connected' || m.from === 'notice') return
    setEditing(null)
    editingRef.current = false
    setReplyTo({ text: m.text, byYou: m.from === 'you' })
    openKeyboard(true)
    window.setTimeout(() => openKeyboard(false), 60) // again after the bar re-renders
    window.setTimeout(() => openKeyboard(false), 220) // last retry if the keyboard was still closing
  }

  // Focus the box and ask the phone to show its keyboard. If the box already has focus but the keyboard is hidden, blur first so focus() really re-opens it.
  function openKeyboard(first: boolean) {
    const el = inputRef.current
    if (!el || el.disabled) return
    if (document.activeElement === el) {
      if (!first) return // already focused on a retry: leave the keyboard alone
      el.blur()
    }
    el.focus({ preventScroll: true })
    try {
      ;(navigator as Navigator & { virtualKeyboard?: { show?: () => void } }).virtualKeyboard?.show?.()
    } catch {}
  }

  function startEdit(m: Msg) {
    if (phase !== 'connected' || m.from !== 'you' || !m.mid) return
    setReplyTo(null)
    setEditing({ id: m.id, mid: m.mid })
    editingRef.current = true
    setDraft(m.text)
    setMenu(null)
    window.setTimeout(() => inputRef.current?.focus(), 0)
  }

  function cancelEdit() {
    setEditing(null)
    editingRef.current = false
    setDraft('')
  }

  function copyText(t: string) {
    const fallback = () => {
      // http pages (no clipboard API): old copy method
      try {
        const ta = document.createElement('textarea')
        ta.value = t
        ta.style.position = 'fixed'
        ta.style.opacity = '0'
        document.body.appendChild(ta)
        ta.select()
        document.execCommand('copy')
        document.body.removeChild(ta)
      } catch {}
    }
    try {
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(t).catch(fallback)
      else fallback()
    } catch {
      fallback()
    }
    setMenu(null)
  }

  function leaveToIdle() {
    socket?.emit('stop')
    resetLink()
    setMsgs([])
    setTyping(false)
    setConfirmSkip(false)
    setPeer(null)
    setPhase('idle')
  }
  leaveToIdleRef.current = leaveToIdle

  function skipPress() {
    // offline: the server could not be told, the other person would wait for us. Wait until we are back online.
    if (socket && !socket.connected) {
      setConfirmSkip(false)
      return
    }
    if (!confirmSkip) {
      setConfirmSkip(true)
      later(() => setConfirmSkip(false), 3000)
      return
    }
    socket?.emit('skip')
    start()
  }

  const main =
    phase === 'idle' || phase === 'ended'
      ? { label: 'Start', cls: 'bg-[#16a34a]', on: start }
      : phase === 'searching'
        ? { label: 'Stop', cls: 'bg-[#475569]', on: () => { socket?.emit('stop'); resetLink(); setMsgs([]); setPhase('idle') } }
        : status?.kind === 'away'
          ? { label: 'Start', cls: 'bg-[#16a34a]', on: () => { if (socket && !socket.connected) return; socket?.emit('skip'); start() } }
          : confirmSkip
          ? { label: 'Really?', cls: 'bg-[#dc2626]', on: skipPress }
          : { label: 'Skip', cls: 'bg-[#f97316]', on: skipPress }

  const chip = 'w-fit self-start ml-0.5 rounded-full bg-[var(--recv,#1e293b)] px-3.5 py-1.5 text-sm text-[var(--recv-ink,#e2e8f0)]'
  const bubble = 'max-w-[82%] break-words rounded-2xl px-3.5 py-2 text-[14.45px] leading-snug lg:max-w-[70%] lg:px-4 lg:py-2.5 lg:text-[15.3px]'
  const label = peer?.name ?? 'Stranger'
  const isBlack = theme?.kind === 'black'
  return (
    <>
      <BlockNotice
        until={blockUntil}
        onDone={() => {
          setBlockUntil(null)
          if (phaseRef.current === 'idle') setMsgs([])
        }}
      />
      <section aria-label="Messages" className={cn('relative flex min-h-0 flex-1 flex-col lg:rounded-3xl lg:border lg:border-[var(--bd,rgba(255,255,255,0.2))] lg:bg-[var(--tab,rgba(30,35,48,0.9))] lg:p-6', !agreed && 'overflow-y-auto')}>
        {agreed && (phase === 'idle' || phase === 'ended') && (
          <label className="flex w-fit lg:hidden cursor-pointer items-center gap-2.5 whitespace-nowrap pb-2 pl-1 text-[13px] font-semibold opacity-80">
            <span>Same Country</span>
            <button
              type="button"
              role="switch"
              aria-checked={sameCountry}
              onClick={() => onSameCountryChange(!sameCountry)}
              className={cn(
                'relative h-[22px] w-10 shrink-0 rounded-full border border-white/10 transition-colors',
                sameCountry ? (isBlack ? 'bg-[#6c5ce7]' : 'bg-[#2563eb]') : 'bg-[#232636]',
              )}
            >
              <span className={cn('absolute left-[2px] top-[2px] size-4 rounded-full bg-white shadow transition-transform', sameCountry && 'translate-x-[18px]')} />
              <span className="sr-only">Match with same country only</span>
            </button>
          </label>
        )}

        {phase === 'idle' ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <ChatIdleAd />
            {msgs
              .filter((m) => m.from === 'notice')
              .slice(-1)
              .map((m) => (
                <p key={m.id} role="status" className="max-w-sm text-sm font-semibold text-[var(--notice,#f59e0b)]">
                  {m.text}
                </p>
              ))}
            {agreed && (
              <div className="flex flex-col items-center gap-1">
                <p className="text-xl font-bold" style={{ color: warn }}>You must be 18+</p>
                <p className="text-sm opacity-80">No explicit content or harassment allowed. Click Start below!</p>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-auto flex min-h-0 flex-col gap-2.5 overflow-y-auto px-1 pb-1" aria-live="polite">
            <div className={chip}>
              {phase === 'searching' ? (
                linked ? 'Looking for someone to talk to\u2026' : 'Connecting to the server\u2026 this can take up to a minute'
              ) : (
                <>
                  Connected with <span className="font-semibold text-[#f87171]">{label}</span> from{' '}
                  {countryName(peer?.country)} <span aria-hidden="true">{flagOf(peer?.country)}</span>
                </>
              )}
            </div>
            {msgs.map((m) =>
              m.from === 'notice' ? (
                <p key={m.id} className="px-1 text-left text-[15px] text-[var(--notice,#f59e0b)]">
                  {m.text}
                  {phase === 'ended' ? ' You can press Start for a new chat.' : ''}
                </p>
              ) : (
                <MsgBubble
                  key={m.id}
                  m={m}
                  label={label}
                  cls={bubble}
                  onReply={() => startReply(m)}
                  onHold={() => setMenu(m)}
                />
              ),
            )}
            {typing && (
              <div className="flex items-center gap-1 self-start px-1 text-sm italic opacity-80">
                typing
                {[0, 1, 2].map((d) => (
                  <span key={d} className="size-1 animate-bounce rounded-full bg-current" style={{ animationDelay: `${d * 0.15}s` }} />
                ))}
              </div>
            )}
            {status && (
              <div
                role="status"
                className="flex w-fit items-center gap-2 self-start rounded-full bg-[var(--recv,#1e293b)] px-3 py-1 text-xs text-[var(--recv-ink,#e2e8f0)]"
              >
                {status.kind === 'away' && <span>Stranger disconnected. You can press Start for a new chat.</span>}
                {status.kind === 'back' && <span className="font-semibold text-[#4ade80]">Stranger reconnected</span>}
                {status.kind === 'offline' && <span>You are offline. Reconnecting...</span>}
              </div>
            )}
            <div ref={endRef} aria-hidden="true" />
          </div>
        )}

        {!agreed && (
          <div className="shrink-0 px-1 pb-2 pt-3">
            <p className="text-lg font-bold leading-snug lg:text-2xl" style={{ color: warn }}>You must be at least 18 years old</p>
            <ul className="mt-0.5 space-y-0.5 text-base leading-snug opacity-90 lg:text-xl">
              <li>No nudity, hate speech, or harassment</li>
              <li>Do not ask for gender. This is not a dating site</li>
              <li>Respect others and be kind</li>
              <li>Violators will be banned</li>
            </ul>
            <button
              type="button"
              onClick={() => setAgreed(true)}
              className="mt-3 h-[37px] rounded-lg bg-gradient-to-b from-[#3b9bff] to-[#1d6fe8] px-5 text-[13.6px] font-semibold text-white shadow active:opacity-80 lg:mt-4 lg:h-[41px] lg:px-[27px] lg:text-[15.3px]"
            >
              I Agree
            </button>
            <label className="mt-3 flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={sameCountry}
                onChange={(e) => onSameCountryChange(e.target.checked)}
                className="mt-0.5 size-5 shrink-0 accent-[#2563eb]"
              />
              <span>
                <span className="block font-semibold lg:text-lg">Prefer people from my country</span>
                <span className="block text-sm opacity-70 lg:text-base">Uncheck to match worldwide.</span>
              </span>
            </label>
          </div>
        )}
      </section>

      {(replyTo || editing) && (
        <div className="flex shrink-0 items-center gap-3 rounded-xl bg-[var(--recv,#1e293b)] px-3 py-2 text-sm text-[var(--recv-ink,#e2e8f0)]">
          {/* only a sign that this is a reply (or an edit): it is not a button and does nothing when tapped */}
          <span aria-hidden="true" className="pointer-events-none flex size-7 shrink-0 select-none items-center justify-center text-[#3b9cf2]">
            {editing ? (
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="size-7" fill="currentColor" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 4.5 2.8 11.2a1.1 1.1 0 0 0 0 1.6L10 19.5v-4.1c5.2 0 8.4 1.3 10.6 4.4.3.4 1 .2.9-.3-.8-6.200-4.600-9.400-11.500-9.700V4.5Z" />
              </svg>
            )}
          </span>
          <div className="min-w-0 flex-1 border-l-[3px] border-[#3b9cf2] pl-2.5">
            {editing ? (
              <span className="block truncate font-semibold text-[#3b9cf2]">Editing message</span>
            ) : (
              <>
                <span className="block truncate font-semibold text-[#3b9cf2]">Reply to {replyTo?.byYou ? 'yourself' : label}</span>
                <span className="block truncate opacity-80">{replyTo?.text}</span>
              </>
            )}
          </div>
          <button
            type="button"
            aria-label="Cancel"
            onClick={() => (editing ? cancelEdit() : setReplyTo(null))}
            className="flex size-8 shrink-0 items-center justify-center rounded-full opacity-80 active:bg-white/10"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
      )}

      {menu && (
        <div role="dialog" aria-modal="true" aria-label="Message options" className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center" onClick={() => setMenu(null)}>
          <div className="w-full max-w-[320px] overflow-hidden rounded-2xl border border-white/10 bg-[#202020] text-center text-sm font-semibold text-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            {menu.from === 'you' && menu.mid && phase === 'connected' && (
              <button type="button" onClick={() => startEdit(menu)} className="block w-full border-b border-white/10 px-4 py-3.5 active:bg-white/10">
                Edit
              </button>
            )}
            {menu.from !== 'notice' && phase === 'connected' && (
              <button type="button" onClick={() => { startReply(menu); setMenu(null) }} className="block w-full border-b border-white/10 px-4 py-3.5 active:bg-white/10">
                Reply
              </button>
            )}
            <button type="button" onClick={() => copyText(menu.text)} className="block w-full border-b border-white/10 px-4 py-3.5 active:bg-white/10">
              Copy
            </button>
            <button type="button" onClick={() => setMenu(null)} className="block w-full px-4 py-3.5 text-white/70 active:bg-white/10">
              Cancel
            </button>
          </div>
        </div>
      )}

      <form onSubmit={send} className={cn('flex shrink-0 items-center gap-2.5 border-t border-[var(--bd,rgba(255,255,255,0.1))] px-4 pb-3 pt-3 max-lg:-mx-3 max-lg:-mb-3 lg:gap-2.5 lg:border-0 lg:px-0 lg:pb-0 lg:pt-0', isBlack && 'border-[#1f2029] bg-[#0f1016] lg:bg-transparent')}>
        <button
          type="button"
          onClick={main.on}
          disabled={!agreed}
          className={cn('h-[52px] min-w-[76px] shrink-0 rounded-full px-5 text-[15px] font-bold text-white transition-opacity active:opacity-80 disabled:opacity-50 lg:h-14 lg:w-[84px] lg:min-w-0 lg:rounded-2xl lg:px-0 lg:text-base lg:shadow-none', isBlack ? 'bg-gradient-to-b from-[#7a6af5] to-[#5848e5] shadow-[0_6px_18px_rgba(108,92,231,0.45)]' : cn('shadow-[0_6px_18px_rgba(0,0,0,0.35)]', main.cls))}
        >
          {main.label}
        </button>
        <label htmlFor="message" className="sr-only">Message</label>
        <textarea
          ref={inputRef}
          id="message"
          rows={1}
          autoComplete="off"
          name="omechat-chat-message"
          enterKeyHint="send"
          aria-autocomplete="none"
          data-lpignore="true"
          data-1p-ignore="true"
          data-form-type="other"
          value={draft}
          disabled={phase !== 'connected'}
          onChange={(e) => {
            const v = e.target.value
            if (v.includes('\n')) {
              const kind = (e.nativeEvent as InputEvent).inputType
              if (typeof kind === 'string' && /^insertFrom(Paste|Drop|Yank)/.test(kind)) {
                // pasted / dropped text with line breaks: keep it as one line in the box, do not send yet
                onInput(v.replace(/\s*\n\s*/g, ' '))
              } else {
                // Enter key (soft keyboard or Shift+Enter) arrives as a new line: send instead
                sendText(v.replace(/\n/g, ' '))
              }
            } else onInput(v)
          }}
          maxLength={500}
          placeholder="Type a message..."
          className={cn("h-[52px] min-w-0 flex-1 resize-none overflow-hidden rounded-full border border-transparent bg-card px-5 py-[14px] text-[15.6px] leading-6 lg:h-14 lg:rounded-2xl lg:border-solid lg:px-5 lg:py-3.5 lg:text-[17.6px] lg:leading-7 outline-none backdrop-blur-xl placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring group-data-[themed]:border-[var(--bd)] group-data-[themed]:bg-[var(--tab)]", isBlack && "bg-[#171821]")}
        />
        <button
          type="submit"
          onMouseDown={(e) => e.preventDefault()} // tapping Send must not take focus away from the message box
          disabled={!draft.trim() || phase !== 'connected'}
          className={cn("flex size-[52px] shrink-0 items-center justify-center rounded-full bg-[#2563eb] px-0 text-sm font-bold text-white shadow-[0_6px_18px_rgba(37,99,235,0.35)] transition-colors disabled:bg-[#475569] disabled:text-white/60 disabled:shadow-none lg:h-14 lg:w-[84px] lg:rounded-2xl lg:text-base lg:shadow-none", isBlack && "bg-gradient-to-b from-[#7a6af5] to-[#5848e5] shadow-[0_6px_18px_rgba(108,92,231,0.45)] disabled:bg-none disabled:bg-[#2a2b38]")}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 lg:hidden" fill="currentColor"><path d="M3.4 20.4 21 12 3.4 3.6l-.1 6.5L15 12 3.3 13.9l.1 6.5Z" /></svg>
          <span className="sr-only lg:not-sr-only">Send</span>
        </button>
      </form>

      {confirmExit && (
        <div role="dialog" aria-modal="true" aria-label="Leave this chat?" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-6">
          <div className="w-full max-w-[320px] rounded-3xl border border-white/10 bg-[#202020] p-6 text-center text-white shadow-2xl">
            <div className="text-[34px]" aria-hidden="true">👋</div>
            <p className="mt-2 text-xl font-bold">Leave this chat?</p>
            <p className="mt-1.5 text-sm opacity-70">Your current chat will end.</p>
            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                autoFocus
                onClick={() => setConfirmExit(false)}
                className="h-12 flex-1 rounded-full border border-white/15 bg-[#161616] text-[17px] font-semibold"
              >
                No, stay
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmExit(false)
                  leaveToIdle()
                }}
                className="h-12 flex-1 rounded-full bg-[#d13f3f] text-[17px] font-semibold"
              >
                Yes, leave
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}


// One chat message. Phones / tablets only (touch or pen): swipe right = reply, hold = options (Edit for your own messages, Copy).
function MsgBubble({ m, label, cls, onReply, onHold }: { m: Msg; label: string; cls: string; onReply: () => void; onHold: () => void }) {
  const mine = m.from === 'you'
  const [dx, setDx] = useState(0)
  const dir = mine ? -1 : 1
  const st = useRef<{ x: number; y: number; id: number; swiping: boolean; held: boolean; timer?: number } | null>(null)

  const clear = () => {
    if (st.current?.timer) window.clearTimeout(st.current.timer)
  }
  const down = (e: RPointerEvent) => {
    if (e.pointerType === 'mouse') return
    st.current = { x: e.clientX, y: e.clientY, id: e.pointerId, swiping: false, held: false }
    st.current.timer = window.setTimeout(() => {
      if (st.current && !st.current.swiping) {
        st.current.held = true
        try {
          navigator.vibrate?.(15)
        } catch {}
        onHold()
      }
    }, 450)
  }
  const move = (e: RPointerEvent) => {
    const s = st.current
    if (!s || s.held || e.pointerId !== s.id) return
    const mx = (e.clientX - s.x) * dir // your own messages swipe left, the stranger's swipe right
    const my = e.clientY - s.y
    if (!s.swiping && (Math.abs(my) > 10 || mx < -10)) {
      clear()
      st.current = null
      setDx(0)
      return
    }
    if (mx > 8 && mx > Math.abs(my)) {
      s.swiping = true
      clear()
      setDx(Math.min(mx, 72))
    }
  }
  const end = () => {
    const s = st.current
    clear()
    st.current = null
    if (s && s.swiping && dx > 48) onReply()
    setDx(0)
  }

  return (
    <div className={cn('relative flex w-full', mine ? 'justify-end' : 'justify-start')}>
      <span
        aria-hidden="true"
        className={cn('pointer-events-none absolute top-1/2 -translate-y-1/2 text-lg opacity-70', mine ? 'right-1' : 'left-1')}
        style={{ opacity: Math.min(dx / 48, 1) * 0.7 }}
      >
        {'\u21A9'}
      </span>
      <div
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        onContextMenu={(e) => { e.preventDefault(); onHold() }}
        style={{ transform: dx ? `translateX(${dx * dir}px)` : undefined, touchAction: 'pan-y', WebkitTouchCallout: 'none' } as CSSProperties}
        className={cn(
          cls,
          '[@media(pointer:coarse)]:select-none', // only touch screens block selection (long-press opens the menu there)
          mine ? 'bg-[var(--sent,#2563eb)] text-[var(--sent-ink,#ffffff)]' : 'bg-[var(--recv,#1e293b)] text-[var(--recv-ink,#f1f5f9)]',
          dx === 0 && 'transition-transform',
        )}
      >
        {m.reply && (
          <div className="mb-1.5 rounded-lg border-l-4 border-current bg-current/15 px-2.5 py-1.5">
            <div className="text-[13.5px] font-bold leading-snug">{m.reply.byYou ? 'You' : label}</div>
            <div className="line-clamp-2 text-sm leading-snug opacity-90">{m.reply.text}</div>
          </div>
        )}
        <span className={mine ? 'font-semibold' : 'font-semibold text-[#f87171]'}>{mine ? 'You' : label}</span>: {m.text}
        {m.edited && <span className="ml-1 text-[11px] opacity-70">(edited)</span>}
      </div>
    </div>
  )
}

import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import './App.css'

type MessageSender = 'me' | 'other'

type ChatMessage = {
  id: string
  sender: MessageSender
  text: string
  time: string
}

type ConversationBeat = {
  delay: number
  sender: MessageSender
  text: string
}

const contact = {
  initials: 'AL',
  name: 'Amelia',
  status: 'Active now',
}

const openingSequence: ConversationBeat[] = [
  {
    delay: 120,
    sender: 'other',
    text: 'I pushed the new glass treatment for the composer. It finally feels like a real iPhone app.',
  },
  {
    delay: 540,
    sender: 'me',
    text: 'The blur and shadows are perfect. Can we make the message motion feel softer too?',
  },
  {
    delay: 700,
    sender: 'other',
    text: "Already on it. I'm tuning the bubbles so they slide in like Messages instead of just fading.",
  },
  {
    delay: 660,
    sender: 'me',
    text: 'Love it. Add avatars on the incoming side and keep the layout really clean.',
  },
]

const replyLibrary = [
  'Absolutely. I kept the spacing airy and the motion subtle so it still feels native.',
  'Done. The typing indicator is animated and the chat stays pinned to the latest message.',
  'Yes, and the composer floats above the conversation with a proper glass finish now.',
  'Shipped. It looks much closer to a premium Messages concept than a demo screen.',
]

const timeFormatter = new Intl.DateTimeFormat([], {
  hour: 'numeric',
  minute: '2-digit',
})

function formatTime(date = new Date()) {
  return timeFormatter.format(date)
}

function createMessage(text: string, sender: MessageSender): ChatMessage {
  return {
    id: crypto.randomUUID(),
    sender,
    text,
    time: formatTime(),
  }
}

function buildReplyText(text: string) {
  const lowered = text.toLowerCase()

  if (lowered.includes('avatar')) {
    return 'Already there. Incoming messages keep their avatar lane so the thread stays balanced.'
  }

  if (lowered.includes('dark') || lowered.includes('light')) {
    return 'The colors adapt in both appearances, with softer gray bubbles in light mode and deeper contrast in dark mode.'
  }

  if (lowered.includes('animate') || lowered.includes('motion')) {
    return 'I softened the transitions so the bubbles glide in from the side with a gentle spring.'
  }

  if (lowered.includes('scroll')) {
    return 'Auto-scroll is wired in. New messages and the typing bubble stay anchored to the bottom.'
  }

  return replyLibrary[Math.floor(Math.random() * replyLibrary.length)]
}

function wait(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal.aborted) {
      reject(new Error('aborted'))
      return
    }

    const timeoutId = window.setTimeout(() => {
      signal.removeEventListener('abort', handleAbort)
      resolve()
    }, ms)

    function handleAbort() {
      window.clearTimeout(timeoutId)
      reject(new Error('aborted'))
    }

    signal.addEventListener('abort', handleAbort, { once: true })
  })
}

function App() {
  const [draft, setDraft] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])

  const bottomRef = useRef<HTMLDivElement | null>(null)
  const composerRef = useRef<HTMLTextAreaElement | null>(null)
  const replyControllerRef = useRef<AbortController | null>(null)
  const hasAutoscrolledRef = useRef(false)

  const scrollToBottom = useEffectEvent((behavior: ScrollBehavior) => {
    bottomRef.current?.scrollIntoView({ behavior, block: 'end' })
  })

  useEffect(() => {
    const introController = new AbortController()

    void (async () => {
      try {
        for (const beat of openingSequence) {
          await wait(beat.delay, introController.signal)
          setMessages((currentMessages) => [
            ...currentMessages,
            createMessage(beat.text, beat.sender),
          ])
        }

        await wait(800, introController.signal)
        setIsTyping(true)
        await wait(1600, introController.signal)
        setIsTyping(false)
        setMessages((currentMessages) => [
          ...currentMessages,
          createMessage(
            'Everything is in place. Want me to keep refining the details?',
            'other',
          ),
        ])
      } catch {
        setIsTyping(false)
      }
    })()

    return () => {
      introController.abort()
      replyControllerRef.current?.abort()
    }
  }, [])

  useEffect(() => {
    const behavior = hasAutoscrolledRef.current ? 'smooth' : 'auto'
    hasAutoscrolledRef.current = true

    const frameId = window.requestAnimationFrame(() => {
      scrollToBottom(behavior)
    })

    return () => window.cancelAnimationFrame(frameId)
  }, [isTyping, messages.length])

  useLayoutEffect(() => {
    if (!composerRef.current) {
      return
    }

    composerRef.current.style.height = '0px'
    composerRef.current.style.height = `${Math.min(
      composerRef.current.scrollHeight,
      116,
    )}px`
  }, [draft])

  const queueReply = (text: string) => {
    replyControllerRef.current?.abort()
    setIsTyping(false)

    const replyController = new AbortController()
    replyControllerRef.current = replyController

    void (async () => {
      try {
        await wait(650, replyController.signal)
        setIsTyping(true)
        await wait(1500, replyController.signal)
        setIsTyping(false)
        setMessages((currentMessages) => [
          ...currentMessages,
          createMessage(buildReplyText(text), 'other'),
        ])
      } catch {
        setIsTyping(false)
      }
    })()
  }

  const handleSend = () => {
    const trimmedDraft = draft.trim()
    if (!trimmedDraft) {
      return
    }

    setDraft('')
    setMessages((currentMessages) => [
      ...currentMessages,
      createMessage(trimmedDraft, 'me'),
    ])
    queueReply(trimmedDraft)
  }

  return (
    <div className="page-shell">
      <div className="ambient ambient--left" aria-hidden="true" />
      <div className="ambient ambient--right" aria-hidden="true" />
      <div className="ambient ambient--bottom" aria-hidden="true" />

      <main className="device">
        <div className="device__sheen" aria-hidden="true" />

        <div className="status-bar">
          <span className="status-bar__time">9:41</span>
          <div className="status-bar__icons" aria-hidden="true">
            <span className="status-bar__pill status-bar__pill--signal" />
            <span className="status-bar__pill status-bar__pill--wifi" />
            <span className="status-bar__battery">
              <span className="status-bar__battery-level" />
            </span>
          </div>
        </div>

        <header className="glass-panel app-header">
          <div className="avatar avatar--large">{contact.initials}</div>

          <div className="header-copy">
            <h1>{contact.name}</h1>
            <p>
              <span className="presence-dot" />
              {isTyping ? 'Typing...' : contact.status}
            </p>
          </div>

          <div className="header-actions">
            <button className="icon-button" type="button" aria-label="Call Amelia">
              <PhoneIcon />
            </button>
            <button
              className="icon-button"
              type="button"
              aria-label="Video call Amelia"
            >
              <VideoIcon />
            </button>
          </div>
        </header>

        <section className="chat-thread" aria-label="Conversation">
          <div className="glass-pill date-pill">Today</div>

          {messages.map((message) => (
            <article
              className={`message-row message-row--${message.sender}`}
              key={message.id}
            >
              {message.sender === 'other' ? (
                <div className="avatar avatar--small">{contact.initials}</div>
              ) : null}

              <div className="message-stack">
                <div className={`message-bubble message-bubble--${message.sender}`}>
                  {message.text}
                </div>
                <span className="message-time">{message.time}</span>
              </div>
            </article>
          ))}

          {isTyping ? (
            <article className="message-row message-row--other message-row--typing">
              <div className="avatar avatar--small">{contact.initials}</div>
              <div className="typing-bubble glass-panel">
                <span className="typing-dot" />
                <span className="typing-dot" />
                <span className="typing-dot" />
              </div>
            </article>
          ) : null}

          <div ref={bottomRef} />
        </section>

        <footer className="composer-wrap">
          <button
            className="glass-circle composer-action"
            type="button"
            aria-label="Open attachments"
            onClick={() => composerRef.current?.focus()}
          >
            <PlusIcon />
          </button>

          <div className="glass-panel composer">
            <textarea
              ref={composerRef}
              className="composer__input"
              name="message"
              placeholder="iMessage"
              rows={1}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault()
                  handleSend()
                }
              }}
            />

            <button
              className="send-button"
              type="button"
              aria-label="Send message"
              disabled={!draft.trim()}
              onClick={handleSend}
            >
              <SendIcon />
            </button>
          </div>
        </footer>
      </main>
    </div>
  )
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6.7 4.9c.4-.5 1.1-.7 1.8-.5l2.1.7c.7.2 1.2.8 1.2 1.6v1.6c0 .6-.3 1.1-.7 1.5l-1 1c1.2 2.2 3 4 5.2 5.2l1-1c.4-.4.9-.7 1.5-.7h1.6c.7 0 1.4.5 1.6 1.2l.7 2.1c.2.7 0 1.4-.5 1.8l-1.4 1.4c-.6.6-1.5.9-2.4.8C11.8 22 2 12.2 2.1 5.9c0-.9.3-1.8.9-2.4l1.4-1.4Z" />
    </svg>
  )
}

function VideoIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 7.8A2.8 2.8 0 0 1 5.8 5h8.4A2.8 2.8 0 0 1 17 7.8V9l3-1.9c.9-.6 2 .1 2 1.1v7.6c0 1-1.1 1.7-2 1.1L17 15v1.2a2.8 2.8 0 0 1-2.8 2.8H5.8A2.8 2.8 0 0 1 3 16.2V7.8Z" />
    </svg>
  )
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 5a1 1 0 0 1 1 1v5h5a1 1 0 1 1 0 2h-5v5a1 1 0 1 1-2 0v-5H6a1 1 0 1 1 0-2h5V6a1 1 0 0 1 1-1Z" />
    </svg>
  )
}

function SendIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M11.3 3.3a1 1 0 0 1 1.8 0l8 17A1 1 0 0 1 20.2 22H16a1 1 0 0 1-.9-.6l-2.6-5.8a1 1 0 0 0-.9-.6H7.8a1 1 0 0 1 0-2h3.8a1 1 0 0 0 .9-.6l2.2-4.9-5.8 5.2a1 1 0 1 1-1.4-1.5l6.1-5.5-2.3-.8a1 1 0 0 1-.6-.6l-.4-1Z" />
    </svg>
  )
}

export default App

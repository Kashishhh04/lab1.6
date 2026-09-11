import { useEffect, useRef, useState } from 'react'
import './ChatWidget.css'

const SESSION_ID_KEY = 'shopper-chat-session-id'

function getOrCreateSessionId() {
  let sessionId = localStorage.getItem(SESSION_ID_KEY)
  if (!sessionId) {
    sessionId = crypto.randomUUID()
    localStorage.setItem(SESSION_ID_KEY, sessionId)
  }
  return sessionId
}

function ChatWidget() {
  const [sessionId] = useState(getOrCreateSessionId)
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hi! Ask me about our products.' },
  ])
  const [inputValue, setInputValue] = useState('')
  const [isSending, setIsSending] = useState(false)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isSending])

  const handleSubmit = async (event) => {
    event.preventDefault()

    const trimmed = inputValue.trim()
    if (!trimmed || isSending) return

    setMessages((prev) => [...prev, { role: 'user', content: trimmed }])
    setInputValue('')
    setIsSending(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, message: trimmed }),
      })

      if (!res.ok) throw new Error(`Request failed with status ${res.status}`)

      const data = await res.json()
      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          isError: true,
          content: "Sorry, that message didn't go through. Please try again.",
        },
      ])
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="chat-widget">
      <div className="chat-widget__messages">
        {messages.map((message, index) => (
          <div
            key={index}
            className={[
              'chat-widget__message',
              `chat-widget__message--${message.role}`,
              message.isError && 'chat-widget__message--error',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {message.content}
          </div>
        ))}
        {isSending && (
          <div className="chat-widget__message chat-widget__message--assistant chat-widget__typing">
            <span className="chat-widget__typing-dot" />
            <span className="chat-widget__typing-dot" />
            <span className="chat-widget__typing-dot" />
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <form className="chat-widget__input-row" onSubmit={handleSubmit}>
        <input
          type="text"
          className="chat-widget__input"
          value={inputValue}
          onChange={(event) => setInputValue(event.target.value)}
          placeholder="Ask about our products..."
          disabled={isSending}
        />
        <button type="submit" className="chat-widget__send" disabled={isSending}>
          Send
        </button>
      </form>
    </div>
  )
}

export default ChatWidget

import { useState, useRef, useEffect } from 'react'

export default function App() {
  const [messages, setMessages] = useState([{ role: 'assistant', content: 'Hello! I\'m your AI assistant powered by Claude. How can I help you today?' }])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [apiKey, setApiKey] = useState('')
  const bottomRef = useRef()

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const sendMessage = async () => {
    if (!input.trim() || !apiKey) return
    const userMsg = { role: 'user', content: input }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({ model: 'claude-opus-4-6', max_tokens: 1024, messages: [...messages.filter(m => m.role !== 'assistant' || messages.indexOf(m) > 0), userMsg] })
      })
      const data = await res.json()
      setMessages(prev => [...prev, { role: 'assistant', content: data.content[0].text }])
    } catch (e) { setMessages(prev => [...prev, { role: 'assistant', content: 'Error: ' + e.message }]) }
    setLoading(false)
  }

  return (
    <div className="chat-container">
      <div className="chat-header">✦ AI Chat Assistant</div>
      {!apiKey && (
        <div style={{ padding: '12px 20px', background: '#1a1a28', borderBottom: '1px solid #2a2a40', display: 'flex', gap: 8 }}>
          <input placeholder="Enter your Anthropic API key..." value={apiKey} onChange={e => setApiKey(e.target.value)} style={{ flex: 1 }} />
        </div>
      )}
      <div className="messages">
        {messages.map((m, i) => <div key={i} className={`message ${m.role}`}>{m.content}</div>)}
        {loading && <div className="message assistant loading">Thinking...</div>}
        <div ref={bottomRef} />
      </div>
      <div className="input-area">
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendMessage()} placeholder="Type a message..." />
        <button onClick={sendMessage} disabled={loading}>Send</button>
      </div>
    </div>
  )
}

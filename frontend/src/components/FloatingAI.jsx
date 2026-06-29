import { useState, useRef, useEffect } from 'react'
import { MessageSquare, X, Send, Bot, Sparkles, User } from 'lucide-react'
import client from '../api/client'
import { useAuthStore } from '../store/authStore'

export default function FloatingAI() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([
    { sender: 'ai', content: 'Hi there! I am your AI Career Mentor. Ask me anything about resume tips, interview prep, skill gaps, or salary negotiation!', timestamp: new Date() }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const chatEndRef = useRef(null)
  
  const token = useAuthStore((state) => state.token)

  // Scroll to bottom on new message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isOpen])

  if (!token) return null; // Only show floating assistant if user is logged in

  const handleSend = async (e) => {
    e.preventDefault()
    if (!input.trim() || loading) return

    const userMsg = { sender: 'user', content: input, timestamp: new Date() }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const history = messages.slice(-6).map(m => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        content: m.content
      }))

      const response = await client.post('/mentor/chat', {
        message: userMsg.content,
        history
      })

      setMessages((prev) => [
        ...prev,
        { sender: 'ai', content: response.data.response, timestamp: new Date() }
      ])
    } catch (err) {
      console.error(err)
      setMessages((prev) => [
        ...prev,
        { sender: 'ai', content: 'Apologies, I encountered an issue connecting to my core knowledge base. Please check back shortly!', timestamp: new Date() }
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* Chat window */}
      {isOpen && (
        <div className="mb-4 w-80 md:w-96 h-[480px] rounded-2xl glass shadow-2xl flex flex-col overflow-hidden border border-brand-primary/20 animate-fade-in">
          {/* Header */}
          <div className="bg-gradient-to-r from-brand-primary to-brand-secondary p-4 flex items-center justify-between text-white">
            <div className="flex items-center space-x-2">
              <Bot className="w-5 h-5" />
              <div>
                <h3 className="font-semibold text-sm font-poppins flex items-center">
                  AI Career Coach <Sparkles className="w-3.5 h-3.5 ml-1 text-brand-accent animate-pulse" />
                </h3>
                <span className="text-[10px] text-white/80">Online & ready to advise</span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-full hover:bg-white/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[var(--theme-bg-secondary)]/20">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex items-start space-x-2 ${
                  m.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                }`}
              >
                <div
                  className={`p-2 rounded-lg ${
                    m.sender === 'user'
                      ? 'bg-brand-primary'
                      : 'glass border border-[var(--theme-glass-border)]'
                  }`}
                >
                  {m.sender === 'user' ? (
                    <User className="w-4 h-4 text-white" />
                  ) : (
                    <Bot className="w-4 h-4 text-brand-accent" />
                  )}
                </div>
                <div
                  className={`p-3 rounded-2xl max-w-[75%] text-sm leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-brand-primary text-white rounded-tr-none'
                      : 'bg-[var(--theme-surface)] text-[var(--theme-text-secondary)] border border-[var(--theme-border)] rounded-tl-none'
                  }`}
                >
                  <p>{m.content}</p>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex items-start space-x-2">
                <div className="p-2 rounded-lg glass border border-[var(--theme-glass-border)]">
                  <Bot className="w-4 h-4 text-brand-accent animate-pulse" />
                </div>
                <div className="p-3 rounded-2xl bg-[var(--theme-surface)] text-[var(--theme-text-secondary)] border border-[var(--theme-border)] rounded-tl-none">
                  <div className="flex space-x-1">
                    <span className="w-2 h-2 bg-brand-primary rounded-full animate-bounce" />
                    <span className="w-2 h-2 bg-brand-secondary rounded-full animate-bounce [animation-delay:0.2s]" />
                    <span className="w-2 h-2 bg-brand-accent rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input Form */}
          <form onSubmit={handleSend} className="p-3 bg-[var(--theme-bg)] border-t border-[var(--theme-border)] flex space-x-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything..."
              className="flex-1 bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-xl px-4 py-2 text-sm text-[var(--theme-text-primary)] focus:outline-none focus:border-brand-primary transition-colors"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="bg-brand-primary hover:bg-brand-secondary text-white p-2 rounded-xl transition-colors disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-gradient-to-r from-brand-primary to-brand-secondary hover:from-brand-secondary hover:to-brand-primary text-white p-4 rounded-full shadow-lg cursor-pointer transition-all duration-300 hover:scale-110 flex items-center justify-center border border-white/10 glow-card"
      >
        {isOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
      </button>
    </div>
  )
}

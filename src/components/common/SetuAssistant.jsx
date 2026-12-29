import React, { useEffect, useRef, useState } from 'react'
import { MessageCircle, Send, Sparkles, X } from 'lucide-react'
import { assistantService } from '../../services/assistantService'

const welcome = {
  role: 'assistant',
  content: "Hi, I'm Setu. I can help you use CivicFix or write a clear issue report. Please don't share passwords or private information.",
}

export default function SetuAssistant() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([welcome])
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const messageList = useRef(null)
  const input = useRef(null)

  useEffect(() => {
    if (open) {
      messageList.current?.scrollTo({ top: messageList.current.scrollHeight, behavior: 'smooth' })
      input.current?.focus()
    }
  }, [open, messages, sending])

  async function sendMessage(event) {
    event.preventDefault()
    const content = text.trim()
    if (!content || sending) return
    const nextMessages = [...messages, { role: 'user', content }]
    setMessages(nextMessages)
    setText('')
    setError('')
    setSending(true)
    try {
      const result = await assistantService.chat(nextMessages.filter((message) => message !== welcome).slice(-12))
      setMessages((current) => [...current, { role: 'assistant', content: result.reply }])
    } catch (requestError) {
      setError(requestError.message || 'Setu could not reply. Please try again.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-[70]">
      {open && (
        <section aria-label="Setu assistant" className="mb-3 flex h-[min(34rem,calc(100vh-6rem))] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:w-96 dark:border-slate-700 dark:bg-slate-900">
          <header className="flex items-center justify-between bg-civic-600 px-4 py-3 text-white">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15"><Sparkles className="h-5 w-5" /></span>
              <div><h2 className="text-sm font-semibold">Setu</h2><p className="text-xs text-white/80">CivicFix assistant</p></div>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close Setu" className="rounded-lg p-2 hover:bg-white/15"><X className="h-4 w-4" /></button>
          </header>

          <div ref={messageList} aria-live="polite" className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-3 dark:bg-slate-950">
            {messages.map((message, index) => (
              <div key={`${index}-${message.role}`} className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm ${message.role === 'user' ? 'ml-auto rounded-br-sm bg-civic-600 text-white' : 'rounded-bl-sm border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'}`}>
                {message.content}
              </div>
            ))}
            {sending && <div className="w-fit rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-3 py-2 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">Setu is thinking…</div>}
            {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
          </div>

          <form onSubmit={sendMessage} className="flex items-end gap-2 border-t border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
            <textarea ref={input} value={text} onChange={(event) => setText(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendMessage(event) } }} maxLength={1200} rows={2} placeholder="Ask Setu…" aria-label="Message Setu" className="max-h-24 min-h-11 flex-1 resize-none rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-civic-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white" />
            <button type="submit" disabled={!text.trim() || sending} aria-label="Send message" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-civic-600 text-white hover:bg-civic-700 disabled:cursor-not-allowed disabled:opacity-50"><Send className="h-4 w-4" /></button>
          </form>
          <p className="border-t border-slate-100 px-3 py-1.5 text-center text-[10px] text-slate-400 dark:border-slate-800">Setu can make mistakes. It cannot file or track reports.</p>
        </section>
      )}
      <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-label={open ? 'Close Setu assistant' : 'Open Setu assistant'} className="ml-auto flex h-14 w-14 items-center justify-center rounded-full bg-civic-600 text-white shadow-lg transition hover:scale-105 hover:bg-civic-700">
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>
    </div>
  )
}

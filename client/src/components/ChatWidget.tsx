import { useEffect, useRef, useState, type FormEvent } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Link } from 'react-router-dom';
import { Loader2, MessageCircle, Send, X } from 'lucide-react';
import { api } from '../services/api';
import type { ChatAction, ChatTurn } from '../types';

interface Msg extends ChatTurn { actions?: ChatAction[]; error?: boolean }

export function ChatWidget() {
  const [config, setConfig] = useState<{ enabled: boolean; welcomeMessage: string } | null>(null);
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => { api.chatConfig().then(setConfig).catch(() => setConfig({ enabled: false, welcomeMessage: '' })); }, []);
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [msgs, busy, open]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  if (!config?.enabled) return null;

  async function send(e: FormEvent) {
    e.preventDefault();
    const content = text.trim();
    if (!content || busy) return;
    const next: Msg[] = [...msgs, { role: 'user', content }];
    setMsgs(next);
    setText('');
    setBusy(true);
    try {
      const history = next.filter((m) => !m.error).slice(-10).map(({ role, content }) => ({ role, content }));
      const res = await api.chat(history);
      setMsgs([...next, { role: 'assistant', content: res.reply, actions: res.actions }]);
    } catch (err) {
      setMsgs([...next, { role: 'assistant', error: true, content: (err as Error).message || 'Sorry, something went wrong. Please try again, or use the contact page.' }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {!open && (
        <button onClick={() => setOpen(true)} className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-accent px-5 py-3 font-semibold text-ink shadow-lg hover:bg-[#f2b92e]" aria-label="Open chat assistant">
          <MessageCircle className="h-5 w-5" aria-hidden /> Ask us
        </button>
      )}
      {open && (
        <section role="dialog" aria-label="Chat assistant" className="fixed inset-x-0 bottom-0 z-50 flex h-[min(85dvh,44rem)] flex-col border border-line bg-panel pb-[env(safe-area-inset-bottom)] shadow-2xl sm:inset-x-auto sm:bottom-5 sm:right-5 sm:h-[34rem] sm:w-96 sm:rounded-lg">
          <header className="flex items-center justify-between border-b border-line px-4 py-3">
            <div>
              <h2 className="text-lg leading-tight">Jakababa assistant</h2>
              <p className="text-xs text-muted">Automated help — a person confirms all bookings</p>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close chat" className="rounded p-1 text-muted hover:text-fg"><X className="h-5 w-5" /></button>
          </header>
          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm" aria-live="polite">
            <div className="max-w-[85%] rounded-lg bg-panel-2 px-3 py-2 leading-relaxed">{config.welcomeMessage}</div>
            {msgs.map((m, i) => (
              <div key={i} className={m.role === 'user' ? 'flex justify-end' : ''}>
                <div className={`max-w-[85%] rounded-lg px-3 py-2 leading-relaxed [&_p]:mb-2 [&_p:last-child]:mb-0 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:mb-1 [&_strong]:font-bold [&_a]:break-words ${m.role === 'user' ? 'bg-accent text-ink' : m.error ? 'border border-danger/50 bg-danger/10 text-danger' : 'bg-panel-2'}`}>
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      a: ({ ...props }) => (
                        <a {...props} className="text-accent underline underline-offset-2 hover:opacity-80" />
                      ),
                    }}
                  >
                    {m.content}
                  </ReactMarkdown>
                  {m.actions && m.actions.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {m.actions.map((a) => (
                        <Link key={a.to} to={a.to} onClick={() => setOpen(false)} className="rounded-full border border-accent/60 px-3 py-1 text-xs font-semibold text-accent hover:bg-accent/10">{a.label}</Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {busy && <div className="flex items-center gap-2 text-muted"><Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Typing…</div>}
            <div ref={end} />
          </div>
          <form onSubmit={send} className="flex gap-2 border-t border-line p-3">
            <label htmlFor="chat-input" className="sr-only">Your message</label>
            <input id="chat-input" className="input" value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} placeholder="Ask about services, hours, booking…" autoComplete="off" />
            <button className="btn btn-primary !px-3" disabled={busy || !text.trim()} aria-label="Send message"><Send className="h-4 w-4" /></button>
          </form>
        </section>
      )}
    </>
  );
}

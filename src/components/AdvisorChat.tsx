import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { ArrowUp, SlidersHorizontal, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { requireDb } from "../data/client";
import { postAction, readRows, useRecords } from "../data/platform";
import { useStore, useBusy } from "../data/store";
import { Notice } from "./Layout";

type Turn = {
  id: string;
  thread_id: string | null;
  question: string;
  answer: string | null;
  status: string;
  created_at: string;
  progress_snapshot?: { completedResources: number; submissions: number; verified: number } | null;
};
type Pending = { thread: string; question: string; created_at: string };
const threadKey = (turn: Turn) => turn.thread_id || "legacy";
const personas = [
  { id: "guide", label: "Guide", detail: "Clear next steps" },
  { id: "coach", label: "Coach", detail: "Warm encouragement" },
  { id: "analyst", label: "Analyst", detail: "Reasoned detail" },
] as const;

export function Advisor() {
  const s = useStore();
  const job = useBusy();
  const [thread, setThread] = useState<string | null>(null);
  const [question, setQuestion] = useState("");
  const [withContext, consent] = useState(false);
  const [shareType, setShareType] = useState(false);
  const [persona, setPersona] = useState<"guide" | "coach" | "analyst">("guide");
  const [emojiLimit, setEmojiLimit] = useState(0);
  const [pending, setPending] = useState<Pending | null>(null);
  const [optimistic, setOptimistic] = useState<Turn[]>([]);
  const [storedTurns, setStoredTurns] = useState<Turn[]>([]);
  const historyRef = useRef<HTMLDivElement>(null);
  const chat = useRecords(async () => readRows(await requireDb().from("advisor_turns").select("id,thread_id,question,answer,status,created_at,progress_snapshot").eq("user_id", s.user!.id).order("created_at", { ascending: false }).limit(200)) as Turn[], [s.user?.id]);
  useEffect(() => { if (chat.data) setStoredTurns(chat.data); }, [chat.data]);
  const allTurns = useMemo(() => {
    const saved = new Set(storedTurns.map((turn) => turn.id));
    return [...storedTurns, ...optimistic.filter((turn) => !saved.has(turn.id))].sort((a, b) => a.created_at.localeCompare(b.created_at));
  }, [storedTurns, optimistic]);
  const conversations = useMemo(() => {
    const list = new Map<string, { title: string; last: string }>();
    for (const turn of allTurns) {
      const key = threadKey(turn);
      if (!list.has(key)) list.set(key, { title: turn.question.trim().slice(0, 56) || "Untitled", last: turn.created_at });
      else list.get(key)!.last = turn.created_at;
    }
    if (pending && !list.has(pending.thread)) list.set(pending.thread, { title: "Untitled", last: pending.created_at });
    if (thread && !list.has(thread)) list.set(thread, { title: "Untitled", last: new Date().toISOString() });
    return [...list].sort((a, b) => b[1].last.localeCompare(a[1].last));
  }, [allTurns, pending, thread]);
  const selected = thread ?? (allTurns.length ? threadKey(allTurns[allTurns.length - 1]) : null);
  const turns = allTurns.filter((turn) => threadKey(turn) === selected);
  const currentTitle = conversations.find(([key]) => key === selected)?.[1].title || "Untitled";
  useEffect(() => {
    const view = historyRef.current;
    if (!view) return;
    requestAnimationFrame(() => { view.scrollTop = view.scrollHeight; });
  }, [selected, turns.length, pending, optimistic.length]);
  const prompts = s.workspace === "student"
    ? ["Bagaimana cara melihat tugas saya?", "Di mana saya bisa membaca masukan dosen?", "Bagaimana cara mengirim bukti tugas?"]
    : s.workspace === "campus"
      ? ["Bagaimana cara memantau progres kelas?", "Di mana saya bisa meninjau rekomendasi mahasiswa?", "Bagaimana cara meminta revisi tugas?"]
      : ["Bagaimana cara menerbitkan kebutuhan industri?", "Di mana saya bisa memperbarui profil organisasi?", "Bagaimana cara melihat tanggapan kampus?"];
  const startNew = () => { setThread(crypto.randomUUID()); setQuestion(""); consent(false); setShareType(false); };
  const send = async (event: FormEvent) => {
    event.preventDefault();
    const text = question.trim();
    if (!text || job.busy) return;
    const id = selected || crypto.randomUUID();
    const created_at = new Date().toISOString();
    setThread(id);
    setQuestion("");
    setPending({ thread: id, question: text, created_at });
    await job.run(async () => {
      try {
        const result = await postAction<{ id: string; answer: string }>("advisor", { question: text, thread: id === "legacy" ? null : id, includeContext: withContext, shareType: withContext && shareType, style: persona, emojiLimit });
        setOptimistic((previous) => [...previous, { id: result.id, thread_id: id === "legacy" ? null : id, question: text, answer: result.answer, status: "complete", created_at }]);
        consent(false);
        setShareType(false);
        chat.reload();
      } catch (error) {
        setQuestion(text);
        throw error;
      } finally {
        setPending(null);
      }
    });
  };
  let previousHour = -1;
  return <section className="chat-room chat-layout" aria-label="CHAMPUS AI conversation">
    <aside className="chat-sidebar" aria-label="Conversation history">
      <div className="chat-sidebar-top"><strong>Conversations</strong><button type="button" onClick={startNew} disabled={job.busy}>＋ New chat</button></div>
      {conversations.length > 0 ? <div className="chat-thread-list"><small>Recent</small>{conversations.map(([key, item]) => <button key={key} type="button" className={selected === key ? "active" : ""} aria-current={selected === key ? "page" : undefined} onClick={() => setThread(key)} title={item.title}>{item.title}</button>)}</div> : <p className="chat-sidebar-empty">Your first chat will appear here.</p>}
    </aside>
    <div className="chat-main">
      <header className="chat-main-header"><div><span className="overline">CHAMPUS AI · {s.workspace}</span><strong>{currentTitle}</strong></div><span className="chat-main-persona">{personas.find((item) => item.id === persona)?.label}</span></header>
      <div className="advisor-history" ref={historyRef} aria-label="Private conversation">
        {!chat.data && !storedTurns.length && chat.error && <Notice>{chat.error} <button type="button" onClick={chat.reload}>Try again</button></Notice>}
        {!turns.length && !pending && <div className="chat-empty"><Sparkles size={27} /><h1>What would you like to work on?</h1><p>{s.workspace === "student" ? "Ask about your learning plan, submissions and feedback." : s.workspace === "campus" ? "Ask about course practice, class progress and evidence review." : "Ask about publishing needs, proposing projects and campus responses."}</p><div className="chat-prompt-list">{prompts.map((prompt) => <button key={prompt} type="button" onClick={() => setQuestion(prompt)}>{prompt}</button>)}</div></div>}
        {turns.map((turn) => {
          const hour = Math.floor(new Date(turn.created_at).getTime() / 3600000);
          const showTime = hour !== previousHour;
          previousHour = hour;
          return <div className="chat-turn" key={turn.id}>
            {showTime && <time className="chat-time" dateTime={turn.created_at}>{new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(turn.created_at))}</time>}
            <div className="chat-user"><p>{turn.question}</p></div>
            <div className="chat-assistant"><strong>CHAMPUS AI</strong><p>{turn.answer?.replace(/[*`]/g, "") || (turn.status === "failed" ? "A response was unavailable." : "No completed reply yet.")}</p>{turn.progress_snapshot && <small>At this recommendation · {turn.progress_snapshot.completedResources} resources completed · {turn.progress_snapshot.submissions} evidence submissions · {turn.progress_snapshot.verified} verified</small>}{s.workspace === "student" && turn.answer && <Link to={`/guidance?turn=${turn.id}`}>Prepare for lecturer review</Link>}</div>
          </div>;
        })}
        {pending && pending.thread === selected && <div className="chat-turn"><div className="chat-user"><p>{pending.question}</p></div><div className="chat-assistant chat-thinking" role="status"><strong>CHAMPUS AI</strong><p>Thinking<span aria-hidden="true"><i /><i /><i /></span></p></div></div>}
      </div>
      <div className="chat-bottom"><p className="chat-disclaimer">CHAMPUS AI can make mistakes. Check important information.</p>
        <form className="panel form chat-composer" onSubmit={send} aria-busy={job.busy}>
          <label><span className="sr-only">Message</span><textarea rows={1} placeholder="Message CHAMPUS AI…" required maxLength={2500} value={question} onChange={(event) => setQuestion(event.target.value)} onKeyDown={(event) => { if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return; event.preventDefault(); if (!job.busy && question.trim()) event.currentTarget.form?.requestSubmit(); }} /></label>
          <div className="chat-toolbar"><details><summary><SlidersHorizontal size={17} aria-hidden="true" /> Sharing preferences</summary><div className="chat-sharing-settings"><label className="check-line"><input type="checkbox" checked={withContext} onChange={(event) => { consent(event.target.checked); if (!event.target.checked) setShareType(false); }} />{s.workspace === "student" ? "Include my goal, working preference, assigned tasks and recorded progress in this request." : "Include the workplace needs visible to my account."}</label>{s.workspace === "student" && withContext && <label className="check-line"><input type="checkbox" checked={shareType} onChange={(event) => setShareType(event.target.checked)} />Also share my optional self-reported personality type as a reflection prompt.</label>}<small>Gemini receives your question and recent replies that match your sharing choices. Your chat stays private inside CHAMPUS.</small></div></details>
            <div className="chat-style-controls"><label>Style<select aria-label="AI response style" value={persona} onChange={(event) => setPersona(event.target.value as typeof persona)}>{personas.map((item) => <option key={item.id} value={item.id}>{item.label} · {item.detail}</option>)}</select></label><label>Emoji<select aria-label="Maximum emoji per answer" value={emojiLimit} onChange={(event) => setEmojiLimit(Number(event.target.value))}><option value={0}>None</option><option value={1}>Up to 1</option><option value={2}>Up to 2</option></select></label></div>
            <button type="submit" className="btn primary chat-send" aria-label="Send message" disabled={job.busy || !question.trim()}><ArrowUp size={20} aria-hidden="true" /></button>
          </div>
          {job.message && <Notice>{job.message}</Notice>}
        </form>
      </div>
    </div>
  </section>;
}

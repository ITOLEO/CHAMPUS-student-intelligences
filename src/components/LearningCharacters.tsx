import { useEffect, useState, type CSSProperties } from "react";
import { Link, useNavigate } from "react-router-dom";
import { check, requireDb } from "../data/client";
import { useRecords, readRows } from "../data/platform";
import { useBusy, useStore } from "../data/store";
import { Notice } from "./Layout";

type Animal = { name: string; icon: string; nickname: string; color: string; poem: string };
export const animals: Animal[] = [
  { name: "Rabbit", icon: "🐇", nickname: "The Quick Starter", color: "#ee7b68", poem: "You are the first footstep on an unmarked path. Curiosity sends you forward before the map is finished, and each attempt teaches your hands what a plan could not. Your gift is beginning; when the world runs fast around you, pause long enough to notice the small detail that deserves to travel with you." },
  { name: "Owl", icon: "🦉", nickname: "The Thoughtful Planner", color: "#7066cb", poem: "You gather quiet clues while others hurry past. In your mind, scattered ideas find a place and a pattern, like stars becoming a constellation. Your careful preparation gives others a steady light; remember that a first imperfect step can reveal what even the clearest plan cannot." },
  { name: "Fox", icon: "🦊", nickname: "The Adaptive Solver", color: "#e99345", poem: "You see a doorway where others see a wall. When a path bends, your imagination bends with it, finding another way through. Your resourcefulness turns surprise into possibility; keep one purpose in sight so every clever detour still leads somewhere meaningful." },
  { name: "Dolphin", icon: "🐬", nickname: "The Social Spark", color: "#39a9cc", poem: "Your thoughts come alive in the current between people. A question becomes a conversation, and a conversation becomes a new idea no one could have made alone. Your warmth draws voices together; give those bright exchanges a clear next step so they can reach the shore." },
  { name: "Turtle", icon: "🐢", nickname: "The Steady Builder", color: "#65a46d", poem: "You know that lasting skill grows one patient day at a time. Where others chase speed, you give your work roots, returning with care until small efforts become something strong. Trust your pace, and let an occasional new path remind you how far your steady steps can go." },
  { name: "Eagle", icon: "🦅", nickname: "The Big Picture Seeker", color: "#4c80c3", poem: "You lift your gaze beyond today's task and find the horizon it belongs to. You connect a small lesson to a larger dream, helping others remember why their work matters. Your vision is a compass; pair it with one grounded action today, and the distant view will begin to feel near." },
  { name: "Bee", icon: "🐝", nickname: "The Team Builder", color: "#d5a133", poem: "You hear the rhythm of a group and know where your effort can help it grow. You carry ideas between people and turn shared intention into useful work. Your generosity makes room for others to thrive; protect a little time for your own learning, too." },
  { name: "Cat", icon: "🐈", nickname: "The Independent Curator", color: "#a674b5", poem: "You follow a quiet thread of curiosity until it opens into a world of your own. Space to think lets you choose with care and notice what truly holds your attention. Your independence gives your work a distinct voice; invite someone in early enough to let that voice be heard." },
  { name: "Elephant", icon: "🐘", nickname: "The Reliable Guide", color: "#8b9aa7", poem: "You carry yesterday's lessons gently into today's work. People find calm beside you because you remember what matters and make room for their questions. Your steadiness can guide a whole group through uncertainty; leave space for your own questions and dreams along the way." },
  { name: "Octopus", icon: "🐙", nickname: "The Versatile Maker", color: "#bc6ca6", poem: "Your mind reaches in many directions, joining ideas that rarely meet. A skill from one world becomes the answer to a puzzle in another, and your curiosity keeps making new connections. Choose one creation to bring fully to life, so others can see the wonder you already see." },
];

type CharacterRecord = { started_at: string | null; completed_at: string | null; character_name: string | null };
function useCharacter() {
  const { user } = useStore();
  return useRecords(async () => ({ record: readRows(await requireDb().from("learning_character_results").select("started_at,completed_at,character_name").eq("user_id", user!.id).maybeSingle()) as CharacterRecord | null }), [user?.id]);
}
function CharacterArt({ animal }: { animal: Animal }) {
  return <div className="character-art" role="img" aria-label={`${animal.name} illustration`}>{animal.icon}</div>;
}
export function LearningCharacters() {
  const record = useCharacter();
  const animal = animals.find((item) => item.name === record.data?.record?.character_name);
  return <section className="learning-characters panel" aria-labelledby="character-heading" style={{ "--animal-color": animal?.color || "var(--indigo)" } as CSSProperties}>
    <div className="character-main">
      {record.data === null && !record.error ? <p>Loading your learning character…</p> : record.error ? <Notice>Your character could not load. Apply the latest database migration, then <button type="button" onClick={record.reload}>retry</button>.</Notice> : animal ? <>
        <CharacterArt animal={animal} />
        <p className="overline">Your learning character</p>
        <h2 id="character-heading">{animal.name}</h2>
        <strong className="character-nickname">{animal.nickname}</strong>
        <p className="character-poem">{animal.poem}</p>
      </> : <>
        <div className="character-empty-art" aria-hidden="true">?</div>
        <p className="overline">Your learning character</p>
        <h2 id="character-heading">A story waiting to begin</h2>
        <p className="character-poem">Your character will appear here when you finish the learning personality test. Take your time with each answer; the test gives you up to 30 minutes.</p>
      </>}
    </div>
    <div className="character-actions">
      <Link className="btn primary" to="/character-test">{animal ? "Retake the test" : "Start the 30-minute test"}</Link>
      <Link className="btn secondary" to="/characters">Explore all characters</Link>
    </div>
  </section>;
}

export function CharacterCatalogue() {
  const record = useCharacter();
  return <section className="character-page">
    <p className="overline">CHAMPUS learning characters</p>
    <h1 className="page-title">Ten ways to grow</h1>
    <p className="lede">Every character has a different way of approaching learning. Explore their stories, then return to your own.</p>
    {record.data?.record?.character_name && <p className="character-current">Your character: <strong>{record.data.record!.character_name}</strong></p>}
    <div className="character-catalogue">{animals.map((animal) => <article key={animal.name} className="panel character-catalogue-card" style={{ "--animal-color": animal.color } as CSSProperties}><CharacterArt animal={animal} /><div><h2>{animal.name}</h2><strong>{animal.nickname}</strong><p>{animal.poem}</p></div></article>)}</div>
    <div className="character-page-actions"><Link className="btn primary" to="/character-test">{record.data?.record?.character_name ? "Retake the test" : "Take the 30-minute test"}</Link><Link className="btn secondary" to="/overview">Back to overview</Link></div>
  </section>;
}

const questions = [
  "I enjoy testing an unfamiliar approach.", "I prefer familiar methods over experimenting.",
  "I plan the steps before I start a task.", "I usually begin without a plan.",
  "Discussing ideas helps me learn.", "I prefer to solve problems alone.",
  "I like to start quickly and learn as I go.", "I usually wait before taking a first step.",
  "I review what worked after finishing.", "I move on without looking back at my process.",
];
const duration = 30 * 60 * 1000;
export function CharacterTest() {
  const record = useCharacter();
  const navigate = useNavigate();
  const job = useBusy();
  const [answers, setAnswers] = useState<number[]>(Array(questions.length).fill(0));
  const [started, setStarted] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now());
  useEffect(() => { if (record.data) { const result = record.data.record; setStarted(result?.started_at && (!result.completed_at || result.started_at > result.completed_at) ? result.started_at : null); } }, [record.data]);
  useEffect(() => { if (!started) return; const interval = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(interval); }, [started]);
  const remaining = started ? Math.max(0, duration - (now - new Date(started).getTime())) : duration;
  const expired = Boolean(started) && remaining === 0;
  const begin = () => job.run(async () => { const date = check(await requireDb().rpc("start_learning_character_test")) as string; setStarted(date); setAnswers(Array(questions.length).fill(0)); setNow(Date.now()); record.reload(); });
  const finish = () => job.run(async () => { check(await requireDb().rpc("finish_learning_character_test", { responses: answers })); record.reload(); navigate("/overview"); });
  const mins = String(Math.floor(remaining / 60000)).padStart(2, "0");
  const secs = String(Math.floor((remaining % 60000) / 1000)).padStart(2, "0");
  return <section className="character-test-page panel">
    <p className="overline">Learning character test</p><h1 className="page-title">Discover your learning character</h1>
    <p className="lede">Answer ten questions about how you learn. You have 30 minutes from the moment you begin. Your result stays on your overview until you choose to retake this test.</p>
    {record.data?.record?.character_name && <p className="character-current">Current character: <strong>{record.data.record!.character_name}</strong>. Starting a retest keeps this result until a new test is completed.</p>}
    {job.message && <Notice>{job.message}</Notice>}
    {!started || expired ? <div className="character-test-start"><p>{expired ? "Time is up. You can start a fresh test." : "Find a quiet moment and answer honestly."}</p><button className="btn primary" type="button" disabled={job.busy} onClick={begin}>{expired ? "Start again" : record.data?.record?.character_name ? "Begin retest" : "Begin test"}</button><Link className="btn secondary" to="/characters">View all characters</Link></div> : <>
      <p className="character-timer" role="timer">Time remaining: <strong>{mins}:{secs}</strong></p>
      <div className="character-questions">{questions.map((question, index) => <fieldset key={question}><legend>{index + 1}. {question}</legend><div className="character-answer-options">{[1, 2, 3, 4, 5].map((value) => <label key={value}><input type="radio" name={`character-answer-${index}`} checked={answers[index] === value} onChange={() => setAnswers((old) => old.map((answer, i) => i === index ? value : answer))} /><span>{value}</span></label>)}</div></fieldset>)}</div>
      <p className="character-scale">1 = strongly disagree · 5 = strongly agree</p>
      <button className="btn primary" type="button" disabled={job.busy || answers.some((answer) => answer === 0)} onClick={finish}>See my character</button>
    </>}
  </section>;
}

import { useEffect, useRef, useState } from "react";
import { Clock3, Pause, Play, RotateCcw } from "lucide-react";

export function StudyTimer() {
  const [minutes, setMinutes] = useState(25);
  const [remaining, setRemaining] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const deadline = useRef(0);
  useEffect(() => {
    if (!running) return;
    const tick = () => {
      const next = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000));
      setRemaining(next);
      if (next === 0) setRunning(false);
    };
    tick();
    const interval = window.setInterval(tick, 250);
    return () => window.clearInterval(interval);
  }, [running]);
  const start = () => {
    const seconds = remaining || minutes * 60;
    setRemaining(seconds);
    deadline.current = Date.now() + seconds * 1000;
    setRunning(true);
  };
  const pause = () => {
    setRemaining(Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000)));
    setRunning(false);
  };
  const reset = () => { setRunning(false); setRemaining(minutes * 60); };
  return <section className="study-timer panel" aria-label="Study timer">
    <div className="study-timer-heading"><span className="study-timer-icon"><Clock3 size={22} /></span><div><h2>Study timer</h2><p>Focus on one study session</p></div></div>
    <div className="study-timer-presets" role="group" aria-label="Timer duration">
      {[15, 25, 45, 60].map((choice) => <button type="button" key={choice} aria-pressed={minutes === choice} onClick={() => { setMinutes(choice); setRemaining(choice * 60); setRunning(false); }}>{choice} min</button>)}
    </div>
    <strong className="study-timer-time" role="timer">{String(Math.floor(remaining / 60)).padStart(2, "0")}:{String(remaining % 60).padStart(2, "0")}</strong>
    {remaining === 0 && <p className="study-timer-finished" role="status">Session complete</p>}
    <div className="study-timer-actions"><button type="button" onClick={running ? pause : start}>{running ? <><Pause size={17} /> Pause</> : <><Play size={17} /> {remaining === minutes * 60 || !remaining ? "Start" : "Continue"}</>}</button><button type="button" onClick={reset}><RotateCcw size={16} /> Reset</button></div>
  </section>;
}

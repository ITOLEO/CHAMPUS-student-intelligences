import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Music2, Pause, Play, SkipBack, SkipForward, Volume1, Volume2 } from "lucide-react";

function timeLabel(seconds: number) {
  if (!Number.isFinite(seconds)) return "0:00";
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

export function StudyAudioPlayer() {
  const audio = useRef<HTMLAudioElement>(null);
  const [source, setSource] = useState("");
  const [title, setTitle] = useState("");
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(50);

  useEffect(() => () => { if (source) URL.revokeObjectURL(source); }, [source]);
  useEffect(() => { if (audio.current) audio.current.volume = volume / 100; }, [volume]);

  const loadFile = (file?: File) => {
    if (!file || !file.type.startsWith("audio/")) return;
    audio.current?.pause();
    setPlaying(false);
    setPosition(0);
    setDuration(0);
    setTitle(file.name.replace(/\.[^.]+$/, ""));
    setSource(URL.createObjectURL(file));
  };
  const toggle = async () => {
    if (!audio.current || !source) return;
    if (audio.current.paused) {
      try { await audio.current.play(); } catch { setPlaying(false); }
    } else audio.current.pause();
  };
  const skip = (seconds: number) => {
    if (audio.current) audio.current.currentTime = Math.max(0, Math.min(duration, audio.current.currentTime + seconds));
  };

  return <section className="study-player panel" aria-label="Study audio player">
    <div className="study-player-art"><Music2 size={44} aria-hidden="true" /></div>
    <div className="study-player-body">
      <div className="study-player-title"><div><h2>{title || "Study audio"}</h2><p>{source ? "Your audio file" : "Choose an audio file to play"}</p></div>
        <label className="study-player-upload">Choose audio<input type="file" accept="audio/*" onChange={(event) => loadFile(event.target.files?.[0])} /></label>
      </div>
      <audio ref={audio} src={source || undefined} preload="metadata" onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)} onTimeUpdate={(event) => setPosition(event.currentTarget.currentTime)} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
      <label className="study-player-seek"><span className="sr-only">Playback position</span><input type="range" min="0" max={duration || 1} step="0.1" value={position} disabled={!source || !duration} onChange={(event) => { if (audio.current) audio.current.currentTime = Number(event.target.value); setPosition(Number(event.target.value)); }} style={{ "--range-fill": `${duration ? (position / duration) * 100 : 0}%` } as CSSProperties} /></label>
      <div className="study-player-times"><span>{timeLabel(position)}</span><span>-{timeLabel(Math.max(0, duration - position))}</span></div>
      <div className="study-player-controls">
        <div className="study-player-transport"><button type="button" disabled={!source} onClick={() => skip(-10)} aria-label="Back 10 seconds"><SkipBack size={20} /></button><button type="button" className="study-player-play" disabled={!source} onClick={toggle} aria-label={playing ? "Pause" : "Play"}>{playing ? <Pause size={21} /> : <Play size={21} />}</button><button type="button" disabled={!source} onClick={() => skip(10)} aria-label="Forward 10 seconds"><SkipForward size={20} /></button></div>
        <label className="study-player-volume"><Volume1 size={20} aria-hidden="true" /><span className="sr-only">Volume</span><input type="range" min="0" max="100" step="1" value={volume} onChange={(event) => setVolume(Number(event.target.value))} style={{ "--range-fill": `${volume}%` } as CSSProperties} /><Volume2 size={20} aria-hidden="true" /><output>{volume}%</output></label>
      </div>
    </div>
  </section>;
}

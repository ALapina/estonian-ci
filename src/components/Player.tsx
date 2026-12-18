// The predecessor's audio player (DESIGN.md 5 item 2, 8): play/pause, 5-second skips, a seek bar and a
// YouTube-style speed menu. The speed is shared by every player and saved in the event log.
// Only one player on the page plays at a time.
import { useEffect, useRef, useState } from 'preact/hooks';
import { tr, ui, type Lang } from '../lib/i18n';
import { record, SPEEDS, subscribe, summarise } from '../lib/state';
import { useLang } from './T';

interface Props {
  src: string;
}

const PLAY_EVENT = 'player-play';
const SKIP = 5;

const clock = (s: number) => {
  if (!Number.isFinite(s)) return '0:00';
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
};
export const speedLabel = (lang: Lang, s: number) => (s === 1 ? tr(lang, ui.normal) : `${s}×`);

export default function Player({ src }: Props) {
  const lang = useLang();
  const audio = useRef<HTMLAudioElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeedState] = useState(1);
  const [menuOpen, setMenuOpen] = useState(false);

  // Loading a file resets playbackRate to defaultPlaybackRate, so both are set (DESIGN.md 6).
  const applySpeed = (s: number) => {
    setSpeedState(s);
    if (audio.current) {
      audio.current.defaultPlaybackRate = s;
      audio.current.playbackRate = s;
    }
  };

  useEffect(() => {
    // Metadata may load before hydration, so its event is missed: read what is already there.
    const a = audio.current;
    if (a && Number.isFinite(a.duration)) setDuration(a.duration);
    applySpeed(summarise().speed);
    const unsub = subscribe(() => applySpeed(summarise().speed));
    const onOtherPlay = (e: Event) => {
      if ((e as CustomEvent).detail !== audio.current) audio.current?.pause();
    };
    window.addEventListener(PLAY_EVENT, onOtherPlay);
    return () => {
      unsub();
      window.removeEventListener(PLAY_EVENT, onOtherPlay);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !menuRef.current?.contains(e.target as Node))
        setMenuOpen(false);
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', close);
    };
  }, [menuOpen]);

  const toggle = () => {
    const a = audio.current;
    if (!a) return;
    if (a.paused) void a.play();
    else a.pause();
  };
  const skip = (delta: number) => {
    const a = audio.current;
    if (a) a.currentTime = Math.min(Math.max(0, a.currentTime + delta), a.duration || 0);
  };
  const pick = (s: number) => {
    applySpeed(s);
    if (s !== summarise().speed) record({ type: 'speed', speed: s });
    setMenuOpen(false);
  };

  return (
    <div class="ap" role="group" aria-label={tr(lang, ui.audio)}>
      <audio
        ref={audio}
        src={src}
        preload="metadata"
        onPlay={(e) => {
          setPlaying(true);
          window.dispatchEvent(new CustomEvent(PLAY_EVENT, { detail: e.currentTarget }));
        }}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          setDuration(e.currentTarget.duration);
          applySpeed(speed);
        }}
        onDurationChange={(e) => setDuration(e.currentTarget.duration)}
      />
      <button type="button" class="ap-btn ap-play" onClick={toggle} aria-label={tr(lang, playing ? ui.pause : ui.play)}>
        {playing ? '❚❚' : '▶'}
      </button>
      <button type="button" class="ap-btn" onClick={() => skip(-SKIP)} aria-label={tr(lang, ui.back, SKIP)}>
        −{SKIP}
      </button>
      <button type="button" class="ap-btn" onClick={() => skip(SKIP)} aria-label={tr(lang, ui.forward, SKIP)}>
        +{SKIP}
      </button>
      <span class="ap-time">{clock(time)}</span>
      <input
        class="ap-seek"
        type="range"
        min={0}
        max={duration || 0}
        step={0.1}
        value={time}
        aria-label={tr(lang, ui.position)}
        onInput={(e) => {
          const a = audio.current;
          if (a) a.currentTime = Number(e.currentTarget.value);
        }}
      />
      <span class="ap-time">{clock(duration)}</span>
      <div class="ap-speed" ref={menuRef}>
        <button
          type="button"
          class="ap-btn ap-speed-btn"
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          aria-label={`${tr(lang, ui.speed)}: ${speedLabel(lang, speed)}`}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {speed}×
        </button>
        {menuOpen && (
          <ul class="ap-menu" role="menu" aria-label={tr(lang, ui.speed)}>
            {SPEEDS.map((s) => (
              <li role="none">
                <button type="button" role="menuitemradio" aria-checked={s === speed} onClick={() => pick(s)}>
                  {speedLabel(lang, s)}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

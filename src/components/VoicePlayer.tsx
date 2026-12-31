import { useRef, useState } from 'react'
import { formatDuration } from './format'

interface Props {
  duration: number
  peaks: number[]
  getUrl: () => Promise<string | null>
}

/** Přehrávač s průběhem hlasitosti. Ťuknutím do průběhu se v hlasovce skočí jinam. */
export function VoicePlayer({ duration, peaks, getUrl }: Props) {
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [position, setPosition] = useState(0)
  const [failed, setFailed] = useState(false)

  const ensureSource = async (player: HTMLAudioElement) => {
    if (player.src) return
    const url = await getUrl()
    if (!url) throw new Error('Zvuk chybí')
    player.src = url
  }

  const toggle = async () => {
    const player = audio.current
    if (!player) return
    if (!player.paused) return player.pause()
    try {
      await ensureSource(player)
      await player.play()
    } catch {
      setFailed(true)
    }
  }

  const seek = async (seconds: number) => {
    const player = audio.current
    if (!player) return
    setPosition(seconds)
    await ensureSource(player).then(() => (player.currentTime = seconds), () => setFailed(true))
  }

  if (failed) return <p className="note">Tuhle nahrávku nejde přehrát.</p>
  return (
    <div className="player">
      <button type="button" className="play" onClick={toggle} aria-label={playing ? 'Pozastavit' : 'Přehrát'}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d={playing ? 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z' : 'M8 5v14l11-7z'} />
        </svg>
      </button>
      <div className="wave">
        {peaks.map((peak, index) => (
          <i
            key={index}
            className={(index + 0.5) / peaks.length <= position / duration ? 'played' : undefined}
            style={{ height: `${Math.max(8, peak * 100)}%` }}
          />
        ))}
        <input
          type="range"
          min={0}
          max={duration}
          step={0.1}
          value={position}
          aria-label="Místo v hlasovce"
          onChange={(event) => void seek(Number(event.target.value))}
        />
      </div>
      <span className="time">{formatDuration(playing || position > 0 ? position : duration)}</span>
      <audio
        ref={audio}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(event) => setPosition(event.currentTarget.currentTime)}
        onEnded={() => setPosition(0)}
      />
    </div>
  )
}

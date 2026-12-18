"use client";

import { useEffect, useRef, useState } from "react";
import { Music2, VolumeX } from "lucide-react";

type Voice = { oscillator: OscillatorNode; gain: GainNode };

export function AmbientAudio() {
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<{ context: AudioContext; voices: Voice[]; timer: number } | null>(null);

  function stop() {
    const audio = audioRef.current;
    if (!audio) return;
    window.clearInterval(audio.timer);
    audio.voices.forEach((voice: Voice) => {
      try { voice.oscillator.stop(); } catch { /* already stopped */ }
    });
    void audio.context.close();
    audioRef.current = null;
    setPlaying(false);
  }

  async function start() {
    if (audioRef.current) return;
    const AudioContextConstructor = window.AudioContext;
    if (!AudioContextConstructor) return;

    const context = new AudioContextConstructor();
    const master = context.createGain();
    master.gain.value = 0.045;
    master.connect(context.destination);

    const chords = [
      [261.63, 329.63, 392.0],
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [196.0, 246.94, 293.66],
    ];
    const voices = chords[0].map((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      gain.gain.value = index === 0 ? 0.28 : 0.18;
      oscillator.connect(gain);
      gain.connect(master);
      oscillator.start();
      return { oscillator, gain };
    });

    let chordIndex = 0;
    const timer = window.setInterval(() => {
      chordIndex = (chordIndex + 1) % chords.length;
      const now = context.currentTime;
      voices.forEach((voice, index) => {
        voice.oscillator.frequency.setTargetAtTime(chords[chordIndex][index], now, 1.1);
      });
    }, 4200);

    audioRef.current = { context, voices, timer };
    await context.resume();
    setPlaying(true);
  }

  useEffect(() => () => {
    const audio = audioRef.current;
    if (!audio) return;
    window.clearInterval(audio.timer);
    audio.voices.forEach((voice: Voice) => {
      try { voice.oscillator.stop(); } catch { /* already stopped */ }
    });
    void audio.context.close();
  }, []);

  return (
    <button className="ambient-audio-button" onClick={playing ? stop : start} aria-pressed={playing}>
      {playing ? <VolumeX size={15} /> : <Music2 size={15} />}
      {playing ? "关闭氛围音" : "开启轻柔氛围音"}
    </button>
  );
}

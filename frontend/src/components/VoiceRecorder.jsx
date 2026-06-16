import { useState, useRef, useEffect } from "react";
import { Mic, Square, Play, Pause, Trash2, Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";

/**
 * VoiceRecorder
 * - Records browser audio via MediaRecorder
 * - Animated live waveform while recording (Web Audio analyser)
 * - On stop → uploads to /api/voice/transcribe → returns transcript
 * - Static waveform bars rendered from recorded PCM peaks for playback
 *
 * Props:
 *   value: { audio_data: dataURL, transcript, duration_ms, mime_type } | null
 *   onChange(value) — called with full object after transcription, or null on clear
 */
export default function VoiceRecorder({ value, onChange, readOnly = false }) {
  const [recording, setRecording] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [liveBars, setLiveBars] = useState(Array(40).fill(2));
  const [elapsedMs, setElapsedMs] = useState(0);

  const mediaRecorderRef = useRef(null);
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const rafRef = useRef(null);
  const startedAtRef = useRef(0);
  const elapsedTimerRef = useRef(null);
  const chunksRef = useRef([]);
  const audioRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => () => {
    // cleanup on unmount
    stopRecordingInternals();
  }, []);

  const stopRecordingInternals = () => {
    cancelAnimationFrame(rafRef.current);
    clearInterval(elapsedTimerRef.current);
    if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
      audioCtxRef.current.close().catch(() => {});
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mr = new MediaRecorder(stream, { mimeType: pickMime() });
      mediaRecorderRef.current = mr;
      chunksRef.current = [];
      mr.ondataavailable = (e) => e.data.size && chunksRef.current.push(e.data);
      mr.onstop = handleStop;
      mr.start();
      setRecording(true);
      startedAtRef.current = Date.now();
      setElapsedMs(0);
      elapsedTimerRef.current = setInterval(
        () => setElapsedMs(Date.now() - startedAtRef.current),
        100
      );

      const AC = window.AudioContext || window.webkitAudioContext;
      const ctx = new AC();
      audioCtxRef.current = ctx;
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      analyserRef.current = analyser;

      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        analyser.getByteFrequencyData(data);
        const bins = 40;
        const bucket = Math.floor(data.length / bins);
        const next = [];
        for (let i = 0; i < bins; i++) {
          let sum = 0;
          for (let j = 0; j < bucket; j++) sum += data[i * bucket + j];
          next.push(Math.max(2, Math.min(40, sum / bucket / 6)));
        }
        setLiveBars(next);
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch (err) {
      console.error(err);
      toast.error("Microphone permission denied or unavailable.");
    }
  };

  const stop = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    setRecording(false);
    stopRecordingInternals();
  };

  const handleStop = async () => {
    const blob = new Blob(chunksRef.current, { type: mediaRecorderRef.current?.mimeType || "audio/webm" });
    if (blob.size < 500) {
      toast.error("Recording too short — try again.");
      return;
    }
    setUploading(true);
    try {
      // Build form data
      const fd = new FormData();
      const ext = (blob.type.split("/")[1] || "webm").split(";")[0];
      fd.append("audio", blob, `voice.${ext}`);
      const { data } = await api.post("/voice/transcribe", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // Read blob as base64 to save inside memory
      const audioDataUrl = await blobToDataURL(blob);
      // Compute static peaks for waveform
      const peaks = await extractPeaks(blob, 60);

      onChange({
        audio_data: audioDataUrl,
        transcript: data.transcript || "",
        duration_ms: elapsedMs,
        mime_type: blob.type,
        peaks,
      });
      toast.success(data.transcript ? "Transcribed" : "Saved (no speech detected)");
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.detail || "Transcription failed");
    } finally {
      setUploading(false);
    }
  };

  const clear = () => onChange(null);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (playing) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(() => {});
    }
  };

  // ─── Render ───────────────────────────
  if (value && !recording && !uploading) {
    return <VoicePlayer value={value} audioRef={audioRef} playing={playing} setPlaying={setPlaying} onClear={clear} togglePlay={togglePlay} readOnly={readOnly} />;
  }

  if (readOnly) return null;

  return (
    <div className="border border-white/10 rounded-2xl p-5 bg-[#0A0908]" data-testid="voice-recorder">
      <div className="flex items-center gap-4">
        {!recording && !uploading && (
          <button
            type="button"
            onClick={start}
            data-testid="voice-record-button"
            className="w-12 h-12 rounded-full bg-[#D4AF37] hover:bg-[#F0C74A] text-[#0A0908] flex items-center justify-center glow-gold transition-all"
          >
            <Mic className="w-5 h-5" />
          </button>
        )}
        {recording && (
          <button
            type="button"
            onClick={stop}
            data-testid="voice-stop-button"
            className="w-12 h-12 rounded-full bg-[#B85C38] hover:bg-[#d06b42] text-[#F4F0EB] flex items-center justify-center transition-all animate-pulse"
          >
            <Square className="w-4 h-4 fill-current" />
          </button>
        )}
        {uploading && (
          <div className="w-12 h-12 rounded-full bg-[#141311] border border-[#D4AF37]/30 flex items-center justify-center">
            <Loader2 className="w-5 h-5 text-[#D4AF37] animate-spin" />
          </div>
        )}

        <div className="flex-1 min-w-0">
          {!recording && !uploading && (
            <div>
              <div className="text-sm text-[#F4F0EB] font-medium">Add a voice note</div>
              <div className="text-xs text-[#7A7670]">Up to 2 minutes · auto-transcribed by Whisper</div>
            </div>
          )}
          {recording && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs uppercase tracking-widest text-[#B85C38] flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#B85C38] animate-pulse" />
                  Recording
                </span>
                <span className="text-xs font-mono text-[#A3A09A]">{formatTime(elapsedMs)}</span>
              </div>
              <div className="flex items-center gap-[2px] h-10">
                {liveBars.map((h, i) => (
                  <span
                    key={i}
                    className="flex-1 rounded-sm bg-[#D4AF37]/80"
                    style={{ height: `${h}px`, transition: "height 80ms ease-out" }}
                  />
                ))}
              </div>
            </div>
          )}
          {uploading && (
            <div>
              <div className="text-sm text-[#F4F0EB] font-medium">Transcribing with Whisper…</div>
              <div className="text-xs text-[#7A7670]">Usually under 5 seconds</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function VoicePlayer({ value, audioRef, playing, setPlaying, onClear, togglePlay, readOnly }) {
  const [progress, setProgress] = useState(0);
  const peaks = value.peaks && value.peaks.length ? value.peaks : Array(60).fill(8);

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    const onTime = () => setProgress(a.currentTime / (a.duration || 1));
    const onEnd = () => { setPlaying(false); setProgress(0); };
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    a.addEventListener("timeupdate", onTime);
    a.addEventListener("ended", onEnd);
    a.addEventListener("play", onPlay);
    a.addEventListener("pause", onPause);
    return () => {
      a.removeEventListener("timeupdate", onTime);
      a.removeEventListener("ended", onEnd);
      a.removeEventListener("play", onPlay);
      a.removeEventListener("pause", onPause);
    };
  }, [audioRef, setPlaying]);

  return (
    <div className="border border-white/10 rounded-2xl p-5 bg-[#0A0908]" data-testid="voice-player">
      <div className="flex items-start gap-4">
        <button
          type="button"
          onClick={togglePlay}
          data-testid="voice-play-toggle"
          className="w-12 h-12 rounded-full bg-[#D4AF37] hover:bg-[#F0C74A] text-[#0A0908] flex items-center justify-center glow-gold transition-all shrink-0"
        >
          {playing ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase tracking-widest text-[#D4AF37]">Voice note</span>
            <span className="text-xs font-mono text-[#A3A09A]">{formatTime(value.duration_ms || 0)}</span>
          </div>
          {/* Static waveform */}
          <div className="flex items-center gap-[2px] h-10">
            {peaks.map((h, i) => {
              const played = i / peaks.length < progress;
              return (
                <span
                  key={i}
                  className="flex-1 rounded-sm"
                  style={{
                    height: `${Math.max(3, h)}px`,
                    background: played ? "#D4AF37" : "rgba(212, 175, 55, 0.25)",
                    transition: "background 60ms",
                  }}
                />
              );
            })}
          </div>
          {value.transcript && (
            <p className="mt-4 text-sm text-[#A3A09A] italic leading-relaxed" data-testid="voice-transcript">
              "{value.transcript}"
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onClear}
          data-testid="voice-clear-button"
          className={`w-9 h-9 rounded-full border border-white/10 hover:border-[#B85C38]/50 text-[#A3A09A] hover:text-[#B85C38] flex items-center justify-center transition-all shrink-0 ${readOnly ? "hidden" : ""}`}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
      {/* Hidden audio element */}
      <audio ref={audioRef} src={value.audio_data} preload="metadata" />
    </div>
  );
}

// ─── Helpers ───────────────────────────
function pickMime() {
  const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"];
  for (const m of candidates) if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(m)) return m;
  return "";
}

function formatTime(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function blobToDataURL(blob) {
  return new Promise((resolve) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.readAsDataURL(blob);
  });
}

async function extractPeaks(blob, count = 60) {
  try {
    const buf = await blob.arrayBuffer();
    const AC = window.AudioContext || window.webkitAudioContext;
    const ctx = new AC();
    const audio = await ctx.decodeAudioData(buf.slice(0));
    const channel = audio.getChannelData(0);
    const block = Math.floor(channel.length / count);
    const peaks = [];
    for (let i = 0; i < count; i++) {
      let max = 0;
      const start = i * block;
      const end = start + block;
      for (let j = start; j < end; j++) {
        const v = Math.abs(channel[j] || 0);
        if (v > max) max = v;
      }
      peaks.push(Math.max(3, Math.min(40, max * 70)));
    }
    ctx.close();
    return peaks;
  } catch {
    return Array(count).fill(8);
  }
}

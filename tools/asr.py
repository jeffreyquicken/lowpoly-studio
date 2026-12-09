# Word timestamps for a take: python asr.py <audio.f32 (16 kHz mono float32)> <out.json>
# Runs in a Python 3.12 venv with faster-whisper (Homebrew Python is too new for its wheels).
import sys, json, numpy as np
from faster_whisper import WhisperModel
audio = np.fromfile(sys.argv[1], dtype=np.float32)
model = WhisperModel("small.en", device="cpu", compute_type="int8")
segs, _ = model.transcribe(audio, word_timestamps=True, beam_size=5, vad_filter=False)
words = [{"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)} for s in segs for w in s.words]
json.dump(words, open(sys.argv[2], "w"), indent=0)

"""장면별 나레이션 WAV를 만든다 (오프라인 한국어 여성 음성, sherpa-onnx + KSS VITS 모델).
사용: python3 narrate.py <모델폴더> <출력폴더> [속도=0.78]
모델: https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-mimic3-ko_KO-kss_low.tar.bz2
"""
import sys, os, json, wave, numpy as np, sherpa_onnx
model, out = sys.argv[1], sys.argv[2]; speed = float(sys.argv[3]) if len(sys.argv) > 3 else 0.78
os.makedirs(out, exist_ok=True)
lines = json.load(open(os.path.join(os.path.dirname(__file__), "narration.json"), encoding="utf-8"))
cfg = sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=sherpa_onnx.OfflineTtsVitsModelConfig(
    model=f"{model}/ko_KO-kss_low.onnx", tokens=f"{model}/tokens.txt", data_dir=f"{model}/espeak-ng-data",
    noise_scale=0.5, noise_scale_w=0.6), num_threads=4))
tts = sherpa_onnx.OfflineTts(cfg)
durs = []
for i, scene in enumerate(lines, 1):
    pieces = []
    for sent in scene:
        a = tts.generate(sent, sid=0, speed=speed)
        s = np.array(a.samples, dtype=np.float32); sr = a.sample_rate
        pieces += [s, np.zeros(int(sr * 0.9), dtype=np.float32)]   # 문장 사이 0.9초 쉼 (잠들기 좋게 느긋하게)
    s = np.concatenate(pieces); s = s / max(1e-6, np.abs(s).max()) * 0.8
    p = os.path.join(out, f"voice-{i:02d}.wav")
    with wave.open(p, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((s * 32767).astype(np.int16).tobytes())
    durs.append(len(s) / sr)
json.dump(durs, open(os.path.join(out, "durations.json"), "w"))
print("scene seconds:", [round(d, 1) for d in durs], "total", round(sum(durs), 1))

"""그림 + 나레이션 + 오르골 음악 → 잠자리용 영상(mp4)과 소리만 있는 파일(m4a).
사용: python3 build.py <Pretendard-Bold.otf> <KSS 음성 모델 폴더> <작업폴더> <출력이름(확장자 없이)>
"""
import sys, os, json, subprocess
font, model, work, out = sys.argv[1:5]
here = os.path.dirname(os.path.abspath(__file__))
FADE, FPS, LEAD, TAIL, MIN, OUTRO = 1.0, 30, 1.2, 2.3, 6.0, 20.0
run = lambda *a: subprocess.run(a, check=True)

run("node", f"{here}/slides.js", font, work)
run("python3", f"{here}/narrate.py", model, f"{work}/voice", "0.78")
voice = json.load(open(f"{work}/voice/durations.json"))
n = len(voice)
dur = [max(MIN, LEAD + v + TAIL) for v in voice]
starts = [0.0]
for d in dur[:-1]: starts.append(starts[-1] + d - FADE)
story_end = starts[-1] + dur[-1]
total = story_end + OUTRO - 3.0          # 마지막 장면 뒤 3초 동안 검은 화면으로 넘어가고 음악만 이어짐
run("python3", f"{here}/music.py", f"{work}/music.wav", f"{total:.2f}")

inp, f = [], ""
for i, d in enumerate(dur):
    inp += ["-loop", "1", "-t", f"{d:.2f}", "-i", f"{work}/slide-{i+1:02d}.png"]
    fr = int(d * FPS)
    f += (f"[{i}]scale=3840:-1,zoompan=z='1+0.04*on/{fr}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'"
          f":d={fr}:s=1920x1080:fps={FPS},format=yuv420p,setsar=1[v{i}];")
inp += ["-f", "lavfi", "-t", f"{OUTRO:.2f}", "-i", f"color=c=black:s=1920x1080:r={FPS}"]
f += f"[{n}]format=yuv420p,setsar=1[v{n}];"
prev = "v0"
for i in range(1, n + 1):
    off = starts[i] if i < n else story_end - 3.0
    fd = FADE if i < n else 3.0
    f += f"[{prev}][v{i}]xfade=transition=fade:duration={fd}:offset={off:.2f}[x{i}];"; prev = f"x{i}"
f += f"[{prev}]fade=t=in:st=0:d=1[vout];"

a0 = n + 1                               # 음악 입력 번호
inp += ["-i", f"{work}/music.wav"]
for i in range(n): inp += ["-i", f"{work}/voice/voice-{i+1:02d}.wav"]
# 나른한 목소리: 음높이를 조금 낮추고(속도는 유지), 높은 소리를 부드럽게 깎고, 아주 약한 울림
for i in range(n):
    ms = int((starts[i] + LEAD) * 1000)
    f += (f"[{a0+1+i}]aresample=44100,asetrate=44100*0.94,aresample=44100,atempo=1/0.94,"
          f"lowpass=f=4800,aecho=0.8:0.5:60:0.15,adelay={ms}|{ms}[n{i}];")
f += "".join(f"[n{i}]" for i in range(n)) + f"amix=inputs={n}:normalize=0,volume=1.0[voice];"
f += f"[{a0}]volume=0.28[bg];[voice][bg]amix=inputs=2:normalize=0,alimiter=limit=0.9,afade=t=out:st={total-8:.2f}:d=8[aout]"

run("ffmpeg", "-loglevel", "error", "-y", *inp, "-filter_complex", f, "-map", "[vout]", "-map", "[aout]",
    "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k",
    "-t", f"{total:.2f}", "-movflags", "+faststart", f"{out}.mp4")
run("ffmpeg", "-loglevel", "error", "-y", "-i", f"{out}.mp4", "-vn", "-c:a", "copy", f"{out}-audio.m4a")
print(f"done: {out}.mp4 / {out}-audio.m4a ({total:.0f}s)")

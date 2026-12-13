"""직접 만든 오르골 자장가 멜로디(저작권 걱정 없는 원곡)를 WAV로 만든다. 사용: python3 music.py out.wav 초"""
import sys, wave, numpy as np
out, dur = sys.argv[1], float(sys.argv[2]); sr = 44100
N = {'C4':261.63,'D4':293.66,'E4':329.63,'F4':349.23,'G4':392.0,'A4':440.0,'B4':493.88,'C5':523.25,'D5':587.33,'E5':659.25,'G5':783.99}
beat = 0.6  # 느린 3/4박자
melody = [('E5',1),('C5',1),('G4',1), ('A4',1),('C5',2), ('G4',1),('E4',1),('G4',1), ('D4',3),
          ('E5',1),('D5',1),('C5',1), ('A4',1),('C5',2), ('G4',1),('D5',1),('E5',1), ('C5',3)]
bass = ['C4','F4','C4','G4','C4','F4','G4','C4']
buf = np.zeros(int(sr*dur)+sr)
def note(f, t, length, vol):
    n = int(sr*min(length*2.5, 3)); x = np.arange(n)/sr
    w = (np.sin(2*np.pi*f*x) + .3*np.sin(4*np.pi*f*x) + .1*np.sin(6*np.pi*f*x)) * np.exp(-x*2.2) * vol
    w[:200] *= np.linspace(0,1,200); i = int(t*sr)
    if i >= len(buf): return
    m = min(n, len(buf)-i); buf[i:i+m] += w[:m]
t = 0.4
while t < dur:
    bt = t
    for k, b in enumerate(bass):
        note(N[b]/2, bt, beat*3, .18); bt += beat*3
    for name, l in melody:
        if t >= dur: break
        note(N[name], t, l*beat, .32); t += l*beat
    t = max(t, bt) + beat
buf = buf[:int(sr*dur)]
fade = int(sr*3); buf[-fade:] *= np.linspace(1,0,fade)
buf = buf/np.abs(buf).max()*.6
with wave.open(out,'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((buf*32767).astype(np.int16).tobytes())

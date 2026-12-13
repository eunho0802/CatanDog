#!/usr/bin/env bash
# 사용: bash build.sh <Pretendard-Bold.otf> <작업폴더> <출력.mp4>
set -euo pipefail
FONT=$1; WORK=$2; OUT=$3; HERE=$(cd "$(dirname "$0")" && pwd)
SEC=7; FADE=1; FPS=30
node "$HERE/slides.js" "$FONT" "$WORK"
n=$(ls "$WORK"/slide-*.png | wc -l)
TOTAL=$(( n*SEC - (n-1)*FADE ))
python3 "$HERE/music.py" "$WORK/music.wav" "$TOTAL"
inputs=(); filt=""
for i in $(seq 0 $((n-1))); do
  f=$(printf "%s/slide-%02d.png" "$WORK" $((i+1)))
  inputs+=(-loop 1 -t $SEC -i "$f")
  # 아주 느린 확대(1.00→1.04) — 잠자리용이라 움직임을 작게
  filt+="[$i]scale=3840:-1,zoompan=z='1+0.04*on/($SEC*$FPS)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=$((SEC*FPS)):s=1920x1080:fps=$FPS,format=yuv420p,setsar=1[v$i];"
done
prev="v0"
for i in $(seq 1 $((n-1))); do
  off=$(( i*(SEC-FADE) ))
  filt+="[$prev][v$i]xfade=transition=fade:duration=$FADE:offset=$off[x$i];"; prev="x$i"
done
filt+="[$prev]fade=t=in:st=0:d=1,fade=t=out:st=$((TOTAL-2)):d=2[vout]"
ffmpeg -loglevel error -y "${inputs[@]}" -i "$WORK/music.wav" -filter_complex "$filt" \
  -map "[vout]" -map $n:a -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -c:a aac -b:a 128k -shortest -movflags +faststart "$OUT"
echo "done: $OUT (${TOTAL}s)"

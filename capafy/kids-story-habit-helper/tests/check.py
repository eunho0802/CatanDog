"""테스트 출력의 동화 분량(공백 포함 글자 수)과 금지어를 점검한다. 사용: python3 check.py *.md"""
import re, sys
BANNED = ["나쁜 아이","울보","떼쟁이","겁쟁이","편식쟁이","바보","못난이","혼난","벌 받","괴물","충치 벌레",
          "두고 갈","엄마 간다","때리","잡아가","해열제","물수건","괜찮을 거예요","형이니까","언니니까"]
for path in sys.argv[1:]:
    text = open(path, encoding="utf-8").read()
    out = text.split("## 점검 결과")[0]
    m = re.search(r"🌙.*?\n\(.*?\)\n(.*?)\n---", out, re.S)
    if m:
        body = m.group(1)
        ko = [l for l in body.splitlines() if re.search(r"[가-힣]", l)]
        en = [l for l in body.splitlines() if l.strip() and not re.search(r"[가-힣]", l)]
        kochars = sum(len(l.strip()) for l in ko)
        print(f"{path}: 한국어 {kochars}자, 영어 줄 {len(en)}개", end="")
        if en:
            wc = [len(l.split()) for l in en]
            print(f" (단어 수 평균 {sum(wc)/len(wc):.1f}, 최대 {max(wc)})", end="")
        print()
    hits = [w for w in BANNED if w in out]
    print("  금지어:", hits or "없음")

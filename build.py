import json, html, sys
sys.path.insert(0, '.')
from names import NAMES

BN = '০১২৩৪৫৬৭৮৯'
def bn(n): return ''.join(BN[int(c)] for c in str(n))
e = html.escape

sections = []
data = []
for i, (ar, tr, bp, mb, me) in enumerate(NAMES, 1):
    hue = 150 + (i * 11) % 45          # green -> teal range
    audio = f'audio/{i:03d}.mp3'
    data.append(dict(id=i, arabic=ar, transliteration=tr, bn=bp, meaningBn=mb, meaningEn=me, audio=audio))
    sections.append(f'''  <section class="name" id="n{i}" data-id="{i}" data-audio="{audio}" style="--sh:{hue}">
    <div class="inner">
      <div class="num"><span>{i}</span> / 99</div>
      <h2 class="ar" lang="ar" dir="rtl">{e(ar)}</h2>
      <p class="tr">{e(tr)}</p>
      <p class="bp" lang="bn">{e(bp)}</p>
      <span class="divider" aria-hidden="true"></span>
      <p class="mb" lang="bn">{e(mb)}</p>
      <p class="me" lang="en">{e(me)}</p>
    </div>
  </section>''')

page = f'''<!DOCTYPE html>
<html lang="bn">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>আল্লাহর ৯৯ নাম – Asmaul Husna | 99 Names of Allah</title>
<meta name="description" content="আল্লাহর ৯৯টি সুন্দর নাম আরবি, বাংলা ও ইংরেজি অর্থসহ, অডিও উচ্চারণ সহ। 99 Names of Allah (Asmaul Husna) with Arabic, Bangla and English meanings.">
<meta name="theme-color" content="#06231c">
<meta property="og:title" content="আল্লাহর ৯৯ নাম – Asmaul Husna">
<meta property="og:description" content="একটির পর একটি নাম, উচ্চারণ ও অর্থসহ।">
<meta property="og:type" content="website">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Hind+Siliguri:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="style.css">
</head>
<body>
<div class="bg" aria-hidden="true"></div>
<div class="pattern" aria-hidden="true"></div>

<header class="bar" id="bar" hidden>
  <button class="counter" id="counter" aria-label="নাম নম্বরে যান"><b id="cur">1</b><span>/ 99</span></button>
  <div class="tools">
    <button id="btnSound" class="chip" aria-pressed="true" title="আরবি নামের উচ্চারণ">🔊 <span>সাউন্ড</span></button>
    <button id="btnMean" class="chip" aria-pressed="false" title="বাংলা অর্থ পড়ে শোনাবে (ডিভাইসে বাংলা ভয়েস থাকলে)">অর্থ <span>শুনুন</span></button>
    <button id="btnAuto" class="chip" aria-pressed="false" title="অডিও শেষ হলে নিজে নিজে পরের নামে যাবে">অটো <span>▶</span></button>
  </div>
</header>

<div class="toast" id="toast" role="status" aria-live="polite"></div>
<div class="progress" aria-hidden="true"><i id="bar-fill"></i></div>

<main class="scroller" id="scroller">

  <section class="hero" id="hero">
    <div class="inner in-view">
      <p class="eyebrow">Asmaul Husna</p>
      <h1 class="ar" lang="ar" dir="rtl">أَسْمَاءُ اللهِ الْحُسْنَى</h1>
      <p class="hero-bn" lang="bn">আল্লাহর ৯৯টি সুন্দরতম নাম</p>
      <p class="hero-en" lang="en">The 99 Beautiful Names of Allah</p>
      <span class="divider" aria-hidden="true"></span>
      <p class="hint" lang="bn">স্ক্রল করুন, একটির পর একটি নাম আসবে।<br>সাউন্ডসহ শুনতে নিচের বাটনে চাপুন।</p>
      <button class="start" id="start">শুরু করুন · Start</button>
    </div>
  </section>

{chr(10).join(sections)}

  <section class="end" id="end">
    <div class="inner">
      <h2 class="ar" lang="ar" dir="rtl">الْحَمْدُ لِلَّهِ</h2>
      <p class="hero-bn" lang="bn">আলহামদুলিল্লাহ। আপনি ৯৯টি নামই দেখলেন।</p>
      <p class="hint" lang="bn">নবী ﷺ বলেছেন, যে ব্যক্তি এই নামগুলো আয়ত্ত করবে সে জান্নাতে প্রবেশ করবে।<br><small>(সহিহ বুখারি ২৭৩৬, সহিহ মুসলিম ২৬৭৭)</small></p>
      <div class="actions">
        <button class="start" id="again">আবার শুরু করুন</button>
        <button class="start ghost" id="share">শেয়ার করুন</button>
      </div>
    </div>
  </section>

</main>

<script src="app.js"></script>
</body>
</html>
'''
open('index.html', 'w', encoding='utf-8').write(page)
json.dump(data, open('names.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('ok', len(sections))

"""Generate audio on YOUR computer:
   audio/001.mp3 ... 099.mp3        Arabic recitation of each name
   audio/bn/001.mp3 ... 099.mp3     Bangla meaning (for the "অর্থ শুনুন" button)

    pip install edge-tts
    python gen_audio.py

Free Microsoft neural voices, needs internet. Existing files are skipped, so you can re-run safely.
List voices:  edge-tts --list-voices   (Windows: edge-tts --list-voices | findstr bn-)
"""
import asyncio, json, os
import edge_tts

VOICE_AR = "ar-SA-HamedNeural"      # alternatives: ar-EG-ShakirNeural, ar-SA-ZariyahNeural
RATE_AR = "-20%"
VOICE_BN = "bn-BD-NabanitaNeural"   # alternative: bn-BD-PradeepNeural (male)
RATE_BN = "-5%"

async def main():
    names = json.load(open("names.json", encoding="utf-8"))
    os.makedirs("audio/bn", exist_ok=True)
    for n in names:
        jobs = [
            (f"audio/{n['id']:03d}.mp3", n["arabic"], VOICE_AR, RATE_AR),
            (f"audio/bn/{n['id']:03d}.mp3", n["meaningBn"], VOICE_BN, RATE_BN),
        ]
        for out, text, voice, rate in jobs:
            if os.path.exists(out):
                continue
            await edge_tts.Communicate(text, voice, rate=rate).save(out)
            print("saved", out)

asyncio.run(main())

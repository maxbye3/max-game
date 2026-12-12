# Linked-site releases

The combined site build copies each linked project's current default branch. Record the requested source update here when publishing it through the main site's push-triggered workflow, then verify the custom-domain route after deployment.

## 2026-11-17 — Japanese katakana expansion

- Source: `maxbye3/japanese` commit `0e60d14`.
- Added 200 words, bringing the bank to 483. Existing 283 word IDs, meanings, accepted answers and saved progress remain unchanged.
- Verification: migration from an exhausted bank, daily selection without repeats, grading and reload; mobile browser practice at `/japanese/`.
- Production route: https://maxbye.co/japanese/.

## 2026-12-12 — Fresh Nanami listening exercises

- Source: `maxbye3/japanese` commit `b098def`.
- Added 60 original N5-style exercises and MP3s, bringing the listening bank to 120. All original exercise IDs, translations and MP3 bytes are unchanged.
- Generated only new recordings using the existing `ja-JP-NanamiNeural` voice at the existing `-10%` rate.
- Verified no repeated original exercises or individual sentences, continuation from an exhausted 60-item save, no-repeat selection, and real browser MP3 playback.

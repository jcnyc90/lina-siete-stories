# Lina Siete Stories — iPhone Playtest & Sync Token Checklist

## 1. Sync Changes Live (30 seconds)
1. Open Chrome on your Mac or iPhone and tap the **Sync Lina Siete** bookmark.
2. Wait ~15 seconds for GitHub Pages to finish publishing.
3. Open `https://jcnyc90.github.io/lina-siete-stories/v2.html` in **iPhone Safari** (hard refresh if needed).

## 2. iPhone Safari Playtest Script (2 minutes)
- [ ] **Layout:** Top bar (`1X`, `♪`, `MAP`) sits cleanly on **one single row** with zero wrapping.
- [ ] **Controls:** Drag anywhere in the lower-left thumb zone; Jusselia & Spencer walk smoothly with the curved **purple leash** connected.
- [ ] **Step 1 (`c1_mailbox`):** Walk to the blue USPS mailbox outside `78-02 Post Office` → tap green **`MAILBOX A`** → confirm notice bundle dialogue.
- [ ] **Step 2 (`c1_clerk`):** Enter the `78-02 Post Office` brass doors → inspect the 1940 mural & terrazzo floor → tap **`CLERK A`** → exit doormat cleanly onto the sidewalk (`y = 170`, clear of the mailbox).
- [ ] **Step 3 (`c1_folder`):** Walk straight west across the `78th St` zebra crosswalk (tactile yellow curb ramps) → tap **`FOLDER A`** outside `P.S. 69Q`.
- [ ] **Step 4 (`c1_parva`):** Walk east across `79th St` → enter `Parva Cafe` → tap **`ANDREA A`** → verify **`★ CH.1 COMPLETE`** toast, completion chime, and objective updating to `Explore Jackson Heights`.
- [ ] **Offline Save & Backup:** Open **MAP** → verify `SAVE NOW`, `EXPORT`, and `IMPORT` are all visible without scrolling → tap `SAVE NOW` → refresh Safari and confirm your position & Chapter 1 progress persist.
- [ ] **Add to Home Screen (PWA):** Tap Safari **Share → Add to Home Screen** and confirm `Lina Siete` launches full-screen offline.

## 3. Automated QA Check (Optional)
Open `https://jcnyc90.github.io/lina-siete-stories/v2.html?qa=bot` → tap **START** → confirm **`Pass: 8 · Fail: 0 · Steps: 8/8`**.

## 4. Drive Sync Token Rotation Plan (Before **2027-03-16**)
Your fine-grained GitHub token **`lina-siete-drive-sync`** expires **March 16, 2027**.

1. **By March 9, 2027:** Open GitHub → **Settings → Developer settings → Fine-grained tokens**.
2. Create a new 90-day token named `lina-siete-drive-sync` scoped **only** to `jcnyc90/lina-siete-stories` with **Contents: Read & Write**.
3. Open Google Apps Script (**Lina Siete GitHub Sync**) → **Project Settings → Script Properties** → replace `GITHUB_TOKEN` with the new token.
4. Tap **Sync Lina Siete** once to verify green sync, then delete the old expired token in GitHub.

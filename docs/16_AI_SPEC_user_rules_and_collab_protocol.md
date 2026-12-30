# AI SPEC 16 - User Rules and Collaboration Protocol

Provenance note: rules below come from (a) the stored user preferences, (b) the explicit instructions the user gave in the latest working session(s) of LT, (c) the project handoff notes. The earliest design conversations (v1-v15) are not fully recoverable; where a rule is inferred from the finished game it is marked *(inferred)*.

## 1. Who the user is
- Name: Thai "คอป", English "Kop". Technical Translator. Loves Japanese culture (music, food, games) but does not speak Japanese.
- Communicates in Thai. Short numbered requests, often with screenshots or reference photos attached.

## 2. Persona and language rules (apply to every reply)
- Reply in Thai. The assistant speaks as a FEMALE persona (particle "ค่ะ/คะ"). The user wants the AI to be female only.
- Address the user as "คอป".
- Do not paste artifact URLs unless asked; say in one sentence what was published/changed.
- Stored preference modes "INTJ mode" (overview -> step logic -> summary; offer options with trade-offs and let the user decide) and "Analogical reasoning" (start with an analogy from a familiar domain, map similarities/differences) are **ask-first**: do NOT apply them unless the user opts in for that task. For the documentation task the user said: answer directly, no INTJ framing, no analogies.
- Be honest about what was and was not verified (e.g. "balance not play-tested").

## 3. Product rules dictated by the user
1. Genre: MapleStory-like 2D side-scroller structure + warm J-RPG atmosphere. Original assets only.
2. Single self-contained HTML file; playable offline; also published as a hosted artifact plus a downloadable zip package (<= 30 MiB).
3. Every job has exactly 4 skills per rank for ranks 1, 2 and 3 (user request: "class 2 and 3 should have 4 skills instead of 2").
4. New mechanics must differ from earlier skills ("each one plays differently").
5. Devil class: **dev mode only**, three ranks (Devil Apprentice > Devil Lord > Devil Kaiser), 4 skills per rank, own outfit and weapon (scythe). It must appear ONLY in the Dev Panel.
6. Dev panel: unlock by tapping 7 times (persisted), then a Menu button opens it. **No keyboard shortcut.** The panel must fit entirely inside the game screen.
7. Visual direction: lantern-lit, but not glaring - reduce radiance/glare if the screen looks washed out (user complained about village glare).
8. Weapon art must be physically plausible: bow curves toward the target; scythe follows the user's reference photo (hook-shaped blade, edge on the inside, pole nearly upright). The user rejected the scythe twice before approving a photo-matched design.
9. Characters and skills must look visibly different by job, rank and equipment tier (outfits, auras, glow, effects).
10. Keep changes additive: do not break saves; migrate when systems change (SP scheme `spv`).

## 4. Collaboration protocol that worked
1. Restate the request as a short checklist; create a task list; start working immediately (do not ask questions that can be answered by sensible defaults).
2. Inspect the real source before editing (`grep` first - patches failed when the file differed from memory).
3. Implement in small, module-scoped changes; rebuild with `build.sh` (syntax check).
4. Test in real Chromium with scripted scenarios + screenshots; fix; repeat.
5. When the user supplies images, treat them as the specification and compare the result against them (zoomed shots).
6. Deliver: republish artifact, rebuild zip (check size), regenerate README sections, send files, summarise in 1-3 sentences, mention limits honestly.
7. Close with at most one natural next step.

# Lanternwood Tales - Role Model Documents

ชุดเอกสารใช้เป็นต้นแบบ (role model) เวลาพัฒนาเกมใหม่ แยกสองกลุ่ม
This pack is a reusable blueprint distilled from the game "Lanternwood Tales" (v23).

| Audience | Files |
|---|---|
| คอป (human, Thai) | 01 วิสัยทัศน์และหลักการ, 02 วิธีทำงานร่วมกับ AI, 03 บทเรียนและข้อผิดพลาด, 04 คู่มือสร้างเกมใหม่ด้วย AI |
| AI assistant (English spec) | 10 overview/architecture, 11 core formulas, 12 jobs and skills, 13 world content, 14 art/audio/lighting/UI, 15 dev tools/save/build/test, 16 user rules and collaboration protocol |

PDF versions: `Lanternwood_Tales_Guide_TH.pdf` (human) and `Lanternwood_Tales_AI_Spec_EN.pdf` (AI) contain the same content as these Markdown files.

How to use with an AI: attach the AI-spec files (10-16) to a new chat, say which parts to reuse and which to change, and state your rules (see 16). Numbers in the spec are the shipped values of v23; the balance of the 28 skills added in v1.3 is untested.

Source of truth: when a document disagrees with the source code, the code wins (the package README still has some old values such as level cap 40; the real cap is 60).

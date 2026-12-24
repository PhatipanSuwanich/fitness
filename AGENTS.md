# PPL Pro Tracker — Project Rules & Architecture Guide

โปรเจกต์ **PPL Pro Tracker** พัฒนาด้วย **React + TypeScript (Vite) + Tailwind CSS v4 + Firebase Firestore** โดยยึดหลัก **Feature-Sliced Design (FSD)** ผสมผสานกับ **Clean Architecture** เพื่อแยก Domain Logic ออกจาก UI และ Firebase Infrastructure อย่างเด็ดขาด

## 1. โครงสร้างสถาปัตยกรรม (FSD + Clean Architecture)

ลำดับการพึ่งพา (Dependency Direction) ไหลจากบนลงล่างเท่านั้น:

`app` -> `pages` -> `widgets` -> `features` -> `entities` -> `shared`

ภายในแต่ละ Slice (โดยเฉพาะ `entities/` และ `features/`) แบ่งวงแหวน Clean Architecture ดังนี้:

- `domain/` — Pure TypeScript types, business rules, domain calculations, และ Repository interfaces (Ports)
- `application/` — Use Cases และ React hooks ที่ประสานงานผ่าน Repository interfaces
- `infrastructure/` — Concrete adapters ที่เชื่อมต่อ Firebase Firestore หรือ LocalStorage พร้อม DTO mapping
- `ui/` — React components (ห้าม import `firebase/*` หรือเรียก `infrastructure/` โดยตรง)
- `index.ts` — Public API barrel (Slice ภายนอกต้อง import ผ่านไฟล์นี้เท่านั้น)

## 2. กฎสำคัญที่ห้ามละเมิด (Non-Negotiables)

- **ห้าม import `firebase/*` ใน `domain/`, `application/`, `ui/`, `widgets/`, หรือ `pages/`** (อนุญาตเฉพาะ `src/shared/config/firebase.ts` และ `**/infrastructure/**`)
- **ห้าม Hardcode API Keys หรือความลับใดๆ ลงในโค้ด** — ใช้ `import.meta.env.VITE_*` ผ่าน `.env` ที่ถูก ignore ใน `.gitignore` เท่านั้น (เก็บเฉพาะค่าว่างเป็นตัวอย่างใน `.env.example`)
- **ห้ามใช้ `window.alert`, `window.confirm`, `window.prompt`** — ให้ใช้ `ConfirmModal` และ `showToast` ใน `src/shared/ui/`
- **ห้ามเรียก React `setState` ภายใน `requestAnimationFrame` ลูป 60fps** — ให้ใช้ `useRef` อัปเดต Canvas และ DOM HUD โดยตรง
- **Auth-before-Firestore** — ต้องรอผล `onAuthStateChanged` / `signInAnonymously` ก่อนสร้าง `onSnapshot` เสมอ
- **Dependency Injection** — ต่อสาย Repositories ที่ Composition Root (`src/app/di/container.ts`) เท่านั้น
- **Firebase Deploy Target Lock** — โปรเจกต์นี้ deploy ไปที่ `fitness-60fbb` เท่านั้น ห้ามรัน `firebase deploy` เปล่าๆ โดยไม่ระบุ `--project fitness-60fbb` (ให้ใช้ `npm run deploy`, `npm run deploy:hosting` หรือ `npm run deploy:firestore` ซึ่งมี `predeploy` guard ตรวจสอบ `GCLOUD_PROJECT` และ `hosting.site` ล็อกไว้ใน `firebase.json`)

## 3. เอกสารกฎฉบับเต็ม

อ่านรายละเอียดเชิงลึกในโฟลเดอร์ `.agents/rules/`:

- [architecture-fsd-clean.md](./.agents/rules/architecture-fsd-clean.md) — กฎ FSD Layers, Public API, Clean Architecture inner rings และ Composition Root
- [firebase-firestore.md](./.agents/rules/firebase-firestore.md) — Schema `users/{uid}/...`, Offline Persistence, Auth lifecycle, Security Rules, และ Local fallback
- [ui-canvas-performance.md](./.agents/rules/ui-canvas-performance.md) — กฎ 60fps Kinematic Canvas, Web Audio, Theme Tokens และ Accessibility
- [security-secrets.md](./.agents/rules/security-secrets.md) — กฎห้าม Hardcode API Keys/ความลับ, การจัดการ `.env` และ `.gitignore`

## 4. คำสั่งหลักของโปรเจกต์

- `npm run dev` — รัน Vite dev server
- `npm run typecheck` — ตรวจสอบ TypeScript (`tsc --noEmit`)
- `npm test` — รัน Vitest (domain tests, use-case tests, และ architecture boundary tests)
- `npm run build` — build production bundle (`tsc -b && vite build`)
- `npm run deploy` — build และ deploy ทั้ง Firestore + Hosting ไปยัง `fitness-60fbb`
- `npm run deploy:hosting` — build และ deploy เฉพาะ Hosting ไปยัง `fitness-60fbb`
- `npm run deploy:firestore` — deploy เฉพาะ Firestore rules/indexes ไปยัง `fitness-60fbb`

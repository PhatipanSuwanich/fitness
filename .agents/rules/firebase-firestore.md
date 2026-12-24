# Rule: Firebase Firestore & Production Persistence

กฎนี้กำหนดมาตรฐานการออกแบบ Schema, Lifecycle, Offline Persistence และ Security Rules สำหรับ Firebase Firestore ในโปรเจกต์ PPL Pro Tracker

## 1. Production Firestore Schema (`users/{uid}/...`)

ทุกข้อมูลผู้ใช้ต้องอยู่ภายใต้ `users/{uid}` เพื่อแยกสิทธิ์เจ้าของชัดเจน:

- `users/{uid}` (Document)
  - `activeLogs`: `Record<WorkoutDay, Record<string, WorkoutSet[]>>` — สถานะเซตที่กำลังฝึกอยู่
  - `previousLogs`: `Record<string, Array<{ weight: number | string; reps: number }>>` — น้ำหนักและจำนวนครั้งล่าสุดของแต่ละท่า
  - `updatedAt`: `number` (Unix ms timestamp)
- `users/{uid}/customExercises/{exerciseId}` (Subcollection)
  - `id`, `day`, `name`, `defaultSets`, `repsTarget`, `defaultReps`, `restSec`, `badge`, `badgeStyle`, `muscleLabel`, `actionLabel`, `anim`, `technique`, `isCustom: true`, `createdAt`
- `users/{uid}/personalRecords/{exerciseId}` (Subcollection)
  - `exerciseId`, `name`, `day`, `maxWeight`, `repsAtMax`, `est1RM` (Epley), `date`
- `users/{uid}/workoutSessions/{sessionId}` (Subcollection)
  - `day`, `timestamp`, `durationSec`, `totalVolume`, `completedSets`, `newPRs`, `exercises`

## 2. Mandatory Lifecycle & Offline Persistence

- **Singleton & Offline Persistence (`src/shared/config/firebase.ts`)**:
  - ตรวจสอบ `getApps().length` ก่อน `initializeApp` เพื่อป้องกัน error ระหว่าง Vite HMR
  - ใช้ `initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) })` เพื่อให้ใช้งานในยิมที่สัญญาณอับได้ต่อเนื่องและซิงก์ข้ามแท็บอัตโนมัติ (fallback เป็น `getFirestore(app)` เฉพาะกรณีสภาพแวดล้อมไม่รองรับ IndexedDB)
- **Auth-Before-Firestore**:
  - ห้ามเปิด `onSnapshot` หรือเขียน Firestore ก่อนที่ `onAuthStateChanged` จะคืน `user` (หรือ `signInAnonymously` สำเร็จ)
- **Subscription Cleanup**:
  - ทุก Repository method ที่ใช้ `onSnapshot` ต้องคืน `() => void` (unsubscribe) และเรียก cleanup ใน `useEffect` return เสมอเมื่อ component unmount หรือ `uid` เปลี่ยน
- **Debounced Writes & Optimistic UI**:
  - การพิมพ์น้ำหนัก/จำนวนครั้ง (`updateSetField`, `stepWeight`, `stepReps`) ต้องอัปเดต local state ทันที (Optimistic UI) และ debounce การเขียน `users/{uid}` ประมาณ `550ms` เพื่อประหยัด write quota
  - การติ๊กจบเซต (`toggleSetDone`), เพิ่ม/ลบเซต, หรือบันทึกเซสชัน (`FinishWorkoutUseCase`) ให้เขียนทันที (`immediate`)

## 3. Security Rules (`firestore.rules`) & Indexes

- บังคับ `allow read, write: if request.auth != null && request.auth.uid == userId;` บน `users/{userId}` และทุก subcollection ย่อย
- ตรวจสอบชนิดข้อมูลเบื้องต้นใน rules (เช่น `totalVolume is number`, `timestamp is number`, `day in ['push', 'pull', 'legs']`)
- กำหนด Composite Index ใน `firestore.indexes.json` สำหรับ query ที่กรอง `day` และเรียงตาม `timestamp`

## 4. LocalStorage Preview Fallback

- หากไม่มีค่า `VITE_FIREBASE_*` ใน `.env` (`isFirebaseConfigured() === false`), DI Container (`src/app/di/container.ts`) ต้องสลับไปใช้ `LocalAuthRepository` และ `Local*Repository` โดยอัตโนมัติ
- UI และ Domain Layer ต้องทำงานได้เหมือนกัน 100% ทั้งโหมด Firestore และโหมด Preview

## 5. Deploy Target Safety (`fitness-60fbb`)

- โปรเจกต์นี้ต้อง deploy ไปที่ **`fitness-60fbb`** เท่านั้น
- ห้ามรัน `firebase deploy` โดยไม่ระบุ `--project fitness-60fbb` เพราะ Firebase CLI local configstore (`firebase use`) อาจถูก override ชี้ไปยังโปรเจกต์อื่นในเครื่อง
- ใช้ `npm run deploy`, `npm run deploy:hosting`, หรือ `npm run deploy:firestore` เสมอ
- `firebase.json` ล็อก `hosting.site` เป็น `fitness-60fbb` และผูก `predeploy` hook (`scripts/check-firebase-project.mjs`) ให้ตรวจสอบ `GCLOUD_PROJECT` กับ `.firebaserc` ทั้งสำหรับ `firestore` และ `hosting` ก่อน deploy ทุกครั้ง

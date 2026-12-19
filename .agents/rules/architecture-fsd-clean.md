# Rule: Feature-Sliced Clean Architecture

กฎนี้อธิบายขอบเขตของเลเยอร์ Feature-Sliced Design (FSD) และโครงสร้างวงแหวน Clean Architecture ภายในแต่ละ Slice

## 1. FSD Layer Dependency Matrix (Top-Down Only)

เลเยอร์เรียงจากบนลงล่าง:

1. `src/app/` — Composition Root (`di/container.ts`), Providers, Global CSS, `App.tsx`
2. `src/pages/` — หน้าหลักของแอป เช่น `src/pages/tracker/`
3. `src/widgets/` — องค์ประกอบ UI ขนาดใหญ่ที่รวมหลาย Features/Entities (`app-header`, `workout-summary`, `bottom-action-bar`)
4. `src/features/` — ความสามารถเชิงโต้ตอบของผู้ใช้ (`auth-sync`, `kinematic-animation`, `rest-timer`, `session-stopwatch`, `workout-logging`, `history-analytics`)
5. `src/entities/` — โมเดลธุรกิจหลักและข้อมูล (`exercise`, `workout`, `personal-record`)
6. `src/shared/` — ยูทิลิตี้อิสระไม่ผูกกับโดเมน (`config`, `lib`, `ui`)

### กฎการ Import ข้ามเลเยอร์

- **Top-Down Only**: เลเยอร์ล่างห้าม import เลเยอร์บนโดยเด็ดขาด (`shared` ห้าม import `entities`+, `entities` ห้าม import `features`+, `features` ห้าม import `widgets`+, `widgets` ห้าม import `pages`+, `pages` ห้าม import `app`)
- **No Sibling Cross-Imports**: ห้าม Slice ในเลเยอร์เดียวกัน import ข้ามกัน (เช่น `features/workout-logging` ห้าม import `features/rest-timer`) หากต้องประสานงาน ให้ส่งผ่าน props/callbacks ที่ `pages/` หรือ `widgets/`
- **Public API Enforcement**: การ import ข้าม Slice ต้องผ่าน `index.ts` ของ Slice นั้นเท่านั้น ห้าม deep-import เข้าไปใน `domain/`, `infrastructure/` หรือ `ui/` ของ Slice อื่น (ยกเว้นใน `src/app/di/container.ts` และไฟล์ทดสอบ)

## 2. Clean Architecture Inner Rings (ภายในแต่ละ Slice)

```text
slice/
├── domain/          # Pure TS: Entities, Value Objects, Domain Services, Repository Ports
├── application/     # Use Cases & React Hooks (รับ Ports ผ่าน DI)
├── infrastructure/  # Concrete Adapters (Firestore*Repository, Local*Repository, Mappers)
├── ui/              # Presentational & Interactive React Components
├── lib/             # Slice-specific pure/canvas helpers (ถ้ามี)
└── index.ts         # Public API barrel exports
```

### กฎของแต่ละวงแหวน

- **`domain/` (Pure Core)**:
  - ห้าม import `react`, `react-dom`, `firebase/*`, `window`, `document`, `localStorage`, หรือ `../infrastructure/*`
  - ฟังก์ชันทั้งหมดต้องเป็น Pure Functions ที่ทดสอบด้วย Unit Test ได้ทันทีโดยไม่ต้อง mock DOM หรือ Firebase
  - กำหนด Repository Interfaces (Ports) ที่นี่เพื่อให้ `application/` พึ่งพา Abstraction แทน Concrete Implementation
- **`application/` (Orchestration)**:
  - Use Cases (เช่น `FinishWorkoutUseCase`) รับ Repository Ports ผ่าน parameters หรือ constructor
  - Hooks (เช่น `useWorkoutState`) ดึง Dependencies จาก `useAppContainer()` เท่านั้น
- **`infrastructure/` (Adapters)**:
  - Implement Repository Interfaces จาก `../domain/repository`
  - แปลง Firestore Documents / LocalStorage JSON ให้เป็น Domain Types ที่สะอาด
  - จัดการ `onSnapshot` error handling และคืน unsubscribe function เสมอ
- **`ui/` (Presentation)**:
  - ห้าม import `firebase/*` หรือ `infrastructure/*`
  - รับ state และ action callbacks ผ่าน props หรือ hook จาก `../application/`

## 3. Composition Root (`src/app/di/container.ts`)

- จุดเดียวที่ตัดสินใจว่าจะใช้ `Firestore*Repository` หรือ `Local*Repository`
- สร้าง Repository instances และ Use Cases แล้วส่งเข้า React tree ผ่าน `AppContainerProvider`
- ทำให้สามารถสลับเป็น Mock/LocalStorage ได้ทันทีโดยไม่ต้องแก้ไขโค้ดใน `domain/`, `application/`, หรือ `ui/`

# Rule: Security & No Hardcoded Secrets

กฎนี้ห้ามการฝัง API Keys, Tokens, รหัสผ่าน และความลับใดๆ ลงในโค้ดหรือ Version Control โดยเด็ดขาด

## 1. ข้อห้ามเด็ดขาด (Strict Prohibitions)

- **ห้าม Hardcode ค่าต่อไปนี้** ในไฟล์ซอร์สโค้ด (`src/**`), HTML (`index.html`), ไฟล์ทดสอบ (`*.test.*`), หรือเอกสาร (`.md`):
  - Firebase Config literals (`apiKey`, `appId`, `projectId`, `authDomain`, `storageBucket`, `messagingSenderId`)
  - API Keys & Access Tokens (เช่น `AIza...`, `sk-...`, `ghp_...`, `AKIA...`)
  - รหัสผ่าน, Client Secrets, Webhook Secrets, JWT Signing Keys
  - Private Keys (`-----BEGIN ... PRIVATE KEY-----`), ไฟล์ `.pem`, `.key`, `.p12`, `.pfx`
  - Service Account JSON (`*-firebase-adminsdk-*.json`, `*serviceAccount*.json`) และ `google-services.json` / `GoogleService-Info.plist`

## 2. การจัดการ Environment Variables

- **Frontend Configuration**: อ่านผ่าน `import.meta.env.VITE_*` ใน [firebase.ts](../../src/shared/config/firebase.ts) เท่านั้น
- **Local Env File**: เก็บค่าจริงในไฟล์ `.env` หรือ `.env.local` ซึ่งต้องถูก ignore ใน `.gitignore` เสมอ
- **Template File**: ระบุชื่อตัวแปรเป็นค่าว่างใน `.env.example` เท่านั้น (ห้ามใส่ค่าจริงลงใน `.env.example`)
- **แยก Client-Safe vs Server-Only**:
  - ตัวแปรที่มี prefix `VITE_` จะถูก bundle ไปยังฝั่งเบราว์เซอร์ (ผู้ใช้เปิดดูได้)
  - **ห้ามใส่ Server-Only Secrets หรือ Firebase Admin SDK credentials ภายใต้ prefix `VITE_`** โดยเด็ดขาด

## 3. การป้องกันและตรวจสอบ (Enforcement)

- **`.gitignore`**: ต้องครอบคลุม `.env`, `.env.*` (ยกเว้น `!.env.example`), ไฟล์ keys/certs, Service Account JSON, `.firebase/` และ `*.tsbuildinfo`
- **Automated Secret Scan**: [architecture.test.ts](../../src/__tests__/architecture.test.ts) จะสแกนไฟล์ใน `src/` และ `index.html` เพื่อป้องกันการเผลอ hardcode API keys/tokens/private keys ทุกครั้งที่รัน `npm test`
- หากพบความลับหลุดเข้า Git commit ให้ถือว่าคีย์นั้นรั่วแล้ว (compromised) และต้อง **revoke/rotate คีย์ทันที** ไม่ใช่แค่ลบออกจาก commit ล่าสุด

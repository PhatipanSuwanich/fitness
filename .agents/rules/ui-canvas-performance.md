# Rule: UI, 60fps Kinematic Canvas & Performance

กฎนี้ควบคุมประสิทธิภาพการเรนเดอร์ 60fps, ระบบเสียง, ธีมสี และ Accessibility ของ UI

## 1. 60fps HTML5 Canvas & Animation Loop

- **Zero React Re-renders Per Frame**:
  - ห้ามเรียก `useState` / `setState` ในลูป `requestAnimationFrame`
  - อัปเดต Phase HUD (`ptext`, `pdot`) และ Tempo Bar (`tbar`) ผ่าน `useRef` (`textContent`, `style.width`, `className`) โดยตรง
- **Viewport Culling & DPR Scaling**:
  - ข้ามการวาด Canvas ที่อยู่นอกหน้าจอ (`rect.bottom < -60 || rect.top > window.innerHeight + 60`)
  - จำกัด Device Pixel Ratio ที่ `Math.min(window.devicePixelRatio || 1, 2)` เพื่อประหยัด GPU บนหน้าจอความละเอียดสูง
  - ตรวจสอบ `canvas.width !== targetW || canvas.height !== targetH` ก่อนปรับขนาดเพื่อไม่ให้ buffer ถูกรีเซ็ตทุกเฟรม
- **Overlay FX Canvas (`FxOverlayCanvas`)**:
  - ใช้สำหรับ Micro-sparks และ Multi-wave Confetti เท่านั้น
  - หยุด `requestAnimationFrame` อัตโนมัติเมื่อ `particles.length === 0` เพื่อไม่ให้กิน CPU ขณะ Idle

## 2. Web Audio API

- แยกการสังเคราะห์เสียงทั้งหมดไว้ใน `src/shared/lib/audio/soundSynth.ts`
- สร้างหรือ `resume()` `AudioContext` เฉพาะเมื่อเกิด User Gesture (เช่น กดปุ่มติ๊กเซต, กดเริ่มจับเวลา) เพื่อสอดคล้องกับ Autoplay Policy ของเบราว์เซอร์

## 3. Theme Tokens, Typography & Modals

- **Dynamic Day Theme**: เปลี่ยน attribute `data-theme="push" | "pull" | "legs" | "history"` ที่ระดับ Root เพื่อให้ CSS variables (`--accent`, `--accent-rgb`, `--accent-glow`, `--accent-soft`, `--accent-border`) ทำงานต่อเนื่องทุก Component
- **Tabular Numerals**: ตัวเลขน้ำหนัก, Reps, Volume, นาฬิกาจับเวลา และสถิติ PR ต้องใช้คลาส `tabular-nums` เสมอเพื่อป้องกันตัวเลขกระตุกขณะนับเวลา
- **Custom Modals Only**: ห้ามใช้ `window.alert()`, `window.confirm()`, `window.prompt()` ให้ใช้ `<ConfirmModal />` และ `showToast()` แทน
- **Reduced Motion**: เคารพ `@media (prefers-reduced-motion: reduce)` สำหรับ CSS animations ที่ไม่จำเป็น

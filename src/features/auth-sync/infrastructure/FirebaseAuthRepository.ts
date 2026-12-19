import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  type Auth,
} from 'firebase/auth';
import type { AuthRepository, AuthUser } from '../domain/repository';

function mapAuthError(err: unknown): Error {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code: unknown }).code)
      : '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return new Error('อีเมลหรือรหัสผ่านไม่ถูกต้อง');
    case 'auth/invalid-email':
      return new Error('รูปแบบอีเมลไม่ถูกต้อง');
    case 'auth/too-many-requests':
      return new Error('ลองเข้าสู่ระบบหลายครั้งเกินไป กรุณารอสักครู่แล้วลองใหม่');
    case 'auth/network-request-failed':
      return new Error('ไม่สามารถเชื่อมต่ออินเทอร์เน็ตได้ กรุณาลองใหม่');
    default:
      return new Error('เข้าสู่ระบบไม่สำเร็จ กรุณาตรวจสอบอีเมลและรหัสผ่าน');
  }
}

export class FirebaseAuthRepository implements AuthRepository {
  constructor(private readonly auth: Auth) {}

  bootstrap(
    onAuthChanged: (user: AuthUser | null) => void,
    onError: (err: Error) => void,
  ): () => void {
    return onAuthStateChanged(
      this.auth,
      (user) => {
        if (user) {
          if (user.isAnonymous) {
            void firebaseSignOut(this.auth);
            onAuthChanged(null);
            return;
          }
          onAuthChanged({
            uid: user.uid,
            email: user.email,
            isAnonymous: user.isAnonymous,
          });
          return;
        }
        onAuthChanged(null);
      },
      (err) => onError(err),
    );
  }

  async signInWithEmail(email: string, password: string): Promise<AuthUser> {
    try {
      const cred = await signInWithEmailAndPassword(this.auth, email.trim(), password);
      return {
        uid: cred.user.uid,
        email: cred.user.email,
        isAnonymous: cred.user.isAnonymous,
      };
    } catch (err) {
      throw mapAuthError(err);
    }
  }

  async signOut(): Promise<void> {
    await firebaseSignOut(this.auth);
  }
}

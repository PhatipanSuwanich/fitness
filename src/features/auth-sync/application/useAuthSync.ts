import { useCallback, useEffect, useState } from 'react';
import type { SyncStatus } from '@/entities/workout';
import type { AuthRepository, AuthUser } from '../domain/repository';

const STATUS_LABELS: Record<SyncStatus, string> = {
  connecting: 'กำลังเชื่อมต่อคลาวด์...',
  synced: 'ซิงก์คลาวด์พร้อมใช้',
  saving: 'กำลังบันทึก...',
  error: 'เชื่อมต่อคลาวด์ไม่สำเร็จ',
  preview: 'พร้อมใช้งาน (โหมดพรีวิว)',
};

export function useAuthSync(authRepo: AuthRepository, isCloudMode: boolean) {
  const [authReady, setAuthReady] = useState(!isCloudMode);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(
    isCloudMode ? 'connecting' : 'preview',
  );
  const [syncLabel, setSyncLabel] = useState<string>(
    isCloudMode ? STATUS_LABELS.connecting : STATUS_LABELS.preview,
  );

  const updateSync = useCallback((status: SyncStatus, customLabel?: string) => {
    setSyncStatus(status);
    setSyncLabel(customLabel ?? STATUS_LABELS[status]);
  }, []);

  useEffect(() => {
    const unsub = authRepo.bootstrap(
      (nextUser) => {
        setUser(nextUser);
        setAuthReady(true);
        if (nextUser) {
          updateSync(isCloudMode ? 'synced' : 'preview');
        } else {
          updateSync('connecting', 'กรุณาเข้าสู่ระบบ');
        }
      },
      () => {
        setAuthReady(true);
        updateSync('error', 'ยืนยันตัวตนไม่สำเร็จ');
      },
    );
    return unsub;
  }, [authRepo, isCloudMode, updateSync]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const signedInUser = await authRepo.signInWithEmail(email, password);
      setUser(signedInUser);
      setAuthReady(true);
      updateSync(isCloudMode ? 'synced' : 'preview');
      return signedInUser;
    },
    [authRepo, isCloudMode, updateSync],
  );

  const signOut = useCallback(async () => {
    await authRepo.signOut();
    setUser(null);
    updateSync('connecting', 'กรุณาเข้าสู่ระบบ');
  }, [authRepo, updateSync]);

  return {
    authReady,
    user,
    uid: user?.uid ?? null,
    syncStatus,
    syncLabel,
    updateSync,
    signIn,
    signOut,
  };
}

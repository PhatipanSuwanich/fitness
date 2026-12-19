import type { AuthRepository, AuthUser } from '../domain/repository';

export class LocalAuthRepository implements AuthRepository {
  bootstrap(
    onAuthChanged: (user: AuthUser | null) => void,
    _onError: (err: Error) => void,
  ): () => void {
    onAuthChanged({
      uid: 'local-preview',
      email: 'preview@local',
      isAnonymous: false,
    });
    return () => {};
  }

  async signInWithEmail(email: string): Promise<AuthUser> {
    return {
      uid: 'local-preview',
      email: email.trim() || 'preview@local',
      isAnonymous: false,
    };
  }

  async signOut(): Promise<void> {
    // No-op in local preview mode
  }
}

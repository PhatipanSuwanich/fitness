export interface AuthUser {
  uid: string;
  email: string | null;
  isAnonymous: boolean;
}

export interface AuthRepository {
  bootstrap(
    onAuthChanged: (user: AuthUser | null) => void,
    onError: (err: Error) => void,
  ): () => void;
  signInWithEmail(email: string, password: string): Promise<AuthUser>;
  signOut(): Promise<void>;
}

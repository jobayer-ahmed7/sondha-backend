export type TAuthProvider = 'local' | 'google';

export type TUserRole = 'user' | 'admin' | 'super_admin';

export interface IUser {
  name: string;
  email: string;
  password?: string | undefined;
  authProvider: TAuthProvider;
  role: TUserRole;
  avatarUrl?: string | undefined;
  isBlocked: boolean;
  createdAt?: Date | undefined;
  updatedAt?: Date | undefined;
}

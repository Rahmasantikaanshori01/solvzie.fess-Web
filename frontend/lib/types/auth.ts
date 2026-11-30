export interface AdminProfile {
  id: string;
  name: string;
  email: string | null;
  username: string | null;
  avatarUrl: string | null;
}

export interface LoginCredentials {
  identifier: string;
  password: string;
}

export interface LoginResult {
  admin: AdminProfile;
  token: string | null;
}

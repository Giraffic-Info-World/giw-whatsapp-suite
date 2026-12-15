export interface AccessTokenPayload {
  sub: string;
  email: string;
  sid: string;
}

export interface AuthenticatedRequest {
  user: AccessTokenPayload;
  ip?: string;
  headers: Record<string, string | string[] | undefined>;
}

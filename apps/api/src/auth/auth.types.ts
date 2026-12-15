export interface AccessTokenPayload {
  sub: string;
  email: string;
  sid: string;
}

export interface AuthenticatedRequest {
  user: AccessTokenPayload;
  params: Record<string, string>;
  ip?: string;
  headers: Record<string, string | string[] | undefined>;
}

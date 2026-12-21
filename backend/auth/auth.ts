import { Gateway, Header, APIError } from "encore.dev/api";
import { authHandler } from "encore.dev/auth";

const tokenStore = new Map<string, { userID: string; email: string; role: string; fullName: string }>();

export interface AuthParams {
  authorization?: Header<"Authorization">;
}

export interface AuthData {
  userID: string;
  email: string;
  role: string;
  fullName: string;
}

export function storeToken(token: string, data: AuthData) {
  tokenStore.set(token, data);
}

export function revokeToken(token: string) {
  tokenStore.delete(token);
}

export const authHandler_ = authHandler<AuthParams, AuthData>(async (params) => {
  const token = params.authorization?.replace("Bearer ", "").trim();
  if (!token) {
    throw APIError.unauthenticated("missing authorization token");
  }
  const data = tokenStore.get(token);
  if (!data) {
    throw APIError.unauthenticated("invalid or expired token");
  }
  return data;
});

export const gateway = new Gateway({ authHandler: authHandler_ });

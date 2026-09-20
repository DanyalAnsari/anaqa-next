import "server-only";

import { cache } from "react";
import { getServerSession, requireUserSession } from "./server";
import { toUserDTO, type UserDTO } from "./dto";

export const verifySession = cache(async () => {
  const session = await getServerSession();
  if (!session?.user) {
    return { isAuth: false, userId: null, role: null };
  }
  return {
    isAuth: true,
    userId: session.user.id,
    role: session.user.role ?? null,
  };
});

export const getCurrentUser = cache(async (): Promise<UserDTO | null> => {
  const session = await getServerSession();
  if (!session?.user) return null;
  return toUserDTO(session.user);
});

export const requireCurrentUser = cache(async (): Promise<UserDTO> => {
  const session = await requireUserSession();
  return toUserDTO(session.user);
});

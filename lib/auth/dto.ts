export interface UserDTO {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  emailVerified: boolean;
  role?: string | null;
  phone?: string | null;
  createdAt?: Date | string | null;
}

export function toUserDTO(user: Record<string, any>): UserDTO {
  return {
    id: user.id,
    name: user.name ?? "",
    email: user.email ?? "",
    image: user.image ?? null,
    emailVerified: Boolean(user.emailVerified),
    role: user.role ?? null,
    phone: user.phone ?? null,
    createdAt: user.createdAt ?? null,
  };
}

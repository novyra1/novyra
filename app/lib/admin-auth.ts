import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME =
  "novyra_admin_session";

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();

  const session = cookieStore.get(
    ADMIN_COOKIE_NAME
  );

  return session?.value === "authenticated";
}
export const APPROVED_ADMIN_EMAIL = "imranmuhd2000@gmail.com";

export function isApprovedAdminEmail(email: string | null | undefined): boolean {
  return email?.trim().toLowerCase() === APPROVED_ADMIN_EMAIL;
}
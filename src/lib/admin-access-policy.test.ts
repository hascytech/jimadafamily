import { expect, test } from "bun:test";
import { isApprovedAdminEmail } from "./admin-access-policy";

test("only the approved administrator email is allowed", () => {
  expect(isApprovedAdminEmail("imranmuhd2000@gmail.com")).toBe(true);
  expect(isApprovedAdminEmail("other@example.com")).toBe(false);
});
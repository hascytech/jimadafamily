import { strictEqual } from "node:assert";
import { test } from "node:test";
import { isApprovedAdminEmail } from "./admin-access-policy";

test("only the approved administrator email is allowed", () => {
  strictEqual(isApprovedAdminEmail("imranmuhd2000@gmail.com"), true);
  strictEqual(isApprovedAdminEmail("other@example.com"), false);
});
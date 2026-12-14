import { convexTest } from "convex-test";
import { describe, expect, test } from "vitest";
import schema from "../schema";
import { api } from "../_generated/api";
import { modules } from "../test.setup";

const rows = (t: ReturnType<typeof convexTest>) =>
  t.run((ctx) => ctx.db.query("waitlist").collect());

describe("waitlist.join", () => {
  test("adds a new email, logged out", async () => {
    const t = convexTest(schema, modules);
    await t.mutation(api.waitlist.join, { email: "ada@example.com" });
    expect((await rows(t)).map((r) => r.email)).toEqual(["ada@example.com"]);
  });

  test("stores one row per address, ignoring case and spaces", async () => {
    const t = convexTest(schema, modules);
    await t.mutation(api.waitlist.join, { email: "ada@example.com" });
    await t.mutation(api.waitlist.join, { email: "  ADA@Example.com " });
    expect((await rows(t)).map((r) => r.email)).toEqual(["ada@example.com"]);
  });

  test("succeeds the same way for an address already on the list", async () => {
    const t = convexTest(schema, modules);
    const first = await t.mutation(api.waitlist.join, {
      email: "ada@example.com",
    });
    const again = await t.mutation(api.waitlist.join, {
      email: "ada@example.com",
    });
    expect(again).toEqual(first);
  });

  test.each(["", "ada", "ada@example", "ada@example.c", "a da@example.com"])(
    "rejects %j",
    async (email) => {
      const t = convexTest(schema, modules);
      await expect(t.mutation(api.waitlist.join, { email })).rejects.toThrow(
        "Invalid email",
      );
      expect(await rows(t)).toEqual([]);
    },
  );

  test("rejects an address over 254 characters", async () => {
    const t = convexTest(schema, modules);
    const email = `${"a".repeat(250)}@example.com`;
    await expect(t.mutation(api.waitlist.join, { email })).rejects.toThrow(
      "Invalid email",
    );
  });
});

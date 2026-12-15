import { convexTest } from "convex-test";
import { describe, expect, test } from "vitest";
import schema from "../schema";
import { api, internal } from "../_generated/api";
import { modules } from "../test.setup";
import { TEST_TOKEN } from "./helpers";
import type { Id } from "../_generated/dataModel";

const PAGE = { numItems: 20, cursor: null };

async function seed(t: ReturnType<typeof convexTest>) {
  const aliceId = await t.mutation(internal.users.create, {
    authId: "auth_alice",
    name: "Alice",
    username: "alice",
  });
  const bobId = await t.mutation(internal.users.create, {
    authId: "auth_bob",
    name: "Bob",
    username: "bob",
  });
  return { aliceId, bobId, asBob: t.withIdentity({ subject: "auth_bob" }) };
}

function createBet(
  t: ReturnType<typeof convexTest>,
  creatorId: Id<"users">,
  opponentId?: Id<"users">,
) {
  return t.mutation(internal.bets.create, {
    creatorId,
    opponentId,
    type: "up_down",
    token: TEST_TOKEN,
    betTerms: { direction: "up" },
    wager: 100,
    priceAtCreation: 0.001,
    duration: "1h",
  });
}

describe("bets.open", () => {
  test("lists open challenges newest first, with the creator's name", async () => {
    const t = convexTest({ schema, modules });
    const { aliceId, bobId, asBob } = await seed(t);

    const first = await createBet(t, aliceId);
    const second = await createBet(t, bobId);

    const { page } = await asBob.query(api.bets.open, { paginationOpts: PAGE });
    expect(page.map((bet) => bet._id)).toEqual([second, first]);
    expect(page[1].creator).toEqual({ name: "Alice", username: "alice" });
  });

  test("leaves out challenges sent to someone, and ones no longer pending", async () => {
    const t = convexTest({ schema, modules });
    const { aliceId, bobId, asBob } = await seed(t);

    await createBet(t, aliceId, bobId);
    const cancelled = await createBet(t, aliceId);
    await t.run((ctx) => ctx.db.patch(cancelled, { status: "cancelled" }));

    const { page } = await asBob.query(api.bets.open, { paginationOpts: PAGE });
    expect(page).toEqual([]);
  });

  test("is empty when logged out", async () => {
    const t = convexTest({ schema, modules });
    const { aliceId } = await seed(t);
    await createBet(t, aliceId);

    const result = await t.query(api.bets.open, { paginationOpts: PAGE });
    expect(result.page).toEqual([]);
    expect(result.isDone).toBe(true);
  });
});

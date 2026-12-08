import { test } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { sendQuote, maxPhoto } from "../src/quote.ts";
const env = {
  RESEND_API_KEY: "unit-test",
  QUOTE_FROM: "sender@example.test",
  QUOTE_TO: "staff@example.test",
};
function form() {
  const f = new FormData();
  for (const [k, v] of Object.entries({
    contact: "test@example.test",
    type: "trofazni",
    power: "2,2",
    fault: "Motor staje pod opterećenjem.",
    key: "local-test",
  }))
    f.set(k, v);
  return f;
}
const unreachable = () => {
  throw new Error("unexpected provider request");
};
test("missing mail configuration returns unavailable", async () => {
  await assert.rejects(sendQuote(form(), {}, unreachable), { status: 503 });
});
test("invalid input and honeypot never reach delivery", async () => {
  for (const [k, v] of [
    ["contact", "x"],
    ["fault", "kratko"],
    ["power", "-2"],
    ["type", "other"],
    ["website", "spam"],
  ]) {
    const f = form();
    f.set(k, v);
    await assert.rejects(sendQuote(f, env, unreachable), { status: 422 });
  }
});
test("image contents and byte limit checked", async () => {
  for (const [bytes, status] of [
    [new Uint8Array(35), 422],
    [new Uint8Array(maxPhoto + 1), 413],
  ]) {
    const f = form();
    f.set("photo", new Blob([bytes], { type: "image/jpeg" }), "slika.jpg");
    await assert.rejects(sendQuote(f, env, unreachable), { status });
  }
});
test("decodes, strips metadata and normalizes photo with a fixed attachment name; retries keep same key", async () => {
  const jpg = await sharp({
    create: { width: 1700, height: 300, channels: 3, background: "#ee8844" },
  })
    .withMetadata({ orientation: 1 })
    .jpeg()
    .toBuffer();
  const f = form();
  f.set("photo", new Blob([jpg], { type: "image/jpeg" }), "private-name.jpg");
  const keys = [];
  const transport = async (_url, options) => {
    keys.push(options.headers["Idempotency-Key"]);
    const b = JSON.parse(options.body);
    assert.equal(b.attachments[0].filename, "plocica.jpg");
    assert.equal(b.reply_to, "test@example.test");
    const meta = await sharp(
      Buffer.from(b.attachments[0].content, "base64"),
    ).metadata();
    assert.equal(meta.width, 1600);
    assert.equal(meta.exif, undefined);
    return Response.json({ id: "test-receipt" });
  };
  await sendQuote(f, env, transport);
  await sendQuote(f, env, transport);
  assert.equal(keys[0], keys[1]);
});
test("provider failure or missing receipt never yields success", async () => {
  for (const res of [
    Response.json({ error: "test" }, { status: 500 }),
    Response.json({}),
  ])
    await assert.rejects(
      sendQuote(form(), env, async () => res),
      { status: 502 },
    );
});

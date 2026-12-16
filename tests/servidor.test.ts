import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { criarServidor } from "../src/servidor.ts";
import type { AddressInfo } from "node:net";

let base = "";
const servidor = criarServidor();
before(async () => {
  await new Promise<void>((r) => servidor.listen(0, "127.0.0.1", r));
  base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
});
after(() => servidor.close());

test("health", async () => {
  const r = await fetch(`${base}/api/health`);
  assert.deepEqual(await r.json(), { ok: true, agente: "ara863", porta: 8630 });
});

test("demo e página do balcão", async () => {
  const demo = await (await fetch(`${base}/api/demo`)).json();
  assert.equal(demo.marca.nome, "Casa Lume");
  const pagina = await (await fetch(`${base}/`)).text();
  assert.match(pagina, /sino/);
  assert.match(pagina, /diapasao/);
});

test("POST /api/logo gera sistema e WAV", async () => {
  const r = await fetch(`${base}/api/logo`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nome: "Oficina Prisma", setor: "tecnologia", personalidade: ["energetica"] }),
  });
  const s = await r.json();
  assert.equal(r.status, 200);
  assert.equal(s.variantes.length, 4);
  assert.ok(Buffer.from(s.wavBase64, "base64").toString("ascii", 0, 4) === "RIFF");
});

test("POST inválido retorna 400", async () => {
  const r = await fetch(`${base}/api/logo`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nome: "", setor: "outro", personalidade: [] }),
  });
  assert.equal(r.status, 400);
});

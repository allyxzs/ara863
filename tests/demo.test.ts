import { test } from "node:test";
import assert from "node:assert/strict";
import { relatorioDemo } from "../src/demo.ts";
import { gerarGrafico } from "../src/grafico.ts";

test("demo determinística com a Casa Lume", () => {
  assert.equal(relatorioDemo(), relatorioDemo());
  assert.match(relatorioDemo(), /Casa Lume/);
  assert.match(relatorioDemo(), /WAV da principal/);
});

test("gráfico determinístico em SVG", () => {
  assert.equal(gerarGrafico(), gerarGrafico());
  assert.ok(gerarGrafico().startsWith("<svg"));
  assert.match(gerarGrafico(), /principal/);
});

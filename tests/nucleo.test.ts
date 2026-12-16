import { test } from "node:test";
import assert from "node:assert/strict";
import { gerarSistema, gerarWav, analisarWav, midiParaHz, nomeNota } from "../src/nucleo.ts";
import { MARCA_DEMO } from "../src/demo.ts";

test("sistema determinístico", () => {
  const a = gerarSistema(MARCA_DEMO), b = gerarSistema(MARCA_DEMO);
  assert.equal(a.resumo, b.resumo);
  assert.deepEqual(a.variantes[0].notas, b.variantes[0].notas);
});

test("quatro variantes com durações coerentes", () => {
  const s = gerarSistema(MARCA_DEMO);
  assert.deepEqual(s.variantes.map((v) => v.nome), ["principal", "curta", "sucesso", "alerta"]);
  assert.ok(s.variantes[1].duracao < s.variantes[0].duracao);
  for (const v of s.variantes) assert.ok(v.duracao > 0 && v.notas.length >= 2);
});

test("personalidade muda ritmo e direção", () => {
  const calma = gerarSistema({ nome: "Lume", setor: "outro", personalidade: ["calma"] });
  const viva = gerarSistema({ nome: "Lume", setor: "outro", personalidade: ["energetica"] });
  assert.ok(calma.variantes[0].duracao > viva.variantes[0].duracao);
  const notas = calma.variantes[0].notas;
  assert.ok(notas[notas.length - 1].midi < notas[0].midi, "calma desce");
});

test("frequências e nomes de nota", () => {
  assert.equal(midiParaHz(69), 440);
  assert.equal(nomeNota(60), "C4");
  assert.equal(nomeNota(69), "A4");
});

test("WAV PCM válido e sem clipar", () => {
  const s = gerarSistema(MARCA_DEMO);
  const wav = gerarWav(s.variantes[0].notas, s.timbre.harmonicos);
  const a = analisarWav(wav);
  assert.equal(a.taxa, 22050);
  assert.ok(Math.abs(a.duracao - s.variantes[0].duracao) < 0.1);
  assert.ok(a.pico > 0.5 && a.pico <= 0.83, `pico ${a.pico}`);
  assert.equal(wav.toString("ascii", 0, 4), "RIFF");
});

test("WAV determinístico byte a byte", () => {
  const s = gerarSistema(MARCA_DEMO);
  assert.ok(gerarWav(s.variantes[0].notas, s.timbre.harmonicos)
    .equals(gerarWav(s.variantes[0].notas, s.timbre.harmonicos)));
});

test("validação de marca", () => {
  assert.throws(() => gerarSistema({ nome: "", setor: "outro", personalidade: [] }));
  assert.throws(() => gerarSistema({ nome: "X", setor: "banco", personalidade: [] }));
});

test("mapa de uso cobre as variantes", () => {
  const s = gerarSistema(MARCA_DEMO);
  const usadas = new Set(s.mapaUso.map((u) => u.variante));
  for (const v of s.variantes) assert.ok(usadas.has(v.nome), v.nome);
});

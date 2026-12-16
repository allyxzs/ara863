import { gerarSistema, gerarWav, analisarWav } from "./nucleo.ts";
import type { Marca } from "./nucleo.ts";

export const MARCA_DEMO: Marca = { nome: "Casa Lume", setor: "cafeteria", personalidade: ["calma", "premium"] };

export function relatorioDemo(): string {
  const s = gerarSistema(MARCA_DEMO);
  const wav = gerarWav(s.variantes[0].notas, s.timbre.harmonicos);
  const a = analisarWav(wav);
  const linhas = [
    "ARA 863 · Branding Sonoro — sino de recepção (demo fixa, offline)",
    s.resumo, "",
    `Escala: ${s.escala} · timbre: ${s.timbre.nome} (harmônicos ${s.timbre.harmonicos.join(", ")})`, "",
    "Variantes:",
  ];
  for (const v of s.variantes) {
    linhas.push(`  ${v.nome.padEnd(10)} ${v.notas.map((n) => `${n.nome} ${n.frequencia}Hz`).join(" → ")}  (${v.duracao}s) — ${v.uso}`);
  }
  linhas.push("", "Mapa de uso:");
  for (const u of s.mapaUso) linhas.push(`  ${u.onde.padEnd(24)} ${u.variante.padEnd(10)} ${u.regra}`);
  linhas.push("", `WAV da principal: ${wav.length} bytes, ${a.amostras} amostras @ ${a.taxa} Hz, ${a.duracao}s, pico ${a.pico} (PCM 16 bits gerado por código)`);
  return linhas.join("\n") + "\n";
}

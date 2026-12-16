import { gerarSistema } from "./nucleo.ts";
import { MARCA_DEMO } from "./demo.ts";

// Piano-roll das variantes da demo. Determinístico byte a byte.
export function gerarGrafico(): string {
  const s = gerarSistema(MARCA_DEMO);
  const cores = ["#B8860B", "#2E6E5E", "#7A4A21", "#8C3B2E"];
  const partes = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 440" font-family="sans-serif">`,
    `<rect width="920" height="440" fill="#F7EFE0"/>`,
    `<text x="36" y="50" font-size="27" font-weight="700" fill="#33241A">${s.marca.nome} — assinatura sonora</text>`,
    `<text x="36" y="78" font-size="15" fill="#7A6753">${s.escala} · ${s.timbre.nome}</text>`,
  ];
  s.variantes.forEach((v, vi) => {
    const y0 = 118 + vi * 76;
    partes.push(`<text x="36" y="${y0 + 26}" font-size="16" font-weight="700" fill="#33241A">${v.nome}</text>`);
    partes.push(`<line x1="150" y1="${y0 + 20}" x2="884" y2="${y0 + 20}" stroke="#D8C6A8" stroke-width="2"/>`);
    for (const n of v.notas) {
      const x = 160 + n.inicio * 300;
      const wdt = Math.max(26, n.duracao * 300);
      const y = y0 + 34 - (n.midi - 55) * 2.2;
      partes.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${wdt.toFixed(1)}" height="13" rx="6" fill="${cores[vi]}"/>`);
      partes.push(`<text x="${x.toFixed(1)}" y="${(y - 5).toFixed(1)}" font-size="12" fill="#5C4633">${n.nome}</text>`);
    }
  });
  partes.push(`<text x="36" y="420" font-size="14" fill="#7A6753">tempo → · altura = nota · gerado pelo próprio ara863</text></svg>`);
  return partes.join("\n") + "\n";
}

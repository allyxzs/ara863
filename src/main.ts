import { readFileSync, writeFileSync } from "node:fs";
import { gerarSistema, gerarWav, analisarWav } from "./nucleo.ts";
import type { Marca } from "./nucleo.ts";
import { relatorioDemo } from "./demo.ts";
import { gerarGrafico } from "./grafico.ts";
import { servir, PORTA_PADRAO } from "./servidor.ts";

const VERSAO = "1.0.0";
const AJUDA = `ARA 863 — Branding Sonoro ${VERSAO}
O sino do balcão toca a assinatura da marca (TypeScript, zero dependências).

Uso:
  ./bin/ara863 demo                        Casa Lume (demo fixa)
  ./bin/ara863 logo exemplo/marca.json     sistema sonoro em JSON
  ./bin/ara863 logo exemplo/marca.json assinatura.wav
                                           idem + grava o WAV da principal
  ./bin/ara863 grafico [arquivo]           piano-roll das variantes em SVG
  ./bin/ara863 serve [--porta N]           balcão em http://127.0.0.1:${PORTA_PADRAO}
  ./bin/ara863 --version

Nada é enviado para a rede: o servidor escuta só em 127.0.0.1.
`;

const args = process.argv.slice(2);
const cmd = args[0] ?? "--help";
try {
  if (cmd === "--help" || cmd === "-h") console.log(AJUDA);
  else if (cmd === "--version" || cmd === "-v") console.log(`ARA 863 Branding Sonoro ${VERSAO}`);
  else if (cmd === "demo") process.stdout.write(relatorioDemo());
  else if (cmd === "grafico") {
    const destino = args[1] ?? "assets/grafico.svg";
    writeFileSync(destino, gerarGrafico());
    console.log(`gráfico gravado em ${destino}`);
  } else if (cmd === "logo") {
    if (!args[1]) throw new Error("uso: ara863 logo <marca.json> [saida.wav]");
    const marca = JSON.parse(readFileSync(args[1], "utf8")) as Marca;
    marca.personalidade = marca.personalidade ?? [];
    const s = gerarSistema(marca);
    if (args[2]) {
      const wav = gerarWav(s.variantes[0].notas, s.timbre.harmonicos);
      writeFileSync(args[2], wav);
      const a = analisarWav(wav);
      console.log(s.resumo);
      console.log(`WAV gravado em ${args[2]}: ${wav.length} bytes, ${a.duracao}s @ ${a.taxa} Hz, pico ${a.pico}`);
    } else {
      console.log(JSON.stringify(s, null, 2));
    }
  } else if (cmd === "serve") {
    const i = args.indexOf("--porta");
    servir(i >= 0 ? Number(args[i + 1]) : PORTA_PADRAO);
  } else throw new Error(`comando desconhecido "${cmd}" (veja --help)`);
} catch (e) {
  console.error(`erro: ${e instanceof Error ? e.message : String(e)}`);
  process.exit(1);
}

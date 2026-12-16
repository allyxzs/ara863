import { createServer } from "node:http";
import { gerarSistema, gerarWav } from "./nucleo.ts";
import type { Marca } from "./nucleo.ts";
import { MARCA_DEMO } from "./demo.ts";
import { PAGINA } from "./pagina.ts";

export const PORTA_PADRAO = 8630;

function json(res: import("node:http").ServerResponse, codigo: number, valor: unknown): void {
  res.writeHead(codigo, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(valor));
}

export function criarServidor() {
  return createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    if (url.pathname === "/") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(PAGINA);
    } else if (url.pathname === "/api/health") {
      json(res, 200, { ok: true, agente: "ara863", porta: PORTA_PADRAO });
    } else if (url.pathname === "/api/demo") {
      json(res, 200, gerarSistema(MARCA_DEMO));
    } else if (url.pathname === "/api/logo" && req.method === "POST") {
      let corpo = "";
      req.on("data", (p) => { corpo += p; if (corpo.length > 1_000_000) req.destroy(); });
      req.on("end", () => {
        try {
          const marca = JSON.parse(corpo) as Marca;
          marca.personalidade = marca.personalidade ?? [];
          const s = gerarSistema(marca);
          const wav = gerarWav(s.variantes[0].notas, s.timbre.harmonicos);
          json(res, 200, { ...s, wavBase64: wav.toString("base64") });
        } catch (e) {
          json(res, 400, { erro: e instanceof Error ? e.message : String(e) });
        }
      });
    } else {
      json(res, 404, { erro: "rota não encontrada" });
    }
  });
}

export function servir(porta = PORTA_PADRAO): void {
  criarServidor().listen(porta, "127.0.0.1", () => {
    console.log(`ARA 863 · Branding Sonoro em http://127.0.0.1:${porta} (só local)`);
  });
}

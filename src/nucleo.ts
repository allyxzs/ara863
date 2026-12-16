// nucleo.ts — logo sonoro procedural: notas, timbre, variantes e WAV PCM
// próprio (16 bits, mono), sem nenhuma dependência.

export interface Marca {
  nome: string;
  setor: string; // cafeteria | tecnologia | saude | educacao | varejo | outro
  personalidade: string[]; // ex.: ["calma","premium"] ou ["energetica","jovem"]
}

export interface Nota {
  nome: string;
  midi: number;
  frequencia: number; // Hz
  inicio: number; // s
  duracao: number; // s
}

export interface Variante {
  nome: string;
  uso: string;
  notas: Nota[];
  duracao: number;
}

export interface SistemaSonoro {
  marca: Marca;
  escala: string;
  timbre: { nome: string; harmonicos: number[] };
  variantes: Variante[];
  mapaUso: { onde: string; variante: string; regra: string }[];
  resumo: string;
}

const NOMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
export const TAXA = 22050;

export function hashTexto(s: string): number {
  let h = 2166136261;
  for (const ch of s.toLowerCase().trim()) {
    h ^= ch.codePointAt(0) ?? 0;
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function midiParaHz(midi: number): number {
  return Math.round(440 * Math.pow(2, (midi - 69) / 12) * 100) / 100;
}

export function nomeNota(midi: number): string {
  return NOMES[((midi % 12) + 12) % 12] + (Math.floor(midi / 12) - 1);
}

export function validar(m: Marca): void {
  if (!m.nome?.trim()) throw new Error("nome da marca é obrigatório");
  const setores = ["cafeteria", "tecnologia", "saude", "educacao", "varejo", "outro"];
  if (!setores.includes(m.setor)) throw new Error(`setor "${m.setor}" inválido (use ${setores.join(", ")})`);
}

function timbreDe(setor: string): { nome: string; harmonicos: number[] } {
  const mapa: Record<string, { nome: string; harmonicos: number[] }> = {
    cafeteria: { nome: "sino de balcão (latão quente)", harmonicos: [1, 0.55, 0.28, 0.1] },
    tecnologia: { nome: "pulso digital limpo", harmonicos: [1, 0.3, 0.08] },
    saude: { nome: "diapasão suave", harmonicos: [1, 0.18, 0.04] },
    educacao: { nome: "marimba de madeira", harmonicos: [1, 0.42, 0.12, 0.03] },
    varejo: { nome: "caixa registradora alegre", harmonicos: [1, 0.6, 0.35, 0.18, 0.06] },
    outro: { nome: "sino neutro", harmonicos: [1, 0.4, 0.15] },
  };
  return mapa[setor];
}

// Sequência principal: pentatônica maior a partir de uma tônica derivada do
// nome; personalidade calma desce e espaça, energética sobe e acelera.
function sequencia(m: Marca): { graus: number[]; passo: number; tonica: number } {
  const h = hashTexto(m.nome + m.setor);
  const tonica = 60 + (h % 7); // C4..G4
  const calma = m.personalidade.some((p) => ["calma", "premium", "serena"].includes(p));
  const energica = m.personalidade.some((p) => ["energetica", "jovem", "ousada"].includes(p));
  const padroes = calma
    ? [[7, 4, 2, 0], [9, 7, 4, 2, 0]]
    : energica
      ? [[0, 4, 7, 12, 9], [0, 2, 7, 9, 12]]
      : [[0, 4, 7, 4], [0, 7, 9, 7, 4]];
  return { graus: padroes[h % padroes.length], passo: calma ? 0.42 : energica ? 0.24 : 0.32, tonica };
}

function montarNotas(graus: number[], tonica: number, passo: number, ultimaLonga = true): Nota[] {
  return graus.map((g, i) => {
    const midi = tonica + g;
    const dur = ultimaLonga && i === graus.length - 1 ? passo * 2.4 : passo * 0.92;
    return {
      nome: nomeNota(midi), midi, frequencia: midiParaHz(midi),
      inicio: Math.round(i * passo * 1000) / 1000, duracao: Math.round(dur * 1000) / 1000,
    };
  });
}

export function gerarSistema(marca: Marca): SistemaSonoro {
  validar(marca);
  const { graus, passo, tonica } = sequencia(marca);
  const principal = montarNotas(graus, tonica, passo);
  const variantes: Variante[] = [
    { nome: "principal", uso: "abertura de vídeo, vinheta e tela inicial", notas: principal, duracao: 0 },
    { nome: "curta", uso: "notificação e confirmação rápida", notas: montarNotas(graus.slice(-2), tonica, passo * 0.8), duracao: 0 },
    { nome: "sucesso", uso: "pagamento aprovado, tarefa concluída", notas: montarNotas([0, 4, 7, 12], tonica, passo * 0.75), duracao: 0 },
    { nome: "alerta", uso: "erro gentil e atenção", notas: montarNotas([-5, -5], tonica, passo * 1.1, false), duracao: 0 },
  ];
  for (const v of variantes) {
    const fim = Math.max(...v.notas.map((n) => n.inicio + n.duracao));
    v.duracao = Math.round(fim * 1000) / 1000;
  }
  const timbre = timbreDe(marca.setor);
  return {
    marca, escala: `pentatônica maior em ${nomeNota(tonica)}`, timbre, variantes,
    mapaUso: [
      { onde: "vídeo e vinheta", variante: "principal", regra: "sempre inteira, nunca cortada no meio" },
      { onde: "app e notificações", variante: "curta", regra: "volume 12 dB abaixo da principal" },
      { onde: "confirmações", variante: "sucesso", regra: "só em conclusão real, sem repetir em loop" },
      { onde: "erros", variante: "alerta", regra: "uma vez por erro; nunca junto da principal" },
      { onde: "espera telefônica", variante: "principal", regra: "uma vez a cada 30 s, com silêncio entre elas" },
    ],
    resumo: `${marca.nome} (${marca.setor}): ${principal.map((n) => n.nome).join(" → ")} em ${timbre.nome}, ${variantes[0].duracao}s na variante principal.`,
  };
}

// gerarWav sintetiza PCM 16 bits mono com harmônicos e envelope por nota.
export function gerarWav(notas: Nota[], harmonicos: number[], taxa = TAXA): Buffer {
  const total = Math.ceil(Math.max(...notas.map((n) => n.inicio + n.duracao)) * taxa) + Math.floor(taxa * 0.05);
  const amostras = new Float64Array(total);
  for (const nota of notas) {
    const ini = Math.floor(nota.inicio * taxa);
    const len = Math.floor(nota.duracao * taxa);
    for (let i = 0; i < len && ini + i < total; i++) {
      const t = i / taxa;
      const ataque = Math.min(1, i / (taxa * 0.008));
      const envelope = ataque * Math.exp(-3.2 * (i / len));
      let v = 0;
      harmonicos.forEach((amp, k) => { v += amp * Math.sin(2 * Math.PI * nota.frequencia * (k + 1) * t); });
      amostras[ini + i] += v * envelope;
    }
  }
  let pico = 0;
  for (const v of amostras) pico = Math.max(pico, Math.abs(v));
  const ganho = pico > 0 ? 0.82 / pico : 1;
  const buf = Buffer.alloc(44 + total * 2);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + total * 2, 4); buf.write("WAVE", 8);
  buf.write("fmt ", 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22); buf.writeUInt32LE(taxa, 24); buf.writeUInt32LE(taxa * 2, 28);
  buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write("data", 36); buf.writeUInt32LE(total * 2, 40);
  for (let i = 0; i < total; i++) {
    const v = Math.max(-1, Math.min(1, amostras[i] * ganho));
    buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  return buf;
}

export function analisarWav(buf: Buffer): { taxa: number; amostras: number; duracao: number; pico: number } {
  if (buf.length < 44 || buf.toString("ascii", 0, 4) !== "RIFF") throw new Error("não é um WAV RIFF");
  const taxa = buf.readUInt32LE(24);
  const amostras = buf.readUInt32LE(40) / 2;
  let pico = 0;
  for (let i = 0; i < amostras; i++) pico = Math.max(pico, Math.abs(buf.readInt16LE(44 + i * 2)) / 32767);
  return { taxa, amostras, duracao: Math.round((amostras / taxa) * 1000) / 1000, pico: Math.round(pico * 1000) / 1000 };
}

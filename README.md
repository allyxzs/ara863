# ARA 863 · Branding Sonoro

![demo](assets/demo.gif)

![logo](assets/logo.svg)

**Toque o sino do balcão: a assinatura sonora da sua marca, fundida aqui mesmo.**

Logo sonoro procedural 100% local e privado (TypeScript no Node 22+, zero
dependências, sem nuvem). Do nome, do setor e da personalidade da marca nascem
as notas (pentatônica maior, tônica derivada do nome), o timbre (harmônicos
por setor: sino de latão, diapasão, marimba…) e quatro variantes de uso —
principal, curta, sucesso e alerta — com mapa de uso e o WAV gerado pelo
próprio código, em PCM 16 bits, sem biblioteca de áudio.

![print do balcão de marca](assets/print.png)

![piano-roll das variantes](assets/grafico.svg)

## O que faz

- **Assinatura determinística**: mesma marca, mesmas notas, sempre.
  Personalidade calma/premium desce e espaça; energética/jovem sobe e acelera.
- **Timbre por setor**: cafeteria soa sino de balcão, saúde diapasão suave,
  tecnologia pulso digital, educação marimba, varejo caixa alegre.
- **Quatro variantes** com uso definido e **mapa de uso** (vídeo, app,
  confirmações, erros, espera telefônica) com regras de volume e repetição.
- **WAV por código**: síntese PCM 16 bits mono a 22050 Hz com harmônicos e
  envelope por nota, normalizado sem clipar — pronto para vinheta e app.
- **Balcão tocável**: sino de latão e fichas de variante que tocam via
  WebAudio local, direto no navegador, sem enviar nada para a rede.

## Exemplo conferido (demo fixa e offline)

```text
ARA 863 · Branding Sonoro — sino de recepção (demo fixa, offline)
Casa Lume (cafeteria): G4 → E4 → D4 → C4 em sino de balcão (latão quente), 2.268s na variante principal.

Escala: pentatônica maior em C4 · timbre: sino de balcão (latão quente) (harmônicos 1, 0.55, 0.28, 0.1)

Variantes:
  principal  G4 392Hz → E4 329.63Hz → D4 293.66Hz → C4 261.63Hz  (2.268s) — abertura de vídeo, vinheta e tela inicial
  curta      D4 293.66Hz → C4 261.63Hz  (1.142s) — notificação e confirmação rápida
  sucesso    C4 261.63Hz → E4 329.63Hz → G4 392Hz → C5 523.25Hz  (1.701s) — pagamento aprovado, tarefa concluída
  alerta     G3 196Hz → G3 196Hz  (0.887s) — erro gentil e atenção

Mapa de uso:
  vídeo e vinheta          principal  sempre inteira, nunca cortada no meio
  app e notificações       curta      volume 12 dB abaixo da principal
  confirmações             sucesso    só em conclusão real, sem repetir em loop
  erros                    alerta     uma vez por erro; nunca junto da principal
  espera telefônica        principal  uma vez a cada 30 s, com silêncio entre elas

WAV da principal: 102268 bytes, 51112 amostras @ 22050 Hz, 2.318s, pico 0.82 (PCM 16 bits gerado por código)
```

## Como rodar

```sh
./bin/ara863 demo                                   # Casa Lume
./bin/ara863 logo exemplo/marca.json                # sistema em JSON
./bin/ara863 logo exemplo/marca.json assinatura.wav # + WAV da principal
./bin/ara863 grafico assets/grafico.svg             # piano-roll das variantes
./bin/ara863 serve                                  # balcão em http://127.0.0.1:8630
make check                                          # testes + diffs
```

Requer Node 22.18+ (type stripping nativo, sem build).

## API local (127.0.0.1:8630)

- `GET /api/health` → `{"ok":true,"agente":"ara863","porta":8630}`
- `GET /api/demo` → sistema sonoro da Casa Lume
- `POST /api/logo` com `{"nome","setor","personalidade":[...]}` → notas,
  variantes, mapa de uso e `wavBase64` da variante principal

## Testes

`node --test tests/*.test.ts` cobre determinismo, variantes e durações,
efeito da personalidade, frequências, WAV válido/sem clipar e byte a byte,
validação, demo/gráfico e o servidor (health/demo/POST/página). `make check`
confere ainda o gráfico byte a byte e roda demo e exemplo.

## Privacidade

Tudo roda na sua máquina: o servidor escuta só em `127.0.0.1`, sem rede
externa, sem CDN e sem telemetria. A marca e o som não saem do balcão.

## Licença

MIT © 2026 allyxzs — veja [LICENSE](LICENSE).

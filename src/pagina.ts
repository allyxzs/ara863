// Balcão de marca: tampo de madeira escura, sino de latão, diapasão e
// fichas de variante. Tocar usa WebAudio local, sem rede.
export const PAGINA = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>ARA 863 · Branding Sonoro</title><style>
*{box-sizing:border-box}body{margin:0;font-family:Georgia,serif;color:#33241a;
background:linear-gradient(#e9dcc3 0 46%,#6e4a2a 46% 48%,#7d5633 48% 100%);min-height:100vh}
header{text-align:center;padding:26px 20px 6px}header h1{margin:0;font-size:32px;letter-spacing:1px}
header p{font-style:italic;color:#6b543f;margin:5px 0 0}
.balcao{display:grid;grid-template-columns:320px 1fr;gap:26px;max-width:1060px;margin:18px auto;padding:0 22px 40px;align-items:start}
@media(max-width:820px){.balcao{grid-template-columns:1fr}}
.ficha{background:#fdf8ec;border:1px solid #d8c6a8;border-radius:8px;padding:20px;box-shadow:0 12px 24px #0005}
.ficha h2{margin:0 0 10px;font-size:19px;border-bottom:2px solid #e3d3ae;padding-bottom:6px}
label{display:block;font-size:12px;letter-spacing:.8px;font-variant:small-caps;margin:11px 0 3px}
input,select{width:100%;padding:8px;border:1px solid #c9b48c;border-radius:4px;background:#fffdf4;font:inherit}
button{margin-top:16px;width:100%;padding:11px;border:0;border-radius:6px;background:#8c6a1d;color:#fff8e6;font:inherit;font-weight:700;cursor:pointer}
.sino-area{text-align:center;padding-top:8px}
.sino{width:190px;height:150px;margin:0 auto;position:relative;cursor:pointer;transition:transform .12s}
.sino:active{transform:scale(.96)}
.cupula{position:absolute;left:15px;right:15px;top:34px;height:92px;border-radius:90px 90px 14px 14px;
background:radial-gradient(circle at 36% 26%,#ffe9a8,#d9a93c 46%,#9a7014 82%);box-shadow:0 14px 24px #0007,inset 0 -10px 16px #0005}
.botao-sino{position:absolute;left:50%;top:8px;transform:translateX(-50%);width:34px;height:34px;border-radius:50%;
background:radial-gradient(circle at 36% 30%,#fff2c4,#c9962a 70%);box-shadow:0 4px 8px #0006}
.base-sino{position:absolute;left:0;right:0;top:126px;height:16px;border-radius:8px;background:linear-gradient(#5a3d22,#3d2812);box-shadow:0 8px 14px #0008}
.diapasao{font-size:15px;color:#fdf3da;font-style:italic;margin-top:14px;text-shadow:0 1px 2px #000a}
.variantes{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px;margin-top:22px}
.variante{background:#fdf8ec;border-radius:10px;padding:14px;box-shadow:0 10px 20px #0006;text-align:left}
.variante b{font-variant:small-caps;letter-spacing:.6px}.variante .notas{font-size:19px;margin:6px 0}
.variante span{font-size:13px;color:#7a6753}.variante button{margin-top:10px;padding:8px}
#resumo{text-align:center;color:#fdf3da;font-style:italic;padding:0 22px 26px;text-shadow:0 1px 2px #000a}
</style></head><body>
<header><h1>Branding Sonoro</h1><p>toque o sino do balcão: a assinatura da sua marca, gerada aqui mesmo.</p></header>
<div class="balcao">
<section class="ficha"><h2>Ficha da marca</h2>
<label>Nome</label><input id="nome" value="Casa Lume">
<label>Setor</label><select id="setor"><option>cafeteria</option><option>tecnologia</option><option>saude</option><option>educacao</option><option>varejo</option><option>outro</option></select>
<label>Personalidade (separada por vírgula)</label><input id="pers" value="calma, premium">
<button id="gerar">Fundir a assinatura</button>
<p style="font-size:13px;color:#7a6753">calma/premium desce e espaça; energetica/jovem sobe e acelera. O WAV sai do próprio código, em PCM.</p></section>
<section class="sino-area">
<div class="sino" id="sino" title="tocar a variante principal"><div class="botao-sino"></div><div class="cupula"></div><div class="base-sino"></div></div>
<div class="diapasao" id="diapasao">diapasão afinado — clique no sino</div>
<div class="variantes" id="variantes"></div>
</section></div><p id="resumo"></p>
<script>
const $=id=>document.getElementById(id); let sistema=null, ctx=null;
function tocar(v){
 ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();
 const t0=ctx.currentTime+0.05;
 for(const n of v.notas){
  const g=ctx.createGain(); g.connect(ctx.destination);
  g.gain.setValueAtTime(0.0001,t0+n.inicio);
  g.gain.exponentialRampToValueAtTime(0.32,t0+n.inicio+0.01);
  g.gain.exponentialRampToValueAtTime(0.0001,t0+n.inicio+n.duracao);
  sistema.timbre.harmonicos.forEach((amp,k)=>{
   const o=ctx.createOscillator(),og=ctx.createGain();
   o.frequency.value=n.frequencia*(k+1); og.gain.value=amp;
   o.connect(og); og.connect(g); o.start(t0+n.inicio); o.stop(t0+n.inicio+n.duracao+0.05);
  });
 }
}
async function gerar(){
 const corpo={nome:$("nome").value,setor:$("setor").value,personalidade:$("pers").value.split(",").map(s=>s.trim()).filter(Boolean)};
 const r=await fetch("/api/logo",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(corpo)});
 const s=await r.json(); if(!r.ok){$("resumo").textContent=s.erro||"erro";return}
 sistema=s;
 $("diapasao").textContent=s.escala+" · "+s.timbre.nome;
 $("variantes").innerHTML=s.variantes.map((v,i)=>'<div class="variante"><b>'+v.nome+'</b><div class="notas">'
  +v.notas.map(n=>n.nome).join(" → ")+'</div><span>'+v.duracao+'s · '+v.uso+'</span>'
  +'<button data-i="'+i+'">tocar</button></div>').join("");
 document.querySelectorAll(".variante button").forEach(b=>b.onclick=()=>tocar(sistema.variantes[+b.dataset.i]));
 $("resumo").textContent=s.resumo;
}
$("gerar").onclick=gerar;
$("sino").onclick=()=>{ if(sistema) tocar(sistema.variantes[0]); };
gerar();
</script></body></html>`;

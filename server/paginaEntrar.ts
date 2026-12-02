/**
 * Página de login do Diamante Business (/diamante/entrar), para alunas e mentoras. HTML do próprio
 * Worker, sem depender da tela da equipe: só o formulário, que chama POST /api/ped/entrar.
 */
/** Símbolo do Centro Liderar (o mesmo do menu do sistema e do backoffice). */
const DIAMANTE = `<svg viewBox="0 0 40 28" width="36" height="25" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 26 14 6l7 11 5-7 12 16Z"/><path d="M14 6l-4 20M14 6l6 20M26 10l-2 16"/></svg>`

export function paginaEntrar(): Response {
  const html = `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Entrar · Diamante Business · Centro Liderar</title>
<meta name="theme-color" content="#ebe4da">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400..700&family=Playfair+Display:wght@500..700&display=swap">
<meta name="robots" content="noindex">
<style>
:root{--vinho:#66293a;--vinho-escuro:#3b232a;--vinho-hover:#522131;--dourado:#a07a4f;--dourado-claro:#dcc7a8;--fundo:#ebe4da;--tinta:#2c2522;--suave:#574d47;--linha:#e9e2da;--linha-forte:#d9cfc4;--erro:#b3261e;--erro-suave:#fbe9e7;--sans:'Inter',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;--display:'Playfair Display',Georgia,'Times New Roman',serif}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;font-family:var(--sans);-webkit-font-smoothing:antialiased;color:var(--tinta);background:var(--fundo);display:grid;grid-template-columns:minmax(0,1fr)}
@media(min-width:900px){body{grid-template-columns:minmax(0,1.1fr) minmax(0,1fr)}}
.lado{display:none;background:radial-gradient(120% 90% at 20% 10%,#66444d 0%,var(--vinho-escuro) 60%);color:#f5efe7;padding:56px;flex-direction:column;justify-content:space-between}
@media(min-width:900px){.lado{display:flex}}
.lado h2{font-family:var(--display);text-wrap:balance;font-size:2.4rem;line-height:1.15;margin:0 0 16px;font-weight:600}
.lado p{max-width:30rem;color:#c9b3ab;line-height:1.6;margin:0}
.marca{display:flex;align-items:center;gap:12px}
.marca .icone{display:grid;place-items:center;color:#fff}
.marca b{display:block;font-weight:600;font-size:1rem}
.marca span{display:block;font-size:.8rem;opacity:.75}
.lado .rodape{font-size:.8rem;color:#c9b3ab}
main{display:flex;align-items:center;justify-content:center;padding:32px 16px}
.cartao{width:100%;max-width:400px;background:#fff;border:1px solid var(--linha);border-radius:12px;padding:32px 28px;box-shadow:0 1px 2px rgb(44 37 34/.05),0 8px 20px -14px rgb(44 37 34/.35)}
.cartao .marca{margin-bottom:28px;color:var(--vinho)}
.cartao .marca .icone{color:var(--vinho)}.cartao .marca span{color:var(--suave);opacity:1}
@media(min-width:900px){.cartao .marca{display:none}}
h1{font-family:var(--display);font-weight:600;font-size:1.8rem;margin:0 0 6px;color:var(--tinta)}
.sub{margin:0 0 24px;color:var(--suave);font-size:.95rem}
label{display:block;font-weight:600;font-size:.9rem;margin:16px 0 6px}
input{width:100%;font:inherit;padding:11px 12px;border:1px solid var(--linha-forte);border-radius:8px;background:#fff;color:var(--tinta)}
input:focus-visible{outline:2px solid var(--vinho);outline-offset:1px;border-color:var(--vinho)}a:focus-visible,button:focus-visible{outline:2px solid var(--vinho);outline-offset:2px}
.linha{display:flex;justify-content:space-between;align-items:baseline}
.linha a{font-size:.85rem}
a{color:var(--vinho);font-weight:600}
button{margin-top:22px;width:100%;font:inherit;font-weight:600;padding:12px;border:0;border-radius:8px;background:var(--vinho);color:#fff;cursor:pointer;touch-action:manipulation}
button:hover{background:var(--vinho-hover)}
button[disabled]{opacity:.65;cursor:wait}
.erro{display:none;margin:16px 0 0;padding:10px 12px;border-radius:8px;background:var(--erro-suave);color:var(--erro);font-size:.9rem}
.erro.ativo{display:block}
.dicas{margin:22px 0 0;padding:0;list-style:none;font-size:.85rem;color:var(--suave);line-height:1.5}
.dicas li+li{margin-top:6px}
.equipe{margin-top:22px;padding-top:16px;border-top:1px solid var(--linha);font-size:.85rem;color:var(--suave);text-align:center}
</style></head>
<body>
<aside class="lado">
  <div class="marca"><span class="icone">${DIAMANTE}</span><div translate="no"><b>Centro Liderar</b><span>Diamante Business</span></div></div>
  <div><h2>Sua jornada empresarial, em um só lugar.</h2><p>Alunas acompanham o plano, as mentorias, as aulas e a biblioteca. Mentoras veem as alunas que acompanham, a agenda e os encontros.</p></div>
  <p class="rodape">Centro Liderar · Diamante Business</p>
</aside>
<main>
  <div class="cartao">
    <div class="marca"><span class="icone">${DIAMANTE}</span><div translate="no"><b>Centro Liderar</b><span>Diamante Business</span></div></div>
    <h1>Entrar</h1>
    <p class="sub">Área das alunas e das mentoras.</p>
    <form id="form" novalidate>
      <label for="email">E-mail</label>
      <input id="email" name="email" type="email" autocomplete="email" required autofocus>
      <div class="linha"><label for="senha">Senha</label><a href="/portal/recuperar-senha">Esqueci minha senha</a></div>
      <input id="senha" name="senha" type="password" autocomplete="current-password" required>
      <p id="erro" class="erro" role="alert"></p>
      <button id="botao" type="submit">Entrar</button>
    </form>
    <ul class="dicas">
      <li><b>Primeiro acesso?</b> Use o link do convite que chegou no seu e-mail para criar a senha.</li>
      <li><b>Mentora:</b> se esqueceu a senha, peça à administração para redefinir.</li>
    </ul>
    <p class="equipe">Administração, Coordenação e Suporte: <a href="/entrar">entrar pelo backoffice</a></p>
  </div>
</main>
<script>
(function(){
  var f=document.getElementById('form'),b=document.getElementById('botao'),e=document.getElementById('erro');
  function falhar(m){e.textContent=m;e.className='erro ativo';b.disabled=false;b.textContent='Entrar'}
  f.addEventListener('submit',function(ev){
    ev.preventDefault();
    var email=f.email.value.trim(),senha=f.senha.value;
    if(!email||!senha)return falhar('Informe o e-mail e a senha.');
    b.disabled=true;b.textContent='Entrando…';e.className='erro';
    fetch('/api/ped/entrar',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-CL-App':'1'},body:JSON.stringify({email:email,senha:senha})})
      .then(function(r){return r.json().catch(function(){return{}}).then(function(d){return{ok:r.ok,d:d}})})
      .then(function(x){if(x.ok&&x.d.destino)location.assign(x.d.destino);else falhar(x.d.erro||'Não foi possível entrar. Tente novamente.')})
      .catch(function(){falhar('Sem conexão. Confira a internet e tente novamente.')});
  });
})();
</script>
</body></html>`
  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Frame-Options': 'DENY',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'same-origin',
    },
  })
}

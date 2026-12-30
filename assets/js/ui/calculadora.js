// v52: calculadora nos campos de valor e km (modulo isolado)
(function(){
 const CAMPOS={receitaValor:'Valor da receita',despesaValor:'Valor da despesa',receitaKm:'KM rodado'};
 let campoAtual=null,expressao='';
 function avaliar(expr){
  const s=expr.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-').replace(/,/g,'.').replace(/\s/g,'');
  if(!s||!/^[0-9+\-*/.()]+$/.test(s))return null;
  let i=0;
  function numero(){
   const ini=i;
   if(s[i]==='-'||s[i]==='+')i++;
   while(i<s.length&&/[0-9.]/.test(s[i]))i++;
   const n=parseFloat(s.slice(ini,i));
   return isNaN(n)?null:n;
  }
  function termo(){
   let v=numero();if(v===null)return null;
   while(s[i]==='*'||s[i]==='/'){
    const op=s[i++],n=numero();if(n===null)return null;
    v=op==='*'?v*n:(n===0?null:v/n);if(v===null)return null;
   }
   return v;
  }
  let total=termo();if(total===null)return null;
  while(s[i]==='+'||s[i]==='-'){
   const op=s[i++],n=termo();if(n===null)return null;
   total=op==='+'?total+n:total-n;
  }
  return i===s.length?total:null;
 }
 function fmt(n){
  return n.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
 }
 function montar(){
  if(document.getElementById('calcOverlay'))return;
  const ov=document.createElement('div');
  ov.id='calcOverlay';ov.className='calc-overlay';
  const teclas=['C','⌫','÷','×','7','8','9','−','4','5','6','+','1','2','3','=','⌨','0',',','✓'];
  ov.innerHTML='<div class="calc-sheet" role="dialog" aria-label="Calculadora">'
   +'<div class="calc-topo"><strong id="calcTitulo">Calculadora</strong>'
   +'<button type="button" class="calc-fechar" data-calc="fechar" aria-label="Fechar">✕</button></div>'
   +'<div class="calc-visor"><div id="calcExpr" class="calc-expr">0</div>'
   +'<div id="calcResultado" class="calc-resultado"></div></div>'
   +'<div class="calc-teclas">'
   +teclas.map(t=>'<button type="button" class="calc-tecla'
     +('÷×−+'.includes(t)?' calc-op':'')
     +(t==='✓'?' calc-ok':'')
     +(t==='C'?' calc-limpar':'')
     +'" data-calc="'+t+'">'+(t==='✓'?'Confirmar':t)+'</button>').join('')
   +'</div></div>';
  document.body.appendChild(ov);
  ov.addEventListener('pointerdown',e=>{
   const btn=e.target.closest('[data-calc]');if(!btn)return;
   btn.classList.add('pressionada');
   if(navigator.vibrate)navigator.vibrate(btn.getAttribute('data-calc')==='✓'?18:8);
  });
  ['pointerup','pointercancel','pointerleave'].forEach(ev=>
   ov.addEventListener(ev,e=>{
    const btn=e.target.closest&&e.target.closest('[data-calc]');
    if(btn)btn.classList.remove('pressionada');
   }));
  ov.addEventListener('click',e=>{
   if(e.target===ov){fechar();return;}
   const btn=e.target.closest('[data-calc]');if(!btn)return;
   tecla(btn.getAttribute('data-calc'));
  });
 }
 function atualizarVisor(){
  const exprEl=document.getElementById('calcExpr');
  const resEl=document.getElementById('calcResultado');
  exprEl.textContent=expressao||'0';
  exprEl.classList.remove('calc-pulso');void exprEl.offsetWidth;exprEl.classList.add('calc-pulso');
  const r=avaliar(expressao);
  const temConta=/[+×÷]/.test(expressao)||expressao.indexOf('−')>0;
  resEl.textContent=(r!==null&&temConta)?'= '+fmt(r):'';
 }
 function abrir(input){
  montar();campoAtual=input;input.blur();
  document.getElementById('calcTitulo').textContent=CAMPOS[input.id]||'Calculadora';
  const v=parseFloat(input.value);
  expressao=isNaN(v)||v===0?'':String(v).replace('.',',');
  atualizarVisor();
  document.getElementById('calcOverlay').classList.add('show');
 }
 function fechar(){
  const ov=document.getElementById('calcOverlay');
  if(ov)ov.classList.remove('show');
  campoAtual=null;
 }
 function confirmar(){
  const r=avaliar(expressao);
  if(r===null||!campoAtual){fechar();return;}
  const campo=campoAtual;
  campo.value=Math.round(r*100)/100;
  campo.classList.remove('campo-pulso');void campo.offsetWidth;campo.classList.add('campo-pulso');
  setTimeout(()=>campo.classList.remove('campo-pulso'),650);
  campoAtual.dispatchEvent(new Event('input',{bubbles:true}));
  campoAtual.dispatchEvent(new Event('change',{bubbles:true}));
  fechar();
 }
 function tecla(t){
  if(t==='fechar'){fechar();return;}
  if(t==='⌨'){
   const input=campoAtual;fechar();
   if(input){input.removeAttribute('inputmode');input.focus();}
   return;
  }
  if(t==='✓'||t==='='){
   const r=avaliar(expressao);
   if(t==='='&&r!==null){expressao=fmt(r).replace(/\./g,'');atualizarVisor();return;}
   confirmar();return;
  }
  if(t==='C'){expressao='';}
  else if(t==='⌫'){expressao=expressao.slice(0,-1);}
  else if('÷×−+'.includes(t)){
   if(!expressao&&t!=='−')return;
   expressao=/[÷×−+]$/.test(expressao)?expressao.slice(0,-1)+t:expressao+t;
  }
  else if(t===','){
   const ultimo=expressao.split(/[÷×−+]/).pop();
   if(!ultimo.includes(','))expressao+=(ultimo?'': '0')+',';
  }
  else{expressao+=t;}
  atualizarVisor();
 }
 document.addEventListener('keydown',e=>{
  const ov=document.getElementById('calcOverlay');
  if(!ov||!ov.classList.contains('show'))return;
  const mapa={'Enter':'✓','=':'=','Escape':'fechar','Backspace':'⌫','Delete':'C',
   '+':'+','-':'−','*':'×','/':'÷',',':',','.':','};
  if(/^[0-9]$/.test(e.key)){e.preventDefault();tecla(e.key);}
  else if(mapa[e.key]){e.preventDefault();tecla(mapa[e.key]);}
 });
 document.addEventListener('DOMContentLoaded',()=>{
  Object.keys(CAMPOS).forEach(id=>{
   const input=document.getElementById(id);if(!input)return;
   input.setAttribute('inputmode','none');
   input.addEventListener('click',()=>abrir(input));
   input.addEventListener('focus',()=>{
    if(input.getAttribute('inputmode')==='none')abrir(input);
   });
  });
 });
})();

/* ===== Painel Mentoring · camada "Centro de Comando" v1 (22/12/2026) =====
   Usa window.__MNT = {P, A, R, FIN, PLN, CTR, dono}, publicado pelo render() do painel. Só lê. */
(function(){
  var D=document,$=function(s,r){return (r||D).querySelector(s)},$$=function(s,r){return [].slice.call((r||D).querySelectorAll(s))};
  var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function nz(x){return String(x||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
  var BRL=function(v){return 'R$ '+Math.round(v||0).toLocaleString('pt-BR')};
  function pd(s){if(!s)return null;var a=s.split('-').map(Number);return new Date(a[0],a[1]-1,a[2])}
  function hojeD(){var n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())}
  var LBL={'Mentoria ligação':'Ligação lead','Mentoria call':'Call lead','Mentoria onboard':'Onboard'};
  var tip=D.createElement('div');tip.id='mmTip';D.body.appendChild(tip);
  function tipOn(ev,h){tip.innerHTML=h;tip.classList.add('on');var x=ev.clientX+14,y=ev.clientY+14;if(x+tip.offsetWidth>innerWidth-8)x=ev.clientX-tip.offsetWidth-14;if(y+tip.offsetHeight>innerHeight-8)y=ev.clientY-tip.offsetHeight-14;tip.style.left=x+'px';tip.style.top=y+'px'}
  function tipOff(){tip.classList.remove('on')}
  function bindTip(el,fn){el.addEventListener('mousemove',function(e){tipOn(e,fn())});el.addEventListener('mouseleave',tipOff)}
  function countUp(el,to,fmt,ms){fmt=fmt||String;if(RM){el.textContent=fmt(to);return}var t0=null;function f(ts){if(!t0)t0=ts;var k=Math.min(1,(ts-t0)/(ms||1100));el.textContent=fmt(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)}requestAnimationFrame(f);setTimeout(function(){el.textContent=fmt(to)},(ms||1100)+400)}

  var cc=null, primeira=true, prox=null;
  function montar(){
    var M=window.__MNT; if(!M) return;
    var sec=$('section[data-v="painel"]'); if(!sec) return;
    if(!cc){cc=D.createElement('div');cc.id='mmCC';var h2=$('h2',sec);sec.insertBefore(cc,h2?h2.nextSibling:sec.firstChild)}
    var pessoas=[],ag=[]; M.P.forEach(function(v,k){pessoas.push(Object.assign({id:k},v))}); M.A.forEach(function(v,k){ag.push(Object.assign({id:k},v))});
    var leads=pessoas.filter(function(p){return p.tipo!=='Mentorando'}), ment=pessoas.filter(function(p){return p.tipo==='Mentorando'});
    var real=ag.filter(function(a){return a.status==='Realizada'});
    function uniq(t){var s={};real.forEach(function(a){if(a.tipo===t)s[a.pid]=1});return Object.keys(s).length}
    var nLig=uniq('Mentoria ligação'), nCall=uniq('Mentoria call');
    var etapas=[['Contatos no funil',pessoas.length,'Todas as pessoas cadastradas (leads e mentorandos)'],['Ligações realizadas',nLig,'Pessoas com ligação marcada como Realizada na agenda'],['Calls realizadas',nCall,'Pessoas com call marcada como Realizada na agenda'],['Mentorandos',ment.length,'Pessoas que entraram na mentoria']];
    // financeiro
    var contr=0,receb=0,prox30=0,venc=0,hj=hojeD(),lim=new Date(hj.getTime()+30*864e5);
    M.FIN&&M.FIN.forEach(function(f,id){ if(id==='cfg'||!f) return;
      var tot=(+f.entrada||0); (f.parcelas||[]).forEach(function(p){tot+=(+p.valor||0)}); contr+=(+f.valorTotal||tot);
      if(f.entradaPaga) receb+=(+f.entradaValorPago||+f.entrada||0);
      (f.parcelas||[]).forEach(function(p){var d=pd(p.venc); if(p.pago) receb+=(+p.valorPago||+p.valor||0); else if(d){ if(d<hj) venc+=(+p.valor||0); else if(d<=lim) prox30+=(+p.valor||0) }});
      if(!f.entradaPaga&&f.entrada){var de=pd(f.entradaData); if(de&&de<hj) venc+=(+f.entrada||0)}
    });
    var pct=contr?Math.round(receb/contr*100):0, C=2*Math.PI*50;
    // próxima reunião
    var fut=ag.filter(function(a){return a.status==='Agendada'&&a.data}).map(function(a){var hh=(a.hora||'08:00').split(':');var d=pd(a.data);var t=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate(),(+hh[0]||0)+4,+hh[1]||0);return Object.assign({t:t},a)}).filter(function(a){return a.t>Date.now()-3600e3}).sort(function(a,b){return a.t-b.t});
    prox=fut[0]||null;
    // ritmo semanal: 8 semanas passadas + 4 futuras (semana começa na segunda)
    var seg=new Date(hj); seg.setDate(seg.getDate()-((seg.getDay()+6)%7));
    var semanas=[]; for(var i=-8;i<=4;i++){var ini=new Date(seg.getTime()+i*7*864e5);semanas.push({ini:ini,fim:new Date(ini.getTime()+7*864e5),r:0,a:0,i:i,lista:[]})}
    ag.forEach(function(a){var d=pd(a.data);if(!d)return;semanas.forEach(function(s){if(d>=s.ini&&d<s.fim){if(a.status==='Realizada'){s.r++;s.lista.push(a)}else if(a.status==='Agendada'){s.a++;s.lista.push(a)}}})});
    var maxW=Math.max.apply(null,[1].concat(semanas.map(function(s){return s.r+s.a})));
    // temperatura
    var T={Quente:0,Morno:0,Frio:0,'Sem temperatura':0}; leads.forEach(function(p){T[p.temperatura&&T.hasOwnProperty(p.temperatura)?p.temperatura:'Sem temperatura']++});
    var TC={Quente:'#e08a63',Morno:'#e2b45f',Frio:'#8fb0c8','Sem temperatura':'#5d5248'};
    // jornada
    var jr=ment.map(function(p){var ini=pd(p.inicioContrato),dur=+p.duracaoMeses||12,fim=ini?new Date(ini.getFullYear(),ini.getMonth()+dur,ini.getDate()):null;var tot=fim?(fim-ini):1,dec=ini?Math.max(0,Math.min(tot,hj-ini)):0;var rest=fim?Math.ceil((fim-hj)/864e5):null;
      var st=!ini?['nd','Início a definir']:hj<ini?['ok','Começa em '+ini.toLocaleDateString('pt-BR')]:rest<=0?['vm','Contrato vencido']:rest<=60?['at','Renovar: '+rest+' dias']:['ok',Math.ceil(rest/30.4)+' meses restantes'];
      return {p:p,pct:ini?Math.round(dec/tot*100):0,st:st,fim:fim,ini:ini}});

    var tsum=leads.length||1, acc=0, R0=44, CC=2*Math.PI*R0;
    var donut=Object.keys(T).filter(function(k){return T[k]}).map(function(k){var len=T[k]/tsum*CC;var s='<circle cx="60" cy="60" r="'+R0+'" fill="none" stroke="'+TC[k]+'" stroke-width="14" stroke-dasharray="'+len.toFixed(1)+' '+(CC-len).toFixed(1)+'" stroke-dashoffset="'+(-acc).toFixed(1)+'" transform="rotate(-90 60 60)"><title>'+k+': '+T[k]+'</title></circle>';acc+=len;return s}).join('');

    cc.innerHTML='<div class="mm-h"><span><i class="live"></i>Centro de comando · <b>ao vivo</b></span><span>atualiza sozinho a cada alteração</span></div><div class="mm-grid">'+
     '<div class="mm-c w7"><p class="mm-t">Funil da mentoria <span>conversão entre etapas</span></p><div class="mm-fun">'+
       etapas.map(function(e,i){var nx=etapas[i+1];var cv=nx&&e[1]?Math.round(nx[1]/e[1]*100)+'%':'';return '<div class="mm-st" data-i="'+i+'"><div class="barw"><div class="bar" data-h="'+(e[1]/Math.max(1,etapas[0][1]))+'"></div></div><div class="n" data-to="'+e[1]+'">0</div><div class="l">'+e[0]+'</div>'+(cv?'<span class="cv">'+cv+'</span>':'')+'</div>'}).join('')+
     '</div></div>'+
     '<div class="mm-c w5"><p class="mm-t">Carteira contratada <span>recebido x contratado</span></p><div class="mm-ring"><svg viewBox="0 0 130 130"><defs><linearGradient id="mmGrad" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#8fd3c7"/><stop offset="1" stop-color="#e2c49f"/></linearGradient></defs><circle class="trk" cx="65" cy="65" r="50" fill="none" stroke-width="12"/><circle class="val" cx="65" cy="65" r="50" fill="none" stroke-width="12" transform="rotate(-90 65 65)" stroke-dasharray="'+C.toFixed(1)+'" stroke-dashoffset="'+C.toFixed(1)+'"/><text x="65" y="67" text-anchor="middle" dominant-baseline="middle">'+pct+'%</text><text class="s" x="65" y="90" text-anchor="middle">RECEBIDO</text></svg>'+
       '<div class="mm-kv" style="flex:1"><div><span>Contratado</span><b class="cu" data-to="'+contr+'">R$ 0</b></div><div><span>Recebido</span><b class="cu" data-to="'+receb+'">R$ 0</b></div><div><span>A receber em 30 dias</span><b class="cu" data-to="'+prox30+'">R$ 0</b></div><div><span>Vencido</span><b class="cu" data-to="'+venc+'" style="color:'+(venc?'#f0a283':'#8fd3c7')+'">R$ 0</b></div></div></div></div>'+
     '<div class="mm-c mm-next"><p class="mm-t">Próxima reunião <span>hora de Cuiabá</span></p>'+(prox?'<span class="tp">'+esc(LBL[prox.tipo]||prox.tipo)+(prox.n&&prox.total?' '+prox.n+' de '+prox.total:'')+'</span><div class="who">'+esc((M.P.get(prox.pid)||{}).nome||'')+'</div><div class="cd" id="mmCd">--</div><div class="dt">'+pd(prox.data).toLocaleDateString('pt-BR',{weekday:'long',day:'2-digit',month:'long'})+(prox.hora?' · '+esc(prox.hora):'')+'</div><button type="button" class="peq sec" data-ficha="'+esc(prox.pid)+'">Abrir a ficha</button>':'<div class="dt">Nenhuma reunião agendada.</div>')+'</div>'+
     '<div class="mm-c w8"><p class="mm-t">Ritmo semanal de reuniões <span>8 semanas passadas e 4 à frente</span></p><div class="mm-wk">'+
       semanas.map(function(s){var n=s.r+s.a;return '<div class="w'+(s.i>0?' fut':'')+(s.i===0?' now':'')+'" data-i="'+(s.i+8)+'"><span class="v">'+(n||'')+'</span><span class="b" data-h="'+(n/maxW)+'"></span><span class="d">'+(s.i===0?'hoje':s.ini.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'}))+'</span></div>'}).join('')+
     '</div><div class="mm-leg"><span><i style="background:#c9a27a"></i>Realizadas e agendadas da semana</span><span><i style="background:repeating-linear-gradient(135deg,#8fd3c7 0 3px,#2a4f49 3px 6px)"></i>Semanas futuras (agendadas)</span></div></div>'+
     '<div class="mm-c"><p class="mm-t">Leads por temperatura <span>'+leads.length+' leads</span></p><div class="mm-donut"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="'+R0+'" fill="none" stroke="rgba(255,255,255,.06)" stroke-width="14"/>'+donut+'<text x="60" y="62" text-anchor="middle" dominant-baseline="middle">'+leads.length+'</text><text class="s" x="60" y="82" text-anchor="middle">LEADS</text></svg><div class="lg">'+Object.keys(T).map(function(k){return '<span><i style="background:'+TC[k]+'"></i>'+k+': <b>'+T[k]+'</b></span>'}).join('')+'</div></div></div>'+
     '<div class="mm-c w8"><p class="mm-t">Jornada dos mentorandos <span>12 meses · clique para abrir a ficha</span></p><div class="mm-jr">'+
       (jr.length?jr.map(function(j){return '<button type="button" class="mm-row" data-ficha="'+esc(j.p.id)+'"><span class="nm">'+esc(j.p.nome)+'<small>'+esc(j.p.cidade||j.p.negocio||'')+'</small></span><span class="tr"><span class="fl" data-w="'+j.pct+'"></span><span class="ticks"></span></span><span class="st '+j.st[0]+'">'+esc(j.st[1])+'</span></button>'}).join(''):'<p style="color:#a8998a;margin:0">Nenhum mentorando ainda.</p>')+
     '</div></div></div>';

    // tooltips
    $$('.mm-st',cc).forEach(function(el){var e=etapas[+el.dataset.i];bindTip(el,function(){return '<b>'+e[0]+': '+e[1]+'</b><br>'+e[2]})});
    $$('.mm-wk .w',cc).forEach(function(el){var s=semanas[+el.dataset.i];bindTip(el,function(){var l=s.lista.slice(0,8).map(function(a){return '· '+esc(LBL[a.tipo]||a.tipo)+' · '+esc((M.P.get(a.pid)||{}).nome||'')+(a.status==='Agendada'?' (agendada)':'')}).join('<br>');return '<b>Semana de '+s.ini.toLocaleDateString('pt-BR')+'</b><br>'+s.r+' realizadas · '+s.a+' agendadas'+(l?'<br>'+l:'')})});
    $$('.mm-row',cc).forEach(function(el,i){var j=jr[i];bindTip(el,function(){return '<b>'+esc(j.p.nome)+'</b><br>'+(j.ini?'Início '+j.ini.toLocaleDateString('pt-BR')+' · fim '+j.fim.toLocaleDateString('pt-BR')+'<br>'+j.pct+'% do programa':'Data de início do contrato a definir na ficha')})});
    // animação
    var go=function(){
      $$('.mm-st .bar',cc).forEach(function(b){b.style.height=Math.max(6,Math.round(+b.dataset.h*120))+'px'});
      $$('.mm-wk .b',cc).forEach(function(b){b.style.height=Math.max(3,Math.round(+b.dataset.h*110))+'px'});
      $$('.mm-row .fl',cc).forEach(function(b){b.style.width=b.dataset.w+'%'});
      var v=$('.mm-ring .val',cc); if(v) v.style.strokeDashoffset=(C*(1-pct/100)).toFixed(1);
      $$('.mm-st .n',cc).forEach(function(n){ primeira?countUp(n,+n.dataset.to,function(x){return String(Math.round(x))}):n.textContent=n.dataset.to });
      $$('.mm-kv .cu',cc).forEach(function(n){ primeira?countUp(n,+n.dataset.to,BRL):n.textContent=BRL(+n.dataset.to) });
      primeira=false;
    };
    requestAnimationFrame(function(){requestAnimationFrame(go)}); setTimeout(go,900);
    // KPIs antigos: contagem animada
    tick();
  }
  function tick(){var el=$('#mmCd');if(!el||!prox)return;var s=Math.max(0,Math.floor((prox.t-Date.now())/1000)),d=Math.floor(s/86400);s-=d*86400;var h=Math.floor(s/3600);s-=h*3600;var m=Math.floor(s/60);s-=m*60;el.textContent=(d?d+'d ':'')+String(h).padStart(2,'0')+'h '+String(m).padStart(2,'0')+'m '+String(s).padStart(2,'0')+'s'}
  setInterval(tick,1000);
  var tm; D.addEventListener('mnt:render',function(){clearTimeout(tm);tm=setTimeout(montar,30)});
  if(window.__MNT) montar();

  /* ---------- paleta Ctrl/Cmd+K: abas e pessoas ---------- */
  var ABAS=$$('#nav a').map(function(a){return {k:'Aba',t:a.textContent.trim(),h:a.getAttribute('href'),el:a}});
  var btn=D.createElement('button');btn.type='button';btn.id='mmPalBtn';btn.title='Ir para… (Ctrl+K)';btn.setAttribute('aria-label','Ir para… (Ctrl+K)');
  btn.innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3z"/></svg>';D.body.appendChild(btn);
  var pal=D.createElement('div');pal.id='mmPal';pal.hidden=true;pal.setAttribute('role','dialog');pal.setAttribute('aria-modal','true');pal.setAttribute('aria-label','Ir para');
  pal.innerHTML='<div class="mmp"><div class="mmp-in"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#e2c49f" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="text" placeholder="Ir para uma aba, lead ou mentorando…" aria-label="Ir para" autocomplete="off"><kbd>Esc</kbd></div><ul class="mmp-l" role="listbox"></ul><div class="mmp-f"><span>↑↓ navegar</span><span>Enter abrir</span><span>Ctrl/⌘ K</span></div></div>';
  D.body.appendChild(pal);
  var pin=$('input',pal),pl=$('.mmp-l',pal),sel=0,cur=[];
  function itens(){var out=ABAS.slice();var M=window.__MNT;if(M)M.P.forEach(function(p,id){out.push({k:p.tipo==='Mentorando'?'Mentorando':'Lead',t:p.nome||id,w:p.classificacao||p.etapa||'',pid:id})});return out}
  function lista(){var q=nz(pin.value).split(/\s+/).filter(Boolean);cur=itens().filter(function(i){var x=nz(i.t+' '+(i.w||'')+' '+i.k);return q.every(function(w){return x.indexOf(w)>=0})}).slice(0,40);sel=0;rend()}
  function rend(){pl.innerHTML=cur.length?cur.map(function(i,n){return '<li role="option" data-n="'+n+'" aria-selected="'+(n===sel)+'"><span class="k'+(i.pid?' p':'')+'">'+esc(i.k)+'</span><span class="tt">'+esc(i.t)+'</span><span class="ww">'+esc(i.w||'')+'</span></li>'}).join(''):'<li class="vz">Nada encontrado.</li>';var s=$('[aria-selected="true"]',pl);if(s)s.scrollIntoView({block:'nearest'})}
  function exec(n){var i=cur[n];if(!i)return;fechar();if(i.pid){var b=D.createElement('button');b.type='button';b.dataset.ficha=i.pid;b.hidden=true;D.body.appendChild(b);b.click();setTimeout(function(){b.remove()},0)}else location.hash=i.h}
  function abrir(){pal.hidden=false;pin.value='';lista();setTimeout(function(){pin.focus()},0)}
  function fechar(){pal.hidden=true}
  pin.addEventListener('input',lista);
  pin.addEventListener('keydown',function(e){if(e.key==='ArrowDown'){e.preventDefault();sel=Math.min(cur.length-1,sel+1);rend()}else if(e.key==='ArrowUp'){e.preventDefault();sel=Math.max(0,sel-1);rend()}else if(e.key==='Enter'){e.preventDefault();exec(sel)}else if(e.key==='Escape')fechar()});
  pl.addEventListener('click',function(e){var li=e.target.closest('li[data-n]');if(li)exec(+li.dataset.n)});
  pal.addEventListener('click',function(e){if(e.target===pal)fechar()});
  btn.addEventListener('click',abrir);
  D.addEventListener('keydown',function(e){if((e.metaKey||e.ctrlKey)&&(e.key==='k'||e.key==='K')){e.preventDefault();pal.hidden?abrir():fechar()}});
})();

/* ===== Financeiro: centro de comando + botão de tema (v1.1, 22/12/2026) ===== */
(function(){
  var D=document,$=function(s,r){return (r||D).querySelector(s)},$$=function(s,r){return [].slice.call((r||D).querySelectorAll(s))};
  var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  var BRL=function(v){return (+v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0})};
  var MES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
  function mtxt(k){var a=k.split('-');return MES[+a[1]-1]+'/'+a[0].slice(2)}
  function hoje(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
  function dd(a,b){var x=a.split('-').map(Number),y=b.split('-').map(Number);return Math.round((new Date(x[0],x[1]-1,x[2])-new Date(y[0],y[1]-1,y[2]))/864e5)}
  function countUp(el,to,fmt,ms){if(RM){el.textContent=fmt(to);return}var t0=null;function f(ts){if(!t0)t0=ts;var k=Math.min(1,(ts-t0)/(ms||1100));el.textContent=fmt(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)}requestAnimationFrame(f);setTimeout(function(){el.textContent=fmt(to)},(ms||1100)+400)}
  var tip=$('#mmTip'); function tipOn(e,h){if(!tip)return;tip.innerHTML=h;tip.classList.add('on');var x=e.clientX+14,y=e.clientY+14;if(x+tip.offsetWidth>innerWidth-8)x=e.clientX-tip.offsetWidth-14;if(y+tip.offsetHeight>innerHeight-8)y=e.clientY-tip.offsetHeight-14;tip.style.left=x+'px';tip.style.top=y+'px'} function tipOff(){tip&&tip.classList.remove('on')}
  var proj=true, anim=true, sig='';

  function montar(){
    var M=window.__MNT; if(!M||!M.FX) return; var FX=M.FX;
    var corpo=$('#finCorpo'); if(!corpo) return; var sec=corpo.parentNode;
    var cc=$('#mfCC'); if(!cc){cc=D.createElement('div');cc.id='mfCC';sec.insertBefore(cc,corpo)}
    var linhas=[],tot=0,rec=0,arec=0,atr=0,nAtr=0,nPag=0,nConc=0,venc=[],h=hoje();
    M.P.forEach(function(p,id){ if(p.tipo!=='Mentorando') return; var c=M.FIN.get('c-'+id); if(!c) return; var r=FX.finResumo(c);
      tot+=r.tot;rec+=r.rec;arec+=r.aRec;atr+=r.atr;nAtr+=r.nAtr;nPag+=r.nPagos;nConc+=r.nConc; linhas.push({id:id,p:p,r:r});
      r.it.forEach(function(x){ if(!x.pago&&x.venc){ var d=dd(x.venc,h); if(d<=60) venc.push({id:id,nome:p.nome,x:x,d:d}) } });
    });
    var chave=JSON.stringify([tot,rec,arec,atr,nPag,nConc,linhas.length,venc.length,proj]); if(chave===sig&&$('#mfCC .mf-tiles')) return; sig=chave;
    linhas.sort(function(a,b){return b.r.tot-a.r.tot}); venc.sort(function(a,b){return a.d-b.d});
    var pRec=tot?Math.round(rec/tot*100):0, pConc=nPag?Math.round(nConc/nPag*100):0;
    // meta 2027
    var cf=FX.fcfg(), meta27=0; Object.keys(cf.metas||{}).forEach(function(m){if(m.indexOf('2027')===0)meta27+=(+cf.metas[m]||0)});
    var fech27=0; FX.fechadosPorMes().forEach(function(n,m){if(m.indexOf('2027')===0)fech27+=n});
    // fluxo: do mês atual -1 até dez do ano seguinte
    var fl=FX.finFluxo(), now=h.slice(0,7), y=+now.slice(0,4), meses=[]; var d0=new Date(y,+now.slice(5,7)-2,1);
    for(var i=0;i<14;i++){var d=new Date(d0.getFullYear(),d0.getMonth()+i,1);meses.push(d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'))}
    var serie=meses.map(function(m){var o=fl.get(m)||{rec:0,arec:0,atr:0,proj:0};return {m:m,rec:o.rec,arec:o.arec,atr:o.atr,proj:proj?o.proj:0}});
    var mx=Math.max.apply(null,[1].concat(serie.map(function(s){return s.rec+s.arec+s.atr+s.proj})));(function(){var e=Math.pow(10,Math.floor(Math.log10(mx))),f=mx/e;mx=(f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*e})();
    var acc=0, cum=serie.map(function(s){acc+=s.rec+s.arec+s.atr+s.proj;return acc}), mxc=Math.max(1,acc);
    var W=1000,H=260,pl=58,pr=46,pt=16,pb=30,cw=(W-pl-pr)/serie.length,bw=Math.min(46,cw*.62);
    var ys=function(v){return pt+(H-pt-pb)*(1-v/mx)}, yc=function(v){return pt+(H-pt-pb)*(1-v/mxc)};
    var g='';[0,.25,.5,.75,1].forEach(function(f){var v=mx*f,yy=ys(v);g+='<line class="gl" x1="'+pl+'" x2="'+(W-pr)+'" y1="'+yy+'" y2="'+yy+'"/><text class="ax" x="'+(pl-8)+'" y="'+(yy+3)+'" text-anchor="end">'+(v>=1000?(Math.round(v/100)/10).toLocaleString('pt-BR')+'k':Math.round(v))+'</text>'});
    var CORES={rec:'#c9a27a',arec:'#3cc4b0',atr:'#e05f46',proj:'url(#mfHatch)'};
    var bars=serie.map(function(s,i){var x=pl+i*cw+(cw-bw)/2,base=H-pb,out='';['rec','atr','arec','proj'].forEach(function(k){var v=s[k];if(!v)return;var hh=(H-pt-pb)*v/mx;base-=hh;out+='<rect class="seg" x="'+x.toFixed(1)+'" y="'+base.toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+(anim?0:hh).toFixed(1)+'" data-h="'+hh.toFixed(1)+'" data-y="'+base.toFixed(1)+'" rx="4" fill="'+CORES[k]+'"/>'});
      return out+'<text class="ax" x="'+(pl+i*cw+cw/2).toFixed(1)+'" y="'+(H-10)+'" text-anchor="middle">'+mtxt(s.m)+'</text><rect class="hit" data-i="'+i+'" x="'+(pl+i*cw).toFixed(1)+'" y="'+pt+'" width="'+cw.toFixed(1)+'" height="'+(H-pt-pb)+'"/>'}).join('');
    var pth=cum.map(function(v,i){return (i?'L':'M')+(pl+i*cw+cw/2).toFixed(1)+' '+yc(v).toFixed(1)}).join(' ');
    var ni=meses.indexOf(now), nx=pl+ni*cw+cw/2;
    var svg='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Fluxo de recebimentos por mês"><defs><pattern id="mfHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="rgba(226,196,159,.12)"/><rect width="3" height="8" fill="rgba(226,196,159,.55)"/></pattern></defs>'+g+
      (ni>=0?'<line class="now" x1="'+nx+'" x2="'+nx+'" y1="'+(pt-6)+'" y2="'+(H-pb)+'"/><text class="nowt" x="'+(nx+4)+'" y="'+(pt)+'">HOJE</text>':'')+bars+
      '<path class="cum" d="'+pth+'"/><text class="ax" x="'+(W-pr+6)+'" y="'+(yc(acc)+3)+'">'+(acc>=1000?Math.round(acc/1000)+'k':Math.round(acc))+'</text></svg>';
    var mxL=Math.max.apply(null,[1].concat(linhas.map(function(l){return l.r.tot})));

    cc.innerHTML='<div class="mm-h"><span><i class="live"></i>Centro financeiro · <b>ao vivo</b></span><span>dados confidenciais dos sócios</span></div>'+
     '<div class="mf-tiles">'+
      '<div class="mf-tile"><div class="l">Contratado</div><div class="v" data-to="'+tot+'">R$ 0</div><div class="s">'+linhas.length+' contratos lançados</div></div>'+
      '<div class="mf-tile ok"><div class="l">Recebido</div><div class="v" data-to="'+rec+'">R$ 0</div><div class="pb"><i data-w="'+pRec+'"></i></div><div class="s">'+pRec+'% do contratado</div></div>'+
      '<div class="mf-tile"><div class="l">A receber</div><div class="v" data-to="'+arec+'">R$ 0</div><div class="s">carteira em aberto</div></div>'+
      '<div class="mf-tile'+(atr?' alerta':' ok')+'"><div class="l">Em atraso</div><div class="v" data-to="'+atr+'">R$ 0</div><div class="s">'+(nAtr?nAtr+(nAtr>1?' pagamentos vencidos':' pagamento vencido'):'nada vencido')+'</div></div>'+
      '<div class="mf-tile"><div class="l">Conciliação</div><div class="v">'+pConc+'%</div><div class="pb"><i data-w="'+pConc+'"></i></div><div class="s">'+nConc+' de '+nPag+' pagamentos no extrato</div></div>'+
     '</div><div class="mm-grid">'+
      '<div class="mm-c w12"><p class="mm-t">Fluxo de recebimentos <label class="mf-sw"><input type="checkbox" id="mfProj"'+(proj?' checked':'')+'> incluir projeção das metas</label></p><div class="mf-chart">'+svg+'</div>'+
        '<div class="mm-leg"><span><i style="background:#c9a27a"></i>Recebido</span><span><i style="background:#3cc4b0"></i>A receber</span><span><i style="background:#e05f46"></i>Em atraso</span><span><i style="background:repeating-linear-gradient(135deg,#e2c49f 0 3px,#3a3027 3px 6px)"></i>Projeção pelas metas</span><span><i style="background:#f6e3c8;height:2px;width:14px;vertical-align:3px"></i>Acumulado</span></div></div>'+
      '<div class="mm-c w7"><p class="mm-t">Carteira por mentorando <span>clique para abrir o financeiro da ficha</span></p><div class="mf-mt">'+
        (linhas.length?linhas.map(function(l){var r=l.r,w=r.tot/mxL;return '<button type="button" class="mf-mrow" data-ficha="'+esc(l.id)+'" data-finfoco="1" data-tip="'+esc(l.p.nome)+'|'+r.tot+'|'+r.rec+'|'+(r.aRec-r.atr)+'|'+r.atr+'"><span class="nm">'+esc(l.p.nome)+'</span><span class="tr" style="width:'+Math.max(30,Math.round(w*100))+'%"><i style="background:#c9a27a" data-w="'+(r.tot?r.rec/r.tot*100:0)+'"></i><i style="background:#e05f46" data-w="'+(r.tot?r.atr/r.tot*100:0)+'"></i><i style="background:#3cc4b0" data-w="'+(r.tot?(r.aRec-r.atr)/r.tot*100:0)+'"></i></span><span class="vv">'+BRL(r.rec)+' / '+BRL(r.tot)+'</span></button>'}).join(''):'<p style="color:#a8998a;margin:0">Nenhum contrato lançado.</p>')+
      '</div></div>'+
      '<div class="mm-c w5"><p class="mm-t">Próximos vencimentos <span>atrasados e próximos 60 dias</span></p><ul class="mf-venc">'+
        (venc.length?venc.slice(0,12).map(function(v){var c=v.d<0?'at':v.d<=7?'pr':'';var t=v.d<0?(-v.d)+' dias<br>atraso':v.d===0?'hoje':'em '+v.d+'<br>dias';return '<li><span class="d '+c+'">'+t+'</span><span class="x"><b>'+esc(v.nome)+'</b><span>'+esc(v.x.rot)+' · '+v.x.venc.split('-').reverse().join('/')+'</span></span><span class="vl">'+BRL(v.x.valor)+'</span></li>'}).join(''):'<li><span class="x"><span>Nenhum vencimento nos próximos 60 dias.</span></span></li>')+
      '</ul></div>'+
      '<div class="mm-c w12"><p class="mm-t">Meta de novas mentorias 2027 <span>planejamento estratégico x fechadas</span></p><div class="mm-kv"><div><span>Meta 2027</span><b>'+(meta27||'a definir na aba Planejamento')+'</b></div><div><span>Fechadas em 2027</span><b>'+fech27+'</b></div><div><span>Faturamento contratado pela meta</span><b>'+BRL(meta27*(+cf.ticket||0))+'</b></div></div>'+(meta27?'<div class="mf-tile" style="margin-top:12px;background:none;border:0;padding:0"><div class="pb" style="height:10px"><i data-w="'+Math.min(100,Math.round(fech27/meta27*100))+'"></i></div><div class="s">'+Math.round(fech27/meta27*100)+'% da meta anual</div></div>':'')+'</div>'+
     '</div>';
    // interações
    $('#mfProj',cc).addEventListener('change',function(e){proj=e.target.checked;anim=false;sig='';montar();anim=true});
    $$('.mf-chart rect.hit',cc).forEach(function(r){var s=serie[+r.dataset.i];r.addEventListener('mousemove',function(e){tipOn(e,'<b>'+mtxt(s.m)+'</b><br>Recebido: '+BRL(s.rec)+'<br>A receber: '+BRL(s.arec)+'<br>Em atraso: '+BRL(s.atr)+(proj?'<br>Projeção: '+BRL(s.proj):'')+'<br>Acumulado: '+BRL(cum[+r.dataset.i]))});r.addEventListener('mouseleave',tipOff)});
    $$('.mf-mrow',cc).forEach(function(b){var t=b.dataset.tip.split('|');b.addEventListener('mousemove',function(e){tipOn(e,'<b>'+esc(t[0])+'</b><br>Contrato: '+BRL(t[1])+'<br>Recebido: '+BRL(t[2])+'<br>A vencer: '+BRL(t[3])+'<br>Em atraso: '+BRL(t[4]))});b.addEventListener('mouseleave',tipOff)});
    var go=function(){
      $$('.mf-tile .v[data-to]',cc).forEach(function(v){countUp(v,+v.dataset.to,BRL)});
      $$('[data-w]',cc).forEach(function(i){i.style.width=i.dataset.w+'%'});
      $$('.mf-chart rect.seg',cc).forEach(function(r){r.setAttribute('height',r.dataset.h)});
    };
    if(anim&&!RM){ $$('.mf-chart rect.seg',cc).forEach(function(r){r.setAttribute('y',r.dataset.y)}); requestAnimationFrame(function(){requestAnimationFrame(go)}); setTimeout(go,900) } else go();
  }
  var tm; D.addEventListener('mnt:render',function(){clearTimeout(tm);tm=setTimeout(montar,40)});
  addEventListener('hashchange',function(){ if(location.hash==='#financeiro'){sig='';setTimeout(montar,60)} });
  if(window.__MNT) montar();

  /* botão de tema (noite / claro) */
  var LS='mm-tema'; function get(){try{return localStorage.getItem(LS)||'noite'}catch(e){return 'noite'}}
  function set(t){D.documentElement.classList.toggle('mm-claro',t==='claro');try{localStorage.setItem(LS,t)}catch(e){} var b=$('#mmTema'); if(b){b.title=b.ariaLabel=t==='claro'?'Tema noite':'Tema claro'; b.innerHTML=t==='claro'?'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>':'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'}}
  var b=D.createElement('button'); b.type='button'; b.id='mmTema'; D.body.appendChild(b); set(get());
  b.addEventListener('click',function(){set(D.documentElement.classList.contains('mm-claro')?'noite':'claro')});
})();

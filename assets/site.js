{
// Ustawienia: adres e-mail i klucz Web3Forms (pusty = formularz otwiera program pocztowy)
const EMAIL='kontakt.danielp@icloud.com';
const W3F_KEY='';

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let tt;const toast=m=>{const t=$('#toast');if(!t)return;t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,2800)};

$$('[data-email]').forEach(el=>{el.textContent=EMAIL});
$$('[data-mailto]').forEach(el=>{el.href='mailto:'+EMAIL+'?subject='+encodeURIComponent(el.dataset.mailto||'Zapytanie ze strony')});
$$('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(EMAIL);toast('Skopiowano adres e-mail')}catch(e){toast('Adres: '+EMAIL)}}));

const page=(location.pathname.split('/').pop()||'index.html').replace(/\.html$/,'')||'index';
$$('.nav nav a').forEach(a=>{if((a.getAttribute('href')||'').replace(/\.html$/,'')===page){a.classList.add('on');const n=a.parentElement;const L=a.offsetLeft-n.offsetLeft;if(L+a.offsetWidth>n.clientWidth)n.scrollLeft=L+a.offsetWidth-n.clientWidth+16}});
$$('[data-year]').forEach(el=>el.textContent=new Date().getFullYear());

// Oś czasu na stronie startowej
const trV=$('#trV');
if(trV){
  const TOT=64;
  const V=[[0,9,'cenniki','Cenniki'],[9,19,'raporty','Raporty'],[19,30,'panel','Panel'],[30,40,'dostepnosc','Dostępność'],[40,64,'showreel','Showreel']];
  trV.innerHTML=V.map(([a,b,img,l])=>`<div class="clip" style="left:calc(${a/TOT*100}% + 2px);width:calc(${(b-a)/TOT*100}% - 4px);background-image:url(img/${img}.jpg)"><span>${l}</span></div>`).join('');
  const C=[[1,8,'Excel → PDF',1],[10,18,'CSV → raport',1],[20,29,'Rozliczenia',1],[31,39,'Zamienniki',1],[42,52,'Napisy',0],[54,63,'Daniel P.',0]];
  $('#trC').innerHTML=C.map(([a,b,l,d])=>`<div class="cap${d?' d':''}" style="left:${a/TOT*100}%;width:${(b-a)/TOT*100}%">${l}</div>`).join('');
  $('#ruler').innerHTML=[0,8,16,24,32,40,48,56,64].map(s=>`<span class="${s%16?'odd':''}" style="left:${Math.min(s/TOT*100,96.5)}%">${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}</span>`).join('');
  const w=$('#wave');
  const draw=()=>{const W=w.clientWidth,H=w.clientHeight;if(!W)return;let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;let d='';const n=Math.floor(W/3);
    for(let i=0;i<n;i++){const t=i/n,env=t<.62?(.35+.65*Math.abs(Math.sin(t*40))*.6+.25*r()):(.5+.5*r())*(t>.92?(1-t)/.08:1);const h=Math.max(1,env*(H/2-2));const x=i*3+1;d+=`M${x} ${H/2-h}V${H/2+h}`}
    w.setAttribute('viewBox',`0 0 ${W} ${H}`);w.innerHTML=`<path d="${d}" stroke="#4fb58a" stroke-width="2" stroke-linecap="round"/>`};
  const ro=new ResizeObserver(draw);ro.observe(w);
}

// Formularz kontaktowy
const f=$('#cform');
if(f){
  const msg=$('#cmsg'),btn=$('#csend');
  const note=$('#fnote');if(note)note.textContent=W3F_KEY?'Wiadomość trafi prosto na moją skrzynkę.':'Po kliknięciu otworzy się twój program pocztowy z gotową wiadomością do wysłania.';
  const pre=new URLSearchParams(location.search).get('temat');
  if(pre&&$('#c-topic'))$('#c-topic').value=pre;
  f.addEventListener('submit',async e=>{
    e.preventDefault();msg.className='msg';msg.textContent='';
    const d=Object.fromEntries(new FormData(f).entries());
    if(d.botcheck){return}
    const bad=[];if(!d.name.trim())bad.push('imię');if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim()))bad.push('poprawny e-mail');if(d.message.trim().length<10)bad.push('opis (min. 10 znaków)');
    if(!f.querySelector('#c-zgoda').checked)bad.push('zgodę na kontakt');
    if(bad.length){msg.className='msg err';msg.textContent='Uzupełnij: '+bad.join(', ')+'.';return}
    const subject=`Zapytanie ze strony: ${d.topic}`;
    const body=`Imię: ${d.name}\nE-mail: ${d.email}\nTemat: ${d.topic}\nTermin: ${d.when||'-'}\nBudżet: ${d.budget||'-'}\n\n${d.message}`;
    if(!W3F_KEY){
      location.href='mailto:'+EMAIL+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
      msg.className='msg ok';msg.textContent='Otwieram program pocztowy z gotową wiadomością. Jeśli się nie otworzył, napisz na '+EMAIL+'.';return}
    btn.disabled=true;btn.textContent='Wysyłam…';
    try{
      const r=await fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({access_key:W3F_KEY,subject,from_name:'Strona danielp',replyto:d.email,name:d.name,email:d.email,temat:d.topic,termin:d.when,budzet:d.budget,message:d.message})});
      const j=await r.json();
      if(j.success){f.reset();msg.className='msg ok';msg.textContent='Dziękuję! Wiadomość dotarła, odpowiem najszybciej, jak to możliwe.'}
      else throw new Error(j.message||'błąd');
    }catch(err){msg.className='msg err';msg.textContent='Nie udało się wysłać. Napisz bezpośrednio na '+EMAIL+'.'}
    btn.disabled=false;btn.textContent='Wyślij wiadomość';
  });
}
}

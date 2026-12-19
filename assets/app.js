{
const sig=s=>1/(1+Math.exp(-s));
const $=id=>document.getElementById(id);
const fmt=(v,d=2)=>Number(v).toFixed(d);
const setLv=v=>{document.documentElement.dataset.level=v;document.querySelectorAll('[data-lv]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lv===v));try{localStorage.setItem('mlLevel',v)}catch(e){}};
document.querySelectorAll('[data-lv]').forEach(b=>b.addEventListener('click',()=>setLv(b.dataset.lv)));
{let v='hs';try{v=localStorage.getItem('mlLevel')||'hs'}catch(e){}setLv(v)}
/* ---------------- 1. regression ---------------- */
if($('regSvg')){
 const X=[0.2,0.6,1.0,1.3,1.7,2.1,2.4,2.9,3.2,3.6,3.9],Y=[1.0,2.6,2.4,3.9,4.1,5.6,5.2,6.9,7.1,8.4,8.6];
 const n=X.length,mx=X.reduce((a,b)=>a+b)/n,my=Y.reduce((a,b)=>a+b)/n;
 let C=0,B=0;X.forEach((x,i)=>{C+=(x-mx)**2;B+=(x-mx)*(Y[i]-my)});
 const W=B/C,Bb=my-W*mx;
 $('rbest').textContent=`w ${fmt(W)}, b ${fmt(Bb)}`;
 const sx=x=>30+x*88,sy=y=>240-y*24;
 const loss=(w,b)=>X.reduce((a,x,i)=>a+(w*x+b-Y[i])**2,0)/n;
 const draw=()=>{
  const w=+$('rw').value,b=+$('rb').value;$('rwo').textContent=fmt(w);$('rbo').textContent=fmt(b);
  let h=`<line x1="30" y1="240" x2="390" y2="240" stroke="var(--mut)"/><line x1="30" y1="10" x2="30" y2="240" stroke="var(--mut)"/>`;
  X.forEach((x,i)=>{h+=`<line x1="${sx(x)}" y1="${sy(Y[i])}" x2="${sx(x)}" y2="${sy(w*x+b)}" stroke="var(--red)" stroke-width="2"/>`});
  h+=`<line x1="${sx(0)}" y1="${sy(b)}" x2="${sx(4)}" y2="${sy(w*4+b)}" stroke="var(--ink)" stroke-width="3"/>`;
  X.forEach((x,i)=>{h+=`<circle cx="${sx(x)}" cy="${sy(Y[i])}" r="6" fill="var(--blue)"/>`});
  $('regSvg').innerHTML=h;$('rloss').textContent=fmt(loss(w,b));
 };
 const step=()=>{const w=+$('rw').value,b=+$('rb').value;let gw=0,gb=0;
  X.forEach((x,i)=>{const e=w*x+b-Y[i];gw+=2*e*x/n;gb+=2*e/n});
  $('rw').value=w-0.05*gw;$('rb').value=b-0.05*gb;draw();};
 let tm=null;
 $('rw').addEventListener('input',draw);$('rb').addEventListener('input',draw);
 $('rstep').addEventListener('click',step);
 $('rans').addEventListener('click',()=>{$('rw').value=W;$('rb').value=Bb;draw()});
 $('rauto').addEventListener('click',()=>{if(tm){clearInterval(tm);tm=null;$('rauto').textContent='자동으로 내려가기';return}
  let k=0;$('rauto').textContent='멈추기';tm=setInterval(()=>{step();if(++k>400){clearInterval(tm);tm=null;$('rauto').textContent='자동으로 내려가기'}},30)});
 draw();
}

/* ---------------- 2. gradient descent ---------------- */
if($('gdSvg')){
 let w=-1,path=[w],n=0;
 const L=w=>(w-3)**2,sx=w=>20+(w+2)*45,sy=v=>220-v*7;
 const draw=()=>{
  $('glro').textContent=fmt($('glr').value);
  let d='';for(let x=-2;x<=8.01;x+=0.1)d+=(d?'L':'M')+sx(x)+' '+sy(Math.min(L(x),30));
  let h=`<path d="${d}" fill="none" stroke="var(--ink)" stroke-width="3"/>`;
  if(path.length>1)h+=`<polyline points="${path.map(p=>sx(Math.max(-2,Math.min(8,p)))+','+sy(Math.min(L(p),30))).join(' ')}" fill="none" stroke="var(--red)" stroke-width="2" stroke-dasharray="4 3"/>`;
  h+=`<circle cx="${sx(Math.max(-2,Math.min(8,w)))}" cy="${sy(Math.min(L(w),30))}" r="9" fill="var(--red)"/><text x="${sx(3)}" y="236" text-anchor="middle" font-size="13" fill="var(--mut)">바닥 w = 3</text>`;
  $('gdSvg').innerHTML=h;$('gw').textContent=fmt(w);$('gg').textContent=fmt(2*(w-3));$('gn').textContent=n;
 };
 $('gstep').addEventListener('click',()=>{w=w-$('glr').value*2*(w-3);path.push(w);n++;draw()});
 $('greset').addEventListener('click',()=>{w=-1;path=[w];n=0;draw()});
 $('glr').addEventListener('input',draw);draw();
}

/* ---------------- 3. logistic ---------------- */
if($('lgSvg')){
 const X=[1,1.5,2,2.5,3,3.5,4,4.5,5,5.5,6,6.5,7,7.5,8,9],Y=[0,0,0,0,0,1,0,0,1,0,1,1,1,1,1,1];
 const sx=x=>30+x*36,sy=y=>200-y*170;
 const draw=()=>{const w=+$('lw').value,b=+$('lb').value;$('lwo').textContent=fmt(w);$('lbo').textContent=fmt(b,1);
  let d='';for(let x=0;x<=10.01;x+=0.1)d+=(d?'L':'M')+sx(x)+' '+sy(sig(w*x+b));
  let h=`<line x1="30" y1="${sy(0)}" x2="390" y2="${sy(0)}" stroke="var(--line)"/><line x1="30" y1="${sy(1)}" x2="390" y2="${sy(1)}" stroke="var(--line)"/><line x1="30" y1="${sy(.5)}" x2="390" y2="${sy(.5)}" stroke="var(--line)" stroke-dasharray="4 4"/>
  <text x="4" y="${sy(1)+4}" font-size="13" fill="var(--mut)">1</text><text x="4" y="${sy(0)+4}" font-size="13" fill="var(--mut)">0</text><text x="4" y="${sy(.5)+4}" font-size="13" fill="var(--mut)">.5</text>
  <path d="${d}" fill="none" stroke="var(--red)" stroke-width="3"/>`;
  X.forEach((x,i)=>h+=`<circle cx="${sx(x)}" cy="${sy(Y[i])}" r="6" fill="var(--blue)"/>`);
  h+=`<text x="210" y="232" text-anchor="middle" font-size="13" fill="var(--mut)">공부 시간 x</text>`;
  $('lgSvg').innerHTML=h;$('lmid').textContent=w>0?fmt(-b/w,1):'—';
  $('lloss').textContent=fmt(X.reduce((a,x,i)=>a+(sig(w*x+b)-Y[i])**2,0));
 };
 $('lw').addEventListener('input',draw);$('lb').addEventListener('input',draw);draw();
}

/* ---------------- 4. XOR ---------------- */
if($('xorT')){
 const rows=[[0,0],[0,1],[1,0],[1,1]];
 $('xorT').innerHTML=rows.map(([a,b])=>{const z1=sig(10*(a+b-0.5)),z2=sig(10*(a+b-1.5)),y=sig(10*(z1-z2-0.5));
  return `<tr><td>${a}</td><td>${b}</td><td>${fmt(z1)}</td><td>${fmt(z2)}</td><td><b>${fmt(y)}</b></td><td>${a^b}</td></tr>`}).join('');
 const P={x1:[60,55],x2:[60,145],z1:[200,55],z2:[200,145],y:[340,100]};
 let h='';[['x1','z1'],['x1','z2'],['x2','z1'],['x2','z2'],['z1','y'],['z2','y']].forEach(([a,b])=>h+=`<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" stroke="var(--mut)" stroke-width="2"/>`);
 const lab={x1:'x₁',x2:'x₂',z1:'z₁',z2:'z₂',y:'y'};
 Object.entries(P).forEach(([k,[x,y]])=>h+=`<circle cx="${x}" cy="${y}" r="24" fill="${k[0]==='z'?'var(--red)':'var(--bg)'}" stroke="var(--ink)" stroke-width="3"/><text x="${x}" y="${y+6}" text-anchor="middle" font-size="17" font-weight="800" fill="${k[0]==='z'?'#fff':'var(--ink)'}">${lab[k]}</text>`);
 h+=`<text x="200" y="192" text-anchor="middle" font-size="13" fill="var(--mut)">은닉층</text><text x="200" y="22" text-anchor="middle" font-size="13" fill="var(--mut)">v₁ = +1, v₂ = −1</text>`;
 $('xorSvg').innerHTML=h;
}

/* ---------------- 5. CNN ---------------- */
if($('cnnGrid')){
 let px=[1,0,0,0,1,0,0,0,0],hi=-1,tm=null;
 const W=[1,0,0,1];const win=[[0,1,3,4],[1,2,4,5],[3,4,6,7],[4,5,7,8]];
 const cell='aspect-ratio:1;border:2px solid var(--ink);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:15px;';
 $('cnnW').innerHTML=W.map((v,i)=>`<div style="${cell}background:${v?'var(--ink)':'var(--bg)'};color:${v?'var(--bg)':'var(--ink)'}">w${i+1}=${v}</div>`).join('');
 const draw=()=>{
  $('cnnGrid').innerHTML=px.map((v,i)=>`<button aria-label="픽셀 x${i+1}" data-i="${i}" style="${cell}min-height:44px;padding:0;background:${v?'var(--ink)':'var(--bg)'};color:${v?'var(--bg)':'var(--mut)'};${hi>=0&&win[hi].includes(i)?'box-shadow:inset 0 0 0 5px var(--red);':''}">x${i+1}</button>`).join('');
  const z=win.map(ix=>sig(10*(ix.reduce((a,p,k)=>a+px[p]*W[k],0)-1.5)));
  $('cnnZ').innerHTML=z.map((v,i)=>`<button data-z="${i}" style="${cell}min-height:44px;padding:0;background:${v>.5?'var(--red)':'var(--bg)'};color:${v>.5?'#fff':'var(--ink)'};${hi===i?'outline:3px solid var(--red);outline-offset:2px;':''}">z${i+1} ${fmt(v,2)}</button>`).join('');
  $('cnnY').textContent=z.some(v=>v>.5)?'대각선 있음':'대각선 없음';
 };
 $('cnnGrid').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b)return;px[+b.dataset.i]^=1;draw()});
 const pick=e=>{const b=e.target.closest('[data-z]');if(!b)return;hi=+b.dataset.z;draw()};
 $('cnnZ').addEventListener('click',pick);$('cnnZ').addEventListener('mouseover',pick);
 $('cnnRand').addEventListener('click',()=>{px=px.map(()=>Math.random()<.4?1:0);hi=-1;draw()});
 $('cnnPlay').addEventListener('click',()=>{if(tm)clearInterval(tm);hi=0;draw();tm=setInterval(()=>{hi++;if(hi>3){clearInterval(tm);tm=null;hi=-1}draw()},700)});
 draw();
}

/* ---------------- 6. RNN ---------------- */
if($('rnnX')){
 let x=[1,1,0,1,1,1,0,0,1,1];
 const w1=11.76,w2=9.99,b=-12.62; // values from training the class BPTT code
 const box=(v,on,t)=>`<div style="aspect-ratio:1;display:flex;align-items:center;justify-content:center;font-weight:800;border:2px solid var(--ink);background:${on?'var(--ink)':'var(--bg)'};color:${on?'var(--bg)':'var(--ink)'};font-size:14px">${t??v}</div>`;
 const draw=()=>{
  $('rnnX').innerHTML=x.map((v,i)=>`<button data-i="${i}" aria-label="x${i+1}" style="min-height:44px;padding:0;aspect-ratio:1;font-weight:800;background:${v?'var(--ink)':'var(--bg)'};color:${v?'var(--bg)':'var(--ink)'}">${v}</button>`).join('');
  const yt=x.map((v,t)=>t<2?null:x[t-2]*x[t-1]);
  $('rnnY').innerHTML=yt.map(v=>v===null?box('',0,'–'):box(v,v)).join('');
  let y=[0];for(let t=0;t<x.length;t++)y.push(sig(w1*x[t]+w2*y[t]+b));
  const out=x.map((_,t)=>t<2?null:y[t]);
  $('rnnP').innerHTML=out.map((v,t)=>v===null?box('',0,'–'):`<div style="aspect-ratio:1;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:13px;border:2px solid ${Math.round(v)===yt[t]?'var(--ink)':'var(--red)'};background:${v>.5?'var(--red)':'var(--bg)'};color:${v>.5?'#fff':'var(--ink)'}">${fmt(v,1)}</div>`).join('');
 };
 $('rnnX').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b)return;x[+b.dataset.i]^=1;draw()});
 draw();
}

/* ---------------- 7. tasks ---------------- */
if($('taskRows')){
 const T=[['① 샘플 생성','P(x, y)가 높은 (x, y)를 새로 뽑기','새 손글씨 숫자 그리기'],
  ['② 조건부 생성','P(x | y)가 높은 x 만들기','"7"이라는 조건을 주고 7 그리기'],
  ['③ 판별(분류)','P(y | x)가 높은 y 고르기','그림을 보고 숫자 맞히기. 앞 절반이 했던 일'],
  ['④ 복원','나머지를 보고 빠진 x<sub>k</sub> 채우기','지워진 픽셀 복원하기']];
 $('taskRows').innerHTML=T.map(r=>`<div style="display:grid;grid-template-columns:120px minmax(0,1fr);gap:10px;padding:8px 0;border-bottom:1px solid var(--line)"><b>${r[0]}</b><span>${r[1]}<br><span class="mut" style="font-size:14px">${r[2]}</span></span></div>`).join('');
 const H=[['1982','홉필드 네트워크','John Hopfield'],['1986','볼츠만 머신','Hinton 등'],['2013','VAE','Kingma · Welling'],['2014','GAN','Goodfellow · Bengio 등'],['2015','확산 모델','Sohl-Dickstein · Ganguli 등']];
 $('histRows').innerHTML=H.map(r=>`<div style="display:grid;grid-template-columns:60px 110px minmax(0,1fr);gap:10px;padding:6px 0;border-bottom:1px solid var(--line)"><b style="color:var(--red)">${r[0]}</b><b>${r[1]}</b><span class="mut">${r[2]}</span></div>`).join('')+
 `<p class="mut" style="font-size:14px">필기의 목록에는 VAE가 2016으로 적혀 있는데, 논문은 2013년 말에 나왔어요(VAE 페이지 필기의 2013이 맞아요). 2024년 노벨 물리학상은 홉필드와 힌튼이 받았어요.</p>`;
}

/* ---------------- 8. Boltzmann ---------------- */
if($('bmBars')){
 const X=[[1,1,1],[1,1,-1],[1,-1,1],[1,-1,-1],[-1,1,1],[-1,1,-1],[-1,-1,1],[-1,-1,-1]];
 const F=[2,0,7,1,0,3,1,4],tot=F.reduce((a,b)=>a+b),P=F.map(f=>f/tot);
 const O=x=>[x[0],x[1],x[2],x[0]*x[1],x[0]*x[2],x[1]*x[2]];
 let w=[0,0,0,0,0,0],n=0,tm=null;
 const model=()=>{const e=X.map(x=>Math.exp(O(x).reduce((a,o,k)=>a+o*w[k],0)));const z=e.reduce((a,b)=>a+b);return e.map(v=>v/z)};
 const mean=p=>{const m=[0,0,0,0,0,0];X.forEach((x,i)=>O(x).forEach((o,k)=>m[k]+=p[i]*o));return m};
 const dataMean=mean(P);
 const draw=()=>{const p=model();
  $('bmBars').innerHTML=X.map((x,i)=>`<div style="display:grid;grid-template-columns:92px minmax(0,1fr) 44px;gap:8px;align-items:center;margin:3px 0;font-size:14px">
   <span>(${x.map(v=>v>0?'+':'−').join(' ')})</span>
   <span style="display:grid;gap:2px"><i style="display:block;height:9px;width:${P[i]*200}%;background:var(--mut)"></i><i style="display:block;height:9px;width:${p[i]*200}%;background:var(--red)"></i></span>
   <span style="text-align:right">${fmt(p[i])}</span></div>`).join('');
  const kl=P.reduce((a,q,i)=>q>0?a+q*Math.log(q/p[i]):a,0);
  $('bmKL').textContent=fmt(kl,3);$('bmN').textContent=n;
 };
 const step=()=>{const m=mean(model());w=w.map((v,k)=>v+0.1*(dataMean[k]-m[k]));n++};
 $('bmZero').addEventListener('click',()=>{w=[0,0,0,0,0,0];n=0;draw()});
 $('bmHop').addEventListener('click',()=>{w=dataMean.slice();n=0;draw()});
 $('bmStep').addEventListener('click',()=>{step();draw()});
 $('bmAuto').addEventListener('click',()=>{if(tm)return;let k=0;tm=setInterval(()=>{step();draw();if(++k>=100){clearInterval(tm);tm=null}},25)});
 draw();
}

/* ---------------- 9. RBM ---------------- */
if($('rbmSvg')){
 const W=[0.8,0.8,-0.5],a=-0.3;
 const draw=()=>{const x=[+$('rx1').value,+$('rx2').value,+$('rx3').value];
  x.forEach((v,i)=>$('rx'+(i+1)+'o').textContent=v>0?'+1':'−1');
  const s=x.reduce((t,v,i)=>t+v*W[i],0)+a,p=sig(2*s);
  $('rs').textContent=fmt(s);$('rp').textContent=fmt(p);
  let h='';const vx=[80,200,320];
  vx.forEach((X,i)=>h+=`<line x1="${X}" y1="160" x2="200" y2="60" stroke="var(--ink)" stroke-width="${1+Math.abs(W[i])*5}" ${W[i]<0?'stroke-dasharray="6 4"':''}/><text x="${(X+200)/2+(i===1?12:0)}" y="115" font-size="13" fill="var(--mut)">w=${W[i]}</text>`);
  h+=`<circle cx="200" cy="50" r="30" fill="var(--red)" fill-opacity="${0.15+0.85*p}" stroke="var(--ink)" stroke-width="3"/><text x="200" y="56" text-anchor="middle" font-size="17" font-weight="800" fill="var(--ink)">h₁</text>`;
  vx.forEach((X,i)=>h+=`<circle cx="${X}" cy="175" r="26" fill="${x[i]>0?'var(--ink)':'var(--bg)'}" stroke="var(--ink)" stroke-width="3"/><text x="${X}" y="181" text-anchor="middle" font-size="16" font-weight="800" fill="${x[i]>0?'var(--bg)':'var(--ink)'}">x${'₁₂₃'[i]}</text>`);
  h+=`<text x="250" y="25" font-size="13" fill="var(--mut)">숨은 층</text><text x="10" y="215" font-size="13" fill="var(--mut)">보이는 층</text>`;
  $('rbmSvg').innerHTML=h;
 };
 ['rx1','rx2','rx3'].forEach(i=>$(i).addEventListener('input',draw));draw();
}

/* ---------------- 10. PCA ---------------- */
if($('pcaSvg')){
 const D=[[-2.2,-1.6],[-1.8,-0.9],[-1.4,-1.5],[-1,-0.3],[-0.7,-0.9],[-0.3,0.2],[0,-0.4],[0.3,0.5],[0.6,0.1],[0.9,1.0],[1.3,0.6],[1.6,1.4],[2.0,1.1],[2.3,1.9]];
 const m=[0,1].map(k=>D.reduce((a,p)=>a+p[k],0)/D.length);
 const C=[[0,0],[0,0]];D.forEach(p=>{for(let i=0;i<2;i++)for(let j=0;j<2;j++)C[i][j]+=(p[i]-m[i])*(p[j]-m[j])/D.length});
 const varAt=t=>{const u=[Math.cos(t),Math.sin(t)];return C[0][0]*u[0]**2+2*C[0][1]*u[0]*u[1]+C[1][1]*u[1]**2};
 const best=0.5*Math.atan2(2*C[0][1],C[0][0]-C[1][1]);const bestDeg=((best*180/Math.PI)+180)%180;
 $('pmax').textContent=fmt(varAt(best));
 const sx=x=>200+x*60,sy=y=>150-y*60;
 const draw=()=>{const deg=+$('pa').value,t=deg*Math.PI/180,u=[Math.cos(t),Math.sin(t)];$('pao').textContent=deg+'°';
  let h=`<line x1="0" y1="150" x2="400" y2="150" stroke="var(--line)"/><line x1="200" y1="0" x2="200" y2="300" stroke="var(--line)"/>
  <line x1="${sx(-u[0]*3.4+m[0])}" y1="${sy(-u[1]*3.4+m[1])}" x2="${sx(u[0]*3.4+m[0])}" y2="${sy(u[1]*3.4+m[1])}" stroke="var(--ink)" stroke-width="3"/>`;
  D.forEach(p=>{const d=(p[0]-m[0])*u[0]+(p[1]-m[1])*u[1];const q=[m[0]+d*u[0],m[1]+d*u[1]];
   h+=`<line x1="${sx(p[0])}" y1="${sy(p[1])}" x2="${sx(q[0])}" y2="${sy(q[1])}" stroke="var(--mut)" stroke-dasharray="3 3"/><circle cx="${sx(p[0])}" cy="${sy(p[1])}" r="5.5" fill="var(--blue)"/><circle cx="${sx(q[0])}" cy="${sy(q[1])}" r="4.5" fill="var(--red)"/>`});
  $('pcaSvg').innerHTML=h;$('pv').textContent=fmt(varAt(t));
 };
 $('pa').addEventListener('input',draw);$('pbest').addEventListener('click',()=>{$('pa').value=Math.round(bestDeg);draw()});draw();
}

/* ---------------- 11. GAN ---------------- */
if($('ganSvg')){
 $('ganSvg').innerHTML=`
 <text x="20" y="132" font-size="16" font-weight="800" fill="var(--ink)">z</text><text x="12" y="152" font-size="12" fill="var(--mut)">랜덤 100개</text>
 <line x1="38" y1="128" x2="66" y2="128" stroke="var(--ink)" stroke-width="3"/>
 <polygon points="70,100 150,70 150,186 70,156" fill="var(--ink)"/><text x="110" y="134" text-anchor="middle" font-size="22" font-weight="800" fill="var(--bg)">G</text>
 <text x="110" y="210" text-anchor="middle" font-size="13" fill="var(--mut)">위조범 · 넓어지는 MLP</text>
 <line x1="152" y1="128" x2="200" y2="128" stroke="var(--red)" stroke-width="3"/><text x="176" y="118" text-anchor="middle" font-size="12" fill="var(--red)">가짜</text>
 <text x="196" y="34" font-size="13" fill="var(--mut)">진짜 손글씨</text><line x1="230" y1="42" x2="242" y2="92" stroke="var(--ink)" stroke-width="3"/>
 <polygon points="236,70 316,100 316,156 236,186" fill="var(--red)"/><text x="276" y="134" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">D</text>
 <text x="276" y="210" text-anchor="middle" font-size="13" fill="var(--mut)">감정사 · 좁아지는 MLP</text>
 <line x1="318" y1="128" x2="346" y2="128" stroke="var(--ink)" stroke-width="3"/>
 <text x="350" y="120" font-size="14" font-weight="800" fill="var(--ink)">1 진짜</text><text x="350" y="142" font-size="14" font-weight="800" fill="var(--ink)">0 가짜</text>
 <path d="M276 228 Q190 248 110 228" fill="none" stroke="var(--red)" stroke-width="2" stroke-dasharray="5 4"/><text x="193" y="246" text-anchor="middle" font-size="12" fill="var(--red)">점수가 G로 되돌아가 G를 고침</text>`;
}

/* ---------------- 12. VAE ---------------- */
if($('vaeSvg')){
 $('vaeSvg').innerHTML=`
 <rect x="10" y="80" width="56" height="56" fill="var(--soft)" stroke="var(--ink)" stroke-width="3"/><text x="38" y="115" text-anchor="middle" font-size="22" font-weight="800" fill="var(--ink)">7</text><text x="38" y="158" text-anchor="middle" font-size="12" fill="var(--mut)">그림 784칸</text>
 <polygon points="76,70 160,92 160,124 76,146" fill="var(--ink)"/><text x="116" y="113" text-anchor="middle" font-size="13" font-weight="800" fill="var(--bg)">인코더</text>
 ${[0,1,2,3,4].map(i=>`<rect x="176" y="${66+i*18}" width="48" height="14" fill="var(--red)"/>`).join('')}
 <text x="200" y="172" text-anchor="middle" font-size="13" font-weight="800" fill="var(--ink)">메모 z (5개)</text><text x="200" y="190" text-anchor="middle" font-size="12" fill="var(--mut)">N(0, 1) 근처로 정돈</text>
 <polygon points="240,92 324,70 324,146 240,124" fill="var(--ink)"/><text x="284" y="113" text-anchor="middle" font-size="13" font-weight="800" fill="var(--bg)">디코더</text>
 <rect x="334" y="80" width="56" height="56" fill="var(--soft)" stroke="var(--ink)" stroke-width="3"/><text x="362" y="115" text-anchor="middle" font-size="22" font-weight="800" fill="var(--mut)">7</text><text x="362" y="158" text-anchor="middle" font-size="12" fill="var(--mut)">복원한 그림</text>
 <text x="200" y="30" text-anchor="middle" font-size="13" fill="var(--mut)">학습 뒤엔 z를 아무렇게나 뽑아 디코더에 넣으면 새 그림</text>
 <path d="M200 38 L200 58" stroke="var(--red)" stroke-width="2"/>`;
 const R=[['BCE (복원 오차)','원본과 복원본이 얼마나 다른가. 작을수록 메모가 정보를 잘 담은 것'],['KLD (정돈 항)','메모 z의 분포가 N(0, 1)과 얼마나 다른가. 작을수록 아무 z나 뽑아도 그림이 됨'],['loss = BCE + KLD','둘 다 줄이는 게 ELBO를 키우는 것과 같아요']];
 $('vaeRows').innerHTML=R.map(r=>`<div style="display:grid;grid-template-columns:130px minmax(0,1fr);gap:10px;padding:8px 0;border-bottom:1px solid var(--line)"><b>${r[0]}</b><span>${r[1]}</span></div>`).join('');
}
}
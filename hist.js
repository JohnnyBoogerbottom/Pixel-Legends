'use strict';
// ================= VERLAUF & SEED-KOPIE =================
function copyText(s,btn){
  const done=()=>{if(btn){const o=btn.textContent;btn.textContent=t('copied');setTimeout(()=>{btn.textContent=o;},1200);}};
  const fb=()=>{
    try{const ta=document.createElement('textarea');ta.value=s;ta.style.position='fixed';ta.style.opacity='0';
      document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();done();}catch(e){}
  };
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(s).then(done,fb);else fb();
}
const p2=n=>String(n).padStart(2,'0');
function fmtDate(ts){const d=new Date(ts);return p2(d.getDate())+'.'+p2(d.getMonth()+1)+'. '+p2(d.getHours())+':'+p2(d.getMinutes());}
function fmtTime(s){
  const h=Math.floor(s/3600),m=Math.floor(s%3600/60),sc=s%60;
  return h>0?h+':'+p2(m)+':'+p2(sc):m+':'+p2(sc);
}
function renderHist(){
  const H2=save.hist;
  let kills=0,time=0,best=0;
  for(const r of H2){kills+=r.kills;time+=r.time;if(r.wave>best)best=r.wave;}
  $('histSum').textContent=H2.length?t('histSum',H2.length,fmtTime(time),kills,best):'';
  if(!H2.length){$('histBody').innerHTML='<div style="padding:20px;font-size:18px;color:#8a8aa8">'+t('histEmpty')+'</div>';return;}
  const head=['hDate','hHero','hMode','hDiff','stWave','stLevel','stKills','stDmg','stTime','hCoins','hRes','stSeed','thLabel'].map(k=>`<th>${t(k)}</th>`).join('')+'<th></th>';
  const rows=H2.map((r,i)=>{
    const C=CHARS[r.ch];
    return `<tr class="${r.win?'win':r.quit?'quit':'lose'}"><td>${fmtDate(r.ts)}</td><td>${C?chT(C,'name'):r.ch}</td>
      <td>${modeName(r)}</td><td>${t('d'+r.diff)}</td><td>${r.wave}</td><td>${r.level}</td>
      <td>${r.kills}</td><td>${r.dmg}</td><td>${fmtTime(r.time)}</td><td>${r.coins}</td><td class="res">${r.win?t('hWin'):r.quit?t('hQuit'):t('hLose')}</td>
      <td class="sd">${r.seed}</td><td>${thName(themeOf(r.seed))}</td><td><button data-i="${i}" data-a="copy">${t('hCopy')}</button><button data-i="${i}" data-a="use">${t('hUse')}</button></td></tr>`;
  }).join('');
  $('histBody').innerHTML=`<table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table>`;
}
$('histBody').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const r=save.hist[+b.dataset.i];if(!r)return;
  if(b.dataset.a==='copy')copyText(r.seed,b);
  else{$('seedIn').value=r.seed;renderMenu();showOv('menu');}
});

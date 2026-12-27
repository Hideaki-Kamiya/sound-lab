/* Educational voice signal processing. Called only on the listener's selected sample. */
(function(){
'use strict';
const E=id=>document.getElementById(id),rate=SR,TAU=2*Math.PI;
const presets=[
 {id:'robot',name:'ロボット',label:'かけ合わせる波の振動数',min:40,max:220,step:5,value:90,unit:' Hz',win:50,tag:'波のかけ算',desc:'同じ時こくにある2つの波の高さを、1つずつかけ算します。かける数がマイナスなら、元の波の上下が入れかわります。',look:'波の向きや大きさが変わる。振動数の図には、もとの山とは別の山ができる。'},
 {id:'phone',name:'電話',label:'通す音の上のはんい',min:1800,max:3600,step:100,value:3000,unit:' Hz',win:50,tag:'波をえらぶ',desc:'300 Hzより低い波と、上のはんいより高い波を弱くする。電話のように、中くらいの振動数の波を多く残す。',look:'振動数の図の低い方と高い方の波が小さくなる。'},
 {id:'gender',name:'男声・女声風',label:'変える大きさ',min:0,max:100,step:5,value:85,unit:'%',win:40,tag:'高さと声の質',desc:'声の高さと、口やのどで強くなる振動数の山（フォルマント）を別々に動かす。声の長さは変えない。',look:'波のくり返す間かくと、振動数の強い山が変わる。男声・女声の聞こえ方には個人差がある。'},
 {id:'child',name:'子ども風',label:'変える大きさ',min:0,max:100,step:5,value:85,unit:'%',win:40,tag:'高さと声の質',desc:'声の高さを上げ、口やのどで強くなる振動数の山（フォルマント）も高い方へ動かす。話す速さはなるべく同じにする。',look:'波のくり返す間かくがせまくなり、強い振動数の山も高い方へ動く。'},
 {id:'monster',name:'怪物の声',label:'低い声をまぜる量',min:0,max:100,step:5,value:75,unit:'%',win:100,tag:'波を重ねる',desc:'低くした声と元の声を重ねる。さらに少しずつおくれ方を変えた低い声を重ねると、太くうなるような声になる。',look:'細かい波の中に、ゆっくりした大きな波が重なる。'},
 {id:'alien',name:'宇宙人の声',label:'1秒間に高さがゆれる回数',min:1,max:9,step:.5,value:5,unit:' Hz',win:500,tag:'高さをゆらす',desc:'波を少しずつ前や後ろにずらし、高くなったり低くなったりをくり返す。',look:'波の間かくがせまくなる場所と、広くなる場所ができる。'},
 {id:'water',name:'水の中の声',label:'残す音の上のはんい',min:250,max:1600,step:50,value:650,unit:' Hz',win:100,tag:'高い波を弱める',desc:'高い振動数の波を弱くし、さらに波を少しずらしてゆらす。水の中のような聞こえ方を作るモデル。',look:'細かい波がへって、波の形がなめらかになる。'},
 {id:'megaphone',name:'メガホン',label:'波をゆがめる強さ',min:1,max:8,step:.5,value:4,unit:' 倍',win:50,tag:'波をえらび、ゆがめる',desc:'中くらいの振動数を残してから波を強くし、山と谷を丸くつぶす。メガホンのようなかたい音になる。',look:'波のふれはばが変わり、別の振動数の波も生まれる。'},
 {id:'broken',name:'こわれたスピーカー',label:'山と谷の高さの上限',min:10,max:90,step:5,value:30,unit:'%',win:35,tag:'山と谷を切る',desc:'波の山と谷を決めた高さで切り落とす。元の波にはなかった角ができ、新しい振動数の波が生まれる。',look:'波の山や谷が平らになる。振動数の図では細かい波が増える。'},
 {id:'tremolo',name:'ふるえる声',label:'1秒間に音の大きさがゆれる回数',min:1,max:12,step:.5,value:5,unit:' Hz',win:500,tag:'ふれはばをゆらす',desc:'波に、0から1の間でゆっくり変わる数をかける。音が大きくなったり小さくなったりする。',look:'波の大きさがくり返し小さくなる。波の間かくはほとんど変わらない。'},
 {id:'bath',name:'お風呂場の声',label:'はね返る音の量',min:0,max:100,step:5,value:70,unit:'%',win:1000,tag:'おくれた波を重ねる',desc:'少しずつちがう時間だけおくれた声を何度も重ねる。かべではね返る音が残るようすを作る。',look:'元の声が小さくなった後でも、音が残る場所ができる。'},
 {id:'vocoder',name:'楽器のような声',label:'楽器のもとになる波の振動数',min:70,max:250,step:5,value:110,unit:' Hz',win:50,tag:'声の特徴をうつす',desc:'声をいくつもの振動数のはんいに分け、それぞれの音の大きさの変化を、楽器のもとになる波にうつす（ボコーダー）。',look:'波の細かいくり返しが、えらんだ楽器の波の間かくに近づく。'}
];
function biquad(a,type,f,Q=.707){const w=TAU*f/rate,c=Math.cos(w),s=Math.sin(w),al=s/(2*Q),a0=1+al,a1=-2*c/a0,a2=(1-al)/a0;
 let b0,b1,b2;if(type==='low'){b0=(1-c)/2/a0;b1=(1-c)/a0;b2=b0}else if(type==='high'){b0=(1+c)/2/a0;b1=-(1+c)/a0;b2=b0}else{b0=al/a0;b1=0;b2=-b0}
 let z1=0,z2=0,out=new Float32Array(a.length);for(let i=0;i<a.length;i++){let v=b0*a[i]+z1;z1=b1*a[i]-a1*v+z2;z2=b2*a[i]-a2*v;out[i]=v}return out}
function band(a,lo,hi){return biquad(biquad(biquad(biquad(a,'high',lo),'high',lo),'low',hi),'low',hi)}
function sample(a,p){let k=Math.floor(p),f=p-k;return (a[k]||0)*(1-f)+(a[k+1]||0)*f}
function vibrato(a,frequency,ms){const d=ms*rate/1000;return Float32Array.from(a,(_,i)=>sample(a,i-d*(1+Math.sin(TAU*frequency*i/rate))))}
function rms(a){let sum=0;for(let x of a)sum+=x*x;return Math.sqrt(sum/Math.max(1,a.length))}
function match(a,b,limit=5){let g=Math.min(limit,rms(a)/Math.max(1e-7,rms(b)));return Float32Array.from(b,x=>x*g)}
function safe(b){let p=peak(b);return p>.97?Float32Array.from(b,x=>x*.97/p):b}
// FFT, spectral envelope modification with overlap-add. The harmonic spacing is kept.
function fft(r,im,inverse=false){const n=r.length;for(let i=1,j=0;i<n;i++){let bit=n>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;if(i<j){[r[i],r[j]]=[r[j],r[i]];[im[i],im[j]]=[im[j],im[i]]}}
 for(let len=2;len<=n;len*=2){const ang=(inverse?1:-1)*TAU/len,ar=Math.cos(ang),ai=Math.sin(ang);for(let i=0;i<n;i+=len){let wr=1,wi=0;for(let j=0;j<len/2;j++){let p=i+j,q=p+len/2,tr=r[q]*wr-im[q]*wi,ti=r[q]*wi+im[q]*wr;r[q]=r[p]-tr;im[q]=im[p]-ti;r[p]+=tr;im[p]+=ti;let t=wr*ar-wi*ai;wi=wr*ai+wi*ar;wr=t}}}if(inverse)for(let i=0;i<n;i++){r[i]/=n;im[i]/=n}}
function envelopeWarp(a,ratio){if(Math.abs(ratio-1)<.005)return a;const N=1024,H=256,half=N/2,win=Float64Array.from({length:N},(_,i)=>.5-.5*Math.cos(TAU*i/N)),out=new Float64Array(a.length),weight=new Float64Array(a.length);
 for(let s=-N+H;s<a.length;s+=H){const r=new Float64Array(N),im=new Float64Array(N);for(let i=0;i<N;i++)r[i]=(a[s+i]||0)*win[i];fft(r,im);let log=new Float64Array(half+1),prefix=new Float64Array(half+2),env=new Float64Array(half+1);
  for(let k=0;k<=half;k++){log[k]=Math.log(Math.max(1e-5,Math.hypot(r[k],im[k])));prefix[k+1]=prefix[k]+log[k]}
  for(let k=0;k<=half;k++){let w=Math.max(7,Math.round(k*.07)),l=Math.max(0,k-w),h=Math.min(half,k+w);env[k]=(prefix[h+1]-prefix[l])/(h-l+1)}
  for(let k=0;k<=half;k++){let x=clamp(k/ratio,0,half),p=Math.floor(x),v=env[p]+(env[Math.min(half,p+1)]-env[p])*(x-p),g=Math.exp(clamp(v-env[k],-1.3,1.3));r[k]*=g;im[k]*=g;if(k>0&&k<half){r[N-k]*=g;im[N-k]*=g}}
  fft(r,im,true);for(let i=0;i<N;i++){let j=s+i;if(j>=0&&j<a.length){out[j]+=r[i]*win[i];weight[j]+=win[i]*win[i]}}
 }
 return Float32Array.from(out,(x,i)=>x/Math.max(1e-7,weight[i]));
}
function voiceShape(a,pitchRatio,formantRatio){if(Math.abs(pitchRatio-1)<.001&&Math.abs(formantRatio-1)<.001)return a.slice();let shifted=transform(a,'pitch',pitchRatio);return match(a,envelopeWarp(shifted,formantRatio/pitchRatio),3)}
function reverb(a,wet){if(wet<=0)return a.slice();let tail=Math.round(1.4*rate),n=a.length+tail,b=new Float32Array(n);b.set(a);const delays=[.031,.047,.071,.099,.137,.181,.233];
 for(let k=0;k<delays.length;k++){let d=Math.round(delays[k]*rate),mem=new Float32Array(d),prev=0,feedback=Math.pow(.001,delays[k]/1.15);for(let i=0;i<n;i++){let j=i%d,old=mem[j];prev=.55*prev+.45*old;mem[j]=(a[i]||0)+feedback*prev;b[i]+=wet*.25*old}}
 return match(a,b,1.2)
}
function vocoder(a,f){const carrier=new Float32Array(a.length),nh=Math.floor(8500/f);let seed=12345;for(let i=0;i<a.length;i++){let phase=(i*f/rate)%1; // band-limited saw via polyBLEP
  let v=2*phase-1,dt=f/rate;if(phase<dt){let q=phase/dt;v-=q+q-q*q-1}else if(phase>1-dt){let q=(phase-1)/dt;v-=q*q+q+q+1}
  seed=(Math.imul(seed,1664525)+1013904223)|0;carrier[i]=v+.16*(seed/2147483648)}
 const out=new Float32Array(a.length),centers=[160,230,330,470,670,950,1350,1900,2700,3800,5300,7400],alpha=1-Math.exp(-1/(rate*.008)),rel=1-Math.exp(-1/(rate*.045));
 for(let f0 of centers){let v=biquad(a,'pass',f0,2.35),c=biquad(carrier,'pass',f0,2.35),norm=Math.max(.013,rms(c));let env=0;for(let i=0;i<a.length;i++){let x=Math.abs(v[i]);env+=(x-env)*(x>env?alpha:rel);out[i]+=env*c[i]/norm}}
 return match(a,out,6)
}
function effect(a,id,value,direction='up'){
 let b,p=peak(a);
 switch(id){
 case 'robot':b=Float32Array.from(a,(x,i)=>x*Math.cos(TAU*value*i/rate));b=match(a,b,1.5);break;
 case 'phone':b=match(a,band(a,300,value),3);break;
 case 'gender':{let t=value/100,up=direction==='up';b=voiceShape(a,Math.pow(up?1.62:.65,t),Math.pow(up?1.20:.83,t));break}
 case 'child':{let t=value/100;b=voiceShape(a,Math.pow(1.85,t),Math.pow(1.42,t));break}
 case 'monster':{let w=value/100;if(!w){b=a.slice();break}let low=transform(a,'pitch',.64),low2=vibrato(low,2.1,2.8);b=Float32Array.from(a,(x,i)=>(1-w*.72)*x+w*(.66*low[i]+.33*low2[i]));b=match(a,b,1.6);break}
 case 'alien':b=vibrato(a,value,6);break;
 case 'water':b=match(a,vibrato(biquad(biquad(a,'low',value),'low',value),2.5,1.5),2);break;
 case 'megaphone':{let q=band(a,450,2800);b=Float32Array.from(q,x=>Math.tanh(value*x/Math.max(.03,p))*.65);b=match(a,b,2);break}
 case 'broken':{let limit=p*value/100;b=Float32Array.from(a,x=>clamp(x,-limit,limit));break}
 case 'tremolo':b=Float32Array.from(a,(x,i)=>x*(.12+.88*(.5+.5*Math.cos(TAU*value*i/rate))));break;
 case 'bath':b=reverb(a,value/100);break;
 case 'vocoder':b=vocoder(a,value);break;
 default:b=a.slice();
 }
 return safe(b)
}
function stats(p,v,dir){if(p.id==='gender'||p.id==='child'){let t=v/100,pp=p.id==='child'?1.85:dir==='up'?1.62:.65,ff=p.id==='child'?1.42:dir==='up'?1.20:.83;return '高さ '+Math.pow(pp,t).toFixed(2)+' 倍 ／ フォルマントの山 '+Math.pow(ff,t).toFixed(2)+' 倍（目安）'}if(p.id==='phone')return '300 ～ '+v+' Hz を中心に通す';if(p.id==='robot')return '元の波 × '+v+' Hz の波';if(p.id==='broken')return '元の波の一番大きなふれはばの '+v+'% で切る';if(p.id==='bath')return '約31～233 msのおくれを組み合わせる';if(p.id==='vocoder')return '12の振動数のはんいに分ける';return p.tag}
if(typeof document==='undefined'){if(typeof module!=='undefined')module.exports={effect,fft,envelopeWarp,presets};return;}
const section=document.createElement('section');section.id='effects';section.className='panel';section.innerHTML=`
<h2>④ 声の波をいろいろ変える</h2>
<p>声の高さや速さだけでなく、波をかけ算したり、いらない振動数の波を弱くしたりして、声を変えてみよう。</p>
<div class="fx-buttons" id="fxButtons">${presets.map(p=>'<button type="button" data-fx="'+p.id+'" aria-pressed="false">'+p.name+'</button>').join('')}</div>
<div class="fx-detail"><h3 id="fxName"></h3><p class="explain" id="fxDesc"></p>
<div class="chart" id="robotModel" hidden><h3>波のかけ算とは？（125 Hz と 50 Hz の波で考える）</h3><p>同じ時こくで、青い波の高さ × 緑の波の高さ ＝ 黄色い波の高さ。緑の波が0なら、黄色い波も0になります。</p>
<canvas id="robotMath" width="1060" height="340" role="img" aria-label="同じ時こくの2つの波の値をかけ算し、3つ目の波の値を求める図"></canvas>
<div class="control"><label for="robotPoint">白い線を動かして、かけ算しよう <output id="robotPointVal"></output></label><input id="robotPoint" type="range" min="0" max="40" value="10" step=".25"></div>
<div class="row"><button id="robotPlus">プラスをかける</button><button id="robotZero">0をかける</button><button id="robotMinus">マイナスをかける</button></div>
<div class="stat"><strong id="robotEquation" style="font-size:clamp(20px,3vw,30px)"></strong><p id="robotReason" class="explain"></p></div>
<p class="note">この図はかけ算を見やすくするためのモデル。実際の声にも同じように波をかけています。下では、かける波の振動数を変えられます。</p></div>
<div id="fxDirectionBox" class="row" hidden><label for="fxDirection">どちらに変える？</label><select id="fxDirection"><option value="up">男声 → 女声風（高い方）</option><option value="down">女声 → 男声風（低い方）</option></select></div>
<div class="control"><label for="fxParam"><span id="fxParamLabel"></span><output id="fxParamValue"></output></label><input type="range" id="fxParam"><div class="fx-limits"><span id="fxMin"></span><span id="fxMax"></span></div></div>
<p id="fxStats" class="legend"></p>
<div class="row"><button id="fxOriginal" disabled>▶ 元の声</button><button id="fxPlay" class="primary" disabled>▶ 変えた声</button><button id="fxStop">■ 止める</button><button id="fxReset">はじめにもどす</button><span id="fxStatus" class="status" role="status"></span></div>
<div class="chart"><h3>音の見る場所</h3><canvas id="fxOverview" width="1050" height="168" role="img" aria-label="元と変えた音の全体、拡大する場所"></canvas><div class="grid"><div class="control"><label for="fxTime">見る場所（元の声のはじめから）<output id="fxTimeValue">—</output></label><input type="range" id="fxTime" min="0" max="1" step=".005" value="0"></div><div class="control"><label for="fxWindow">拡大する時間</label><select id="fxWindow"><option value="20">20ミリ秒</option><option value="35">35ミリ秒</option><option value="40">40ミリ秒</option><option value="50">50ミリ秒</option><option value="100">100ミリ秒</option><option value="200">200ミリ秒</option><option value="500">500ミリ秒</option><option value="1000">1秒</option><option value="2000">2秒</option></select></div></div></div>
<div class="compare"><div class="chart"><h3>波を大きく見る</h3><canvas id="fxZoom" width="700" height="280" role="img" aria-label="同じ時間、同じふれはばの目もりで元の声と変えた声を比べる"></canvas><p id="fxRange" class="note"></p></div><div class="chart"><h3>振動数ごとの波の強さ</h3><canvas id="fxSpectrum" width="700" height="280" role="img" aria-label="元と変えた声の振動数の強さの比較"></canvas><p class="note"><span class="blue">青：元の声</span>　<span class="gold">黄：変えた声</span>　見る場所の近くの約85ミリ秒を調べています。同じ目もりで表示。</p></div></div>
<p class="explain" id="fxLook"></p><p class="note">聞きやすくするため、一部の音の大きさをそろえています。声を加工する実験なので、本物の電話や水の中の音、男声・女声などと完全に同じになるわけではありません。</p>
</div>`;
const style=document.createElement('style');style.textContent=`
.fx-buttons{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:14px 0 18px}.fx-buttons button{min-height:46px;padding:7px 9px;font-size:15px}.fx-buttons button[aria-pressed=true]{background:#1d3c40;color:var(--mint);border-color:var(--mint)}.fx-detail h3#fxName{font-size:22px;color:var(--mint);margin-bottom:8px}.fx-limits{display:flex;justify-content:space-between;color:var(--muted);font-size:13px}.fx-detail select{background:#233548;color:#edf3f9;border:1px solid #567083;border-radius:7px;padding:7px 10px;font:inherit;max-width:100%}.fx-detail #fxWindow{width:100%;margin:6px 0}.fx-detail [hidden]{display:none!important}.fx-detail #fxLook{border-left:3px solid var(--mint);padding:8px 12px;background:#102132}.fx-detail canvas{min-height:0}@media(max-width:750px){.fx-buttons{grid-template-columns:repeat(2,minmax(0,1fr))}}
`;document.head.append(style);E('experiments').after(section);
const jump=document.querySelector('nav.jump'),link=document.createElement('a');link.href='#effects';link.textContent='④ 声の波をいろいろ変える';jump.append(link);
let current=presets[0],a=null,b=null,pending=0,lastStart=-1,lastEnd=-1,seq=0;
function label(){const v=Number(E('fxParam').value);E('fxParamValue').value=(current.id==='robot'||current.id==='vocoder')?hzWithNote(v):v+current.unit;E('fxStats').textContent=stats(current,v,E('fxDirection').value)}
function drawRobotMath(){
 let cv=E('robotMath'),c=cv.getContext('2d'),L=66,R=cv.width-30,W=R-L,t=Number(E('robotPoint').value),x=L+W*t/40;
 const f=u=>Math.sin(TAU*125*u/1000),g=u=>Math.cos(TAU*50*u/1000),h=u=>f(u)*g(u),rows=[[f,'青：元の波',BLUE,33],[g,'緑：かける波',MINT,140],[h,'黄：かけ算した波',GOLD,247]];
 c.clearRect(0,0,cv.width,cv.height);
 for(let [fn,label,col,top] of rows){let mid=top+31;
  txt(c,label,L,top-10,col,'left',19);c.fillStyle='#102132';c.fillRect(L,top,W,62);
  if(fn!==g){for(let k=0;k<4;k++){c.fillStyle=k%2?'#e36d6d15':'#6ce0cf10';let start=k===0?0:5+(k-1)*10,end=k===3?35:5+k*10;c.fillRect(L+W*start/40,top,W*(end-start)/40,62);}c.fillStyle='#6ce0cf10';c.fillRect(L+W*35/40,top,W*5/40,62);}
  for(let i=0;i<=8;i++)line(c,L+W*i/8,top,L+W*i/8,top+62,'#35475a');line(c,L,mid,R,mid,'#627286');
  for(let [v,yy] of [[1,mid-28],[0,mid],[-1,mid+28]])txt(c,String(v),L-10,yy+5,'#a7bacb','right',15);
  c.beginPath();for(let k=0;k<=1000;k++){let xx=L+W*k/1000,yy=mid-28*fn(k*40/1000);k?c.lineTo(xx,yy):c.moveTo(xx,yy);}c.strokeStyle=col;c.lineWidth=3;c.stroke();
 }
 c.save();c.setLineDash([5,4]);line(c,x,18,x,310,'#fff',2);c.restore();
 for(let [fn,label,col,top] of rows){c.beginPath();c.arc(x,top+31-28*fn(t),6,0,TAU);c.fillStyle=col;c.fill();c.strokeStyle='#fff';c.lineWidth=2;c.stroke();}
 for(let k=0;k<=8;k++)txt(c,String(k*5),L+W*k/8,333,'#a7bacb','center',15);txt(c,'ms',R+24,333,'#a7bacb','right',14);
 const fmt=v=>(Math.abs(v)<.000001?0:v).toFixed(2);const A=f(t),B=g(t),C=A*B;
 E('robotPointVal').value=t.toFixed(2)+' ms';E('robotEquation').textContent=fmt(A)+' × ('+fmt(B)+') = '+fmt(C)+(Math.abs(B)<.000001?'':'（およその数）');
 E('robotReason').textContent=Math.abs(B)<.000001?'0をかけると、元の波の高さがいくつでも0になる。':B<0?'マイナスをかけると、元の波のプラス・マイナスが逆になる。':'プラスをかけると、元の波の向きはそのまま。1より小さい数をかけると、小さくなる。';
}
E('robotPoint').oninput=drawRobotMath;
for(const [id,t] of [['robotPlus',2],['robotZero',5],['robotMinus',10]])E(id).onclick=()=>{E('robotPoint').value=t;drawRobotMath()};
function choose(id){current=presets.find(p=>p.id===id)||presets[0];for(const btn of E('fxButtons').querySelectorAll('button'))btn.setAttribute('aria-pressed',String(btn.dataset.fx===id));E('fxName').textContent=current.name+' — '+current.tag;E('fxParamLabel').textContent=current.label;E('fxDesc').textContent=current.desc;E('fxLook').textContent='図の見どころ：'+current.look;E('fxDirectionBox').hidden=id!=='gender';E('robotModel').hidden=id!=='robot';if(id==='robot')drawRobotMath();let param=E('fxParam');param.min=current.min;param.max=current.max;param.step=current.step;param.value=current.value;E('fxMin').textContent=current.min+current.unit;E('fxMax').textContent=current.max+current.unit;E('fxWindow').value=String(current.win);label();schedule(false)}
function energetic(a){let best=-1,where=0,w=Math.min(a.length,Math.round(rate*.085));for(let i=0;i+w<=a.length;i+=Math.max(1,Math.round(rate*.02))){let q=0;for(let j=i;j<i+w;j+=4)q+=a[j]*a[j];if(q>best){best=q;where=i+w/2}}return where/rate}
function schedule(selectionChanged){label();stop();E('fxPlay').disabled=true;E('fxOriginal').disabled=true;E('fxStatus').textContent='音を変えています…';clearTimeout(pending);let token=++seq;pending=setTimeout(()=>{if(token!==seq)return;if(!data){E('fxStatus').textContent='見本の声を読みこみ中…';return}try{let s=Number(E('start').value),e=Number(E('end').value);if(s!==lastStart||e!==lastEnd||!a){a=data.slice(Math.round(s*rate),Math.round(e*rate));lastStart=s;lastEnd=e;selectionChanged=true}b=effect(a,current.id,Number(E('fxParam').value),E('fxDirection').value);let old=Number(E('fxTime').value);E('fxTime').max=Math.max(a.length,b.length)/rate;E('fxTime').value=selectionChanged?energetic(a):Math.min(old,Number(E('fxTime').max));E('fxOriginal').disabled=E('fxPlay').disabled=false;E('fxStatus').textContent='';drawAll()}catch(e){E('fxStatus').textContent='音を変えられませんでした。';console.error(e)}},120)}
function windowRange(){let span=Number(E('fxWindow').value)/1000,max=Math.max(a.length,b.length)/rate,center=Number(E('fxTime').value);span=Math.min(span,max);let start=clamp(center-span/2,0,Math.max(0,max-span));return {span,start,center}}
function graphTrace(c,arr,from,len,L,R,top,h,col,scale){
 const mid=top+h/2;c.fillStyle='#102132';c.fillRect(L,top,R-L,h);line(c,L,mid,R,mid,'#435568');let pixels=R-L,first=Math.round(from*rate),count=Math.max(1,Math.round(len*rate));
 for(let k=0;k<=5;k++){let x=L+pixels*k/5;line(c,x,top,x,top+h,'#28394a')}
 if(count<=pixels*2){c.beginPath();let begun=false;for(let k=0;k<count;k++){let i=first+k;if(i<0||i>=arr.length){begun=false;continue}let x=L+pixels*k/count,y=mid-h*.46*arr[i]/scale;if(!begun){c.moveTo(x,y);begun=true}else c.lineTo(x,y)}c.strokeStyle=col;c.lineWidth=1.8;c.stroke()}
 else for(let x=L;x<R;x++){let lo=first+Math.floor((x-L)*count/pixels),hi=Math.min(arr.length,first+Math.max(Math.floor((x-L)*count/pixels)+1,Math.ceil((x-L+1)*count/pixels)));lo=Math.max(0,lo);if(lo>=hi)continue;let mn=Infinity,mx=-Infinity;for(let i=lo;i<hi;i++){mn=Math.min(mn,arr[i]);mx=Math.max(mx,arr[i])}line(c,x,mid-h*.46*mx/scale,x,mid-h*.46*mn/scale,col)}
}
function drawPair(id,from,span,overview=false){let cv=E(id),c=cv.getContext('2d'),L=38,R=cv.width-18,h=overview?42:89,top=overview?17:25,t2=overview?85:150,scale=Math.max(peak(a),peak(b));if(!overview){let lo=Math.round(from*rate),hi=Math.round((from+span)*rate);scale=Math.max(.0005,peak(a.subarray(lo,hi)),peak(b.subarray(lo,hi)))}c.clearRect(0,0,cv.width,cv.height);graphTrace(c,a,from,span,L,R,top,h,BLUE,scale);graphTrace(c,b,from,span,L,R,t2,h,GOLD,scale);txt(c,'元の声',L,top-5,BLUE,'left',14);txt(c,'変えた声',L,t2-5,GOLD,'left',14);
 const {start,span:zoomSpan}=windowRange();if(overview){let x=L+(R-L)*start/span,z=L+(R-L)*(start+zoomSpan)/span;for(let t of [top,t2]){c.fillStyle='#ffd36a38';c.fillRect(x,t,Math.max(2,z-x),h);line(c,x,t,x,t+h,GOLD,1.4);line(c,z,t,z,t+h,GOLD,1.4)}}
 else if(current.id==='broken'){let cap=peak(a)*Number(E('fxParam').value)/100;for(let sign of [-1,1]){let y=t2+h/2+sign*h*.46*cap/scale; if(y>=t2&&y<=t2+h){c.setLineDash([4,3]);line(c,L,y,R,y,'#f99494',1);c.setLineDash([])}}}
 for(let k=0;k<=5;k++){let x=L+(R-L)*k/5,y=t2+h+5,value=overview?span*k/5:span*1000*k/5;line(c,x,y-5,x,y,'#54677b');txt(c,(overview?value.toFixed(2):value.toFixed(span<.1?1:0))+(k===5?(overview?' 秒':' ms'):''),x,y+15,'#a7bacb',k===0?'left':k===5?'right':'center',13)}
}
function spectrum(a,center){let n=2048,r=new Float64Array(n),im=new Float64Array(n),start=Math.round(center*rate)-n/2;for(let i=0;i<n;i++)r[i]=(a[start+i]||0)*(.5-.5*Math.cos(TAU*i/(n-1)));fft(r,im);return Float64Array.from({length:n/2+1},(_,i)=>Math.hypot(r[i],im[i]))}
function drawSpectrum(){let cv=E('fxSpectrum'),c=cv.getContext('2d'),L=54,R=cv.width-18,T=29,B=240,center=Number(E('fxTime').value),aa=spectrum(a,center),bb=spectrum(b,center),ref=Math.max(1e-8,...aa,...bb);c.clearRect(0,0,cv.width,cv.height);c.fillStyle='#102132';c.fillRect(L,T,R-L,B-T);for(let k=0;k<=7;k++){let y=T+(B-T)*k/7;line(c,L,y,R,y,'#293e50');txt(c,(-10*k)+' dB',L-6,y+4,'#a7bacb','right',11)}for(let k=0;k<=6;k++){let x=L+(R-L)*k/6;line(c,x,T,x,B,'#293e50');txt(c,(k*1000)+(k===6?' Hz':''),x,B+18,'#a7bacb',k===0?'left':k===6?'right':'center',12)}
 for(let [arr,col] of [[aa,BLUE],[bb,GOLD]]){c.beginPath();for(let k=0;k<arr.length&&k*rate/2048<=6000;k++){let x=L+(R-L)*k*rate/2048/6000,db=clamp(20*Math.log10(Math.max(1e-10,arr[k]/ref)),-70,0),y=T+(B-T)*(-db/70);k?c.lineTo(x,y):c.moveTo(x,y)}c.strokeStyle=col;c.lineWidth=1.7;c.stroke()}
 txt(c,'青：元の声',L,18,BLUE,'left',13);txt(c,'黄：変えた声',L+118,18,GOLD,'left',13)
}
function drawAll(){if(!a||!b)return;let {start,span}=windowRange();E('fxTimeValue').value=Number(E('fxTime').value).toFixed(3)+' 秒';E('fxRange').textContent='元の声のはじめから '+start.toFixed(3)+' ～ '+(start+span).toFixed(3)+' 秒（'+(span*1000).toFixed(1)+'ミリ秒）。上下の波は同じふれはばの目もりです。';drawPair('fxOverview',0,Math.max(a.length,b.length)/rate,true);drawPair('fxZoom',start,span);drawSpectrum()}
E('fxButtons').addEventListener('click',e=>{let target=e.target.closest('button[data-fx]');if(target)choose(target.dataset.fx)});E('fxParam').oninput=()=>schedule(false);E('fxDirection').onchange=()=>schedule(false);E('fxReset').onclick=()=>{E('fxDirection').value='up';choose(current.id)};E('fxOriginal').onclick=()=>playArray(a);E('fxPlay').onclick=()=>playArray(b);E('fxStop').onclick=stop;
E('fxTime').oninput=drawAll;E('fxWindow').onchange=drawAll;E('fxOverview').addEventListener('click',e=>{if(!a||!b)return;let rect=E('fxOverview').getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width*1050;E('fxTime').value=clamp((x-38)/(1050-18-38),0,1)*Number(E('fxTime').max);drawAll()});
for(let id of ['start','end'])E(id).addEventListener('input',()=>schedule(true));E('all').addEventListener('click',()=>schedule(true));document.addEventListener('voice-source-change',()=>{a=null;b=null;lastStart=lastEnd=-1;schedule(true)});choose('robot');
const ready=setInterval(()=>{if(data){clearInterval(ready);schedule(true)}},150);
})();
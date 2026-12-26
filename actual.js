(async()=>{
 const canvas=$('#drawing'),ctx=canvas.getContext('2d'),cursor=$('#cursor'),files=$('#fileviews');
 const labels={VY:'Верх Y',VX:'Верх X',NX:'Низ X',NY:'Низ Y','Верт':'Вертикальное','Гор':'Горизонтальное'};
 const full={VY:'Верхнее по Y',VX:'Верхнее по X',NX:'Нижнее по X',NY:'Нижнее по Y','Верт':'Вертикальное','Гор':'Горизонтальное'};
 let all, loadError=false;
 let ui=false,shotKey="slabs",wall,group,example,dir,which,selected,geom=[],sorted=[],scale=1,dx=0,dy=0,angle=0,W,H,ratio,baseX,baseY,init;
 const els=$('#dirs'),fit=$('#fit');
 const number=n=>n.toLocaleString('ru-RU');
 const screens={
  slabs:['Окно «Плиты»','Армирование плит','В таблице загружены восемь файлов R12. Для каждого направления задано по две мозаики.',['Исходные файлы','Столбец «Тип» определяет, какие мозаики попадут в одну огибающую.'],['Шкалы','Флажок «Как для нижнего» применяет одну шкалу к обеим граням плиты.']],
  walls:['Окно «Стены»','Армирование стен','Направления «Верт» и «Гор» обрабатываются раздельно. В окне показан штатный тест R12.',['Основа построения','Стены сохраняют пространственное положение исходных КЭ. Условная сетка отключена.'],['Шкалы','Для вертикального и горизонтального армирования можно задать разные ступени.']],
 };
 function screen(key){
  shotKey=key;const [label,title,info,...notes]=screens[key];
  for(const b of els.children)b.setAttribute('aria-pressed',b.dataset.key===key);
  $('#eyebrow').textContent='Снимок из OgibArm 1.1.1';$('#direction').textContent=title;$('#hint').textContent=info;
  $('#shot').alt=title+' в OgibArm';$('#shot').src=key+'-'+root.dataset.theme+'.png';
  $('#guide').innerHTML=notes.map(([title,note])=>'<h3>'+title+'</h3><p>'+note+'</p>').join('');
 }
 window.redraw=()=>{if(ui)screen(shotKey)};
 function pickMode(){
  ui=location.hash==='#interface';
  $('#ui').setAttribute('aria-pressed',ui);root.classList.toggle('interface',ui);
  for(const sel of ['#screen','#showScreen','#guide'])$(sel).hidden=!ui;
  for(const sel of ['#drawing','.strip','#fileviews','#details'])$(sel).hidden=ui;
  $('#cursor').hidden=true;els.replaceChildren();
  $('#status').hidden=ui||Boolean(all);
  if(ui){
   for(const sel of ['#slab','#wall'])$(sel).setAttribute('aria-pressed',false);
   for(const key in screens){const b=document.createElement('button');b.textContent=screens[key][0];b.dataset.key=key;b.onclick=()=>screen(key);els.append(b)}
   screen(shotKey);return
  }
  wall=location.hash==='#walls';
  $('#slab').setAttribute('aria-pressed',!wall);$('#wall').setAttribute('aria-pressed',wall);
  if(!all){
   $('#status').textContent=loadError?'Чертеж не загрузился. Обновите страницу, чтобы повторить.':'Загружаю чертеж…';
   for(const sel of ['#drawing','.strip','#fileviews','#details'])$(sel).hidden=true;
   $('#direction').textContent=wall?'Стены':'Плиты';
   $('#hint').textContent='';
   $('#eyebrow').textContent='';
   return
  }
  group=all[+wall];selected=wall?1358:5288;angle=0;
  $('#slab').setAttribute('aria-pressed',!wall);$('#wall').setAttribute('aria-pressed',wall);
  $('#rotate').hidden=!wall;
  $('#eyebrow').textContent='Пример из OgibArm  ·  '+'R12';
  els.replaceChildren();
  for(const key of wall?['Верт','Гор']:['NX','NY','VX','VY']){
   const b=document.createElement('button');b.textContent=labels[key];b.dataset.key=key;
   b.onclick=()=>setDir(key);els.append(b)
  }
  $('#hint').textContent=wall?'Выберите КЭ на любой стене. Ниже показано армирование в обоих направлениях для этого элемента.':'OgibArm выбирает наибольшую ступень для каждого КЭ. Выберите элемент и нажимайте на имена файлов для сравнения.';
  $('#specific').textContent='В R12 цвет соответствует ступени шкалы. Точную требуемую площадь армирования по цвету определить нельзя.';
  $('#explain').textContent=wall?'Две смежные стены представлены отдельными файлами. OgibArm объединяет обе стены в одном чертеже для вертикального армирования и в другом для горизонтального.':'Восемь DXF из теста для плит дают четыре огибающие. Нижнее и верхнее армирование по X и Y обрабатываются отдельно.';
  $('#selectinfo').textContent=wall?'Отметьте элемент на чертеже. Названия направлений в списке и над чертежом переключают вид с сохранением выбранного КЭ. У каждого направления своя шкала. Кнопка поворота меняет ракурс.':'Нажмите на ячейку. Две верхние строки покажут данные из исходных файлов, нижняя покажет результат. По нажатию на имя файла откроется соответствующий чертеж. На совпадающих элементах сохраняется большая ступень.';
  $('#origin').textContent=wall?'Для сайта из тестовых данных R12 взяты две стены, перенесены в локальные координаты и обработаны в OgibArm 1.1.0. Обычный тест «Стены» в программе содержит другие значения.':'На сайте показан встроенный тест R12, обработанный в OgibArm 1.1.0. Для сравнения исходники приведены к одной шкале.';
  setDir(wall?'Верт':'VY',true)
 }
 function setDir(key,reset=false){
  dir=key;example=group.examples[dir];which=2;
  for(const b of els.children)b.setAttribute('aria-pressed',b.dataset.key===dir);
  $('#direction').textContent=full[key];
  $('#zip').href=example.download;$('#zip').download='OgibArm_'+key+'.zip';
  $('#zip').title='Скачать результат обработки и шкалу в ZIP';
  $('#legendTitle').textContent=example.files[2];$('#swatches').replaceChildren();
  example.steps.forEach((name,i)=>{
   let row=document.createElement('div');row.innerHTML='<i class="sw" style="background:'+example.colors[i]+'"></i>'+name+'<small>ACI '+example.aci[i]+'</small>';$('#swatches').append(row)
  });
  files.replaceChildren();
  if(wall){
   for(const key of ['Верт','Гор']){
    const b=document.createElement('button');b.className='entry';
    b.innerHTML='<span>'+full[key]+' · '+group.examples[key].files[2]+'</span><span class="readout"></span>';
    b.onclick=()=>{if(dir!==key){setDir(key);files.children[key==='Верт'?0:1].focus({preventScroll:true})}};files.append(b)
   }
  }else example.files.forEach((filename,i)=>{
   const b=document.createElement('button');b.className='entry';
   b.title='Показать '+filename;
   b.innerHTML='<span>'+(i===2?'Итог · ':'')+filename+'</span><span class="readout"></span>';
   b.onclick=()=>{which=i;display()};files.append(b)
  });
  if(reset)layout();else display()
 }
 function rows(){
  const m=example.map[selected];
  Array.from(files.children).forEach((b,i)=>{
   const key=wall?['Верт','Гор'][i]:dir,source=group.examples[key],k=wall?source.map[selected][2]:m[i],r=b.lastChild;
   b.setAttribute('aria-pressed',wall?key===dir:which===i);
   if(k<0){r.textContent='Нет этого КЭ';return}
   const txt='Ступень '+(k+1);
   r.innerHTML='<i class="sw" style="background:'+source.colors[k]+'"></i>'+source.steps[k]+'<small>'+txt+'</small>';
  })
 }
 function layout(){
  if(ui||!group)return;
  ratio=Math.min(window.devicePixelRatio||1,2.5);W=canvas.clientWidth;H=canvas.clientHeight;
  if(!W||!H)return;
  canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio);
  const a=[-39,-22,-61,141][angle]*Math.PI/180,b=27*Math.PI/180;
  const pts=group.pts.map(([x,y,z=0])=>{
   if(!wall)return [x,-y,0];
   const v=x*Math.sin(a)+y*Math.cos(a);
   return [x*Math.cos(a)-y*Math.sin(a),-v*Math.sin(b)-z*Math.cos(b),v*Math.cos(b)-z*Math.sin(b)]
  });
  let xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
  const minX=Math.min(...xs),minY=Math.min(...ys),maxX=Math.max(...xs),maxY=Math.max(...ys);
  init=Math.min((W-8)/(maxX-minX),(H-14)/(maxY-minY));
  baseX=(maxX+minX)/2;baseY=(maxY+minY)/2;
  geom=group.polys.map((idx,i)=>{
   let x=0,y=0,z=0,points=idx.map(id=>{const p=pts[id];x+=p[0];y+=p[1];z+=p[2];return p});
   return {i,x:x/idx.length,y:y/idx.length,z:z/idx.length,points}
  });
  sorted=wall?geom.slice().sort((a,b)=>b.z-a.z):geom;
  scale=1;dx=0;dy=0;display()
 }
 let request=0;
 function redraw(){if(!request)request=requestAnimationFrame(()=>{request=0;paint()})}
 function display(){
  rows();let n=0;
  for(let m of example.map)if(m[which]>=0)n++;
  $('#count').textContent=number(n)+' КЭ';
  canvas.setAttribute('aria-label',example.files[which]+' · '+number(n)+' КЭ. Стрелки перемещают выбор, плюс и минус меняют масштаб.');
  paint()
 }
 function paint(){
  if(ui||!group)return;
  const s=scale*init,ox=W/2+dx-baseX*s,oy=H/2+dy-baseY*s;
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,W,H);
  
  for(let g of sorted){
   const k=example.map[g.i][which];if(k===-1)continue;
   const X=g.x*s+ox,Y=g.y*s+oy;
   if(X<-80*scale||Y<-80*scale||X>W+80*scale||Y>H+80*scale)continue;
   ctx.beginPath();
   for(let p of g.points)ctx.lineTo(p[0]*s+ox,p[1]*s+oy);
   ctx.closePath();ctx.fillStyle=example.colors[k];ctx.fill();
   ctx.lineWidth=.54;ctx.strokeStyle='rgba(20,36,54,.26)';ctx.stroke()
  }
  const p=geom[selected],x=ox+p.x*s,y=oy+p.y*s;
  cursor.hidden=x<14||x>W-14||y<14||y>H-14;
  cursor.style.left=x+'px';cursor.style.top=y+'px';
  fit.textContent=Math.round(scale*100)+'%';$('#minus').disabled=scale<=1;$('#plus').disabled=scale>=10
 }
 function select(id){
  selected=id;rows();redraw();
  $('#selection').textContent='Элемент '+(id+1)+'. '+Array.from(files.children,b=>b.textContent).join('. ');
 }
 function at(x,y){
  const u=(x-W/2-dx)/(scale*init)+baseX,v=(y-H/2-dy)/(scale*init)+baseY;
  let closest=-1,distance=(9/(scale*init))**2;
  for(let k=sorted.length-1;k>=0;k--){
   const g=sorted[k];if(example.map[g.i][which]<0)continue;
   const q=g.points;let inside=false;
   for(let a=0,b=q.length-1;a<q.length;b=a++){
    const [x1,y1]=q[a],[x2,y2]=q[b];
    if((y1>v)!==(y2>v)&&u<(x2-x1)*(v-y1)/(y2-y1)+x1)inside=!inside
   }
   if(inside){select(g.i);return}
   const d=(g.x-u)**2+(g.y-v)**2;if(d<distance){distance=d;closest=g.i}
  }
  if(closest!==-1)select(closest)
 }
 function pan(x,y){
  const a=(scale-1)*W*.5,b=(scale-1)*H*.5;
  dx=Math.max(-a,Math.min(a,x));dy=Math.max(-b,Math.min(b,y));redraw()
 }
 function zoom(k,x,y){
  const p=geom[selected];
  if(x===undefined){x=(p.x-baseX)*init*scale+W/2+dx;y=(p.y-baseY)*init*scale+H/2+dy;if(x<0||x>W||y<0||y>H){x=W/2;y=H/2}}
  const old=scale;scale=Math.max(1,Math.min(10,scale*k));
  pan((dx+W/2-x)*scale/old+x-W/2,(dy+H/2-y)*scale/old+y-H/2)
 }
 $('#plus').onclick=()=>zoom(1.55);$('#minus').onclick=()=>zoom(1/1.55);fit.onclick=()=>zoom(0);
 $('#rotate').onclick=()=>{angle=(angle+1)%4;layout()};
 canvas.onwheel=e=>{if(!e.deltaY||e.ctrlKey||(scale===1&&document.documentElement.scrollHeight>innerHeight+2&&!canvas.matches(':focus')))return;e.preventDefault();zoom(e.deltaY<0?1.18:1/1.18,e.offsetX,e.offsetY)};
 let press;
 canvas.onpointerdown=e=>{if(!e.isPrimary)return;canvas.setPointerCapture(e.pointerId);press={x:e.offsetX,y:e.offsetY,dx,dy,moved:false}};
 canvas.onpointermove=e=>{if(!e.isPrimary||!press)return;let x=e.offsetX-press.x,y=e.offsetY-press.y;if(Math.abs(x)+Math.abs(y)>5)press.moved=true;if(press.moved)pan(press.dx+x,press.dy+y)};
 canvas.onpointerup=e=>{if(!e.isPrimary)return;if(press&&!press.moved)at(e.offsetX,e.offsetY);press=null};
 canvas.onpointercancel=()=>press=null;
 canvas.onkeydown=e=>{
  if(e.key==='+'||e.key==='=')zoom(1.55);
  if(e.key==='-')zoom(1/1.55);
  if(e.key==='0')zoom(0);
  if(e.key.startsWith('Arrow')){
   e.preventDefault();let p=geom[selected],best=1e13,id=selected;
   for(let q of geom){if(example.map[q.i][which]<0)continue;
    let x=q.x-p.x,y=q.y-p.y;let a=({ArrowLeft:-x,ArrowRight:x,ArrowDown:y,ArrowUp:-y})[e.key];if(a<=1)continue;
    let d=4*(x*x+y*y)-3*a*a;if(d<best){best=d;id=q.i}}
   select(id)
  }
 };
 $('#ui').onclick=()=>location.hash='interface';
 $('#slab').onclick=()=>location.hash='slabs';$('#wall').onclick=()=>location.hash='walls';
 window.addEventListener('hashchange',pickMode);
 pickMode();new ResizeObserver(layout).observe(canvas);
 try{
  const response=await fetch('examples.json');
  if(!response.ok)throw Error(response.status);
  const result=await response.json();
  if(!Array.isArray(result)||result.length!==2||result.some(g=>!g.pts||!g.polys||!g.examples))throw Error('examples');
  all=result;
 }catch(error){loadError=true}
 if(!ui)pickMode();
})().catch(err=>{$('#status').hidden=false;$('#status').textContent='Не удалось открыть пример. Обновите страницу.';console.error(err)})

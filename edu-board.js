// Whiteboard overlay for education pages: draw over the page, clear, close.
(function(){
var L={zh:{eraser:'🧽 橡皮',undo:'↩️ 撤销',clear:'🗑 清空',close:'✕ 关闭',board:'白板'},
en:{eraser:'🧽 Eraser',undo:'↩️ Undo',clear:'🗑 Clear',close:'✕ Close',board:'Whiteboard'},
fr:{eraser:'🧽 Efface',undo:'↩️ Annuler',clear:'🗑 Effacer tout',close:'✕ Fermer',board:'Tableau blanc'}};
function lang(){try{var f=document.getElementById('langFr'),e=document.getElementById('langEn');
if(f&&f.className.indexOf('on')>=0)return 'fr';if(e&&e.className.indexOf('on')>=0)return 'en';
if(localStorage.getItem('eduLang')==='fr')return 'fr';
var l=localStorage.getItem('mtlToolsLang');return l==='en'?'en':'zh';}catch(e){return 'zh';}}
var labelBtns={};
function applyLabels(){var t=L[lang()];for(var k in labelBtns)labelBtns[k].textContent=t[k];
btn.title=t.board;btn.setAttribute('aria-label',t.board);}
var btn=document.createElement('button');
btn.id='boardBtn';btn.textContent='✏️';
btn.style.cssText='position:fixed;right:16px;bottom:16px;z-index:9998;width:54px;height:54px;border-radius:50%;border:1px solid rgba(94,234,212,.5);background:rgba(15,118,110,.92);color:#fff;font-size:24px;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.4)';
document.body.appendChild(btn);
var wrap=null,cv=null,ctx=null,drawing=false,color='#fbbf24',last=null,erasing=false,undoStack=[];
function open(){
 if(wrap){wrap.style.display='block';applyLabels();resize();return;}
 wrap=document.createElement('div');
 wrap.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(8,15,26,.55)';
 cv=document.createElement('canvas');
 cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;touch-action:none';
 wrap.appendChild(cv);
 var bar=document.createElement('div');
 bar.style.cssText='position:absolute;top:12px;right:12px;display:flex;gap:8px;align-items:center;background:rgba(13,27,42,.92);border:1px solid rgba(94,234,212,.4);border-radius:14px;padding:8px 10px';
 var colors=['#fbbf24','#f472b6','#5eead4','#ffffff','#111111'];
 colors.forEach(function(c){
  var dot=document.createElement('button');
  dot.style.cssText='width:30px;height:30px;border-radius:50%;border:2px solid '+(c===color?'#fff':'rgba(255,255,255,.3)')+';background:'+c+';cursor:pointer;padding:0';
  dot.onclick=function(){color=c;erasing=false;if(eraserBtn)eraserBtn.style.background='#334155';bar.querySelectorAll('button').forEach(function(b){b.style.borderColor='rgba(255,255,255,.3)';});dot.style.borderColor='#fff';};
  bar.appendChild(dot);});
 function mkBtn(key,fn){var b=document.createElement('button');labelBtns[key]=b;
  b.style.cssText='border:0;border-radius:9px;padding:8px 12px;font-size:15px;background:#334155;color:#fff;cursor:pointer';
  b.onclick=fn;bar.appendChild(b);return b;}
 var eraserBtn=mkBtn('eraser',function(){erasing=!erasing;eraserBtn.style.background=erasing?'#0f766e':'#334155';});
 mkBtn('undo',function(){var img=undoStack.pop();if(img){ctx.clearRect(0,0,cv.width,cv.height);ctx.drawImage(img,0,0);}});
 mkBtn('clear',function(){pushUndo();ctx.clearRect(0,0,cv.width,cv.height);});
 mkBtn('close',function(){wrap.style.display='none';});
 applyLabels();
 wrap.appendChild(bar);
 document.body.appendChild(wrap);
 ctx=cv.getContext('2d');
 resize();
 function pushUndo(){if(!cv||cv.width===0)return;var img=document.createElement('canvas');img.width=cv.width;img.height=cv.height;img.getContext('2d').drawImage(cv,0,0);undoStack.push(img);if(undoStack.length>20)undoStack.shift();}
 function pos(e){var r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*(cv.width/r.width),y:(e.clientY-r.top)*(cv.height/r.height)};}
 cv.addEventListener('pointerdown',function(e){pushUndo();drawing=true;last=pos(e);ctx.globalCompositeOperation=erasing?'destination-out':'source-over';ctx.fillStyle=color;ctx.beginPath();ctx.arc(last.x,last.y,(erasing?14:2)*(devicePixelRatio||1),0,7);ctx.fill();cv.setPointerCapture(e.pointerId);e.preventDefault();});
 cv.addEventListener('pointermove',function(e){if(!drawing)return;var p=pos(e);
  ctx.globalCompositeOperation=erasing?'destination-out':'source-over';
  ctx.strokeStyle=color;ctx.lineWidth=(erasing?28:4)*(devicePixelRatio||1);ctx.lineCap='round';ctx.lineJoin='round';
  ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(p.x,p.y);ctx.stroke();last=p;e.preventDefault();});
 ['pointerup','pointercancel'].forEach(function(ev){cv.addEventListener(ev,function(){drawing=false;});});
}
function resize(){if(!cv)return;var img=null;
 if(cv.width>0){img=document.createElement('canvas');img.width=cv.width;img.height=cv.height;img.getContext('2d').drawImage(cv,0,0);}
 cv.width=innerWidth*(devicePixelRatio||1);cv.height=innerHeight*(devicePixelRatio||1);
 if(img)ctx.drawImage(img,0,0);}
window.addEventListener('resize',function(){if(wrap&&wrap.style.display!=='none')resize();});
btn.onclick=open;
applyLabels();
document.addEventListener('click',function(e){var id=e.target&&e.target.id;
if(id==='langZh'||id==='langEn'||id==='langFr')setTimeout(applyLabels,0);});
window.addEventListener('storage',function(e){if(e.key==='mtlToolsLang'||e.key==='eduLang')applyLabels();});
})();

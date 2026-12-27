/* Offline, sentence-aware pinyin for the dialogue readers. */
(()=>{
 if(!window.pinyinPro)return;
 pinyinPro.customPinyin({'说得':'shuō de','小丽':'xiǎo lì','小刚':'xiǎo gāng','马可':'mǎ kě','周明':'zhōu míng'});
 const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('zh-Hans',{granularity:'word'}):null;
 const tooltip=document.createElement('div');tooltip.id='dialogue-pinyin-tooltip';tooltip.className='pinyin-tooltip';tooltip.setAttribute('role','tooltip');tooltip.lang='zh-Latn';tooltip.hidden=true;document.body.append(tooltip);
 let active=null;
 function hide(){if(active)active.removeAttribute('aria-describedby');active=null;tooltip.hidden=true;}
 function show(word){
  if(only)return;
  if(!word||!word.isConnected)return;hide();active=word;tooltip.textContent=word.dataset.pinyin;tooltip.hidden=false;word.setAttribute('aria-describedby',tooltip.id);
  const r=word.getBoundingClientRect(),t=tooltip.getBoundingClientRect();
  const left=Math.max(8,Math.min(innerWidth-t.width-8,r.left+r.width/2-t.width/2));
  const top=r.top-t.height-8>=8?r.top-t.height-8:Math.min(innerHeight-t.height-8,r.bottom+8);
  tooltip.style.left=left+'px';tooltip.style.top=Math.max(8,top)+'px';
 }
 function annotate(node){
  const text=node.textContent;if(!/\p{Script=Han}/u.test(text))return;
  const readings=new Map();let offset=0;
  for(const token of pinyinPro.pinyin(text,{type:'all',toneType:'symbol',toneSandhi:{yi:true,bu:true,thirdTone:false}})){
   if(token.isZh)readings.set(offset,token.pinyin);offset+=token.origin.length;
  }
  const segments=[];let start=0;
  // Keep recurring character names together even beside comparison words.
  const names=/小丽|小刚|小明|马可|周太太|张太太|周明|李小美|李静|大山/g;
  function split(part,base){if(segmenter){for(const entry of segmenter.segment(part))segments.push({segment:entry.segment,index:base+entry.index});}else{let at=base;for(const char of part){segments.push({segment:char,index:at});at+=char.length;}}}
  for(const match of text.matchAll(names)){split(text.slice(start,match.index),start);segments.push({segment:match[0],index:match.index});start=match.index+match[0].length;}
  split(text.slice(start),start);
  const fragment=document.createDocumentFragment();
  for(const {segment,index} of segments){
   let pinyin=[],at=index;for(const char of segment){if(readings.has(at))pinyin.push(readings.get(at));at+=char.length;}
   if(!pinyin.length){fragment.append(document.createTextNode(segment));continue;}
   const word=document.createElement('span');word.className='pinyin-word';word.textContent=segment;word.dataset.pinyin=pinyin.join(' ');word.tabIndex=0;word.setAttribute('aria-label',segment+' · '+word.dataset.pinyin);fragment.append(word);
  }
  node.replaceWith(fragment);
 }
 for(const element of document.querySelectorAll('.turn > span, section > h2, article > h3, .chapter-card h3, .dialogue-card h3')){
  const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);nodes.forEach(annotate);
 }
 function annotateFolio(){for(const el of document.querySelectorAll('.folio-title,.folio-subtitle')){const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),nodes=[];while(walker.nextNode()){if(!walker.currentNode.parentElement.closest('.pinyin-word'))nodes.push(walker.currentNode);}nodes.forEach(annotate);}}
 annotateFolio();window.addEventListener('readerroutechange',()=>{hide();annotateFolio();});
 let only=false;
 try{only=localStorage.getItem('dialogue-only')==='true'}catch{}
 const originals=new WeakMap();
 const controls=[];
 function display(){
  hide();
  document.body.classList.toggle('phonetic',only);
  for(const button of controls)button.setAttribute('aria-pressed',String(only));
  for(const word of document.querySelectorAll('article .pinyin-word,.folio-title .pinyin-word,.folio-subtitle .pinyin-word')){
   if(!originals.has(word))originals.set(word,word.textContent);
   const hanzi=originals.get(word);
   const space=word.previousSibling?.classList?.contains('pinyin-word')?' ':'';
   word.textContent=only?space+word.dataset.pinyin:hanzi;
   word.tabIndex=only?-1:0;
   word.setAttribute('aria-label',only?word.dataset.pinyin:hanzi+' · '+word.dataset.pinyin);
  }
 }
 for(const label of document.querySelectorAll('.dialogue-number')){
  const button=document.createElement('button');
  button.type='button';button.textContent='Pinyin only';button.className='only-toggle';
  button.onclick=()=>{only=!only;try{localStorage.setItem('dialogue-only',only)}catch{}display()};
  label.append(button);controls.push(button);
 }
 const style=document.createElement('style');
 style.textContent=`.only-toggle{margin-left:16px;border:1px solid currentColor;background:transparent;color:inherit;border-radius:20px;padding:5px 12px;font:500 13px system-ui;cursor:pointer}
 .only-toggle[aria-pressed=true]{background:#235e51;color:white}
 body.phonetic article .turn{grid-template-columns:5em minmax(0,1fr)}
 body.phonetic article .pinyin-word{font-family:Georgia,serif;cursor:text;overflow-wrap:anywhere;white-space:normal}
 body.phonetic article .speaker{width:auto;white-space:normal}`;
 document.head.append(style);display();
 window.addEventListener('readerroutechange',display);
 function wordAt(target){return target instanceof Element?target.closest('.pinyin-word'):null;}
 document.addEventListener('pointerover',event=>{const word=wordAt(event.target);if(word&&word!==active)show(word);});
 document.addEventListener('pointerout',event=>{const word=wordAt(event.target);if(word&&word===active&&!word.contains(event.relatedTarget)&&document.activeElement!==word)hide();});
 document.addEventListener('focusin',event=>{const word=wordAt(event.target);if(word)show(word);});
 document.addEventListener('focusout',event=>{if(wordAt(event.target)===active)hide();});
 document.addEventListener('click',event=>{const word=wordAt(event.target);if(word)show(word);else hide();});
 document.addEventListener('keydown',event=>{if(event.key==='Escape')hide();});
 window.addEventListener('scroll',hide,true);window.addEventListener('resize',hide);window.addEventListener('hashchange',hide);
})();

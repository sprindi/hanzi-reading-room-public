'use strict';
const $=s=>document.querySelector(s), stories=window.STORIES;
pinyinPro.customPinyin({'头发':'tóu fa','数了一遍':'shǔ le yí biàn','数数':'shǔ shù','数起来':'shǔ qǐ lái','数什么':'shǔ shén me','还会':'hái huì','还有':'hái yǒu','还是':'hái shi','还在':'hái zài','还没有':'hái méi yǒu','还要':'hái yào','长出来':'zhǎng chū lái','还会长的':'hái huì zhǎng de','长着':'zhǎng zhe','长得':'zhǎng de','德拉':'dé lā','吉姆':'jí mǔ','乔安西':'qiáo ān xī','贝尔曼':'bèi ěr màn'});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const readSetting=(k,d)=>{try{return localStorage.getItem(k)||d}catch{return d}},writeSetting=(k,v)=>{try{localStorage.setItem(k,String(v))}catch{}};
let showPinyin=readSetting('hanzi-story-pinyin','true');
let current=null,book=null,pages=[],pageIndex=0,columns=1,building=false,fontSize=Number(readSetting('hanzi-story-size','24')),forceSingle=readSetting('hanzi-story-single','false')==='true';
fontSize=Number.isFinite(fontSize)?Math.min(32,Math.max(20,fontSize)):24;
const drawings={rain:'<path d="M24 76 Q90 -13 156 76 Z M90 42v79q0 24-20 13"/><path d="m32 12-9 16m41-26-9 16m73-6-9 16m39-4-9 16M39 98l-9 16m113-23-9 16"/>',bus:'<rect x="24" y="33" width="132" height="79" rx="10"/><path d="M25 74h130M42 34v40m37-40v40m37-40v40M34 95h15m80 0h15M51 116v14m78-14v14M20 132h140"/><circle cx="53" cy="111" r="8"/><circle cx="128" cy="111" r="8"/>',window:'<path d="M41 132V21h98v111M90 22v108M42 70h96M25 132h130M52 108l15-18 13 18M101 111V92h24v19"/><path d="M54 10h72M57 121h20m24 0h24"/>'};
function setTheme(dark){document.documentElement.dataset.theme=dark?'dark':'light';writeSetting('hanzi-theme',dark?'dark':'light');$('#theme-toggle').setAttribute('aria-pressed',String(dark));$('#theme-toggle').setAttribute('aria-label',dark?'Turn on day mode':'Turn on night mode');$('.theme-label').textContent=dark?'Day mode':'Night mode';$('.theme-icon').textContent=dark?'☀':'☾';}
setTheme(document.documentElement.dataset.theme==='dark');$('#theme-toggle').onclick=()=>setTheme(document.documentElement.dataset.theme!=='dark');
let importTarget=null;
for(const s of stories){if(!s.paragraphs.length){try{const saved=JSON.parse(readSetting('hanzi-story-text-'+s.id,'null'));if(saved&&Array.isArray(saved.paragraphs)&&saved.paragraphs.every(p=>typeof p==='string')){s.paragraphs=saved.paragraphs;s.characters=s.paragraphs.join('').match(/\p{Script=Han}/gu)?.length||0;s.imported=true;}}catch{}}}
drawings.gift='<path d="M28 66h124v65H28zM22 47h136v20H22zM90 47v84M89 46C45 47 45 10 63 16c20 7 26 30 26 30Zm2 0c44 1 44-36 26-30-20 7-26 30-26 30Z"/>';
drawings.leaf='<path d="M44 131C34 62 76 22 148 15c-1 71-37 111-104 116Zm0 0 79-90M67 106l-4-30m25 8 30 3M90 81l-2-28"/>';
function renderLibrary(){
 const ready=stories.filter(s=>s.paragraphs.length);
 $('#books').innerHTML=ready.map((s,i)=>`<article class="book-card"><button class="cover-button" data-story="${s.id}" aria-label="Read ${esc(s.title)}"><div class="book-cover cover-${s.color}"><div class="cover-top"><span>${esc(s.author||'字里行间')}</span><span>0${i+1}</span></div><div class="cover-title" lang="zh-Hans">${esc(s.title)}<span class="cover-english" lang="en">${esc(s.english)}</span></div><svg class="cover-art" viewBox="0 0 180 150" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.2">${drawings[s.motif]}</svg><div class="cover-bottom"><span>${s.imported?'YOUR EDITION':'经典故事 · 中文改写'}</span><span>HSK 3</span></div></div></button><div class="book-meta"><span>${s.imported?'Your imported text':'O. Henry · Retelling'}</span><span>${s.characters} characters</span></div><h3 lang="zh-Hans">${esc(s.title)}</h3><p class="book-blurb" lang="zh-Hans">${esc(s.blurb)}</p><button class="read-link" data-story="${s.id}">Read story</button><p class="edition-label">${esc(s.imported?s.edition:s.editionNote)}</p></article>`).join('');
 $('#source-books').innerHTML=stories.filter(s=>!s.sourceLabel).map(s=>`<article class="source-card"><span class="source-badge">${s.imported?'YOUR TEXT ADDED':'SOURCE ENTRY · TEXT NOT INCLUDED'}</span><h3 lang="zh-Hans">${esc(s.title)}</h3><p class="source-english">${esc(s.english)}</p><p>${esc(s.blurb)}</p><small>${esc(s.edition)}</small><div class="source-actions"><a href="${esc(s.source)}" target="_blank" rel="noopener">View book</a><button data-import="${s.id}">${s.imported?'Replace text':'Add your text'}</button>${s.imported?`<button class="remove-import" data-remove="${s.id}">Remove imported text</button>`:''}</div></article>`).join('');
 $('#contents').innerHTML=(current?`<div class="book-toc"><span>${esc(current.title)}</span>${(current.chapters||[]).map((c,i)=>`<button data-chapter="${i}" lang="zh-Hans">${i+1} · ${esc(c.title)}</button>`).join('')}<a href="${esc(current.source)}" target="_blank" rel="noopener">${esc(current.sourceLabel||'View source book')}</a><p>${esc(current.editionNote||'Your imported edition. Pinyin is generated locally.')}</p></div>`:'')+'<div class="contents-books">'+ready.map(s=>`<button data-story="${s.id}" lang="zh-Hans">${esc(s.title)}</button>`).join('')+'</div>';
 document.querySelectorAll('[data-story]').forEach(b=>b.onclick=()=>{if(location.hash==='#story-'+b.dataset.story){panelsClose();return;}location.hash='story-'+b.dataset.story;});
 document.querySelectorAll('[data-import]').forEach(b=>b.onclick=()=>openImport(stories.find(s=>s.id===b.dataset.import)));
 document.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{const story=stories.find(s=>s.id===b.dataset.remove);try{localStorage.removeItem('hanzi-story-text-'+story.id);localStorage.removeItem('hanzi-story-bookmark-'+story.id);}catch{}story.paragraphs=[];story.characters=0;story.imported=false;renderLibrary();});
 document.querySelectorAll('[data-chapter]').forEach(b=>b.onclick=()=>{const c=current.chapters[Number(b.dataset.chapter)],offset=current.paragraphs.slice(0,c.paragraph).reduce((n,p)=>n+[...p].length,0);layout({kind:'text',offset});panelsClose();});
}
function openImport(s){importTarget=s;$('#import-title').textContent=s.title+' · Add your text';$('#import-text').value=s.imported?s.paragraphs.join('\n\n'):'';$('#import-status').textContent='';$('#import-file').value='';$('#import-dialog').showModal();}
$('#close-import').onclick=()=>$('#import-dialog').close();
$('#import-file').onchange=async e=>{const file=e.target.files[0];if(!file)return;if(file.size>1000000){$('#import-status').textContent='Choose a text file under 1 MB.';return;}$('#import-text').value=await file.text();};
$('#import-form').onsubmit=e=>{e.preventDefault();const text=$('#import-text').value.trim();if(text.length>200000||!(text.match(/\p{Script=Han}/gu)?.length>=30)){$('#import-status').textContent='Please add Chinese text, up to 200,000 characters.';return;}
 const paragraphs=text.split(/\r?\n+/).map(p=>p.trim()).filter(Boolean);try{localStorage.setItem('hanzi-story-text-'+importTarget.id,JSON.stringify({paragraphs}));}catch{$('#import-status').textContent='Could not save this text. Browser storage may be full.';return;}
 importTarget.paragraphs=paragraphs;importTarget.characters=text.match(/\p{Script=Han}/gu).length;importTarget.imported=true;$('#import-dialog').close();renderLibrary();const hash='#story-'+importTarget.id;if(location.hash===hash)route();else location.hash=hash;};
renderLibrary();
function panelsClose(){for(const id of ['settings','contents']){$('#'+id).hidden=true;$('#'+id+'-toggle').setAttribute('aria-expanded','false')}}
for(const id of ['settings','contents'])$('#'+id+'-toggle').onclick=()=>{const show=$('#'+id).hidden;panelsClose();$('#'+id).hidden=!show;$('#'+id+'-toggle').setAttribute('aria-expanded',String(show));};
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
let soundOn=readSetting('hanzi-story-sound','true')==='true',lastSound=0;
const sound=$('#paper-sound');let volume=Number(readSetting('hanzi-story-volume','30'));volume=Number.isFinite(volume)?Math.max(0,Math.min(100,volume)):30;sound.volume=volume/100;$('#sound-volume').value=volume;$('#sound-volume').oninput=e=>{sound.volume=Number(e.target.value)/100;writeSetting('hanzi-story-volume',e.target.value)};
function soundUI(){$('#sound-toggle').textContent=soundOn?'Sound on':'Sound off';$('#sound-toggle').setAttribute('aria-pressed',String(soundOn));}
soundUI();$('#sound-toggle').onclick=()=>{soundOn=!soundOn;writeSetting('hanzi-story-sound',soundOn);if(!soundOn)sound.pause();soundUI()};
function rustle(){if(!soundOn||building||Date.now()-lastSound<250)return;lastSound=Date.now();sound.pause();sound.currentTime=0;sound.playbackRate=.97+Math.random()*.07;const promise=sound.play();if(promise)promise.catch(()=>{});}
function currentAnchor(){const p=pages[pageIndex];return p?{kind:p.kind,offset:p.start}: {kind:'cover',offset:0};}
function savePosition(){if(current)writeSetting('hanzi-story-bookmark-'+current.id,JSON.stringify(currentAnchor()));}
function destroyBook(){if(book){book.destroy();book=null;}$('#book-shell').innerHTML='<div id="flip-book"></div>';}
function route(){closeWord();const id=location.hash.replace('#story-',''),s=stories.find(x=>x.id===id);panelsClose();if(current)savePosition();building=true;destroyBook();if(!s||!s.paragraphs.length){current=null;$('#reader').hidden=true;$('#library').hidden=false;document.title='故事 · The Story Library';building=false;renderLibrary();if(s)openImport(s);return}
current=s;renderLibrary();$('#library').hidden=true;$('#reader').hidden=false;document.title=s.title+' · 字里行间';$('#toolbar-title').textContent=s.title;let anchor={kind:'cover',offset:0};try{const saved=JSON.parse(readSetting('hanzi-story-bookmark-'+id,'null'));if(saved&&['cover','title','text','endpaper','back'].includes(saved.kind)&&Number.isFinite(saved.offset))anchor=saved;}catch{}
pageIndex=0;pages=[];layout(anchor);window.scrollTo(0,0);}
const dictionary=window.HANZI_DICTIONARY||{};
const storyNames={'德拉':'Della, a character in this story','吉姆':'Jim, a character in this story','乔安西':'Johnsy, a character in this story','苏':'Sue, a character in this story','贝尔曼':'Behrman, a character in this story'};
const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('zh-Hans',{granularity:'word'}):null;
const annotationCache=new Map();
function annotateParagraph(text){
 if(annotationCache.has(text))return annotationCache.get(text);
 const tokens=pinyinPro.pinyin(text,{type:'all',toneType:'symbol',toneSandhi:{yi:true,bu:true,thirdTone:false}}).map(t=>({char:t.origin,py:t.isZh?t.pinyin:''}));
 const initial=segmenter?[...segmenter.segment(text)].map(x=>x.segment):[...text],chunks=[];
 for(let i=0;i<initial.length;i++){let best=initial[i],end=i,candidate='';for(let j=i;j<Math.min(initial.length,i+8);j++){if(!/^\p{Script=Han}+$/u.test(initial[j]))break;candidate+=initial[j];if(candidate.length>12)break;if(storyNames[candidate]||dictionary[candidate]){best=candidate;end=j;}}chunks.push(best);i=end;}
 let offset=0;
 for(const chunk of chunks){let pos=0;while(pos<chunk.length){let word='';
 for(let len=Math.min(12,chunk.length-pos);len>0;len--){const candidate=chunk.slice(pos,pos+len);if(storyNames[candidate]||dictionary[candidate]){word=candidate;break;}}
 if(!word)word=chunk[pos];
 const count=[...word].length,part=tokens.slice(offset,offset+count),py=part.map(t=>t.py).filter(Boolean).join(' ');
 part.forEach((t,i)=>{if(t.py){t.word=word;t.wordPinyin=py;t.wordFirst=i===0;}});offset+=count;pos+=word.length;
 }}annotationCache.set(text,tokens);return tokens;
}
function tokenHTML(tokens){
 const raw=t=>t.py?`<ruby data-word="${esc(t.word||t.char)}" data-pinyin="${esc(t.wordPinyin||t.py)}"${t.wordFirst?` tabindex="0" role="button" aria-label="Meaning of ${esc(t.word)}"`:""}><span data-char="${esc(t.char)}">${esc(t.char)}</span><rt>${esc(t.py)}</rt></ruby>`:`<span class="plain-char" data-char="${esc(t.char)}">${esc(t.char)}</span>`;
 const units=[];let prefix='';
 for(const t of tokens){if(/^[“（《「『【]$/u.test(t.char)){prefix+=raw(t);}else if(/^[，。！？；：、）》」』】…]$/u.test(t.char)&&units.length){units[units.length-1]+=prefix+raw(t);prefix='';}else{units.push(prefix+raw(t));prefix='';}}
 if(prefix){if(units.length)units[units.length-1]+=prefix;else units.push(prefix);}
 return units.map(u=>`<span class="reading-unit">${u}</span>`).join('');}
function makeTextPages(w,h){const measure=document.createElement('div');measure.className='paper-body page-measure';measure.lang='zh-Hans';measure.dataset.pinyin=String(showPinyin);measure.style.cssText=`position:fixed;left:-10000px;top:0;visibility:hidden;width:${w-64}px;height:${h-110}px;font-size:${fontSize}px;overflow:hidden`;document.body.appendChild(measure);const result=[];let position=0,segments=[],start=0;
const fits=()=>measure.scrollHeight<=measure.clientHeight+1;
function flush(){if(!segments.length)return;result.push({kind:'text',start,end:position,html:segments.join('')});segments=[];start=position;measure.innerHTML='';}
for(const original of current.paragraphs){let remaining=annotateParagraph(original),continuation=false;while(remaining.length){const p=document.createElement('p');p.dataset.context=original;if(continuation)p.className='continuation';p.innerHTML=tokenHTML(remaining);measure.appendChild(p);if(fits()){segments.push(p.outerHTML);position+=remaining.length;remaining=[];continue;}
let low=0,high=remaining.length;while(low<high){const mid=Math.ceil((low+high)/2);p.innerHTML=tokenHTML(remaining.slice(0,mid));if(fits())low=mid;else high=mid-1;}
while(low>0&&(/[，。！？；：、）》」』】…]/u.test(remaining[low]?.char||'')||/[“（《「『【]/u.test(remaining[low-1]?.char||'')))low--;
if(low<2){p.remove();if(segments.length){flush();continue;}measure.remove();throw new Error('Reading area is too small for the selected text size.');}
p.innerHTML=tokenHTML(remaining.slice(0,low));segments.push(p.outerHTML);position+=low;remaining=remaining.slice(low);continuation=true;flush();}}
flush();measure.remove();return result;}
function layout(anchor=currentAnchor()){closeWord();if(!current)return;building=true;$('#pinyin-toggle').value=showPinyin;destroyBook();const stage=$('#book-stage');columns=forceSingle||window.innerWidth<1000?1:2;$('#reader').classList.toggle('single',columns===1);const avail=Math.max(250,stage.clientWidth-30);const w=Math.floor(Math.min(columns===2?490:590,avail/columns));const h=Math.round(Math.max(410,Math.min(720,window.innerHeight-270)));$('#book-shell').style.setProperty('--book-width',w*columns+'px');$('#book-shell').style.setProperty('--book-height',h+'px');$('#book-shell').dataset.cover=current.color;
const textPages=makeTextPages(w,h);const totalChars=current.paragraphs.reduce((n,p)=>n+[...p].length,0);
pages=[{kind:'cover',start:0},{kind:'title',start:0},...textPages];if(pages.length%2===0)pages.push({kind:'endpaper',start:totalChars});pages.push({kind:'back',start:totalChars});
const coverHTML=(back=false)=>`<div class="physical-cover cover-${current.color}"><div class="cover-border"><div class="physical-imprint">字里行间 · 中文短篇</div>${back?`<div class="back-cover-quote" lang="zh-Hans">${esc(current.blurb)}</div>`:`<h1 lang="zh-Hans">${esc(current.title)}</h1><p class="cover-subtitle">${esc(current.english)}</p><svg viewBox="0 0 180 150" class="physical-cover-art" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1">${drawings[current.motif]}</svg>`}<div class="cover-edition">${back?'THE STORY LIBRARY':'HSK 3 · '+(current.imported?'YOUR EDITION':'O. HENRY · RETELLING')}</div></div></div>`;
$('#flip-book').innerHTML=pages.map((p,i)=>{if(p.kind==='cover'||p.kind==='back')return `<div class="book-page hard-cover" data-density="hard" data-kind="${p.kind}" aria-label="${p.kind==='cover'?'Front':'Back'} cover">${coverHTML(p.kind==='back')}</div>`;
const body=p.kind==='text'?p.html:p.kind==='title'?`<div class="title-leaf"><p>字里行间 · 故事</p><h1>${esc(current.title)}</h1><em lang="en">${esc(current.english)}</em><div class="title-rule"></div><p class="title-blurb">${esc(current.blurb)}</p><small lang="en">HSK 3 practice · ${current.characters} Chinese characters</small><span class="title-credit">${esc(current.author||'')}<br>${current.imported?'Your imported edition':'Simplified Chinese retelling'}</span></div>`:'<div class="end-leaf"><span>完</span><p>谢谢阅读</p></div>';
return `<div class="book-page paper-page" data-kind="${p.kind}"><div class="page-running"><span>${esc(current.title)}</span><span>字里行间</span></div><div class="paper-body" data-pinyin="${showPinyin}" lang="zh-Hans" style="font-size:${fontSize}px">${body}</div><span class="page-folio">${String(i).padStart(2,'0')}</span></div>`}).join('');
let target=0;if(anchor.kind==='text'){target=pages.findIndex(p=>p.kind==='text'&&p.end>anchor.offset);if(target<0)target=pages.findLastIndex(p=>p.kind==='text');}else{target=Math.max(0,pages.findIndex(p=>p.kind===anchor.kind));}
book=new St.PageFlip($('#flip-book'),{width:w,height:h,size:'fixed',showCover:true,usePortrait:columns===1,autoSize:true,drawShadow:true,maxShadowOpacity:.34,flippingTime:reducedMotion.matches?160:820,mobileScrollSupport:true,showPageCorners:!reducedMotion.matches,disableFlipByClick:true,startPage:target});
book.on('flip',e=>{pageIndex=e.data;if(!building){paint();savePosition();}});book.on('changeState',e=>{if(e.data==='flipping'||e.data==='user_fold'){closeWord();$('#book-shell').classList.remove('is-cover');rustle();}else if(e.data==='read'&&!building){paint();}});book.on('changeOrientation',()=>{if(!building)paint()});book.loadFromHTML(document.querySelectorAll('#flip-book > .book-page'));pageIndex=book.getCurrentPageIndex();building=false;
$('#font-value').textContent=fontSize;$('#single-page').checked=forceSingle;$('#font-smaller').disabled=fontSize<=20;$('#font-larger').disabled=fontSize>=32;paint();savePosition();}
function paint(){if(!book||!current)return;const p=pages[pageIndex],count=pages.length;const cover=p.kind==='cover'||p.kind==='back';$('#book-shell').classList.toggle('is-cover',cover);$('#book-shell').classList.toggle('is-back',p.kind==='back');$('#previous-page').disabled=pageIndex===0;$('#next-page').disabled=pageIndex>=count-1;$('#next-page').textContent=p.kind==='cover'?'Open book':p.kind==='back'?'The end':'Next page';const end=Math.min(count-2,pageIndex+columns-1);$('#page-status').textContent=p.kind==='cover'?'Front cover':p.kind==='back'?'Back cover':columns===2?`Pages ${pageIndex}–${end} of ${count-2}`:`Page ${pageIndex} of ${count-2}`;$('#reading-progress').style.width=(pageIndex/(count-1)*100)+'%';}
function navigate(forward){closeWord();if(!book||book.getState()!=='read')return;if(forward&&pageIndex<pages.length-1)book.flipNext('bottom');else if(!forward&&pageIndex>0)book.flipPrev('bottom');}
$('#pinyin-toggle').onchange=e=>{showPinyin=e.target.value;writeSetting('hanzi-story-pinyin',showPinyin);layout();};
$('#previous-page').onclick=()=>navigate(false);$('#next-page').onclick=()=>navigate(true);$('#back-library').onclick=()=>{location.hash='';};
$('#font-smaller').onclick=()=>{fontSize=Math.max(20,fontSize-2);writeSetting('hanzi-story-size',fontSize);layout()};$('#font-larger').onclick=()=>{fontSize=Math.min(32,fontSize+2);writeSetting('hanzi-story-size',fontSize);layout()};$('#single-page').onchange=e=>{forceSingle=e.target.checked;writeSetting('hanzi-story-single',forceSingle);layout()};
window.addEventListener('keydown',e=>{if(!current||$('#word-popup').matches(':popover-open')||$('#import-dialog').open||/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='ArrowRight'){e.preventDefault();navigate(true)}if(e.key==='ArrowLeft'){e.preventDefault();navigate(false)}if(e.key==='Escape')panelsClose()});
const popup=$('#word-popup');let selectedWord=null,lookupOrigin=null;
function closeWord(){if(popup?.matches(':popover-open'))popup.hidePopover();document.querySelectorAll('.word-selected').forEach(el=>el.classList.remove('word-selected'));}
popup.addEventListener('toggle',e=>{if(e.newState==='closed'){document.querySelectorAll('.word-selected').forEach(el=>el.classList.remove('word-selected'));}});
$('#close-word').onclick=()=>{closeWord();lookupOrigin?.focus({preventScroll:true});};
function saveWordUI(){const saved=selectedWord&&Vocabulary.all().some(x=>x.word===selectedWord.word);$('#save-word').textContent=saved?'Saved to New Words':'Save to New Words';$('#save-word').disabled=!!saved||!selectedWord?.meaning;}
function openWord(el){
 if(!current||!book||book.getState()!=='read')return;closeWord();lookupOrigin=el;
 const word=el.dataset.word,entries=dictionary[word]||[],name=storyNames[word];
 const meanings=name?[name]:[...new Set(entries.flatMap(x=>x[1]))];
 const context=el.closest('p')?.dataset.context||'';const sentence=context.split(/(?<=[。！？])/u).find(s=>s.includes(word))||context;
 selectedWord={word,pinyin:el.dataset.pinyin,meaning:meanings.join('; '),storyId:current.id,storyTitle:current.title,sentence};
 $('#lookup-word').textContent=word;$('#lookup-pinyin').textContent=selectedWord.pinyin;
 $('#lookup-meanings').innerHTML=meanings.length?'<ul>'+meanings.map(m=>'<li>'+esc(m)+'</li>').join('')+'</ul>':'<p>No dictionary entry for this word.</p>';
 $('#lookup-note').textContent=name?'Story name':meanings.length?'Dictionary meanings · choose the sense that fits the sentence.':'This may be a name or an uncommon word.';
 $('#lookup-status').textContent='';saveWordUI();
 el.closest('p')?.querySelectorAll('[data-word]').forEach(x=>{if(x.dataset.word===word)x.classList.add('word-selected')});
 popup.showPopover();
 const rect=el.getBoundingClientRect(),gap=12,vw=document.documentElement.clientWidth,vh=window.innerHeight;
 const below=Math.max(0,vh-rect.bottom-gap-12),above=Math.max(0,rect.top-gap-12);
 const placeBelow=below>=Math.min(400,above),available=placeBelow?below:above;
 popup.style.maxHeight=Math.max(80,Math.min(vh-24,available))+'px';const box=popup.getBoundingClientRect();
 const left=Math.max(12,Math.min(rect.left+rect.width/2-box.width/2,vw-box.width-12));
 const top=placeBelow?rect.bottom+gap:rect.top-box.height-gap;
 popup.style.left=left+'px';popup.style.top=Math.max(12,Math.min(vh-box.height-12,top))+'px';
 $('#close-word').focus({preventScroll:true});
}
$('#save-word').onclick=()=>{if(!selectedWord?.meaning)return;try{Vocabulary.add(selectedWord);saveWordUI();$('#lookup-status').textContent='Saved. Find it on your New Words page.';}catch{$('#lookup-status').textContent='Could not save. Browser storage may be full.';}};
let wordPointer=null;
$('#book-stage').addEventListener('pointerdown',e=>{wordPointer={x:e.clientX,y:e.clientY};});
$('#book-stage').addEventListener('click',e=>{const el=e.target.closest('ruby[data-word]');if(!el||!wordPointer||Math.hypot(e.clientX-wordPointer.x,e.clientY-wordPointer.y)>8)return;e.preventDefault();e.stopPropagation();openWord(el);});
$('#book-stage').addEventListener('keydown',e=>{const el=e.target.closest('ruby[data-word]');if(el&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopPropagation();openWord(el);}});
window.addEventListener('scroll',closeWord,{passive:true});window.addEventListener('storage',saveWordUI);
window.addEventListener('hashchange',route);let resizeTimer;window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>layout(),160)});route();document.fonts.ready.then(()=>{if(current)layout()});

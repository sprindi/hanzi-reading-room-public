(()=>{
 const $=s=>document.querySelector(s),groups=[...document.querySelectorAll('.dialogue-part')],chapters=[...document.querySelectorAll('section[id^="chapter-"]')];
 const level=location.pathname.includes('hsk3')?'HSK 3':'HSK 2',key='hanzi-dialogues-'+level.replace(' ','').toLowerCase();
 const read=k=>{try{return localStorage.getItem(key+k)}catch{return null}},write=(k,v)=>{try{localStorage.setItem(key+k,v)}catch{}};
 let completed=new Set();try{completed=new Set(JSON.parse(read('-read')||'[]'))}catch{}
 let size=Number(read('-size'))||26;size=Math.min(34,Math.max(22,size));
 const titles=new Map(chapters.map(c=>{const h=c.querySelector('h2').cloneNode(true);h.querySelector('small')?.remove();return [c.id,h.textContent.trim()]}));
 const aside=$('aside');aside.innerHTML='<button type="button" class="sidebar-close" aria-label="Close contents">Close</button><div class="sidebar-top"><h2>'+level+' <span>Standard Course</span></h2><p>'+chapters.length+' chapters · '+document.querySelectorAll('article').length+' dialogues</p></div><label class="chapter-search-label" for="chapter-search">Find a chapter</label><input type="search" id="chapter-search" placeholder="Title or chapter number…"><nav aria-label="Course chapters"></nav><p class="search-empty" hidden>No matching chapters.</p><div class="course-progress"><div><span>Chapters read</span><strong id="course-count"></strong></div><progress id="course-progress" max="'+chapters.length+'" value="0"></progress><p>Hover a word for pinyin.</p></div>';
 const nav=$('aside nav'),partLinks=[],chapterLinks=[],dialogues=[],dialogueNames=new Map();const allParts=document.createElement('a');allParts.href='#parts';allParts.className='all-parts-link';allParts.textContent='All parts';nav.before(allParts);
 for(const group of groups){
  const part=Number(group.dataset.part),subset=[...group.querySelectorAll('section')],block=document.createElement('div');block.className='sidebar-part';
  const partLink=document.createElement('a');partLink.className='part-link';partLink.href='#part-'+part;partLink.textContent='PART '+String(part).padStart(2,'0');partLinks.push(partLink);block.append(partLink);
  const picker=document.createElement('div');picker.className='chapter-picker';picker.setAttribute('aria-label','Chapters in Part '+part);
  for(const chapter of subset){
   const number=Number(chapter.id.replace('chapter-','')),index=chapters.indexOf(chapter),title=titles.get(chapter.id),count=chapter.querySelectorAll('article').length;
   const link=document.createElement('a');link.className='sidebar-chapter';link.href='#'+chapter.id;link.dataset.chapter=chapter.id;link.dataset.search=String(number).padStart(2,'0')+' '+number+' '+title;link.innerHTML='<span class="chapter-number">'+String(number).padStart(2,'0')+'</span><span class="sidebar-title"></span><span class="read-check" aria-hidden="true"></span>';link.querySelector('.sidebar-title').textContent=title;chapterLinks.push(link);block.append(link);
   const card=document.createElement('a');card.className='chapter-card';card.href='#'+chapter.id;card.dataset.chapter=chapter.id;
   card.innerHTML='<span class="chapter-card-label">CHAPTER '+String(number).padStart(2,'0')+'</span><h3 lang="zh-Hans"></h3><div class="chapter-card-bottom"><span>'+count+' dialogues</span><span class="card-action">View dialogues</span></div>';card.querySelector('h3').textContent=title;picker.append(card);
   function navigation(){const bar=document.createElement('div');bar.className='chapter-navigation';const back=document.createElement('a');back.href='#part-'+part;back.textContent='Part '+part+' overview';const siblings=document.createElement('div');siblings.className='chapter-siblings';if(index>0){const prev=document.createElement('a');prev.href='#'+chapters[index-1].id;prev.textContent='Previous chapter';siblings.append(prev);}if(index<chapters.length-1){const next=document.createElement('a');next.href='#'+chapters[index+1].id;next.textContent='Next chapter';siblings.append(next);}bar.append(back,siblings);return bar;}
   chapter.prepend(navigation());chapter.append(navigation());
   const dialoguePicker=document.createElement('div');dialoguePicker.className='dialogue-picker';dialoguePicker.setAttribute('aria-label','Dialogues in Chapter '+number);
   const articles=[...chapter.querySelectorAll('article')];
   articles.forEach((a,i)=>{
    a.id='dialogue-'+number+'-'+(i+1);dialogues.push(a);
    const tag=document.createElement('span');tag.className='dialogue-number';tag.textContent='DIALOGUE '+String(i+1).padStart(2,'0');a.prepend(tag);
    const heading=a.querySelector('h3'),name=heading.textContent.replace(/^对话\s*\d+\s*·\s*/,''),card=document.createElement('a');card.className='dialogue-card';card.href='#'+a.id;dialogueNames.set(a.id,name);
    const label=document.createElement('span');label.className='chapter-card-label';label.textContent='DIALOGUE '+String(i+1).padStart(2,'0');const title=document.createElement('h3');title.lang='zh-Hans';title.textContent=name;const meta=document.createElement('span');meta.className='dialogue-card-meta';meta.textContent=a.querySelectorAll('.turn').length+' turns';card.append(label,title,meta);dialoguePicker.append(card);
    function dialogueNavigation(){const bar=document.createElement('div');bar.className='dialogue-navigation';const back=document.createElement('a');back.href='#'+chapter.id;back.textContent='All dialogues';const siblings=document.createElement('div');siblings.className='chapter-siblings';if(i>0){const prev=document.createElement('a');prev.href='#dialogue-'+number+'-'+i;prev.textContent='Previous dialogue';siblings.append(prev);}if(i<articles.length-1){const next=document.createElement('a');next.href='#dialogue-'+number+'-'+(i+2);next.textContent='Next dialogue';siblings.append(next);}bar.append(back,siblings);return bar;}
    a.before(dialogueNavigation());const top=a.previousElementSibling;top.dataset.dialogue=a.id;a.after(dialogueNavigation());a.nextElementSibling.dataset.dialogue=a.id;
   });
   chapter.insertBefore(dialoguePicker,chapter.querySelector('.dialogue-navigation'));

  }
  nav.append(block);
  const heading=group.querySelector('.part-heading');heading.innerHTML='<div class="eyebrow">'+level+'</div><h2>Part '+part+'</h2><div class="part-summary"><span>'+subset.length+(subset.length===1?' chapter':' chapters')+'</span><span>'+group.querySelectorAll('article').length+' dialogues</span></div>';
  group.insertBefore(picker,subset[0]);
 }
 const main=$('main'),partsOverview=document.createElement('div');partsOverview.className='parts-overview';partsOverview.innerHTML='<div class="part-heading"><h2>'+level+'</h2><div class="part-summary"><span>'+groups.length+' parts</span><span>'+chapters.length+' chapters</span><span>'+dialogues.length+' dialogues</span></div></div><div class="parts-picker"></div>';
 for(const group of groups){const subset=[...group.querySelectorAll('section')],part=group.dataset.part,first=subset[0].id.replace('chapter-',''),last=subset[subset.length-1].id.replace('chapter-',''),card=document.createElement('a');card.className='part-card';card.href='#part-'+part;card.innerHTML='<h3>Part '+part+'</h3><p>'+(first===last?'Chapter '+first:'Chapters '+first+'–'+last)+'</p><span>'+group.querySelectorAll('article').length+' dialogues</span>';partsOverview.querySelector('.parts-picker').append(card);}main.prepend(partsOverview);
 const toolbar=document.createElement('div');toolbar.className='reading-toolbar';toolbar.innerHTML='<div class="toolbar-location"><button type="button" id="contents-toggle" aria-expanded="false" aria-controls="course-sidebar">Contents</button><span id="reading-location"></span></div><a id="return-dialogues" class="return-dialogues" hidden>Back to dialogues</a><div class="reading-controls"><button id="appearance-toggle" type="button" aria-label="Reading settings" aria-expanded="false">Aa</button><div class="font-controls" aria-label="Reading text size"><button id="font-smaller" aria-label="Decrease reading text size">A−</button><span id="font-size"></span><button id="font-larger" aria-label="Increase reading text size">A+</button></div><button id="focus-toggle" aria-pressed="false">Focus</button><button id="mark-read" hidden>Mark as read</button></div>';main.prepend(toolbar);aside.id='course-sidebar';
 const resume=document.createElement('a');resume.className='resume-reading';resume.hidden=true;main.insertBefore(resume,toolbar.nextSibling);let current=null;
 const shelf=document.createElement('div');shelf.className='bound-shelf';shelf.setAttribute('aria-label','HSK course library');
 shelf.innerHTML='<a class="bound-volume volume-two" href="index.html#parts" aria-label="Open HSK 2"><span class="bound-spine">HSK · 2</span><span class="bound-cover"><span class="cover-small">HSK STANDARD COURSE</span><span class="cover-hanzi">汉语<br>二</span><span class="cover-detail">HSK 2 <span>15 chapters · 60 dialogues</span></span></span></a><a class="bound-volume volume-three" href="hsk3.html#parts" aria-label="Open HSK 3"><span class="bound-spine">HSK · 3</span><span class="bound-cover"><span class="cover-small">HSK STANDARD COURSE</span><span class="cover-hanzi">汉语<br>三</span><span class="cover-detail">HSK 3 <span>10 chapters · 40 dialogues</span></span></span></a>';
 const folio=document.createElement('div');folio.className='bound-folio';folio.innerHTML='<div class="folio-left"><span class="folio-running"></span><div class="folio-composition"><h2 class="folio-title" lang="zh-Hans"></h2><p class="folio-subtitle" lang="zh-Hans"></p></div><div class="folio-colophon"><span>'+level+' 标准教程</span><span class="folio-position"></span></div></div><div class="folio-right"></div><div class="folio-bookmark" aria-hidden="true"></div>';
 folio.querySelector('.folio-right').append(partsOverview,...groups);main.append(shelf,folio);
 const settings=$('#appearance-toggle');function settingsUI(){const open=settings.getAttribute('aria-expanded')==='true';$('.font-controls').hidden=!document.body.classList.contains('dialogue-open')||!open;$('#mark-read').hidden=!current||!open;$('#focus-toggle').hidden=true;}
 settings.onclick=()=>{settings.setAttribute('aria-expanded',String(settings.getAttribute('aria-expanded')!=='true'));settingsUI();};

 function progress(){
  $('#course-count').textContent=completed.size+' / '+chapters.length;$('#course-progress').value=completed.size;
  document.querySelectorAll('[data-chapter]').forEach(el=>{const done=completed.has(el.dataset.chapter);el.classList.toggle('is-read',done);const check=el.querySelector('.read-check');if(check)check.textContent=done?'✓':'';const action=el.querySelector('.card-action');if(action)action.textContent='View dialogues';});
  if(current){const done=completed.has(current.id);$('#mark-read').textContent=done?'Chapter read · Undo':'Mark chapter read';$('#mark-read').setAttribute('aria-pressed',String(done));}
 }
 function font(){document.documentElement.style.setProperty('--reading-size',size+'px');$('#font-size').textContent=size;$('#font-smaller').disabled=size<=22;$('#font-larger').disabled=size>=34;write('-size',size);}
 $('#font-smaller').onclick=()=>{size=Math.max(22,size-2);font()};$('#font-larger').onclick=()=>{size=Math.min(34,size+2);font()};font();
 $('#mark-read').onclick=()=>{if(!current)return;if(completed.has(current.id))completed.delete(current.id);else completed.add(current.id);write('-read',JSON.stringify([...completed]));progress()};
 $('#focus-toggle').onclick=()=>{const on=document.body.classList.toggle('focus-reading');$('#focus-toggle').textContent=on?'Exit focus':'Focus';$('#focus-toggle').setAttribute('aria-pressed',String(on));};
 const contents=$('#contents-toggle');allParts.addEventListener('click',()=>{document.body.classList.remove('contents-open');contents.setAttribute('aria-expanded','false');});nav.addEventListener('click',event=>{if(event.target.closest('a')){document.body.classList.remove('contents-open');contents.setAttribute('aria-expanded','false');}});contents.onclick=()=>{const on=document.body.classList.toggle('contents-open');contents.setAttribute('aria-expanded',String(on));if(on)$('#chapter-search').focus();};
 $('.sidebar-close').onclick=()=>{document.body.classList.remove('contents-open');contents.setAttribute('aria-expanded','false');contents.focus();};
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.body.classList.remove('contents-open');contents.setAttribute('aria-expanded','false');}});
 $('#chapter-search').addEventListener('input',e=>{const q=e.target.value.trim().toLowerCase();let visible=0;for(const link of chapterLinks){link.hidden=!link.dataset.search.toLowerCase().includes(q);if(!link.hidden)visible++;}for(const block of nav.children)block.hidden=![...block.querySelectorAll('.sidebar-chapter')].some(l=>!l.hidden);$('.search-empty').hidden=visible>0;});
 function show(scroll){
  const dialogue=dialogues.find(a=>'#'+a.id===location.hash),chapter=dialogue?.closest('section')||chapters.find(c=>'#'+c.id===location.hash);
  const group=chapter?.closest('.dialogue-part')||groups.find(g=>'#part-'+g.dataset.part===location.hash),atRoot=!group;
  current=chapter||null;const library=(!location.hash||location.hash==='#library');shelf.hidden=!library;folio.hidden=library;toolbar.hidden=library;document.body.classList.toggle('library-open',library);partsOverview.hidden=!atRoot||library;
  $('.folio-running').textContent=chapter?'第 '+chapter.id.replace('chapter-','')+' 课':group?'Part '+group.dataset.part:level;
  $('.folio-title').textContent=dialogue?dialogueNames.get(dialogue.id):chapter?'目录':group?'第'+group.dataset.part+'部分':'目录';
  $('.folio-subtitle').textContent=chapter?titles.get(chapter.id):group?'Chapters '+[...group.querySelectorAll('section')].map(c=>c.id.replace('chapter-','')).filter((_,i,a)=>i===0||i===a.length-1).join('–'):chapters.length+' chapters · '+dialogues.length+' dialogues';
  $('.folio-position').textContent=dialogue?'Dialogue '+dialogue.id.split('-').pop()+' / '+chapter.querySelectorAll('article').length:chapter?'Chapter '+chapter.id.replace('chapter-','')+' / '+chapters.length:level;

  for(const g of groups){g.hidden=g!==group;g.querySelector('.part-heading').hidden=!!chapter;g.querySelector('.chapter-picker').hidden=!!chapter;
   g.querySelectorAll('section').forEach(section=>{section.hidden=section!==chapter;section.querySelector('.dialogue-picker').hidden=!!dialogue;section.querySelectorAll(':scope > .chapter-navigation').forEach(el=>el.hidden=!!dialogue);section.querySelectorAll('article').forEach(a=>a.hidden=a!==dialogue);section.querySelectorAll('.dialogue-navigation').forEach(el=>el.hidden=el.dataset.dialogue!==dialogue?.id);});
  }
  [...partLinks,...chapterLinks].forEach(link=>{const selected=chapter?link.hash==='#'+chapter.id:group&&link.hash==='#part-'+group.dataset.part;if(selected)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');});
  if(atRoot)allParts.setAttribute('aria-current','page');else allParts.removeAttribute('aria-current');
  const crumbs=$('#reading-location');crumbs.replaceChildren();
  function crumb(text,hash){if(crumbs.childNodes.length)crumbs.append(document.createTextNode(' / '));const link=document.createElement('a');link.href=hash;link.textContent=text;crumbs.append(link);}
  crumb(level,'#parts');if(group)crumb('Part '+group.dataset.part,'#part-'+group.dataset.part);if(chapter)crumb('Chapter '+chapter.id.replace('chapter-',''),'#'+chapter.id);if(dialogue)crumb('Dialogue '+dialogue.id.split('-').pop(),'#'+dialogue.id);
  const returnButton=$('#return-dialogues');returnButton.hidden=!dialogue;if(chapter)returnButton.href='#'+chapter.id;
  $('#mark-read').hidden=!chapter;document.querySelector('.font-controls').hidden=!dialogue;$('#focus-toggle').hidden=!dialogue;document.body.classList.toggle('chapter-open',!!chapter);document.body.classList.toggle('dialogue-open',!!dialogue);
  if(chapter)write('-last',chapter.id);if(dialogue)write('-last-dialogue',dialogue.id);
  const lastDialogue=read('-last-dialogue'),last=read('-last'),saved=dialogues.find(a=>a.id===lastDialogue);
  resume.hidden=library||!!chapter||(!saved&&!titles.has(last));if(!resume.hidden){const target=saved?.id||last,chapterId=saved?.closest('section').id||last;resume.href='#'+target;resume.textContent='Continue · Chapter '+chapterId.replace('chapter-','')+(saved?' · Dialogue '+saved.id.split('-').pop():'');}
  progress();document.title=library?'Library · 字里行间':(dialogue?'Dialogue '+dialogue.id.split('-').pop()+' · ':'')+(chapter?'Chapter '+chapter.id.replace('chapter-',''):group?'Part '+group.dataset.part:'Parts')+' · '+level+' · 字里行间';
  document.body.classList.remove('contents-open');contents.setAttribute('aria-expanded','false');settings.hidden=!chapter;settings.setAttribute('aria-expanded','false');settingsUI();window.dispatchEvent(new Event('readerroutechange'));
  if(scroll){folio.classList.remove('page-arrive');void folio.offsetWidth;folio.classList.add('page-arrive');window.scrollTo({top:0,behavior:'instant'});const heading=library?shelf.querySelector('a'):$('.folio-title');heading.tabIndex=-1;heading.focus({preventScroll:true});}
 }
 window.addEventListener('hashchange',()=>show(true));show(false);
})();

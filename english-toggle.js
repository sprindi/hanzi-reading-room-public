/* Display an optional English meaning below each Chinese dialogue turn. */
(()=>{
 const course=document.documentElement.dataset.course;
 const meanings=window.HANZI_ENGLISH?.[course];
 const turns=[...document.querySelectorAll('article .turn')];
 if(!Array.isArray(meanings)||meanings.length!==turns.length)return;
 let showing=false;
 try{showing=localStorage.getItem('hanzi-dialogue-english')==='true'}catch{}
 const buttons=[], translations=[];
 turns.forEach((turn,index)=>{
  const meaning=document.createElement('span');
  meaning.className='english-meaning';
  meaning.lang='en';
  meaning.textContent=meanings[index];
  turn.append(meaning);translations.push(meaning);
 });
 document.querySelectorAll('article .dialogue-number').forEach(label=>{
  const button=document.createElement('button');
  button.type='button';button.className='english-toggle';
  button.addEventListener('click',()=>{
   showing=!showing;
   try{localStorage.setItem('hanzi-dialogue-english',String(showing))}catch{}
   render();
  });
  label.append(button);buttons.push(button);
  const note=document.createElement('span');note.className='english-note';
  note.textContent='English meanings are automatic translations.';
  label.closest('article').insertBefore(note,label.nextSibling);
 });
 function render(){
  translations.forEach(el=>{el.hidden=!showing});
  document.querySelectorAll('.english-note').forEach(el=>{el.hidden=!showing});
  buttons.forEach(button=>{button.textContent=showing?'Hide English':'Show English';button.setAttribute('aria-pressed',String(showing));});
 }
 render();
})();

/* Browser-local vocabulary shared by the reader and notebook. */
window.Vocabulary={
 key:'hanzi-new-words-v1',
 all(){try{const value=JSON.parse(localStorage.getItem(this.key)||'[]');return Array.isArray(value)?value.filter(x=>x&&typeof x.word==='string'&&typeof x.meaning==='string'&&typeof x.pinyin==='string'):[]}catch{return []}},
 write(words){localStorage.setItem(this.key,JSON.stringify(words));window.dispatchEvent(new Event('vocabularychange'))},
 add(entry){const words=this.all();if(words.some(x=>x.word===entry.word))return false;this.write([{...entry,added:Date.now()},...words]);return true},
 remove(word){this.write(this.all().filter(x=>x.word!==word))}
};

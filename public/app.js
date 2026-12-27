const $=id=>document.getElementById(id);
const filters=$('filters');
let type='doctors', all={doctors:[],clinics:[]}, current=all, seq=0;
const storageKey='helpmed-demo-favorites-v2';
let favorites=new Set();
try {const stored=JSON.parse(localStorage.getItem(storageKey)||'[]'); if(Array.isArray(stored)) favorites=new Set(stored.filter(x=>typeof x==='string'));} catch {}
function save(){try{localStorage.setItem(storageKey,JSON.stringify([...favorites]));}catch{}}
const el=(tag,text,cls)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(cls)node.className=cls;return node;};
function card(item,kind){
 const root=el('article',undefined,'card'), top=el('div',undefined,'card-top');
 const symbol=el('span',kind==='doctors'?'✚':'▥','symbol');symbol.setAttribute('aria-hidden','true');
 top.append(symbol,el('span',kind==='doctors'?item.specialty:item.city,'tag'));
 root.append(top,el('h3',item.name));
 if(kind==='doctors'){
   const clinic=all.clinics.find(c=>c.id===item.clinicId);
   root.append(el('p',clinic?clinic.name+' · '+clinic.city:'Учебная клиника'),el('p','Условный стаж: '+item.experience+' лет'));
 } else root.append(el('p',item.city+' · '+item.district),el('p',item.description));
 const button=el('button',favorites.has(item.id)?'✓ В избранном':'+ В избранное','secondary');
 button.type='button';button.setAttribute('aria-pressed',String(favorites.has(item.id)));
 button.addEventListener('click',()=>{favorites.has(item.id)?favorites.delete(item.id):favorites.add(item.id);save();render();});
 root.append(button);return root;
}
function render(){
 $('results').replaceChildren();
 const items=current[type]||[];
 for(const item of items)$('results').append(card(item,type));
 if(!items.length)$('results').append(el('p','Ничего не найдено. Попробуйте другой запрос.','empty'));
 $('status').textContent='Результатов: '+items.length;
 const saved=$('saved-results');saved.replaceChildren();let count=0;
 for(const kind of ['doctors','clinics'])for(const item of all[kind])if(favorites.has(item.id)){saved.append(card(item,kind));count++;}
 $('saved-count').textContent=count;$('clear-saved').disabled=count===0;
 if(!count)saved.append(el('p','Здесь появятся сохранённые карточки.','empty'));
}
async function get(params=''){
 const response=await fetch('/api/catalog'+(params?'?'+params:''));
 if(!response.ok)throw Error('Ошибка сервера');
 return response.json();
}
async function search(){
 const request=++seq;$('status').textContent='Загрузка…';
 const params=new URLSearchParams(new FormData(filters));
 if(type==='clinics')params.delete('specialty');
 try{const result=await get(params.toString());if(request===seq){current=result;render();}}catch{if(request===seq)$('status').textContent='Не удалось загрузить каталог. Повторите попытку.';}
}
function options(name,values){const select=filters.elements[name];for(const value of values){const opt=el('option',value);opt.value=value;select.append(opt);}}
function changeType(next){type=next;$('tab-doctors').setAttribute('aria-pressed',String(type==='doctors'));$('tab-clinics').setAttribute('aria-pressed',String(type==='clinics'));$('specialty-label').hidden=type==='clinics';search();}
$('tab-doctors').onclick=()=>changeType('doctors');$('tab-clinics').onclick=()=>changeType('clinics');
filters.addEventListener('submit',e=>{e.preventDefault();search();});
let timer;filters.elements.q.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(search,200);});
filters.addEventListener('change',e=>{if(e.target.tagName==='SELECT')search();});
$('clear-saved').onclick=()=>{favorites.clear();save();render();};
try{all=await get();current=all;options('city',all.cities);options('specialty',all.specialties);render();}catch{$('status').textContent='Каталог не загрузился. Проверьте, запущен ли сервер.';}

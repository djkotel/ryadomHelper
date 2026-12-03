const $=q=>document.querySelector(q),esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const days=['Понедельник','Вторник','Среда','Четверг','Пятница','Суббота','Воскресенье'],meals=['Завтрак','Обед','Ужин'],tabs={home:'Главная',walk:'Прогулка',shop:'Покупки',feeding:'Прикорм'};
const initial={people:2,budget:5500,time:30,want:'',months:4,temp:0,minutes:40,mode:'Коляска',suit:'Зимний комбинезон, утеплитель 340 г/м²',city:'',weather:'Пример условий. Обновите погоду или введите температуру.',store:'ВкусВилл',have:{},pantry:{},allergies:[],allergyFoods:[],dislikes:[],otherAllergy:'',planned:false,day:0};
let s={...initial},catalog={},generation=0;
try{Object.assign(s,JSON.parse(localStorage.getItem('family-near-v1')||'{}'))}catch{}
let editing=false;
s.store='ВкусВилл';
if(s.planned)s.plan=s.otherAllergy?[]:mealPlan(s);
function save(){try{localStorage.setItem('family-near-v1',JSON.stringify(s))}catch{}}
const rub=n=>n.toLocaleString('ru-RU',{maximumFractionDigits:2})+' ₽',grams=n=>n>=1000?(n/1000).toLocaleString('ru-RU')+' кг':n+' г';
function tab(){if(location.hash==='#menu')return 'shop';return Object.hasOwn(tabs,location.hash.slice(1))?location.hash.slice(1):'home'}
function go(id){location.hash=id}
function options(items,selected){return items.map(x=>'<option '+(x===selected?'selected':'')+'>'+esc(x)+'</option>').join('')}
const tips=[
 ['Разговор у пеленального столика','Расскажите малышу, что делаете. Когда он загукает, сделайте паузу и ответьте ему.'],
 ['Книжка на двоих','Рассмотрите вместе одну картинку. Назовите то, на что смотрит малыш, и дайте ему время откликнуться.'],
 ['Песенка во время переодевания','Спойте знакомую короткую песню. Можно повторять один куплет и делать паузы между строчками.'],
 ['Поиграть на животе','Когда малыш бодр и спокоен, положите его на живот на ровную поверхность и останьтесь рядом. Для сна укладывайте на спину.']
];
const jokes=['До рождения ребёнка я думал, что «режим тишины» — это настройка телефона. Теперь это способ закрывать холодильник.',
 'Самое точное устройство в доме — малыш. Определяет момент, когда родители сели ужинать, даже через две стены.',
 'В списке покупок было «что-нибудь к чаю». Купили чай. По пути домой поняли, что формально всё сделали правильно.',
 'У коляски уже больше пробег, чем у машины за этот месяц. На следующем круге пора менять водителя.'];
let tipIndex=new Date().getDate()%tips.length,jokeIndex=new Date().getDate()%jokes.length;
function home(){
 const [title,body]=tips[tipIndex];
 const source=tipIndex===3?'https://www.healthychildren.org/English/ages-stages/baby/sleep/Pages/back-to-sleep-tummy-to-play.aspx':'https://www.cdc.gov/act-early/milestones/4-months.html';
 return `<div class="grid space"><article class="card"><span class="icon">☀</span><h2>На прогулку</h2><p>Погода и одежда для малыша перед выходом.</p><button class="primary" data-go="walk">Собраться на прогулку</button></article>
 <article class="card"><span class="icon green">♧</span><h2>За покупками</h2><p>Что приготовить из запасов и что докупить на неделю.</p><button class="primary" data-go="shop">Подобрать блюда</button></article></div>
 <article class="card space"><h2>Прикорм малыша</h2><p>Запишите первые продукты и подберите блюда из того, что малыш уже пробовал.</p><button data-go="feeding">Открыть дневник прикорма</button></article><div class="grid space"><article class="card"><small>Уход за малышом</small><h3>${title}</h3><p>${body}</p><div class="row"><button id="next-tip">Другой совет</button><a href="${source}" target="_blank" rel="noopener">Источник</a></div></article>
 <article class="card"><h3>Семейная шутка</h3><p>${jokes[jokeIndex]}</p><button id="next-joke">Ещё шутка</button></article></div>`;
}
function walk(){return '<h2 class="section-title">На прогулку</h2><div class="grid"><form class="card" id="walkform"><h3>Условия прогулки</h3><label>Город для текущей погоды<input id="city" maxlength="80" placeholder="Например, Москва" value="'+esc(s.city)+'"></label><button type="button" class="space" id="weather">Обновить погоду</button><p id="wstatus" role="status">'+esc(s.weather)+'</p><div class="fields"><label>Ощущается, °C<input id="temp" type="number" step=".1" min="-60" max="60" required value="'+s.temp+'"></label><label>Возраст, мес.<input id="months" type="number" min="0" max="72" required value="'+s.months+'"></label></div><div class="fields space"><label>На улице, мин<input id="minutes" type="number" min="5" max="240" required value="'+s.minutes+'"></label><label>На прогулке<select id="mode">'+options(['Коляска','Идёт пешком'],s.mode)+'</select></label></div><label class="space">Верхняя одежда в наличии<input id="suit" value="'+esc(s.suit)+'" maxlength="120"></label><button class="primary space">Подобрать комплект</button></form><article class="card"><span class="icon">☀</span><h3>Комплект на выход</h3>'+outfit()+'</article></div>'}
function outfit(){const t=s.temp;const severe=t< -15||t>30;
const layers=t>=24?['Один лёгкий дышащий слой.','Панама и тень от солнца.']:t>=15?['Хлопковый боди или футболка и лёгкие брюки.','Возьмите тонкую кофту, которую можно снять.']:t>=5?['Боди или лонгслив и брюки.','Съёмная кофта и верхний слой от ветра.']:['Сухой базовый слой с длинным рукавом, закрытые ноги и носки.','Тёплый верхний слой, шапка и защита для рук и стоп.'];
return '<span class="pill">'+t+' °C по ощущениям · '+s.minutes+' мин</span><p>'+esc(s.weather)+'</p>'+(severe?'<p>При такой температуре пересмотрите время выхода. Универсального комплекта для этих условий нет.</p>':'<ol>'+layers.map(v=>'<li>'+v+'</li>').join('')+'</ol>')+(t<5&&s.suit?'<p>В вашем гардеробе — '+esc(s.suit)+'. Подбирайте поддёву по теплу самого комбинезона.</p>':'')+'<p>'+(s.months<6?'Малыш пока мало двигается. Ориентир в прохладу — до одного дополнительного слоя по сравнению со взрослым. ':s.mode==='Идёт пешком'?'При активной ходьбе выбирайте слои, которые легко снять. ':'Учитывайте, что ребёнок сидит без движения. ')+(s.mode==='Коляска'?'При подборе учитывайте также конверт и подкладку люльки. ':'')+(s.minutes>=45?'На длинной прогулке предусмотрите возможность зайти в тепло или тень. ':'')+'</p><p>Проверьте грудь малыша. Если кожа горячая или влажная, снимите слой. В помещении расстегните верхнюю одежду.</p><small><a href="https://www.healthychildren.org/English/ages-stages/baby/diapers-clothing/Pages/Dressing-Your-Newborn.aspx">Рекомендации Американской академии педиатрии</a></small>'}
function qty(k,g){return k==='egg'?Math.ceil(g/50)+' шт. (≈ '+grams(g)+')':grams(g)}
function recipe(id,i){const [name,time,ing,step]=recipes[id],[p,f,c]=stats(id);
return '<details><summary>'+meals[i]+' · '+name+'</summary><p class="pill">'+time+' мин · ≈ '+Math.round(4*p+9*f+4*c)+' ккал на порцию</p><p>Б '+Math.round(p)+' г · Ж '+Math.round(f)+' г · У '+Math.round(c)+' г</p><b>На '+s.people+' порц.</b><ul>'+Object.entries(ing).map(([k,g])=>'<li>'+foods[k][0]+' — '+qty(k,g*s.people)+'</li>').join('')+'</ul><p>'+step+'</p></details>'}
function chooseFoods(field,selected){
 return Object.entries(foods).map(([k,[name]])=>`<label class="choice"><input type="checkbox" name="${field}" value="${k}" ${selected.includes(k)?'checked':''}>${name}</label>`).join('');
}
function preferences(){
 const stocks=Object.entries(foods).map(([k,[name]])=>{
  const factor=k==='egg'?50:1,unit=k==='egg'?'шт.':'г';
  return `<label>${name}, ${unit}<input name="stock-${k}" type="number" min="0" max="100000" step="1" inputmode="numeric" placeholder="0" value="${s.pantry[k]?s.pantry[k]/factor:''}"></label>`;
 }).join('');
 const groups=Object.entries(allergenGroups).map(([k,[name]])=>`<label class="choice"><input type="checkbox" name="allergy" value="${k}" ${s.allergies.includes(k)?'checked':''}>${name}</label>`).join('');
 return `<h2 class="section-title">За покупками</h2><form class="card" id="menuform"><h3>Что есть в холодильнике?</h3><p>Укажите запасы для меню взрослых. Крупы и другие продукты из шкафа тоже учитываются.</p>
 <details><summary>Продукты дома · ${Object.keys(s.pantry).length}</summary><div class="inventory">${stocks}</div></details>
 <details><summary>Что не любите · ${s.dislikes.length}</summary><div class="choices">${chooseFoods('dislike',s.dislikes)}</div></details>
 <details><summary>Аллергии · ${s.allergies.length+s.allergyFoods.length+(s.otherAllergy?1:0)}</summary><div class="choices">${groups}</div><h4>Отдельные продукты</h4><div class="choices">${chooseFoods('allergyFood',s.allergyFoods)}</div>
 <label>Другой аллерген<input name="other" value="${esc(s.otherAllergy)}" placeholder="Если его нет в списке"></label><small>Подбор проверяет ингредиенты рецепта. Состав и следы аллергенов уточняйте на упаковке. При неучтённом аллергене автоматический подбор приостанавливается.</small></details>
 <div class="fields space"><label>Взрослых<select id="people">${options([1,2,3,4,5,6],s.people)}</select></label><label>Время на блюдо, мин<select id="time">${options([15,20,25,30],s.time)}</select></label></div>
 <details><summary>Пожелания и бюджет</summary><label>Что хочется приготовить<input id="want" value="${esc(s.want)}" maxlength="150"></label><label>Бюджет на неделю, ₽<input id="budget" required min="1" max="1000000" type="number" value="${s.budget}"></label></details>
 <button class="primary space">Подобрать меню и покупки</button></form>`;
}
function remaining(){return missing(s).filter(([k])=>!s.have[k])}
function shop(){
 if(!s.planned||editing)return preferences();
 const actions='<button id="edit-plan">Изменить запасы и ограничения</button>';
 if(s.otherAllergy)return '<h2 class="section-title">Подбор приостановлен</h2><article class="card"><p>Для аллергена «'+esc(s.otherAllergy)+'» в каталоге нет разметки состава.</p>'+actions+'</article>';
 if(!s.plan.some(id=>id!==null))return '<h2 class="section-title">Подходящих блюд пока нет</h2><article class="card"><p>В коллекции нет рецептов для выбранных продуктов, ограничений и времени.</p>'+actions+'</article>';
 const all=missing(s),left=remaining();
 return `<h2 class="section-title">Меню и покупки</h2><div class="row">${actions}</div>
 <div class="grid space"><article class="card"><h3>Что приготовить</h3><label>День недели<select id="day">${options(days,days[s.day])}</select></label>${s.plan.slice(s.day*3,s.day*3+3).map((id,i)=>id===null?'<p>'+meals[i]+' · нет подходящего рецепта</p>':recipe(id,i)).join('')}</article>
 <article class="card"><h3>Докупить на неделю</h3><p>${all.length?'Запасы уже вычтены. Отмечайте купленное в магазине.':'Продуктов дома хватает для выбранных блюд.'}</p>${all.map(([k,g])=>`<label class="line"><input type="checkbox" data-have="${k}" ${s.have[k]?'checked':''}><span>${foods[k][0]}</span>${qty(k,g)}</label>`).join('')}
 ${left.length?'<button id="copy">Скопировать оставшиеся продукты</button>':''}<p id="copy-status" role="status"></p></article></div>
 ${left.length?`<details class="card space" id="vv-panel"><summary>Подобрать товары во ВкусВилле</summary><p>Поиск в открытом каталоге по продуктам из списка. Проверьте состав и фасовку выбранного товара.</p><button class="primary" id="offers">Найти товары через API</button><p id="msg" role="status"></p><div id="matches"></div><details><summary>Проверенные цены на продукты</summary><div id="retail"></div></details></details>`:''}`;
}
function render(){generation++;catalog={};const t=tab();$('nav').innerHTML=Object.entries(tabs).map(([k,v])=>'<button data-go="'+k+'" '+(k===t?'class="active" aria-current="page"':'')+'>'+v+'</button>').join('');$('#page').innerHTML=({home,walk,shop,feeding})[t]();if(t==="shop"&&$("#retail"))showPrices()}
window.addEventListener('hashchange',()=>{render();$('#page').focus()});
$('#date').textContent=new Date().toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'}).replace(/^./,x=>x.toUpperCase());
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='feeding-form'){saveFeeding(e.target);return}if(e.target.id==='menuform'){const data=new FormData(e.target),pantry={};
 for(const k of Object.keys(foods)){const amount=Number(data.get('stock-'+k));if(amount>0)pantry[k]=amount*(k==='egg'?50:1)}
 const before=JSON.stringify([s.pantry,s.dislikes,s.allergyFoods,s.allergies,s.otherAllergy,s.people,s.time,s.want]);
 Object.assign(s,{pantry,dislikes:data.getAll('dislike'),allergyFoods:data.getAll('allergyFood'),allergies:data.getAll('allergy'),otherAllergy:data.get('other').trim(),people:+$('#people').value,time:+$('#time').value,budget:+$('#budget').value,want:$('#want').value});
 if(!s.planned||before!==JSON.stringify([s.pantry,s.dislikes,s.allergyFoods,s.allergies,s.otherAllergy,s.people,s.time,s.want]))s.have={};
 s.plan=s.otherAllergy?[]:mealPlan(s);s.planned=true;editing=false;}else if(e.target.id==='walkform'){if(s.weather.startsWith('Пример')||+$('#temp').value!==s.temp||$('#city').value!==s.city)s.weather='Введено вручную';Object.assign(s,{months:+$('#months').value,temp:+$('#temp').value,minutes:+$('#minutes').value,mode:$('#mode').value,suit:$('#suit').value,city:$('#city').value})}save();render()});
document.addEventListener('change',e=>{if(e.target.id==='day')s.day=e.target.selectedIndex;else if(e.target.id==='store')s.store=e.target.value;else if(e.target.dataset.have)s.have[e.target.dataset.have]=e.target.checked;else return;save();render()});
async function weather(){const city=$('#city').value.trim(),v=generation,status=$('#wstatus');if(!city){status.textContent='Введите город.';return}$('#weather').disabled=true;status.textContent='Ищем погоду…';try{const json=async url=>{const r=await fetch(url,{signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error();return r.json()};const geo=await json('https://geocoding-api.open-meteo.com/v1/search?count=1&language=ru&name='+encodeURIComponent(city)),loc=geo.results?.[0];if(!loc)throw Error();const w=await json('https://api.open-meteo.com/v1/forecast?current=apparent_temperature&timezone=auto&latitude='+loc.latitude+'&longitude='+loc.longitude);if(v!==generation)return;if(!Number.isFinite(w.current?.apparent_temperature))throw Error();$('#temp').value=w.current.apparent_temperature;s.weather=loc.name+', '+loc.country+' · Open-Meteo · '+w.current.time.replace('T',' ');s.city=city;s.temp=w.current.apparent_temperature;$('#walkform').requestSubmit()}catch{status.textContent='Погода недоступна. Введите температуру по ощущениям вручную.'}finally{if(v===generation)$('#weather').disabled=false}}
async function offers(){
 const v=generation,items=remaining(),status=$('#msg'),box=$('#matches'),button=$('#offers');
 button.disabled=true;box.replaceChildren();catalog={};status.textContent='Подключаемся к ВкусВиллу…';
 try{
 await vvConnect();
 for(const [i,[k,g]] of items.entries()){
 if(v!==generation)return;
 status.textContent='Подбираем товары: '+(i+1)+' из '+items.length;
 const r=await vvTool('vkusvill_products_search',{q:foods[k][0],page:1});
 if(v!==generation)return;
 const list=vvItems(r).slice(0,8).map(vvProduct).filter(x=>x.id>0&&x.name&&Number.isFinite(x.price)&&x.price>0);
 list.sort((a,b)=>Number(b.old>b.price)-Number(a.old>a.price));catalog[k]=list;
 box.insertAdjacentHTML('beforeend','<div class="line"><div style="width:100%"><label>'+foods[k][0]+' · нужно '+qty(k,g)+'<select id="item-'+k+'">'+list.map((x,j)=>'<option value="'+j+'">'+esc(x.name)+' · '+rub(x.price)+(x.old>x.price?' вместо '+rub(x.old):'')+' '+esc(x.unit)+' '+esc(x.weight)+'</option>').join('')+'<option value="">Пропустить</option></select></label>'+(list.length?'<label>Количество по фасовке магазина<input id="count-'+k+'" type="number" step=".01" min=".01" max="40" placeholder="Укажите шт. или кг"></label>':'Совпадений нет.')+'</div></div>');
 }
 status.textContent='Проверьте выбранные товары. Скидочные варианты показаны первыми.';
 }catch{if(v!==generation)return;const prices=$('#retail')?.closest('details');if(prices)prices.open=true;status.textContent='API ВкусВилла сейчас недоступен. Ниже — последние проверенные цены. Список для магазина можно скопировать.';box.insertAdjacentHTML('beforeend','<a class="link" href="https://vkusvill.ru/" target="_blank" rel="noopener">Открыть ВкусВилл</a>')}
 finally{if(v===generation){button.disabled=false;if(Object.values(catalog).some(x=>x.length))box.insertAdjacentHTML('beforeend','<button class="primary space" id="cart">Создать ссылку на корзину</button><div id="cartresult" role="status"></div>')}}
}
async function cart(){const result=$('#cartresult'),btn=$('#cart'),products=new Map();result.replaceChildren();
 for(const [k,list] of Object.entries(catalog)){
 const chosen=$('#item-'+k).value;if(chosen==='')continue;
 const x=list[+chosen],input=$('#count-'+k),q=Number(input.value);
 if(!(q>0)||!input.checkValidity()){input.focus();result.textContent='Укажите количество для '+foods[k][0]+'.';return}
 products.set(x.id,(products.get(x.id)||0)+q)
 }
 if(!products.size){result.textContent='Выберите хотя бы один товар.';return}
 if([...products.values()].some(q=>q>40)){result.textContent='Для одного товара можно указать до 40 единиц.';return}
 btn.disabled=true;result.textContent='Создаём ссылку…';
 try{const u=vvLink(await vvTool('vkusvill_cart_link_create',{products:[...products].map(([id,q])=>({xml_id:id,q}))}));if(!u)throw Error();result.innerHTML='<a class="link space" target="_blank" rel="noopener" href="'+esc(u)+'">Открыть корзину ВкусВилла</a>'}catch{result.textContent='Магазин не вернул ссылку. Повторите попытку или скопируйте список.'}finally{btn.disabled=false}}
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.go)go(b.dataset.go);else if(b.id==='edit-plan'){editing=true;render()}else if(b.id==='next-tip'){tipIndex=(tipIndex+1)%tips.length;render()}else if(b.id==='next-joke'){jokeIndex=(jokeIndex+1)%jokes.length;render()}else if(b.id==='weather')weather();else if(b.id==='offers')offers();else if(b.id==='cart')cart();else if(b.id==='copy'){const t='Докупить на неделю\n'+remaining().map(([k,g])=>foods[k][0]+' — '+qty(k,g)).join('\n');try{await navigator.clipboard.writeText(t);$('#copy-status').textContent='Список скопирован.'}catch{$('#copy-status').innerHTML='<label>Выделите и скопируйте список<textarea readonly></textarea></label>';$('#copy-status textarea').value=t;$('#copy-status textarea').select()}}});
render();

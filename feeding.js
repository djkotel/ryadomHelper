// The journal stays in this browser. Dates are local calendar dates.
const babyFoods = {
  zucchini: ['Кабачок', 'Очистите, нарежьте и приготовьте на пару до мягкости.'],
  carrot: ['Морковь', 'Очистите, нарежьте и сварите до состояния, когда кусочек легко раздавить вилкой.'],
  potato: ['Картофель', 'Очистите, отварите до мягкости и разомните с небольшим количеством воды.'],
  broccoli: ['Брокколи', 'Разберите на соцветия и приготовьте на пару, пока и стебли, и верхушки не станут мягкими.'],
  pear: ['Груша', 'Очистите, удалите сердцевину. Твёрдую грушу потушите с водой до мягкости.'],
  banana: ['Банан', 'Очистите спелый банан и разомните вилкой.'],
  oats: ['Овсяная каша', 'Разведите детскую обогащённую железом овсяную кашу без добавок по инструкции на упаковке.'],
  beef: ['Говядина', 'Удалите плёнки и жир. Потушите мясо до полной готовности и мягкости, мелко измельчите с водой от варки.'],
  lentil: ['Красная чечевица', 'Промойте и разварите до мягкости в воде. Разомните, при необходимости добавьте воды.'],
  egg: ['Яйцо', 'Сварите яйцо до полного затвердевания белка и желтка. Разотрите с небольшим количеством воды.'],
  yogurt: ['Натуральный йогурт', 'Возьмите пастеризованный цельномолочный йогурт без сахара и добавок.'],
  fish: ['Минтай', 'Полностью приготовьте филе на пару. Тщательно удалите все кости и разберите мякоть.']
};
const babyPairs=[
 ['Кабачок с картофелем','zucchini','potato'],['Брокколи с картофелем','broccoli','potato'],
 ['Морковь с чечевицей','carrot','lentil'],['Говядина с кабачком','beef','zucchini'],
 ['Минтай с картофелем','fish','potato'],['Овсяная каша с грушей','oats','pear'],
 ['Банан с йогуртом','banana','yogurt'],['Яйцо с брокколи','egg','broccoli'],
 ['Говядина с морковью и картофелем','beef','carrot','potato']
];
const feedingSources='<small><a href="https://www.nhs.uk/baby/weaning-and-feeding/babys-first-solid-foods/">NHS · начало прикорма</a> · <a href="https://www.nhs.uk/baby/weaning-and-feeding/food-allergies-in-babies-and-young-children/">NHS · аллергены</a> · <a href="https://www.cdc.gov/infant-toddler-nutrition/foods-and-drinks/when-what-and-how-to-introduce-solid-foods.html">CDC · продукты и текстуры</a></small>';
function calendarToday(){
  const d=new Date();
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
function monthsOld(birth,today){
  const [y,m,d]=birth.split('-').map(Number),[cy,cm,cd]=today.split('-').map(Number);
  return (cy-y)*12+cm-m-(cd<Math.min(d,new Date(cy,cm,0).getDate())?1:0);
}
function serving(months,texture){
  if(texture==='smooth')return 'Измельчите до однородной мягкой консистенции. Если нужно, добавьте немного воды.';
  if(texture==='mashed'||months<9)return 'Разомните вилкой. Оставляйте мягкие комочки того размера, с которым ребёнок уже справляется.';
  return 'Мягкие овощи и фрукты мелко нарежьте или разомните, мясо и рыбу измельчите. Подберите размер под навыки ребёнка.';
}
function babyResults(profile,today){
  if(!profile.birth)return '<p>Введите дату рождения, чтобы посмотреть идеи по возрасту.</p>';
  const months=monthsOld(profile.birth,today);
  const known=new Set(profile.known),avoid=new Set(profile.avoid);
  const days=profile.start?Math.round((Date.parse(today)-Date.parse(profile.start))/86400000)+1:0;
  let html='<p><b>Возраст · '+months+' полных мес.</b> '+(days?' · День прикорма '+days:' · До первой пробы')+'</p>';
  if(days&&profile.first)html+='<p>Начали с продукта «'+esc(babyFoods[profile.first][0])+'».</p>';
  if(months<6||!profile.ready)return html+'<h3>Перед первой ложкой</h3><p>Обычный ориентир для начала — около 6 месяцев. Важны три навыка вместе: малыш удерживает голову и сидит с поддержкой, подносит еду ко рту и проглатывает её. Для недоношенного ребёнка или при более раннем старте сроки обсудите с педиатром.</p>';
  const texture=serving(months,profile.texture);
  html+='<p>Предлагайте еду сидя вертикально, оставайтесь рядом. Готовьте без добавления соли и сахара.'+(months<12?' Продолжайте грудное молоко или смесь.':'')+'</p>';
  const recipe=(title,keys)=>'<details><summary>'+title+'</summary><p><b>Состав</b> · '+keys.map(k=>babyFoods[k][0]).join(', ')+'</p><ol>'+keys.map(k=>'<li>'+babyFoods[k][1]+'</li>').join('')+'<li>'+(keys.length>1?'Соедините ингредиенты. ':'')+(keys.every(k=>k==='yogurt')?'Предложите с ложки.':texture)+'</li></ol></details>';
  const pairs=babyPairs.filter(([, ...keys])=>days&&keys.every(k=>known.has(k)&&!avoid.has(k)));
  html+='<h3>Из знакомых продуктов</h3>'+(pairs.length?pairs.map(([title,...keys])=>recipe(title,keys)).join(''):'<p>Здесь появятся сочетания, когда все ингредиенты блюда будут отмечены как знакомые и переносимые.</p>');
  const singles=Object.keys(babyFoods).filter(k=>!avoid.has(k)&&!known.has(k));
  html+='<h3>'+(days?'Что попробовать отдельно':'Идеи для первой пробы')+'</h3><p>Выберите один продукт. При введении потенциального аллергена впервые предлагайте небольшое количество и вводите аллергены по одному. При экземе, известной аллергии или прошлой реакции обсудите введение с педиатром.</p>'+singles.map(k=>recipe(babyFoods[k][0],[k])).join('');
  const familiar=Object.keys(babyFoods).filter(k=>known.has(k)&&!avoid.has(k));
  if(familiar.length)html+='<h3>Однокомпонентные блюда из знакомого</h3>'+familiar.map(k=>recipe(babyFoods[k][0],[k])).join('');
  return html;
}
function feeding(){
  const f=s.feeding||{birth:'',start:'',first:'',known:[],avoid:[],ready:false,texture:'smooth'},today=calendarToday();
  const checks=name=>Object.entries(babyFoods).map(([k,[label]])=>'<label class="choice"><input type="checkbox" name="'+name+'" value="'+k+'" '+(f[name].includes(k)?'checked':'')+'>'+label+'</label>').join('');
  return `<h2 class="section-title">Прикорм</h2><div class="grid"><form class="card" id="feeding-form"><h3>Дневник малыша</h3>
  <div class="fields"><label>Дата рождения<input type="date" name="birth" required max="${today}" value="${esc(f.birth)}"></label><label>Когда начали прикорм<input type="date" name="start" max="${today}" value="${esc(f.start)}"></label></div><small>Если ещё не начинали, оставьте дату начала пустой.</small>
  <label class="space">Первый продукт<select name="first"><option value="">Не указан</option>${Object.entries(babyFoods).map(([k,[n]])=>'<option value="'+k+'" '+(k===f.first?'selected':'')+'>'+n+'</option>').join('')}</select></label>
  <label class="choice space"><input type="checkbox" name="ready" ${f.ready?'checked':''}>Малыш удерживает голову, сидит с поддержкой, подносит еду ко рту и проглатывает её</label>
  <label class="space">Какая текстура уже подходит<select name="texture">${[['smooth','Однородная'],['mashed','Размятая вилкой'],['pieces','Мягкие кусочки']].map(([k,n])=>'<option value="'+k+'" '+(k===f.texture?'selected':'')+'>'+n+'</option>').join('')}</select></label>
  <details><summary>Пробовали и хорошо переносит · ${f.known.length}</summary><div class="choices">${checks('known')}</div></details>
  <details><summary>Исключить из рецептов · ${f.avoid.length}</summary><div class="choices">${checks('avoid')}</div></details>
  <button class="primary space">Сохранить и подобрать</button><p role="status" id="feeding-error"></p></form><article class="card" id="feeding-result" tabindex="-1">${babyResults(f,today)}<p>${feedingSources}</p></article></div>`;
}
function saveFeeding(form){
 const data=new FormData(form),value=k=>String(data.get(k)||'');
 const f={birth:value('birth'),start:value('start'),first:value('first'),ready:data.has('ready'),texture:value('texture'),known:data.getAll('known'),avoid:data.getAll('avoid')};
 let message='';
 if(f.start&&f.start<f.birth)message='Дата начала прикорма должна быть в день рождения или позже.';
 else if(!f.start&&(f.first||f.known.length))message='Укажите, когда начали прикорм, чтобы сохранить первый и знакомые продукты.';
 if(message){$('#feeding-error').textContent=message;return}
 f.known=f.known.filter(k=>!f.avoid.includes(k));
 s.feeding=f;save();render();$('#feeding-result').focus();
}

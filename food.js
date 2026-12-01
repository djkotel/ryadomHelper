// На 100 г сырого продукта: белки, жиры, углеводы.
const foods={
 oats:['Овсяные хлопья',12,6,62],milk:['Молоко',3,3.2,4.7],apple:['Яблоки',.4,.4,10],curd:['Творог',17,5,2],banana:['Бананы',1.5,.3,21],egg:['Яйца',13,11,1],bread:['Хлеб цельнозерновой',8,3,43],tom:['Помидоры',1,.2,4],cheese:['Сыр',24,28,1],rice:['Рис',7,1,77],lentil:['Чечевица красная',24,1,53],carrot:['Морковь',1,.2,7],oil:['Масло растительное',0,100,0],chick:['Куриное филе',23,2,0],buck:['Гречка',13,3,62],veg:['Овощная смесь замороженная',3,.5,8],pasta:['Макароны',12,2,70],tuna:['Тунец консервированный',23,1,0],bean:['Фасоль консервированная',6,.5,15],cous:['Кускус',12,1,72],fish:['Филе минтая',16,1,0],pot:['Картофель',2,.4,17]};
const recipes=[
 ['Овсянка с яблоком',12,{oats:55,milk:180,apple:100},'Нарежьте яблоко. Сварите хлопья в молоке по инструкции на пачке, добавьте яблоко.'],
 ['Творог с бананом и хлопьями',5,{curd:150,banana:90,oats:20},'Разомните банан с творогом. Хлопья залейте кипятком до мягкости, слейте воду и добавьте к творогу.'],
 ['Омлет с помидорами и тостом',12,{egg:100,tom:100,bread:50,oil:4},'Нарежьте помидор и прогрейте на масле. Добавьте взбитые яйца, готовьте под крышкой до полного схватывания. Подайте с тостом.'],
 ['Горячий бутерброд с сыром',8,{bread:65,cheese:35,tom:70,apple:100},'Уложите помидор и сыр на хлеб. Прогрейте под крышкой до расплавления сыра. Подайте с яблоком.'],
 ['Банановая овсянка',10,{oats:55,banana:100,milk:180},'Сварите хлопья в молоке по инструкции. Разомните половину банана в каше, остаток нарежьте сверху.'],
 ['Чечевичный суп с морковью',25,{lentil:75,carrot:80,pot:100,oil:5,bread:40},'Натрите морковь, припустите на масле. Добавьте мелкие кубики картофеля, промытую чечевицу и 400 мл воды на порцию. Варите до мягкости, подайте с хлебом.'],
 ['Гречка с курицей и овощами',30,{buck:65,chick:150,veg:150,oil:5},'Отварите гречку. Нарежьте филе кубиками, обжарьте в масле, добавьте овощи и немного воды. Тушите до полной готовности курицы и смешайте с крупой.'],
 ['Паста с тунцом',18,{pasta:75,tuna:95,tom:110,oil:5},'Сварите пасту. Потушите нарезанные помидоры на масле, добавьте тунца без жидкости и пасту.'],
 ['Рис с фасолью',25,{rice:65,bean:130,veg:150,oil:5},'Сварите рис. Прогрейте овощи на масле под крышкой, добавьте промытую фасоль и рис.'],
 ['Минтай с кускусом',20,{fish:160,cous:65,carrot:90,oil:5},'Припустите тёртую морковь на масле. Добавьте кусочки рыбы и воду, тушите под крышкой до полной готовности. Запарьте кускус по инструкции.'],
 ['Кускус с фасолью и томатами',12,{cous:65,bean:140,tom:120,oil:5},'Запарьте кускус. Обжарьте томаты, добавьте фасоль без жидкости. Перемешайте с крупой.'],
 ['Овощная сковорода с яйцом',15,{veg:180,egg:100,cheese:20,bread:60,oil:4},'Прогрейте овощи на масле до мягкости. Добавьте взбитые яйца и сыр, готовьте под крышкой до схватывания яиц. Подайте с хлебом.'],
 ['Куриный суп с рисом',30,{chick:130,rice:45,carrot:80,pot:80},'Положите мелко нарезанное филе в воду, доведите до кипения. Добавьте рис и нарезанные овощи. Варите до готовности курицы и риса.'],
 ['Макароны с чечевицей',25,{pasta:65,lentil:45,tom:110,oil:5},'Отварите чечевицу и макароны. Потушите помидоры с маслом, добавьте чечевицу, разомните и смешайте с пастой.']];
const breakfastIds=new Set([0,1,2,3,4]);
breakfastIds.add(recipes.push(['Гречка с бананом',20,{buck:65,banana:90},'Сварите гречку на воде по инструкции на пачке. Разомните банан и смешайте с тёплой кашей.'])-1);
breakfastIds.add(recipes.push(['Рисовая каша с яблоком',25,{rice:60,apple:100},'Сварите рис на воде. Натрите яблоко и добавьте в кашу в конце варки.'])-1);
function stats(id){return Object.entries(recipes[id][2]).reduce((a,[k,g])=>a.map((v,i)=>v+foods[k][i+1]*g/100),[0,0,0])}
const allergenGroups={
 dairy:['Молочный белок',['milk','curd','cheese']],
 egg:['Яйца',['egg','pasta']],
 fish:['Рыба',['tuna','fish']],
 wheat:['Пшеница и глютен',['bread','pasta','cous','oats']],
 legumes:['Бобовые',['bean','lentil','veg']]
};
function mealPlan(s){
 const blocked=new Set([...s.dislikes,...s.allergyFoods,...s.allergies.flatMap(k=>allergenGroups[k][1])]);
 if(s.allergyFoods.includes('milk'))for(const k of allergenGroups.dairy[1])blocked.add(k);
 if(s.allergyFoods.includes('egg'))for(const k of allergenGroups.egg[1])blocked.add(k);
 const stock={...s.pantry},plan=[],uses=recipes.map(()=>0);
 const terms=s.want.toLowerCase().split(/[,;\s]+/).filter(t=>t.length>=3).map(t=>t.slice(0,5));
 for(let slot=0;slot<21;slot++){
  let best=null,high=-Infinity;
  recipes.forEach(([name,time,ingredients],id)=>{
   const keys=Object.keys(ingredients);
   if((slot%3===0)!==breakfastIds.has(id)||time>s.time||keys.some(k=>blocked.has(k)))return;
   const coverage=keys.reduce((sum,k)=>sum+Math.min(1,(stock[k]||0)/(ingredients[k]*s.people)),0)/keys.length;
   const description=(name+' '+keys.map(k=>foods[k][0]).join(' ')).toLowerCase();
   const score=10*coverage+2*terms.filter(t=>description.includes(t)).length-uses[id]*2-(plan.slice(-3).includes(id)?2:0);
   if(score>high){high=score;best=id}
  });
  plan.push(best);
  if(best===null)continue;
  uses[best]++;
  for(const [k,g] of Object.entries(recipes[best][2]))stock[k]=Math.max(0,(stock[k]||0)-g*s.people);
 }
 return plan;
}
function quantities(s){
 const out={};
 for(const id of s.plan)if(id!==null)for(const [k,g] of Object.entries(recipes[id][2]))out[k]=(out[k]||0)+g*s.people;
 return out;
}
function missing(s){
 return Object.entries(quantities(s)).map(([k,g])=>[k,Math.max(0,g-(s.pantry[k]||0))]).filter(([,g])=>g>0);
}

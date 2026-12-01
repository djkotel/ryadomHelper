const vvEndpoint='https://mcp.vkusvill.ru/mcp';
let vvSession='',rpcId=0,vvVersion='2025-03-26';
async function rpc(method,params,notify=false){
 const headers={'Content-Type':'application/json',Accept:'application/json, text/event-stream'};
 if(vvSession)headers['Mcp-Session-Id']=vvSession;
 if(method!=='initialize')headers['MCP-Protocol-Version']=vvVersion;
 const response=await fetch(vvEndpoint,{method:'POST',headers,signal:AbortSignal.timeout(18000),body:JSON.stringify({jsonrpc:'2.0',...(notify?{}:{id:++rpcId}),method,params})});
 if(!response.ok)throw Error('Магазин ответил '+response.status);
 vvSession=response.headers.get('Mcp-Session-Id')||vvSession;
 if(notify)return;
 const body=await response.text();
 const reply=body.trimStart().startsWith('{')?JSON.parse(body):body.split(/\r?\n/).filter(l=>l.startsWith('data:')).map(l=>JSON.parse(l.slice(5))).find(o=>o.result||o.error);
 if(!reply?.result||reply.result.isError)throw Error('Магазин не вернул результат');
 return reply.result;
}
async function vvConnect(){vvSession='';const result=await rpc('initialize',{protocolVersion:vvVersion,capabilities:{},clientInfo:{name:'family-planner',version:'1.0'}});vvVersion=result.protocolVersion;await rpc('notifications/initialized',{},true)}
async function vvTool(name,args){const r=await rpc('tools/call',{name,arguments:args});if(r.structuredContent)return r.structuredContent;const t=r.content?.find(x=>x.type==='text')?.text||'';try{return JSON.parse(t)}catch{return t}}
function vvItems(data){if(typeof data==='string'){try{return vvItems(JSON.parse(data))}catch{return []}}if(Array.isArray(data))return data;if(!data||typeof data!=='object')return [];return vvItems(data.items??data.products??data.data??[])}
function vvProduct(x){const price=Number(x.price?.current??x.price);return {id:Number(x.id??x.xml_id),name:x.name??x.title,price,old:Number(x.price?.old??x.old_price??0),unit:String(x.unit??x.measure??''),weight:typeof x.weight==='string'?x.weight:''}}
function vvLink(x){if(typeof x==='string'){const links=x.match(/https:\/\/[^\s"<>]+/g)||[];for(const raw of links){try{const u=new URL(raw.replace(/[)\].,]+$/,''));if(u.hostname==='vkusvill.ru'||u.hostname.endsWith('.vkusvill.ru'))return u.href}catch{}}}else if(x&&typeof x==='object'){for(const v of Object.values(x)){const u=vvLink(v);if(u)return u}}return ''}

const shopHosts={'Лента':'lenta.com','Перекрёсток':'www.perekrestok.ru','ВкусВилл':'vkusvill.ru'};
const maxPriceAge=2*60*60*1000;
let importedPrices=null, activeQuotes={};
function validPrice(row,store){
 if(!row||!Number.isFinite(row.price)||row.price<=0||!['кг','шт','уп'].includes(row.unit)||!row.name)return false;
 const age=Date.now()-Date.parse(row.checkedAt);
 try{return age>=0 && age<maxPriceAge && new URL(row.url).origin==='https://'+shopHosts[store]}catch{return false}
}
async function showPrices(){
 const container=$('#retail'),store=s.store,items=remaining();
 activeQuotes={};
 if(!items.length){container.textContent='Все продукты отмечены.';return}
 container.textContent='Загружаем цены…';
 let rows;
 try{
  if(location.protocol==='file:')rows=importedPrices;
  else{const response=await fetch('prices.json',{cache:'no-store',signal:AbortSignal.timeout(10000)});if(response.ok)rows=await response.json()}
 }catch{}
 if(!container.isConnected)return;
 activeQuotes=rows?.[store]||{};
 const fileInput=location.protocol==='file:'?'<label>Открыть файл цен с сайта<input type="file" id="price-file" accept=".json"></label>':'';
 container.innerHTML='<p><small>Цены публичного каталога. Адрес доставки может изменить цену.</small></p>'+items.map(([k,g])=>{
 const row=activeQuotes[k],title=foods[k][0]+' · нужно '+qty(k,g);
 if(!validPrice(row,store))return '<div class="line"><span>'+title+'</span><small>Цена недоступна</small></div>';
 const weight=row.unit==='кг';
 return '<div class="line"><div><b>'+title+'</b><br><a target="_blank" rel="noopener" href="'+esc(row.url)+'">'+esc(row.name)+'</a><br>'+rub(row.price)+' / '+esc(row.unit)+' '+esc(row.condition||'')+'<br><small>Проверено '+new Date(row.checkedAt).toLocaleString('ru-RU')+'</small><label>К покупке, '+row.unit+'<input data-amount="'+k+'" type="number" min="'+(weight?'0.001':'1')+'" step="'+(weight?'0.001':'1')+'" '+(weight?'value="'+(g/1000)+'"':'placeholder="Количество упаковок"')+'></label></div></div>';
 }).join('')+'<p id="quote-total"></p>'+fileInput;
 updateQuoteTotal();
}
function updateQuoteTotal(){
 const el=$('#quote-total');if(!el)return;
 let cents=0,covered=0;const items=remaining();
 for(const [k] of items){
 const input=document.querySelector('[data-amount="'+k+'"]'),row=activeQuotes[k];
 if(input&&validPrice(row,s.store)&&input.validity.valid&&input.valueAsNumber>0){
 cents+=Math.round(row.price*100*input.valueAsNumber);covered++}
 }
 el.textContent=covered===items.length?'Итого за товары: '+rub(cents/100)+' · '+(cents/100>s.budget?'выше бюджета на '+rub(cents/100-s.budget):'в пределах бюджета'):('Для итога нужны цена и количество каждой позиции. Заполнено '+covered+' из '+items.length+'.');
}
document.addEventListener('input',e=>{if(e.target.hasAttribute('data-amount'))updateQuoteTotal()});
document.addEventListener('change',async e=>{if(e.target.id!=='price-file')return;
 try{importedPrices=JSON.parse(await e.target.files[0].text())}catch{importedPrices=null}
 if(document.querySelector('#retail'))showPrices();
});
setInterval(()=>{if(document.querySelector('#quote-total')&&Object.entries(activeQuotes).some(([k,r])=>document.querySelector('[data-amount="'+k+'"]')&&!validPrice(r,s.store)))showPrices()},30000);

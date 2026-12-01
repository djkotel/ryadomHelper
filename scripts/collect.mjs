import {chromium} from 'playwright';
import {readFile, writeFile, rename} from 'node:fs/promises';
import {vkusvillOffer} from './vkusvill.mjs';
import {readOffer} from './parse.mjs';
const catalog = JSON.parse(await readFile(new URL('../products.json', import.meta.url)));
const browser = await chromium.launch();
const result = {};
try {
  await Promise.all(Object.entries(catalog).map(async ([store, products]) => {
    const context = await browser.newContext({locale:'ru-RU'});
    result[store] = {};
    const pending = Object.entries(products);
    async function worker() {
    while (pending.length) {
      const [ingredient,url] = pending.shift();
      const page = await context.newPage();
      try {
        if (store === 'ВкусВилл') {
          const response = await context.request.get(url,{timeout:15000});
          if (!response.ok()) throw Error('HTTP '+response.status());
          const offer = vkusvillOffer(await response.text(),url);
          if (offer) result[store][ingredient]={...offer,url,checkedAt:new Date().toISOString()};
          continue;
        }
        const response = await page.goto(url, {waitUntil:'domcontentloaded',timeout:20000});
        if (!response?.ok()) throw Error('HTTP '+response?.status());
        const id = address => new URL(address).pathname.match(/(\d+)\/?$/)?.[1]?.replace(/^0+/,'');
        const correctPage = () => new URL(page.url()).hostname === new URL(url).hostname && id(url) && id(page.url()) === id(url);
        const heading = page.locator('h1:visible').first();
        await heading.waitFor({timeout:8000});
        for (let attempt=0; attempt<4; attempt++) {
          const name = (await heading.innerText()).trim();
          const text = await heading.evaluate(node => {
            const marker = document.createTextNode('RYADOM_PRODUCT_START');
            node.append(marker);
            try { return document.body.innerText.split(marker.data)[1]?.slice(0,1800) || ''; }
            finally { marker.remove(); }
          });
          const offer = readOffer(text,store);
          if (correctPage() && name && offer) {
            result[store][ingredient]={...offer,name,url:page.url(),checkedAt:new Date().toISOString()};
            break;
          }
          await page.waitForTimeout(650);
        }
      } catch (error) { console.warn(store,ingredient,error.message.split('\n')[0]); }
      finally { await page.close(); }
    }
    }
    await Promise.all([worker(),worker()]);
    await context.close();
    console.log(store,Object.keys(result[store]).length,'/',Object.keys(products).length);
  }));
} finally { await browser.close(); }
// Keep a verified catalog quote through a temporary outage only during its freshness window.
let previous={};
try { previous=JSON.parse(await readFile('prices.json','utf8')); }
catch (error) { if (error.code!=='ENOENT') throw error; }
for (const [store,products] of Object.entries(catalog)) {
  for (const [key,url] of Object.entries(products)) {
    const row=previous[store]?.[key];
    const age=Date.now()-Date.parse(row?.checkedAt);
    if (!result[store][key] && row?.url===url && age>=0 && age<7200000) result[store][key]=row;
  }
}
await writeFile('prices.json.tmp',JSON.stringify(result)); await rename('prices.json.tmp','prices.json');

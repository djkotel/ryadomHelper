import {chromium} from 'playwright';
import {readFile, writeFile, rename} from 'node:fs/promises';
import {readOffer} from './parse.mjs';
const catalog = JSON.parse(await readFile(new URL('../products.json', import.meta.url)));
const browser = await chromium.launch();
const result = {};
try {
  await Promise.all(Object.entries(catalog).map(async ([store, products]) => {
    const context = await browser.newContext({locale:'ru-RU'});
    result[store] = {};
    for (const [ingredient, url] of Object.entries(products)) {
      const page = await context.newPage();
      try {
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
    await context.close();
    console.log(store,Object.keys(result[store]).length,'/',Object.keys(products).length);
  }));
} finally { await browser.close(); }
await writeFile('prices.json.tmp',JSON.stringify(result)); await rename('prices.json.tmp','prices.json');

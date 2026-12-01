export function vkusvillOffer(html, url) {
  const productId = new URL(url).pathname.match(/-(\d+)\/?$/)?.[1];
  if (!productId) return null;
  const detail = [...html.matchAll(/<div\b[^>]*\bdata-xmlid="(\d+)"[^>]*>/gi)].find(
    ([tag,id]) => id === productId && tag.includes('js-datalayer-product-detail')
  );
  const unit = detail?.[0].match(/\bdata-unit="(шт|кг|уп)"/)?.[1];
  if (!unit) return null;
  for (const [,json] of html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    let product;
    try { product=JSON.parse(json); } catch { continue; }
    const offer=product?.offers;
    if (product?.['@type'] !== 'Product' || typeof product.name!=='string' || !offer) continue;
    if (offer.url!==product.url || new URL(offer.url).origin!==new URL(url).origin ||
        !new URL(offer.url).pathname.endsWith('-'+productId+'/') ||
        offer.priceCurrency!=='RUB' || offer.availability!=='https://schema.org/InStock') continue;
    const price=Number(offer.price);
    if (Number.isFinite(price)&&price>0) return {name:product.name.replaceAll('&nbsp;',' '),price,unit,condition:''};
  }
  return null;
}

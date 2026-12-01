// The caller supplies only the visible section after the product's H1.
export function readOffer(text, store) {
  const section = text.split(/Похожие товары|С этим товаром|Пищевая ценность|Характеристики|Описание товара|В корзину/i)[0].slice(0, 900);
  if (/нет в наличии|раскупили|товар закончился|от \d+\s*(?:шт|кг)/i.test(section)) return null;
  const pattern = /(?<![\d.,])(\d{1,5})(?:[,.](\d{1,2})|\s+(\d{2})(?=\s*(?:₽|руб)))?\s*(?:₽|руб\.?)\s*\/\s*(шт|кг|уп)(?:\.|\b|(?=\s|$))/giu;
  const matches = [...section.matchAll(pattern)];
  if (matches.length !== 1) return null;
  const m = matches[0];
  const before = section.slice(0, m.index);
  if (/(?:^|[^№\d])\d+[ \u00a0\u202f]+$/.test(before) || /(?:старая цена|вместо)\s*$/i.test(before)) return null;
  const price = Number(m[1] + '.' + (m[2] || m[3] || '0'));
  if (store === 'Перекрёсток') {
    const current = before.match(/(?:^|\s)Цена\s+(\d{1,5})(?:[,.\s]+(\d{2}))?\s*₽\s*$/u);
    if (current && Number(current[1]+'.'+(current[2]||'0')) !== price) return null;
  }
  if (!Number.isFinite(price) || price <= 0) return null;
  return {price, unit:m[4], condition: store === 'Лента' && /с картой\s*№?\s*1/i.test(before) ? 'С Картой №1' : ''};
}

{
const $ = i => document.getElementById(i);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d } catch { return d } };
const keep = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} };

// Language: ?lang=en or ?lang=uk, then the last choice, then English.
const asked = new URLSearchParams(location.search).get('lang');
let uk = ['uk', 'en'].includes(asked) ? asked == 'uk' : read('ttt-lang', 'en') == 'uk';
const t = (a, b) => uk ? a : b, tt = p => p[uk ? 0 : 1];
const num = n => n.toLocaleString(uk ? 'uk-UA' : 'en-US');
const pct = n => { const s = (n < 10 ? n.toFixed(1) : n.toFixed(0)).replace('.0', ''); return (uk ? s.replace('.', ',') : s) + '%' };
// Ukrainian has three forms, English two.
const many = (n, a, b, c, one, more) => `${num(n)} ${uk ? n % 10 == 1 && n % 100 != 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c : n == 1 ? one : more}`;
const coins = n => many(n, 'монета', 'монети', 'монет', 'coin', 'coins');
const cost = ([c, s]) => `${t(num(c) + ' ' + coins(c).split(' ').pop(), coins(c))} ${t('і', 'and')} ${num(s)} Scrap`;
const priceOf = d => d.n ? cost([d.price, d.scrap]) : coins(0);
const sec = n => num(Math.round(n * 10) / 10) + t(' с', ' s');
const date = () => new Date(AS_OF + 'T12:00').toLocaleDateString(uk ? 'uk-UA' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const img = (i, alt, w, more = '') => `<img src="img/${i}.webp" alt="${esc(alt)}" width="${w}" height="${w}"${more}>`;
const planned = () => `<span class="tag">${t('Заплановано', 'Planned')}</span>`;

const S = Object.assign({ cond: 100, dirt: 0, sort: 'rarity', speed: 0, cart: 0, pres: 0 }, read('ttt-view', {}));
const F = { q: '', rar: '', kind: '', use: '', sq: '', show: '' };
const save = () => keep('ttt-view', S);

/* ---------- items ---------- */
const RAR = { Common: 1, Uncommon: 2, Rare: 4, Epic: 10 };
const CAT = { Clothing: ['Одяг', 'Clothing'], Kitchenware: ['Кухня', 'Kitchenware'], Parts: ['Деталі', 'Parts'], Decor: ['Декор', 'Decor'], Appliance: ['Техніка', 'Appliances'], Artifact: ['Артефакти', 'Artifacts'] };
const FX = { Luck: ['удача', 'luck'], SalePrice: ['ціна продажу', 'sale price'], Digging: ['копання', 'digging'], WalkSpeed: ['швидкість бігу', 'walking speed'], Backpack: ['рюкзак', 'backpack'], Cart: ['віз', 'cart'], Storage: ['склад', 'storage'], StationSpeed: ['швидкість станцій', 'station speed'] };
// The same whole-number formula as in the game.
const value = d => Math.floor(d.base * RAR[d.rarity] * 100 * (5000 + 50 * S.cond) * (5000 + 50 * (100 - S.dirt)) / (100 * 1e8));
// The colors around the museum, as in ExhibitEffects.Colors of the game.
const FX_COLOR = { Luck: '4FD25E', SalePrice: 'FFC22E', Digging: 'E8772E', WalkSpeed: '4CCBF2', Backpack: 'EE5350', Cart: 'F283C6', Storage: '4A6FE3', StationSpeed: 'A162EE' };
const fx = d => (d.fx || []).map(([k, v]) => `${tt(FX[k])} ${v}`).join(', ');
const badge = r => `<span class="rar ${r}">${'<i></i>'.repeat(Object.keys(RAR).indexOf(r) + 1)}${r}</span>`;
const things = n => many(n, 'предмет', 'предмети', 'предметів', 'item', 'items');
// What is made of a part, and what a recipe takes.
const MADE = { MetalCart: ['metal_cart', 'металевий віз', 'metal cart'], CircuitBoard: ['circuit_board', 'плата', 'circuit board'], RobotHorse: ['robot_horse', 'робот-кінь', 'robot horse'], CartBody: ['robotic_cart_1', 'корпус роботизованого воза', 'body of the robotic cart'], CartBrain: ['robotic_cart_1', 'мозок роботизованого воза', 'brain of the robotic cart'], RoboticCart2: ['robotic_cart_2', 'кожен наступний рівень роботизованого воза', 'each next level of the robotic cart'] };
const link = (id, name, n) => `<a href="#${id}">${esc(name)}</a>${n ? ' ×' + n : ''}`;
const usedIn = id => Object.entries(MADE).map(([k, [to, a, b]]) => { const p = CARTS.recipes[k].parts.find(x => x[0] == id); return p && link(to, t(a, b), p[1]) }).filter(Boolean);
const needs = k => CARTS.recipes[k].parts.map(([id, n]) => link(id, ITEMS.find(d => d.id == id).name, n)).join(', ');
const head = (id, name) => `<h3><a href="#${id}">${esc(name)}</a></h3>`;
const facts = (l, c = '') => `<dl class="${c}">${l.map(([a, b, w]) => `<div${w ? ' class="wide"' : ''}><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;

const itemCard = d => `<article id="${d.id}"><div class="pic">${img(d.id, d.name, 480)}</div>
<div>${head(d.id, d.name)}<div class="tags">${badge(d.rarity)}<span>${tt(CAT[d.cat])}</span></div><p>${esc(tt(ITEM_TEXT[d.id]))}</p><div class="price"><b data-v="value"></b><span data-v="when"></span></div></div>
${facts([[t('У магазині', 'In your shop'), '<span data-v="shop"></span>'], [t('За замовлення', 'For an order'), '<span data-v="order"></span>'], [t('Переробка', 'Recycling'), d.scrap + ' Scrap'],
[t('Шанс на звалищі', 'Chance in the yard'), pct(d.yard)], [t('З усією удачею', 'With full luck'), pct(d.lucky)], [t('Рідкісний вантаж', 'Rare truck load'), pct(d.rare)],
[t('Викопати', 'To dig up'), many(d.digs, 'удар', 'удари', 'ударів', 'swing', 'swings')], [t('Перенести', 'To carry'), d.size == 'Small' ? t('Рюкзак або віз', 'Backpack or cart') : t('Лише віз', 'Cart only')], [t('Базова ціна', 'Base price'), d.base]])}
${d.fx ? `<p class="use"><b>${t('У музеї:', 'In the museum:')}</b> ${fx(d)}</p>` : d.robot ? `<p class="use"><b>${t('Для роботів:', 'For robots:')}</b> ${t('на кожного робота і на кожне його покращення йде по одному корпусу, мотору й мозку', 'every robot, and every upgrade of its quality, takes one shell, one motor and one brain')}</p>` : ''}
${usedIn(d.id).length ? `<p class="use"><b>${t('Деталь для:', 'Part of:')}</b> ${usedIn(d.id).join(', ')}</p>` : ''}</article>`;
const partCard = d => `<article id="${d.id}"${d.made ? '' : ' class="plan"'}><div class="pic">${img(d.id, tt(d.name), 480)}</div>
<div>${head(d.id, tt(d.name))}<div class="tags">${d.made ? `<span class="tag">${t('Роблять на станції', 'Made at a station')}</span>` : planned()}</div><p>${esc(tt(d.text))}</p></div>
${d.made ? facts([[t('Звідки', 'Where from'), t('Станція чипів', 'Chip station')], [t('Відкриється', 'Opens at'), 'Prestige ' + CARTS.recipes[d.made].prestige]], 'two') + `<p class="use"><b>${t('Потрібно:', 'It takes:')}</b> ${needs(d.made)}</p>` : ''}</article>`;

const itemPrices = () => {
  for (const d of ITEMS) {
    const c = $(d.id); if (!c) continue;
    const v = value(d), put = (k, x) => c.querySelector(`[data-v=${k}]`).textContent = x;
    put('value', num(v)); put('when', `${coins(v).split(/\s/).pop()} ${t(`при стані ${S.cond}% і бруді ${S.dirt}%`, `at ${S.cond}% condition and ${S.dirt}% dirt`)}`);
    put('shop', `${num(Math.ceil(v / 2))}–${num(Math.floor(v * 1.5))}`); put('order', num(Math.floor(v * 1.5)));
  }
  for (const k of ['cond', 'dirt']) { $(k).value = S[k]; $(k + 'v').textContent = S[k] + '%' }
  $('best').setAttribute('aria-pressed', S.cond == 100 && S.dirt == 0); $('fresh').setAttribute('aria-pressed', S.cond == 50 && S.dirt == 70); save();
};
const ORDER = { price: (a, b) => value(b) - value(a), cheap: (a, b) => value(a) - value(b), often: (a, b) => b.yard - a.yard, seldom: (a, b) => a.yard - b.yard, scrap: (a, b) => b.scrap - a.scrap, name: (a, b) => a.name.localeCompare(b.name) };
const SORT = { rarity: ['За рідкістю', 'By rarity'], price: ['Спершу дорожчі', 'Most valuable first'], cheap: ['Спершу дешевші', 'Cheapest first'], often: ['Спершу частіші', 'Most common first'], seldom: ['Спершу рідкісніші', 'Hardest to find first'], scrap: ['Спершу більше Scrap', 'Most Scrap first'], name: ['За назвою', 'By name'] };
const none = () => `<p id="none">${t('Нічого не знайдено.', 'Nothing found.')} <button data-clear>${t('Скинути фільтри', 'Clear filters')}</button></p>`;
const section = (h, p, cards) => `<div class="group"><h2>${h}</h2><p>${p}</p></div><div class="list">${cards.join('')}</div>`;
const has = (q, l) => !q || l.flat().join(' ').toLowerCase().includes(q);
const itemList = () => {
  const q = F.q.trim().toLowerCase();
  const show = ITEMS.filter(d => (!F.rar || d.rarity == F.rar) && (!F.kind || d.cat == F.kind) && (!F.use || (F.use == 'museum' ? d.fx : F.use == 'robot' ? d.robot : F.use == 'cart' ? usedIn(d.id).length : d.size == F.use)) && has(q, [d.name, ITEM_TEXT[d.id], CAT[d.cat], fx(d)]));
  const soon = F.rar || F.kind || !['', 'cart'].includes(F.use) ? [] : PARTS.filter(d => has(q, [d.name, d.text]));
  let h = '';
  if (S.sort == 'rarity') for (const r in RAR) { const l = show.filter(d => d.rarity == r).sort((a, b) => b.yard - a.yard); if (l.length) h += section(r, t(`${things(l.length)}, разом ${pct(l.reduce((s, d) => s + d.yard, 0))} знахідок, ціна ×${RAR[r]}`, `${things(l.length)}, together ${pct(l.reduce((s, d) => s + d.yard, 0))} of all finds, price ×${RAR[r]}`), l.map(itemCard)) }
  else if (show.length) h += section(tt(SORT[S.sort]), things(show.length), show.sort(ORDER[S.sort]).map(itemCard));
  if (soon.length) h += section(t('Не зі звалища', 'Not from the junkyard'), t('Це роблять на станції зі знахідок.', 'These are made from finds at a station.'), soon.map(partCard));
  $('list').innerHTML = h || none();
  for (const b of $('rar').children) b.setAttribute('aria-pressed', b.dataset.r == F.rar);
  itemPrices();
};
const options = (l, v) => l.map(([k, n]) => `<option value="${k}"${k == v ? ' selected' : ''}>${n}</option>`).join('');
const itemsPage = () => `<header class="wrap"><h1>${t('Предмети', 'Items')}</h1>
<p>${t(`Усі ${ITEMS.length} знахідок зі звалища: скільки коштують, як часто трапляються і для чого потрібні. Назви такі, як у грі. З деяких збирають <a href="#metal_cart">вози</a> й <a href="#robot_horse">робота-коня</a>.`, `All ${ITEMS.length} finds of the junkyard: what they are worth, how often they turn up and what they are good for. Some of them are parts for <a href="#metal_cart">carts</a> and the <a href="#robot_horse">robot horse</a>.`)}</p>
<div class="shelf items">${[...ITEMS, ...PARTS].map(d => { const n = Array.isArray(d.name) ? tt(d.name) : d.name; return `<a href="#${d.id}" title="${esc(n)}">${img(d.id, n, 84)}</a>` }).join('')}</div>
<div class="tools"><input type="search" id="q" value="${esc(F.q)}" placeholder="${t('Пошук за назвою чи описом', 'Search by name or description')}" aria-label="${t('Пошук', 'Search')}">
<span id="rar" class="tools" role="group" aria-label="${t('Рідкість', 'Rarity')}">${Object.keys(RAR).map(r => `<button class="${r}" data-r="${r}">${r}</button>`).join('')}</span>
<select id="kind" aria-label="${t('Категорія', 'Category')}">${options([['', t('Усі категорії', 'All categories')], ...Object.entries(CAT).map(([k, v]) => [k, tt(v)])], F.kind)}</select>
<select id="use" aria-label="${t('Для чого', 'Use')}">${options([['', t('Розмір і роль', 'Size and use')], ['Small', t('Малі, у рюкзак', 'Small, fit the backpack')], ['Large', t('Великі, лише возом', 'Large, cart only')], ['museum', t('Для музею', 'For the museum')], ['robot', t('Деталі роботів', 'Robot parts')], ['cart', t('Деталі возів, коня й плат', 'Parts of carts, horse and boards')]], F.use)}</select>
<select id="sort" aria-label="${t('Порядок', 'Order')}">${options(Object.entries(SORT).map(([k, v]) => [k, tt(v)]), S.sort)}</select></div></header>
<main class="wrap" id="list" style="padding-top:0"></main>
<section class="wrap"><h2>${t('Як це рахується', 'How it is counted')}</h2><div class="facts">${[
  [t('Ціна', 'Value'), t('Базова ціна × рідкість × стан × чистота. Зовсім зламаний предмет втрачає половину ціни, зовсім брудний ще половину.', 'Base price × rarity × condition × cleanness. A fully broken item loses half of its value, a fully dirty one half again.')],
  [t('Знахідка', 'A fresh find'), t('Щойно викопаний предмет має стан від 20 до 80% і бруд від 40 до 100%. Удари пораховані для початкової лопати, з останнім покращенням вистачає одного.', 'Just dug up, an item has 20 to 80% condition and 40 to 100% dirt. Swings are for the first shovel; with the last upgrade one swing is enough.')],
  [t('Шанси', 'Chances'), t('«Уся удача» означає дошку покращень на останньому рівні, без музею. Шанс деталей роботів від удачі не змінюється. Рідкісний вантаж привозить кожна четверта вантажівка. Числа на картках для звичайних куп.', '“Full luck” is the last level on the upgrade board, without the museum. Luck does not change the chance of robot parts. Every fourth truck brings a rare load. The numbers on the cards are for ordinary mounds.')],
  [t('Купи Rare та Epic', 'Rare and Epic mounds'), t('Із купи з синьою обводкою завжди випадає Rare, із фіолетовою Epic. Синіх 7 на сто куп, фіолетових 3. Деталей роботів у них немає.', 'A mound with a blue outline always gives a Rare item, one with a purple outline an Epic one. 7 mounds in a hundred are blue, 3 are purple. They hold no robot parts.')],
  [t('Продаж', 'Selling'), t('У магазині ти сам ставиш від 50 до 150% ціни. Замовлення платить 150%. На аукціоні ставки доходять до 500%, а продавець віддає 5% комісії.', 'In your shop you ask for 50 to 150% of the value. An order pays 150%. At the auction bids go up to 500%, and the seller pays a fee of 5%.')],
  [t('Місце', 'Room'), t('У рюкзаку кожна мала річ займає одне місце. У возі й на складі мала річ займає 1, велика 3.', 'In the backpack every small item takes one place. In the cart and the storage a small item takes 1, a large one 3.')],
  [t('Музей', 'Museum'), t('Туди можна поставити лише Rare та Epic, повністю чисті й полагоджені, крім деталей роботів. Другий такий самий експонат ефекту не додає.', 'It takes only Rare and Epic items that are fully clean and repaired, and no robot parts. A second copy of an exhibit adds no effect.')],
].map(([a, b]) => `<div><h3>${a}</h3><p>${b}</p></div>`).join('')}</div></section>
<div class="bar"><label for="cond">${t('Стан предмета', 'Condition')} <span id="condv"></span><input type="range" id="cond" min="0" max="100"></label><label for="dirt">${t('Бруд на ньому', 'Dirt')} <span id="dirtv"></span><input type="range" id="dirt" min="0" max="100"></label><button id="best">${t('Ідеальний', 'Perfect')}</button><button id="fresh">${t('Щойно викопаний', 'Just dug up')}</button></div>`;

/* ---------- stations ---------- */
const G = STATIONS;
const jobTime = ([s]) => s * 100 / G.speed[S.speed];
const all = ([s, a]) => { const n = Math.ceil(100 / a); return `${sec(jobTime([s]) * n)}, ${many(n, 'раз', 'рази', 'разів', 'time', 'times')}` };
const room = k => () => num(G.cart[S.cart] * k), large = k => () => num(Math.floor(G.cart[S.cart] * k / 3));
const opens = p => () => `Prestige ${p}`;
const START = () => t('Є від початку', 'There from the start');
const stations = () => {
  const plot = t('Місце на ділянці', 'Room on the plot'), studs = (a, b) => t(`${a} × ${b} студів`, `${a} × ${b} studs`), have = t('Скільки можна мати', 'How many you can have'), get = t('Як отримати', 'How to get it');
  const cap = t('Місткість', 'Capacity'), big = t('Великих речей', 'Large items'), price = t('Ціна', 'Price'), pace = t('Швидкість додому', 'Speed on its way home'), open = t('Відкриється', 'Opens at'), buy = t('Де купити', 'Where to buy'), man = t('У діда із замовленнями', 'From the old man with the orders'), built = t('Де зібрати', 'Where to build it'), same = t('Стільки, як', 'As much as');
  const C = CARTS, parts = k => `<b>${t('Деталі:', 'Parts:')}</b> ${needs(k)}`, run = n => t(`${C.robotic[n - 1][1]} студів/с`, `${C.robotic[n - 1][1]} studs/s`), alone = n => [t('Вивантажує сам', 'Unloads by itself'), t(`${sec(G.unload[0] * 100 / C.robotic[n - 1][2])} мала, ${sec(G.unload[1] * 100 / C.robotic[n - 1][2])} велика`, `${sec(G.unload[0] * 100 / C.robotic[n - 1][2])} small, ${sec(G.unload[1] * 100 / C.robotic[n - 1][2])} large`)], better = n => `<b>${t(`З рівня ${n - 1}:`, `From level ${n - 1}:`)}</b> ${cost(C.recipes['RoboticCart' + n].price)}, ${needs('RoboticCart' + n)}.`;
  const next = t(`наступна коштує ${cost(G.station)}, кожна далі дорожча ще на стільки ж`, `the second costs ${cost(G.station)}, and every further one that much more`);
  return [
{ id: 'cleaning_station', g: 'work', name: t('Станція очищення', 'Cleaning station'), text: t('Змиває бруд із речей. Зовсім брудна річ коштує лише половину.', 'Washes the dirt off. A fully dirty item is worth only half.'), facts: [[t('Одна робота', 'One job'), () => sec(jobTime(G.clean))], [t('За одну роботу', 'Each job'), t(`−${G.clean[1]}% бруду`, `−${G.clean[1]}% dirt`)], [t('Відмити повністю', 'To get it fully clean'), () => all(G.clean)], [have, () => G.limits[S.pres]], [plot, studs(10, 8)], [get, START()]], use: `<b>${t('Ще одна:', 'One more:')}</b> ${next}. ${t('Допомагає робот-прибиральник.', 'A cleaning robot can help.')}` },
{ id: 'repair_bench', g: 'work', name: t('Стіл ремонту', 'Repair bench'), text: t('Лагодить зламані речі. Повністю зламана річ втрачає половину ціни.', 'Mends broken things. A fully broken item loses half of its value.'), facts: [[t('Одна робота', 'One job'), () => sec(jobTime(G.repair))], [t('За одну роботу', 'Each job'), t(`+${G.repair[1]}% стану`, `+${G.repair[1]}% condition`)], [t('Полагодити з нуля', 'To repair it from zero'), () => all(G.repair)], [have, () => G.limits[S.pres]], [plot, studs(6, 6)], [get, START()]], use: `<b>${t('Ще один:', 'One more:')}</b> ${t(next.replace('наступна', 'наступний').replace('кожна далі дорожча', 'кожен далі дорожчий'), next)}. ${t('Допомагає робот-механік.', 'A repair robot can help.')}` },
{ id: 'recycler', g: 'work', name: t('Переробник', 'Recycler'), text: t('Перетворює річ на Scrap. Назад її не повернути, тому гра перепитує.', 'Turns an item into Scrap. There is no way back, so the game asks first.'), facts: [[t('Мала річ', 'Small item'), sec(G.recycle[0])], [t('Велика річ', 'Large item'), sec(G.recycle[1])], [have, 1], [plot, studs(12, 10)], [get, START()]], use: `<b>Scrap:</b> ${t('кожен предмет дає свою кількість, стан і бруд її не змінюють. Покращення станцій на час не діє.', 'every kind of item gives its own amount, whatever its condition and dirt. The station upgrade does not make it faster.')}` },

{ id: 'storage', g: 'place', name: t('Склад', 'Storage'), text: t('Сюди привозять знахідки. Звідси вони йдуть на станції, у магазин, музей чи на аукціон.', 'Bring your finds here. From here they go to the stations, the shop, the museum or the auction.'), facts: [[cap, t(`Від ${G.storage[0]} до ${num(G.storage.at(-1))}`, `${G.storage[0]} to ${num(G.storage.at(-1))}`)], [t('Вивантажити малу', 'Unload a small item'), sec(G.unload[0])], [t('Вивантажити велику', 'Unload a large item'), sec(G.unload[1])]], use: `<b>${t('Вивантаження:', 'Unloading:')}</b> ${t('треба почекати поруч. Якщо відійдеш, решта лишиться в рюкзаку чи возі.', 'wait beside it. If you walk away, the rest stays in the backpack or the cart.')}<br><b>${t('Росте:', 'It grows:')}</b> ${t('спершу це одна шафка. З кожним покращенням вона стає вищою, ширшою або довшою. Твої речі видно на полицях, найрідкісніші й найчистіші перші.', 'it starts as one shelf and gets higher, wider or longer with every upgrade. Your things are seen on it, the rarest and cleanest first.')}` },
{ id: 'shop', g: 'place', name: t('Магазин', 'Shop'), text: t('Прилавок біля фіртки. Покупці приходять самі й забирають виставлене.', 'The counter beside your gate. Buyers come by themselves and take what is on display.'), facts: [[t('Місць на прилавку', 'Display slots'), t(`Від ${G.shop[0]} до ${G.shop.at(-1)}`, `${G.shop[0]} to ${G.shop.at(-1)}`)], [t('Твоя ціна', 'Your price'), t('50–150% вартості', '50–150% of the value')], [t('Продаж за 100%', 'Sold at 100%'), t('Близько 60 с', 'In about 60 s')]], use: `<b>${t('Час продажу:', 'Time to sell:')}</b> ${t('близько 38 с за 50% ціни і 98 с за 150%. Більше місць відкривається з Prestige.', 'about 38 s at 50% of the value and 98 s at 150%. Prestige opens more slots.')}` },
{ id: 'upgrade_board', g: 'place', name: t('Дошка покращень', 'Upgrade board'), text: t('Рюкзак, віз, склад, швидкість станцій, лопата, удача, місця в магазині й роботи поруч.', 'Backpack, cart, storage, station speed, shovel, luck, display slots and robots with you.'), facts: [[t('Видів покращень', 'Kinds of upgrades'), 8], [t('Рівнів у кожному', 'Levels of each'), t('10, роботи 4', '10, robots 4')], [plot, studs(6, 2)]], use: `<b>${t('Усе разом:', 'All together:')}</b> ${t('22 943 монети і 925 Scrap за всі, крім роботів поруч. Prestige скидає покращення.', '22,943 coins and 925 Scrap for all but the robots with you. Prestige resets the upgrades.')} <b>${t('Рюкзак:', 'Backpack:')}</b> ${t('на спині він росте з кожним покращенням, а з останнім стає завбільшки з персонажа.', 'on your back it grows with every upgrade, and with the last one it is as big as your character.')}` },
{ id: 'auction_board', g: 'place', name: t('Дошка аукціону', 'Auction board'), text: t('Торгівля з гравцями всіх серверів. Виграє найвища ставка.', 'Trade with the players of all servers. The highest bid wins.'), facts: [[t('Перша ціна', 'First price'), t('50–150% вартості', '50–150% of the value')], [t('Найвища ставка', 'Highest bid'), t('500% вартості', '500% of the value')], [t('Час лота', 'Time of a lot'), t('1, 8 або 24 год', '1, 8 or 24 h')], [t('Комісія', 'Fee'), '5%'], [t('Лотів одночасно', 'Lots at once'), t('До 5', 'Up to 5')], [plot, studs(6, 2)]] },
{ id: 'museum', g: 'place', name: t('Музей', 'Museum'), text: t('Повністю чисті й полагоджені Rare та Epic дають тут ефекти: удачу, швидкість, місткість, ціну.', 'Fully clean and repaired Rare and Epic items give effects here: luck, speed, room, price.'), facts: [[t('Місць, найбільше', 'Slots, at most'), () => LEVELS[S.pres].museum], [t('Перше місце', 'First slot'), t('Безкоштовне', 'Free')], [t('Решта місць', 'Further slots'), t('За монети і Scrap', 'For coins and Scrap')]], use: `<b>${t('Росте:', 'It grows:')}</b> ${t('кожне нове місце добудовує будівлю. Prestige музей не чіпає.', 'every new slot adds to the building. Prestige leaves the museum alone.')}<br><b>${t('Сяє:', 'It glows:')}</b> ${t('іскри навколо будівлі показують, які ефекти дають експонати.', 'sparks around the building show which effects the exhibits give.')} <span class="colors">${Object.keys(FX_COLOR).map(k => `<span><i style="background:#${FX_COLOR[k]}"></i>${tt(FX[k])}</span>`).join('')}</span>` },
{ id: 'prestige_stand', pic: 'stand_5', g: 'place', name: t('Стійка Prestige', 'Prestige stand'), text: t("Обмін усього, крім музею та скриньки, на новий рівень. З кожним рівнем стійка гарніша, на картинці п'ятий.", 'Trade everything but the museum and the chest for a new level. The stand gets finer every time; the picture shows level 5.'), facts: [[t('Рівнів', 'Levels'), LEVELS.length - 1], [t('Перший коштує', 'The first costs'), priceOf(LEVELS[1])], [t("Дев'ятий коштує", 'The ninth costs'), priceOf(LEVELS.at(-1))]], use: t('Усі рівні й що вони дають: <a href="#prestige">Prestige</a>.', 'All levels and what they give: <a href="#prestige">Prestige</a>.') },
{ id: 'chest', pic: 'chest_5', g: 'place', name: t('Скринька', 'Chest'), text: t("Те, що в ній лежить, лишається після Prestige. З кожним рівнем скринька гарніша, на картинці п'ятий.", 'What lies in it stays after a Prestige. The chest gets finer with every level; the picture shows level 5.'), facts: [[t('Місць', 'Places'), () => chestPlaces(S.pres) || t('Замкнена', 'Locked')], [t('Відкриває', 'Opens at'), 'Prestige 1'], [t('Найбільше', 'At most'), t('6, з Prestige 4', '6, from Prestige 4')]], use: `<b>${t('Покласти:', 'Put in:')}</b> ${t('з рюкзака, складу або воза, що стоїть поруч. Велика річ займає одне місце, як і мала.', 'from the backpack, the storage or a cart that stands beside it. A large item takes one place, like a small one.')} <b>${t('Забрати:', 'Take out:')}</b> ${t('на склад.', 'into the storage.')}` },

{ id: 'wooden_cart', g: 'cart', k: 1, name: t("Дерев'яний віз", 'Wooden cart'), text: t('Є в кожного від початку. Великі речі можна везти тільки возом, у рюкзак вони не влазять.', 'Everybody has one from the start. Large items go only into the cart, they do not fit the backpack.'), facts: [[cap, room(1)], [big, large(1)], [t('Твоя швидкість', 'Your speed'), t('Не змінюється', 'Stays the same')]], use: `<b>${t('Найбільше:', 'At most:')}</b> ${t(`${G.cart.at(-1)} місць з усіма покращеннями.`, `room for ${G.cart.at(-1)} with all upgrades.`)}<br><b>${t('Завантаження:', 'Loading:')}</b> ${t('речі з рюкзака переходять у віз по одній, як і на склад. Почекай поруч.', 'things go from the backpack into the cart one by one, like into the storage. Wait beside it.')}` },
{ id: 'metal_cart', g: 'cart', k: C.metal, name: t('Металевий віз', 'Metal cart'), text: t("Сільський віз, зварений з автозапчастин. Удвічі більший за дерев'яний, але тягнути важче. Його може тягти й робот-кінь.", 'A farm wagon welded from car parts. Twice as big as the wooden one, but harder to pull. The robot horse can pull it too.'), facts: [[cap, room(C.metal)], [big, large(C.metal)], [t('Твоя швидкість', 'Your speed'), t(`−${100 - C.pull}%, поки тягнеш`, `−${100 - C.pull}% while you pull`)], [open, opens(C.recipes.MetalCart.prestige)], [built, t('Верстат по металу', 'Metalworking bench')]], use: parts('MetalCart') },
{ id: 'robot_horse', g: 'cart', name: t('Робот-кінь', 'Robot horse'), text: t("Бочка на колесах із пружинами. Тягне дерев'яний чи металевий віз слідом за тобою, а ти йдеш зі звичайною швидкістю. Підійди до коня й скажи йому йти або стояти.", 'A barrel on wheels with springs. It pulls the wooden or the metal cart behind you, while you walk at your normal speed. Go up to the horse and tell it to follow or to stay.'), facts: [[open, opens(C.recipes.RobotHorse.prestige)], [built, t('Верстат по металу', 'Metalworking bench')]], use: `${parts('RobotHorse')}, ${link('circuit_board', t('плата', 'circuit board'), 1)}` },

{ id: 'metalworking_bench', g: 'new', name: t('Верстат по металу', 'Metalworking bench'), text: t('Гарячий прес. На ньому збирають металевий віз, коня і корпус роботизованого воза.', 'A hot press. It makes the metal cart, the horse and the body of the robotic cart.'), facts: [[price, cost(C.benches.MetalworkingBench)], [open, opens(C.recipes.MetalCart.prestige)], [buy, man], [have, 1]] },
{ id: 'chip_station', g: 'new', name: t('Станція чипів', 'Chip station'), text: t('Принтер плат. Друкує плату для коня і мозок роботизованого воза.', 'A printer for boards. It prints the board of the horse and the brain of the robotic cart.'), facts: [[price, cost(C.benches.ChipStation)], [open, opens(C.recipes.CircuitBoard.prestige)], [buy, man], [have, 1]], use: `<b>${t('Плата:', 'Circuit board:')}</b> ${needs('CircuitBoard')}` },

{ id: 'robotic_cart_1', g: 'robo', k: C.robotic[0][0], name: t('Рівень 1: мотлох', 'Level 1: junk'), text: t('Різні колеса, дошки й іржавий лист, а замість голови стара мікрохвильовка.', 'Odd wheels, planks and a rusty sheet, with an old microwave for a head.'), facts: [[cap, room(C.robotic[0][0])], [big, large(C.robotic[0][0])], [same, t("Дерев'яний віз", 'Wooden cart')], [pace, run(1)], alone(1)], use: `<b>${t('Корпус, на верстаті:', 'Body, at the metalworking bench:')}</b> ${needs('CartBody')}. <b>${t('Мозок, на станції чипів:', 'Brain, at the chip station:')}</b> ${needs('CartBrain')}. ${t('Потім з\'єднай їх на верстаті.', 'Then put them together at the metalworking bench.')}` },
{ id: 'robotic_cart_2', g: 'robo', k: C.robotic[1][0], name: t('Рівень 2: іржавий метал', 'Level 2: rusty metal'), text: t('Увесь з одного металу, на шести однакових колесах, але ще іржавий.', 'All of one metal, on six equal wheels, but still rusty.'), facts: [[cap, room(C.robotic[1][0])], [big, large(C.robotic[1][0])], [same, t('Металевий віз', 'Metal cart')], [pace, run(2)], alone(2)], use: better(2) },
{ id: 'robotic_cart_3', g: 'robo', k: C.robotic[2][0], name: t('Рівень 3: чистий метал', 'Level 3: clean metal'), text: t('Без жодної іржі.', 'Not a spot of rust.'), facts: [[cap, room(C.robotic[2][0])], [big, large(C.robotic[2][0])], [same, t('1,5 металевого', '1.5 metal carts')], [pace, run(3)], alone(3)], use: better(3) },
{ id: 'robotic_cart_4', g: 'robo', k: C.robotic[3][0], name: t('Рівень 4: на водні', 'Level 4: on hydrogen'), text: t('Літає на водневих двигунах. Додому злітає в небо й летить прямо на базу.', 'Flies on hydrogen engines. On the way home it rises into the sky and flies straight to your base.'), facts: [[cap, room(C.robotic[3][0])], [big, large(C.robotic[3][0])], [same, t('2 металеві', '2 metal carts')], [pace, run(4)], alone(4)], use: better(4) },
  ];
};
let D = stations();
const val = v => typeof v == 'function' ? v() : v, pic = d => d.pic || d.id;
const stationCard = d => `<article id="${d.id}"${d.plan ? ' class="plan"' : ''}><div class="pic">${img(pic(d), d.name, 480)}</div><div>${head(d.id, d.name)}<div class="tags">${d.plan ? planned() : `<span class="tag">${t('Уже в грі', 'In the game')}</span>`}</div><p>${esc(d.text)}</p></div>
${facts(d.facts.map(f => [f[0], '']))}${d.use ? `<p class="use">${d.use}</p>` : ''}</article>`;
const step = (p, k, text, ids, how = '→') => `<div class="box"><h3>Prestige ${p}</h3><div>${ids.map(i => img(i, '', 84)).reduce((a, b, i) => a + `<i>${i == ids.length - 1 ? '→' : how}</i>` + b)}</div><p>${text} <b>${t('Нагорода:', 'Reward:')}</b> ${cost(CARTS.quests[k])}.</p></div>`;
const GROUPS = {
  work: () => [t('Обробка речей', 'Working on your finds'), t('Тут знахідка стає дорожчою або перетворюється на Scrap.', 'Here a find becomes worth more, or turns into Scrap.')],
  place: () => [t('Інші місця на ділянці', 'Other places on your plot'), t('Склад, продаж і розвиток.', 'Storing, selling and growing.')],
  cart: () => [t('Вози', 'Carts'), t('У тебе один віз: новий стає на місце старого, вантаж не губиться. Усі вози, крім дерев\'яного, і коня можна купити й за Robux, і таке лишається після Prestige.', 'You have one cart: a new one takes the place of the old, and no cargo is lost. Every cart but the wooden one, and the horse, are also sold for Robux, and what is bought that way stays after a Prestige.'), `<div class="box" style="margin-bottom:14px"><h3>${t('Скільки влізе', 'How much fits')}</h3><p id="roomt"></p><div class="bars">${D.filter(d => d.k).map(d => `<div class="${d.plan ? 'later' : ''}">${img(d.id, '', 52)}<span>${d.g == 'robo' ? t('Роботизований, рівень ', 'Robotic, level ') + d.k : esc(d.name)}</span><u><i style="width:${d.k * 25}%"></i></u><b data-k="${d.k}"></b></div>`).join('')}</div></div>`],
  new: () => [t('Верстати', 'Workbenches'), t("Їх продає дід, що дає замовлення. На кожному з цих рівнів Prestige з'являється його завдання, яке веде крок за кроком і показує, яких деталей бракує. Деталі мають бути повністю чисті й полагоджені: на станціях для них є окрема вкладка. Нагороду дають один раз.", 'The old man with the orders sells them. At each of these Prestige levels he has a task that leads you step by step and lists the parts you still need. Parts have to be fully clean and repaired: the stations list them on a page of their own. The reward comes once.'), `<div class="way">${step(2, 'MetalCart', t('Купи верстат, знайди деталі, збери металевий віз.', 'Buy the bench, find the parts, build the metal cart.'), ['metalworking_bench', 'metal_cart'])}${step(4, 'RobotHorse', t('Купи станцію чипів, надрукуй плату, збери коня.', 'Buy the chip station, print the board, build the horse.'), ['chip_station', 'circuit_board', 'robot_horse'])}${step(6, 'RoboticCart', t('Корпус із верстата, мозок зі станції чипів.', 'The body from the bench, the brain from the chip station.'), ['metalworking_bench', 'chip_station', 'robotic_cart_1'], '+')}</div>`],
  robo: () => [t('Роботизований віз', 'Robotic cart'), t('Чекає біля складу, а коли скажеш, їде з тобою на звалище й не сповільнює. Повний сам везе речі на базу, вивантажує і повертається до тебе. Роботи-носії його завантажують, а на базі й вивантажують. Без них він робить це сам, і кожна якість швидша. Те, що ти сам поклав у нього зі складу, лишається в ньому, доки не натиснеш «Unload cart».', 'It waits at the storage and comes along to the junkyard when told to, without slowing you down. When full it takes things home by itself, unloads and comes back to you. Carrier robots load it, and unload it at your base. Without them it unloads itself, faster with every quality. What you put into it from your storage stays there until you press “Unload cart”.'), facts([[t('Відкриється', 'Opens at'), 'Prestige ' + CARTS.recipes.RoboticCart.prestige], [t('Поїхати на ньому', 'Ride it'), t('Сядь, і він відвезе тебе додому', 'Sit down and it takes you home')], [t('Відправити раніше', 'Send it earlier'), t('Кнопка біля воза, навіть порожнього', 'A button at the cart, also when empty')], [t('Додому, коли повний', 'Home when full'), t('Можна вимкнути біля воза', 'Can be switched off at the cart')], [t('Склад повний', 'Storage full'), t("Чекає там, доки з'явиться місце", 'It waits there until there is room')]], 'box')],
};
const stationNumbers = () => {
  for (const d of D) $(d.id)?.querySelectorAll('dd').forEach((e, i) => e.textContent = val(d.facts[i][1]));
  document.querySelectorAll('[data-k]').forEach(b => b.textContent = many(G.cart[S.cart] * b.dataset.k, 'місце', 'місця', 'місць', 'place', 'places'));
  if ($('roomt')) $('roomt').textContent = (S.cart ? t(`З покращенням воза ${S.cart} з 10.`, `With cart upgrade ${S.cart} of 10.`) : t('Без покращень.', 'Without upgrades.')) + t(' Мала річ займає 1 місце, велика 3.', ' A small item takes 1 place, a large one 3.') + (D.some(d => d.k && d.plan) ? t(' Синє ще не в грі.', ' Blue ones are not in the game yet.') : '');
  for (const k of ['speed', 'cart', 'pres']) $(k).value = S[k];
  $('speedv').textContent = S.speed + '/10'; $('cartv').textContent = S.cart + '/10'; $('presv').textContent = S.pres; save();
};
const stationList = () => {
  const q = F.sq.trim().toLowerCase(); let h = '';
  for (const g in GROUPS) {
    const [name, text, more] = GROUPS[g](), l = D.filter(d => d.g == g && (!F.show || !!d.plan == (F.show == 'plan')) && has(q, [d.name, d.text, d.use || '', name]));
    if (l.length) h += `<div class="group"><h2>${name}</h2><p>${text}</p></div>${more && !q ? more : ''}<div class="list">${l.map(stationCard).join('')}</div>`;
  }
  if (!q && F.show != 'plan') h += `<div class="box" style="margin-top:14px"><h3>${t('Деталі для возів, коня й плат', 'Parts for carts, horse and boards')}</h3><p>${t('Усе, крім плати, лежить на звалищі. Верстат рахує деталі в рюкзаку, возі й на складі, але лише повністю чисті й полагоджені.', 'All but the circuit board lie in the junkyard. The bench counts parts in your backpack, cart and storage, but only fully clean and repaired ones.')}</p><div class="parts">${[...ITEMS.filter(d => usedIn(d.id).length), ...PARTS.filter(d => d.made)].map(d => `<a href="#${d.id}">${img(d.id, '', 96)}${Array.isArray(d.name) ? tt(d.name) : esc(d.name)}</a>`).join('')}</div></div>`;
  $('list').innerHTML = h || none();
  for (const b of $('show').children) b.setAttribute('aria-pressed', b.dataset.f == F.show);
  stationNumbers();
};
const stationsPage = () => `<header class="wrap"><h1>${t('Станції та вози', 'Stations and carts')}</h1>
<p>${t('Що робить кожна станція, місце на ділянці й віз, скільки це триває і коштує.', 'What every station, place and cart does, how long it takes and what it costs.')}${D.some(d => d.plan) ? t(' Суцільна рамка: уже є в грі. Пунктирна: заплановано, ще може змінитися.', ' A solid frame means it is in the game. A dashed one means it is planned and may still change.') : ''}</p>
<div class="shelf stations">${D.map(d => `<a href="#${d.id}" title="${esc(d.name)}">${img(pic(d), d.name, 112)}</a>`).join('')}</div>
<div class="tools"><input type="search" id="sq" value="${esc(F.sq)}" placeholder="${t('Пошук за назвою чи описом', 'Search by name or description')}" aria-label="${t('Пошук', 'Search')}"><span id="show"${D.some(d => d.plan) ? '' : ' hidden'} class="tools" role="group" aria-label="${t('Що показати', 'What to show')}"><button data-f="">${t('Усі', 'All')}</button><button data-f="now">${t('Уже в грі', 'In the game')}</button><button data-f="plan">${t('Заплановані', 'Planned')}</button></span></div></header>
<main class="wrap" id="list" style="padding-top:0"></main>
<section class="wrap"><h2>${t('Як це рахується', 'How it is counted')}</h2><div class="facts">${[
  [t('Час станцій', 'Station time'), t('Покращення станцій діє на очищення й ремонт разом. Музей може ще пришвидшити станції, тут він не врахований.', 'The station upgrade works for cleaning and repair together. The museum can make them faster still; it is not counted here.')],
  [t('Скільки можна мати', 'How many you can have'), t('Ліміт станцій очищення, столів ремонту й роботів кожного виду росте з Prestige. На Prestige 9 ліміт обох станцій можна підняти ще до 16, по одній за раз.', 'The limit of cleaning stations, repair benches and robots of each kind grows with Prestige. At Prestige 9 the limit of both stations can be raised further, one by one, up to 16.')],
  [t('За Robux', 'For Robux'), t('У магазині гри можна купити металевий віз, коня (якщо вже є металевий віз), роботизований віз і кожен його рівень окремо, на будь-якому Prestige. Також станції: очищення й ремонт до 5 кожної понад ліміт, верстат по металу з Prestige 2, станцію чипів з Prestige 4. Куплене лишається після Prestige. Усе це можна отримати й просто граючи.', 'The store of the game sells the metal cart, the horse (if you have a metal cart), the robotic cart and each of its levels, at any Prestige. Stations too: up to 5 cleaning stations and 5 repair benches beyond the limit, the metalworking bench from Prestige 2 and the chip station from Prestige 4. What you bought stays after a Prestige. You can get all of it by playing, too.')],
  [t('Що забирає Prestige', 'What Prestige takes'), t('Додаткові станції, верстати, покращення, металевий віз і роботів, крім одного кожного виду: він стає якості Common. Роботизований віз повертається на рівень 1. Куплене за Robux не змінюється. Кінь, музей і речі у скриньці лишаються.', 'Further stations, workbenches, upgrades, the metal cart, and all robots but one of each kind, which becomes a Common one. The robotic cart goes back to level 1. What you bought with Robux does not change. The horse, the museum and what lies in the chest stay.')],
].map(([a, b]) => `<div><h3>${a}</h3><p>${b}</p></div>`).join('')}</div></section>
<div class="bar three"><label for="speed">${t('Рівень станцій', 'Station level')} <span id="speedv"></span><input type="range" id="speed" min="0" max="10"></label><label for="cart">${t('Рівень воза', 'Cart level')} <span id="cartv"></span><input type="range" id="cart" min="0" max="10"></label><label for="pres">Prestige <span id="presv"></span><input type="range" id="pres" min="0" max="9"></label></div>`;

/* ---------- Prestige ---------- */
const LFX = { SalePrice: FX.SalePrice, Luck: FX.Luck, WalkSpeed: FX.WalkSpeed, Digging: FX.Digging };
// Places in the chest: none before the first Prestige, at most 6.
const chestPlaces = n => n && Math.min(n + 2, 6);
const grow = (p, d, k) => p && p[k] != d[k] ? p[k] + ' → ' + d[k] : d[k];
const news = d => {
  if (!d.n) return t('Старт гри. У музеї спершу працює 1 місце, решту треба купити.', 'The start of the game. In the museum 1 slot is open, the others have to be bought.');
  const p = LEVELS[d.n - 1], l = Object.keys(LFX).filter(k => d.fx[k] > p.fx[k]).map(k => `${tt(LFX[k])} +${d.fx[k] - p.fx[k]}%`);
  if (d.useful) l.push(d.useful == 2 ? t('місце для ще 2 експонатів з ефектами', 'room for 2 more exhibits with effects') : t(`місце для останнього, ${EXHIBITS}-го експоната з ефектом`, `room for the last of the ${EXHIBITS} exhibits with effects`));
  if (d.limit > p.limit) l.push(t('ліміт станцій і роботів', 'limit of stations and robots') + ` +${d.limit - p.limit}`);
  if (d.follow > p.follow) l.push(t(`на дошці можна купити до ${d.follow} роботів поруч`, `the board sells up to ${d.follow} robots with you`));
  if (chestPlaces(d.n) > chestPlaces(d.n - 1)) l.push(d.n == 1 ? t('скринька на 3 речі, які лишаються після Prestige', 'a chest for 3 things that stay after a Prestige') : t('ще одне місце у скриньці', 'one more place in the chest'));
  if (d.n == 9) l.push(t('ліміт станцій можна докуповувати до 16', 'the limit of stations can be raised up to 16'));
  return `<b>${t('Нове:', 'New:')}</b> ${l.join(', ')}.`;
};
const levelCard = d => {
  const p = LEVELS[d.n - 1], plan = LEVEL_PLAN[d.n];
  return `<article id="level-${d.n}"><div class="pic">${img('stand_' + d.n, '', 480)}</div>
<div>${head('level-' + d.n, d.n ? 'Prestige ' + d.n : t('Старт', 'Start'))}<div class="price"><b>${num(d.price)}</b><span>${coins(d.price).split(/\s/).pop()}${d.n ? ` + ${d.scrap} Scrap` : ''}</span></div><p>${t('Стійка', 'The stand')}: ${tt(LOOK[d.n])}.</p></div>
${facts([[t('Ефекти разом на цьому рівні', 'All effects at this level'), Object.keys(LFX).filter(k => d.fx[k]).map(k => `${tt(LFX[k])} +${d.fx[k]}%`).join(', ') || t('Ще немає', 'None yet'), 1],
[t('Станцій і роботів кожного виду', 'Stations and robots of each kind'), grow(p, d, 'limit')], [t('Роботів поруч, найбільше', 'Robots with you, at most'), grow(p, d, 'follow')], [t('Місць у музеї, найбільше', 'Museum slots, at most'), grow(p, d, 'museum')], [t('Місць у магазині, найбільше', 'Display slots, at most'), grow(p, d, 'shop')], [t('Місць у скриньці', 'Places in the chest'), d.n ? chestPlaces(d.n - 1) != chestPlaces(d.n) ? chestPlaces(d.n - 1) + ' → ' + chestPlaces(d.n) : chestPlaces(d.n) : t('Замкнена', 'Locked')],
[d.n ? t('Нові 2 місця музею', 'The 2 new museum slots') : t('Ще 2 місця музею', '2 more museum slots'), cost(d.museumCost)], [t('Усі місця магазину з нуля', 'All display slots from zero'), cost(d.shopAll)]], 'two')}
<p class="use">${news(d)}</p>${plan ? `<div class="soon${plan[3] ? '' : ' now'}"><div>${plan[0].split(' ').map(i => img(i, '', 84)).join('')}</div><p>${plan[3] ? planned() : `<span class="tag">${t('Відкриває', 'Opens')}</span>`}${t(plan[1], plan[2])}</p></div>` : ''}</article>`;
};
const list = l => `<ul>${l.map(x => `<li>${x}</li>`).join('')}</ul>`;
const prestigePage = () => `<header class="wrap"><h1>${t('Рівні Prestige', 'Prestige levels')}</h1>
<p>${t("Ти віддаєш монети й Scrap і починаєш майже з нуля, а натомість назавжди отримуєш ефекти, місця в музеї та магазині й кращу стійку. Рівнів дев'ять.", 'You give up your coins and Scrap and start almost from zero, and in return you get effects for good, more room in museum and shop, and a finer stand. There are nine levels.')}</p>
<div class="shelf levels">${LEVELS.map(d => `<a href="#level-${d.n}">${img('stand_' + d.n, '', 118)}<b>${d.n ? 'Prestige ' + d.n : t('Старт', 'Start')}</b><span>${coins(d.price)}${d.n ? `<br>${d.scrap} Scrap` : ''}</span></a>`).join('')}</div>
<div class="facts"><div><h3>${t('Зникає', 'You lose')}</h3>${list([t('усі монети й Scrap', 'all coins and Scrap'), t('усі покращення з дошки', 'all upgrades from the board'), t('розширення ділянки, додаткові станції й верстати', 'the larger plot, further stations and workbenches'), t('усі роботи, крім одного кожного виду', 'all robots but one of each kind'), t("зібраний металевий віз: знову буде дерев'яний", 'the metal cart you built: the wooden one is back'), t('рівні зібраного роботизованого воза, вищі за перший', 'the levels above the first of a robotic cart you built'), t('усі речі поза музеєм і скринькою: рюкзак, віз, склад, станції, магазин', 'all items outside of the museum and the chest: backpack, cart, storage, stations, shop'), t('поточне замовлення', 'the present order')])}</div>
<div><h3>${t('Лишається', 'You keep')}</h3>${list([t('ефекти всіх узятих рівнів', 'the effects of all levels you took'), t('музей: експонати, їхні ефекти й куплені місця', 'the museum: exhibits, their effects and the slots you bought'), t('речі у <a href="#chest">скриньці</a>', 'what lies in the <a href="#chest">chest</a>'), t('по одному роботу кожного виду, який у тебе був, якості Common', 'one robot of each kind that you had, as a Common one'), t('робот-кінь', 'the robot horse'), t('роботизований віз, на рівні 1', 'the robotic cart, at level 1'), t('лоти, ставки й речі на аукціоні', 'lots, bids and items at the auction'), t('роботи, вози й станції, куплені за Robux, такими, як куплено, та оплачений час x2', 'robots, carts and stations bought with Robux, as you bought them, and paid x2 time'), t('знайдене в Index і місця в рейтингах', 'what you found in the Index, and your leaderboard numbers')])}</div>
<div><h3>${t('Умова', 'What it takes')}</h3><p>${t('Потрібні монети і Scrap. Scrap дає переробник, тож частиною знахідок доведеться пожертвувати. Усі інші монети й Scrap теж зникають, тож перед Prestige витрать зайве на музей: він лишиться.', 'Coins and Scrap. Scrap comes from the recycler, so you have to give up some of your finds. All your other coins and Scrap go, too, so spend the rest on the museum first: it stays.')}</p></div></div></header>
<main class="wrap"><h2 style="margin-bottom:12px">${t('Що дає кожен рівень', 'What every level gives')}</h2><div class="list">${LEVELS.map(levelCard).join('')}</div></main>
<section class="wrap"><h2>${t('Як це працює', 'How it works')}</h2><div class="facts">${[
  [t('Ефекти діють самі', 'Effects work by themselves'), t('Їм не потрібен експонат, і наступний Prestige їх не забирає. Вони додаються до ефектів музею, а межі музею на них не діють.', 'They need no exhibit, and the next Prestige does not take them. They are added to the effects of the museum, and the limits of the museum do not count for them.')],
  [t('Місця треба ще купити', 'Slots have to be bought'), t('Prestige лише дозволяє більше місць. Місця в музеї купуються один раз назавжди. Місця в магазині після кожного Prestige треба купувати знову.', 'Prestige only allows more of them. Museum slots are bought once and for good. Display slots have to be bought again after every Prestige.')],
  [t('Ліміт станцій і роботів', 'Limit of stations and robots'), t('Це найбільша кількість станцій очищення, столів ремонту й роботів кожного виду, окремо. Самі станції треба купити, а роботів зібрати.', 'This is the largest number of cleaning stations, of repair benches and of robots of each kind. You still buy the stations and build the robots.')],
].map(([a, b]) => `<div><h3>${a}</h3><p>${b}</p></div>`).join('')}</div></section>`;

/* ---------- rewards ---------- */
// A pile of coins or nuts, higher for more.
const one = { c: (x, y) => `<g transform="translate(${x} ${y})"><circle r="19" fill="#f6c544" stroke="#a87417" stroke-width="3"/><circle r="11" fill="#ffdf8a" stroke="#d99b22" stroke-width="3"/></g>`, s: (x, y) => `<g transform="translate(${x} ${y})"><path d="M0-20 17.3-10V10L0 20-17.3 10V-10Z" fill="#a3b0ba" stroke="#55636d" stroke-width="3"/><circle r="8" fill="#2c353b" stroke="#6d7b85" stroke-width="2"/></g>` };
const pile = (k, n, steps) => { const r = steps.filter(x => n >= x).length, w = r * 34 + 10; let s = ''; for (let a = 0; a < r; a++) for (let i = 0; i <= a; i++) s += one[k](w / 2 + (i - a / 2) * 34, 22 + a * 28); return `<svg viewBox="0 0 ${w} ${r * 28 + 16}" aria-hidden="true">${s}</svg>` };
const finds = r => ITEMS.filter(i => i.rarity == r && i.fx);
const gift = r => r.Find ? `<div class="gift many">${finds(r.Find).map(i => img(i.id, '', 480)).join('')}</div>` : `<div class="gift">${r.Coins ? pile('c', r.Coins, [1, 30, 100, 200]) : ''}${r.Scrap ? pile('s', r.Scrap, [1, 10, 30, 50]) : ''}${r.BoostSeconds ? '<svg viewBox="0 0 122 122" aria-hidden="true"><circle cx="61" cy="61" r="54" fill="#2f6f3d" stroke="#1d4a28" stroke-width="5"/><text x="61" y="80" text-anchor="middle" font-size="54" font-weight="800" fill="#fff">x2</text></svg>' : ''}</div>`;
const boost = n => t(`x2 до продажу на ${n} хвилин`, `x2 sales for ${n} minutes`);
const gets = r => [r.Coins && coins(r.Coins), r.Scrap && r.Scrap + ' Scrap', r.Find && `${t('Випадкова річ', 'A random')} <b class="tag ${r.Find}">${r.Find}</b>${t('', ' find')}`, r.BoostSeconds && boost(r.BoostSeconds / 60)].filter(Boolean);
const giftCard = (name, r, c = '') => `<div class="${c}"><h3>${name}</h3>${gift(r)}<p class="gets">${gets(r).map(x => `<span>${x}</span>`).join('')}</p></div>`;
const total = l => { const s = k => l.reduce((a, r) => a + (r[k] || 0), 0); return [coins(s('Coins')), s('Scrap') + ' Scrap', ...['Rare', 'Epic'].filter(f => l.some(r => r.Find == f)).map(f => t(`1 річ ${f}`, `1 ${f} find`)), ...(s('BoostSeconds') ? [boost(s('BoostSeconds') / 60)] : [])].join(', ') };
const midnight = () => { const d = new Date(); return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1)).toLocaleTimeString(uk ? 'uk-UA' : 'en-GB', { hour: '2-digit', minute: '2-digit' }) };
const rewardsPage = () => `<header class="wrap"><h1>${t('Нагороди', 'Rewards')}</h1>
<p>${t('Забирай їх у вікні Rewards, на вкладках Hourly reward і Daily reward. Вони однакові на кожному рівні Prestige.', 'Take them in the window Rewards, on the tabs Hourly reward and Daily reward. They are the same at every Prestige level.')}</p></header>
<main class="wrap"><h2>${t('За час у грі', 'For time in the game')}</h2><p>${t('Щодня заново. Разом за годину гри:', 'New every day. One hour of play brings:')} <b>${total(REWARDS.time.map(x => x.Reward))}</b>.</p>
<div class="row">${REWARDS.time.map(x => giftCard(many(x.Minutes, 'хвилина', 'хвилини', 'хвилин', 'minute', 'minutes'), x.Reward)).join('')}</div>
<div class="group"><h2>${t('За кожен день', 'For every day')}</h2><p>${t('Сім днів поспіль, потім знову з першого. Разом за весь ряд:', 'Seven days in a row, then from the first again. The whole row brings:')} <b>${total(REWARDS.daily)}</b>.</p></div>
<div class="row">${REWARDS.daily.map((r, i) => giftCard(t('День ', 'Day ') + (i + 1), r, i == 6 ? 'last' : '')).join('')}</div>
<div class="group"><h2>${t('Які речі можуть випасти', 'Which finds can come')}</h2><p>${t(`У межах рідкості шанс однаковий: 1 з ${finds('Rare').length} на кожну. Річ приходить чиста й відремонтована, тож її можна одразу поставити в музей або продати.`, `Within a rarity each has the same chance: 1 in ${finds('Rare').length}. It comes clean and repaired, ready for the museum or the shop.`)}</p></div>
<div class="row">${['Rare', 'Epic'].flatMap(finds).map(i => `<a class="find" href="#${i.id}">${img(i.id, '', 480)}<h3>${i.name}</h3><p><b class="tag ${i.rarity}">${i.rarity}</b> ${t('коштує', 'worth')} <b>${coins(i.base * RAR[i.rarity])}</b></p><p>${t('У музеї:', 'In the museum:')} ${fx(i)}</p></a>`).join('')}</div></main>
<section class="wrap"><h2>${t('Правила', 'Rules')}</h2><div class="facts">${[
  [t('Коли йде час', 'When the time runs'), t(`Рахується лише час, коли ти щось робиш. Якщо ${REWARDS.idle} хвилини стояти й нічим не користуватися, відлік стає на паузу. Перезахід нічого не скидає.`, `Only time in which you do something counts. After ${REWARDS.idle} minutes of standing still the clock pauses. Leaving and coming back resets nothing.`)],
  [t('Не забрав сьогодні', 'Forgot to take one'), t('Погодинну нагороду, до якої ти дограв, гра віддасть сама: наприкінці дня або під час наступного візиту. Щоденну треба забрати самому.', 'An hourly reward that you reached comes by itself at the end of the day or at your next visit. The daily one you have to take yourself.')],
  [t('Пропустив день', 'Missed a day'), t('Щоденний ряд починається знову з першого дня.', 'The daily row starts again at day 1.')],
  [t('Новий день', 'A new day'), t(`Для всіх починається о 00:00 UTC. У тебе це ${midnight()}.`, `It begins at 00:00 UTC for everybody. That is ${midnight()} on your clock.`)],
  [t('Склад повний', 'Storage full'), t("Річ не пропадає. Вона чекає у вікні Rewards, доки з'явиться місце.", 'The find is not lost. It waits in the window Rewards until there is room.')],
  [t('Промокоди', 'Promo codes'), t('Введи код у магазині гри, на вкладці Codes. Він одразу дає подарунок: монети, Scrap, річ або час із подвійним продажем. Кожен код діє для тебе один раз, великі й малі літери однакові.', 'Type a code in the store of the game, on the page Codes. It brings a present at once: coins, Scrap, a find or time with double sales. Each code works once for you, and small and capital letters are the same.')],
  [t('Prestige і рейтинги', 'Prestige and leaderboards'), t('Prestige не скидає забрані нагороди й не дає їх удруге. Монети з нагород не рахуються в рейтингах.', 'Prestige neither resets the rewards you took nor gives them again. Coins from rewards do not count on the leaderboards.')],
].map(([a, b]) => `<div><h3>${a}</h3><p>${b}</p></div>`).join('')}</div></section>`;

/* ---------- home ---------- */
// The heap, back to front: picture, left, top, width in percent, turn in degrees.
const HEAP = [['backyard_rocket', 42, -4, 38, 12], ['wobbly_fridge', 14, 9, 35, -9], ['polpo_lampadario', 64, 12, 32, 5], ['leaky_bathtub', 60, 32, 34, 4], ['squeaky_bicycle', 2, 32, 33, -6], ['sleepy_sofa', 29, 31, 37, -3], ['gattone_termosifone', 49, 47, 30, 3], ['humming_toaster', 30, 51, 17, -8], ['serpentino_calzino', 82, 47, 17, 6], ['tin_can_crown', 41, 23, 15, -10], ['grumpy_gnome', 20, 49, 18, 4], ['riccio_forchettino', 76, 57, 16, 0], ['lonely_boot', 7, 57, 15, 8], ['robot_shell', 42, 59, 15, -4]];
const door = (h, pics, name, text) => `<a href="#${h}"><div>${pics.map(p => img(p, '', 140)).join('')}</div><span><b>${name}</b>${text}</span></a>`;
const homePage = () => `<header class="hero"><svg viewBox="0 0 1200 400" preserveAspectRatio="none" aria-hidden="true"><path fill="var(--hill2)" d="M0 120C200 40 380 30 560 90S960 10 1200 80V400H0Z"/><path fill="var(--hill)" d="M0 190C180 120 420 170 620 130S1000 110 1200 160V400H0Z"/><path fill="var(--yard)" d="M0 330C240 290 420 190 720 185S1100 230 1200 250V400H0Z"/><path fill="var(--yard2)" d="M0 385C300 350 520 300 800 300S1120 325 1200 335V400H0Z"/></svg>
<div><div><h1>Junkyard Diggers</h1><p>${t('Викопуй мотлох на спільному звалищі, лагодь, продавай і збирай власний музей. Тут є все про предмети, станції, Prestige та нагороди гри в Roblox.', 'Dig up junk in a shared yard, repair it, sell it and fill a museum of your own. This is the guide to the items, stations, Prestige levels and rewards of the Roblox game.')}</p></div>
<div class="heap">${HEAP.map(([i, x, y, w, r]) => `<a href="#${i}" style="left:${x}%;top:${y}%;width:${w}%;rotate:${r}deg">${img(i, ITEMS.find(d => d.id == i).name, 480)}</a>`).join('')}</div></div></header>
<main class="wrap"><div class="doors">
${door('items', ['pocket_volcano', 'slice_of_moon'], t('Предмети', 'Items'), t(`${ITEMS.length} знахідок: ціни, шанси, ефекти в музеї.`, `${ITEMS.length} finds: value, chances, museum effects.`))}
${door('stations', ['cleaning_station', 'wooden_cart'], t('Станції та вози', 'Stations and carts'), t('Час, місткість, вози й робот-кінь.', 'Times, room, carts and the robot horse.'))}
${door('prestige', ['stand_9'], 'Prestige', t("Дев'ять рівнів: ціна, ефекти, що зникає.", 'Nine levels: price, effects, what you lose.'))}
${door('rewards', ['tin_can_crown', 'bottled_storm'], t('Нагороди', 'Rewards'), t('За годину гри й за сім днів поспіль.', 'For an hour of play and seven days in a row.'))}
</div><div class="group"><h2>${t('Як грати', 'How to play')}</h2></div><ol class="loop">${[
  ['lonely_boot', t('Копай', 'Dig'), t('Розкопуй купи на звалищі. Знахідка нічия, доки її хтось не підбере. Шукай купи з обводкою: синя завжди ховає Rare, фіолетова Epic. Самі предмети Rare та Epic світяться тими самими кольорами.', 'Dig into the mounds of the yard. A find belongs to nobody until somebody picks it up. Look for the ones with an outline: blue always hides a Rare item, purple an Epic one. Rare and Epic items themselves glow in the same colors.')],
  ['wooden_cart', t('Вези додому', 'Bring it home'), t('Малі речі йдуть у рюкзак, великі лише у віз.', 'Small things go into the backpack, large ones only into the cart.')],
  ['repair_bench', t('Чисть і лагодь', 'Clean and repair'), t('Чиста й ціла річ коштує вчетверо більше за брудну й зламану.', 'Clean and whole, an item is worth four times as much as dirty and broken.')],
  ['shop', t('Продавай', 'Sell'), t('Став ціну сам, виконуй замовлення діда або виставляй лоти на аукціон.', 'Set your own price, fill the orders of the old man, or offer lots at the auction.')],
  ['upgrade_board', t('Покращуй', 'Upgrade'), t('За монети й Scrap: лопата, рюкзак, віз, удача та інше.', 'For coins and Scrap: shovel, backpack, cart, luck and more.')],
  ['museum', t('Збирай музей', 'Fill the museum'), t('Rare та Epic дають там ефекти, і Prestige їх не забирає.', 'Rare and Epic items give effects there, and Prestige never takes them.')],
].map(([i, a, b]) => `<li>${img(i, '', 104)}<div><h3>${a}</h3><p>${b}</p></div></li>`).join('')}</ol>
<div class="group"><h2>${t('Наліт покупців', 'Customer raid')}</h2><p>${t('Щогодини, рівно о 1:00, 2:00, 3:00 і так далі, на всіх гравців чекає наліт покупців. Протягом 10 хвилин вони приходять до кожного магазину втричі частіше й по двоє. Угорі екрана видно, скільки ще лишилося, тож тримай прилавок повним.', 'Every hour on the hour, at 1:00, 2:00, 3:00 and so on, there is a customer raid for everybody. For 10 minutes customers come to every shop three times as often, and two at a time. The top of the screen shows how long it still lasts, so keep your counter full.')}</p></div>
<div class="group"><h2>Push</h2><p>${t('Поруч із лопатою є Push. На звалищі ним можна штовхнути гравця перед собою: він падає на 3 секунди й не копає, а його купу докопує й забирає той, хто встиг. Підібране вкрасти не можна, на базах штовхатися не можна, а того, хто щойно встав, 5 секунд ніхто не штовхне.', 'Beside the shovel there is Push. In the junkyard it throws over the player in front of you, who lies there for 3 seconds and cannot dig, while the mound goes to whoever finishes it first. What was picked up cannot be stolen, nobody is pushed on the bases, and who just got up is safe for 5 seconds.')}</p></div>
<div class="group"><h2>${t('Звук', 'Sound')}</h2><p>${t('Кнопка Sound відкриває чотири окремі гучності: музика, світ (роботи, вози, лопата), сповіщення і станції. Кожну можна вимкнути, і гра пам\'ятає вибір.', 'The Sound button opens four separate volumes: music, the world (robots, carts, the shovel), notices and stations. Each can be turned off, and the game remembers your choice.')}</p></div></main>`;

/* ---------- frame ---------- */
const PAGES = { home: homePage, items: itemsPage, stations: stationsPage, prestige: prestigePage, rewards: rewardsPage };
const NAMES = () => ({ items: t('Предмети', 'Items'), stations: t('Станції', 'Stations'), prestige: 'Prestige', rewards: t('Нагороди', 'Rewards') });
let page = '';
const fill = () => { if (page == 'items') itemList(); if (page == 'stations') stationList() };
const draw = () => {
  document.documentElement.lang = uk ? 'uk' : 'en'; D = stations();
  const n = NAMES();
  $('top').innerHTML = `<div><a class="name" href="#home">Junkyard Diggers</a><span class="links">${Object.keys(n).map(k => `<a href="#${k}"${k == page ? ' aria-current="page"' : ''}>${n[k]}</a>`).join('')}</span><button id="lang" lang="${uk ? 'en' : 'uk'}">${uk ? 'English' : 'Українська'}</button></div>`;
  $('app').innerHTML = PAGES[page]();
  $('end').innerHTML = `<p>${t(`Числа взяті з гри станом на ${date()} і ще можуть змінитися. Гра в розробці, сайт оновлюється разом із нею.`, `Numbers are from the game as of ${date()} and may still change. The game is in development, and this site grows with it.`)}</p>`;
  document.title = page == 'home' ? 'Junkyard Diggers' : n[page] + ' · Junkyard Diggers'; fill();
};
const clear = () => { Object.assign(F, { q: '', rar: '', kind: '', use: '', sq: '', show: '' }); draw() };
// #items is a page, #lonely_boot a card on it, so that every card has a link of its own.
const where = h => PAGES[h] ? [h] : ITEMS.some(d => d.id == h) || PARTS.some(d => d.id == h) ? ['items', h] : D.some(d => d.id == h) ? ['stations', h] : /^level-\d$/.test(h) ? ['prestige', h] : ['home'];
const go = () => {
  const [p, card] = where(location.hash.slice(1));
  if (p != page) { page = p; draw(); if (!card) scrollTo(0, 0) } else if (!card) scrollTo(0, 0);
  if (card) { if (!$(card)) clear(); $(card)?.scrollIntoView() }
};
addEventListener('hashchange', go);

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id == 'lang') { const y = scrollY; uk = !uk; keep('ttt-lang', uk ? 'uk' : 'en'); draw(); scrollTo(0, y) }
  else if ('clear' in b.dataset) clear();
  else if (b.dataset.r) { F.rar = F.rar == b.dataset.r ? '' : b.dataset.r; itemList() }
  else if (b.dataset.f != null) { F.show = b.dataset.f; stationList() }
  else if (b.id == 'best' || b.id == 'fresh') { [S.cond, S.dirt] = b.id == 'best' ? [100, 0] : [50, 70]; S.sort == 'price' || S.sort == 'cheap' ? itemList() : itemPrices() }
});
document.addEventListener('input', e => {
  const k = e.target.id, v = e.target.value;
  if (k == 'q') { F.q = v; itemList() } else if (k == 'sq') { F.sq = v; stationList() }
  else if (k == 'cond' || k == 'dirt') { S[k] = +v; itemPrices() }
  else if (k == 'speed' || k == 'cart' || k == 'pres') { S[k] = +v; stationNumbers() }
});
document.addEventListener('change', e => {
  const k = e.target.id, v = e.target.value;
  if (k == 'kind' || k == 'use') { F[k] = v; itemList() } else if (k == 'sort') { S.sort = v; itemList() }
  else if ((k == 'cond' || k == 'dirt') && (S.sort == 'price' || S.sort == 'cheap')) itemList();
});
go();
}

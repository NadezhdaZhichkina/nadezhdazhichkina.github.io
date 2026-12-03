"use strict";

const icons = {
  bag: '<path d="M5 8h14l1.5 12h-17L5 8Z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/>',
  grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1"/><rect x="13.5" y="3.5" width="7" height="7" rx="1"/><rect x="3.5" y="13.5" width="7" height="7" rx="1"/><rect x="13.5" y="13.5" width="7" height="7" rx="1"/>',
  receipt: '<path d="M6 3.5h12v17l-3-2-3 2-3-2-3 2v-17Z"/><path d="M9 8h6m-6 4h6"/>',
  box: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M5 10h14m-10 3v3m0-10v1"/>',
  list: '<rect x="6" y="4" width="13" height="17" rx="2"/><path d="M10 3h5v4h-5V3Zm0 9h5m-5 4h5"/>',
  store: '<path d="m3 9 2-5h14l2 5m-18 0v2a2 2 0 0 0 4 0 2 2 0 0 0 4 0 2 2 0 0 0 4 0 2 2 0 0 0 4 0m-14 3v6h14v-6m-9 6v-5h4v5"/>',
  shield: '<path d="m12 3 7 3v6c0 3-3 6-7 9-4-3-7-6-7-9V6l7-3Z"/><path d="m9 12 2 2 4-4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  calendar: '<rect x="4" y="6" width="16" height="14" rx="2"/><path d="M8 3v5m8-5v5M4 10h16"/>',
  wallet: '<path d="M20 8H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h15V8ZM4 8l13-4 2 4m1 4h-5v3h5"/>',
  repeat: '<path d="M4 9h14l-3-3m5 9H6l3 3M5 9l-2 3m16 3 2-3"/>',
  arrow: '<path d="m10 5 7 7-7 7"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'
};
const icon = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
document.querySelectorAll("[data-icon]").forEach((element) => { element.innerHTML = icon(element.dataset.icon); });

const $ = (id) => document.getElementById(id);
const escapeText = (value) => String(value ?? "").replace(/[&<>"']/g, (char) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
const monthFormat = new Intl.DateTimeFormat("ru-RU", { month: "long", year: "numeric" });
const shortDate = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long" });
const rubles = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 });
const cash = new Intl.NumberFormat("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const money = (value) => value == null ? "—" : `${(Number.isInteger(Number(value)) ? rubles : cash).format(Number(value))} ₽`;
const digits = (value) => rubles.format(value);
const volume = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 3 });
const quantityText = (value, unit) => `${volume.format(value)} ${escapeText(unit)}`;
const local = location.protocol === "http:" && location.hostname === "127.0.0.1" && location.port === "8765";
const months = Object.fromEntries([
  ["overview", ["Обзор покупок", "Расходы семьи, любимые продукты и покупки за выбранный месяц."]],
  ["receipts", ["Журнал покупок", "Чеки из магазинов и завершённые заказы в одном месте."]],
  ["products", ["Что купили за месяц", "Количество, расходы и частота покупок по каждому продукту."]],
  ["stock", ["Что дома", "Уточняй остатки и выбирай, что приготовить."]],
  ["plan", ["План закупки", "Что повторяется в покупках и что можно взять с запасом."]],
  ["stores", ["Магазины", "Способы получить чеки и историю покупок."]]
]);
const stores = [
  { code: "vv", name: "ВкусВилл", tone: "vv", mark: "В", note: "История заказов через официальный доступ. Для расчёта по товарам добавь итоговый чек." },
  { code: "magnit", name: "Магнит", tone: "magnit", mark: "М", note: "Добавляй электронные чеки, которые приходят после покупки." },
  { code: "5ka", name: "Пятёрочка", tone: "five", mark: "5", note: "Добавляй электронные чеки из писем или сохранённых файлов." }
];
const demoItems = {
  coffee: ["Кофе в зёрнах", .25, "кг", 449],
  oats: ["Овсяные хлопья", .5, "кг", 126.9],
  rice: ["Рис круглозёрный", .8, "кг", 174.5],
  pasta: ["Макароны", .45, "кг", 113.4],
  oil: ["Подсолнечное масло", .9, "л", 169],
  milk: ["Молоко 3,2%", .93, "л", 103.5],
  eggs: ["Яйца С1", 10, "шт", 115],
  chicken: ["Куриное филе", .7, "кг", 349.7],
  fish: ["Филе форели", .65, "кг", 739.9],
  apple: ["Яблоки", 1.25, "кг", 212.5],
  greens: ["Салат и зелень", .25, "кг", 229],
  tomato: ["Помидоры", .75, "кг", 249],
  curd: ["Творог 5%", .36, "кг", 218],
  cheese: ["Твёрдый сыр", .4, "кг", 399.9],
  bread: ["Хлеб", 1, "шт", 88],
  yogurt: ["Натуральный йогурт", .5, "кг", 183]
};
const sampleOrder = (month, day, shop, products, index) => {
  const items = products.map((key) => {
    const [product, quantity, unit, paid] = demoItems[key];
    return { product, name: product, quantity, unit, paid, food: true };
  });
  return {
    id: `demo-${month}-${index}`, date: `${month}-${String(day).padStart(2, "0")}`,
    store: stores[shop].name, channel: "онлайн", items,
    total: Math.round(items.reduce((sum, item) => sum + item.paid, 0) * 100) / 100
  };
};
const demoOrders = [
  [2,0,["coffee","oats","curd","milk","eggs","apple","bread"]],
  [5,1,["chicken","rice","oil","tomato","greens","cheese"]],
  [7,2,["pasta","yogurt","apple","milk","bread"]],
  [10,0,["coffee","fish","greens","tomato","cheese","eggs"]],
  [13,1,["rice","chicken","yogurt","apple","milk"]],
  [15,2,["oats","pasta","oil","eggs","bread","milk"]],
  [18,0,["fish","curd","yogurt","greens","tomato","cheese"]],
  [21,2,["rice","pasta","chicken","milk","apple","bread"]],
  [23,1,["coffee","eggs","cheese","tomato","milk","yogurt"]],
  [26,0,["curd","fish","greens","cheese","apple","bread"]],
  [28,1,["oats","rice","oil","chicken","tomato","milk"]],
  [30,2,["pasta","eggs","yogurt","apple","bread","cheese"]]
].map(([day, shop, items], index) => sampleOrder("2026-11", day, shop, items, index));
const demoStock = [
  { product: "Яйца С1", status: "есть", note: "6 штук", observed_on: "2026-11-30" },
  { product: "Помидоры", status: "есть", note: "2 штуки", observed_on: "2026-11-30" },
  { product: "Молоко 3,2%", status: "заканчивается", note: "", observed_on: "2026-11-30" },
  { product: "Кофе в зёрнах", status: "нет", note: "", observed_on: "2026-11-30" }
];

const today = new Date();
const calendarKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
const state = {
  month: local ? calendarKey(today) : "2026-11", orders: [], monthOptions: [], stock: [], connection: {}, mail: {},
  search: "", filter: "", productSearch: "", page: "", request: 0, error: ""
};
const dateText = (value) => shortDate.format(new Date(`${value}T12:00:00`));
const monthTitle = (value) => monthFormat.format(new Date(`${value}-02T12:00:00`)).replace(/\s*г\.$/, "")
  .replace(/^./u, (letter) => letter.toLocaleUpperCase("ru"));
const storeDetails = (name) => stores.find((store) => store.name === name)
  || { tone: "other", mark: (name || "•")[0] };
const storeMark = (name) => {
  const { tone, mark } = storeDetails(name);
  return `<span class="store-mark ${tone}" aria-hidden="true">${escapeText(mark)}</span>`;
};
const empty = (message) => `<p class="empty">${escapeText(message)}</p>`;
const link = (href, text) => `<a class="text-button" href="#${href}">${text} →</a>`;

async function api(path, options = {}) {
  const response = await fetch(path, { ...options, cache: "no-store" });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Действие не завершилось.");
  return data;
}
const send = (path, data) => api(path, {
  method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data)
});

function announce(message, error = false) {
  $("announcement").textContent = message;
  $("announcement").dataset.error = String(error);
  $("announcement").hidden = !message;
}
function setFormStatus(form, message, error = false) {
  const output = form.querySelector(".form-status");
  output.textContent = message;
  output.dataset.error = String(error);
}
function dialog(title, body) {
  $("dialog-title").textContent = title;
  $("dialog-content").innerHTML = body;
  if (!$("dialog").open) $("dialog").showModal();
}

async function load() {
  const request = ++state.request;
  $("content").setAttribute("aria-busy", "true");
  state.error = "";
  try {
    if (local) {
      const data = await api(`/api/state?month=${encodeURIComponent(state.month)}`);
      if (request !== state.request) return;
      Object.assign(state, data);
    } else {
      const previous = demoOrders.slice(0, 7).map((order, index) =>
        ({ ...order, date: order.date.replace("2026-11", "2026-10"), id: `demo-oct-${index}` }));
      state.orders = [...demoOrders, ...previous].filter((order) => order.date.startsWith(state.month));
      state.monthOptions = [...new Set([state.month, "2026-11", "2026-10", ...demoOrders.map((order) => order.date.slice(0, 7))])];
      state.stock = demoStock;
    }
  } catch {
    if (request !== state.request) return;
    state.error = "Не удалось открыть журнал. Обнови страницу или перезапусти локальное приложение.";
  }
  if (request !== state.request) return;
  $("content").setAttribute("aria-busy", "false");
  draw();
}

function metric(title, value, subtitle, image, featured = false) {
  return `<section class="metric${featured ? " featured" : ""}">
    <p class="metric-label"><span class="metric-icon" data-icon>${icon(image)}</span>${title}</p>
    <p class="metric-value">${value}</p><p class="metric-sub">${subtitle}</p></section>`;
}

const recentOrders = (orders) => [...orders].sort((a, b) => b.date.localeCompare(a.date));
function orderRows(orders, message) {
  if (!orders.length) return empty(message);
  return orders.map((order) => `<button type="button" class="list-row" data-order="${escapeText(order.id)}">
    <span class="row-leading">${storeMark(order.store)}<span><strong>${escapeText(order.store)}</strong>
    <small>${dateText(order.date)} · ${order.items.length} поз.</small>
    ${state.page === "receipts" ? `<small class="order-preview">${order.items.filter((item) => !item.needsName).slice(0, 3).map((item) => escapeText(item.name)).join(" · ")}</small>` : ""}</span></span>
    <span class="row-trailing"><span><strong>${money(order.total)}</strong>${state.page === "receipts" ? "<small>Состав покупки</small>" : ""}</span>${icon("arrow")}</span>
  </button>`).join("");
}

function productStats(orders) {
  const products = new Map();
  for (const order of orders) {
    for (const item of order.items) {
      if (item.food === false || item.needsName) continue;
      const name = item.product || item.name;
      const key = name.trim().replace(/\s+/g, " ").toLocaleLowerCase("ru");
      if (!products.has(key)) products.set(key, { name, orders: new Set(), units: new Map(), missing: 0, spent: null });
      const product = products.get(key);
      product.orders.add(order.id);
      if (item.paid != null) product.spent = (product.spent ?? 0) + Number(item.paid);
      if (!item.unit || item.quantity == null) {
        product.missing++;
        continue;
      }
      if (!product.units.has(item.unit)) product.units.set(item.unit, { quantity: 0, pairedQuantity: 0, paid: 0 });
      const unit = product.units.get(item.unit);
      unit.quantity += Number(item.quantity);
      if (item.paid != null) {
        unit.pairedQuantity += Number(item.quantity);
        unit.paid += Number(item.paid);
      }
    }
  }
  return [...products.values()].sort((a, b) => b.orders.size - a.orders.size || a.name.localeCompare(b.name, "ru"));
}
function bulkProducts(products) {
  return products.filter((p) => p.orders.size > 1 && /^(кофе|чай|рис|греч|макарон|овсян|сахар|мука|чечевиц|подсолнеч|оливков)/i.test(p.name));
}
function productAmounts(product) {
  const amounts = [...product.units].map(([unit, row]) => quantityText(row.quantity, unit)).join(" · ");
  return amounts
    ? `${amounts}${product.missing ? `<small>Без количества: ${product.missing} поз.</small>` : ""}`
    : "Количество неизвестно";
}

function productRows(products) {
  const query = state.productSearch.trim().toLocaleLowerCase("ru");
  return products.filter((p) => p.name.toLocaleLowerCase("ru").includes(query)).map((p) =>
    `<tr><th scope="row">${escapeText(p.name)}</th><td>${productAmounts(p)}</td>
      <td>${p.orders.size}</td><td>${money(p.spent)}</td></tr>`).join("")
    || '<tr><td colspan="4">Продукты не найдены.</td></tr>';
}

function productsView() {
  if (!state.orders.length) return `<article class="card">${empty("Добавь чеки за этот месяц, чтобы увидеть продукты.")}</article>`;
  const missingNames = state.orders.flatMap((order) => order.items).filter((item) => item.needsName).length;
  return `<article class="card">
    <div class="tools"><input type="search" class="input" id="product-search" aria-label="Найти продукт" placeholder="Найти продукт" value="${escapeText(state.productSearch)}"></div>
    ${missingNames ? `<p class="muted toolbar-note">Позиций без распознанного названия: ${missingNames}. Их можно уточнить в <a class="connection-link" href="#receipts">журнале покупок</a>.</p>` : ""}
    <div class="table-frame"><table class="product-table"><thead><tr>
      <th scope="col">Продукт</th><th scope="col">Куплено</th><th scope="col">Покупок</th><th scope="col">Оплачено</th>
    </tr></thead><tbody id="product-results">${productRows(productStats(state.orders))}</tbody></table></div>
  </article>`;
}
function chart(orders) {
  if (!orders.length) return empty("График появится после добавления чеков.");
  const days = new Date(Number(state.month.slice(0, 4)), Number(state.month.slice(-2)), 0).getDate();
  const bins = Array.from({ length: Math.ceil(days / 7) }, () => 0);
  for (const order of orders) bins[Math.floor((Number(order.date.slice(8)) - 1) / 7)] += Number(order.total || 0);
  const step = Math.max(1000, Math.ceil(Math.max(...bins) / 3000) * 1000);
  const max = step * 3;
  return `<div class="chart"><div class="axis" aria-hidden="true">${[max, 2 * step, step, 0].map((n) => `<span>${digits(n)} ₽</span>`).join("")}</div>
    <div class="chart-plot">${bins.map((value, i) => {
      const label = `${i * 7 + 1}–${Math.min(i * 7 + 7, days)}`;
      return `<div class="column" role="img" aria-label="${label}: ${money(value)}" title="${money(value)}">
          <div class="bar" style="height:${value ? Math.max(2, value / max * 100) : 0}%"></div>
          <span class="chart-label" aria-hidden="true">${label}</span></div>`;
    }).join("")}</div></div>`;
}

function storeBreakdown(orders) {
  const sums = new Map();
  orders.filter((order) => order.total != null).forEach((order) => sums.set(order.store, (sums.get(order.store) || 0) + Number(order.total)));
  if (!sums.size) return empty("Здесь будет сравнение расходов по магазинам.");
  const total = [...sums.values()].reduce((sum, number) => sum + number, 0);
  return `<div class="store-summary">${[...sums].sort((a, b) => b[1] - a[1]).map(([name, value]) => `<div class="store-line ${storeDetails(name).tone}">
    ${storeMark(name)}<div><strong>${escapeText(name)}</strong><div class="store-track"><span style="width:${total ? 100 * value / total : 0}%"></span></div></div>
    <strong>${money(value)}</strong></div>`).join("")}</div>`;
}

function dashboard() {
  const { orders } = state;
  const known = orders.filter((order) => order.total != null);
  const total = known.length ? known.reduce((sum, order) => sum + Number(order.total), 0) : null;
  const products = productStats(orders);
  const candidates = bulkProducts(products);
  const planned = candidates.length ? candidates.slice(0, 3).map((product) => `<div class="list-row">
    <span class="row-leading"><span><strong>${escapeText(product.name)}</strong><small>${product.orders.size} покупки за период</small></span></span>
    <span class="pill">${[...product.units].map(([unit, row]) => quantityText(row.quantity, unit)).join(", ") || "Объём неизвестен"}</span></div>`).join("") : empty("После нескольких покупок здесь появятся продукты для запаса.");
  return `<div class="metrics">
    ${metric("Расходы за месяц", money(total), orders.length > known.length ? `Подтверждён итог ${known.length} из ${orders.length} чеков` : "По сохранённым чекам", "wallet", true)}
    ${metric("Покупок", orders.length, "Чеков в журнале", "receipt")}
    ${metric("Повторных продуктов", products.filter((product) => product.orders.size > 1).length, "В двух и более покупках", "repeat")}
  </div>
  <div class="layout">
    <article class="card chart-card"><header class="card-header"><div><h2>Расходы по неделям</h2><p class="muted">Оплаченные суммы, ₽</p></div></header>${chart(known)}</article>
    <article class="card"><header class="card-header"><div><h2>По магазинам</h2><p class="muted">Известные суммы за месяц</p></div></header>${storeBreakdown(orders)}</article>
  </div>
  <div class="layout">
    <article class="card"><header class="card-header"><h2>Последние покупки</h2>${link("receipts", "Весь журнал")}</header>
    ${orderRows(recentOrders(orders).slice(0, 4), "В этом месяце ещё нет чеков.")}</article>
    <article class="card"><header class="card-header"><h2>Запас на месяц</h2>${link("plan", "Открыть план")}</header>${planned}</article>
  </div>`;
}

function filteredOrders() {
  const query = state.search.trim().toLocaleLowerCase("ru");
  return recentOrders(state.orders).filter((order) =>
    (!state.filter || order.store === state.filter) &&
    (!query || [order.store, ...order.items.map((item) => item.name)].some((value) =>
      String(value).toLocaleLowerCase("ru").includes(query))));
}

function journalView() {
  const options = [...new Set(state.orders.map((order) => order.store))].sort();
  return `<article class="card">
    <div class="tools">
      <input id="search" class="input" type="search" aria-label="Поиск по магазину или продукту" placeholder="Найти продукт или магазин" value="${escapeText(state.search)}">
      <select id="shop-filter" class="input" aria-label="Магазин"><option value="">Все магазины</option>
      ${options.map((name) => `<option value="${escapeText(name)}"${name === state.filter ? " selected" : ""}>${escapeText(name)}</option>`).join("")}</select>
    </div><div id="order-results">${orderRows(filteredOrders(), "Чеки не найдены.")}</div>
  </article>`;
}

function planView() {
  const stats = productStats(state.orders);
  const candidates = bulkProducts(stats);
  const table = (products, message) => !products.length ? empty(message) : `<div class="table-frame"><table><thead><tr>
    <th>Продукт</th><th>Куплено</th><th>Покупок</th><th>Цена за единицу</th></tr></thead><tbody>
    ${products.map((p) => `<tr><td>${escapeText(p.name)}</td>
     <td>${productAmounts(p)}</td><td>${p.orders.size}</td>
     <td>${[...p.units].filter(([, row]) => row.pairedQuantity > 0).map(([unit, row]) => `${money(row.paid / row.pairedQuantity)} / ${escapeText(unit)}`).join(", ") || "—"}</td></tr>`).join("")}
    </tbody></table></div>`;
  return `<div class="collection plan"><article class="card"><div>
    <header class="card-header"><div><h2>Можно взять с запасом</h2><p class="muted">Объём купленного за выбранный месяц. Перед заказом сверяй остатки и итог с доставкой.</p></div></header>
    ${table(candidates, "Добавь повторные покупки круп, кофе и других продуктов длительного хранения.")}</div></article>
    <article class="card"><div><header class="card-header"><h2>Что докупить</h2></header>
    ${state.stock.filter((item) => item.status !== "есть").map((item) => `<div class="list-row"><strong>${escapeText(item.product)}</strong><span class="pill low">${escapeText(item.status)}</span></div>`).join("") || empty("Отметь, что закончилось или заканчивается, в разделе «Что дома».")}</div></article></div>`;
}

function stockView() {
  const confirmed = state.stock.filter((item) => item.status !== "нет" && (!local ||
    (today - new Date(`${item.observed_on}T00:00:00`)) <= 48 * 60 * 60 * 1000));
  const fridge = confirmed.map((item) => item.product.toLowerCase());
  const recipes = [
    { title: "Яйца с помидорами на сковороде", ingredients: [/яйц/, /помидор|томат/] },
    { title: "Творожные оладьи", ingredients: [/творог/, /яйц/, /мука/] },
    { title: "Овсянка на молоке", ingredients: [/овсян/, /молоко/] }
  ].filter((meal) => meal.ingredients.every((ingredient) => fridge.some((name) => ingredient.test(name))));
  return `<div class="layout"><article class="card"><header class="card-header"><h2>Остатки</h2>
    <button class="button" data-action="stock">Добавить продукт</button></header>
    ${state.stock.length ? state.stock.map((item) => `<button class="list-row" data-stock="${escapeText(item.product)}"><span class="row-leading"><span>
    <strong>${escapeText(item.product)}</strong><small>${escapeText(item.note || "")}${item.note ? " · " : ""}${dateText(item.observed_on)}</small>
    </span></span><span class="pill ${item.status === "есть" ? "good" : "low"}">${escapeText(item.status)}</span></button>`).join("")
    : empty("Добавь продукты, которые сейчас есть дома.")}</article>
    <article class="card"><header class="card-header"><h2>Что приготовить</h2></header>
    ${recipes.length ? recipes.map((meal) => `<p class="list-row"><strong>${escapeText(meal.title)}</strong></p>`).join("")
    : empty("Отметь актуальные остатки, чтобы подобрать блюда из того, что уже есть.")}</article></div>`;
}

function storesView() {
  const mail = state.mail;
  const mailButtons = mail.connected
    ? `<button class="button" data-action="mail-sync"${mail.busy ? " disabled" : ""}>${mail.busy ? "Проверяем почту…" : "Проверить сейчас"}</button>
       <button class="button" data-action="mail-settings">Настройки</button>`
    : '<button class="button primary" data-action="mail-settings">Подключить ящик для чеков</button>';
  const last = mail.last ? new Intl.DateTimeFormat("ru", { dateStyle: "short", timeStyle: "short" }).format(new Date(mail.last)) : "";
  const pending = mail.pendingCount ? `<article class="card mail-queue"><div><h3>Чеки, которые нужно проверить</h3>
    <p class="muted">${Number(mail.pendingCount)} писем без всех данных для автоматического разбора. Показаны последние 20.</p>
    ${mail.pending.map((item) => `<div class="list-row"><span><strong>${escapeText(item.store || "Магазин не определён")}</strong>
      <small>${dateText(item.received_on)} · ${escapeText(item.formats)}</small></span>
      ${item.link ? `<a href="${escapeText(item.link)}" target="_blank" rel="noopener noreferrer" class="text-button">Открыть чек ↗</a>` : ""}</div>`).join("")}</div></article>` : "";
  return `<div class="collection">
    <article class="card mail-card">
      <header class="card-header"><div class="row-leading"><span class="store-mark other">${icon("mail")}</span>
        <h2>Адрес для пересылки чеков</h2></div>
        ${mail.connected ? '<span class="pill good">Подключена</span>' : ""}</header>
      ${mail.forwardTo ? `<div class="mail-address">
        <strong id="receipt-forward-address">${escapeText(mail.forwardTo)}</strong>
        <button class="button primary" type="button" data-action="mail-copy">Скопировать адрес</button></div>
      <p class="muted">Пересылай сюда чеки из всех магазинов. «Полка» определит магазин по данным чека и письма.</p>
      <p class="hint">Как настроить фильтр в
        <a class="connection-link" href="https://yandex.ru/support/yandex-360/customers/mail/ru/web/preferences/filters/forwarding" target="_blank" rel="noopener noreferrer">Яндекс Почте</a>,
        <a class="connection-link" href="https://help.mail.ru/mail/letters/sorting/filters/" target="_blank" rel="noopener noreferrer">Почте Mail</a>
        или <a class="connection-link" href="https://support.google.com/mail/answer/10957?hl=ru" target="_blank" rel="noopener noreferrer">Gmail</a>.
      </p>` : `<p class="muted">${local
        ? "Адрес появится здесь после подключения отдельного ящика для чеков. Из своей почты пересылай сюда только чеки."
        : "В рабочей «Полке» адрес появляется после подключения ящика для чеков на Mac."}</p>`}
      ${mail.connected && last ? `<p class="muted">Последняя проверка ${escapeText(last)}</p>` : ""}
      ${mail.error ? `<p class="form-status" data-error="true">${escapeText(mail.error)}</p>` : ""}
      <div class="dialog-actions">${mailButtons}</div>
    </article>
    <article class="card"><div><h3>Старые чеки</h3><p class="muted">Перешли выбранные письма на адрес для чеков или добавь сохранённые письма пачкой.</p></div>
      <div class="dialog-actions"><button class="button" data-action="mail-archive">Добавить старые письма</button>
      ${mail.connected ? `<button class="button" data-action="mail-history"${mail.busy ? " disabled" : ""}>Проверить весь ящик</button>` : ""}</div></article>
    ${pending}${stores.map((store) => {
    const connected = store.code === "vv" && state.connection.connected;
    const receiptButton = `<button class="button" data-import="${store.code}">${store.code === "magnit" ? "Добавить скриншот" : "Добавить чек"}</button>`;
    const controls = store.code !== "vv" ? receiptButton : connected
      ? '<button class="button" data-action="sync">Синхронизировать</button><button class="button" data-action="connect">Переподключить</button>'
      : '<button class="button" data-action="connect">Подключить</button>';
    return `<article class="card"><div class="row-leading">${storeMark(store.name)}<div>
      <h3>${store.name} ${connected ? '<span class="pill good">Подключён</span>' : ""}</h3>
      <p class="muted">${store.note}</p>
      ${connected ? `<p class="muted">Заказов в истории ${Number(state.connection.orders || 0)}.</p>` : ""}
      </div></div><div class="dialog-actions">${controls}</div></article>`;
  }).join("")}</div>`;
}

const views = { overview: dashboard, receipts: journalView, products: productsView, stock: stockView, plan: planView, stores: storesView };
function draw() {
  const requested = location.hash.slice(1);
  state.page = Object.hasOwn(views, requested) ? requested : "overview";
  const [title, description] = months[state.page];
  $("page-title").textContent = title;
  $("page-description").textContent = description;
  $("period-label").hidden = !["overview", "receipts", "products", "plan"].includes(state.page);
  $("period").innerHTML = [...new Set([...state.monthOptions, state.month])].sort().reverse().map((month) =>
    `<option value="${month}"${state.month === month ? " selected" : ""}>${monthTitle(month)}</option>`).join("");
  document.querySelectorAll("[data-page]").forEach((element) => {
    if (element.dataset.page === state.page) element.setAttribute("aria-current", "page");
    else element.removeAttribute("aria-current");
  });
  $("content").innerHTML = state.error ? `<article class="card">${empty(state.error)}</article>` : views[state.page]();
}

const receiptSelections = new WeakMap();

function selectJournalMonth(month) {
  state.month = month;
  state.filter = "";
  state.search = "";
  location.hash = "receipts";
}

async function openImportedOrder(result, savedMessage, existingMessage) {
  if (!(result.added > 0 || result.unchanged > 0 || result.replaced > 0) || !result.month || !result.orderId) {
    throw new Error("Сохранение покупки не подтверждено. Обнови вкладку и попробуй снова.");
  }
  selectJournalMonth(result.month);
  $("dialog").close();
  await load();
  if (!state.orders.some((order) => order.id === result.orderId)) {
    announce("Не удалось показать покупку в журнале. Обнови страницу и проверь выбранный месяц.", true);
    return;
  }
  announce(result.added > 0 || result.replaced > 0 ? savedMessage : existingMessage);
  showOrder(result.orderId);
}

function receiptDialog(code = "", existing = null) {
  if (!local) {
    dialog("Добавить чек", '<p class="hint">В локальной «Полке» можно выбрать файл или вставить скриншот чека без регистрации. Здесь можно попробовать на вымышленной покупке.</p><div class="dialog-actions"><button class="button primary" data-action="demo-import">Добавить пример</button></div>');
    return;
  }
  dialog(existing ? "Заново прочитать состав" : "Добавить чек", `<form id="receipt-form" data-store="${escapeText(code)}" data-edit="${escapeText(existing?.id)}">
    <div class="receipt-drop">
      <span class="store-mark" aria-hidden="true">${icon("receipt")}</span>
      <h3>Перетащи чек сюда</h3>
      <p class="hint">${existing ? "Выбери снимки, на которых видны названия и количество товаров этой покупки."
    : "Один чек или несколько скриншотов одного заказа. Можно вставить скриншот через ⌘V."}</p>
      <button class="button primary" type="button" data-action="pick-receipt">Выбрать файлы</button>
      <input type="file" name="receipt" accept="${existing ? "" : ".json,.eml,.pdf,"}.jpg,.jpeg,.png,.heic,.webp" multiple hidden>
    </div>
    <p class="hint">«Полка» читает выбранный файл на Mac. В журнале сохраняются данные покупки, исходный файл туда не копируется.</p>
    <div class="receipt-store" hidden>
      <label>Магазин<select class="input" name="store" required><option value="">Выбери магазин</option>
        ${stores.map((store) => `<option value="${store.code}">${store.name}</option>`).join("")}
        <option value="other">Другой магазин</option></select></label>
      <button class="button primary" type="submit">Сохранить чек</button>
    </div>
    <p class="form-status" role="status"></p></form>`);
}

async function importSelectedFiles(form, selection) {
  const files = [...(selection ?? [])];
  if (!files.length) return;
  if (files.length < 2 && !form.dataset.edit) {
    await importChosenReceipt(form, files[0]);
    return;
  }
  if (form.dataset.busy === "true") return;
  if (files.length > 8 || files.some((file) => !/\.(?:png|jpe?g|heic|webp)$/i.test(file.name))) {
    setFormStatus(form, "Выбери до восьми скриншотов одного заказа. PDF и электронные чеки добавляются по одному.", true);
    return;
  }
  const MB = 1024 * 1024;
  if (files.some((file) => file.size > 10 * MB) || files.reduce((total, file) => total + file.size, 0) > 47 * MB) {
    setFormStatus(form, "Допустимый размер — до 10 МБ на изображение и до 47 МБ на весь заказ.", true);
    return;
  }
  const pick = form.querySelector("[data-action=pick-receipt]");
  const payload = new FormData();
  for (const file of files) payload.append("screens", file);
  form.dataset.busy = "true";
  pick.disabled = true;
  form.querySelector(".receipt-store").hidden = true;
  receiptSelections.delete(form);
  setFormStatus(form, "Читаем скриншоты и объединяем их в один заказ…");
  try {
    const query = new URLSearchParams({ store: form.dataset.store });
    const result = await api(`/api/order/scan?${query}`, { method: "POST", body: payload });
    if (form.isConnected && $("dialog").open) {
      const existing = state.orders.find((order) => order.id === form.dataset.edit);
      if (form.dataset.edit && !existing) throw new Error("Покупка не найдена. Открой её снова в журнале.");
      const draft = result.review;
      if (existing && existing.id !== `snapshot:${draft.fingerprint}`) {
        const shop = stores.find((store) => store.code === draft.store);
        if ((draft.date && draft.date !== existing.date) || (shop && shop.name !== existing.store)) {
          throw new Error("На снимках другая дата или другой магазин. Выбери скриншоты этой покупки.");
        }
      }
      if (existing && !draft.items.length) throw new Error("На снимках не удалось прочитать товары. Выбери снимки состава заказа.");
      orderDialog(draft, existing);
    }
  } catch (error) {
    setFormStatus(form, error.message || "Не удалось прочитать скриншоты.", true);
  } finally {
    form.dataset.busy = "false";
    pick.disabled = false;
    form.elements.receipt.value = "";
  }
}

async function importChosenReceipt(form, file, store = form.dataset.store) {
  if (!file || form.dataset.busy === "true") return;
  const extension = file.name.split(".").at(-1).toLowerCase();
  const limit = extension === "eml" ? 25 : 10;
  if (file.size > limit * 1024 * 1024) {
    setFormStatus(form, `Выбери файл размером до ${limit} МБ.`, true);
    return;
  }
  const pick = form.querySelector("[data-action=pick-receipt]");
  const save = form.querySelector("[type=submit]");
  form.dataset.busy = "true";
  pick.disabled = save.disabled = true;
  form.querySelector(".receipt-store").hidden = true;
  receiptSelections.delete(form);
  setFormStatus(form, "Читаем чек и сверяем итог…");
  try {
    const query = new URLSearchParams({ store, filename: extension });
    const result = await api(`/api/receipt?${query}`, {
      method: "POST",
      headers: { "Content-Type": "application/octet-stream", "X-Polka-Receipt-Review": "1" },
      body: file
    });
    if (!form.isConnected || !$("dialog").open) return;
    if (result.needsStore) {
      receiptSelections.set(form, file);
      form.querySelector(".receipt-store").hidden = false;
      form.elements.store.value = "";
      form.elements.store.focus();
      setFormStatus(form, "Итог чека сверили. Укажи магазин, чтобы сохранить покупку.");
      return;
    }
    if (result.review) {
      orderDialog(result.review);
      return;
    }
    if (result.found === 0) throw new Error("В этом письме не нашлось чека.");
    if (result.pending > 0 && !(result.added > 0 || result.unchanged > 0)) {
      location.hash = "stores";
      announce(`На проверку: ${result.pending}. В журнал покупки пока не добавлены.`);
      $("dialog").close();
      await load();
      return;
    }
    const pending = result.pending > 0 ? ` На проверку: ${result.pending}.` : "";
    await openImportedOrder(result, `Добавлено чеков: ${result.added}.${pending}`,
      `Чек уже был в журнале. Показана сохранённая покупка.${pending}`);
  } catch (error) {
    setFormStatus(form, error.message || "Не удалось прочитать чек.", true);
  } finally {
    form.dataset.busy = "false";
    pick.disabled = save.disabled = false;
    form.elements.receipt.value = "";
  }
}

function orderItemRow(item = {}) {
  const units = ["", "шт", "кг", "л"];
  return `<div class="order-item">
    <label class="order-name">Товар<input class="input" name="name" maxlength="140" required value="${escapeText(item.name)}"></label>
    <label>Количество<input class="input" name="quantity" inputmode="decimal" placeholder="Неизвестно" value="${escapeText(item.quantity)}"></label>
    <label>Ед. изм.<select class="input" name="unit">${units.map((unit) =>
      `<option value="${unit}"${unit === item.unit ? " selected" : ""}>${unit || "—"}</option>`).join("")}</select></label>
    <label>Сумма, ₽<input class="input" name="paid" inputmode="decimal" value="${escapeText(item.paid)}"></label>
    <button class="icon-button" type="button" data-action="remove-order-item" aria-label="Убрать товар" data-icon>${icon("close")}</button>
  </div>`;
}

function orderDialog(draft, existing = null) {
  const missing = draft.items.filter((item) => !item.quantity).length;
  dialog(existing ? "Уточнить состав покупки" : "Проверить заказ", `<p class="hint">${draft.pages > 1 ? `Скриншотов в этом заказе: ${Number(draft.pages)}. ` : ""}${existing
    ? `${escapeText(existing.store)} · ${dateText(existing.date)} · ${money(existing.total)}` : "Сверь дату, товары и сумму списания."}</p>
    <form id="order-form">
      <input type="hidden" name="fingerprint" value="${escapeText(existing ? existing.id.slice("snapshot:".length) : draft.fingerprint)}">
      ${existing ? `<input type="hidden" name="revision" value="${escapeText(existing.revision)}">` : `<div class="order-fields">
        <label>Магазин<select class="input" name="store" required><option value="">Выбери магазин</option>
          ${[...stores, { code: "other", name: "Другой магазин" }].map((store) =>
            `<option value="${store.code}"${store.code === draft.store ? " selected" : ""}>${store.name}</option>`).join("")}</select></label>
        <label>Дата покупки<input class="input" type="date" name="date" required value="${escapeText(draft.date)}"></label>
        <label>Списано за заказ, ₽<input class="input" name="total" inputmode="decimal" required value="${escapeText(draft.total)}"></label>
      </div>
      ${draft.totalHint ? `<p class="hint">${escapeText(draft.totalHint)}</p>` : ""}`}
      ${!draft.items.length ? '<p class="hint">Товары не распознаны. Добавь их вручную или загрузи скриншот состава заказа.</p>'
    : missing ? `<p class="hint">Без количества: ${missing} поз. Укажи количество, если оно видно на чеке.</p>` : ""}
      <div id="order-items">${(draft.items.length ? draft.items : [{}]).map(orderItemRow).join("")}</div>
      <div><button class="button" type="button" data-action="add-order-item">Добавить товар</button></div>
      ${existing ? "" : '<label class="check-label"><input type="checkbox" name="confirmed" required> Заказ получен, сумма окончательная</label>'}
      <p class="form-status" role="status"></p><div class="dialog-actions"><button class="button primary" type="submit">${existing ? "Сохранить состав" : "Сохранить покупку"}</button></div>
    </form>`);
}

function showOrder(id) {
  const order = state.orders.find((entry) => entry.id === id);
  if (!order) return;
  dialog(order.store, `<p class="hint">${dateText(order.date)} · ${escapeText(order.channel)} · ${money(order.total)}</p>
    <div class="table-frame"><table><thead><tr><th>Товар</th><th>Количество</th><th>Оплачено</th></tr></thead><tbody>
    ${order.items.map((item) => `<tr><td>${item.needsName ? "Название не распознано" : escapeText(item.name)}</td>
      <td>${item.quantity != null ? quantityText(item.quantity, item.unit) : "Неизвестно"}</td><td>${money(item.paid)}</td></tr>`).join("")}
    </tbody></table></div>
    ${order.revision ? `<div class="dialog-actions">
      <button class="button primary" type="button" data-edit-order="${escapeText(order.id)}">Уточнить состав</button>
      <button class="button" type="button" data-rescan-order="${escapeText(order.id)}">Заново прочитать скриншоты</button></div>` : ""}`);
}

function stockDialog(item = {}) {
  dialog("Отметить остаток", `<form id="stock-form"><label>Продукт<input class="input" name="product" required maxlength="120" value="${escapeText(item.product)}"></label>
    <label>Сколько осталось<select class="input" name="status">${["есть", "заканчивается", "нет"].map((status) =>
      `<option${status === item.status ? " selected" : ""}>${status}</option>`).join("")}</select></label>
    <label>Уточнение<input class="input" name="note" maxlength="160" placeholder="Например, половина упаковки" value="${escapeText(item.note)}"></label>
    <p class="form-status" role="status"></p><div class="dialog-actions"><button class="button primary" type="submit">Сохранить</button></div></form>`);
}

function connectDialog() {
  if (!local) {
    dialog("Подключить ВкусВилл", '<p class="hint">Подключение личного кабинета доступно в приложении на Mac. На этом сайте открыта демонстрация с вымышленными покупками.</p>');
    return;
  }
  dialog("Подключить ВкусВилл", `<p class="hint"><a class="connection-link" href="https://vkusvill.ru/oauth/registration/" target="_blank" rel="noopener noreferrer">Зарегистрируй клиента у ВкусВилла</a>
    с адресом возврата <code>http://127.0.0.1:8765/callback</code> и доступом к истории заказов.</p>
    <form id="connection-form" autocomplete="off"><label>Client ID<input class="input" name="client_id" required maxlength="512"></label>
    <label>Client Secret<input class="input" name="client_secret" type="password" required maxlength="512"></label>
    <label class="check-label"><input type="checkbox" name="offline" checked> Запросить обновление доступа</label>
    <p class="form-status" role="status"></p><div class="dialog-actions"><button class="button primary" type="submit">Продолжить во ВкусВилл</button></div></form>`);
}

function mailDialog() {
  if (!local) {
    dialog("Подключить почту", '<p class="hint">Подключение доступно в «Полке» на Mac. Можно использовать один отдельный ящик, куда автоматически пересылаются чеки из всех магазинов.</p>');
    return;
  }
  dialog("Подключить ящик для чеков", `<p class="hint">Создай отдельный ящик и укажи его здесь. После подключения появится адрес, на который можно пересылать только чеки.</p>
    <form id="mail-form" autocomplete="off">
      <input type="hidden" name="dedicated" value="on">
      <label>Почтовый сервис<select class="input" name="provider" id="mail-provider"><option value="yandex">Яндекс Почта</option><option value="mail">Почта Mail</option><option value="gmail">Gmail</option></select></label>
      <label>Адрес ящика для чеков<input class="input" name="address" type="email" placeholder="name@example.com" required maxlength="160"></label>
      <label>Пароль приложения<input class="input" name="password" type="password" autocomplete="new-password" required maxlength="128"></label>
      <p class="hint"><a class="connection-link" id="mail-help" href="https://yandex.ru/support/yandex-360/customers/mail/ru/mail-clients/others" rel="noopener noreferrer" target="_blank">Как создать пароль приложения</a></p>
      <p class="form-status" role="status"></p><div class="dialog-actions"><button class="button primary" type="submit">Подключить и загрузить чеки</button>
      ${state.mail.connected ? '<button class="button" type="button" data-action="mail-disconnect">Отключить</button>' : ""}</div>
    </form>`);
}

function archiveDialog() {
  if (!local) {
    dialog("Добавить старые письма", '<p class="hint">Историю можно добавить пачкой в «Полке» на Mac. Здесь показана демоверсия.</p>');
    return;
  }
  dialog("Добавить старые письма", `<p class="hint">Выбери только письма с чеками. Можно загрузить несколько файлов EML за раз, в том числе письма со вложенными письмами.</p>
    <form id="archive-form"><label>Письма с чеками<input class="input" name="emails" type="file" accept=".eml" multiple required></label>
      <p class="form-status" role="status"></p><div class="dialog-actions"><button class="button primary" type="submit">Загрузить письма</button></div>
    </form>`);
}

async function handleSubmit(event) {
  event.preventDefault();
  const form = event.target;
  const values = new FormData(form);
  if (form.id === "receipt-form") {
    await importChosenReceipt(form, receiptSelections.get(form), values.get("store"));
    return;
  }
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  setFormStatus(form, "Обрабатываем…");
  try {
    if (form.id === "order-form") {
      const readAmount = (value) => value.trim().replace(/\s/g, "").replace(",", ".");
      const items = [...form.querySelectorAll(".order-item")].map((row) => {
        const get = (name) => row.querySelector(`[name=${name}]`).value;
        const quantity = readAmount(get("quantity"));
        const unit = get("unit");
        if (quantity && !unit) throw new Error("Выбери единицу измерения для указанного количества.");
        return { name: get("name"), quantity, unit, paid: readAmount(get("paid")) };
      });
      const purchase = values.get("revision") ? { revision: values.get("revision"), confirmed: true } : {
        store: values.get("store"), date: values.get("date"), total: readAmount(values.get("total")),
        confirmed: values.get("confirmed") === "on"
      };
      const result = await send("/api/order/confirm", {
        fingerprint: values.get("fingerprint"), ...purchase, items
      });
      await openImportedOrder(result, result.replaced ? "Состав покупки обновлён." : "Покупка по скриншоту добавлена.",
        "Заказ уже был в журнале. Показана сохранённая покупка.");
      return;
    } else if (form.id === "stock-form") {
      const item = Object.fromEntries(values);
      item.product = item.product.trim();
      item.note = item.note.trim();
      if (!item.product) throw new Error("Введи название продукта.");
      if (local) await send("/api/stock", item);
      else {
        const index = demoStock.findIndex((entry) => entry.product.toLowerCase() === item.product.toLowerCase());
        const updated = { ...item, observed_on: "2026-11-30" };
        if (index >= 0) demoStock[index] = updated;
        else demoStock.push(updated);
      }
      announce("Остаток обновлён.");
    } else if (form.id === "connection-form") {
      const result = await send("/api/connect", Object.fromEntries(values));
      form.reset();
      location.assign(result.url);
      return;
    } else if (form.id === "mail-form") {
      await send("/api/mail/connect", Object.fromEntries(values));
      form.reset();
      location.hash = "stores";
      announce("Почта подключена. Скопируй адрес для пересылки чеков.");
    } else if (form.id === "archive-form") {
      const emails = values.getAll("emails");
      const result = { added: 0, pending: 0, failed: 0, found: 0, month: "" };
      for (const [index, file] of emails.entries()) {
        setFormStatus(form, `Проверяем письмо ${index + 1} из ${emails.length}…`);
        try {
          const current = await api("/api/mail/archive", {
            method: "POST", headers: { "Content-Type": "application/octet-stream" }, body: file
          });
          for (const key of ["found", "added", "pending"]) result[key] += current[key];
          if (current.month && current.month > result.month) result.month = current.month;
        } catch { result.failed++; }
      }
      announce(`Найдено чеков: ${result.found}. Добавлено: ${result.added}. На проверку: ${result.pending}.` +
        (result.failed ? ` Не удалось прочитать файлов: ${result.failed}.` : ""), result.failed > 0);
      if (result.month && result.added) selectJournalMonth(result.month);
    }
    if (form.isConnected) $("dialog").close();
    await load();
  } catch (error) {
    setFormStatus(form, error.message || "Действие не завершилось.", true);
  } finally {
    button.disabled = false;
  }
}

$("add-receipt").addEventListener("click", () => receiptDialog());
$("close-dialog").addEventListener("click", () => $("dialog").close());
$("dialog").addEventListener("close", () => {
  const form = $("receipt-form");
  if (form && !$("dialog").open) receiptSelections.delete(form);
});
$("dialog-content").addEventListener("submit", handleSubmit);
$("dialog-content").addEventListener("change", (event) => {
  if (event.target.name === "receipt" && event.target.form?.id === "receipt-form") {
    importSelectedFiles(event.target.form, event.target.files);
  }
  if (event.target.id === "mail-provider") {
    $("mail-help").href = {
      yandex: "https://yandex.ru/support/yandex-360/customers/mail/ru/mail-clients/others",
      mail: "https://help.mail.ru/mail/faq/password/external/",
      gmail: "https://support.google.com/accounts/answer/185833?hl=ru"
    }[event.target.value];
  }
});
$("dialog-content").addEventListener("dragover", (event) => {
  const zone = event.target.closest(".receipt-drop");
  if (!zone) return;
  event.preventDefault();
  zone.dataset.dragging = "true";
});
$("dialog-content").addEventListener("dragleave", (event) => {
  const zone = event.target.closest(".receipt-drop");
  if (zone && !zone.contains(event.relatedTarget)) zone.dataset.dragging = "false";
});
$("dialog-content").addEventListener("drop", (event) => {
  const zone = event.target.closest(".receipt-drop");
  if (!zone) return;
  event.preventDefault();
  zone.dataset.dragging = "false";
  importSelectedFiles(zone.closest("form"), event.dataTransfer?.files);
});
document.addEventListener("paste", (event) => {
  const form = $("dialog").open && $("receipt-form");
  if (!form) return;
  const image = [...(event.clipboardData?.files ?? [])].find((file) => file.type.startsWith("image/"));
  if (!image) return;
  event.preventDefault();
  importSelectedFiles(form, [new File([image], "скриншот." + (image.type === "image/jpeg" ? "jpg" : image.type.split("/")[1]), { type: image.type })]);
});
$("period").addEventListener("change", (event) => {
  state.month = event.target.value;
  state.filter = "";
  load();
});
$("content").addEventListener("input", (event) => {
  if (event.target.id === "product-search") {
    state.productSearch = event.target.value;
    $("product-results").innerHTML = productRows(productStats(state.orders));
    return;
  }
  if (event.target.id !== "search") return;
  state.search = event.target.value;
  $("order-results").innerHTML = orderRows(filteredOrders(), "Чеки не найдены.");
});
$("content").addEventListener("change", (event) => {
  if (event.target.id !== "shop-filter") return;
  state.filter = event.target.value;
  $("order-results").innerHTML = orderRows(filteredOrders(), "Чеки не найдены.");
});
document.addEventListener("click", async (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.order) showOrder(button.dataset.order);
  if (button.dataset.editOrder || button.dataset.rescanOrder) {
    const order = state.orders.find((entry) => entry.id === (button.dataset.editOrder || button.dataset.rescanOrder));
    if (order && button.dataset.editOrder) {
      orderDialog({ items: order.items.map((item) => item.needsName ? { ...item, name: "" } : item) }, order);
    } else if (order) {
      receiptDialog(stores.find((store) => store.name === order.store)?.code || "", order);
    }
  }
  if (button.dataset.stock) stockDialog(state.stock.find((item) => item.product === button.dataset.stock));
  if (button.dataset.import) receiptDialog(button.dataset.import);
  const { action } = button.dataset;
  if (action === "pick-receipt") button.closest("form").elements.receipt.click();
  if (action === "add-order-item") {
    if ($("order-items").children.length >= 60) return;
    $("order-items").insertAdjacentHTML("beforeend", orderItemRow());
    $("order-items").lastElementChild.querySelector("input").focus();
  }
  if (action === "remove-order-item") {
    button.closest(".order-item").remove();
    if (!$("order-items").children.length) $("order-items").innerHTML = orderItemRow();
  }
  if (action === "stock") stockDialog();
  if (action === "connect") connectDialog();
  if (action === "mail-settings") mailDialog();
  if (action === "mail-archive") archiveDialog();
  if (action === "mail-copy" && state.mail.forwardTo) {
    try {
      await navigator.clipboard.writeText(state.mail.forwardTo);
      announce("Адрес для пересылки скопирован.");
    } catch {
      const range = document.createRange();
      range.selectNodeContents($("receipt-forward-address"));
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      announce("Адрес выделен. Нажми ⌘C, чтобы скопировать.");
    }
  }
  if (action === "mail-sync" || action === "mail-history" || action === "mail-disconnect") {
    button.disabled = true;
    try {
      const disconnect = action === "mail-disconnect";
      await send(disconnect ? "/api/mail/disconnect" : "/api/mail/sync", { history: action === "mail-history" });
      if (disconnect) $("dialog").close();
      announce(disconnect ? "Почта отключена. Сохранённые чеки остались в журнале."
        : action === "mail-history" ? "Проверяем все письма в ящике для чеков…" : "Проверяем новые письма с чеками.");
      await load();
    } catch (error) {
      if (action === "mail-disconnect") setFormStatus(button.form, error.message, true);
      else announce(error.message, true);
    } finally { button.disabled = false; }
  }
  if (action === "demo-import" && !local) {
    const last = Number(new Date(Number(state.month.slice(0, 4)), Number(state.month.slice(-2)), 0).getDate());
    demoOrders.push(sampleOrder(state.month, last, 2, ["rice", "milk", "apple"], demoOrders.length));
    $("dialog").close();
    announce("Пример чека добавлен.");
    location.hash = "receipts";
    load();
  }
  if (action === "sync" && local) {
    button.disabled = true;
    announce("Загружаем историю ВкусВилла…");
    try {
      const result = await send("/api/sync", {});
      announce(`ВкусВилл: загружено заказов — ${result.count}.`);
      await load();
    } catch (error) {
      announce(error.message, true);
    } finally { button.disabled = false; }
  }
});
window.addEventListener("hashchange", draw);
$("workspace-title").textContent = local ? "На этом Mac" : "Демоверсия";
$("workspace-description").textContent = local ? "Чеки хранятся на этом компьютере." : "Все суммы и покупки вымышлены.";
const callbackStatus = new URLSearchParams(location.search).get("connection");
if (local && callbackStatus) {
  announce(callbackStatus === "done" ? "ВкусВилл подключён. История сохранена."
    : callbackStatus === "saved" ? "Доступ сохранён. Историю можно попробовать загрузить ещё раз."
    : "Подключение не завершилось. Проверь данные клиента и выбранные разрешения.", callbackStatus === "error");
  history.replaceState(null, "", "/#stores");
}
draw();
load();
if (local) setInterval(() => {
  if (state.page === "stores" && state.mail.connected && !$("dialog").open && !document.hidden &&
      !document.activeElement?.matches("[data-action]")) load();
}, 7000);

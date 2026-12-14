import { inspect, report } from "./analysis.js";
const $ = (id) => document.getElementById(id);
const form = $("composer"),
  input = $("message"),
  picker = $("file"),
  stream = $("stream");
let file = null,
  busy = false;
function node(tag, text, cls) {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  if (cls) el.className = cls;
  return el;
}
function controls() {
  $("send").disabled = busy || !(input.value.trim() || file);
  $("attach").disabled = busy;
  $("attached").hidden = !file;
  $("filename").textContent = file?.name || "";
}
function post(isBot) {
  const wrap = node("article", undefined, "post");
  const body = node("div"),
    head = node("div", undefined, "author");
  head.append(node("b", isBot ? "Оговорки" : "Вы"));
  if (isBot) head.append(node("small", "БОТ"));
  head.append(
    node(
      "time",
      new Date().toLocaleTimeString("ru-RU", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    ),
  );
  body.append(head);
  wrap.append(
    node("span", isBot ? "§" : "В", "avatar " + (isBot ? "bot" : "user")),
    body,
  );
  $("messages").append(wrap);
  return { wrap, body };
}
function scrollDown() {
  stream.scrollTop = stream.scrollHeight;
}
function showFindings(body, items, source) {
  body.append(
    node(
      "p",
      items.length
        ? "Нашёл формулировки об ответственности. Сверьте цитаты с договором."
        : "По правилам поиска совпадений не найдено. Проверьте условия договора вручную.",
    ),
  );
  for (const item of items) {
    const card = node("section", undefined, "finding");
    card.append(
      node("em", item.risk + " · " + item.type),
      node("strong", item.summary),
      node("blockquote", "«" + item.quote + "»"),
      node("cite", item.locator),
    );
    body.append(card);
  }
  const link = node("a", "↓  Скачать отчёт DOCX", "download");
  link.href = URL.createObjectURL(report(source, items));
  link.download = "Отчёт по оговоркам.docx";
  body.append(link);
}
$("today").textContent =
  "Сегодня, " +
  new Date().toLocaleDateString("ru-RU", { day: "numeric", month: "long" });
$("attach").onclick = () => picker.click();
picker.onchange = () => {
  file = picker.files[0] || null;
  controls();
  input.focus();
};
$("remove").onclick = () => {
  file = null;
  picker.value = "";
  controls();
  input.focus();
};
$("example").onclick = () => {
  const example =
    "При нарушении срока поставки поставщик уплачивает неустойку в размере 5% от цены договора. Заказчик вправе расторгнуть договор при просрочке свыше 30 дней.";
  input.value = input.value ? input.value + "\n" + example : example;
  controls();
  input.focus();
};
function menu(open) {
  $("sidebar").classList.toggle("open", open);
  $("menu").setAttribute("aria-expanded", String(open));
}
$("menu").onclick = () => menu(!$("sidebar").classList.contains("open"));
document.querySelector(".active").onclick = () => {
  menu(false);
  input.focus();
};
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") menu(false);
});
input.oninput = controls;
input.onkeydown = (e) => {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    if (!$("send").disabled) form.requestSubmit();
  }
};
form.onsubmit = async (e) => {
  e.preventDefault();
  const text = input.value.trim(),
    uploaded = file;
  if (busy || (!text && !uploaded)) return;
  busy = true;
  const user = post(false);
  if (text) user.body.append(node("p", text));
  if (uploaded) user.body.append(node("p", "📎 " + uploaded.name));
  const reply = post(true);
  const status = node("p", "Проверяю…");
  reply.body.append(status);
  input.value = "";
  picker.value = "";
  file = null;
  controls();
  scrollDown();
  try {
    const items = await inspect(text, uploaded);
    status.remove();
    showFindings(
      reply.body,
      items,
      uploaded?.name ||
        (/^https?:\/\/\S+$/i.test(text) ? text : "Текст сообщения"),
    );
  } catch (err) {
    status.className = "error";
    status.textContent =
      err.message && /[А-Яа-яЁё]/.test(err.message)
        ? err.message
        : "Не удалось прочитать материал. Попробуйте вставить текст в сообщение.";
  } finally {
    busy = false;
    controls();
    const thread = node("button", "Свернуть ответ", "thread");
    thread.setAttribute("aria-expanded", "true");
    thread.onclick = () => {
      reply.wrap.hidden = !reply.wrap.hidden;
      thread.textContent = reply.wrap.hidden
        ? "Показать ответ"
        : "Свернуть ответ";
      thread.setAttribute("aria-expanded", String(!reply.wrap.hidden));
    };
    user.body.append(thread);
    reply.wrap.scrollIntoView({ block: "nearest" });
  }
};

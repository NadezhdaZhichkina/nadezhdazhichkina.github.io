import { patterns } from "./rules.js";
import { unzipSync, zipSync, strToU8, strFromU8 } from "./vendor/zip.mjs";

const MAX_BYTES = 25 * 1024 * 1024;
const MAX_CHARS = 2_000_000;
const compile = (s) => new RegExp(s.replaceAll("\\w", "[\\p{L}\\p{N}_]"), "iu");
const rules = Object.fromEntries(
  Object.entries(patterns)
    .filter(([k]) => k !== "types")
    .map(([k, v]) => [k, compile(v)]),
);
const types = patterns.types.map(([pattern, label]) => [
  compile(pattern),
  label,
]);
const consequences = [
  ["unlimited", 5, "Ответственность без ограничения"],
  ["termination", 2, "Расторжение или отказ от договора"],
  ["suspension", 2, "Приостановление исполнения"],
  ["audit", 1, "Аудит или проверка контрагента"],
  ["no_liability", 1, "В тексте указано отсутствие ответственности"],
];
export function analyze(chunks) {
  const findings = [];
  for (const { text, locator } of chunks) {
    if (text.length < 40 || !rules.keyword.test(text)) continue;
    const signals = [];
    for (const [key, label] of [
      ["percent_of_price", "Штраф или неустойка"],
      ["money", "Денежная сумма"],
    ]) {
      for (const m of text.matchAll(new RegExp(rules[key].source, "giu"))) {
        signals.push({
          weight: 4,
          label: label + " · " + m[0],
          index: m.index,
          length: m[0].length,
        });
      }
    }
    for (const [key, weight, label] of consequences) {
      const m = rules[key].exec(text);
      if (m)
        signals.push({ weight, label, index: m.index, length: m[0].length });
    }
    if (!signals.length) continue;
    const anchor = signals.reduce((a, b) => (a.weight >= b.weight ? a : b));
    const start = Math.max(0, anchor.index - 220),
      end = anchor.index + anchor.length + 220;
    const risk =
      anchor.weight === 5
        ? "Высокий риск"
        : signals.every((s) => s.label === consequences.at(-1)[2])
          ? "Низкий риск"
          : "Требует оценки юриста";
    findings.push({
      type:
        types.find(([re]) => re.test(text))?.[1] ||
        "Условие об ответственности",
      risk,
      locator,
      score: signals.reduce((n, s) => n + s.weight, 0),
      summary: [...new Set(signals.map((s) => s.label))].join(" · "),
      quote:
        (start ? "…" : "") +
        text.slice(start, end).trim() +
        (end < text.length ? "…" : ""),
    });
  }
  return findings.sort((a, b) => b.score - a.score).slice(0, 5);
}
function paragraphs(text, label) {
  return text
    .replace(/\r/g, "")
    .split(/\n+/)
    .map((text, i) => ({
      text: text.trim(),
      locator: label + " · абзац " + (i + 1),
    }))
    .filter((c) => c.text);
}
function readDocx(bytes) {
  let xml;
  try {
    const files = unzipSync(bytes, {
      filter: (f) => {
        if (f.name !== "word/document.xml") return false;
        if (f.originalSize > MAX_BYTES) throw Error();
        return true;
      },
    });
    xml = new DOMParser().parseFromString(
      strFromU8(files["word/document.xml"]),
      "application/xml",
    );
  } catch {
    throw Error(
      "Не удалось прочитать DOCX. Проверьте формат и защиту паролем.",
    );
  }
  const ns = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
  return [...xml.getElementsByTagNameNS(ns, "p")]
    .map((p, i) => ({
      locator: "Абзац " + (i + 1),
      text: [...p.getElementsByTagNameNS(ns, "t")]
        .map((t) => t.textContent)
        .join("")
        .trim(),
    }))
    .filter((c) => c.text);
}
async function readPdf(bytes) {
  const pdfjs = await import("./vendor/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "./vendor/pdf.worker.mjs",
    import.meta.url,
  ).href;
  const task = pdfjs.getDocument({
    data: bytes,
    isEvalSupported: false,
    useSystemFonts: true,
    useWorkerFetch: false,
  });
  try {
    const pdf = await task.promise,
      chunks = [];
    let size = 0;
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const text = content.items
        .map((item) => item.str || "")
        .join(" ")
        .trim();
      size += text.length;
      if (size > MAX_CHARS)
        throw Error("Слишком много текста. Выберите часть документа.");
      if (text) chunks.push({ locator: "Страница " + i, text });
      page.cleanup();
    }
    return chunks;
  } catch (e) {
    if (e.name === "PasswordException")
      throw Error("PDF защищён паролем. Приложите доступную копию.");
    throw e;
  } finally {
    await task.destroy();
  }
}
async function readBytes(bytes, kind, label) {
  if (kind === "pdf") return readPdf(bytes);
  if (kind === "docx") return readDocx(bytes);
  const text = new TextDecoder().decode(bytes);
  if (kind === "html") {
    // A template keeps remote images, frames and scripts inert.
    const template = document.createElement("template");
    template.innerHTML = text;
    template.content
      .querySelectorAll("script,style,nav,header,footer,noscript,template")
      .forEach((el) => el.remove());
    template.content
      .querySelectorAll("p,li,div,section,h1,h2,h3,tr,br")
      .forEach((el) => el.append("\n"));
    return paragraphs(template.content.textContent, label);
  }
  return paragraphs(text, label);
}
async function readLink(url) {
  if (url.protocol !== "https:")
    throw Error(
      "Для проверки ссылки нужен адрес HTTPS. Можно также вставить текст.",
    );
  let response;
  try {
    response = await fetch(url, {
      credentials: "omit",
      referrerPolicy: "no-referrer",
      signal: AbortSignal.timeout(20000),
    });
  } catch {
    throw Error(
      "Браузер не смог прочитать ссылку. Скопируйте текст страницы в чат или приложите файл.",
    );
  }
  if (!response.ok)
    throw Error("Сайт не выдал документ. Вставьте текст или приложите файл.");
  const reader = response.body.getReader(),
    parts = [];
  let size = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > MAX_BYTES) {
      await reader.cancel();
      throw Error("Размер документа превышает 25 МБ.");
    }
    parts.push(value);
  }
  const type = response.headers.get("content-type") || "";
  const pathname = new URL(response.url).pathname.toLowerCase();
  const kind =
    type.includes("pdf") || pathname.endsWith(".pdf")
      ? "pdf"
      : type.includes("wordprocessingml") || pathname.endsWith(".docx")
        ? "docx"
        : type.includes("html")
          ? "html"
          : type.startsWith("text/plain")
            ? "txt"
            : "";
  if (!kind) throw Error("По ссылке нужен текст, HTML, DOCX или PDF.");
  return readBytes(
    new Uint8Array(await new Blob(parts).arrayBuffer()),
    kind,
    url.hostname,
  );
}
export async function inspect(text, file) {
  let chunks;
  if (file) {
    const kind = file.name.split(".").at(-1).toLowerCase();
    if (!["docx", "pdf", "txt"].includes(kind))
      throw Error("Выберите DOCX, PDF или TXT.");
    if (file.size > MAX_BYTES) throw Error("Размер файла превышает 25 МБ.");
    chunks = await readBytes(
      new Uint8Array(await file.arrayBuffer()),
      kind,
      file.name,
    );
  } else {
    const input = text.replace(/^(?:проверить|проверь|check)\s+/iu, "").trim();
    chunks = /^https?:\/\/\S+$/i.test(input)
      ? await readLink(new URL(input))
      : paragraphs(input, "Сообщение");
  }
  if (!chunks.length)
    throw Error(
      "Не удалось извлечь текст. Для скана нужен файл с текстовым слоем.",
    );
  if (chunks.reduce((sum, c) => sum + c.text.length, 0) > MAX_CHARS)
    throw Error("Слишком много текста. Выберите часть документа.");
  return analyze(chunks);
}
export function report(source, findings) {
  const esc = (s) =>
    s
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
  const rows = [
    "Проверка договорных оговорок",
    source,
    ...findings.flatMap((f) => [
      f.risk + " · " + f.type,
      f.summary,
      f.locator,
      "«" + f.quote + "»",
      "",
    ]),
  ];
  if (!findings.length) rows.push("По правилам поиска совпадений не найдено.");
  rows.push("Результат автоматического поиска. Выводы проверяет юрист.");
  const files = {
    "[Content_Types].xml":
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
    "_rels/.rels":
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
    "word/document.xml":
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' +
      rows
        .map((s) => "<w:p><w:r><w:t>" + esc(s) + "</w:t></w:r></w:p>")
        .join("") +
      "<w:sectPr/></w:body></w:document>",
  };
  return new Blob(
    [
      zipSync(
        Object.fromEntries(
          Object.entries(files).map(([k, v]) => [k, strToU8(v)]),
        ),
      ),
    ],
    {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    },
  );
}

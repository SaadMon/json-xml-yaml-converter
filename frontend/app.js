const API_URL = "http://localhost:8080/backend_war_exploded/api/convertor/convert";

const sourceSelect = document.getElementById("sourceFormat");
const targetSelect = document.getElementById("targetFormat");
const inputBadge = document.getElementById("inputBadge");
const outputBadge = document.getElementById("outputBadge");

const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");
const inputHighlight = document.getElementById("inputHighlight");
const outputHighlight = document.getElementById("outputHighlight");
const inputWrapper = document.getElementById("inputWrapper");
const outputWrapper = document.getElementById("outputWrapper");

const statusDot = document.getElementById("statusDot");
const statusText = document.getElementById("statusText");
const themeToggle = document.getElementById("themeToggle");
const THEME_STORAGE_KEY = "formatConverterTheme";

const SAMPLES = {
  json: JSON.stringify({
    name: "Saad",
    program: "WISD",
    active: true,
    year: 2026,
    skills: ["Java", "Python", "SQL"]
  }, null, 2),
  xml: `<?xml version="1.0" encoding="UTF-8"?>\n<student active="true">\n  <name>Saad</name>\n  <program>WISD</program>\n  <year>2026</year>\n  <skills>\n    <skill>Java</skill>\n    <skill>Python</skill>\n  </skills>\n</student>`,
  yaml: `name: Saad\nprogram: WISD\nactive: true\nyear: 2026\nskills:\n  - Java\n  - Python\n  - SQL`
};

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const isDark = theme === "dark";
  themeToggle.querySelector(".theme-toggle-icon").textContent = isDark ? "☀" : "☾";
  themeToggle.querySelector(".theme-toggle-label").textContent = isDark ? "Light mode" : "Dark mode";
  themeToggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} mode`);
  themeToggle.setAttribute("aria-pressed", String(isDark));
}

try {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  if (savedTheme === "dark" || savedTheme === "light") {
    applyTheme(savedTheme);
  }
} catch (error) {
  console.warn("Could not read the saved theme preference.", error);
}

themeToggle.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(nextTheme);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
  } catch (error) {
    console.warn("Could not save the theme preference.", error);
  }
  themeToggle.classList.remove("is-changing");
  void themeToggle.offsetWidth;
  themeToggle.classList.add("is-changing");
});

// --- Status Helper ---
function setStatus(type, message) {
  statusDot.className = "status-dot";
  if (type === "success") statusDot.classList.add("success");
  if (type === "error") statusDot.classList.add("error");
  statusText.textContent = message;
}

// --- Badges ---
function updateBadge(el, format) {
  el.textContent = format.toUpperCase();
  el.className = `badge badge-${format}`;
}

// --- Syntax Highlighting ---
function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function highlightJSON(code) {
  const normalized = code.replace(/\r\n?/g, "\n");
  const esc = escapeHtml(normalized);

  // Tokenize strings, keys, numbers, booleans/null, and punctuation in one pass
  const tokenRegex =
    /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d+)?(?:[eE][+\-]?\d+)?|[{}\[\],:]/g;

  return esc.replace(tokenRegex, (match, strToken, colon, boolToken) => {
    if (strToken !== undefined) {
      if (colon !== undefined) {
        return `<span class="syn-key">${strToken}</span><span class="syn-punct">${colon}</span>`;
      }
      return `<span class="syn-string">${strToken}</span>`;
    }
    if (boolToken !== undefined) {
      return `<span class="syn-bool">${boolToken}</span>`;
    }
    if (/^[{}\[\],:]$/.test(match)) {
      return `<span class="syn-punct">${match}</span>`;
    }
    return `<span class="syn-number">${match}</span>`;
  });
}








function highlightXML(code) {
  const esc = escapeHtml(code);

  // 1. Comments
  let out = esc.replace(
    /(&lt;!--[\s\S]*?--&gt;)/g,
    `<span class="syn-xml-comment">$1</span>`
  );

  // 2. XML declaration / processing instructions (<?xml ...?>)
  out = out.replace(
    /(&lt;\?)([\w:-]+)([\s\S]*?)(\?&gt;)/g,
    (_, open, target, rest, close) =>
      `<span class="syn-xml-prolog">${open}${target}</span>${colorXmlAttrs(rest)}<span class="syn-xml-prolog">${close}</span>`
  );

  // 3. Closing tags (</name>)
  out = out.replace(
    /(&lt;\/)([\w:.-]+)(\s*&gt;)/g,
    `<span class="syn-punct">$1</span><span class="syn-xml-tag">$2</span><span class="syn-punct">$3</span>`
  );

  // 4. Opening & self-closing tags (<name attr="val">)
  out = out.replace(
    /(&lt;)([\w:.-]+)((?:\s+[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*'))*\s*)(\/?&gt;)/g,
    (_, open, tag, attrs, close) =>
      `<span class="syn-punct">${open}</span><span class="syn-xml-tag">${tag}</span>${colorXmlAttrs(attrs)}<span class="syn-punct">${close}</span>`
  );

  return out;
}

function colorXmlAttrs(attrs) {
  return attrs.replace(
    /([\w:.-]+)(\s*=\s*)("[^"]*"|'[^']*')/g,
    `<span class="syn-xml-attr">$1</span><span class="syn-punct">$2</span><span class="syn-xml-val">$3</span>`
  );
}











function highlightYAML(code) {
  const normalized = code.replace(/\r\n?/g, "\n");

  return normalized
    .split("\n")
    .map((line) => {
      const trimmedLeft = line.trimStart();

      // Full-line comment or document marker
      if (trimmedLeft.startsWith("#")) {
        return `<span class="syn-xml-comment">${escapeHtml(line)}</span>`;
      }
      if (line === "---" || line === "...") {
        return `<span class="syn-punct">${escapeHtml(line)}</span>`;
      }

      const indentLen = line.length - trimmedLeft.length;
      const indent = escapeHtml(line.slice(0, indentLen));

      // Leading list dash (- item or - key: val)
      let rest = trimmedLeft;
      let dashHtml = "";
      const dashMatch = rest.match(/^(-\s+)/);
      if (dashMatch) {
        dashHtml = `<span class="syn-punct">${escapeHtml(dashMatch[1])}</span>`;
        rest = rest.slice(dashMatch[1].length);
      }

      // Key: value pair (stop at first unquoted colon followed by space or EOL)
      const kvMatch = rest.match(/^([A-Za-z0-9_.-]+|"(?:\\.|[^"\\])*"|'(?:''|[^'])*')\s*(:)(.*)$/);
      if (kvMatch) {
        const keyHtml = `<span class="syn-key">${escapeHtml(kvMatch[1])}</span>`;
        const colonHtml = `<span class="syn-punct">${kvMatch[2]}</span>`;
        const valHtml = colorYamlValue(kvMatch[3]);
        return `${indent}${dashHtml}${keyHtml}${colonHtml}${valHtml}`;
      }

      return `${indent}${dashHtml}${colorYamlValue(rest)}`;
    })
    .join("\n");
}

function colorYamlValue(rawVal) {
  if (!rawVal) return "";
  const leadingSpaceMatch = rawVal.match(/^(\s*)(.*)$/);
  const spaces = escapeHtml(leadingSpaceMatch[1]);
  const val = leadingSpaceMatch[2];

  if (!val) return spaces;
  if (val.startsWith("#")) {
    return `${spaces}<span class="syn-xml-comment">${escapeHtml(val)}</span>`;
  }
  if (/^(true|false|null|~)$/i.test(val)) {
    return `${spaces}<span class="syn-bool">${escapeHtml(val)}</span>`;
  }
  if (/^-?\d+(?:\.\d+)?$/.test(val)) {
    return `${spaces}<span class="syn-number">${escapeHtml(val)}</span>`;
  }
  if (/^(['"]).*\1$/.test(val)) {
    return `${spaces}<span class="syn-string">${escapeHtml(val)}</span>`;
  }
  return `${spaces}<span class="syn-string">${escapeHtml(val)}</span>`;
}

function renderHighlight(textarea, highlightEl, format) {
  const text = textarea.value;
  if (!text) {
    highlightEl.innerHTML = "";
    return;
  }
  if (format === "json") highlightEl.innerHTML = highlightJSON(text);
  else if (format === "xml") highlightEl.innerHTML = highlightXML(text);
  else highlightEl.innerHTML = highlightYAML(text);
}

// Keep scroll synced between textarea and highlight overlay
function syncScroll(textarea, highlightEl) {
  highlightEl.scrollTop = textarea.scrollTop;
  highlightEl.scrollLeft = textarea.scrollLeft;
}

inputText.addEventListener("input", () => renderHighlight(inputText, inputHighlight, sourceSelect.value));
inputText.addEventListener("scroll", () => syncScroll(inputText, inputHighlight));
outputText.addEventListener("scroll", () => syncScroll(outputText, outputHighlight));

sourceSelect.addEventListener("change", () => {
  updateBadge(inputBadge, sourceSelect.value);
  renderHighlight(inputText, inputHighlight, sourceSelect.value);
});

targetSelect.addEventListener("change", () => {
  updateBadge(outputBadge, targetSelect.value);
  renderHighlight(outputText, outputHighlight, targetSelect.value);
});

// --- Format (Pretty-Print) Input ---
function prettyPrintXML(xml) {
  const cleaned = xml.replace(/>\s*</g, "><").trim();
  let pad = 0;
  return cleaned
    .replace(/(<[^>]+>)/g, "\n$1\n")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((node) => {
      let indent = 0;
      if (node.match(/^<\/\w/)) pad = Math.max(pad - 1, 0);
      else if (node.match(/^<\w[^>]*[^\/]>$/)) indent = 1;
      const result = "  ".repeat(pad) + node;
      pad += indent;
      return result;
    })
    .join("\n");
}

document.getElementById("formatBtn").addEventListener("click", () => {
  const raw = inputText.value.trim();
  if (!raw) return;
  const fmt = sourceSelect.value;

  try {
    if (fmt === "json") {
      inputText.value = JSON.stringify(JSON.parse(raw), null, 2);
    } else if (fmt === "xml") {
      inputText.value = prettyPrintXML(raw);
    } else if (fmt === "yaml") {
      inputText.value = raw.split("\n").map((l) => l.replace(/\s+$/, "")).join("\n");
    }
    renderHighlight(inputText, inputHighlight, fmt);
    setStatus("success", `Formatted ${fmt.toUpperCase()} input`);
  } catch (err) {
    setStatus("error", `Cannot format: ${err.message}`);
  }
});

// --- Font Size Controls ---
let inputSize = 14;
let outputSize = 14;

function updateFontSize(wrapper, labelEl, size) {
  wrapper.style.fontSize = `${size}px`;
  labelEl.textContent = `${size}px`;
}

document.getElementById("inputFontInc").addEventListener("click", () => {
  if (inputSize < 26) updateFontSize(inputWrapper, document.getElementById("inputFontSize"), ++inputSize);
});
document.getElementById("inputFontDec").addEventListener("click", () => {
  if (inputSize > 10) updateFontSize(inputWrapper, document.getElementById("inputFontSize"), --inputSize);
});
document.getElementById("outputFontInc").addEventListener("click", () => {
  if (outputSize < 26) updateFontSize(outputWrapper, document.getElementById("outputFontSize"), ++outputSize);
});
document.getElementById("outputFontDec").addEventListener("click", () => {
  if (outputSize > 10) updateFontSize(outputWrapper, document.getElementById("outputFontSize"), --outputSize);
});

// --- Actions ---
document.getElementById("sampleBtn").addEventListener("click", () => {
  inputText.value = SAMPLES[sourceSelect.value];
  renderHighlight(inputText, inputHighlight, sourceSelect.value);
  setStatus("ready", `Loaded ${sourceSelect.value.toUpperCase()} sample`);
});

document.getElementById("clearBtn").addEventListener("click", () => {
  inputText.value = "";
  outputText.value = "";
  renderHighlight(inputText, inputHighlight, sourceSelect.value);
  renderHighlight(outputText, outputHighlight, targetSelect.value);
  setStatus("ready", "Cleared");
});

document.getElementById("swapBtn").addEventListener("click", () => {
  const prevSource = sourceSelect.value;
  sourceSelect.value = targetSelect.value;
  targetSelect.value = prevSource;

  if (outputText.value) {
    inputText.value = outputText.value;
    outputText.value = "";
  }

  updateBadge(inputBadge, sourceSelect.value);
  updateBadge(outputBadge, targetSelect.value);
  renderHighlight(inputText, inputHighlight, sourceSelect.value);
  renderHighlight(outputText, outputHighlight, targetSelect.value);
});

document.getElementById("copyBtn").addEventListener("click", async () => {
  if (!outputText.value) return;
  await navigator.clipboard.writeText(outputText.value);
  const btn = document.getElementById("copyBtn");
  btn.textContent = "Copied!";
  setTimeout(() => (btn.textContent = "Copy"), 1500);
});

document.getElementById("downloadBtn").addEventListener("click", () => {
  if (!outputText.value) return;
  const ext = targetSelect.value;
  const blob = new Blob([outputText.value], { type: "text/plain" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `converted.${ext}`;
  a.click();
  URL.revokeObjectURL(a.href);
});

// --- Convert (Calls Java REST API) ---
document.getElementById("convertBtn").addEventListener("click", async () => {
  const content = inputText.value.trim();
  if (!content) {
    setStatus("error", "Input is empty. Paste content first.");
    return;
  }

  const btn = document.getElementById("convertBtn");
  btn.disabled = true;
  btn.textContent = "Converting...";

  const start = performance.now();
  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sourceFormat: sourceSelect.value,
        targetFormat: targetSelect.value,
        content
      })
    });

    const data = await res.json();
    const elapsed = Math.round(performance.now() - start);

    if (!res.ok) {
      outputText.value = "";
      renderHighlight(outputText, outputHighlight, targetSelect.value);
      setStatus("error", data.error || "Conversion failed");
      return;
    }

    outputText.value = data.result;
    renderHighlight(outputText, outputHighlight, targetSelect.value);
    setStatus(
      "success",
      `Converted ${sourceSelect.value.toUpperCase()} → ${targetSelect.value.toUpperCase()} in ${elapsed}ms`
    );
  } catch (err) {
    setStatus("error", "Could not reach backend API at " + API_URL);
  } finally {
    btn.disabled = false;
    btn.textContent = "Convert";
  }
});
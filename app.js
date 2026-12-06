// ShotFrame — 100% in-browser screenshot beautifier.
const CONFIG = {
  checkoutUrl: "https://YOURSTORE.lemonsqueezy.com/buy/REPLACE",
  validateUrl: "https://api.lemonsqueezy.com/v1/licenses/validate",
  // Your Lemon Squeezy store ID (Settings → Stores). Without it, ANY store's valid key unlocks Pro.
  storeId: 0,
  watermark: "ShotFrame",
};

const GRADIENTS = [
  ["#667eea", "#764ba2"], ["#f093fb", "#f5576c"], ["#4facfe", "#00f2fe"],
  ["#43e97b", "#38f9d7"], ["#fa709a", "#fee140"], ["#30cfd0", "#330867"],
  ["#a18cd1", "#fbc2eb"], ["#0f2027", "#2c5364"], ["#ff9a9e", "#fad0c4"],
  ["#1e3c72", "#2a5298"],
];
const ASPECTS = { auto: null, "16:9": [1600, 900], "1:1": [1200, 1200], x: [1200, 675], linkedin: [1200, 627] };

const $ = (id) => document.getElementById(id);
const canvas = $("canvas"), ctx = canvas.getContext("2d");
const state = { img: null, grad: 0, bgColor: null, bgImg: null };
let isPro = !!localStorage.getItem("sf_license");

function setPro(on) {
  isPro = on;
  document.body.classList.toggle("pro", on);
  document.querySelectorAll("[data-pro]").forEach((el) => (el.disabled = !on));
  $("proStatus").textContent = on ? "Pro unlocked. Thank you!" : "";
  render();
}

function opts() {
  return {
    pad: +$("padding").value, radius: +$("radius").value, shadow: +$("shadow").value,
    chrome: $("chrome").checked, aspect: $("aspect").value,
  };
}

function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h);
}

// Draws the framed image at given scale onto ctx2 (sized by caller via returned dims).
function draw(c, scale) {
  const o = opts();
  const img = state.img;
  const iw = img ? img.width : 1200, ih = img ? img.height : 700;
  const bar = o.chrome ? Math.round(Math.max(28, iw * 0.03)) : 0;
  const cw = iw, ch = ih + bar;
  let W, H;
  const a = ASPECTS[o.aspect];
  const padPx = (o.pad / 100) * Math.max(cw, ch);
  if (a) {
    // Fit card into aspect box with padding.
    const ratio = a[0] / a[1];
    W = cw + padPx * 2; H = ch + padPx * 2;
    if (W / H > ratio) H = W / ratio; else W = H * ratio;
  } else { W = cw + padPx * 2; H = ch + padPx * 2; }
  c.canvas.width = Math.round(W * scale); c.canvas.height = Math.round(H * scale);
  c.save(); c.scale(scale, scale);

  // Background
  if (isPro && state.bgImg) {
    const b = state.bgImg, s = Math.max(W / b.width, H / b.height);
    c.drawImage(b, (W - b.width * s) / 2, (H - b.height * s) / 2, b.width * s, b.height * s);
  } else if (isPro && state.bgColor) {
    c.fillStyle = state.bgColor; c.fillRect(0, 0, W, H);
  } else {
    const [g1, g2] = GRADIENTS[state.grad];
    const g = c.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, g1); g.addColorStop(1, g2);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  }

  const x = (W - cw) / 2, y = (H - ch) / 2, r = (o.radius / 100) * Math.min(cw, ch) * 0.5;
  // Shadow
  c.save();
  c.shadowColor = "rgba(0,0,0,0.45)"; c.shadowBlur = o.shadow * 2; c.shadowOffsetY = o.shadow * 0.6;
  c.fillStyle = o.chrome ? "#1f2430" : "#fff";
  roundRect(c, x, y, cw, ch, r); c.fill();
  c.restore();
  // Clip + content
  c.save(); roundRect(c, x, y, cw, ch, r); c.clip();
  if (o.chrome) {
    c.fillStyle = "#2b3040"; c.fillRect(x, y, cw, bar);
    ["#ff5f57", "#febc2e", "#28c840"].forEach((col, i) => {
      c.fillStyle = col; c.beginPath();
      c.arc(x + bar * 0.6 + i * bar * 0.55, y + bar / 2, bar * 0.17, 0, Math.PI * 2); c.fill();
    });
  }
  if (img) c.drawImage(img, x, y + bar, iw, ih);
  else {
    c.fillStyle = "#e9ecf3"; c.fillRect(x, y + bar, iw, ih);
    c.fillStyle = "#6b7280"; c.font = "600 42px system-ui"; c.textAlign = "center";
    c.fillText("Paste (Ctrl+V), drop, or upload a screenshot", x + iw / 2, y + bar + ih / 2);
  }
  c.restore();

  if (!isPro) {
    const fs = Math.max(14, W * 0.014);
    c.font = `600 ${fs}px system-ui`; c.textAlign = "right"; c.fillStyle = "rgba(255,255,255,0.8)";
    c.fillText(CONFIG.watermark, W - fs, H - fs);
  }
  c.restore();
}

function render() { draw(ctx, 1); }

function loadFile(file) {
  if (!file || !file.type.startsWith("image/")) return;
  const im = new Image();
  im.onload = () => { state.img = im; render(); };
  im.src = URL.createObjectURL(file);
}

function exportCanvas() {
  const scale = isPro ? +$("scale").value : 1;
  const off = document.createElement("canvas");
  draw(off.getContext("2d"), scale);
  return off;
}

// --- Events ---
document.addEventListener("paste", (e) => {
  const item = [...(e.clipboardData?.items || [])].find((i) => i.type.startsWith("image/"));
  if (item) loadFile(item.getAsFile());
});
const drop = $("drop");
["dragover", "dragenter"].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add("over"); }));
["dragleave", "drop"].forEach((t) => drop.addEventListener(t, () => drop.classList.remove("over")));
drop.addEventListener("drop", (e) => { e.preventDefault(); loadFile(e.dataTransfer.files[0]); });
$("file").addEventListener("change", (e) => loadFile(e.target.files[0]));
["padding", "radius", "shadow", "chrome", "aspect"].forEach((id) => $(id).addEventListener("input", render));

const sw = $("swatches");
GRADIENTS.forEach(([a, b], i) => {
  const btn = document.createElement("button");
  btn.className = "sw"; btn.style.background = `linear-gradient(135deg,${a},${b})`;
  btn.setAttribute("aria-label", `Gradient ${i + 1}`);
  btn.onclick = () => { state.grad = i; state.bgColor = null; state.bgImg = null; render(); };
  sw.appendChild(btn);
});
$("bgColor").addEventListener("input", (e) => { state.bgColor = e.target.value; state.bgImg = null; render(); });
$("bgImg").addEventListener("change", (e) => {
  const f = e.target.files[0]; if (!f) return;
  const im = new Image(); im.onload = () => { state.bgImg = im; render(); }; im.src = URL.createObjectURL(f);
});

$("download").onclick = () => {
  exportCanvas().toBlob((b) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(b); a.download = "shotframe.png"; a.click();
  }, "image/png");
};
$("copy").onclick = () => {
  exportCanvas().toBlob(async (b) => {
    try { await navigator.clipboard.write([new ClipboardItem({ "image/png": b })]); $("copy").textContent = "Copied!"; }
    catch { $("copy").textContent = "Copy failed"; }
    setTimeout(() => ($("copy").textContent = "Copy to clipboard"), 1500);
  }, "image/png");
};

// Custom presets (Pro)
function presets() { return JSON.parse(localStorage.getItem("sf_presets") || "[]"); }
function renderPresets() {
  const sel = $("presetList"); sel.innerHTML = '<option value="">Load preset…</option>';
  presets().forEach((p, i) => sel.add(new Option(p.name, i)));
}
$("savePreset").onclick = () => {
  const name = prompt("Preset name?"); if (!name) return;
  const list = presets();
  list.push({ name, ...opts(), grad: state.grad, bgColor: state.bgColor });
  localStorage.setItem("sf_presets", JSON.stringify(list)); renderPresets();
};
$("presetList").onchange = (e) => {
  const p = presets()[e.target.value]; if (!p) return;
  $("padding").value = p.pad; $("radius").value = p.radius; $("shadow").value = p.shadow;
  $("chrome").checked = p.chrome; $("aspect").value = p.aspect;
  state.grad = p.grad; state.bgColor = p.bgColor; state.bgImg = null; render();
};

// Licensing
document.querySelectorAll(".buy").forEach((a) => (a.href = CONFIG.checkoutUrl));
$("licenseForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const key = $("licenseKey").value.trim(); if (!key) return;
  $("proStatus").textContent = "Checking…";
  try {
    const res = await fetch(CONFIG.validateUrl, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ license_key: key }),
    });
    const data = await res.json();
    if (licenseOk(data)) { localStorage.setItem("sf_license", key); setPro(true); }
    else $("proStatus").textContent = "Invalid license key.";
  } catch { $("proStatus").textContent = "Could not verify. Try again."; }
});

renderPresets();
setPro(isPro);

// ---- license guard ----
function licenseOk(j) { return j.valid === true && (!CONFIG.storeId || j.meta?.store_id === CONFIG.storeId); }
// Re-check the stored key weekly so cancelled/expired subscriptions lose Pro. Network errors keep Pro.
(async () => {
  const key = localStorage.getItem("sf_license"), stamp = "shotframe_lic_checked";
  if (!key || Date.now() - (+localStorage.getItem(stamp) || 0) < 7 * 864e5) return;
  try {
    const j = await (await fetch(CONFIG.validateUrl, { method: "POST", headers: { Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ license_key: key }) })).json();
    if (licenseOk(j)) localStorage.setItem(stamp, Date.now());
    else if ("valid" in j) { localStorage.removeItem("sf_license"); location.reload(); }
  } catch {}
})();

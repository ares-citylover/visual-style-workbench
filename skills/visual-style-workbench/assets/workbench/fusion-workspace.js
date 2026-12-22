(() => {
  const el = id => document.getElementById(id);
  const sceneSelect = el("fusionScene");
  const promptInput = el("fusionPrompt");
  const generate = el("fusionGenerate");
  const status = message => { el("fusionStatus").textContent = message; };
  const mode = location.protocol === "http:" && location.hostname === "127.0.0.1";
  let apiReady = false;
  let busy = false;
  let scenes = [];
  let draftContext;
  let results = [];
  let storage;

  function element(tag, text) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    return node;
  }

  function download(label, url, filename) {
    const link = element("a", label);
    link.href = url;
    link.download = filename;
    return link;
  }

  for (const sample of fusionSamples) {
    const card = element("button");
    card.type = "button";
    card.className = "fusion-card";
    const image = element("img");
    image.src = sample.src;
    image.alt = sample.title;
    card.append(image, element("span", sample.title));
    card.onclick = () => {
      const preview = el("fusionPreview");
      const large = element("img");
      large.src = sample.src;
      large.alt = sample.title;
      preview.replaceChildren(large, element("p", sample.why), element("pre", sample.prompt));
      preview.hidden = false;
    };
    el("fusionSamples").append(card);
  }

  function syncScenes() {
    const state = projectState();
    const next = state.scenes.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
    const context = JSON.stringify([next, state.rules, state.styles]);
    if (draftContext === context) return;
    draftContext = context;
    const current = scenes[Number(sceneSelect.value)];
    scenes = next;
    sceneSelect.replaceChildren();
    if (!scenes.length) {
      sceneSelect.append(new Option("请先填写场景", ""));
      promptInput.value = "";
      return;
    }
    scenes.forEach((scene, index) => sceneSelect.append(new Option(scene.slice(0, 70), String(index))));
    sceneSelect.value = String(Math.max(0, scenes.indexOf(current)));
    fillPrompt();
  }

  function fillPrompt() {
    const scene = scenes[Number(sceneSelect.value)];
    if (!scene) return;
    const {rules, styles} = projectState();
    const cards = styles.map(byId);
    const visual = cards.filter(card => !isMotion(card) && !card.cat.startsWith("负面"));
    const negatives = cards.filter(card => card.cat.startsWith("负面"));
    const parts = [scene, rules.trim()];
    if (visual.length) {
      parts.push("在同一幅画面中融合这些视觉特征：" + visual.map(card => card.zh + "（" + full(card) + "）").join("；"));
      parts.push("保持主体与场景清楚，根据画面需要协调构图、布光、色彩和材质。");
    }
    if (negatives.length) parts.push("避免出现：" + negatives.map(card => card.kw).join("；"));
    promptInput.value = parts.filter(Boolean).join("\n").slice(0, promptInput.maxLength);
  }

  function render() {
    const output = el("fusionResults");
    output.replaceChildren();
    for (const record of results) {
      const card = element("article");
      card.className = "fusion-result";
      const img = element("img");
      img.src = record.image;
      img.alt = record.scene || "融合成图";
      img.loading = "lazy";
      const info = element("details");
      const styleNames = record.styles.map(byId).filter(Boolean).map(card => card.zh);
      info.append(element("summary", "提示词与参考词"), element("p", styleNames.join(" · ")), element("pre", record.prompt));
      const ext = record.image.match(/^data:image\/(png|jpeg|webp);/)?.[1] || "png";
      card.append(img, element("strong", record.scene || "外部成图"), element("p", record.model), download("下载图片", record.image, "融合图-" + record.id + "." + ext), info);
      output.append(card);
    }
    el("fusionExport").disabled = !results.length;
  }

  function openStorage() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open("styleLibraryFusionV1", 1);
      request.onupgradeneeded = () => request.result.createObjectStore("images", {keyPath: "id"});
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async function initialize() {
    try {
      storage = await openStorage();
      const stored = await new Promise((resolve, reject) => {
        const request = storage.transaction("images").objectStore("images").getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      const merged = new Map([...results, ...stored].map(r => [r.id,r]));
      results = [...merged.values()].sort((a, b) => b.created.localeCompare(a.created));
    } catch {
      status("当前浏览器只保留本次会话的成图，请及时下载或导出。");
    }
    render();
  }

  window.addEventListener("atelier-images-changed", async () => {
    try {
      if (!storage) storage = await openStorage();
      results = await new Promise((resolve,reject) => {const req=storage.transaction("images").objectStore("images").getAll();req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});
      results.sort((a,b)=>b.created.localeCompare(a.created));render();
    } catch {}
  });

  async function recordImage(image, model, context) {
    const record = {...context, id: crypto.randomUUID(), created: new Date().toISOString(), image, model};
    results.unshift(record);
    render();
    if (!storage) return false;
    try {
      await new Promise((resolve, reject) => {
        const transaction = storage.transaction("images", "readwrite");
        transaction.objectStore("images").put(record);
        transaction.oncomplete = resolve;
        transaction.onabort = () => reject(transaction.error);
      });
      window.dispatchEvent(new Event("fusion-images-changed"));
      return true;
    } catch {
      return false;
    }
  }

  const context = () => ({
    scene: scenes[Number(sceneSelect.value)] || "",
    project: projectState().name.trim(),
    styles: [...projectState().styles],
    prompt: promptInput.value.trim()
  });

  sceneSelect.onchange = fillPrompt;
  for (const id of ["projectRules", "projectScenes"]) el(id).addEventListener("input", syncScenes);

  const originalRefresh = refreshProject;
  refreshProject = function () { originalRefresh(); syncScenes(); };

  generate.disabled = true;
  if (mode) {
    fetch("/api/status").then(response => response.json()).then(config => {
      apiReady = config.configured === true;
      generate.disabled = !apiReady;
      status(apiReady ? "在线出图已连接。每次点击生成一张，由你的 API 账户计费。" : "当前可浏览和导入成图。配置 OpenAI API 后可直接出图。");
    }).catch(() => status("出图服务未连接，可导入外部成图。"));
  } else {
    status("离线模式可浏览样片并导入成图。直接出图请使用买家包中的启动器。");
  }
  generate.onclick = async () => {
    if (!apiReady || busy) return;
    const job = context();
    if (!job.prompt) return status("请填写场景或出图提示词。");
    busy = true;
    generate.disabled = true;
    status("正在生成一张融合图…");
    try {
      const response = await fetch("/api/generate", {method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify({prompt:job.prompt,size:el("fusionSize").value})});
      const data = await response.json();
      if (!response.ok) throw Error(data.error);
      const saved = await recordImage(data.image, data.model, job);
      status(saved ? "成图已生成并归档。" : "成图已生成。请下载或导出，浏览器未持久保存。");
    } catch (error) {
      status(error.message || "生成失败，请稍后再试。");
    } finally {
      busy = false;
      generate.disabled = !apiReady;
    }
  };
  el("fusionImport").onclick = () => el("fusionFile").click();
  el("fusionFile").onchange = async event => {
    const input = event.target;
    const file = input.files[0];
    input.value = "";
    if (!file) return;
    if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 12 * 1024 * 1024) {
      return status("请选择 12 MB 以内的 PNG、JPEG 或 WebP 图片。");
    }
    const job = context();
    try {
      const reader = new FileReader();
      const image = await new Promise((resolve, reject) => {
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const check = new Image();
      check.src = image;
      await check.decode();
      const saved = await recordImage(image, "外部导入 · " + file.name, job);
      status(saved ? "外部成图已归档。" : "图片已导入，请下载或导出保存。");
    } catch {
      status("读取图片失败，请重新选择。");
    }
  };
  el("fusionExport").onclick = () => {
    if (!results.length) return;
    const url = URL.createObjectURL(new Blob([JSON.stringify({version:1,images:results})], {type:"application/json"}));
    download("保存", url, "融合成图档案.json").click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  initialize();
})();

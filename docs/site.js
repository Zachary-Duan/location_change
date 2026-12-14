"use strict";
const byId = id => document.getElementById(id);
const guides = { mac: byId("first-open-guide"), windows: byId("windows-guide") };
const platformButtons = document.querySelectorAll("[data-platform]");

function selectPlatform(platform) {
  for (const button of platformButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.platform === platform));
  }
  for (const item of document.querySelectorAll("[data-for]")) {
    item.hidden = item.dataset.for !== platform;
  }
  byId("platform-guide").href = "#" + guides[platform].id;
  byId("download-status").textContent = "";
}

function openGuide(hash) {
  const platform = Object.keys(guides).find(name => hash === "#" + guides[name].id);
  if (!platform) return;
  selectPlatform(platform);
  guides[platform].open = true;
  guides[platform].scrollIntoView({ block: "start" });
}

selectPlatform(/Windows/i.test(navigator.userAgent) ? "windows" : "mac");
byId("platform-picker").hidden = false;
for (const button of platformButtons) {
  button.addEventListener("click", () => {
    selectPlatform(button.dataset.platform);
    if (Object.values(guides).some(guide => location.hash === "#" + guide.id)) {
      history.replaceState(null, "", location.pathname + location.search);
    }
  });
}
for (const link of document.querySelectorAll('a[href="#windows-guide"], a[href="#first-open-guide"]')) {
  link.addEventListener("click", () => openGuide(link.hash));
}
window.addEventListener("hashchange", () => openGuide(location.hash));
openGuide(location.hash);

for (const link of document.querySelectorAll(".download-actions a")) {
  link.addEventListener("click", () => {
    const filename = link.dataset.for === "windows" ? "启动.cmd" : "启动.command";
    byId("download-status").textContent = "下载后完整解压，双击“" + filename + "”。首次启动请保持联网，等待地图打开。";
  });
}

const onPhone = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
if (onPhone) {
  byId("mobile-notice").hidden = false;
  byId("console-card").hidden = true;
  byId("copy-site").addEventListener("click", async () => {
    const address = new URL("./", location.href).href;
    const fallback = byId("share-address");
    try {
      await navigator.clipboard.writeText(address);
      fallback.hidden = true;
      byId("copy-status").textContent = "已复制，可发到电脑。";
    } catch {
      fallback.value = address;
      fallback.hidden = false;
      fallback.focus();
      fallback.select();
      byId("copy-status").textContent = "请长按复制下方网址。";
    }
  });
}

byId("address-form").addEventListener("submit", event => {
  event.preventDefault();
  const status=byId("address-status");
  try {
    const address = new URL(byId("local-address").value.trim());
    if (address.protocol!=="http:" || !["127.0.0.1","localhost"].includes(address.hostname) || !address.port || Number(address.port)<1024 || Number(address.port)>65535 || address.username || address.password || address.search || address.hash || address.pathname!=="/") throw new Error();
    byId("open-console").href=address.href;
    status.classList.remove("error");
    status.textContent="地址已更新，点击上方“打开本机控制台”。";
  } catch (_) {
    status.classList.add("error");
    status.textContent="请填写启动窗口显示的完整本机网址，例如 http://127.0.0.1:8765/。";
  }
});

const guideImageDialog=byId("guide-image-dialog");
for(const link of document.querySelectorAll("[data-guide-image]")){
  link.addEventListener("click",event=>{
    if(typeof guideImageDialog.showModal!=="function")return;
    event.preventDefault();
    byId("guide-image-title").textContent=link.dataset.title;
    byId("guide-image-full").src=link.href;
    byId("guide-image-full").alt=link.querySelector("img").alt;
    guideImageDialog.showModal();
  });
}
byId("guide-image-close").addEventListener("click",()=>guideImageDialog.close());
guideImageDialog.addEventListener("click",event=>{if(event.target===guideImageDialog)guideImageDialog.close();});

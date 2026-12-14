"use strict";
const byId = id => document.getElementById(id);
const guides = { mac: byId("first-open-guide"), windows: byId("windows-guide") };
const downloads = document.querySelectorAll(".download-actions a");
const feedback = document.querySelector(".download-feedback");
const allGuides = document.querySelectorAll(".guides > details");
const platformButtons = document.querySelectorAll("[data-platform]");

function selectPlatform(platform) {
  for (const button of platformButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.platform === platform));
  }
  for (const item of document.querySelectorAll("[data-for]")) {
    item.hidden = item.dataset.for !== platform;
  }
  for (const link of downloads) link.classList.toggle("primary", link.dataset.os === platform);
  byId("platform-guide").href = "#" + guides[platform].id;
  byId("download-guide").href = "#" + guides[platform].id;
  feedback.hidden = true;
}

function openGuide(hash) {
  const platform = Object.keys(guides).find(name => hash === "#" + guides[name].id);
  const target = Array.from(allGuides).find(item => "#" + item.id === hash);
  if (!target) return;
  if (platform) selectPlatform(platform);
  for (const item of allGuides) item.open = item === target;
  target.scrollIntoView({ block: "start" });
}

const preferredPlatform = /Windows/i.test(navigator.userAgent) ? "windows" : "mac";
selectPlatform(preferredPlatform);
for (const link of downloads) link.classList.toggle("preferred", link.dataset.os === preferredPlatform);
document.documentElement.classList.add("interactive");
byId("platform-picker").hidden = false;
for (const button of platformButtons) {
  button.addEventListener("click", () => {
    const changingGuide = Object.values(guides).some(item => item.open);
    selectPlatform(button.dataset.platform);
    if (changingGuide) {
      for (const [os, item] of Object.entries(guides)) item.open = os === button.dataset.platform;
    }
    if (Object.values(guides).some(guide => location.hash === "#" + guide.id)) {
      history.replaceState(null, "", location.pathname + location.search);
    }
  });
}
for (const link of document.querySelectorAll('a[href^="#"]')) {
  link.addEventListener("click", () => openGuide(link.hash));
}
window.addEventListener("hashchange", () => openGuide(location.hash));
openGuide(location.hash);

for (const link of downloads) {
  link.addEventListener("click", () => {
    selectPlatform(link.dataset.os);
    const filename = link.dataset.os === "windows" ? "启动.cmd" : "启动.command";
    byId("download-status").textContent = "解压后双击“" + filename + "”。";
    feedback.hidden = false;
  });
}

const onPhone = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
if (onPhone) {
  document.body.classList.add("phone");
  byId("mobile-notice").hidden = false;
  byId("console-card").hidden = true;
  const files = byId("phone-files");
  files.append(document.querySelector(".download-actions"), document.querySelector(".compatibility"), feedback);
  files.hidden = false;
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

const addressPanel = document.querySelector(".address-details");
document.addEventListener("click", event => {
  if (!addressPanel.contains(event.target)) addressPanel.open = false;
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && addressPanel.open) {
    addressPanel.open = false;
    addressPanel.querySelector("summary").focus();
  }
});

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

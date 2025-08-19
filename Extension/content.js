let overlay = null;
let popup = null;
let startX, startY, endX, endY, selectionBox;
let listeningForFiber = false;

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === "TOGGLE") {
    if (msg.active) {
      enableSelection();
    } else {
      disableSelection();
    }
  }
});

function injectReactFiberHook() {
  // Avoid duplicate injection
  if (document.getElementById("__react_fiber_hook__")) return;
  const script = document.createElement("script");
  script.id = "__react_fiber_hook__";
  script.src = chrome.runtime.getURL("react-fiber-hook.js");
  (document.head || document.documentElement).appendChild(script);
}
injectReactFiberHook();

function enableSelection() {
  if (overlay) return;

  overlay = document.createElement("div");
  overlay.style.position = "fixed";
  overlay.style.top = "0";
  overlay.style.left = "0";
  overlay.style.width = "100vw";
  overlay.style.height = "100vh";
  overlay.style.backgroundColor = "rgba(0,0,0,0.2)";
  overlay.style.zIndex = "999999999";
  overlay.style.cursor = "crosshair";
  overlay.style.userSelect = "none";
  document.body.appendChild(overlay);

  overlay.addEventListener("mousedown", startSelection);
}

function disableSelection() {
  if (overlay) overlay.remove();
  overlay = null;
  if (popup) popup.remove();
  popup = null;
}

function startSelection(e) {
  startX = e.clientX;
  startY = e.clientY;

  selectionBox = document.createElement("div");
  selectionBox.style.position = "fixed";
  selectionBox.style.border = "2px dashed #00aaff";
  selectionBox.style.zIndex = "1000000000";
  selectionBox.style.pointerEvents = "none";
  document.body.appendChild(selectionBox);

  overlay.addEventListener("mousemove", updateSelection);
  overlay.addEventListener("mouseup", finishSelection);
}

function updateSelection(e) {
  endX = e.clientX;
  endY = e.clientY;

  selectionBox.style.left = Math.min(startX, endX) + "px";
  selectionBox.style.top = Math.min(startY, endY) + "px";
  selectionBox.style.width = Math.abs(endX - startX) + "px";
  selectionBox.style.height = Math.abs(endY - startY) + "px";
}

function finishSelection(e) {
  overlay.removeEventListener("mousemove", updateSelection);
  overlay.removeEventListener("mouseup", finishSelection);

  const clickX = e.clientX;
  const clickY = e.clientY;

  if (selectionBox) {
    selectionBox.remove();
    selectionBox = null;
  }

  // Temporarily disable overlay hit testing so elementFromPoint works in page
  const prevPE = overlay ? overlay.style.pointerEvents : null;
  if (overlay) overlay.style.pointerEvents = "none";

  // Listen once for the fiber info result
  if (!listeningForFiber) {
    window.addEventListener("message", onFiberInfoResult, true);
    listeningForFiber = true;
  }

  // Ask the page script (react-fiber-hook.js) to resolve fiber at coordinates
  window.postMessage({ type: "GET_FIBER_INFO_AT", x: clickX, y: clickY }, "*");

  // Restore overlay hit testing shortly after (gives page script a tick)
  setTimeout(() => {
    if (overlay && prevPE !== null) overlay.style.pointerEvents = prevPE;
  }, 0);
}

function onFiberInfoResult(event) {
  console.log(event);
  if (event.source !== window) return;
  const data = event.data;
  if (!data || data.type !== "FIBER_INFO_RESULT") return;

  const payload = data.payload || {};
  console.log(payload);

  showPopup(payload);
}

// function showPopup(info) {
//   console.log(info);
//   if (popup) popup.remove();

//   const {
//     file = "Unknown",
//     line = "Unknown",
//     dir = "Unknown",
//     tagName = "—",
//     id = "—",
//     className = "—",
//   } = info;

//   popup = document.createElement("div");
//   popup.style.position = "fixed";
//   popup.style.top = "60px"; // below extension icon
//   popup.style.right = "20px";
//   popup.style.background = "#fff";
//   popup.style.border = "1px solid #ccc";
//   popup.style.borderRadius = "8px";
//   popup.style.padding = "12px";
//   popup.style.boxShadow = "0 4px 12px rgba(0,0,0,0.2)";
//   popup.style.zIndex = "1000000001";
//   popup.style.fontFamily = "monospace";
//   popup.style.minWidth = "260px";
//   popup.style.maxWidth = "40vw";
//   popup.style.wordBreak = "break-word";

//   popup.innerHTML = `
//     <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
//       <strong>Code Info</strong>
//       <button id="closePopup" style="background:none;border:none;font-size:16px;cursor:pointer;">✖</button>
//     </div>
//     <div><b>File:</b> ${file}</div>
//     <div><b>Dir:</b> ${dir}</div>
//     <div><b>Line:</b> ${line}</div>
//     <hr>
//     <div><b>Tag:</b> ${tagName}</div>
//     <div><b>ID:</b> ${id}</div>
//     <div><b>Class:</b> ${className}</div>
//   `;

//   document.body.appendChild(popup);

//   popup.querySelector("#closePopup").addEventListener("click", () => {
//     popup.remove();
//     popup = null;
//   });
// }



function showPopup(info) {
  if (popup) popup.remove();

  const {
    file = "Unknown",
    line = "Unknown",
    dir = "Unknown",
    vscodeLink = "#",
    tagName = "—",
    id = "—",
    className = "—",
    stack = [],
  } = info;

  popup = document.createElement("div");
  popup.style.position = "fixed";
  popup.style.top = "60px";
  popup.style.right = "20px";
  popup.style.background = "#fff";
  popup.style.border = "1px solid #ccc";
  popup.style.borderRadius = "8px";
  popup.style.padding = "12px";
  popup.style.boxShadow = "0 4px 12px rgba(0,0,0,0.2)";
  popup.style.zIndex = "1000000001";
  popup.style.fontFamily = "monospace";
  popup.style.minWidth = "300px";
  popup.style.maxWidth = "40vw";
  popup.style.wordBreak = "break-word";
  popup.style.maxHeight = "60vh";
  popup.style.overflowY = "auto";

  let stackHtml = "";
  if (stack.length > 1) {
    stackHtml =
      `<hr><div><b>Stack Trace:</b></div>` +
      stack
        .map(
          (f) =>
            `<div style="margin-left:10px">` +
            `${f.file?.split("/").pop()}:${f.line}` +
            `</div>`
        )
        .join("");
  }

  popup.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
      <strong>Code Info</strong>
      <button id="closePopup" style="background:none;border:none;font-size:16px;cursor:pointer;">✖</button>
    </div>
    <div><b>File:</b> ${file}</div>
    <div><b>Dir:</b> ${dir}</div>
    <div><b>Line:</b> ${line}</div>
    <div><a href="${vscodeLink}" target="_blank" style="color:#007acc;text-decoration:none;">Open in VS Code ↗</a></div>
    <hr>
    <div><b>Tag:</b> ${tagName}</div>
    <div><b>ID:</b> ${id}</div>
    <div><b>Class:</b> ${className}</div>
    
  `;

  document.body.appendChild(popup);

  popup.querySelector("#closePopup").addEventListener("click", () => {
    popup.remove();
    popup = null;
  });
}


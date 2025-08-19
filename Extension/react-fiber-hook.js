// // // (function () {
// // //   // Locate React Fiber on a DOM node (dev build exposes __reactFiber$*)
// // //   function getReactFiber(node) {
// // //     if (!node) return null;
// // //     for (const key in node) {
// // //       if (key.startsWith("__reactFiber$")) {
// // //         return node[key];
// // //       }
// // //     }
// // //     return null;
// // //   }

// // //   function buildInfoFromElement(el) {
// // //     let file = "Unknown";
// // //     let line = "Unknown";
// // //     let dir = "Unknown";

// // //     // Walk up until we find a fiber with _debugSource (sometimes on parent)
// // //     let cur = el;
// // //     while (cur) {
// // //       const fiber = getReactFiber(cur);
// // //       if (fiber && fiber._debugSource) {
// // //         try {
// // //           const full = fiber._debugSource.fileName || "";
// // //           const parts = full.split("/");
// // //           const base = parts.pop() || "";
// // //           file = base;
// // //           // dir should be the path without the file at the end
// // //           dir = full.slice(0, Math.max(0, full.lastIndexOf("/")));
// // //           line = fiber._debugSource.lineNumber ?? "Unknown";
// // //           break;
// // //         } catch {}
// // //       }
// // //       cur = cur.parentElement;
// // //     }

// // //     return {
// // //       file,
// // //       line,
// // //       dir,
// // //       tagName: el?.tagName?.toLowerCase?.() || "—",
// // //       id: el?.id || "—",
// // //       className: el?.className || "—",
// // //     };
// // //   }

// // //   window.addEventListener("message", (event) => {
// // //     if (event.source !== window) return;
// // //     const data = event.data;
// // //     if (!data || data.type !== "GET_FIBER_INFO_AT") return;

// // //     const { x, y } = data;
// // //     // Find the element at the point (overlay is temporarily pointerEvents:none)
// // //     let el = document.elementFromPoint(x, y);
// // //     // If we land on a text node's parent scenario or null, try a tiny nudge
// // //     if (!el) el = document.elementFromPoint(x + 1, y + 1);

// // //     const payload = el ? buildInfoFromElement(el) : {
// // //       file: "Unknown",
// // //       line: "Unknown",
// // //       dir: "Unknown",
// // //       tagName: "—",
// // //       id: "—",
// // //       className: "—",
// // //     };

// // //     window.postMessage({ type: "FIBER_INFO_RESULT", payload }, "*");
// // //   });
// // // })();




// // (function () {
// //   // Locate React Fiber on a DOM node
// //   function getReactFiber(node) {
// //     if (!node) return null;
// //     for (const key in node) {
// //       if (key.startsWith("__reactFiber$")) {
// //         return node[key];
// //       }
// //     }
// //     return null;
// //   }

// //   function findBestFiberSource(fiber) {
// //     let best = null;

// //     while (fiber) {
// //       if (fiber._debugSource) {
// //         // Prefer function/class components (not host nodes like div/span)
// //         const tag = fiber.tag; 
// //         // React fiber tag meanings: 
// //         // 5 = HostComponent (div, span, etc.)
// //         // 0 = FunctionComponent, 1 = ClassComponent, 11 = ForwardRef, etc.
// //         if (tag !== 5) {
// //           best = fiber._debugSource;
// //           break;
// //         }
// //         // if no component found yet, store host as fallback
// //         if (!best) best = fiber._debugSource;
// //       }
// //       fiber = fiber.return; // walk up the fiber tree
// //     }

// //     return best;
// //   }

// //   function buildInfoFromElement(el) {
// //     let file = "Unknown";
// //     let line = "Unknown";
// //     let dir = "Unknown";

// //     const fiber = getReactFiber(el);
// //     const debugSource = fiber ? findBestFiberSource(fiber) : null;

// //     if (debugSource) {
// //       try {
// //         const full = debugSource.fileName || "";
// //         const parts = full.split("/");
// //         const base = parts.pop() || "";
// //         file = base;
// //         dir = full.slice(0, Math.max(0, full.lastIndexOf("/")));
// //         line = debugSource.lineNumber ?? "Unknown";
// //       } catch {}
// //     }

// //     return {
// //       file,
// //       line,
// //       dir,
// //       tagName: el?.tagName?.toLowerCase?.() || "—",
// //       id: el?.id || "—",
// //       className: el?.className || "—",
// //     };
// //   }

// //   window.addEventListener("message", (event) => {
// //     if (event.source !== window) return;
// //     const data = event.data;
// //     if (!data || data.type !== "GET_FIBER_INFO_AT") return;

// //     const { x, y } = data;
// //     let el = document.elementFromPoint(x, y);
// //     if (!el) el = document.elementFromPoint(x + 1, y + 1);

// //     const payload = el
// //       ? buildInfoFromElement(el)
// //       : {
// //           file: "Unknown",
// //           line: "Unknown",
// //           dir: "Unknown",
// //           tagName: "—",
// //           id: "—",
// //           className: "—",
// //         };

// //     window.postMessage({ type: "FIBER_INFO_RESULT", payload }, "*");
// //   });
// // })();













// (function () {
//   function getReactFiber(node) {
//     if (!node) return null;
//     for (const key in node) {
//       if (key.startsWith("__reactFiber$")) {
//         return node[key];
//       }
//     }
//     return null;
//   }

//   function getFiberStack(fiber) {
//     const stack = [];
//     while (fiber) {
//       if (fiber._debugSource) {
//         stack.push({
//           file: fiber._debugSource.fileName,
//           line: fiber._debugSource.lineNumber,
//           col: fiber._debugSource.columnNumber,
//         });
//       }
//       fiber = fiber.return;
//     }
//     return stack;
//   }

//   function pickBestSource(stack) {
//     if (!stack.length) return null;

//     // Prefer non-node_modules files
//     const userFile = stack.find(
//       (f) => f.file && !f.file.includes("node_modules")
//     );
//     return userFile || stack[0];
//   }

//   function buildInfoFromElement(el) {
//     let file = "Unknown";
//     let line = "Unknown";
//     let dir = "Unknown";
//     let vscodeLink = "#";
//     let stack = [];

//     const fiber = getReactFiber(el);
//     if (fiber) {
//       const frames = getFiberStack(fiber);
//       stack = frames;
//       const best = pickBestSource(frames);

//       if (best) {
//         try {
//           const full = best.file || "";
//           const parts = full.split("/");
//           const base = parts.pop() || "";
//           file = base;
//           dir = full.slice(0, Math.max(0, full.lastIndexOf("/")));
//           line = best.line ?? "Unknown";

//           vscodeLink = `vscode://file/${full}:${line}`;
//         } catch {}
//       }
//     }

//     return {
//       file,
//       line,
//       dir,
//       vscodeLink,
//       tagName: el?.tagName?.toLowerCase?.() || "—",
//       id: el?.id || "—",
//       className: el?.className || "—",
//       stack,
//     };
//   }

//   window.addEventListener("message", (event) => {
//     if (event.source !== window) return;
//     const data = event.data;
//     if (!data || data.type !== "GET_FIBER_INFO_AT") return;

//     const { x, y } = data;
//     let el = document.elementFromPoint(x, y);
//     if (!el) el = document.elementFromPoint(x + 1, y + 1);

//     const payload = el
//       ? buildInfoFromElement(el)
//       : {
//           file: "Unknown",
//           line: "Unknown",
//           dir: "Unknown",
//           vscodeLink: "#",
//           tagName: "—",
//           id: "—",
//           className: "—",
//           stack: [],
//         };

//     window.postMessage({ type: "FIBER_INFO_RESULT", payload }, "*");
//   });
// })();





























(function () {
  // --- Helpers ----------------------------------------------------------
  function isLikelyFiberObject(obj) {
    try {
      return (
        obj &&
        typeof obj === "object" &&
        ("return" in obj) &&
        ("tag" in obj || "type" in obj)
      );
    } catch {
      return false;
    }
  }

  function getReactFiberFromNode(node) {
    if (!node) return null;
    // Try to find a property on the DOM node that is a React fiber
    try {
      const keys = Object.keys(node);
      for (let i = 0; i < keys.length; i++) {
        try {
          const val = node[keys[i]];
          if (isLikelyFiberObject(val)) return val;
        } catch {}
      }
    } catch {}

    // If not found directly, try parent elements (in case selection landed on text node)
    let cur = node.parentElement;
    while (cur) {
      try {
        const keys = Object.keys(cur);
        for (let i = 0; i < keys.length; i++) {
          try {
            const val = cur[keys[i]];
            if (isLikelyFiberObject(val)) return val;
          } catch {}
        }
      } catch {}
      cur = cur.parentElement;
    }
    return null;
  }

  function normalizeFilePath(raw) {
    if (!raw || typeof raw !== "string") return raw;
    // Drop query strings
    let s = raw.split("?")[0];

    // Remove webpack:/// or webpack:///./ or webpack:// prefixes
    s = s.replace(/^webpack:\/+/, "");
    s = s.replace(/^file:\/+/, "");
    // Remove protocol+host if present (http://localhost:3000/webpack://...)
    s = s.replace(/^[a-z]+:\/+[^/]+\/?/, "");

    // Fix leading ./ or /./ segments
    s = s.replace(/^\.\/+/, "");
    s = s.replace(/^\/\.\//, "");
    // Replace backslashes with forward slashes
    s = s.replace(/\\/g, "/");

    // decode any encoded parts
    try {
      s = decodeURIComponent(s);
    } catch {}

    return s;
  }

  function getComponentNameFromFiber(fiber) {
    try {
      if (!fiber) return null;
      // fiber.type can be string (host) or function/class or object (ForwardRef)
      const t = fiber.type || fiber.elementType;
      if (!t) return null;
      if (typeof t === "string") return t; // host like 'div'
      if (typeof t === "function") return t.displayName || t.name || null;
      if (typeof t === "object") return t.displayName || t.name || null;
    } catch {}
    return null;
  }

  // Collect debug frames walking up the fiber tree
  function getFiberFrames(fiber, maxFrames = 50) {
    const frames = [];
    let cur = fiber;
    let depth = 0;
    while (cur && depth < maxFrames) {
      try {
        if (cur._debugSource) {
          frames.push({
            rawFile: cur._debugSource.fileName || null,
            file: normalizeFilePath(cur._debugSource.fileName || ""),
            line: cur._debugSource.lineNumber ?? null,
            column: cur._debugSource.columnNumber ?? null,
            componentName: getComponentNameFromFiber(cur),
            tag: cur.tag,
            // keep original fiber for debugging if needed
            _fiberRef: cur,
            depth,
          });
        }
      } catch {}
      cur = cur.return;
      depth++;
    }
    return frames;
  }

  // Score frames: prefer /src/, non-node_modules, closeness (lower depth), and common extensions
  function scoreFrame(frame) {
    if (!frame || !frame.file) return -99999;
    let score = 0;
    const fname = frame.file.toLowerCase();

    if (!fname.includes("node_modules")) score += 30;
    if (fname.includes("/src/") || fname.includes("/app/")) score += 40;
    if (/\.(jsx|tsx|js|ts)$/.test(fname)) score += 10;
    // Slight preference for short depth (closer to leaf)
    score += Math.max(0, 20 - (frame.depth || 0));
    // Penalize react-dom or internal libs
    if (fname.includes("react-dom") || fname.includes("react-refresh")) score -= 40;

    return score;
  }

  function pickBestFrame(frames) {
    if (!frames || !frames.length) return null;
    // compute scores and choose best
    let best = null;
    let bestScore = -Infinity;
    for (let i = 0; i < frames.length; i++) {
      const s = scoreFrame(frames[i]);
      if (s > bestScore) {
        bestScore = s;
        best = frames[i];
      }
    }
    return best;
  }

  // Given an element, return the "best" resolved frame info (file + line + stack)
  function resolveBestForElement(el) {
    const fiber = getReactFiberFromNode(el);
    if (!fiber) return null;
    const frames = getFiberFrames(fiber);
    const best = pickBestFrame(frames);
    return {
      best,
      frames,
    };
  }

  // Try sampling a small grid of points around the click to vote for the most consistent file:line
  function sampleAroundAndVote(x, y) {
    // offsets (center, small nudges)
    const offsets = [
      [0, 0],
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [2, 0],
      [-2, 0],
      [0, 2],
      [0, -2],
      [3, 0],
      [-3, 0],
    ];

    const votes = new Map(); // key -> {count, bestFrame, frames}
    const triedEls = new Set();

    for (let i = 0; i < offsets.length; i++) {
      const dx = offsets[i][0];
      const dy = offsets[i][1];
      let el;
      try {
        el = document.elementFromPoint(x + dx, y + dy);
        if (!el) continue;
      } catch {
        continue;
      }
      // Avoid duplicate elements
      if (triedEls.has(el)) continue;
      triedEls.add(el);

      const result = resolveBestForElement(el);
      if (!result || !result.best || !result.best.file) continue;

      const key = `${result.best.file}:${result.best.line || "?"}`;
      const entry = votes.get(key) || { count: 0, bestFrame: result.best, frames: result.frames };
      entry.count++;
      // keep higher scoring bestFrame if we find one
      if (scoreFrame(result.best) > scoreFrame(entry.bestFrame)) {
        entry.bestFrame = result.best;
        entry.frames = result.frames;
      }
      votes.set(key, entry);
    }

    // Choose the winner: highest count, tie-break by frame score
    let winner = null;
    let winnerCount = -1;
    let winnerScore = -Infinity;
    for (const [key, val] of votes.entries()) {
      const s = scoreFrame(val.bestFrame);
      if (val.count > winnerCount || (val.count === winnerCount && s > winnerScore)) {
        winner = { key, ...val };
        winnerCount = val.count;
        winnerScore = s;
      }
    }

    // If nothing voted, try single-point fallback (center)
    if (!winner) {
      const el = document.elementFromPoint(x, y) || document.elementFromPoint(x + 1, y + 1);
      if (el) {
        const result = resolveBestForElement(el);
        if (result && result.best) {
          winner = {
            key: `${result.best.file}:${result.best.line || "?"}`,
            count: 1,
            bestFrame: result.best,
            frames: result.frames,
          };
        }
      }
    }

    return winner;
  }

  function buildPayloadFromWinner(winner) {
    if (!winner || !winner.bestFrame) {
      return null;
    }

    const frame = winner.bestFrame;
    const frames = (winner.frames || []).map((f) => ({
      rawFile: f.rawFile || null,
      file: f.file || null,
      line: f.line || null,
      column: f.column || null,
      componentName: f.componentName || null,
      depth: f.depth ?? null,
    }));

    // Build vscode link if path looks absolute-ish
    let normalized = frame.file || "";
    // try to produce a plausible absolute path: if path starts with / or contains drive letter
    let vscodeLink = "#";
    try {
      let p = normalized;
      // If path looks like 'src/...' try to keep it as-is (user may adjust mapping)
      // Replace double slashes
      p = p.replace(/\/\.\//g, "/");
      p = p.replace(/\/\/+/g, "/");
      // If looks like Windows path with drive letter missing leading slash normalization
      p = p.replace(/^([A-Za-z]):\//, (m) => m); // keep drive paths as is
      // Encode spaces but keep slashes
      const encoded = encodeURI(p);
      vscodeLink = `vscode://file/${encoded}:${frame.line || 1}`;
    } catch {
      vscodeLink = "#";
    }

    return {
      file: (frame.file && frame.file.split("/").pop()) || frame.file || "Unknown",
      fullFile: frame.file || null,
      line: frame.line || "Unknown",
      column: frame.column || null,
      dir: (frame.file ? frame.file.slice(0, Math.max(0, frame.file.lastIndexOf("/"))) : "Unknown"),
      vscodeLink,
      componentName: frame.componentName || null,
      frames,
      confidenceCount: winner.count || 1,
      rawKey: winner.key || null,
    };
  }

  // --- Listen for requests ----------------------------------------------
  window.addEventListener("message", (event) => {
    if (event.source !== window) return;
    const data = event.data;
    if (!data || data.type !== "GET_FIBER_INFO_AT") return;

    try {
      const { x, y } = data;
      const winner = sampleAroundAndVote(x, y);
      const payload = winner ? buildPayloadFromWinner(winner) : null;

      // If no good payload, fallback to minimal 'Unknown' info
      const result = payload || {
        file: "Unknown",
        fullFile: null,
        line: "Unknown",
        column: null,
        dir: "Unknown",
        vscodeLink: "#",
        componentName: null,
        frames: [],
        confidenceCount: 0,
        rawKey: null,
      };

      window.postMessage({ type: "FIBER_INFO_RESULT", payload: result }, "*");
    } catch (err) {
      // Always return something
      window.postMessage({
        type: "FIBER_INFO_RESULT",
        payload: {
          file: "Unknown",
          fullFile: null,
          line: "Unknown",
          dir: "Unknown",
          vscodeLink: "#",
          componentName: null,
          frames: [],
          confidenceCount: 0,
          rawKey: null,
        },
      }, "*");
    }
  });
})();

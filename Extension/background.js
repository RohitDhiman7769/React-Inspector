// // MV3 service worker: clicking the toolbar icon starts selection on the active tab.
// chrome.action.onClicked.addListener(async (tab) => {
//   if (!tab?.id) return;
//   try {
//     // Ask the content script on this tab to enter selection mode.
//     await chrome.tabs.sendMessage(tab.id, { type: "UI_LOCATOR_START" });
//   } catch (err) {
//     // If the page didn't have our content script (rare), try injecting it.
//     try {
//       await chrome.scripting.executeScript({
//         target: { tabId: tab.id },
//         files: ["content.js"],
//       });
//       await chrome.tabs.sendMessage(tab.id, { type: "UI_LOCATOR_START" });
//     } catch (err2) {
//       console.warn("UI → Code Locator: cannot start on this page.", err2);
//     }
//   }
// });


// let isActive = false;

// chrome.action.onClicked.addListener(async (tab) => {
//   try {
//     isActive = !isActive;

//     // Change icon
//     console.log(tab);
//     await chrome.action.setIcon({
//       path: isActive ? "icon-on.png" : "icon-off.png",
//       tabId: tab.id
//     });

//     console.log(chrome.action);

//     // Send toggle event to content script
//     await chrome.tabs.sendMessage(tab.id, { type: "TOGGLE", active: isActive });
//     console.log(chrome.tabs);

//   } catch (err) {
//     console.error("Error toggling extension state:", err);

//     // Optional: reset state if error happens
//     isActive = false;
//     chrome.action.setIcon({
//       path: "icon-off.png",
//       tabId: tab.id
//     });
//     console.log(chrome.action);

//   }
// });


let isActive = false;

chrome.action.onClicked.addListener(async (tab) => {
  try {
    isActive = !isActive;

    // Change icon
    await chrome.action.setIcon({
      path: isActive ? "icon-on.png" : "icon-off.png",
      tabId: tab.id
    });
    console.log(chrome.action);

    // First check if tab is valid
    if (tab.id) {
      // Send toggle event to content script
      chrome.tabs.sendMessage(tab.id, { type: "TOGGLE", active: isActive }, (response) => {
        if (chrome.runtime.lastError) {
          // Happens if content script isn’t loaded yet
          console.warn("No content script in this tab, injecting now…");

          console.log(chrome.scripting)
          chrome.scripting.executeScript({
            target: { tabId: tab.id },
            files: ["content.js"]
          }, () => {
            console.log(chrome.runtime.lastError)
            if (chrome.runtime.lastError) {
              console.error("Failed to inject content script:", chrome.runtime.lastError.message);
            } else {
              // Retry message after injection
              chrome.tabs.sendMessage(tab.id, { type: "TOGGLE", active: isActive });
            }
          });
          console.log(chrome.scripting)

        }
      });
    }

  } catch (err) {
    console.error("Error toggling extension state:", err);

    // Reset state
    isActive = false;
    chrome.action.setIcon({
      path: "icon-off.png",
      tabId: tab.id
    });

    console.log(chrome.action);

  }
});

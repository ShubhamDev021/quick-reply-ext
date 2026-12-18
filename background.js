// Open the side panel automatically when clicking the extension icon
chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch((error) => console.error(error));

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "rephraseText",
    title: "Rephrase selected text",
    contexts: ["selection"]
  });
  chrome.contextMenus.create({
    id: "replyClient",
    title: "Draft reply to client message",
    contexts: ["selection"]
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "rephraseText" || info.menuItemId === "replyClient") {
    const mode = info.menuItemId === "rephraseText" ? "rephrase" : "reply";
    chrome.storage.local.set({
      lastText: info.selectionText,
      lastMode: mode
    });
    // Open the side panel on the current window
    chrome.sidePanel.open({ windowId: tab.windowId }).catch((err) => {
      console.error("Could not open side panel:", err);
    });
  }
});

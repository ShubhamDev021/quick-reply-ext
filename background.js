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
    chrome.storage.local.set({
      lastText: info.selectionText,
      lastMode: info.menuItemId === "rephraseText" ? "rephrase" : "reply"
    }, () => {
      chrome.action.openPopup();
    });
  }
});

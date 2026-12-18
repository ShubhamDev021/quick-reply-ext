const apiKeyEl = document.getElementById("apiKey");
const inputEl = document.getElementById("inputText");
const toneEl = document.getElementById("tone");
const outputEl = document.getElementById("output");

// Load saved API key and any text selected before the sidebar opened
chrome.storage.local.get(["geminiKey", "lastText", "lastMode"], (res) => {
  if (res.geminiKey) apiKeyEl.value = res.geminiKey;
  if (res.lastText) {
    handleIncomingSelection(res.lastText, res.lastMode);
  }
});

// Listen for right-click selections while the sidebar is already open
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.lastText && changes.lastText.newValue) {
    chrome.storage.local.get(["lastMode"], (res) => {
      handleIncomingSelection(changes.lastText.newValue, res.lastMode);
    });
  }
});

function handleIncomingSelection(text, mode) {
  inputEl.value = text;
  chrome.storage.local.remove(["lastText", "lastMode"]);
  if (mode && apiKeyEl.value.trim()) {
    runAI(mode);
  }
}

document.getElementById("saveKey").addEventListener("click", () => {
  chrome.storage.local.set({ geminiKey: apiKeyEl.value.trim() }, () => {
    alert("API key saved!");
  });
});

document.getElementById("btnRephrase").addEventListener("click", () => runAI("rephrase"));
document.getElementById("btnReply").addEventListener("click", () => runAI("reply"));
document.getElementById("btnCopy").addEventListener("click", () => {
  navigator.clipboard.writeText(outputEl.value);
});

async function runAI(mode) {
  const key = apiKeyEl.value.trim();
  const text = inputEl.value.trim();
  const tone = toneEl.value;

  if (!key) {
    outputEl.value = "Please add your Gemini API key in Settings first.";
    return;
  }
  if (!text) {
    outputEl.value = "Please enter or select some text.";
    return;
  }

  const prompt = mode === "rephrase"
    ? `Rephrase the following text to be ${tone}. Keep the core meaning intact and return only the rephrased text:\n\n${text}`
    : `Write a ${tone} reply to the following client message. Return only the reply text ready to send:\n\n${text}`;

  outputEl.value = "Generating...";

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(key)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      }
    );
    const data = await res.json();

    if (!res.ok || data.error) {
      outputEl.value = `API Error (${res.status}): ${data.error?.message || JSON.stringify(data)}`;
      return;
    }

    outputEl.value =
      data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      "No response returned. Raw data: " + JSON.stringify(data);
  } catch (err) {
    outputEl.value = "Network Error: " + err.message;
  }
}

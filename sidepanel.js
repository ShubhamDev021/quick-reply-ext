const apiKeyEl = document.getElementById("apiKey");
const inputEl = document.getElementById("inputText");
const toneEl = document.getElementById("tone");
const outputEl = document.getElementById("output");
const settingsPanel = document.getElementById("settingsPanel");
const toggleSettingsBtn = document.getElementById("toggleSettings");
const keyStatusEl = document.getElementById("keyStatus");
const btnRephrase = document.getElementById("btnRephrase");
const btnReply = document.getElementById("btnReply");
const btnCopy = document.getElementById("btnCopy");
const btnPaste = document.getElementById("btnPaste");

function updateKeyStatus(hasKey) {
  if (hasKey) {
    keyStatusEl.textContent = "Saved";
    keyStatusEl.className = "key-status ok";
  } else {
    keyStatusEl.textContent = "Not set";
    keyStatusEl.className = "key-status missing";
  }
}

toggleSettingsBtn.addEventListener("click", () => {
  const isOpen = settingsPanel.classList.toggle("open");
  toggleSettingsBtn.classList.toggle("active", isOpen);
});

chrome.storage.local.get(["geminiKey", "lastText", "lastMode"], (res) => {
  if (res.geminiKey) {
    apiKeyEl.value = res.geminiKey;
    updateKeyStatus(true);
  } else {
    updateKeyStatus(false);
    settingsPanel.classList.add("open");
    toggleSettingsBtn.classList.add("active");
  }
  if (res.lastText) {
    handleIncomingSelection(res.lastText, res.lastMode);
  }
});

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
  const val = apiKeyEl.value.trim();
  chrome.storage.local.set({ geminiKey: val }, () => {
    updateKeyStatus(Boolean(val));
    if (val) {
      settingsPanel.classList.remove("open");
      toggleSettingsBtn.classList.remove("active");
    }
  });
});

btnPaste.addEventListener("click", async () => {
  try {
    const text = await navigator.clipboard.readText();
    if (text) {
      inputEl.value = text;
      inputEl.focus();
      btnPaste.textContent = "Pasted!";
      setTimeout(() => { btnPaste.textContent = "Paste"; }, 1200);
    }
  } catch (err) {
    // Fallback for browsers blocking clipboard.readText()
    inputEl.focus();
    const ok = document.execCommand("paste");
    if (!ok) {
      btnPaste.textContent = "Use Ctrl+V";
      setTimeout(() => { btnPaste.textContent = "Paste"; }, 1500);
    }
  }
});

document.getElementById("btnClear").addEventListener("click", () => {
  inputEl.value = "";
  outputEl.value = "";
  inputEl.focus();
});

btnRephrase.addEventListener("click", () => runAI("rephrase"));
btnReply.addEventListener("click", () => runAI("reply"));

btnCopy.addEventListener("click", async () => {
  if (!outputEl.value.trim()) return;
  try {
    await navigator.clipboard.writeText(outputEl.value);
    btnCopy.textContent = "Copied!";
    btnCopy.classList.add("copied");
    setTimeout(() => {
      btnCopy.textContent = "Copy Output";
      btnCopy.classList.remove("copied");
    }, 1500);
  } catch (err) {
    console.error("Copy failed:", err);
  }
});

async function runAI(mode) {
  const key = apiKeyEl.value.trim();
  const text = inputEl.value.trim();
  const tone = toneEl.value;

  if (!key) {
    settingsPanel.classList.add("open");
    toggleSettingsBtn.classList.add("active");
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

  btnRephrase.disabled = true;
  btnReply.disabled = true;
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
  } finally {
    btnRephrase.disabled = false;
    btnReply.disabled = false;
  }
}

"use strict";

document.querySelectorAll("button[data-command]").forEach((btn) => {
    btn.addEventListener("click", async () => {
        const command = btn.getAttribute("data-command");
        const msg = document.getElementById("msg");
        try {
            const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
            const tab = tabs[0];
            if (!tab || !tab.id || !/^https:\/\/www\.amazon\.co\.jp\//.test(tab.url || "")) {
                msg.textContent = "Amazon.co.jpの検索ページで開いてください";
                return;
            }
            await chrome.tabs.sendMessage(tab.id, { command });
            window.close();
        } catch (e) {
            msg.textContent = "実行できませんでした（対象ページではない可能性）";
        }
    });
});

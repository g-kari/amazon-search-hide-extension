"use strict";

// Tampermonkeyのメニューコマンド相当を、右クリックメニューからも実行できるようにする
const COMMANDS = [
    "非表示/確認",
    "Kindle注文済みスキャン",
    "全部非表示",
    "Undo",
    "各種設定",
    "NGASIN管理"
];

chrome.runtime.onInstalled.addListener(() => {
    for (const command of COMMANDS) {
        chrome.contextMenus.create({
            id: "kakusu-" + command,
            title: command,
            contexts: ["page"],
            documentUrlPatterns: ["https://www.amazon.co.jp/*"]
        });
    }
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (!tab || !tab.id) return;
    const command = String(info.menuItemId).replace(/^kakusu-/, "");
    if (COMMANDS.includes(command)) {
        chrome.tabs.sendMessage(tab.id, { command }).catch(() => {});
    }
});

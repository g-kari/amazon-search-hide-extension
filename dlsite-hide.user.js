// ==UserScript==
// @name         DLsite検索非表示
// @namespace    https://github.com/g-kari/amazon-search-hide-extension
// @version      1.0.0
// @description  DLsiteの検索結果で任意の作品やサークルの作品を非表示。漫画のみ表示もできます
// @author       g-kari
// @match        https://www.dlsite.com/*
// @grant        GM_registerMenuCommand
// @updateURL    https://raw.githubusercontent.com/g-kari/amazon-search-hide-extension/main/dlsite-hide.user.js
// @downloadURL  https://raw.githubusercontent.com/g-kari/amazon-search-hide-extension/main/dlsite-hide.user.js
// ==/UserScript==
//
// Amazon.co.jp検索非表示（nanashi作）の姉妹スクリプト。DLsiteの検索結果ページ
// （URLに /fsr/ を含むページ）でのみ動作する。
// アイテムの特定はclass名に頼らず、作品リンク（/work/=/product_id/RJ...）を
// 起点に「他の作品のリンクを含まない最も外側の要素」を作品の塊とみなす。
(() => {
    "use strict";
    if(!/\/fsr\//.test(location.pathname)) return; // 検索結果ページでのみ動作

    ////////////////////////////////
    // スタイル
    const style = document.createElement("style");
    style.textContent =
        ".dl-kakusu{display:none !important}" +
        ".dl-kakusu-manga{display:none !important}" +
        ".dl-hide-ui{display:block;font-size:12px;margin:2px 0;position:relative;z-index:5}" +
        ".dl-hide-ui .dl-link{color:#0066cc;cursor:pointer;text-decoration:underline;margin-right:0.75em}" +
        ".dl-oshirase{position:fixed;top:16px;left:16px;z-index:99999;background:#fff;border:4px solid #090;border-radius:4px;box-shadow:0px 0px 4px 2px rgba(0,128,0,0.3);padding:0.3em;color:#000;font-size:16px;line-height:1.5}";
    document.head.appendChild(style);

    ////////////////////////////////
    // 小さいポップアップ通知
    const popup = (text) => {
        const e = document.createElement("div");
        e.className = "dl-oshirase";
        e.textContent = text;
        document.body.appendChild(e);
        setTimeout(() => e.remove(), 2500);
    };

    ////////////////////////////////
    // 非表示キャッシュ（localStorage）
    const setHideCache = (id) => localStorage.setItem("NGWORK" + id, String(Date.now()));
    const getHideCache = (id) => Number(localStorage.getItem("NGWORK" + id));
    const removeHideCache = (id) => localStorage.removeItem("NGWORK" + id);
    const setMakerHideCache = (id) => localStorage.setItem("NGMAKER" + id, String(Date.now()));
    const getMakerHideCache = (id) => Number(localStorage.getItem("NGMAKER" + id));
    const removeMakerHideCache = (id) => localStorage.removeItem("NGMAKER" + id);
    const isMangaOnly = () => !!localStorage.getItem("DL_MANGA_ONLY");

    ////////////////////////////////
    // Undo用キャッシュ（sessionStorage、60秒有効）
    const UNDO_CACHE_TIME = 60 * 1000;
    const setUndoCache = (works, makers) => sessionStorage.setItem("DL_UNDO_CACHE", JSON.stringify({works: works, makers: makers, ts: Date.now()}));
    const getUndoCache = () => {
        try{
            const v = JSON.parse(sessionStorage.getItem("DL_UNDO_CACHE"));
            if(v && Date.now() - v.ts <= UNDO_CACHE_TIME) return v;
        }catch(e){ /* 壊れていたら無視 */ }
        return null;
    };

    ////////////////////////////////
    // 作品アイテムの収集
    const WORK_RE = /\/work\/=\/product_id\/([A-Z]{2}\d+)\.html/;
    const workIdOf = (a) => {
        const m = (a.getAttribute("href") || "").match(WORK_RE);
        return m ? m[1] : null;
    };
    // リンクを起点に、他の作品のリンクを含まない範囲で外側へ遡り、作品の塊とする
    const findRoot = (anchor, id) => {
        let el = anchor;
        for(let i = 0; i < 12 && el.parentElement; i++){
            const parent = el.parentElement;
            let has_other = false;
            for(const a of parent.querySelectorAll('a[href*="/work/=/product_id/"]')){
                const other = workIdOf(a);
                if(other && other !== id){ has_other = true; break; }
            }
            if(has_other) break;
            el = parent;
            if(el.tagName === "LI" || el.tagName === "TR") break;
        }
        return el;
    };
    const collectItems = () => {
        const map = new Map();
        for(const a of document.querySelectorAll('a[href*="/work/=/product_id/"]')){
            const id = workIdOf(a);
            if(!id || map.has(id)) continue;
            const root = findRoot(a, id);
            const item = {id: id, root: root, makerId: null, workType: null, title: ""};
            const circle = root.querySelector('a[href*="/circle/profile/=/maker_id/"]');
            if(circle){
                const mm = (circle.getAttribute("href") || "").match(/maker_id\/([A-Z]{2}\d+)/);
                if(mm) item.makerId = mm[1];
            }
            const wt = root.querySelector('a[href*="/work_type/"]');
            if(wt){
                const wm = (wt.getAttribute("href") || "").match(/work_type\/([A-Z]+)/);
                if(wm) item.workType = wm[1];
            }
            for(const link of root.querySelectorAll('a[href*="/work/=/product_id/"]')){
                const t = link.textContent.trim();
                if(t.length > item.title.length) item.title = t;
            }
            map.set(id, item);
        }
        return [...map.values()];
    };

    ////////////////////////////////
    // 非表示の反映とボタン付け
    const applyAll = () => {
        for(const item of collectItems()){
            const hidden = !!getHideCache(item.id) || (item.makerId && !!getMakerHideCache(item.makerId));
            item.root.classList.toggle("dl-kakusu", !!hidden);
            // 漫画のみ表示：作品形式が取れてマンガ（MNG）でないものだけ隠す。形式不明は表示のまま
            if(isMangaOnly() && item.workType && item.workType !== "MNG"){
                item.root.classList.add("dl-kakusu-manga");
            }else{
                item.root.classList.remove("dl-kakusu-manga");
            }
            attachUI(item);
        }
    };
    const attachUI = (item) => {
        if(item.root.querySelector(".dl-hide-ui")) return;
        const ui = document.createElement("span");
        ui.className = "dl-hide-ui";
        const b1 = document.createElement("span");
        b1.className = "dl-link";
        b1.textContent = "[非表示]";
        b1.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            if(getHideCache(item.id)){
                removeHideCache(item.id);
                popup("「" + (item.title || item.id) + "」の非表示を解除しました");
            }else{
                setHideCache(item.id);
                setUndoCache([item.id], []);
                popup("「" + (item.title || item.id) + "」を非表示にしました");
            }
            applyAll();
        });
        ui.appendChild(b1);
        if(item.makerId){
            const b2 = document.createElement("span");
            b2.className = "dl-link";
            b2.textContent = "[サークル非表示]";
            b2.addEventListener("click", (e) => {
                e.preventDefault();
                e.stopPropagation();
                if(getMakerHideCache(item.makerId)){
                    removeMakerHideCache(item.makerId);
                    popup("サークルの非表示を解除しました");
                }else{
                    setMakerHideCache(item.makerId);
                    setUndoCache([], [item.makerId]);
                    popup("このサークルの作品を非表示にしました");
                }
                applyAll();
            });
            ui.appendChild(b2);
        }
        item.root.insertBefore(ui, item.root.firstChild);
    };

    ////////////////////////////////
    // メニューコマンド
    const toggleMangaOnly = () => {
        if(isMangaOnly()){
            localStorage.removeItem("DL_MANGA_ONLY");
            popup("漫画のみ表示をOFFにしました");
        }else{
            localStorage.setItem("DL_MANGA_ONLY", "1");
            popup("漫画のみ表示をONにしました");
        }
        applyAll();
    };
    const undo = () => {
        const cache = getUndoCache();
        if(!cache){
            popup("取り消せる操作がありません（60秒以内のみ）");
            return;
        }
        for(const id of cache.works) removeHideCache(id);
        for(const id of cache.makers) removeMakerHideCache(id);
        sessionStorage.removeItem("DL_UNDO_CACHE");
        popup("非表示を取り消しました");
        applyAll();
    };
    GM_registerMenuCommand("漫画のみ表示 ON/OFF", toggleMangaOnly);
    GM_registerMenuCommand("Undo", undo);

    ////////////////////////////////
    // 監視と初回適用
    let timer = null;
    const observer = new MutationObserver(() => {
        clearTimeout(timer);
        timer = setTimeout(applyAll, 300);
    });
    observer.observe(document.body, {childList: true, subtree: true});
    applyAll();
})();

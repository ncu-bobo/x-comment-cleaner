// ==UserScript==
// @name         X 评论区净化
// @namespace    http://tampermonkey.net/
// @version      1.1
// @description  双重过滤：用户名含图片Img / 评论内容含图片Img，直接屏蔽该条评论
// @author       AI Assistant
// @match        https://x.com/*
// @match        https://twitter.com/*
// @grant        none
// @run-at       document-idle
// @license MIT
// @downloadURL https://update.greasyfork.org/scripts/577568/X%20%E8%AF%84%E8%AE%BA%E5%8C%BA%E5%87%80%E5%8C%96.user.js
// @updateURL https://update.greasyfork.org/scripts/577568/X%20%E8%AF%84%E8%AE%BA%E5%8C%BA%E5%87%80%E5%8C%96.meta.js
// ==/UserScript==

(function() {
    'use strict';

    // 核心过滤函数
    function filterComments() {
        const userNames = document.querySelectorAll('[data-testid="User-Name"]');

        userNames.forEach(nameContainer => {
            if (nameContainer.dataset.filtered) return;
            nameContainer.dataset.filtered = 'true';

            let shouldHide = false;
            let hideReason = '';

            // 条件1：用户名区域有大图emoji
            const nameImg = nameContainer.querySelector('img');
            if (nameImg && (nameImg.width > 2 || nameImg.height > 2)) {
                shouldHide = true;
                hideReason = '用户名含图片';
            }

            // 条件2：评论正文区域包含任意img标签（表情/图片都拦）
            if (!shouldHide) {
                const article = nameContainer.closest('article');
                if (article) {
                    // 评论文本区内有img就屏蔽
                    const commentImg = article.querySelector('[data-testid="tweetText"] img');
                    if (commentImg) {
                        shouldHide = true;
                        hideReason = '评论内容含图片表情';
                    }
                }
            }

            if (shouldHide) {
                const article = nameContainer.closest('article');
                if (article) {
                    article.style.display = 'none';
                    console.log(`[净化脚本] 已屏蔽(${hideReason}):`, nameContainer.innerText.trim());
                }
            }
        });
    }

    // 监听动态加载
    const observer = new MutationObserver((mutations) => {
        let shouldScan = false;
        for (const mutation of mutations) {
            if (mutation.addedNodes.length > 0) {
                shouldScan = true;
                break;
            }
        }
        if (shouldScan) {
            requestAnimationFrame(filterComments);
        }
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true
    });

    setTimeout(filterComments, 1500);
})();

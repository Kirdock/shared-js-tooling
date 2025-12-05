"use strict";
function waitForElements(selector, options) {
    return waitFor(selector, 'multiple', options);
}
function waitForElement(selector, options) {
    return waitFor(selector, 'single', options);
}
function waitFor(selector, variant, { timeout = 5000 } = {}) {
    return new Promise((resolve, reject) => {
        const queryElement = () => {
            if (variant === 'single') {
                return document.querySelector(selector);
            }
            const elements = document.querySelectorAll(selector);
            return elements.length > 0 ? elements : null;
        };
        const checkAndResolve = (result) => {
            if (result) {
                resolve(result);
                return true;
            }
            return false;
        };
        const immediate = queryElement();
        if (checkAndResolve(immediate)) {
            return;
        }
        const observer = new MutationObserver(() => {
            const el = queryElement();
            if (checkAndResolve(el)) {
                observer.disconnect();
            }
        });
        observer.observe(document.documentElement, {
            childList: true,
            subtree: true,
        });
        if (timeout) {
            setTimeout(() => {
                observer.disconnect();
                reject(new Error(`Timeout waiting for ${selector}`));
            }, timeout);
        }
    });
}

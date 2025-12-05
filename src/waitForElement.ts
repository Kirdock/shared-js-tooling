type Options = {
    timeout?: number;
};

type Variant = 'single' | 'multiple';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function waitForElements(selector: string, options?: Options): Promise<NodeListOf<Element>> {
    return waitFor(selector, 'multiple', options);
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function waitForElement(selector: string, options?: Options): Promise<Element> {
    return waitFor(selector, 'single', options);
}

// Overloads
function waitFor(selector: string, variant: 'single', options?: Options): Promise<Element>;
function waitFor(selector: string, variant: 'multiple', options?: Options): Promise<NodeListOf<Element>>;
// Implementation
function waitFor(selector: string, variant: Variant, { timeout = 5000 }: Options = {}): Promise<Element | NodeListOf<Element>> {
    return new Promise((resolve, reject) => {
        const queryElement = (): Element | NodeListOf<Element> | null => {
            if (variant === 'single') {
                return document.querySelector(selector);
            }
            const elements = document.querySelectorAll(selector);
            return elements.length > 0 ? elements : null;
        };

        const checkAndResolve = (result: Element | NodeListOf<Element> | null): boolean => {
            if (result) {
                resolve(result);
                return true;
            }
            return false;
        };

        // If it already exists, return immediately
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
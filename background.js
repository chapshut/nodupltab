// background.js – works perfectly in Brave (service worker)
chrome.tabs.onCreated.addListener(async (tab) => {
    // Wait a tiny bit for pendingUrl → url to resolve (Brave sometimes delays it)
    await new Promise(r => setTimeout(r, 50));

    const newUrl = (tab.pendingUrl || tab.url || "").trim();
    if (!newUrl || newUrl.startsWith("brave://") || newUrl.startsWith("about:")) return;

        try {
            const allTabs = await chrome.tabs.query({});

            for (const t of allTabs) {
                if (t.id === tab.id) continue;

                const existingUrl = (t.pendingUrl || t.url || "").trim();
                if (existingUrl === newUrl) {
                    // Found exact duplicate → activate it + close new one
                    chrome.tabs.update(t.id, { active: true });
                    chrome.windows.update(t.windowId, { focused: true });
                    chrome.tabs.remove(tab.id);
                    return;
                }
            }
        } catch (e) {
            console.warn("Duplicate blocker error:", e);
        }
});

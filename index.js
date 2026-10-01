const { chromium } = require('playwright');

async function main() {

    console.log("[1/7] Launching Browser...");

    console.log("====================================================");
    console.log("            WEBSITE QA AUDITOR REPORT");
    console.log("====================================================");
    const targetUrl = process.argv[2] || "https://korebi.coffee/";
    console.log("Target URL : " + targetUrl + "\n");

    const isHeadless = process.env.HEADLESS === "true" || process.env.CI === "true";
    const browser = await chromium.launch({
        headless: isHeadless
    });

    console.log("✓ Browser Started");

    try {
        const context = await browser.newContext();

    const page = await context.newPage();
    let consoleErrors = [];

    let totalRequests = 0;
    let responseCodes = {};
    let brokenUrls = [];
    let totalPageSize = 0;

    page.on("request", () => {
        totalRequests++;
    });

    page.on("response", (response) => {

    const headers = response.headers();

    const length = headers["content-length"];

    if (length) {
            totalPageSize += Number(length);
    }

    const status = response.status();
        if (status === 404) {
            brokenUrls.push(response.url());
        }
        if (responseCodes[status]) {
            responseCodes[status]++;
        } else {
            responseCodes[status] = 1;
        }

    // console.log(status, response.url());

    });
    page.on("console", (msg) => {

        if (msg.type() === "error") {
            consoleErrors.push(msg.text());
        }

    });

    console.log("[2/7] Opening Website: " + targetUrl);

    await page.goto(targetUrl, {
        waitUntil: "load",
        timeout: 60000
    });

    const emptyHref = await page.$$eval("a", (links) => {
        return links.filter(link => {
            const href = link.getAttribute("href");
            return href === "" || href === "#" || href === null;
        }).length;
    });

    const emptySrc = await page.$$eval("img", (images) => {
        return images.filter(img => {
            const src = img.getAttribute("src");
            return src === "" || src === null;
        }).length;
    });

    const domCount = await page.locator("*").count();

    const cssFiles = await page.$$eval('link[rel="stylesheet"]', links =>
        links.map(link => link.href)
    );

    const jsFiles = await page.$$eval('script[src]', scripts =>
        scripts.map(script => script.src)
    );

    const minifiedCSS = cssFiles.filter(file =>
        file.includes(".min.css")
    ).length;

    const minifiedJS = jsFiles.filter(file =>
        file.includes(".min.js")
    ).length;

    console.log("✓ Website Loaded\n");

    console.log("=========== AUDIT SUMMARY ===========");
    console.log("Total Requests :", totalRequests);
    console.log("Total Page Size :", (totalPageSize / 1024 / 1024).toFixed(2), "MB");
    console.log("DOM Elements :", domCount);
    console.log("Empty href :", emptyHref);
    console.log("Empty src :", emptySrc);
    console.log("CSS Files :", cssFiles.length);
    console.log("Minified CSS :", minifiedCSS);
    console.log("JS Files :", jsFiles.length);
    console.log("Minified JS :", minifiedJS);
    const auditTime = new Date().toLocaleString();

    console.log("Audit Time :", auditTime);
    console.log("=====================================\n");

    console.log("\n========== RESPONSE SUMMARY ==========");

    Object.keys(responseCodes)
        .sort((a, b) => Number(a) - Number(b))
        .forEach(code => {
            console.log(`${code} : ${responseCodes[code]}`);
        });

    console.log("======================================");
    console.log("\n========== CONSOLE ERRORS ==========");

    if (consoleErrors.length === 0) {
        console.log("No Console Errors");
    } else {
        console.log(consoleErrors);
    }
    console.log("\n========== BROKEN URLS ==========");

    if (brokenUrls.length === 0) {
        console.log("No 404 URLs Found");
    } else {
        brokenUrls.forEach((url) => {
            console.log(url);
        });
    }

    console.log("======================================");

    console.log("\n=====================================");
    console.log("✓ Audit Completed Successfully");
    console.log("=====================================");

    } finally {
        await browser.close().catch(() => {});
    }
}

main();
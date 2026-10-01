const { chromium } = require("playwright");
const { analyzeCSS } = require("./cssAnalyzer");
const { analyzeJS } = require("./jsAnalyzer");


async function runAudit(url) {

    const isHeadless = process.env.HEADLESS === "true" || process.env.CI === "true";

    const browser = await chromium.launch({
        headless: isHeadless
    });

    try {
        const context = await browser.newContext();

    const page = await context.newPage();


    // =========================
    // Variables
    // =========================

    let totalRequests = 0;

    let responseCodes = {};

    let consoleErrors = [];

    let brokenAssets = [];

    let totalPageSize = 0;


    // =========================
    // Count Requests
    // =========================

    page.on("request", () => {

        totalRequests++;

    });


    // =========================
    // Response Monitoring
    // =========================

    page.on("response", (response) => {

        const headers = response.headers();

        const length = headers["content-length"];

        if (length) {

            totalPageSize += Number(length);

        }


        const status = response.status();


        // Broken Assets
        if (status === 404) {

            brokenAssets.push({

                url: response.url(),

                status: status,

                type: response.request().resourceType()

            });

        }


        // Response Codes
        if (responseCodes[status]) {

            responseCodes[status]++;

        } else {

            responseCodes[status] = 1;

        }

    });


    // =========================
    // Console Errors
    // =========================

    page.on("console", (msg) => {

        if (msg.type() === "error") {

            consoleErrors.push(msg.text());

        }

    });


    // =========================
    // Open Website
    // =========================

    console.log("Opening website...");


    await page.goto(url, {

        waitUntil: "load",

        timeout: 60000

    });


    // =========================
    // CSS Analysis
    // =========================

    const cssAnalysis = await analyzeCSS(page);

    console.log("CSS Analysis:");

    console.log(cssAnalysis);


    // =========================
    // JavaScript Analysis
    // =========================

    const jsAnalysis = await analyzeJS(page);

    console.log("JS Analysis:");

    console.log(jsAnalysis);


    // =========================
    // Empty Image Sources
    // =========================

    const emptySrcImages = await page.$$eval("img", (images) => {

        return images

            .filter(img => {

                const src = img.getAttribute("src");

                const dataSrc = img.getAttribute("data-src");


                // Ignore lazy-loaded images
                if (dataSrc) {

                    return false;

                }


                // Missing src
                if (src === null || src === "") {

                    return true;

                }


                // Ignore Base64 images
                if (src.startsWith("data:image")) {

                    return false;

                }


                return false;

            })

            .map(img => ({

                alt: img.getAttribute("alt") || "",

                src: img.getAttribute("src")

            }));

    });


    // =========================
    // Empty / Invalid Href
    // =========================

    const emptyHrefLinks = await page.$$eval("a", (links) => {

        return links

            .filter(link => {

                const href = link.getAttribute("href");

                const text = link.innerText.trim();

                const className = link.className || "";


                // Detect dropdown / action links
                const isDropdown =

                    className.includes("dropdown") ||

                    className.includes("menu-item-has-children") ||

                    className.includes("has-submenu") ||

                    link.hasAttribute("aria-haspopup") ||

                    link.hasAttribute("aria-expanded") ||

                    link.hasAttribute("data-bs-toggle") ||

                    link.hasAttribute("data-toggle") ||

                    link.hasAttribute("onclick");


                // Ignore links without visible text
                if (text.length === 0) {

                    return false;

                }


                // Ignore dropdown / menu action links
                if (isDropdown) {

                    return false;

                }


                // Empty href
                if (href === "" || href === null) {

                    return true;

                }


                // # link
                if (href === "#") {

                    const hasAction =

                        link.hasAttribute("onclick") ||

                        link.hasAttribute("data-bs-toggle") ||

                        link.hasAttribute("role") ||

                        link.hasAttribute("aria-expanded") ||

                        link.hasAttribute("data-toggle");


                    if (hasAction) {

                        return false;

                    }


                    return true;

                }


                // Ignore JavaScript links
                if (href.startsWith("javascript:")) {

                    return false;

                }


                // Ignore telephone links
                if (href.startsWith("tel:")) {

                    return false;

                }


                // Ignore email links
                if (href.startsWith("mailto:")) {

                    return false;

                }


                // Ignore page section links
                if (href.startsWith("#") && href.length > 1) {

                    return false;

                }


                return false;

            })

            .map(link => ({

                text: link.innerText.trim(),

                href: link.getAttribute("href")

            }));

    });


    // =========================
    // DOM Count
    // =========================

    const domCount = await page.locator("*").count();


    // =========================
    // Final Logs
    // =========================

    console.log("Website opened.");

    console.log("Total Page Size:", totalPageSize);


    // =========================
    // Close Browser
    // =========================

    await browser.close();


    // =========================
    // Final Result
    // =========================

    return {

        success: true,

        url: url,

        totalRequests: totalRequests,

        totalPageSize:
            (totalPageSize / 1024 / 1024).toFixed(2) + " MB",

        domCount: domCount,


        // Empty Href
        emptyHrefCount:
            emptyHrefLinks.length,

        emptyHrefLinks:
            emptyHrefLinks,


        // Empty Images
        emptySrcCount:
            emptySrcImages.length,

        emptySrcImages:
            emptySrcImages,


        // Broken Assets
        brokenAssetCount:
            brokenAssets.length,

        brokenAssets:
            brokenAssets,


        // Response Codes
        responseCodes:
            responseCodes,


        // Console Errors
        consoleErrors:
            consoleErrors,


        // CSS Analysis
        cssAnalysis:
            cssAnalysis,


        // JavaScript Analysis
        jsAnalysis:
            jsAnalysis

    };

    } finally {
        await browser.close().catch(() => {});
    }

}


module.exports = {

    runAudit

};
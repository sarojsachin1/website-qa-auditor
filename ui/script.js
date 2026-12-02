const button = document.getElementById("scanBtn");
const urlInput = document.getElementById("url");

const loading = document.getElementById("loading");

const totalRequests = document.getElementById("totalRequests");
const pageSize = document.getElementById("pageSize");
const domCount = document.getElementById("domCount");
const brokenAssets = document.getElementById("brokenAssets");

const websiteUrl = document.getElementById("websiteUrl");

const responseCodes = document.getElementById("responseCodes");
const emptyHref = document.getElementById("emptyHref");
const emptySrc = document.getElementById("emptySrc");
const brokenAssetList = document.getElementById("brokenAssetList");
const consoleErrors = document.getElementById("consoleErrors");


// CSS / JS Analysis Elements
const totalCSS = document.getElementById("totalCSS");
const cssResults = document.getElementById("cssResults");

const totalJS = document.getElementById("totalJS");
const jsResults = document.getElementById("jsResults");

const minifiedJS = document.getElementById("minifiedJS");
const nonMinifiedJS = document.getElementById("nonMinifiedJS");
const bodyJS = document.getElementById("bodyJS");
const notBottomJS = document.getElementById("notBottomJS");


button.addEventListener("click", async () => {

    const url = urlInput.value.trim();

    if (!url) {

        alert("Please enter a website URL.");

        return;
    }


    // =========================
    // Start Loading
    // =========================

    button.disabled = true;

    button.innerText = "Scanning...";

    loading.classList.remove("hidden");


    // =========================
    // Clear Previous Results
    // =========================

    totalRequests.innerText = "-";

    pageSize.innerText = "-";

    domCount.innerText = "-";

    brokenAssets.innerText = "-";

    websiteUrl.innerText = "-";

    responseCodes.innerHTML = "Scanning...";

    emptyHref.innerHTML = "Scanning...";

    emptySrc.innerHTML = "Scanning...";

    brokenAssetList.innerHTML = "Scanning...";

    consoleErrors.innerHTML = "Scanning...";

    if (totalCSS) totalCSS.innerText = "-";

    if (totalJS) totalJS.innerText = "-";

    if (minifiedJS) minifiedJS.innerText = "-";

    if (nonMinifiedJS) nonMinifiedJS.innerText = "-";

    if (bodyJS) bodyJS.innerText = "-";

    if (notBottomJS) notBottomJS.innerText = "-";

    cssResults.innerHTML = "Scanning CSS files...";

    jsResults.innerHTML = "Scanning JavaScript files...";


    try {

        // =========================
        // Send Audit Request
        // =========================

        const response = await fetch("/audit", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                url: url
            })

        });


        const data = await response.json();


        if (!response.ok || !data.success) {

            throw new Error(
                data.message || "Audit failed."
            );

        }


        // =========================
        // Summary
        // =========================

        totalRequests.innerText =
            data.totalRequests ?? "-";

        pageSize.innerText =
            data.totalPageSize ?? "-";

        domCount.innerText =
            data.domCount ?? "-";

        brokenAssets.innerText =
            data.brokenAssetCount ?? 0;


        // =========================
        // Website URL
        // =========================

        websiteUrl.innerText =
            data.url || url;


        // =========================
        // Response Codes
        // =========================

        if (
            data.responseCodes &&
            Object.keys(data.responseCodes).length > 0
        ) {

            responseCodes.innerHTML =
                Object.entries(data.responseCodes)
                    .map(([code, count]) => {

                        const statusCode = Number(code);

                        let statusClass = "code-normal";

                        let statusText = "Response";


                        // 200 / 201
                        if (
                            statusCode === 200 ||
                            statusCode === 201
                        ) {

                            statusClass = "code-success";

                            statusText = "Success";

                        }


                        // 301 / 302
                        else if (
                            statusCode === 301 ||
                            statusCode === 302
                        ) {

                            statusClass = "code-redirect";

                            statusText = "Redirect";

                        }


                        // 400
                        else if (statusCode === 400) {

                            statusClass = "code-error";

                            statusText = "Bad Request";

                        }


                        // 404
                        else if (statusCode === 404) {

                            statusClass = "code-error";

                            statusText = "Not Found";

                        }


                        // 500+
                        else if (statusCode >= 500) {

                            statusClass = "code-error";

                            statusText = "Server Error";

                        }


                        // Any other response
                        else if (
                            statusCode !== 200 &&
                            statusCode !== 201
                        ) {

                            statusClass = "code-warning";

                            statusText = "Check";

                        }


                        return `
                    <div class="code-item ${statusClass}">

                        <strong>
                            ${code}
                        </strong>

                        <span>
                            ${statusText}
                        </span>

                        <small>
                            ${count} request${count > 1 ? "s" : ""}
                        </small>

                    </div>
                `;

                    })
                    .join("");

        } else {

            responseCodes.innerHTML =
                `<div class="success-message">
            No response code data found.
        </div>`;

        }


        // =========================
        // Empty Href
        // =========================

        if (
            data.emptyHrefLinks &&
            data.emptyHrefLinks.length > 0
        ) {

            emptyHref.innerHTML =
                data.emptyHrefLinks
                    .map(link => {

                        return `
                            <div class="issue-item">

                                <strong>
                                    ${escapeHTML(
                            link.text || "Unnamed Link"
                        )}
                                </strong>

                                <br>

                                href:
                                ${escapeHTML(
                            link.href || "empty"
                        )}

                            </div>
                        `;

                    })
                    .join("");

        } else {

            emptyHref.innerHTML =
                `<div class="success-message">
                    ✓ No empty or invalid links found.
                </div>`;

        }


        // =========================
        // Empty Image Sources
        // =========================

        if (
            data.emptySrcImages &&
            data.emptySrcImages.length > 0
        ) {

            emptySrc.innerHTML =
                data.emptySrcImages
                    .map(image => {

                        return `
                            <div class="issue-item">

                                ${escapeHTML(
                            image.alt || "Image"
                        )}

                                <br>

                                ${escapeHTML(
                            image.src || "empty"
                        )}

                            </div>
                        `;

                    })
                    .join("");

        } else {

            emptySrc.innerHTML =
                `<div class="success-message">
                    ✓ No empty image sources found.
                </div>`;

        }


        // =========================
        // Broken Assets
        // =========================

        if (
            data.brokenAssets &&
            data.brokenAssets.length > 0
        ) {

            brokenAssetList.innerHTML =
                data.brokenAssets
                    .map(asset => {

                        return `
                            <div class="issue-item">

                                ${escapeHTML(
                            asset.url || "Unknown asset"
                        )}

                                <br>

                                Status:
                                ${escapeHTML(
                            String(
                                asset.status || "Error"
                            )
                        )}

                            </div>
                        `;

                    })
                    .join("");

        } else {

            brokenAssetList.innerHTML =
                `<div class="success-message">
                    ✓ No broken assets found.
                </div>`;

        }


        // =========================
        // Console Errors
        // =========================

        if (
            data.consoleErrors &&
            data.consoleErrors.length > 0
        ) {

            consoleErrors.innerHTML =
                data.consoleErrors
                    .map(error => {

                        return `
                            <div class="issue-item">
                                ${escapeHTML(
                            String(error)
                        )}
                            </div>
                        `;

                    })
                    .join("");

        } else {

            consoleErrors.innerHTML =
                `<div class="success-message">
                    ✓ No console errors found.
                </div>`;

        }


        // =========================
        // CSS Analysis
        // =========================

        renderCSSAnalysis(
            data.cssAnalysis
        );


        // =========================
        // JavaScript Analysis
        // =========================

        renderJSAnalysis(
            data.jsAnalysis
        );


    } catch (error) {

        console.error(error);

        alert(
            "Audit failed: " + error.message
        );

    } finally {

        button.disabled = false;

        button.innerText = "Start Audit";

        loading.classList.add("hidden");

    }

});


// ==========================================
// CSS Analysis Renderer
// ==========================================

function renderCSSAnalysis(cssData) {

    if (!cssData) {

        if (totalCSS) totalCSS.innerText = "-";

        cssResults.innerHTML =
            `<div class="issue-item">
                CSS analysis data not available.
            </div>`;

        return;
    }


    if (totalCSS) {
        totalCSS.innerText = cssData.totalCSS ?? 0;
    }


    const files =
        cssData.cssFiles || [];


    if (files.length === 0) {

        cssResults.innerHTML =
            `<div class="success-message">
                No CSS files found.
            </div>`;

        return;
    }


    cssResults.innerHTML =
        files.map(file => {

            if (file.error) {

                return `
                    <div class="analysis-item error-item">

                        <div class="file-url">
                            ${escapeHTML(file.url)}
                        </div>

                        <div class="file-status error">
                            ✗ Download failed
                        </div>

                    </div>
                `;

            }


            const minified =
                file.isMinified;


            const large =
                file.isLargeCSS;


            let statusHTML = "";


            if (minified) {

                statusHTML += `
                    <span class="status success">
                        ✓ Minified
                    </span>
                `;

            } else {

                statusHTML += `
                    <span class="status warning">
                        ⚠ Not Minified
                    </span>
                `;

            }


            if (large) {

                statusHTML += `
                    <span class="status warning">
                        ⚠ Large CSS
                    </span>
                `;

            }


            return `
                <div class="analysis-item">

                    <div class="file-url">
                        ${escapeHTML(file.url)}
                    </div>

                    <div class="file-status">

                        ${statusHTML}

                    </div>

                </div>
            `;

        }).join("");

}


// ==========================================
// JavaScript Analysis Renderer
// ==========================================

function renderJSAnalysis(jsData) {

    if (!jsData) {

        totalJS.innerText = "-";

        if (minifiedJS) minifiedJS.innerText = "-";

        if (nonMinifiedJS) nonMinifiedJS.innerText = "-";

        if (bodyJS) bodyJS.innerText = "-";

        if (notBottomJS) notBottomJS.innerText = "-";

        jsResults.innerHTML =
            `<div class="issue-item">
                JavaScript analysis data not available.
            </div>`;

        return;
    }


    if (totalJS) {
        totalJS.innerText = jsData.totalJS ?? 0;
    }

    const files =
        jsData.jsFiles || [];

    const validFiles = files.filter(file => !file.error);

    const minifiedCount = validFiles.filter(
        file => file.isMinified === true
    ).length;

    const nonMinifiedCount = validFiles.filter(
        file => file.isMinified === false
    ).length;

    const bodyCount = validFiles.filter(
        file => file.position === "body"
    ).length;

    const notBottomCount = validFiles.filter(
        file =>
            file.position === "body" &&
            file.isAtBottom === false
    ).length;


    if (minifiedJS) minifiedJS.innerText = minifiedCount;

    if (nonMinifiedJS) nonMinifiedJS.innerText = nonMinifiedCount;

    if (bodyJS) bodyJS.innerText = bodyCount;

    if (notBottomJS) notBottomJS.innerText = notBottomCount;


    if (files.length === 0) {

        jsResults.innerHTML =
            `<div class="success-message">
                No JavaScript files found.
            </div>`;

        return;
    }


    jsResults.innerHTML =
        files.map(file => {

            if (file.error) {

                return `
                    <div class="analysis-item error-item">

                        <div class="file-url">
                            ${escapeHTML(file.url)}
                        </div>

                        <div class="file-status error">
                            ✗ Download failed
                        </div>

                    </div>
                `;

            }


            const minified =
                file.isMinified;


            let positionHTML = "";

            if (file.position === "head") {

                positionHTML = `
                    <span class="status info">
                        HEAD
                    </span>
                `;

            } else {

                positionHTML = `
                    <span class="status info">
                        BODY
                    </span>
                `;

            }


            let bottomHTML = "";


            if (file.position === "body") {

                if (file.isAtBottom === true) {

                    bottomHTML = `
                        <span class="status success">
                            ✓ Bottom
                        </span>
                    `;

                } else {

                    bottomHTML = `
                        <span class="status warning">
                            ⚠ Not Bottom
                        </span>
                    `;

                }

            } else {

                bottomHTML = `
                    <span class="status neutral">
                        N/A
                    </span>
                `;

            }


            let minifiedHTML = "";


            if (minified) {

                minifiedHTML = `
                    <span class="status success">
                        ✓ Minified
                    </span>
                `;

            } else {

                minifiedHTML = `
                    <span class="status warning">
                        ⚠ Not Minified
                    </span>
                `;

            }


            return `
                <div class="analysis-item">

                    <div class="file-url">
                        ${escapeHTML(file.url)}
                    </div>

                    <div class="file-status">

                        ${positionHTML}

                        ${bottomHTML}

                        ${minifiedHTML}

                    </div>

                </div>
            `;

        }).join("");

}


// ==========================================
// Escape HTML
// ==========================================

function escapeHTML(value) {

    return String(value)

        .replace(/&/g, "&amp;")

        .replace(/</g, "&lt;")

        .replace(/>/g, "&gt;")

        .replace(/"/g, "&quot;")

        .replace(/'/g, "&#039;");

}
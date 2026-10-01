const axios = require("axios");

async function analyzeCSS(page) {

    const cssFiles = await page.$$eval(
        'link[rel="stylesheet"]',
        links => links.map(link => link.href)
    );

    const results = [];

    for (const cssUrl of cssFiles) {

        try {

            const response = await axios.get(cssUrl);

            const content = response.data;

            const totalLines = content.split("\n").length;

            const whitespaceCount = (content.match(/\s/g) || []).length;

            const averageLineLength = Math.round(content.length / totalLines);

            const whitespaceRatio = whitespaceCount / content.length;

            const commentCount = 
                (content.match(/\/\*[\s\S]*?\*\//g) || []).length;
            const indentationCount =
                (content.match(/\n\s{2,}/g) || []).length;
            const multipleSpaces =
                (content.match(/ {2,}/g) || []).length;
            const emptyLines =
                (content.match(/^\s*$/gm) || []).length;

            const isMinified =
                averageLineLength > 200 &&
                whitespaceRatio < 0.08 &&
                commentCount === 0 &&
                indentationCount === 0 &&
                multipleSpaces === 0 &&
                emptyLines === 0;

                
            const isLargeCSS = content.length > 250 * 1024;

            results.push({

                url: cssUrl,

                size: content.length,

                totalLines,

                averageLineLength,

                whitespaceRatio: Number(
                    (whitespaceRatio * 100).toFixed(2)
                ),

                commentCount,

                isMinified,

                isLargeCSS

            });

        } catch (error) {

            results.push({

                url: cssUrl,

                error: true

            });

        }

    }

    const minifiedCSSCount = results.filter(
        file => file.isMinified
    ).length;

    const nonMinifiedCSSCount = results.filter(
        file => !file.isMinified && !file.error
    ).length;

    const largeCSSCount = results.filter(
        file => file.isLargeCSS
    ).length;

    return {

        totalCSS: cssFiles.length,

        cssFiles: results

    };

}

module.exports = {
    analyzeCSS
};
async function analyzeJS(page) {

    const jsFiles = await page.$$eval(
        'script[src]',
        scripts => scripts.map(script => {

            const bodyScripts = Array.from(
                document.querySelectorAll("body script[src]")
            );

            const bodyIndex = bodyScripts.indexOf(script);

            return {
                url: script.src,

                position: script.closest("head")
                    ? "head"
                    : "body",

                isAtBottom:
                    script.closest("body") &&
                    bodyIndex === bodyScripts.length - 1
            };

        })
    );


    const results = [];


    for (const jsFile of jsFiles) {

        try {

            // 10 second timeout for each JS file
            const controller = new AbortController();

            const timeout = setTimeout(() => {
                controller.abort();
            }, 10000);


            const response = await fetch(jsFile.url, {
                signal: controller.signal
            });


            clearTimeout(timeout);


            if (!response.ok) {

                results.push({
                    url: jsFile.url,
                    position: jsFile.position,
                    isAtBottom: jsFile.isAtBottom,
                    isMinified: false,
                    error: true
                });

                continue;
            }


            const content = await response.text();


            const totalLines =
                content.split("\n").length;


            const whitespaceCount =
                (content.match(/\s/g) || []).length;


            const whitespaceRatio =
                content.length === 0
                    ? 0
                    : whitespaceCount / content.length;


            const averageLineLength =
                totalLines === 0
                    ? 0
                    : Math.round(
                        content.length / totalLines
                    );


            const indentationCount =
                (content.match(/\n\s{2,}/g) || []).length;


            const emptyLines =
                (content.match(/^\s*$/gm) || []).length;


            const isMinified =
                averageLineLength > 200 &&
                whitespaceRatio < 0.08 &&
                indentationCount === 0 &&
                emptyLines === 0;


            results.push({

                url: jsFile.url,

                position: jsFile.position,

                isAtBottom: jsFile.isAtBottom,

                isMinified: isMinified,

                error: false

            });


        } catch (error) {

            results.push({

                url: jsFile.url,

                position: jsFile.position,

                isAtBottom: jsFile.isAtBottom,

                isMinified: false,

                error: true

            });

        }

    }


    return {

        totalJS: jsFiles.length,

        jsFiles: results

    };

}


module.exports = {
    analyzeJS
};
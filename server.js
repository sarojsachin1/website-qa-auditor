const { runAudit } = require("./ui/auditor/auditor");
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Serve static frontend assets
app.use(express.static(path.join(__dirname, "ui")));

app.post("/audit", async (req, res) => {
    const url = req.body && req.body.url ? req.body.url.trim() : null;

    if (!url) {
        return res.status(400).json({
            success: false,
            message: "A valid URL is required."
        });
    }

    console.log("Received URL:", url);

    try {
        const result = await runAudit(url);
        res.json(result);
        console.log("Audit completed successfully for:", url);
    } catch (error) {
        console.error("Audit error:", error.message);
        res.status(500).json({
            success: false,
            message: error.message || "Failed to audit website."
        });
    }
});

app.listen(PORT, () => {
    console.log(`Server Running : http://localhost:${PORT}`);
});
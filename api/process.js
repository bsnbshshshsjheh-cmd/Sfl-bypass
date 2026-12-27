
const express = require("express");
const app = express();

app.use(express.json({ limit: "10kb" }));

app.post("/api/process", async (req, res) => {
  try {
    const url = req.body?.url;
    const key = process.env.RUANGAPI_KEY;

    if (!key) {
      return res.status(500).json({
        success: false,
        message: "RUANGAPI_KEY belum dipasang di Vercel."
      });
    }

    if (typeof url !== "string" || !url.trim()) {
      return res.status(400).json({
        success: false,
        message: "URL wajib diisi."
      });
    }

    let parsed;

    try {
      parsed = new URL(url.trim());
    } catch {
      return res.status(400).json({
        success: false,
        message: "Format URL tidak valid."
      });
    }

    if (
      parsed.protocol !== "https:" ||
      !["sfl.gl", "www.sfl.gl",
        "safelinku.com", "www.safelinku.com",
        "linku.to", "lokerwfh.net"
      ].includes(parsed.hostname.toLowerCase()) ||
      parsed.username || parsed.password || parsed.port
    ) {
      return res.status(400).json({
        success: false,
        message: "Domain tidak didukung."
      });
    }

    const endpoint = new URL(
      "https://api.ruangapi.id/v1/bypass-tools:safelinku/resolve"
    );

    endpoint.searchParams.set("url", parsed.href);

    const response = await fetch(endpoint, {
      method: "GET",
      headers: {
        "x-api-key": key,
        "Accept": "application/json"
      },
      signal: AbortSignal.timeout(30000)
    });

    const raw = await response.text();

    let data;

    try {
      data = JSON.parse(raw);
    } catch {
      data = {};
    }

    console.log("RUANGAPI STATUS:", response.status);
    console.log("RUANGAPI RESPONSE:", JSON.stringify(data));

    if (!response.ok || data.status !== "success") {
      return res.status(502).json({
        success: false,
        message:
          data.message ||
          data.error ||
          `RuangAPI HTTP ${response.status}`,
        providerStatus: response.status,
        providerCode: data.code || null
      });
    }

    const finalUrl = data.content?.finalUrl;

    if (typeof finalUrl !== "string") {
      return res.status(502).json({
        success: false,
        message: "Respons API tidak memiliki content.finalUrl."
      });
    }

    let destination = new URL(finalUrl);

    if (!["https:", "http:"].includes(destination.protocol)) {
      return res.status(502).json({
        success: false,
        message: "URL tujuan tidak valid."
      });
    }

    return res.json({
      success: true,
      message: "Pemrosesan berhasil!",
      destination: destination.href
    });

  } catch (error) {
    console.error("SERVER ERROR:", error.message);

    return res.status(500).json({
      success: false,
      message: error.name === "TimeoutError"
        ? "RuangAPI mengalami timeout."
        : "Kesalahan server: " + error.message
    });
  }
});

module.exports = app;

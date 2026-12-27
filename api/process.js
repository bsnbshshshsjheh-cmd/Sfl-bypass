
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
        message: "RUANGAPI_KEY belum dipasang."
      });
    }

    if (typeof url !== "string" || !url.trim()) {
      return res.status(400).json({
        success: false,
        message: "URL wajib diisi."
      });
    }

    const input = new URL(url.trim());

    if (
      input.protocol !== "https:" ||
      !["sfl.gl", "www.sfl.gl",
        "safelinku.com", "www.safelinku.com",
        "safefileku.com", "www.safefileku.com",
        "linku.to", "lokerwfh.net"
      ].includes(input.hostname.toLowerCase()) ||
      input.username || input.password || input.port
    ) {
      return res.status(400).json({
        success: false,
        message: "Domain tidak dikenali."
      });
    }

    const endpoint = new URL(
      "https://api.ruangapi.id/v1/bypass-tools:safelinku/resolve"
    );

    endpoint.searchParams.set("url", input.href);

    const response = await fetch(endpoint, {
      method: "GET",
      headers: {
        "x-api-key": key,
        "Accept": "application/json"
      },
      signal: AbortSignal.timeout(30000)
    });

    const data = await response.json();

    if (!response.ok || data.status !== "success") {
      return res.status(502).json({
        success: false,
        message: data.message || "API gagal memproses URL."
      });
    }

    const finalUrl = data.content?.finalUrl;

    if (typeof finalUrl !== "string") {
      return res.status(502).json({
        success: false,
        message: "URL tujuan tidak ditemukan dalam respons API."
      });
    }

    const destination = new URL(finalUrl);

    if (!["http:", "https:"].includes(destination.protocol)) {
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
    console.error("PROCESS ERROR:", error.message);

    return res.status(500).json({
      success: false,
      message: "Kesalahan server: " + error.message
    });
  }
});

module.exports = app;

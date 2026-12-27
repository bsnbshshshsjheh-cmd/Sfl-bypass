
const express = require("express");
const app = express();

app.use(express.json({ limit: "10kb" }));

const ALLOWED_HOSTS = [
  "safefileku.com",
  "www.safefileku.com",
  "sfl.gl",
  "www.sfl.gl"
];

app.post("/api/process", (req, res) => {
  try {
    const { url } = req.body || {};

    if (!url || typeof url !== "string") {
      return res.status(400).json({
        success: false,
        message: "Masukkan URL terlebih dahulu."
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
      !ALLOWED_HOSTS.includes(parsed.hostname.toLowerCase()) ||
      parsed.username ||
      parsed.password ||
      parsed.port ||
      parsed.pathname === "/"
    ) {
      return res.status(400).json({
        success: false,
        message: "Link SafeFileKu tidak valid."
      });
    }

    return res.json({
      success: true,
      message: "Link SFL berhasil dikenali!",
      originalUrl: parsed.href,
      destination: null,
      integration: "pending",
      note: "Link berhasil divalidasi. Pengambilan link tujuan membutuhkan integrasi resmi SafeFileKu."
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error."
    });
  }
});

module.exports = app;

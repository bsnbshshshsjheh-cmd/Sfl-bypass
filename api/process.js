
const express = require("express");

const app = express();

app.use(express.json({ limit: "10kb" }));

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

      // Mendukung Google redirect yang menunjuk
      // langsung ke domain SafeFileKu.
      if (
        parsed.hostname === "www.google.com" &&
        parsed.pathname === "/url"
      ) {
        const target = parsed.searchParams.get("url");

        if (!target) throw new Error("Invalid redirect");

        parsed = new URL(target);
      }
    } catch {
      return res.status(400).json({
        success: false,
        message: "Format URL tidak valid."
      });
    }

    const host = parsed.hostname.toLowerCase();

    if (
      !["safefileku.com", "www.safefileku.com"].includes(host) ||
      parsed.protocol !== "https:" ||
      parsed.username ||
      parsed.password ||
      parsed.port
    ) {
      return res.status(400).json({
        success: false,
        message: "URL bukan link SafeFileKu yang valid."
      });
    }

    if (parsed.pathname === "/" || parsed.pathname === "") {
      return res.status(400).json({
        success: false,
        message: "Masukkan link file SafeFileKu, bukan halaman utama."
      });
    }

    return res.json({
      success: true,
      message: "URL SafeFileKu berhasil divalidasi.",
      originalUrl: parsed.href,
      destination: null,
      integration: "unavailable",
      note: "Pengambilan URL tujuan otomatis memerlukan integrasi resmi SafeFileKu."
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan server."
    });
  }
});

module.exports = app;

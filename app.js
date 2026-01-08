const express = require("express");
const multer = require("multer");
const axios = require("axios");
const FormData = require("form-data");
const dotenv = require("dotenv");

dotenv.config();

const app = express();
const upload = multer({
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB
});

const API_URL = "https://my-api.plantnet.org/v2/identify/all";

app.post("/identify", upload.array("images", 5), async (req, res) => {
  console.log("test");
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: "No images uploaded" });
    }

    const form = new FormData();

    req.files.forEach((file) => {
      form.append("images", file.buffer, {
        filename: file.originalname,
        contentType: file.mimetype,
      });

      // optional:
      // form.append("organs", "auto");
    });

    const response = await axios.post(
      `${API_URL}?api-key=${process.env.PLANTNET_API_KEY}`,
      form,
      {
        headers: {
          ...form.getHeaders(),
        },
        maxBodyLength: Infinity,
        maxContentLength: Infinity,
      }
    );

    res.json(response.data);
  } catch (err) {
    console.error("Error identify:", err.response?.data || err.message);

    res.status(err.response?.status || 500).json({
      error: err.response?.data || "Internal Server Error",
    });
  }
});

app.listen(4500, () => {
  console.log("Server jalan di http://localhost:4500");
});

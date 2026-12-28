const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.static("public"));

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    app: "منبر الأثير",
    message: "الخادم يعمل بنجاح"
  });
});

app.post("/api/chat", async (req, res) => {
  try {
    const message = req.body.message;

    if (!message) {
      return res.status(400).json({
        error: "اكتب رسالتك أولاً"
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        error: "مفتاح الذكاء الاصطناعي غير مضاف بعد"
      });
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" +
      process.env.GEMINI_API_KEY,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: message }]
          }]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || "تعذر الاتصال بالذكاء الاصطناعي"
      });
    }

    const answer =
      data.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("") || "لم يصل رد";

    res.json({ answer });

  } catch (error) {
    res.status(500).json({
      error: "حدث خطأ في الخادم"
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("Minbar Alatheer running on port " + PORT);
});

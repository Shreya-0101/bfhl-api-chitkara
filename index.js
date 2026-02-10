const express = require("express");
const axios = require("axios");
require("dotenv").config();

const app = express();
app.use(express.json());

const EMAIL = process.env.OFFICIAL_EMAIL;

function fibonacci(n) {
  const result = [];
  let a = 0, b = 1;

  for (let i = 0; i < n; i++) {
    result.push(a);
    [a, b] = [b, a + b];
  }

  return result;
}

function isPrime(num) {
  if (num < 2) return false;
  for (let i = 2; i * i <= num; i++) {
    if (num % i === 0) return false;
  }
  return true;
}

function gcd(a, b) {
  return b === 0 ? a : gcd(b, a % b);
}

function lcm(arr) {
  return arr.reduce((a, b) => (a * b) / gcd(a, b));
}

function hcf(arr) {
  return arr.reduce((a, b) => gcd(a, b));
}


app.post("/bfhl", async (req, res) => {
  try {
    const body = req.body;
    const keys = Object.keys(body);

    if (keys.length !== 1) {
      return res.status(400).json({
        is_success: false,
        official_email: EMAIL
      });
    }

    const key = keys[0];
    let data;

    switch (key) {

      case "fibonacci":
        if (!Number.isInteger(body.fibonacci) || body.fibonacci < 0)
          throw "Invalid Fibonacci input";
        data = fibonacci(body.fibonacci);
        break;

      case "prime":
        if (!Array.isArray(body.prime))
          throw "Invalid Prime input";
        data = body.prime.filter(isPrime);
        break;

      case "lcm":
        if (!Array.isArray(body.lcm) || body.lcm.length === 0)
          throw "Invalid LCM input";
        data = lcm(body.lcm);
        break;

      case "hcf":
        if (!Array.isArray(body.hcf) || body.hcf.length === 0)
          throw "Invalid HCF input";
        data = hcf(body.hcf);
        break;

      case "AI":
        if (typeof body.AI !== "string")
          throw "Invalid AI input";

        let aiWord = "Unknown"; 

        try {
          const aiResponse = await axios.post(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent",
            {
              contents: [
                {
                  role: "user",
                  parts: [{ text: body.AI }]
                }
              ]
            },
            {
              headers: {
                "Content-Type": "application/json",
                "x-goog-api-key": process.env.GEMINI_API_KEY
              }
            }
          );

          const text =
            aiResponse.data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

          aiWord = text
            .trim()
            .split(/\s+/)[0]
            .replace(/[^\w]/g, "") || "Unknown";

        } catch (err) {
          console.log("Gemini failed, using fallback");
        }

        data = aiWord;
        break;

      default:
        throw "Invalid key";
    }

    return res.status(200).json({
      is_success: true,
      official_email: EMAIL,
      data
    });

  } catch (err) {
    return res.status(400).json({
      is_success: false,
      official_email: EMAIL
    });
  }
});

app.get("/health", (req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: EMAIL
  });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

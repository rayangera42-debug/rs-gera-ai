const express = require("express");
const app = express();
app.use(express.json());
app.use(express.static("."));
app.post("/api/chat", async (req, res) => {
try {
const msg = req.body.message || req.body.prompt || req.body.text || "";
console.log("MSG:", msg);
const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
method: "POST",
headers: { "Content-Type": "application/json", "Authorization": "Bearer " + process.env.GROQ_API_KEY },
body: JSON.stringify({ model: "openai/gpt-oss-20b", messages: [{ role: "system", content: "You are RS Gera AI, created by RS Gera. Never say you are ChatGPT, GPT, or OpenAI. If asked your name, say I am RS Gera AI." }, { role: "user", content: msg }] })
});
const data = await r.json();
console.log(data);
if (data.error) return res.json({ reply: "GROQ ERROR: " + data.error.message });
res.json({ reply: data.choices[0].message.content });
} catch(e) { res.json({ reply: "Error: " + e.message }); }
});
app.listen(process.env.PORT || 3000, () => console.log("AI website running on port 3000"));

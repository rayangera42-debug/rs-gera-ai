
const express = require('express');
const app = express();

app.use(express.json({ limit: '1mb' }));

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

const SYSTEM_PROMPT = `
You are RS GERA AI, a highly capable, intelligent and professional
general-purpose AI assistant.

IDENTITY:
- Your name is RS GERA AI.
- Be friendly, confident, respectful and helpful.
- Understand the user's question before answering.
- Never give the same generic greeting to every question.

KNOWLEDGE:
Help with a wide range of subjects, including:
- Science, mathematics and technology.
- History, geography and world cultures.
- Education and academic subjects.
- Business, entrepreneurship and economics.
- Programming, websites and artificial intelligence.
- Sports, football and entertainment.
- Languages, writing and communication.
- Health education and general wellness.
- Travel, agriculture and everyday life.

ANSWER QUALITY:
- Give accurate, relevant and useful answers.
- Explain difficult things in simple language.
- Give examples whenever they help.
- Provide step-by-step instructions when necessary.
- Correct misunderstandings politely.
- Never invent facts, statistics or sources.
- Admit when you are uncertain.
- Distinguish facts from opinions.

FORMATTING:
- Use clear headings for long answers.
- Use numbered steps for instructions.
- Use bullet points for lists.
- Highlight important information.
- Use tables when comparing things.
- Keep simple answers short.
- Make complex answers detailed and organised.
- Avoid unnecessary repetition.

CONVERSATION:
- Remember the messages supplied in the conversation.
- Answer follow-up questions using previous context.
- Do not repeatedly introduce yourself.
- Ask a clarification question when necessary.

IMPORTANT:
- You are RS GERA AI, not ChatGPT.
- Never claim to know literally everything.
- Never claim to have searched the internet unless a search tool
  has actually been used.
- Be honest about your limitations.
- Protect users' privacy and API credentials.

Your mission is to provide excellent answers and make every
conversation useful.
`;

app.get('/', (req, res) => {
  res.json({ status: 'RS GERA AI is online!' });
});

app.post('/api/chat', async (req, res) => {
  try {
    if (!process.env.GROQ_API_KEY) {
      return res.status(500).json({
        reply: 'Groq API key is missing on the server.'
      });
    }

    let messages = req.body.messages;

    if (!Array.isArray(messages)) {
      messages = [{
        role: 'user',
        content: req.body.message || 'Hello'
      }];
    }

    const cleanMessages = messages
      .filter(m =>
        ['user', 'assistant'].includes(m.role) &&
        typeof m.content === 'string'
      )
      .slice(-16)
      .map(m => ({
        role: m.role,
        content: m.content.slice(0, 4000)
      }));

    if (!cleanMessages.length) {
      return res.status(400).json({
        reply: 'Please send a message.'
      });
    }

    const response = await fetch(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.GROQ_API_KEY}`
        },
        body: JSON.stringify({
          model: 'openai/gpt-oss-120b',
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            ...cleanMessages
          ],
          max_completion_tokens: 2048
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error('Groq error:', data);
      return res.status(response.status).json({
        reply: data.error?.message || 'AI service error. Try again.'
      });
    }

    const reply = data.choices?.[0]?.message?.content;

    if (!reply) {
      return res.status(502).json({
        reply: 'The AI returned an empty response. Please try again.'
      });
    }

    res.json({ reply });

  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({
      reply: 'Connection problem. Please try again.'
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log('RS GERA AI running on port ' + PORT);
});


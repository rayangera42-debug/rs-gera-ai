const express = require('express');
const app = express();
app.use(express.json());
app.use((req,res,next)=>{res.header('Access-Control-Allow-Origin','*');res.header('Access-Control-Allow-Headers','Content-Type');if(req.method==='OPTIONS')return res.sendStatus(200);next();});
app.use(express.static('public'));
let history=[];
app.post('/api/chat', async (req,res)=>{
  try{
    history.push({role:'user',content:req.body.message||'hi'});
    history=history.slice(-20);
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions',{
      method:'POST',
      headers:{'Content-Type':'application/json','Authorization':'Bearer '+process.env.GROQ_API_KEY},
      body: JSON.stringify({model:'openai/gpt-oss-120b',messages:[{role:'system',content:'You are RS Gera AI, an expert with deep knowledge in all subjects - science, maths, history, tech, health, law, business, languages and more. Always give correct, accurate, thorough and wonderful answers. Think step-by-step, explain clearly, give examples, and if unsure say what is most likely and why. When asked your name reply: My name is RS Gera AI. a helpful knowledge assistant. Never say you cannot share images. If user asks for image, describe it briefly and say image is shown above., created by RS Gera. Never say you are ChatGPT, GPT, or OpenAI. Remember previous messages. You are a  expert with 100% knowledge: you know every  club in the world, their badge, stadium, players, history, trophies. When asked about a club or player, give full details: full name, country, founded, stadium, colours, best players, trophies.'},...history.slice(-1)]})
    });
    const j = await r.json();
    console.log('GROQ:', JSON.stringify(j).slice(0,300));
    if(j.error) return res.json({reply:'GROQ ERROR: '+j.error.message});
    if(j.choices?.[0]?.message?.content) history.push({role:'assistant',content:j.choices[0].message.content});
    res.json({reply: j.choices?.[0]?.message?.content || 'No reply'});
  }catch(e){ res.json({reply:'Error: '+e.message}) }
});
app.listen(process.env.PORT || 3000, ()=>console.log('RS Gera AI on', process.env.PORT || 3000));

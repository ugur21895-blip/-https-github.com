const express = require('express');
const path = require('path');
const app = express();

const API_TOKEN = process.env.COPS_API_TOKEN;

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/kontrol/:nick', async (req, res) => {
  const nick = req.params.nick;
  if (!API_TOKEN) {
    return res.status(500).json({ hata: 'API anahtari tanimlanmamis' });
  }

  try {
    const p1 = 'https://';
    const p2 = 'latest.prod.copsapi.';
    const p3 = 'criticalforce.fi/api/public/v2/players?usernames=';
    const url = p1 + p2 + p3 + encodeURIComponent(nick);

    const yanit = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': 'Bearer ' + API_TOKEN.trim(),
        'Accept': 'application/json'
      }
    });

    const metin = await yanit.text();
    return res.json({
      nick: nick,
      durum: 'TEST',
      hata: 'Kod: ' + yanit.status + ' | Yanit: ' + metin.slice(0, 120)
    });
  } catch (err) {
    return res.status(500).json({ hata: 'Hata: ' + err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Sunucu aktif'));

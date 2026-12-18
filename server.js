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

  const headers = {
    'Authorization': 'Bearer ' + API_TOKEN.trim(),
    'Accept': 'application/json'
  };

  const host = ['https://', 'latest.prod.copsapi.criticalforce.fi'].join('');
  const url = host + '/api/public/v2/players?usernames=' + encodeURIComponent(nick);

  try {
    const yanit = await fetch(url, { method: 'GET', headers });
    const metin = await yanit.text();

    // Critical Ops'un döndürdüğü gerçek kodu ve mesajı ekrana yazdırıyoruz
    return res.json({
      nick,
      durum: 'TEST',
      hata: `Kod: ${yanit.status} | Yanit: ${metin.slice(0, 120)}`
    });
  } catch (err) {
    res.status(500).json({ hata: 'Baglanti Hatasi: ' + err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Sunu

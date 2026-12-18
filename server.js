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
    const yanit = await fetch(`https://criticalforce.fi{encodeURIComponent(nick)}`, {
      headers: {
        'Authorization': `Bearer ${API_TOKEN}`,
        'Accept': 'application/json'
      }
    });

    const veri = await yanit.json();

    if (yanit.status === 404 || (veri.error && veri.error.code === 'user_not_found') || (Array.isArray(veri) && veri.length === 0)) {
      return res.json({ nick, durum: 'BOS' });
    }

    if (yanit.ok) {
      return res.json({ nick, durum: 'DOLU' });
    }

    return res.status(yanit.status).json({ hata: 'API yanit hatasi', detay: veri });
  } catch (err) {
    res.status(500).json({ hata: 'Sunucu baglanti hatasi' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Sunucu aktif'));

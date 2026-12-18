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
    return res.status(500).json({ hata: 'API anahtari Render icinde tanimlanmamis' });
  }

  try {
    const url = `https://criticalforce.fi{encodeURIComponent(nick)}`;
    const yanit = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${API_TOKEN.trim()}`,
        'Accept': 'application/json'
      }
    });

    const metin = await yanit.text();
    let veri = {};
    try {
      veri = JSON.parse(metin);
    } catch (e) {}

    // 404 veya boş dizi dönerse oyuncu bulunamadı = NICK BOŞTA
    if (yanit.status === 404 || (Array.isArray(veri) && veri.length === 0) || (veri.error && veri.error.code === 'user_not_found')) {
      return res.json({ nick, durum: 'BOS' });
    }

    // 200 OK ve oyuncu verisi döndüyse = NICK DOLU
    if (yanit.ok && Array.isArray(veri) && veri.length > 0) {
      return res.json({ nick, durum: 'DOLU' });
    }

    // Yetki veya limit hatası varsa ekrana açıkça yazdır
    return res.status(yanit.status).json({
      hata: `API Hatasi (${yanit.status}): ${veri.message || metin.slice(0, 60)}`
    });
  } catch (err) {
    res.status(500).json({ hata: `Baglanti Hatasi: ${err.message}` });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Sunucu aktif'));

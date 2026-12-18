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

  // Critical Ops Public API'nin resmi profil arama adresleri
  const adresler = [
    'https://criticalforce.fi' + encodeURIComponent(nick),
    'https://criticalforce.fi' + encodeURIComponent(nick),
    'https://criticalopsgame.com' + encodeURIComponent(nick)
  ];

  try {
    for (const url of adresler) {
      const yanit = await fetch(url, { method: 'GET', headers });
      const metin = await yanit.text();
      const kucuk = metin.toLowerCase();

      if (yanit.status === 401 || yanit.status === 403) {
        return res.status(yanit.status).json({ hata: 'API Anahtari Gecersiz (401/403)' });
      }
      if (yanit.status === 429) {
        return res.status(429).json({ hata: 'Dakika limiti doldu, 1 dk bekle' });
      }

      // Yanıtta oyuncu verisi (basicInfo, player_id, user_id vb.) varsa -> KESİN DOLU
      if (yanit.ok && (kucuk.includes('basicinfo') || kucuk.includes('player_id') || kucuk.includes('"id":'))) {
        return res.json({ nick, durum: 'DOLU' });
      }

      // 404 veya açıkça "user_not_found" döndüyse -> KESİN BOŞ
      if (yanit.status === 404 || kucuk.includes('user_not_found')) {
        return res.json({ nick, durum: 'BOS' });
      }
    }

    return res.status(500).json({ hata: 'API formati taninamadi' });
  } catch (err) {
    res.status(500).json({ hata: 'Baglanti Hatasi: ' + err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Sunucu aktif'));

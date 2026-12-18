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

  // URL'leri bozulmayacak şekilde parça birleştirmeyle oluşturuyoruz
  const host1 = ['https://', 'latest.prod.copsapi.criticalforce.fi'].join('');
  const host2 = ['https://', 'https://criticalopsgame.com'].join('');

  const adresler = [
    host1 + '/api/public/v2/players?usernames=' + encodeURIComponent(nick),
    host1 + '/api/public/v2/players?username=' + encodeURIComponent(nick),
    host2 + '/v1/user/profile?username=' + encodeURIComponent(nick)
  ];

  try {
    let sonYanitMetni = '';
    for (const url of adresler) {
      try {
        const yanit = await fetch(url, { method: 'GET', headers });
        const metin = await yanit.text();
        sonYanitMetni = metin;
        const kucuk = metin.toLowerCase();

        if (yanit.status === 401 || yanit.status === 403) {
          return res.status(yanit.status).json({ hata: 'API Anahtari Gecersiz (401/403)' });
        }
        if (yanit.status === 429) {
          return res.status(429).json({ hata: 'Dakika limiti doldu, 1 dk bekle' });
        }

        // Yanıtta oyuncu profili alanları geçiyorsa -> DOLU
        if (yanit.ok && (kucuk.includes('basicinfo') || kucuk.includes('player_id') || kucuk.includes('"id":'))) {
          return res.json({ nick, durum: 'DOLU' });
        }

        // 404 veya user_not_found döndüyse -> BOŞ
        if (yanit.status === 404 || kucuk.includes('user_not_found')) {
          return res.json({ nick, durum: 'BOS' });
        }
      } catch (e) {
        // Bir adres ulaşamazsa diğerini dener
      }
    }

    // Eğer hiçbiri kesin sonuç vermediyse gelen yanıtı özetle
    return res.status(500).json({ hata: 'API Yaniti: ' + (sonYanitMetni.slice(0, 50) || 'Erisim yok') });
  } catch (err) {
    res.status(500).json({ hata: 'Baglanti Hatasi: ' + err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Sunucu aktif'));

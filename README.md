# 3KUN — Qishki Ijodkorlar Tanlovi

3 kunlik ijodiy tanlov platformasi:
- **1-kun:** Ijodkorlar ro'yxatdan o'tadi, 10 000 so'm to'lov chekini Telegramdan yuboradi va o'z ijodiy ishini yuklaydi.
- **2-kun:** Yuklangan ijodlar ko'rib chiqiladi va saralanadi.
- **3-kun:** 1 nafar g'olib aniqlanadi va **200 000 so'm** yutuqqa ega bo'ladi.
- **Limit:** Jami 500 000 so'm yig'ilguncha (50 ta tasdiqlangan ishtirokchi).

## Mahalliy ishga tushirish

1. Kutubxonalarni o'rnatish:
   ```bash
   npm install
   ```
2. Ishlab chiqish rejimida (2 ta terminalda):
   ```bash
   npm run server
   npm run dev
   ```
3. Yoki production build bilan bitta serverda:
   ```bash
   npm run build
   npm start
   ```

## Railway'ga joylashtirish (Deploy)

Loyiha Railway uchun to'liq moslashtirilgan (`railway.json`, `engines.node >= 22.13.0`, `/api/health`).

1. Loyihani GitHub'ga yuklang va Railway'da **New Project -> Deploy from GitHub repo** qiling.
2. Railway **Variables** bo'limida quyidagi muhim o'zgaruvchilarni qo'shing:
   - `ADMIN_PASSWORD` — Admin panel paroli (albatta o'zgartiring!)
   - `JWT_SECRET` — Maxfiy kalit (istalgan uzun matn)
   - `CARD_NUMBER` — To'lov qabul qilinadigan karta raqami
   - `CARD_HOLDER` — Karta egasi ism-familiyasi
   - `TELEGRAM_ADMIN` — Chek qabul qiluvchi Telegram `@username`
   - `DATA_DIR` — `/app/data`
3. **Muhim (Volume):** Ma'lumotlar bazasi va yuklangan rasmlar qayta deployda o'chib ketmasligi uchun Railway'da **Volume** qo'shib, Mount Path ni `/app/data` qilib belgilang.

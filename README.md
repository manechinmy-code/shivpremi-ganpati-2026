# शिवप्रेमी मित्र गणेश मंडळ — Ganpati Mandal 2026 v2

या version मध्ये:
- Supabase Admin Login (email/password)
- Online PostgreSQL database
- जमा / खर्च
- Automatic receipt number
- UPI QR Code
- Monthly जमा-खर्च report
- Print/PDF report
- WhatsApp Cloud API server-side function
- RLS enabled database

## Setup

1. Supabase project तयार करा.
2. Authentication > Users मध्ये admin user तयार करा.
3. `supabase.sql` SQL Editor मध्ये run करा.
4. `config.js` मध्ये SUPABASE_URL आणि SUPABASE_ANON_KEY भरा.
5. `index.html`, `styles.css`, `app.js`, `config.js`, `logo.png` hosting वर upload करा.
6. WhatsApp automatic receipt साठी Supabase Edge Function deploy करा:
   `supabase/functions/send-receipt/index.ts`
7. Edge Function secrets मध्ये:
   - WHATSAPP_TOKEN
   - WHATSAPP_PHONE_NUMBER_ID
   - WHATSAPP_TEMPLATE_NAME
   - WHATSAPP_TEMPLATE_LANGUAGE
   भरा.
8. Meta WhatsApp Business मध्ये approved template तयार करा. Template body मध्ये 4 variables ठेवा:
   {{1}} receipt no
   {{2}} donor name
   {{3}} amount
   {{4}} date

## UPI
Admin dashboard > Settings मध्ये UPI ID टाका. QR आपोआप `upi://pay` format मध्ये तयार होईल.

## Security
Supabase `service_role` key किंवा WhatsApp token कधीही frontend `config.js` मध्ये ठेवू नका. ते फक्त server/Edge Function secrets मध्ये ठेवा.

## Important
ही package deployment-ready template आहे. वास्तविक online database आणि WhatsApp API चालण्यासाठी तुमच्या Supabase/Meta credentials ची configuration आवश्यक आहे.

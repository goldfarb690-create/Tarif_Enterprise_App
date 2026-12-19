# Tarif Enterprise ERP — Neon + Vercel Deploy Guide

এই প্রজেক্টটি **Neon PostgreSQL** এবং **Vercel Serverless Functions**-এর জন্য প্রস্তুত করা হয়েছে।

## ধাপ ১: Neon PostgreSQL ডাটাবেস তৈরি
1. [neon.tech](https://neon.tech)-এ লগইন করে একটি নতুন প্রজেক্ট তৈরি করুন (Region: `Singapore` বা কাছাকাছি যেকোনোটি)।
2. ড্যাশবোর্ড থেকে **SQL Editor** ওপেন করুন।
3. এই প্রজেক্টের `neon_schema.sql` ফাইলের সম্পূর্ণ কোড কপি করে পেস্ট করুন এবং **Run** বাটনে ক্লিক করুন। *(এতে ১০টি ERP টেবিল তৈরি হবে।)*
4. Neon **Dashboard → Connect** থেকে আপনার **Connection String** কপি করুন (`postgresql://...sslmode=require`)।

## ধাপ ২: GitHub-এ Sync করুন
Google AI Studio-র উপরের **GitHub** প্যানেলে গিয়ে আপনার রিপোজিটরি (`goldfarb690-create/Tarif_Enterprise_App`) **Sync** করে নিন যাতে নতুন ফাইলগুলো (`api/index.ts`, `vercel.json`, `neon_schema.sql`, আপডেটেড `src/db/index.ts`) GitHub-এ চলে যায়।

## ধাপ ৩: Vercel-এ Deploy করুন
1. [vercel.com](https://vercel.com)-এ লগইন করে **Add New → Project** ক্লিক করুন।
2. আপনার GitHub রিপোজিটরি `Tarif_Enterprise_App` সিলেক্ট করে **Import** করুন।
3. **Environment Variables** সেকশনে নিচের ভ্যারিয়েবলটি যোগ করুন:
   - `DATABASE_URL` = *(আপনার Neon Connection String)*
4. **Deploy** বাটনে ক্লিক করুন। *(বিল্ড ও রাউটিং `vercel.json` থেকে স্বয়ংক্রিয়ভাবে কনফিগার হবে।)*

## ধাপ ৪: Firebase Authorized Domain (Google Login চালু করতে)
Vercel-এ ডিপ্লয় হওয়ার পর আপনার লাইভ ডোমেইন পাবেন (যেমন: `tarif-enterprise-app.vercel.app`)।
Google Sign-In কাজ করার জন্য:
1. নিজস্ব একটি Firebase প্রজেক্ট খুলে **Authentication → Sign-in method → Google** চালু করুন।
2. **Authentication → Settings → Authorized domains → Add domain**-এ আপনার `*.vercel.app` ডোমেইনটি যোগ করুন।
3. Firebase **Project Settings → Your apps (Web)** থেকে পাওয়া মানগুলো Vercel-এর Environment Variables-এ যোগ করে **Redeploy** করুন:
   - `FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`

*(প্রথম যিনি Google দিয়ে লগইন করবেন, তিনি স্বয়ংক্রিয়ভাবে `ADMIN` রোল পাবেন।)*

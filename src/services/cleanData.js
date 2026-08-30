import { Telegraf } from "telegraf";
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const serviceAccount = require("./serviceAccountKey.json");

initializeApp({
  credential: cert(serviceAccount),
});

const db = getFirestore();

const BOT_TOKEN = "8911264991:AAFCfdZdZmZPsLx_oNpfsxC4bKqoeX2IdDA";
const bot = new Telegraf(BOT_TOKEN);

// Kanallar ro'yxati va ID/usernamelari
const MARKET_CHANNEL_ID = "@DataBaseForAvtoTek"; // Bozor postlari kanali
const AUCTION_CHANNEL_ID = "@AvtoTekAuksiyon"; // Auksion kanali
const INSTALLMENT_CHANNEL_ID = "@avtotekfornasiyasavdo"; // Nasiya savdo kanali (YANGI)

// Universal tozalash funksiyasi: kolleksiya nomi + tegishli Telegram kanalini oladi
async function cleanupCollection(collectionName, channelId) {
  console.log(`\n🧹 "${collectionName}" kolleksiyasini tozalash boshlandi...`);

  const snapshot = await db.collection(collectionName).get();

  if (snapshot.empty) {
    console.log(
      `ℹ️ "${collectionName}" ichida hech qanday ma'lumot topilmadi.`
    );
    return;
  }

  console.log(`📦 Jami topilgan e'lonlar soni: ${snapshot.size} ta`);

  for (const doc of snapshot.docs) {
    const data = doc.data();
    const messageId = data.messageId;

    // Telegram kanaldan postni o'chirish
    if (messageId && channelId) {
      try {
        await bot.telegram.deleteMessage(channelId, messageId);
        console.log(
          `🗑️ Telegram post o'chirildi (${collectionName}, Message ID: ${messageId})`
        );
      } catch (tgErr) {
        console.log(
          `⚠️ ${collectionName} posti ${messageId} o'chirilmadi (balki allaqachon o'chirilgan):`,
          tgErr.message
        );
      }
    }

    // Firestore'dan hujjatni o'chirish
    await db.collection(collectionName).doc(doc.id).delete();
    console.log(`✅ Firestore'dan o'chirildi (${collectionName}): ${doc.id}`);
  }

  console.log(`🎉 "${collectionName}" kolleksiyasi to'liq tozalandi!`);
}

async function cleanupAllData() {
  try {
    // 1. Bozor mashinalari
    await cleanupCollection("cars", MARKET_CHANNEL_ID);

    // 2. Auksion mashinalari
    await cleanupCollection("auctions", AUCTION_CHANNEL_ID);

    // 3. Nasiya savdo mashinalari (YANGI)
    await cleanupCollection("installment_cars", INSTALLMENT_CHANNEL_ID);

    console.log(
      "\n🎉🎉 Barcha (bozor + auksion + nasiya) test ma'lumotlari muvaffaqiyatli o'chirildi!"
    );
  } catch (error) {
    console.error("❌ O'chirishda xatolik yuz berdi:", error);
  } finally {
    process.exit();
  }
}

cleanupAllData();

//

//

// import { Telegraf } from "telegraf";
// import { initializeApp, cert } from "firebase-admin/app";
// import { getFirestore } from "firebase-admin/firestore";
// import { createRequire } from "module";

// const require = createRequire(import.meta.url);
// const serviceAccount = require("./serviceAccountKey.json");

// initializeApp({
//   credential: cert(serviceAccount),
// });

// const db = getFirestore();

// const BOT_TOKEN = "8911264991:AAFCfdZdZmZPsLx_oNpfsxC4bKqoeX2IdDA";
// const bot = new Telegraf(BOT_TOKEN);

// // Har ikkala kanal uchun ID/username
// const MARKET_CHANNEL_ID = "@DataBaseForAvtoTek"; // Bozor (cars) postlari kanali
// const AUCTION_CHANNEL_ID = "@AvtoTekAuksiyon"; // <-- O'zingizning auksion kanali username/ID sini yozing

// // Universal tozalash funksiyasi: kolleksiya nomi + tegishli Telegram kanalini oladi
// async function cleanupCollection(collectionName, channelId) {
//   console.log(`\n🧹 "${collectionName}" kolleksiyasini tozalash boshlandi...`);

//   const snapshot = await db.collection(collectionName).get();

//   if (snapshot.empty) {
//     console.log(
//       `ℹ️ "${collectionName}" ichida hech qanday ma'lumot topilmadi.`
//     );
//     return;
//   }

//   console.log(`📦 Jami topilgan e'lonlar soni: ${snapshot.size} ta`);

//   for (const doc of snapshot.docs) {
//     const data = doc.data();
//     const messageId = data.messageId;

//     // Telegram kanaldan postni o'chirish
//     if (messageId && channelId) {
//       try {
//         await bot.telegram.deleteMessage(channelId, messageId);
//         console.log(
//           `🗑️ Telegram post o'chirildi (${collectionName}, Message ID: ${messageId})`
//         );
//       } catch (tgErr) {
//         console.log(
//           `⚠️ ${collectionName} posti ${messageId} o'chirilmadi (balki allaqachon o'chirilgan):`,
//           tgErr.message
//         );
//       }
//     }

//     // Firestore'dan hujjatni o'chirish
//     await db.collection(collectionName).doc(doc.id).delete();
//     console.log(`✅ Firestore'dan o'chirildi (${collectionName}): ${doc.id}`);
//   }

//   console.log(`🎉 "${collectionName}" kolleksiyasi to'liq tozalandi!`);
// }

// async function cleanupAllData() {
//   try {
//     await cleanupCollection("cars", MARKET_CHANNEL_ID);
//     await cleanupCollection("auctions", AUCTION_CHANNEL_ID);

//     console.log(
//       "\n🎉🎉 Barcha (bozor + auksion) test ma'lumotlari muvaffaqiyatli o'chirildi!"
//     );
//   } catch (error) {
//     console.error("❌ O'chirishda xatolik yuz berdi:", error);
//   } finally {
//     process.exit();
//   }
// }

// cleanupAllData();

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

// Post matnini pars (tahlil) qilish funksiyasi
function parseCarPost(text, messageId) {
  if (!text) return null;

  const lines = text.split("\n");
  const data = {
    messageId: messageId,
    updatedAt: new Date(),
  };

  let isAuction = false;
  let isInstallment = false;
  let type = "market";

  const images = [];

  lines.forEach((line) => {
    const trimmedLine = line.trim();
    if (!trimmedLine) return;

    // Type ni aniqlash
    if (trimmedLine.toLowerCase().startsWith("type:")) {
      const typeValue = trimmedLine.split(":")[1].trim().toLowerCase();
      if (typeValue === "auction") {
        isAuction = true;
        type = "auction";
      } else if (typeValue === "installment") {
        isInstallment = true;
        type = "installment";
      } else {
        type = "market";
      }
    }

    if (trimmedLine.includes("🔥 AUKSION POSTI 🔥")) {
      isAuction = true;
      type = "auction";
    }

    if (trimmedLine.includes("🏦 NASIYA POSTI 🏦")) {
      isInstallment = true;
      type = "installment";
    }

    // Umumiy va Nasiya maydonlari
    if (trimmedLine.startsWith("ID:"))
      data.carId = trimmedLine.replace("ID:", "").trim();
    if (trimmedLine.startsWith("Holat:"))
      data.status = trimmedLine.replace("Holat:", "").trim();
    if (trimmedLine.startsWith("Nomi:"))
      data.name = trimmedLine.replace("Nomi:", "").trim();
    if (trimmedLine.startsWith("VIN:"))
      data.vin = trimmedLine.replace("VIN:", "").trim();

    // Narx va Nasiya hisob-kitoblari
    if (trimmedLine.startsWith("Narxi:"))
      data.price = Number(trimmedLine.replace(/[^0-9]/g, "")) || 0;
    if (trimmedLine.startsWith("Umumiy narx:"))
      data.totalPrice = Number(trimmedLine.replace(/[^0-9]/g, "")) || 0;
    if (trimmedLine.startsWith("Minimal boshlang'ich to'lov:"))
      data.minDownPayment = Number(trimmedLine.replace(/[^0-9]/g, "")) || 0;
    if (trimmedLine.startsWith("Yillik foiz:"))
      data.annualInterest = Number(trimmedLine.replace(/[^0-9]/g, "")) || 0;
    if (trimmedLine.startsWith("Minimal muddat:"))
      data.minPeriod = Number(trimmedLine.replace(/[^0-9]/g, "")) || 0;
    if (trimmedLine.startsWith("Maksimal muddat:"))
      data.maxPeriod = Number(trimmedLine.replace(/[^0-9]/g, "")) || 0;

    // Auksion maydonlari
    if (trimmedLine.startsWith("Boshlang'ich narx:")) {
      data.startingPrice = Number(trimmedLine.replace(/[^0-9]/g, "")) || 0;
      data.currentPrice = data.startingPrice;
    }
    if (trimmedLine.startsWith("Stavka qadami:"))
      data.bidStep = Number(trimmedLine.replace(/[^0-9]/g, "")) || 100;
    if (trimmedLine.startsWith("Tugash vaqti:"))
      data.endTime = trimmedLine.replace("Tugash vaqti:", "").trim();

    // Mashina xarakteristikalari
    if (trimmedLine.startsWith("Yili:"))
      data.year = trimmedLine.replace("Yili:", "").trim();
    if (trimmedLine.startsWith("Probeg:"))
      data.mileage = Number(trimmedLine.replace(/[^0-9]/g, "")) || 0;
    if (trimmedLine.startsWith("Korobka:"))
      data.gearbox = trimmedLine.replace("Korobka:", "").trim();
    if (trimmedLine.startsWith("Rangi:"))
      data.color = trimmedLine.replace("Rangi:", "").trim();
    if (trimmedLine.startsWith("Motor:"))
      data.engine = trimmedLine.replace("Motor:", "").trim();
    if (trimmedLine.startsWith("Yoqilgi:"))
      data.fuel = trimmedLine.replace("Yoqilgi:", "").trim();
    if (trimmedLine.startsWith("Joy:"))
      data.location = trimmedLine.replace("Joy:", "").trim();
    if (trimmedLine.startsWith("Sana:"))
      data.date = trimmedLine.replace("Sana:", "").trim();
    if (trimmedLine.startsWith("Instagram:"))
      data.instagram = trimmedLine.replace("Instagram:", "").trim();
    if (trimmedLine.startsWith("Youtube:"))
      data.youtube = trimmedLine.replace("Youtube:", "").trim();
    if (trimmedLine.startsWith("Tavsif:"))
      data.description = trimmedLine.replace("Tavsif:", "").trim();

    // Rasmlarni olish
    if (trimmedLine.match(/^Rasm\d+:/i)) {
      const urlMatches = trimmedLine.match(/https?:\/\/[^\s]+/);
      if (urlMatches && urlMatches[0]) {
        images.push(urlMatches[0]);
      }
    }
  });

  data.isAuction = isAuction;
  data.isInstallment = isInstallment;
  data.type = type;
  data.images = images;

  return data;
}

// BOT LISTENERI
bot.on(["message", "channel_post", "edited_channel_post"], async (ctx) => {
  try {
    const post = ctx.channelPost || ctx.editedChannelPost || ctx.message;
    const text = post.text || post.caption || "";

    const carData = parseCarPost(text, post.message_id);

    if (!carData) return;

    if (carData.isAuction) {
      await db
        .collection("auctions")
        .doc(`post_${post.message_id}`)
        .set(carData, { merge: true });
      console.log(`🔥 Auksion saqlandi: post_${post.message_id}`);
    } else if (carData.isInstallment) {
      await db
        .collection("installment_cars")
        .doc(`post_${post.message_id}`)
        .set(carData, { merge: true });
      console.log(`🏦 Nasiya mashina saqlandi: post_${post.message_id}`);
    } else {
      await db
        .collection("cars")
        .doc(`post_${post.message_id}`)
        .set(carData, { merge: true });
      console.log(`🚗 Oddiy mashina saqlandi: post_${post.message_id}`);
    }
  } catch (error) {
    console.error("❌ Firestore-ga yozishda xato:", error);
  }
});

// BOTNI ISHGA TUSHIRISH
bot.launch();
console.log("🤖 Bot ishga tushdi, postlarni kutmoqda...");

// Dastur to'xtaganda botni toza yopish
process.once("SIGINT", () => bot.stop("SIGINT"));
process.once("SIGTERM", () => bot.stop("SIGTERM"));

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

// // Post matnini pars (tahlil) qilish funksiyasi
// function parseCarPost(text, messageId) {
//   if (!text) return null;

//   const lines = text.split("\n");
//   const data = {
//     messageId: messageId,
//     updatedAt: new Date(),
//   };

//   let isAuction = false;
//   let type = "market";

//   const images = [];

//   lines.forEach((line) => {
//     const trimmedLine = line.trim();
//     if (!trimmedLine) return;

//     if (trimmedLine.toLowerCase().startsWith("type:")) {
//       const typeValue = trimmedLine.split(":")[1].trim().toLowerCase();
//       if (typeValue === "auction") {
//         isAuction = true;
//         type = "auction";
//       } else {
//         isAuction = false;
//         type = "market";
//       }
//     }

//     if (trimmedLine.includes("🔥 AUKSION POSTI 🔥")) {
//       isAuction = true;
//       type = "auction";
//     }

//     if (trimmedLine.startsWith("ID:"))
//       data.carId = trimmedLine.replace("ID:", "").trim();
//     if (trimmedLine.startsWith("Holat:"))
//       data.status = trimmedLine.replace("Holat:", "").trim();
//     if (trimmedLine.startsWith("Nomi:"))
//       data.name = trimmedLine.replace("Nomi:", "").trim();
//     if (trimmedLine.startsWith("VIN:"))
//       data.vin = trimmedLine.replace("VIN:", "").trim();
//     if (trimmedLine.startsWith("Narxi:"))
//       data.price = Number(trimmedLine.replace(/[^0-9]/g, "")) || 0;
//     if (trimmedLine.startsWith("Boshlang'ich narx:")) {
//       data.startingPrice = Number(trimmedLine.replace(/[^0-9]/g, "")) || 0;
//       data.currentPrice = data.startingPrice;
//     }
//     if (trimmedLine.startsWith("Stavka qadami:"))
//       data.bidStep = Number(trimmedLine.replace(/[^0-9]/g, "")) || 100;
//     if (trimmedLine.startsWith("Tugash vaqti:"))
//       data.endTime = trimmedLine.replace("Tugash vaqti:", "").trim();
//     if (trimmedLine.startsWith("Yili:"))
//       data.year = trimmedLine.replace("Yili:", "").trim();
//     if (trimmedLine.startsWith("Probeg:"))
//       // Faqat raqamni olamiz ("km" so'zi va bo'shliqlarni tashlab yuboramiz),
//       // Narxi kabi — aks holda CarCard'da Number() NaN qaytaradi
//       data.mileage = Number(trimmedLine.replace(/[^0-9]/g, "")) || 0;
//     if (trimmedLine.startsWith("Korobka:"))
//       data.gearbox = trimmedLine.replace("Korobka:", "").trim();
//     if (trimmedLine.startsWith("Rangi:"))
//       data.color = trimmedLine.replace("Rangi:", "").trim();
//     if (trimmedLine.startsWith("Motor:"))
//       data.engine = trimmedLine.replace("Motor:", "").trim();
//     if (trimmedLine.startsWith("Yoqilgi:"))
//       data.fuel = trimmedLine.replace("Yoqilgi:", "").trim();
//     if (trimmedLine.startsWith("Joy:"))
//       data.location = trimmedLine.replace("Joy:", "").trim();
//     // "Sana:" ni ham o'qiymiz — Home.jsx dagi "bugun/kecha" filtri
//     // (parseListingDate) aynan shu maydonga (car.date) qaraydi,
//     // format Hub'dan kelgan "DD.MM.YYYY" bilan bir xil bo'lishi kerak
//     if (trimmedLine.startsWith("Sana:"))
//       data.date = trimmedLine.replace("Sana:", "").trim();
//     if (trimmedLine.startsWith("Instagram:"))
//       data.instagram = trimmedLine.replace("Instagram:", "").trim();
//     if (trimmedLine.startsWith("Youtube:"))
//       data.youtube = trimmedLine.replace("Youtube:", "").trim();
//     if (trimmedLine.startsWith("Tavsif:"))
//       data.description = trimmedLine.replace("Tavsif:", "").trim();

//     if (trimmedLine.match(/^Rasm\d+:/i)) {
//       const urlMatches = trimmedLine.match(/https?:\/\/[^\s]+/);
//       if (urlMatches && urlMatches[0]) {
//         images.push(urlMatches[0]);
//       }
//     }
//   });

//   data.isAuction = isAuction;
//   data.type = type;
//   data.images = images;

//   return data;
// }

// // BOT LISTENERI
// bot.on(["message", "channel_post", "edited_channel_post"], async (ctx) => {
//   try {
//     const post = ctx.channelPost || ctx.editedChannelPost || ctx.message;
//     const text = post.text || post.caption || "";

//     const carData = parseCarPost(text, post.message_id);

//     if (!carData) return;

//     if (carData.isAuction) {
//       await db
//         .collection("auctions")
//         .doc(`post_${post.message_id}`)
//         .set(carData, { merge: true });
//       console.log(`🔥 Auksion saqlandi: post_${post.message_id}`);
//     } else {
//       await db
//         .collection("cars")
//         .doc(`post_${post.message_id}`)
//         .set(carData, { merge: true });
//       console.log(`🚗 Oddiy mashina saqlandi: post_${post.message_id}`);
//     }
//   } catch (error) {
//     console.error("❌ Firestore-ga yozishda xato:", error);
//   }
// });

// // BOTNI ISHGA TUSHIRISH — aynan shu qator yo'q bo'lsa,
// // yuqoridagi bot.on() hech qachon chaqirilmaydi, chunki bot Telegram bilan bog'lanmagan bo'ladi
// bot.launch();
// console.log("🤖 Bot ishga tushdi, postlarni kutmoqda...");

// // Dastur to'xtaganda botni toza yopish
// process.once("SIGINT", () => bot.stop("SIGINT"));
// process.once("SIGTERM", () => bot.stop("SIGTERM"));

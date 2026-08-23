// Post matnini pars (tahlil) qilish funksiyasi
function parseCarPost(text, messageId) {
  if (!text) return null;

  const lines = text.split("\n");
  const data = {
    messageId: messageId,
    updatedAt: new Date(),
  };

  let isAuction = false;
  let type = "market";

  // WebP rasmlar ro'yxati uchun
  const images = [];

  lines.forEach((line) => {
    const trimmedLine = line.trim();
    if (!trimmedLine) return;

    // 1. TYPE VA AUKSION BAYROGINI ANIQLASH
    if (trimmedLine.toLowerCase().startsWith("type:")) {
      const typeValue = trimmedLine.split(":")[1].trim().toLowerCase();
      if (typeValue === "auction") {
        isAuction = true;
        type = "auction";
      } else {
        isAuction = false;
        type = "market";
      }
    }

    // 🔥 Auksion sarlavhasi bo'yicha ham qo'shimcha mantiq
    if (trimmedLine.includes("🔥 AUKSION POSTI 🔥")) {
      isAuction = true;
      type = "auction";
    }

    // 2. QIOMATLARNI O'QISH
    if (trimmedLine.startsWith("ID:"))
      data.carId = trimmedLine.replace("ID:", "").trim();
    if (trimmedLine.startsWith("Holat:"))
      data.status = trimmedLine.replace("Holat:", "").trim();
    if (trimmedLine.startsWith("Nomi:"))
      data.name = trimmedLine.replace("Nomi:", "").trim();
    if (trimmedLine.startsWith("VIN:"))
      data.vin = trimmedLine.replace("VIN:", "").trim();
    if (trimmedLine.startsWith("Narxi:"))
      data.price = Number(trimmedLine.replace(/[^0-9]/g, "")) || 0;
    if (trimmedLine.startsWith("Boshlang'ich narx:")) {
      data.startingPrice = Number(trimmedLine.replace(/[^0-9]/g, "")) || 0;
      data.currentPrice = data.startingPrice; // Auksion boshlang'ich narxi
    }
    if (trimmedLine.startsWith("Stavka qadami:"))
      data.bidStep = Number(trimmedLine.replace(/[^0-9]/g, "")) || 100;
    if (trimmedLine.startsWith("Tugash vaqti:"))
      data.endTime = trimmedLine.replace("Tugash vaqti:", "").trim();
    if (trimmedLine.startsWith("Yili:"))
      data.year = trimmedLine.replace("Yili:", "").trim();
    if (trimmedLine.startsWith("Probeg:"))
      data.mileage = trimmedLine.replace("Probeg:", "").trim();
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
    if (trimmedLine.startsWith("Instagram:"))
      data.instagram = trimmedLine.replace("Instagram:", "").trim();
    if (trimmedLine.startsWith("Youtube:"))
      data.youtube = trimmedLine.replace("Youtube:", "").trim();
    if (trimmedLine.startsWith("Tavsif:"))
      data.description = trimmedLine.replace("Tavsif:", "").trim();

    // 3. RASMLARNI YI'G'ISH (ImgBB WebP URL lar)
    if (trimmedLine.match(/^Rasm\d+:/i)) {
      const urlMatches = trimmedLine.match(/https?:\/\/[^\s]+/);
      if (urlMatches && urlMatches[0]) {
        images.push(urlMatches[0]);
      }
    }
  });

  data.isAuction = isAuction;
  data.type = type;
  data.images = images;

  return data;
}

// BOT LISTENERINGIZ (BOT EVENT HANDLER)
bot.on(["message", "channel_post", "edited_channel_post"], async (ctx) => {
  try {
    const post = ctx.channelPost || ctx.editedChannelPost || ctx.message;
    const text = post.text || post.caption || "";

    const carData = parseCarPost(text, post.message_id);

    if (!carData) return;

    // AGAR AUKSION BO'LSA - Faqat auctions kolleksiyasiga yozadi
    if (carData.isAuction) {
      await db
        .collection("auctions")
        .doc(`post_${post.message_id}`)
        .set(carData, { merge: true });
      console.log(`🔥 Auksion saqlandi: post_${post.message_id}`);
    }
    // ODDIY MASHINA BO'LSA - Faqat cars kolleksiyasiga yozadi
    else {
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

import axios from "axios";

const BOT_TOKEN = "8911264991:AAFCfdZdZmZPsLx_oNpfsxC4bKqoeX2IdDA";
const CHANNEL_ID = "@AvtoTekAuksiyon";
const MINI_APP_URL = "https://t.me/Avtotekuzbot/app"; // Telegram botingiz Mini App linki

// Kanalga yangi auksion xabarini yuborish
export const postAuctionToChannel = async (auction) => {
  const { title, startingPrice, bidStep, endTime, images } = auction;

  const caption = `🔥 **YANGI AUKSION BOSHLANDI!**

🚗 **Mashina:** ${title}
💰 **Boshlang'ich narx:** $${startingPrice?.toLocaleString()}
📈 **Stavka adad (qadam):** $${bidStep}
⏳ **Tugash vaqti:** ${new Date(endTime).toLocaleString()}

👇 **Auksionda qatnashish va stavka berish uchun quyidagi tugmani bosing:**`;

  const inlineKeyboard = {
    inline_keyboard: [
      [
        {
          text: "🔨 Auksionda Qatnashish",
          url: MINI_APP_URL,
        },
      ],
    ],
  };

  try {
    const imageUrl = images && images.length > 0 ? images[0] : null;

    if (imageUrl) {
      // Rasmli xabar yuborish
      await axios.post(`https://api.telegram.org/bot${BOT_TOKEN}/sendPhoto`, {
        chat_id: CHANNEL_ID,
        photo: imageUrl,
        caption: caption,
        parse_mode: "Markdown",
        reply_markup: inlineKeyboard,
      });
    } else {
      // Oddiy matnli xabar
      await axios.post(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
        chat_id: CHANNEL_ID,
        text: caption,
        parse_mode: "Markdown",
        reply_markup: inlineKeyboard,
      });
    }
  } catch (error) {
    console.error("Telegram kanalga yuborishda xatolik:", error);
  }
};

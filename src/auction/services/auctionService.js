import { db } from "./firebase";
import {
  doc,
  updateDoc,
  arrayUnion,
  increment,
  getDoc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";

// 1. Foydalanuvchiga Auksion uchun ruxsat berish (Admin Approval)
export const approveUserForAuction = async (telegramId, userData = {}) => {
  if (!telegramId) throw new Error("Telegram ID kiritilmadi!");

  try {
    const userRef = doc(db, "auction_users", String(telegramId));
    await setDoc(
      userRef,
      {
        telegramId: String(telegramId),
        name:
          userData.first_name ||
          userData.name ||
          userData.username ||
          "Foydalanuvchi",
        username: userData.username || "",
        isApproved: true,
        approvedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return true;
  } catch (error) {
    console.error("Foydalanuvchiga ruxsat berishda xatolik:", error);
    throw error;
  }
};

// 2. Foydalanuvchining auksion ruxsati bor-yo'qligini tekshirish
export const checkUserApproval = async (telegramId) => {
  if (!telegramId) return false;
  try {
    const userRef = doc(db, "auction_users", String(telegramId));
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
      return userSnap.data().isApproved === true;
    }
    return false;
  } catch (error) {
    console.error("Ruxsatni tekshirishda xatolik:", error);
    return false;
  }
};

// 3. Stavka urish (Realtime Bid) - Ixtiyoriy (amount) va Qadamba-qadam (bidStep) turlariga moslashuvchan
export const placeBid = async ({
  auctionId,
  user,
  amount,
  currentPrice,
  bidStep,
}) => {
  if (!auctionId) throw new Error("Auksion ID si ko'rsatilmadi!");

  try {
    const auctionRef = doc(db, "auctions", auctionId);

    // Agar tayyor amount berilgan bo'lsa o'shani, aks holda (currentPrice + bidStep) ni oladi
    const finalBidAmount = amount
      ? Number(amount)
      : Number(currentPrice || 0) + Number(bidStep || 0);

    const bidData = {
      userId: user?.id || user?.telegramId || "123",
      userName: `${user?.first_name || user?.name || "Foydalanuvchi"} ${
        user?.last_name || ""
      }`.trim(),
      username: user?.username || "",
      amount: finalBidAmount,
      createdAt: new Date().toISOString(),
    };

    await updateDoc(auctionRef, {
      currentPrice: finalBidAmount,
      lastBidder: bidData,
      totalBids: increment(1),
      bidsHistory: arrayUnion(bidData),
    });

    return true;
  } catch (error) {
    console.error("Stavka urishda xatolik:", error);
    throw error;
  }
};

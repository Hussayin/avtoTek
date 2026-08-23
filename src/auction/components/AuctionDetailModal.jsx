import React, { useState } from "react";
import { IoClose } from "react-icons/io5";
import {
  FaInstagram,
  FaYoutube,
  FaMapMarkerAlt,
  FaTachometerAlt,
  FaCalendarAlt,
  FaCog,
  FaGasPump,
  FaExpand,
  FaChevronLeft,
  FaChevronRight,
  FaLock,
  FaPhoneAlt,
  FaPaperPlane,
  FaCheckCircle,
} from "react-icons/fa";

import { placeBid } from "../services/auctionService";
import { getTelegramUser } from "../services/telegram";
import { toast } from "react-toastify";
import CountdownTimer from "./CountdownTimer";

const AuctionDetailModal = ({ auction, onClose, isApproved }) => {
  if (!auction) return null;

  const [loading, setLoading] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [activeImgIndex, setActiveImgIndex] = useState(0);

  const currentPrice = Number(
    auction.currentPrice || auction.startingPrice || 0
  );
  const minValidBid = currentPrice + 1;
  const [customBid, setCustomBid] = useState("");

  // Telegram foydalanuvchisini olish va Mini App'daligini aniqlash
  const tgUser =
    getTelegramUser() || window.Telegram?.WebApp?.initDataUnsafe?.user;
  const inMiniApp = Boolean(tgUser?.id);

  const images =
    auction.images && auction.images.length > 0
      ? auction.images
      : [auction.image || "https://via.placeholder.com/400"];

  const openLink = (url) => {
    if (!url) return;
    if (window.Telegram?.WebApp?.openLink) {
      window.Telegram.WebApp.openLink(url);
    } else {
      window.open(url, "_blank");
    }
  };

  const handleNextImage = () => {
    setActiveImgIndex((prev) => (prev + 1) % images.length);
  };

  const handlePrevImage = () => {
    setActiveImgIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleBidSubmit = async (e) => {
    e.preventDefault();
    const bidValue = Number(customBid);

    if (!isApproved) {
      toast.warning(
        "Auksionda qatnashish uchun akkountingiz tasdiqlanishi shart!"
      );
      return;
    }

    if (bidValue <= currentPrice) {
      toast.error(
        `Stavka joriy narxdan ($${currentPrice}) baland bo'lishi kerak!`
      );
      return;
    }

    setLoading(true);
    try {
      await placeBid({
        auctionId: auction.id,
        user: tgUser,
        amount: bidValue,
      });
      toast.success(`Stavka qabul qilindi: $${bidValue}`);
      setCustomBid("");
    } catch (err) {
      console.error("Stavka yuborishda xato:", err);
      toast.error("Xatolik yuz berdi!");
    } finally {
      setLoading(false);
    }
  };

  const bidNumber = Number(customBid);
  const isValidBid = customBid !== "" && bidNumber > currentPrice;

  return (
    <>
      <div className="fixed inset-0 z-50 bg-white flex flex-col justify-between overflow-y-auto">
        <div className="relative w-full pb-20">
          {/* Yopish tugmasi */}
          <button
            onClick={onClose}
            className="fixed top-4 left-4 z-30 w-10 h-10 rounded-full bg-white/80 backdrop-blur-md flex items-center justify-center text-slate-800 shadow-md"
          >
            <IoClose size={22} />
          </button>

          {/* RASM SLIDER */}
          <div className="w-full h-80 relative bg-black group flex items-center justify-center">
            <img
              src={images[activeImgIndex]}
              alt=""
              className="w-full h-full object-cover cursor-pointer"
              onClick={() => setIsFullScreen(true)}
            />

            {images.length > 1 && (
              <>
                <button
                  onClick={handlePrevImage}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 text-white flex items-center justify-center backdrop-blur-sm"
                >
                  <FaChevronLeft size={14} />
                </button>
                <button
                  onClick={handleNextImage}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 text-white flex items-center justify-center backdrop-blur-sm"
                >
                  <FaChevronRight size={14} />
                </button>

                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
                  {images.map((_, idx) => (
                    <div
                      key={idx}
                      className={`h-2 rounded-full transition-all ${
                        idx === activeImgIndex
                          ? "w-5 bg-white"
                          : "w-2 bg-white/50"
                      }`}
                    />
                  ))}
                </div>
              </>
            )}

            <button
              onClick={() => setIsFullScreen(true)}
              className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-black/50 text-white flex items-center justify-center backdrop-blur-sm"
            >
              <FaExpand size={14} />
            </button>
          </div>

          <div className="p-4 space-y-4">
            <div>
              <div className="flex justify-between items-start">
                <h2 className="text-2xl font-black text-slate-900">
                  {auction.title || auction.name}
                </h2>
                <span className="text-xs font-bold px-2.5 py-1 bg-slate-100 text-slate-600 rounded-lg">
                  ID: {auction.listingId || "-"}
                </span>
              </div>
              <div className="text-2xl font-black text-blue-600 mt-1">
                ${currentPrice.toLocaleString()}
              </div>
            </div>

            {/* Taymer */}
            <div className="bg-indigo-50 p-3 rounded-2xl border border-indigo-100 flex justify-between items-center text-sm">
              <span className="text-indigo-900 font-semibold">
                Tugash vaqti:
              </span>
              <CountdownTimer endTime={auction.endTime} />
            </div>

            {/* Ijtimoiy Tarmoqlar */}
            {(auction.instagram || auction.youtube) && (
              <div className="flex gap-2">
                {auction.instagram && (
                  <button
                    onClick={() => openLink(auction.instagram)}
                    className="flex-1 py-2.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5"
                  >
                    <FaInstagram size={16} /> Instagram
                  </button>
                )}
                {auction.youtube && (
                  <button
                    onClick={() => openLink(auction.youtube)}
                    className="flex-1 py-2.5 bg-red-600 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5"
                  >
                    <FaYoutube size={16} /> YouTube
                  </button>
                )}
              </div>
            )}

            {/* Xususiyatlar */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-slate-50 p-3 rounded-xl border flex items-center gap-2">
                <FaCalendarAlt className="text-blue-500" /> Yili:{" "}
                <strong>{auction.year || "-"}</strong>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border flex items-center gap-2">
                <FaTachometerAlt className="text-blue-500" /> Probeg:{" "}
                <strong>{auction.mileage || 0} km</strong>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border flex items-center gap-2">
                <FaCog className="text-blue-500" /> Korobka:{" "}
                <strong>{auction.gearbox || "-"}</strong>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border flex items-center gap-2">
                <FaGasPump className="text-blue-500" /> Yoqilg'i:{" "}
                <strong>{auction.fuel || "-"}</strong>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border flex items-center gap-2 col-span-2">
                <FaMapMarkerAlt className="text-blue-500" /> Joylashuv:{" "}
                <strong>{auction.location || "-"}</strong>
              </div>
            </div>

            {/* HOLATLAR BO'YICHA STAVKA QISMI */}
            {!inMiniApp ? (
              /* 1-HOLAT: SAYTDAN KIRILGANDA TELEGRAMGA HAYDAYDI */
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-center space-y-3">
                <FaLock className="mx-auto text-amber-500" size={28} />
                <p className="text-xs text-amber-900 font-semibold">
                  Auksionda qatnashish va narx taklif qilish uchun ilovani
                  Telegram Mini App orqali oching!
                </p>
                <button
                  onClick={() => openLink("https://t.me/avtotek_bot/app")} // Bot App havolasi
                  className="w-full py-3 bg-blue-600 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 active:scale-95 transition-transform"
                >
                  <FaPaperPlane /> Telegram Mini App da ochish
                </button>
              </div>
            ) : !isApproved ? (
              /* 2-HOLAT: MINI APP DA, LEKIN RUXSATI YO'Q (BOG'LANISH REJIM) */
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-2 text-slate-800 font-bold text-xs">
                  <FaLock className="text-rose-500" size={16} /> Auksionda
                  qatnashish cheklangan
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Narx taklif qilish va qatnashish uchun ma'muriyatdan ruxsat
                  olishingiz kerak.
                </p>

                <div className="bg-white p-2.5 rounded-xl border border-slate-200 text-xs flex justify-between items-center">
                  <span className="text-slate-500 font-medium">
                    Telegram ID:
                  </span>
                  <strong className="text-slate-900 font-mono">
                    {tgUser?.id}
                  </strong>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={() => openLink("https://t.me/avtotek_admin")} // Telegram Admin
                    className="flex items-center justify-center gap-1.5 py-2.5 bg-sky-500 text-white text-xs font-bold rounded-xl"
                  >
                    <FaPaperPlane /> Telegram Admin
                  </button>
                  <a
                    href="tel:+998901234567" // Telefon raqami
                    className="flex items-center justify-center gap-1.5 py-2.5 bg-emerald-600 text-white text-xs font-bold rounded-xl"
                  >
                    <FaPhoneAlt /> Qo'ng'iroq qilish
                  </a>
                </div>
              </div>
            ) : (
              /* 3-HOLAT: RUXSATI BOR (STAVKA KIRITISH) */
              <form
                onSubmit={handleBidSubmit}
                className="space-y-2 pt-3 border-t"
              >
                <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-bold mb-2">
                  <FaCheckCircle size={14} /> Akkountingiz auksion uchun
                  tasdiqlangan
                </div>
                <label className="text-[11px] font-bold text-slate-500 uppercase">
                  O'zingiz stavka kiriting (Minimal: ${minValidBid}):
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder={`masalan: ${currentPrice + 500}`}
                    value={customBid}
                    onChange={(e) => setCustomBid(e.target.value)}
                    className={`flex-1 p-3 rounded-xl border-2 font-bold text-base outline-none transition-all ${
                      customBid === ""
                        ? "border-slate-200"
                        : isValidBid
                        ? "border-emerald-500 text-emerald-600 bg-emerald-50/30"
                        : "border-red-500 text-red-600 bg-red-50/30"
                    }`}
                  />
                  <button
                    type="submit"
                    disabled={!isValidBid || loading}
                    className={`px-5 py-3 font-bold rounded-xl text-white transition-all ${
                      isValidBid
                        ? "bg-emerald-600 hover:bg-emerald-700 active:scale-95 shadow-lg shadow-emerald-600/30"
                        : "bg-slate-300 cursor-not-allowed"
                    }`}
                  >
                    {loading ? "..." : "Yuborish"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* FULL-SCREEN LIGHTBOX */}
      {isFullScreen && (
        <div
          className="fixed inset-0 z-[100] bg-black flex items-center justify-center p-2"
          onClick={() => setIsFullScreen(false)}
        >
          <button
            onClick={() => setIsFullScreen(false)}
            className="absolute top-5 right-5 text-white p-3 rounded-full bg-white/20 backdrop-blur-md"
          >
            <IoClose size={28} />
          </button>
          <img
            src={images[activeImgIndex]}
            alt="Full view"
            className="max-w-full max-h-screen object-contain"
          />
        </div>
      )}
    </>
  );
};

export default AuctionDetailModal;

import React, { useState } from "react";
import { approveUserForAuction } from "../services/auctionService";
import { toast } from "react-toastify";
import { FaUserCheck, FaUserPlus, FaShieldAlt } from "react-icons/fa";

const AdminApproval = () => {
  const [telegramId, setTelegramId] = useState("");
  const [userName, setUserName] = useState("");
  const [loading, setLoading] = useState(false);

  const handleApprove = async (e) => {
    e.preventDefault();
    if (!telegramId.trim()) {
      toast.error("Telegram ID kiriting!", { theme: "light" });
      return;
    }

    setLoading(true);
    try {
      await approveUserForAuction(telegramId.trim(), {
        first_name: userName.trim() || "Foydalanuvchi",
      });
      toast.success(`✅ User (${telegramId}) auksionga tasdiqlandi!`, {
        theme: "light",
      });
      setTelegramId("");
      setUserName("");
    } catch (error) {
      console.error("Xatolik:", error);
      toast.error("Tasdiqlashda xatolik yuz berdi!", { theme: "light" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto m-4 p-5 bg-white rounded-2xl border border-slate-100 shadow-sm text-slate-800">
      <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
        <FaShieldAlt className="text-blue-600 text-xl" />
        <h2 className="text-lg font-bold text-slate-900">
          Admin: Auksion Ruxsatnomasi
        </h2>
      </div>

      <form onSubmit={handleApprove} className="space-y-4">
        <div>
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
            Telegram ID
          </label>
          <input
            type="number"
            placeholder="Masalan: 123456789"
            value={telegramId}
            onChange={(e) => setTelegramId(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-900 focus:outline-none focus:border-blue-500 transition-colors placeholder:text-slate-400"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
            Ismi / Nikneymi (Ixtiyoriy)
          </label>
          <input
            type="text"
            placeholder="Masalan: Ali Valiyev"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-900 focus:outline-none focus:border-blue-500 transition-colors placeholder:text-slate-400"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 active:scale-95 disabled:opacity-50 text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2 shadow-md shadow-blue-500/20 transition-all"
        >
          {loading ? <FaUserCheck className="animate-spin" /> : <FaUserPlus />}
          Ruxsat berish
        </button>
      </form>
    </div>
  );
};

export default AdminApproval;

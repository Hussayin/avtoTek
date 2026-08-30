import React from "react";
import {
  FaCalendarAlt,
  FaTachometerAlt,
  FaGasPump,
  FaMapMarkerAlt,
} from "react-icons/fa";

const InstallmentCard = ({ item, onClick }) => {
  if (!item) return null;

  const image = item.images && item.images.length > 0 ? item.images[0] : "";

  // Minimal oylik to'lovni taxminiy hisoblash (Maksimal muddatga bo'lganda)
  const calculateApproxMonthly = () => {
    if (!item.totalPrice || !item.maxPeriod) return 0;
    const remainingPrice = item.totalPrice - (item.minDownPayment || 0);
    const interest = item.annualInterest
      ? remainingPrice * (item.annualInterest / 100) * (item.maxPeriod / 12)
      : 0;
    return Math.round((remainingPrice + interest) / item.maxPeriod);
  };

  const approxMonthly = calculateApproxMonthly();

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
    >
      <div>
        {/* Rasm qismi */}
        <div className="relative h-40 bg-slate-100 overflow-hidden">
          {image ? (
            <img
              src={image}
              alt={item.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">
              Rasm yo'q
            </div>
          )}
          <span className="absolute top-2.5 left-2.5 bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-sm">
            Nasiya Savdo
          </span>
        </div>

        {/* Ma'lumot qismi */}
        <div className="p-3 space-y-2">
          <h3 className="font-extrabold text-sm text-slate-900 truncate">
            {item.name || "Nomi ko'rsatilmagan"}
          </h3>

          {/* Narx paneli */}
          <div className="bg-slate-50 p-2 rounded-xl border border-slate-100 space-y-1">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400 font-medium">Boshlang'ich:</span>
              <span className="font-black text-slate-800">
                ${Number(item.minDownPayment || 0).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400 font-medium">
                Oylik (~{item.maxPeriod} oy):
              </span>
              <span className="font-black text-blue-600">
                ${approxMonthly.toLocaleString()}/oy
              </span>
            </div>
          </div>

          {/* Parametrlar */}
          <div className="grid grid-cols-2 gap-1.5 text-[11px] text-slate-500 pt-1">
            <div className="flex items-center gap-1">
              <FaCalendarAlt className="text-slate-400 shrink-0" />
              <span>{item.year || "—"} yil</span>
            </div>
            <div className="flex items-center gap-1">
              <FaTachometerAlt className="text-slate-400 shrink-0" />
              <span>{item.mileage ? `${item.mileage} km` : "—"}</span>
            </div>
            <div className="flex items-center gap-1">
              <FaGasPump className="text-slate-400 shrink-0" />
              <span className="truncate">{item.fuel || "—"}</span>
            </div>
            <div className="flex items-center gap-1">
              <FaMapMarkerAlt className="text-slate-400 shrink-0" />
              <span className="truncate">{item.location || "—"}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Umumiy narx */}
      <div className="px-3 pb-3 pt-1 border-t border-slate-50 flex justify-between items-center">
        <span className="text-[10px] text-slate-400 font-semibold uppercase">
          Umumiy narxi:
        </span>
        <span className="text-xs font-bold text-slate-700">
          ${Number(item.totalPrice || 0).toLocaleString()}
        </span>
      </div>
    </div>
  );
};

export default InstallmentCard;

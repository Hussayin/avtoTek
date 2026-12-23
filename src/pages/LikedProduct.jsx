import React, { useEffect, useState, useMemo } from "react";
import { LuHeart } from "react-icons/lu";

import Navbar from "../comps/Navbar";
import CarCard from "./CarCard";
import { useCars } from "./UseCars";
import { useSalonCars } from "./UseSalonCars";
import { getLikedIds, subscribeToLikeChanges } from "./Likes";
import BottomNav from "./BottomNav";

const LikedProduct = () => {
  const { cars: marketCars, loading: marketLoading } = useCars();
  const { cars: salonCars, loading: salonLoading } = useSalonCars();

  const [likedIds, setLikedIds] = useState(() => getLikedIds());

  useEffect(() => {
    const unsubscribe = subscribeToLikeChanges(() => {
      setLikedIds(getLikedIds());
    });
    return unsubscribe;
  }, []);

  const loading = marketLoading || salonLoading;

  // Ikkala kolleksiyadan ham (salon_cars + cars) like qilingan mashinalarni birlashtirish
  const likedCars = useMemo(() => {
    const combined = [
      ...salonCars.map((car) => ({ ...car, _source: "salon" })),
      ...marketCars.map((car) => ({ ...car, _source: "market" })),
    ];

    // Bir xil id bo'lsa ikki marta chiqmasligi uchun unikal qilib olish
    const seen = new Set();
    return combined.filter((car) => {
      if (!car?.id || !likedIds.includes(car.id) || seen.has(car.id)) {
        return false;
      }
      seen.add(car.id);
      return true;
    });
  }, [salonCars, marketCars, likedIds]);

  return (
    <div>
      <Navbar />

      <div className="px-3 mt-3 pb-20">
        <h2 className="text-lg font-bold text-black mb-3">Saqlanganlar</h2>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="h-64 bg-[#112544] animate-pulse rounded-2xl"
              />
            ))}
          </div>
        ) : likedCars.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
            {likedCars.map((car) => (
              <CarCard key={`${car._source}-${car.id}`} car={car} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-3">
              <LuHeart size={26} className="text-slate-300" />
            </div>
            <p className="text-slate-400 text-sm">
              Hozircha yoqtirgan e'lonlaringiz yo'q.
            </p>
            <p className="text-slate-300 text-xs mt-1">
              Mashinaning yurakcha belgisini bosib saqlab qo'ying.
            </p>
          </div>
        )}
      </div>
      {/* Pastki Navigatsiya Menyusi */}
      <BottomNav />
    </div>
  );
};

export default LikedProduct;

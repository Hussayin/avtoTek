import React, { useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Sahifalar importi
import Home from "./pages/Home";
import BottomNav from "./pages/BottomNav";
import About from "./pages/About";
import SellCar from "./pages/SellCar";
import LikedProduct from "./pages/LikedProduct";
import Bozor from "./pages/Bozor";
import Admin from "./pages/Admin";

// Auksion moduli importi
import AuctionPage from "./auction/pages/AuctionPage";
// YANGI (TO'G'RI):
import AdminApproval from "./auction/admin/AdminApproval";
import TelegramGuard from "./auction/components/TelegramGuard";

import { trackTelegramUser } from "./trackUser";

const App = () => {
  useEffect(() => {
    trackTelegramUser();
  }, []);

  return (
    <div className="min-h-screen text-slate-900 font-sans relative">
      {/* Global Toast Bildirishnomalari */}
      <ToastContainer position="top-center" autoClose={3000} theme="dark" />

      {/* Marshrutlar */}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/sell" element={<SellCar />} />
        <Route path="/bozor" element={<Bozor />} />
        <Route path="/favorites" element={<LikedProduct />} />

        {/* Telegram postidagi havola orqali kiriladigan Auksion sahifasi */}
        <Route
          path="/auction"
          element={
            <TelegramGuard>
              <AuctionPage />
            </TelegramGuard>
          }
        />

        {/* Admin sahifalar */}
        <Route path="/admin-avtotek-2026" element={<Admin />} />
        <Route path="/admin/auction-users" element={<AdminApproval />} />
      </Routes>

      {/* Pastki menyu barabar qolaveradi */}
      <BottomNav />
    </div>
  );
};

export default App;

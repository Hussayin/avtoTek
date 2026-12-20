import { useState, useEffect, useCallback } from "react";
import { db } from "../firebaseConfig";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  getDocs,
} from "firebase/firestore";

export function useSalonCars() {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const q = query(collection(db, "salon_cars"), orderBy("updatedAt", "desc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const carsData = snapshot.docs
          .map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }))
          .filter((car) => car.status !== "no-active");

        setCars(carsData);
        setLoading(false);
        setRefreshing(false);
      },
      (error) => {
        console.error("Salon Firestore xatosi:", error);
        setLoading(false);
        setRefreshing(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const q = query(
        collection(db, "salon_cars"),
        orderBy("updatedAt", "desc")
      );
      const snapshot = await getDocs(q);
      const carsData = snapshot.docs
        .map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }))
        .filter((car) => car.status !== "no-active");
      setCars(carsData);
    } catch (error) {
      console.error("Salon yangilashda xatolik:", error);
    } finally {
      setRefreshing(false);
    }
  }, []);

  return { cars, loading, refreshing, refresh };
}

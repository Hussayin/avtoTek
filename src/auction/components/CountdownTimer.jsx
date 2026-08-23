import React, { useState, useEffect } from "react";

const CountdownTimer = ({ endTime, onExpire }) => {
  const [timeLeft, setTimeLeft] = useState({
    hours: 0,
    minutes: 0,
    seconds: 0,
    isExpired: false,
  });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = new Date(endTime).getTime() - new Date().getTime();

      if (difference <= 0) {
        if (onExpire) onExpire();
        return { hours: 0, minutes: 0, seconds: 0, isExpired: true };
      }

      return {
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
        isExpired: false,
      };
    };

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [endTime, onExpire]);

  if (timeLeft.isExpired) {
    return (
      <span style={{ color: "#ef4444", fontWeight: "bold" }}>
        Auksion tugadi
      </span>
    );
  }

  const format = (num) => String(num).padStart(2, "0");

  return (
    <span
      style={{ color: "#38bdf8", fontWeight: "bold", fontFamily: "monospace" }}
    >
      ⏱ {format(timeLeft.hours)}:{format(timeLeft.minutes)}:
      {format(timeLeft.seconds)}
    </span>
  );
};

export default CountdownTimer;

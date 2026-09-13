import { useEffect, useState } from "react";

export default function useCountdown() {
  const [time, setTime] = useState({ h: 2, m: 45, s: 30 });

  useEffect(() => {
    const timer = setInterval(() => {
      setTime((previous) => {
        let { h, m, s } = previous;
        s -= 1;
        if (s < 0) {
          s = 59;
          m -= 1;
        }
        if (m < 0) {
          m = 59;
          h -= 1;
        }
        if (h < 0) return { h: 2, m: 45, s: 30 };
        return { h, m, s };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(time.h)} : ${pad(time.m)} : ${pad(time.s)}`;
}

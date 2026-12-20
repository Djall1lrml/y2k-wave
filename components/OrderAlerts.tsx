"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/browser";

const KEY = "y2k-wave-alerts";

export default function OrderAlerts() {
  const router = useRouter();
  const [enabled, setEnabled] = useState(false);
  const audioRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    setEnabled(localStorage.getItem(KEY) === "on");
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const supabase = createClient();
    const channel = supabase
      .channel("new-orders")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "orders" },
        (payload) => {
          playChime(audioRef.current);
          if (typeof Notification !== "undefined" && Notification.permission === "granted") {
            const o = payload.new as { order_number?: number; customer_name?: string };
            new Notification("New order", {
              body: `#${o.order_number ?? ""} ${o.customer_name ?? ""}`.trim(),
            });
          }
          router.refresh();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [enabled, router]);

  async function enable() {
    // Browsers only allow sound and notifications after a click, so this runs from the button.
    const ctx = new AudioContext();
    await ctx.resume();
    audioRef.current = ctx;
    if (typeof Notification !== "undefined" && Notification.permission === "default") {
      await Notification.requestPermission();
    }
    localStorage.setItem(KEY, "on");
    setEnabled(true);
  }

  if (enabled) return null;

  return (
    <div className="notice row" style={{ justifyContent: "space-between" }}>
      <span>Order alerts are off.</span>
      <button className="btn" type="button" onClick={enable}>Enable alerts</button>
    </div>
  );
}

function playChime(ctx: AudioContext | null) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.value = 880;
  gain.gain.setValueAtTime(0.2, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.6);
}

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { loadExtracted, clearExtracted } from "../../lib/storage";
import { ExtractedEvent, ExtractResponse } from "../../lib/types";
import { GlassCard } from "../../components/card";
import { MotionButton } from "../../components/button";

export default function ReviewPage() {
  const [data, setData] = useState<ExtractResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const stored = loadExtracted();
    if (!stored) {
      router.replace("/import");
    } else {
      setData(stored);
    }
  }, [router]);

  const updateEvent = (index: number, payload: Partial<ExtractedEvent>) => {
    if (!data) return;
    const events = [...data.events];
    events[index] = { ...events[index], ...payload };
    const next = { ...data, events };
    setData(next);
  };

  const pushToCalendar = async () => {
    if (!data) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/calendar/insert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ events: data.events, timezone: data.timezone }),
      });
      if (!res.ok) {
        const message = await res.text();
        throw new Error(message || "Impossible d'ajouter les événements");
      }
      clearExtracted();
      router.push("/done");
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Erreur inconnue");
    } finally {
      setSubmitting(false);
    }
  };

  if (!data) return null;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-white/70">Fuseau horaire détecté</p>
          <p className="text-lg font-semibold">{data.timezone}</p>
        </div>
        <MotionButton onClick={() => router.push("/import")}>Réimporter</MotionButton>
      </div>
      <GlassCard>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Événements détectés</h2>
          <MotionButton onClick={pushToCalendar} disabled={submitting}>
            {submitting ? "Ajout en cours..." : "Ajouter à mon Google Calendar"}
          </MotionButton>
        </div>
        <div className="space-y-4">
          {data.events.map((event, idx) => (
            <div
              key={idx}
              className="border border-white/10 rounded-2xl p-4 grid md:grid-cols-4 gap-3 bg-white/5"
            >
              <input
                value={event.title}
                onChange={(e) => updateEvent(idx, { title: e.target.value })}
                className="bg-transparent border border-white/10 rounded-xl px-3 py-2 focus:outline-none"
                placeholder="Titre"
              />
              <input
                value={event.start}
                onChange={(e) => updateEvent(idx, { start: e.target.value })}
                className="bg-transparent border border-white/10 rounded-xl px-3 py-2 focus:outline-none"
                placeholder="Début (ISO)"
              />
              <input
                value={event.end}
                onChange={(e) => updateEvent(idx, { end: e.target.value })}
                className="bg-transparent border border-white/10 rounded-xl px-3 py-2 focus:outline-none"
                placeholder="Fin (ISO)"
              />
              <input
                value={event.location || ""}
                onChange={(e) => updateEvent(idx, { location: e.target.value })}
                className="bg-transparent border border-white/10 rounded-xl px-3 py-2 focus:outline-none"
                placeholder="Lieu (optionnel)"
              />
              <textarea
                value={event.description || ""}
                onChange={(e) => updateEvent(idx, { description: e.target.value })}
                className="md:col-span-4 bg-transparent border border-white/10 rounded-xl px-3 py-2 focus:outline-none"
                placeholder="Notes"
              />
            </div>
          ))}
        </div>
        {error && <p className="text-red-300 text-sm mt-3">{error}</p>}
      </GlassCard>
    </div>
  );
}

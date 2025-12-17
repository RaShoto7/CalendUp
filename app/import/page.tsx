"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { MotionButton } from "../../components/button";
import { GlassCard } from "../../components/card";
import { saveExtracted } from "../../lib/storage";
import { ExtractResponse } from "../../lib/types";

export default function ImportPage() {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleFile = (file: File) => {
    setError(null);
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const upload = async () => {
    const file = inputRef.current?.files?.[0];
    if (!file) {
      setError("Ajoutez un screenshot avant de continuer.");
      return;
    }
    setIsLoading(true);
    try {
      const data = new FormData();
      data.append("image", file);
      const res = await fetch("/api/extract", {
        method: "POST",
        body: data,
      });
      if (!res.ok) {
        throw new Error("Extraction impossible. Vérifiez le visuel.");
      }
      const payload = (await res.json()) as ExtractResponse;
      saveExtracted(payload);
      router.push("/review");
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Erreur inconnue");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-8 mt-8">
      <GlassCard>
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={onDrop}
          className="border border-dashed border-white/30 rounded-2xl p-6 min-h-[260px] flex flex-col items-center justify-center gap-4 text-center"
        >
          <p className="text-lg font-semibold">Glissez votre screenshot</p>
          <p className="text-white/70">PNG ou JPG, sans stockage côté serveur</p>
          <MotionButton onClick={() => inputRef.current?.click()} disabled={isLoading}>
            Choisir un fichier
          </MotionButton>
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
          />
        </div>
      </GlassCard>

      <GlassCard>
        <p className="text-sm text-white/70 mb-3">Aperçu</p>
        <div className="rounded-2xl border border-white/10 overflow-hidden bg-white/5 min-h-[260px] flex items-center justify-center">
          {preview ? (
            <img src={preview} alt="aperçu" className="max-h-[320px] object-contain" />
          ) : (
            <span className="text-white/50">L'aperçu s'affichera ici</span>
          )}
        </div>
        <div className="flex items-center gap-4 mt-4">
          <MotionButton onClick={upload} disabled={isLoading}>
            {isLoading ? "Analyse en cours..." : "Extraire avec Gemini"}
          </MotionButton>
          {error && <p className="text-red-300 text-sm">{error}</p>}
        </div>
      </GlassCard>
    </div>
  );
}

import { NextResponse } from "next/server";
import { GoogleGenerativeAI, SchemaType } from "@google/generative-ai";
import { z } from "zod";
import { ExtractResponse } from "../../../lib/types";

const schema = z.object({
  timezone: z.string(),
  events: z
    .array(
      z.object({
        title: z.string(),
        start: z.string(),
        end: z.string(),
        location: z.string().optional(),
        description: z.string().optional(),
      })
    )
    .default([]),
});

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const image = formData.get("image");
    if (!image || !(image instanceof File)) {
      return NextResponse.json({ error: "Image manquante" }, { status: 400 });
    }

    const buffer = Buffer.from(await image.arrayBuffer());
    const base64 = buffer.toString("base64");

    const client = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
    const model = client.getGenerativeModel({
      model: "gemini-1.5-flash",
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: {
          type: SchemaType.OBJECT,
          properties: {
            timezone: { type: SchemaType.STRING, description: "IANA timezone" },
            events: {
              type: SchemaType.ARRAY,
              items: {
                type: SchemaType.OBJECT,
                properties: {
                  title: { type: SchemaType.STRING },
                  start: { type: SchemaType.STRING, description: "ISO 8601 start datetime" },
                  end: { type: SchemaType.STRING, description: "ISO 8601 end datetime" },
                  location: { type: SchemaType.STRING, nullable: true },
                  description: { type: SchemaType.STRING, nullable: true },
                },
                required: ["title", "start", "end"],
              },
            },
          },
          required: ["timezone", "events"],
        },
      },
    });

    const prompt = `Tu es un assistant de calendrier. Lis l'image fournie, détecte le fuseau horaire le plus probable (IANA),
    puis liste chaque événement avec titre, date/heure de début et de fin au format ISO 8601, lieu et note éventuels.
    Réponds uniquement avec un JSON valide conforme au schema donné.`;

    const result = await model.generateContent({
      contents: [
        { role: "user", parts: [{ text: prompt }, { inlineData: { mimeType: image.type, data: base64 } }] },
      ],
    });

    const responseText = result.response.text();
    const parsed = schema.safeParse(JSON.parse(responseText));
    if (!parsed.success) {
      console.error(parsed.error);
      return NextResponse.json({ error: "Format de réponse invalide" }, { status: 422 });
    }

    const payload: ExtractResponse = parsed.data;
    return NextResponse.json(payload);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Impossible d'extraire les événements" }, { status: 500 });
  }
}

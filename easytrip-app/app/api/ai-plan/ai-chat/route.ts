import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const prompt = `
אתה צ׳אט AI של אתר EasyTrip.
ענה בעברית, קצר, ברור ופרקטי.

הנתונים של המשתמש:
${JSON.stringify(body.form, null, 2)}

מטרות הטיול:
${body.selectedGoals?.join(", ")}

היעדים שהאתר המליץ:
${JSON.stringify(body.results, null, 2)}

היסטוריית שיחה:
${JSON.stringify(body.history, null, 2)}

השאלה האחרונה:
${body.message}

ענה רק על בסיס היעדים והמידע שקיבלת. אם חסר מידע, תגיד מה חסר.
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    return NextResponse.json({
      text: response.text,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "AI chat request failed" },
      { status: 500 }
    );
  }
}
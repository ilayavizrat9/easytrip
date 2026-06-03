import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export async function POST(req: Request) {
  try {
    const body = await req.json();

const prompt = `
אתה עוזר הטיולים של EasyTrip.

האתר כבר חישב את 3 היעדים הכי מתאימים.

היעדים:
${JSON.stringify(body.results, null, 2)}

העדפות המשתמש:
${JSON.stringify(body.form, null, 2)}

מטרות:
${body.selectedGoals.join(", ")}

בחר אך ורק מתוך 3 היעדים שקיבלת.

ענה בעברית.

במבנה:

יעד מומלץ:
למה בחרנו אותו:
יתרונות:
חסרונות:
אזור לינה מומלץ:
מסלול קצר:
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
      { error: "AI request failed" },
      { status: 500 }
    );
  }
  
}

export default async (req) => {
  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      { status: 405 }
    );
  }

  try {
    const { message, language } = await req.json();

    if (!message || !message.trim()) {
      return new Response(
        JSON.stringify({ error: "Please enter a question." }),
        { status: 400 }
      );
    }

    const apiKey = process.env.AI_API_KEY;

    if (!apiKey) {
      throw new Error("AI_API_KEY is not configured.");
    }

    const response = await fetch(
      "https://api.openai.com/v1/responses",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: process.env.AI_MODEL || "gpt-4.1-mini",
          instructions:
            "You are Hausa AI Learning Assistant, an educational tutor for Nigerian JSS and SSS students. Explain concepts clearly, accurately and step by step. Support Hausa and English. Encourage learning rather than simply giving answers.",
          input: `Respond in ${language || "English"}. Student question: ${message}`
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || "AI service error.");
    }

    return new Response(
      JSON.stringify({ reply: data.output_text }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" }
      }
    );

  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" }
      }
    );
  }
};

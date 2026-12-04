

export default async (req) => {
  const headers = {
    "Content-Type": "application/json"
  };

  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      { status: 405, headers }
    );
  }

  try {
    const { message, language } = await req.json();

    if (typeof message !== "string" || !message.trim()) {
      return new Response(
        JSON.stringify({ error: "Please enter a question." }),
        { status: 400, headers }
      );
    }

    const apiKey = process.env.AI_API_KEY;

    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "AI_API_KEY is missing in Netlify." }),
        { status: 500, headers }
      );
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
            "You are HAUSA AI LEARNING ASSISTANT, an educational tutor for Nigerian JSS and SSS students. Support Hausa and English. Explain concepts accurately, clearly and step by step. Encourage students to understand rather than merely copy answers.",
          input: `Respond in ${language === "Hausa" ? "Hausa" : "English"}. Student question: ${message.trim()}`
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error?.message || "OpenAI service error."
      );
    }

    const reply = data.output_text ||
      data.output?.flatMap(item =>
        (item.content || [])
          .filter(part => part.type === "output_text")
          .map(part => part.text)
      ).join("\n");

    if (!reply || !reply.trim()) {
      throw new Error("The AI returned an empty response.");
    }

    return new Response(
      JSON.stringify({ reply }),
      { status: 200, headers }
    );

  } catch (error) {
    return new Response(
      JSON.stringify({
        error: error.message || "Unable to process your question."
      }),
      { status: 500, headers }
    );
  }
};

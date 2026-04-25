export async function generatePostSummary(input: {
  title: string;
  body: string;
}) {
  const fallback =
    "Summary is currently unavailable. Please read the full post for details.";

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return fallback;

    const prompt = [
      "You are a helpful assistant that summarizes blog posts.",
      "Write a summary that is about 200 words (aim for 180-220).",
      "Use plain text (no markdown), 1-2 short paragraphs.",
      "Do not add new information not present in the post.",
      "",
      `Title: ${input.title}`,
      "",
      "Post:",
      input.body,
    ].join("\n");

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 350,
          },
        }),
      },
    );

    if (!res.ok) return fallback;

    const json: any = await res.json();
    const summary =
      json?.candidates?.[0]?.content?.parts
        ?.map((p: any) => p?.text ?? "")
        .join("") ?? "";

    return summary.trim() || fallback;
  } catch {
    return fallback;
  }
}


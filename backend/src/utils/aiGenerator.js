const axios = require("axios");

async function generateQuestions(subjects, topics) {
  const prompt = `
Generate a test for subject: ${subjects}, topic: ${topics}

Return JSON format:
{
  "mcq": [
    { "question": "...", "options": ["A","B","C","D"], "correctAnswer": "A" }
  ],
  "theory": [
    { "question": "..." }
  ],
  "coding": [
    { "question": "..." }
  ]
}
Generate 3 MCQ, 2 theory, 3 coding questions.
`;

  const response = await axios.post(
    "https://api.openai.com/v1/chat/completions",
    {
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }]
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      }
    }
  );

  const text = response.data.choices[0].message.content;
  return JSON.parse(text);
}

module.exports = generateQuestions;

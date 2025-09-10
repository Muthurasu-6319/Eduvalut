import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function getChatResponse(message: string, studentContext?: any): Promise<string> {
  try {
    const systemPrompt = `You are an AI assistant for Smart Student Hub, an educational management platform. 
    You help students with academic questions, career guidance, and platform usage. 
    Be helpful, encouraging, and professional. Keep responses concise but informative.
    
    ${studentContext ? `Student context: ${JSON.stringify(studentContext)}` : ""}`;

    const response = await openai.chat.completions.create({
      model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: message }
      ],
      max_tokens: 500,
      temperature: 0.7,
    });

    return response.choices[0].message.content || "I'm sorry, I couldn't process your request right now.";
  } catch (error) {
    console.error("OpenAI API error:", error);
    return "I'm experiencing some technical difficulties. Please try again later.";
  }
}

export async function generateStudentAnalysis(studentData: any): Promise<{
  strengths: string[];
  improvements: string[];
  recommendations: string[];
}> {
  try {
    const prompt = `Analyze this student's academic performance and provide insights. 
    Student data: ${JSON.stringify(studentData)}
    
    Provide a JSON response with:
    - strengths: array of 2-3 key strengths
    - improvements: array of 2-3 areas for improvement  
    - recommendations: array of 2-3 specific recommendations`;

    const response = await openai.chat.completions.create({
      model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    return JSON.parse(response.choices[0].message.content || "{}");
  } catch (error) {
    console.error("Analysis generation error:", error);
    return {
      strengths: ["Consistent academic performance"],
      improvements: ["Continue current efforts"],
      recommendations: ["Keep up the good work"]
    };
  }
}

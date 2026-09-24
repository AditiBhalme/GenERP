require("dotenv").config();

const { GoogleGenAI } = require("@google/genai");

async function testGemini() {
    try {
        console.log("Testing Gemini AI...");
        console.log("Model:", process.env.GEMINI_MODEL);

        if (!process.env.GEMINI_API_KEY) {
            console.log("❌ GEMINI_API_KEY is missing in .env");
            return;
        }

        const ai = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY
        });

        const interaction = await ai.interactions.create({
            model: process.env.GEMINI_MODEL,
            input: "Say hello and explain in one simple sentence what an ERP system is."
        });

        console.log("\n✅ Gemini is working!\n");
        console.log("Gemini Response:");
        console.log(interaction.output_text);

    } catch (error) {
        console.log("\n❌ Gemini test failed.");
        console.log("Error:");
        console.log(error.message);
    }
}

testGemini();
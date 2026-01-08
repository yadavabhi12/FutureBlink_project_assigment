import dotenv from "dotenv"
import express from 'express'
import { GoogleGenAI } from "@google/genai"
import mongoose from "mongoose";
import Prompt from "./database.js";
import cors from 'cors'; // Add this

dotenv.config();

const app = express();
app.use(cors()); // Add this for CORS support
app.use(express.json());

// Database connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error("MongoDB connection error:", err));

// Add this route to check if backend is running
app.get('/', (req, res) => {
  res.json({ message: 'Backend is running!' });
});



app.post('/response',async(req,res)=>{
    
 try{
  if(!process.env.GOOGLE_API_KEY) {
    throw new Error("Missing GOOGLE_API_KEY environment variable");
  }
    
  const {prompt} = req.body;
  const ai = new GoogleGenAI(process.env.GOOGLE_API_KEY);
   const response = await ai.models.generateContent({
     model: "gemini-2.5-flash",
     contents: prompt,
      config: {
      systemInstruction: "your smart assistant always given response short .and your write any promt mention more details then  you given more detailed response.",
    }
   });
  if(!prompt){
    return res.status(400).send("Prompt is required");
  }
   

   res.send({response:response.candidates[0].content.parts,prompt:"what is india"});
 }
 catch(err){
    console.error(err);
    res.status(500).send("Error generating content");
 }
   

  })






app.post("/api/ask-ai", async (req, res) => {
  try {
    const { prompt, response } = req.body;

    if (!prompt || !response) {
      return res.status(400).json({ message: "Prompt and response required" });
    }

    const savedData = await Prompt.create({
      prompt,
      response,
    });

    res.status(201).json({
      message: "Saved successfully",
      data: savedData,
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

app.listen(process.env.PORT || 5000, () => {
  console.log(`Server running on port ${process.env.PORT || 5000}`);
});
import express from "express";
import { registerRoutes } from "../server/routes.js";

// Create the Express app once
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

let isInitialized = false;

// Configure the app for Vercel
export default async function handler(req: any, res: any) {
  try {
    // Only initialize once
    if (!isInitialized) {
      await registerRoutes(app);
      isInitialized = true;
    }
    
    // Handle the request with Express
    app(req, res);
  } catch (error) {
    console.error('Error in handler:', error);
    res.status(500).json({ message: "Error interno del servidor" });
  }
}
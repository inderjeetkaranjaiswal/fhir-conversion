
import { GoogleGenAI } from "@google/genai";
import { FHIR_SYSTEM_INSTRUCTION, MODEL_NAME } from "../constants";
import { FhirBundle } from "../types";

export class GeminiFhirService {
  private ai: GoogleGenAI;

  constructor() {
    // Correctly initialize with process.env.API_KEY directly as per guidelines
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async convertToFhir(input: string): Promise<FhirBundle> {
    try {
      // Use ai.models.generateContent with simplified contents and systemInstruction in config
      const response = await this.ai.models.generateContent({
        model: MODEL_NAME,
        contents: input,
        config: {
          systemInstruction: FHIR_SYSTEM_INSTRUCTION,
          responseMimeType: "application/json",
          temperature: 0.1, // High determinism
        },
      });

      // Extract text directly from the response property
      const text = response.text;
      if (!text) {
        throw new Error("Model returned empty response");
      }

      const json = JSON.parse(text);
      if (json.resourceType !== "Bundle") {
        throw new Error("Invalid FHIR Bundle received from engine");
      }

      return json as FhirBundle;
    } catch (error: any) {
      console.error("FHIR Conversion Error:", error);
      throw error;
    }
  }
}

export const fhirService = new GeminiFhirService();

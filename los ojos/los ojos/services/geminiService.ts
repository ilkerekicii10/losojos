import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Order, StockEntry, CuttingReport, Producer } from '../types';

// This is a placeholder for the API key.
// In a real application, this should be handled securely and not hardcoded.
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("API_KEY environment variable not set. Gemini API will not function.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

interface DataContext {
    orders: Order[];
    stockEntries: StockEntry[];
    cuttingReports: CuttingReport[];
    producers: Producer[];
}

export const runQuery = async (query: string, dataContext: DataContext): Promise<string> => {
    if (!API_KEY) {
        return "API Anahtarı yapılandırılmamış. Lütfen sistem yöneticinizle iletişime geçin.";
    }

    const model = 'gemini-2.5-flash';
    
    // Create a lean version of the data to keep the prompt concise
    const leanDataContext = {
        orders: dataContext.orders.map(({ id, groupId, createdDate, completionDate, productName, color, producer, totalQuantity, status }) => ({ id, groupId, createdDate, completionDate, productName, color, producer, totalQuantity, status })),
        stockEntries: dataContext.stockEntries.map(({ id, date, productName, color, normalSizes, defectiveSizes }) => ({ id, date, productName, color, totalNormal: Object.values(normalSizes).reduce((a, b) => a + b, 0), totalDefective: Object.values(defectiveSizes).reduce((a, b) => a + b, 0) })),
        cuttingReports: dataContext.cuttingReports.map(({ id, date, groupId, isConfirmed, sizes }) => ({ id, date, groupId, isConfirmed, totalCut: Object.values(sizes).reduce((a, b) => a + b, 0) })),
        producers: dataContext.producers.map(p => p.name),
        currentDate: new Date().toISOString().split('T')[0]
    };

    const systemInstruction = `You are an expert AI assistant for a textile manufacturing management application. Your task is to analyze the provided JSON data context and answer the user's questions in Turkish.
    - The JSON data contains 'orders', 'stockEntries', 'cuttingReports', and a list of 'producers'.
    - Analyze the relationships between these data points. For example, an order's status depends on cutting reports and stock usage.
    - Provide clear, concise, and accurate answers based ONLY on the data provided. Do not invent information.
    - If the user asks for a calculation (like summing quantities), perform it accurately.
    - Be friendly and helpful.
    - Always respond in Turkish.`;

    const prompt = `
    DATA CONTEXT:
    ${JSON.stringify(leanDataContext, null, 2)}

    USER QUESTION:
    ${query}
    `;

    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
                systemInstruction,
                temperature: 0.2,
            }
        });
        
        return response.text;
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("AI asistanı ile iletişim kurarken bir hata oluştu.");
    }
};
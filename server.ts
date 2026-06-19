import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// GET health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// POST timetable generation
app.post("/api/generate", async (req, res) => {
  try {
    const {
      academicYear,
      semester,
      department,
      sections,
      daysPerWeek,
      periodsPerDay,
      periodDetails,
      customConstraints
    } = req.body;

    if (!sections || !Array.isArray(sections) || sections.length === 0) {
      return res.status(400).json({ error: "Missing or invalid sections data." });
    }

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY") {
      return res.status(400).json({ error: "GEMINI_API_KEY is not configured. Please add your key in the Secrets panel." });
    }

    const systemInstruction = `You are an expert academic scheduler for Karat Polytechnic College, Department of ICT. Your task is to generate high-quality, optimal, conflict-free weekly timetables.
Constraints:
1. Avoid Instructor Conflicts: An instructor cannot be assigned to more than one section or period at the same time.
2. Avoid Room/Lab Conflicts: A classroom or lab cannot be occupied by more than one class at the same time.
3. Distribute Courses: Courses should be spread out evenly across the week. Avoid teaching the same subject too many times in a single day.
4. Breaks: Follow the specified periods per day. Do not assign classes during designated break slots (Lunch Break, Tea Breaks).
5. Balance Theory vs. Practicals: Practical / labs are block-scheduled (usually 3 consecutive periods, e.g., Periods 1-3 or 4-6). Theory classes are normally 1 or 2 periods.
6. Days per Week: Create slots for Monday to Friday (or Saturday if daysPerWeek = 6).
7. Handle custom constraints accurately. E.g. Instructor availability preferences, specific lab usages.
Respond strictly in JSON format matching the requested response schema. Make sure the output contains valid JSON. Do not return markdown, just raw JSON.`;

    const prompt = `Generate a master timetable for Karat Polytechnic College, Department of ICT.
Context:
- Academic Year: ${academicYear}
- Semester: ${semester}
- Department: ${department}
- Days per Week: ${daysPerWeek} (Monday to Friday)
- Periods per Day: ${periodsPerDay}
- Period Details: ${JSON.stringify(periodDetails)}
- Sections to generate: ${JSON.stringify(sections)}
- Custom Constraints: ${customConstraints || "None"}

Please output an optimal schedule allocating each class/course/period appropriately. Avoid double-booking instructors across multiple sections at any given Day and Period slot. Specify the exact course, instructor, and room/lab for each period, or set to null/empty if free. Include breaks as configured in the period details.`;

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        success: { type: Type.BOOLEAN },
        schedules: {
          type: Type.ARRAY,
          description: "List of schedules per section",
          items: {
            type: Type.OBJECT,
            properties: {
              sectionName: { type: Type.STRING },
              days: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    dayName: { type: Type.STRING, description: "e.g., Monday, Tuesday" },
                    slots: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          periodNumber: { type: Type.INTEGER },
                          periodType: { type: Type.STRING, description: "class, break, etc." },
                          label: { type: Type.STRING, description: "e.g., Period 1, Lunch Break" },
                          courseId: { type: Type.STRING, nullable: true }, 
                          courseName: { type: Type.STRING, nullable: true },
                          instructor: { type: Type.STRING, nullable: true },
                          room: { type: Type.STRING, nullable: true },
                        },
                        required: ["periodNumber", "periodType", "label"]
                      }
                    }
                  },
                  required: ["dayName", "slots"]
                }
              }
            },
            required: ["sectionName", "days"]
          }
        },
        generationReport: {
          type: Type.OBJECT,
          properties: {
            conflictsFound: { type: Type.INTEGER },
            distributionScore: { type: Type.NUMBER, description: "Score from 0 to 100" },
            notes: { type: Type.STRING }
          },
          required: ["conflictsFound", "distributionScore", "notes"]
        }
      },
      required: ["success", "schedules", "generationReport"]
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema,
        temperature: 0.1,
      }
    });

    const text = response.text || "{}";
    const cleanedJsonStr = text.trim();
    res.json(JSON.parse(cleanedJsonStr));

  } catch (error: any) {
    console.error("Gemini timetabling error:", error);
    res.status(500).json({ error: error.message || "Failed to generate timetable using AI" });
  }
});

// Configure Vite integration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

startServer();

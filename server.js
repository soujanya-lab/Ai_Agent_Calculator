import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import readline from "node:readline/promises";

dotenv.config();

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

console.log("Agent Ai Chatbot");

// Calculator function
function calculator(a, b, operation) {
    if (operation === "add") {
        return a + b;
    } else if (operation === "sub") {
        return a - b;
    } else if (operation === "multiply") {
        return a * b;
    } else if (operation === "div") {
        return b === 0 ? "Cannot divide by zero" : a / b;
    } else {
        return "Invalid operation";
    }
}


//functionDeclare=
//name="calculator",
//description="it is a calculator which is used to slove the mathematical problems",
//a = "enter a value to the variable a"
//b = "enter a value to the variable b"
//operation = "all the mathematical operation (add,sub,multipy,div)"
const tools = [
    {
        functionDeclarations: [
            {
                name: "calculator",
                description: "A calculator used to solve mathematical problems.",
                parameters: {
                    type: "OBJECT",
                    properties: {
                        a: {
                            type: "NUMBER",
                            description: "Enter the first number"
                        },
                        b: {
                            type: "NUMBER",
                            description: "Enter the second number"
                        },
                        operation: {
                            type: "STRING",
                            enum: ["add", "sub", "multiply", "div"],
                            description: "Mathematical operation"
                        }
                    },
                    required: ["a", "b", "operation"]
                }
            }
        ]
    }
];

async function agent() {
    while (true) {
        const demo = await rl.question("demo: ");

        if (demo.trim().toLowerCase() === "exit") {
            console.log("Bot: Goodbye!");
            break;
        }

        try {
            const response = await ai.models.generateContent({
                model: "gemini-3.1-flash-lite",
                contents: demo,
                config: {
                    tools: tools
                }
            });

            const calls = response.functionCalls || [];

            if (calls.length > 0) {
                for (const call of calls) {
                    console.log("Agent selected:", call.name);

                    if (call.name === "calculator") {
                        const result = calculator(
                            call.args.a,
                            call.args.b,
                            call.args.operation
                        );

                        console.log("Result:", result);
                    }
                }
            } else {
                console.log("Bot:", response.text);
            }

        } catch (error) {
            console.error("Error:", error.message);
        }

        console.log();
    }

    rl.close();
}

agent();
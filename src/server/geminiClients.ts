import { GoogleGenAI } from '@google/genai';

const USER_AGENT_HEADERS = {
  headers: {
    'User-Agent': 'aistudio-build',
  },
};

export const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: USER_AGENT_HEADERS,
});

export const liveAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: USER_AGENT_HEADERS,
});

export const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: USER_AGENT_HEADERS,
});

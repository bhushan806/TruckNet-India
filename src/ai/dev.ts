import { config } from 'dotenv';
config();

import '@/ai/flows/optimize-route.ts';
import '@/ai/flows/generate-trip-summary-flow.ts';
import '@/ai/tools/trafficAndWeatherTool.ts'; // Ensure tool is registered if needed globally or for dev flows

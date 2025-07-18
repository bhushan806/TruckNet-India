
import { config } from 'dotenv';
config();

import '@/ai/flows/optimize-route.ts';
import '@/ai/flows/generate-trip-summary-flow.ts';
import '@/ai/flows/find-matching-loads-flow.ts';
import '@/ai/flows/estimate-transport-price-flow.ts';
// import '@/ai/tools/trafficAndWeatherTool.ts'; // Tool no longer used by optimize-route in this stable state


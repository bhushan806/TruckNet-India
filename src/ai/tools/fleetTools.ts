// src/ai/tools/fleetTools.ts
'use server';
/**
 * @fileOverview Genkit tools for interacting with the live fleet database.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Load } from '@/app/fleet-dashboard/manage-loads/page'; // Import the type definition

const AvailableLoadSchema = z.object({
  loadId: z.string(),
  origin: z.string(),
  destination: z.string(),
  cargo: z.string(),
  requirements: z.string(),
  payout: z.number(),
  contactPerson: z.string(),
  contactPhone: z.string(),
});

export const getAvailableLoads = ai.defineTool(
  {
    name: 'getAvailableLoads',
    description: 'Fetches the list of all currently available shipping loads from the live database.',
    inputSchema: z.void(), // No input needed for this tool
    outputSchema: z.array(AvailableLoadSchema),
  },
  async () => {
    console.log('[Tool:getAvailableLoads] Called to fetch live data from Firestore.');
    if (!db) {
        throw new Error("Firestore is not initialized. Cannot fetch loads.");
    }
    
    try {
        const loadsCollection = collection(db, 'loads');
        const loadSnapshot = await getDocs(loadsCollection);
        const loadList = loadSnapshot.docs.map(doc => {
            const data = doc.data() as Omit<Load, 'id'>;
            // Ensure the data matches the schema, especially payout which is a string in the form but number here
            return {
                ...data,
                payout: parseFloat(data.payout.replace(/[^0-9.-]+/g,"")) || 0,
                loadId: doc.id,
            };
        });

        console.log(`[Tool:getAvailableLoads] Found ${loadList.length} loads in the database.`);
        return loadList;
    } catch (error) {
        console.error("[Tool:getAvailableLoads] Error fetching from Firestore:", error);
        // Return an empty array or throw an error to let the AI know it failed
        return [];
    }
  }
);

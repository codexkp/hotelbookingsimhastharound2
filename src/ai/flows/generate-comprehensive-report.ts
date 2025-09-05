'use server';

/**
 * @fileOverview Generates a comprehensive report on Akhade tent emergency bed availability.
 *
 * - generateComprehensiveReport - A function that generates the report.
 * - GenerateComprehensiveReportInput - The input type for the generateComprehensiveReport function.
 * - GenerateComprehensiveReportOutput - The return type for the generateComprehensiveReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateComprehensiveReportInputSchema = z.object({
  totalBeds: z.number().describe('The total number of Akhade tent emergency beds.'),
  occupiedBeds: z.number().describe('The number of beds currently occupied.'),
  hospitalLocation: z.string().describe('The location of the hospital.'),
  healthcareDemands: z.string().describe('The current healthcare demands.'),
  ongoingEmergencies: z.string().describe('Any ongoing emergencies that may affect bed availability.'),
});
export type GenerateComprehensiveReportInput = z.infer<typeof GenerateComprehensiveReportInputSchema>;

const GenerateComprehensiveReportOutputSchema = z.object({
  reportTitle: z.string().describe('The title of the report.'),
  introduction: z.string().describe('The introduction to the report.'),
  findings: z.array(z.string()).describe('Key findings presented as bullet points.'),
  conclusion: z.string().describe('A summary of the implications of the bed availability.'),
});
export type GenerateComprehensiveReportOutput = z.infer<typeof GenerateComprehensiveReportOutputSchema>;

export async function generateComprehensiveReport(
  input: GenerateComprehensiveReportInput
): Promise<GenerateComprehensiveReportOutput> {
  return generateComprehensiveReportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateComprehensiveReportPrompt',
  input: {schema: GenerateComprehensiveReportInputSchema},
  output: {schema: GenerateComprehensiveReportOutputSchema},
  prompt: `You are a skilled data analyst in healthcare management. Generate a comprehensive report on Akhade tent emergency bed availability.

  Report should be structured with a title, introduction, key findings (using bullet points), and a conclusion.

  Consider the following factors in your analysis:
  - Hospital Location: {{{hospitalLocation}}}
  - Current Healthcare Demands: {{{healthcareDemands}}}
  - Ongoing Emergencies: {{{ongoingEmergencies}}}

  Use the following data to generate the report:
  - Total Beds: {{{totalBeds}}}
  - Occupied Beds: {{{occupiedBeds}}}
  - Available Beds: {{(totalBeds - occupiedBeds)}}

  Ensure the data is accurate and relevant. Avoid speculation.

  Output should be structured as a JSON object conforming to the following schema:  {
  "reportTitle": "string",
  "introduction": "string",
  "findings": ["string", "string"],  // Array of key findings as bullet points
  "conclusion": "string"}

  Ensure that the findings array contains strings which start with a bullet point. Use * as the bullet point character.
`,
});

const generateComprehensiveReportFlow = ai.defineFlow(
  {
    name: 'generateComprehensiveReportFlow',
    inputSchema: GenerateComprehensiveReportInputSchema,
    outputSchema: GenerateComprehensiveReportOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

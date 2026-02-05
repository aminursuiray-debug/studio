'use server';

/**
 * @fileOverview A meeting notes generation AI agent.
 *
 * - generateMeetingNotes - A function that handles the meeting notes generation process.
 * - GenerateMeetingNotesInput - The input type for the generateMeetingNotes function.
 * - GenerateMeetingNotesOutput - The return type for the generateMeetingNotes function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateMeetingNotesInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      "The audio recording of the meeting, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type GenerateMeetingNotesInput = z.infer<typeof GenerateMeetingNotesInputSchema>;

const GenerateMeetingNotesOutputSchema = z.object({
  summary: z.string().describe('The summarized meeting notes.'),
  actionItems: z.string().describe('The action items extracted from the meeting.'),
});
export type GenerateMeetingNotesOutput = z.infer<typeof GenerateMeetingNotesOutputSchema>;

export async function generateMeetingNotes(input: GenerateMeetingNotesInput): Promise<GenerateMeetingNotesOutput> {
  return generateMeetingNotesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateMeetingNotesPrompt',
  input: {schema: GenerateMeetingNotesInputSchema},
  output: {schema: GenerateMeetingNotesOutputSchema},
  prompt: `You are an AI assistant tasked with generating meeting notes from audio recordings.

  Please provide a summary of the meeting and extract any action items.

  Audio Recording: {{media url=audioDataUri}}
  `,
});

const generateMeetingNotesFlow = ai.defineFlow(
  {
    name: 'generateMeetingNotesFlow',
    inputSchema: GenerateMeetingNotesInputSchema,
    outputSchema: GenerateMeetingNotesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

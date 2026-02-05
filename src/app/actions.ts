'use server';

import type { GenerateMeetingNotesOutput } from '@/ai/flows/generate-meeting-notes';
import { generateMeetingNotes } from '@/ai/flows/generate-meeting-notes';
import { z } from 'zod';

const resultSchema = z.object({
  summary: z.string(),
  actionItems: z.string(),
});

type FormState = {
  success: boolean;
  message: string;
  data?: GenerateMeetingNotesOutput;
};

export async function handleGenerateNotes(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const audioDataUri = formData.get('audioDataUri') as string;

  if (!audioDataUri) {
    return { success: false, message: 'Audio data is missing.' };
  }

  try {
    const result = await generateMeetingNotes({ audioDataUri });
    const validatedResult = resultSchema.safeParse(result);

    if (!validatedResult.success) {
      return {
        success: false,
        message: 'Invalid data format from AI.',
      };
    }
    return {
      success: true,
      message: 'Successfully generated notes.',
      data: validatedResult.data,
    };
  } catch (e) {
    const error = e instanceof Error ? e.message : 'An unknown error occurred';
    return { success: false, message: `Failed to generate notes: ${error}` };
  }
}

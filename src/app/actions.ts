'use server';

import type { GenerateMeetingNotesOutput } from '@/ai/flows/generate-meeting-notes';
import { generateMeetingNotes } from '@/ai/flows/generate-meeting-notes';
import { z } from 'zod';
import type { GenerateImageDescriptionOutput } from '@/ai/flows/generate-image-description';
import { generateImageDescription } from '@/ai/flows/generate-image-description';

const meetingNotesResultSchema = z.object({
  summary: z.string(),
  actionItems: z.string(),
});

type MeetingNotesFormState = {
  success: boolean;
  message: string;
  data?: GenerateMeetingNotesOutput;
};

export async function handleGenerateNotes(
  prevState: MeetingNotesFormState,
  formData: FormData
): Promise<MeetingNotesFormState> {
  const audioDataUri = formData.get('audioDataUri') as string;

  if (!audioDataUri) {
    return { success: false, message: 'Audio data is missing.' };
  }

  try {
    const result = await generateMeetingNotes({ audioDataUri });
    const validatedResult = meetingNotesResultSchema.safeParse(result);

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

const imageDescriptionResultSchema = z.object({
  description: z.string(),
});

type ImageDescriptionFormState = {
  success: boolean;
  message: string;
  data?: GenerateImageDescriptionOutput;
};

export async function handleGenerateImageDescription(
  prevState: ImageDescriptionFormState,
  formData: FormData
): Promise<ImageDescriptionFormState> {
  const imageDataUri = formData.get('imageDataUri') as string;

  if (!imageDataUri) {
    return { success: false, message: 'Image data is missing.' };
  }

  try {
    const result = await generateImageDescription({ imageDataUri });
    const validatedResult = imageDescriptionResultSchema.safeParse(result);

    if (!validatedResult.success) {
      return {
        success: false,
        message: 'Invalid data format from AI.',
      };
    }
    return {
      success: true,
      message: 'Successfully generated description.',
      data: validatedResult.data,
    };
  } catch (e) {
    const error = e instanceof Error ? e.message : 'An unknown error occurred';
    return { success: false, message: `Failed to generate description: ${error}` };
  }
}

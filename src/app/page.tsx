import ImageDescriptionClient from '@/components/image-description-client';
import VoiceNoteClient from '@/components/voice-note-client';

export default function Home() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center bg-background p-4 sm:p-8">
      <div className="w-full max-w-4xl">
        <header className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground font-headline">
            AI Playground
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Generate notes from your voice, or descriptions from your images.
          </p>
        </header>
        <div className="space-y-12">
          <VoiceNoteClient />
          <div className="relative">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-background px-3 text-base font-medium text-muted-foreground">
                OR
              </span>
            </div>
          </div>
          <ImageDescriptionClient />
        </div>
      </div>
    </main>
  );
}

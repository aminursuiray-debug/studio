import VoiceNoteClient from '@/components/voice-note-client';

export default function Home() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 sm:p-8">
      <div className="w-full max-w-4xl">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground font-headline">
            VoiceNote
          </h1>
          <p className="text-muted-foreground mt-2">
            Record your voice, get instant transcriptions, and generate AI-powered notes.
          </p>
        </header>
        <VoiceNoteClient />
      </div>
    </main>
  );
}

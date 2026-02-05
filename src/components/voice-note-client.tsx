'use client';

import { handleGenerateNotes } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Loader2, Mic, Sparkles, Square } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useFormState } from 'react-dom';

type GeneratedNotes = {
  summary: string;
  actionItems: string;
};

export default function VoiceNoteClient() {
  const { toast } = useToast();
  const [isRecording, setIsRecording] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [isClientLoaded, setIsClientLoaded] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const accumulatedTranscriptRef = useRef('');
  const audioDataUriRef = useRef<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const [formState, formAction] = useFormState(handleGenerateNotes, {
    success: false,
    message: '',
  });

  const [generatedNotes, setGeneratedNotes] = useState<GeneratedNotes | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    setIsClientLoaded(true);
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition || !navigator.mediaDevices) {
      toast({
        variant: 'destructive',
        title: 'Browser Not Supported',
        description: 'Speech recognition or media recording is not available in your browser.',
      });
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }
      accumulatedTranscriptRef.current += finalTranscript;
      setTranscription(accumulatedTranscriptRef.current + interimTranscript);
    };

    recognition.onerror = (event) => {
      toast({
        variant: 'destructive',
        title: 'Transcription Error',
        description: `An error occurred during transcription: ${event.error}`,
      });
    };

    recognitionRef.current = recognition;
  }, [toast]);

  useEffect(() => {
    setIsGenerating(false);
    if (formState.success && formState.data) {
      toast({
        title: 'Success!',
        description: 'Your notes have been generated.',
      });
      setGeneratedNotes(formState.data);
    } else if (!formState.success && formState.message) {
      // Don't show toast on initial load
      if (formState.message !== '') {
          toast({
              variant: 'destructive',
              title: 'Generation Failed',
              description: formState.message,
          });
      }
    }
  }, [formState, toast]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      accumulatedTranscriptRef.current = '';
      setTranscription('');
      setGeneratedNotes(null);
      audioDataUriRef.current = null;

      mediaRecorderRef.current = new MediaRecorder(stream);
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };
      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          audioDataUriRef.current = reader.result as string;
        };
        audioChunksRef.current = [];
        stream.getTracks().forEach((track) => track.stop()); // Stop microphone access
      };

      mediaRecorderRef.current.start();
      recognitionRef.current?.start();
      setIsRecording(true);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Microphone Access Denied',
        description: 'Please allow microphone access to use this feature.',
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recognitionRef.current) {
      mediaRecorderRef.current.stop();
      recognitionRef.current.stop();
      setIsRecording(false);
      setTranscription(accumulatedTranscriptRef.current);
    }
  };

  const handleRecordClick = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const handleGenerateClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (formRef.current) {
        setIsGenerating(true);
        setGeneratedNotes(null);
        formRef.current.requestSubmit();
    }
  };
  
  const canGenerate = !isRecording && (transcription.trim().length > 0 || audioDataUriRef.current) && !isGenerating;

  return (
    <>
      <Card className="w-full shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>{isRecording ? 'Recording...' : 'Record Audio'}</span>
            {isRecording && <div className="w-3 h-3 rounded-full bg-destructive animate-pulse-red" />}
          </CardTitle>
          <CardDescription>
            {isRecording
              ? 'Speak now. We are transcribing your voice in real-time.'
              : 'Click the record button to start. Edit the transcription before generating notes.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="Your transcription will appear here..."
            className="min-h-[200px] text-base"
            value={transcription}
            onChange={(e) => setTranscription(e.target.value)}
            readOnly={isRecording}
          />
        </CardContent>
        <CardFooter className="flex-col sm:flex-row gap-4">
          <Button onClick={handleRecordClick} size="lg" className="w-full sm:w-auto" disabled={!isClientLoaded}>
            {isRecording ? (
              <>
                <Square className="mr-2 h-5 w-5" /> Stop Recording
              </>
            ) : (
              <>
                <Mic className="mr-2 h-5 w-5" /> Start Recording
              </>
            )}
          </Button>

          <form action={formAction} ref={formRef} className="w-full sm:w-auto">
            <input type="hidden" name="audioDataUri" value={audioDataUriRef.current || ''} />
            <Button
              type="button"
              onClick={handleGenerateClick}
              size="lg"
              className={cn("w-full sm:w-auto bg-accent hover:bg-accent/90 text-accent-foreground")}
              disabled={!canGenerate}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Generating...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-5 w-5" /> Generate Notes
                </>
              )}
            </Button>
          </form>
        </CardFooter>
      </Card>

      {generatedNotes && (
        <Card className="w-full shadow-lg mt-8">
          <CardHeader>
            <CardTitle>AI Generated Notes</CardTitle>
            <CardDescription>Here is the summary and action items from your recording.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-2">Summary</h3>
              <p className="text-muted-foreground whitespace-pre-wrap">{generatedNotes.summary}</p>
            </div>
            <Separator />
            <div>
              <h3 className="text-lg font-semibold mb-2">Action Items</h3>
              <p className="text-muted-foreground whitespace-pre-wrap">{generatedNotes.actionItems}</p>
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
}

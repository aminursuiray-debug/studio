'use client';

import { handleGenerateImageDescription } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Loader2, Sparkles } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { useFormState } from 'react-dom';

type GeneratedDescription = {
  description: string;
};

export default function ImageDescriptionClient() {
  const { toast } = useToast();
  const [imageDataUri, setImageDataUri] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isClientLoaded, setIsClientLoaded] = useState(false);

  const formRef = useRef<HTMLFormElement>(null);

  const [formState, formAction] = useFormState(handleGenerateImageDescription, {
    success: false,
    message: '',
  });

  const [generatedDescription, setGeneratedDescription] = useState<GeneratedDescription | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    setIsClientLoaded(true);
  }, []);

  useEffect(() => {
    setIsGenerating(false);
    if (formState.success && formState.data) {
      toast({
        title: 'Success!',
        description: 'Your image description has been generated.',
      });
      setGeneratedDescription(formState.data);
    } else if (!formState.success && formState.message) {
      if (formState.message !== '') {
        toast({
          variant: 'destructive',
          title: 'Generation Failed',
          description: formState.message,
        });
      }
    }
  }, [formState, toast]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setGeneratedDescription(null);
      setImageDataUri(null);
      setPreviewUrl(null);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageDataUri(reader.result as string);
        setPreviewUrl(URL.createObjectURL(file));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerateClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (formRef.current) {
      setIsGenerating(true);
      setGeneratedDescription(null);
      formRef.current.requestSubmit();
    }
  };
  
  const canGenerate = !!imageDataUri && !isGenerating;

  return (
    <>
      <Card className="w-full shadow-lg">
        <CardHeader>
          <CardTitle>Describe Image</CardTitle>
          <CardDescription>Upload an image and get an AI-generated description.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input type="file" accept="image/*" onChange={handleFileChange} disabled={isGenerating || !isClientLoaded} />
          {previewUrl && (
            <div className="flex justify-center p-4 border rounded-lg bg-muted/50">
              <Image src={previewUrl} alt="Image preview" width={300} height={300} className="rounded-lg object-contain max-h-[300px] w-auto" />
            </div>
          )}
        </CardContent>
        <CardFooter className="flex-col sm:flex-row gap-4">
          <form action={formAction} ref={formRef} className="w-full sm:w-auto">
            <input type="hidden" name="imageDataUri" value={imageDataUri || ''} />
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
                  <Sparkles className="mr-2 h-5 w-5" /> Generate Description
                </>
              )}
            </Button>
          </form>
        </CardFooter>
      </Card>

      {generatedDescription && (
        <Card className="w-full shadow-lg mt-8">
          <CardHeader>
            <CardTitle>AI Generated Description</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <p className="text-muted-foreground whitespace-pre-wrap">{generatedDescription.description}</p>
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
}


"use client";

import { useState, useRef, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Wand2, Plus, X, Loader2, Upload, Mic, Trash2, StopCircle, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";


type MeetingFormProps = {
  title: string;
  setTitle: (value: string) => void;
  transcript: string;
  setTranscript: (value: string) => void;
  participants: string[];
  addParticipant: (name: string) => void;
  removeParticipant: (name: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
  audioFile: File | null;
  setAudioFile: (file: File | null) => void;
};

export function MeetingForm({
  title,
  setTitle,
  transcript,
  setTranscript,
  participants,
  addParticipant,
  removeParticipant,
  onSubmit,
  isLoading,
  audioFile,
  setAudioFile,
}: MeetingFormProps) {
  const [participantName, setParticipantName] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const [isMicAvailable, setIsMicAvailable] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Check for microphone availability in a secure context
    if (typeof window !== 'undefined' && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      setIsMicAvailable(true);
    }
  }, []);

  const handleAddParticipant = () => {
    if (participantName.trim()) {
      addParticipant(participantName.trim());
      setParticipantName("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddParticipant();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAudioFile(file);
    }
  };
  
  const removeAudioFile = () => {
    setAudioFile(null);
    if(fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const startRecording = async () => {
    if (!isMicAvailable) {
       toast({
        title: "Microphone Not Available",
        description: "Audio recording requires a secure connection (HTTPS) and microphone permissions.",
        variant: "destructive",
      });
      return;
    }
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if(event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const audioFile = new File([audioBlob], `recording-${Date.now()}.webm`, { type: 'audio/webm' });
        setAudioFile(audioFile);
        
        // Stop all tracks to turn off the microphone indicator
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setAudioFile(null); // Clear any existing audio file
      setTranscript(''); // Clear transcript
    } catch (err) {
      console.error("Error accessing microphone:", err);
       toast({
        title: "Microphone Access Denied",
        description: "Please allow microphone access in your browser settings to record audio.",
        variant: "destructive",
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>New Meeting Analysis</CardTitle>
        <CardDescription>
          Provide a meeting transcript or audio file to get started.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
            <label htmlFor="title" className="font-medium text-foreground">
              Meeting Title
            </label>
            <Input
              id="title"
              placeholder="e.g. Weekly Sync"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isLoading}
            />
        </div>
        
        <div className="space-y-2">
            <label htmlFor="participants" className="font-medium text-foreground">
              Participants
            </label>
             <div className="flex gap-2">
              <Input
                id="participants"
                placeholder="Enter participant name"
                value={participantName}
                onChange={(e) => setParticipantName(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
              />
              <Button
                variant="outline"
                onClick={handleAddParticipant}
                disabled={isLoading || !participantName.trim()}
                aria-label="Add participant"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 pt-2 min-h-[2.25rem]">
              {participants.map((p) => (
                <Badge key={p} variant="secondary" className="pl-2 pr-1">
                  {p}
                  <button
                    onClick={() => removeParticipant(p)}
                    className="ml-1 rounded-full p-0.5 hover:bg-muted-foreground/20"
                    aria-label={`Remove ${p}`}
                    disabled={isLoading}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="transcript" className="font-medium text-foreground">
            Meeting Content
          </label>
           <div className="relative">
            <Textarea
              id="transcript"
              placeholder="Paste your meeting transcript here..."
              className="h-48 resize-none"
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              disabled={isLoading || !!audioFile || isRecording}
            />
            {audioFile && (
               <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center rounded-md">
                  <Mic className="h-8 w-8 text-muted-foreground" />
                  <p className="mt-2 text-sm font-medium text-muted-foreground">{audioFile.name}</p>
                   <Button variant="ghost" size="sm" onClick={removeAudioFile} className="mt-2 text-destructive hover:text-destructive">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Remove
                  </Button>
              </div>
            )}
             {isRecording && (
               <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center rounded-md">
                  <Mic className="h-8 w-8 text-destructive animate-pulse" />
                  <p className="mt-2 text-sm font-medium text-destructive">Recording...</p>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="flex-grow border-t border-border"></div>
            <span>OR</span>
            <div className="flex-grow border-t border-border"></div>
          </div>
           <Input
              id="audio-upload"
              type="file"
              ref={fileInputRef}
              className="hidden"
              onChange={handleFileChange}
              accept="audio/*"
              disabled={isLoading || isRecording}
            />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <Button 
                variant="outline" 
                onClick={() => fileInputRef.current?.click()} 
                disabled={isLoading || isRecording} 
            >
              <Upload className="mr-2 h-4 w-4" />
              Upload Audio File
            </Button>
            {isRecording ? (
               <Button
                  variant="destructive"
                  onClick={stopRecording}
                  disabled={isLoading}
                >
                  <StopCircle className="mr-2 h-4 w-4" />
                  Stop Recording
                </Button>
            ) : (
              <Button 
                  variant="outline" 
                  onClick={startRecording}
                  disabled={isLoading || !isMicAvailable}
              >
                {isMicAvailable ? <Mic className="mr-2 h-4 w-4" /> : <AlertCircle className="mr-2 h-4 w-4 text-destructive" />}
                Record Audio
              </Button>
            )}
          </div>
        </div>

        <div className="flex justify-center pt-4">
          <Button
            size="lg"
            variant="secondary"
            onClick={onSubmit}
            disabled={isLoading || (!transcript.trim() && !audioFile) || isRecording}
            className="bg-primary text-primary-foreground hover:bg-primary/90 w-full sm:w-auto"
          >
            {isLoading ? (
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            ) : (
              <Wand2 className="mr-2 h-5 w-5" />
            )}
            <span>{isLoading ? "Analyzing..." : "Analyze Meeting"}</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

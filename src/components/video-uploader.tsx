"use client";

import { ChangeEvent } from "react";
import { Upload } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

interface VideoUploaderProps {
  file: File | null;
  onFileChange: (file: File | null) => void;
}

/**
 * Upload card responsible for selecting the source video file.
 */
export function VideoUploader({ file, onFileChange }: VideoUploaderProps) {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0] ?? null;
    onFileChange(selectedFile);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>1. Upload Video</CardTitle>
        <CardDescription>
          MP4 works best. Keep files under 200 MB for stable browser-side processing.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <Label htmlFor="video-file">Video File</Label>
        <input
          id="video-file"
          type="file"
          accept="video/*,video/mp4"
          onChange={handleChange}
          className="block w-full text-sm text-slate-300 file:mr-4 file:rounded-md file:border-0 file:bg-cyan-500 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-slate-950 hover:file:bg-cyan-400"
        />
        <div className="rounded-md border border-slate-800 bg-slate-900/60 p-3 text-sm text-slate-300">
          {file ? `Selected: ${file.name}` : "No file selected yet."}
        </div>
        <Button type="button" variant="outline" className="w-full" onClick={() => onFileChange(null)}>
          <Upload className="mr-2 h-4 w-4" />
          Clear Selection
        </Button>
      </CardContent>
    </Card>
  );
}

"use client";

import { ExternalLink, KeyRound } from "lucide-react";
import { PROVIDER_LINKS } from "@/constants";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface KeySetupProps {
  deepgramKey: string;
  googleKey: string;
  onDeepgramKeyChange: (value: string) => void;
  onGoogleKeyChange: (value: string) => void;
}

/**
 * API key panel with direct provider onboarding links.
 */
export function KeySetup({
  deepgramKey,
  googleKey,
  onDeepgramKeyChange,
  onGoogleKeyChange,
}: KeySetupProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>2. API Keys</CardTitle>
        <CardDescription>
          Deepgram is required. Google Translation is optional for English subtitle lines.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-2">
          <Label htmlFor="deepgram-key">Deepgram API Key</Label>
          <Input
            id="deepgram-key"
            type="password"
            value={deepgramKey}
            onChange={(event) => onDeepgramKeyChange(event.target.value)}
            placeholder="Required"
          />
          <Button asChild variant="secondary" className="justify-start">
            <a href={PROVIDER_LINKS.deepgram} target="_blank" rel="noreferrer noopener">
              <ExternalLink className="mr-2 h-4 w-4" />
              Get Deepgram Key
            </a>
          </Button>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="google-key">Google Translation API Key</Label>
          <Input
            id="google-key"
            type="password"
            value={googleKey}
            onChange={(event) => onGoogleKeyChange(event.target.value)}
            placeholder="Optional"
          />
          <Button asChild variant="secondary" className="justify-start">
            <a
              href={PROVIDER_LINKS.googleTranslate}
              target="_blank"
              rel="noreferrer noopener"
            >
              <ExternalLink className="mr-2 h-4 w-4" />
              Enable Google Translation API
            </a>
          </Button>
        </div>

        <p className="flex items-start text-xs text-slate-400">
          <KeyRound className="mr-2 mt-0.5 h-3.5 w-3.5 shrink-0" />
          Keys are stored in browser localStorage and automatically cleared when you close the tab.
        </p>
      </CardContent>
    </Card>
  );
}

"use client";

import { PLAYBACK_SPEEDS } from "@/constants";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

interface PlaybackSpeedControlProps {
  value: number;
  onChange: (value: number) => void;
}

/**
 * Explicit playback speed selector requested by the product flow.
 */
export function PlaybackSpeedControl({
  value,
  onChange,
}: PlaybackSpeedControlProps) {
  return (
    <div className="grid gap-2">
      <Label>Playback Speed</Label>
      <Select value={String(value)} onValueChange={(next) => onChange(Number(next))}>
        <SelectTrigger>
          <SelectValue placeholder="Select speed" />
        </SelectTrigger>
        <SelectContent>
          {PLAYBACK_SPEEDS.map((speed) => (
            <SelectItem key={speed} value={String(speed)}>
              {speed}x
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

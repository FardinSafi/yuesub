"use client";

import { SUBTITLE_MODE_OPTIONS } from "@/constants";
import type { SubtitleMode } from "@/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

interface SubtitleModeToggleProps {
  mode: SubtitleMode;
  onModeChange: (mode: SubtitleMode) => void;
}

/**
 * Subtitle rendering mode selector.
 */
export function SubtitleModeToggle({ mode, onModeChange }: SubtitleModeToggleProps) {
  return (
    <div className="grid gap-2">
      <Label>Subtitle Display Mode</Label>
      <Select value={mode} onValueChange={(value) => onModeChange(value as SubtitleMode)}>
        <SelectTrigger>
          <SelectValue placeholder="Select a subtitle mode" />
        </SelectTrigger>
        <SelectContent>
          {SUBTITLE_MODE_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

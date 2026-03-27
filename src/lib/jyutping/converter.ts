import toJyutping from "to-jyutping";

/**
 * Converts Traditional Chinese text into space-delimited Jyutping syllables.
 * The library returns token pairs, so we normalize missing syllables cleanly.
 */
export function convertToJyutping(text: string): string {
  const tokens = toJyutping.getJyutpingList(text);
  return tokens
    .map(([char, pronunciation]) => pronunciation?.trim() || char)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

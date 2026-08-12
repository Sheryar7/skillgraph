import { Injectable } from '@nestjs/common';

export interface ChunkOptions {
  chunkSize?: number;    // Maximum characters per chunk
  chunkOverlap?: number; // Character overlap between adjacent chunks
}

@Injectable()
export class ChunkerService {
  /**
   * Splits a large body of text into smaller overlapping chunks.
   */
  splitText(text: string, options: ChunkOptions = {}): string[] {
    const chunkSize = options.chunkSize || 500;
    const chunkOverlap = options.chunkOverlap || 50;

    if (!text || text.trim().length === 0) {
      return [];
    }

    // Clean up excessive whitespace and line breaks
    const cleanedText = text.replace(/\s+/g, ' ').trim();
    const chunks: string[] = [];

    let startIndex = 0;

    while (startIndex < cleanedText.length) {
      const endIndex = startIndex + chunkSize;
      const chunk = cleanedText.slice(startIndex, endIndex);

      chunks.push(chunk);

      // Advance by chunkSize minus overlap to maintain continuous context
      startIndex += chunkSize - chunkOverlap;
    }

    return chunks;
  }
}
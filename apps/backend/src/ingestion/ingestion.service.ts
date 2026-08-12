import { Injectable, Logger } from '@nestjs/common';
import { TextExtractorService } from './text-extractor.service';
import { ChunkerService } from './chunker.service';

@Injectable()
export class IngestionService {
  private readonly logger = new Logger(IngestionService.name);

  constructor(
    private readonly textExtractor: TextExtractorService,
    private readonly chunker: ChunkerService,
  ) {}

  /**
   * Process an uploaded file from raw buffer to chunked text strings.
   */
  async processFile(file: Express.Multer.File) {
    this.logger.log(`Processing file: ${file.originalname}`);

    // 1. Extract raw text from file
    const rawText = await this.textExtractor.extractText(file);
    this.logger.log(`Extracted ${rawText.length} characters of raw text.`);

    // 2. Break raw text into chunks
    const chunks = this.chunker.splitText(rawText, {
      chunkSize: 500,
      chunkOverlap: 50,
    });

    this.logger.log(`Generated ${chunks.length} text chunks.`);

    return {
      fileName: file.originalname,
      fileType: file.mimetype,
      totalCharacters: rawText.length,
      totalChunks: chunks.length,
      chunks, // Array of strings ready to be sent to embedding service
    };
  }
}
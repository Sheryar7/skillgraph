import { Module } from '@nestjs/common';
import { TextExtractorService } from './text-extractor.service';
import { ChunkerService } from './chunker.service';
import { IngestionService } from './ingestion.service';

@Module({
  providers: [TextExtractorService, ChunkerService, IngestionService],
  exports: [IngestionService], // Export so Documents module can use it later
})
export class IngestionModule {}
import { Module } from '@nestjs/common';
import { EmbeddingsService } from './embeddings.service';

@Module({
  providers: [EmbeddingsService],
  exports: [EmbeddingsService], // Export so Documents and Retrieval modules can use it
})
export class EmbeddingsModule {}
import { Module } from '@nestjs/common';
import { DocumentsController } from './documents.controller';
import { DocumentsService } from './documents.service';
import { DocumentsRepository } from './documents.repository';
import { IngestionModule } from '../ingestion/ingestion.module';
import { EmbeddingsModule } from '../embeddings/embeddings.module';
import { SupabaseService } from '../supabase.service';

@Module({
  imports: [IngestionModule, EmbeddingsModule],
  controllers: [DocumentsController],
  providers: [DocumentsService, DocumentsRepository, SupabaseService],
  exports: [DocumentsService],
})
export class DocumentsModule {}
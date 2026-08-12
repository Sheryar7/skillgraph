import { Injectable, Logger, InternalServerErrorException } from '@nestjs/common';
import { DocumentsRepository } from './documents.repository';
import { IngestionService } from '../ingestion/ingestion.service';
import { EmbeddingsService } from '../embeddings/embeddings.service';

@Injectable()
export class DocumentsService {
  private readonly logger = new Logger(DocumentsService.name);

  constructor(
    private readonly repository: DocumentsRepository,
    private readonly ingestionService: IngestionService,
    private readonly embeddingsService: EmbeddingsService,
  ) {}

  /**
   * Process uploaded document end-to-end:
   * Record -> Parse & Chunk -> Embed -> Store Chunks -> Mark Completed
   */
  async uploadAndProcessDocument(file: Express.Multer.File) {
    this.logger.log(`Starting processing for: ${file.originalname}`);

    // 1. Create document entry in database
    const doc = await this.repository.createDocument({
      name: file.originalname,
      fileType: file.mimetype,
      status: 'PROCESSING',
    });

    try {
      // 2. Extract text and split into chunks
      const ingestionResult = await this.ingestionService.processFile(file);

      // 3. Generate embeddings for each chunk
      const embeddings = await this.embeddingsService.generateBatchEmbeddings(
        ingestionResult.chunks,
      );

      // 4. Map chunks with their corresponding vector embeddings
      const chunkRecords = ingestionResult.chunks.map((content, index) => ({
        documentId: doc.id,
        content,
        chunkIndex: index,
        metadata: {
          fileName: file.originalname,
          totalChunks: ingestionResult.chunks.length,
        },
        embedding: embeddings[index],
      }));

      // 5. Store chunks in database
      await this.repository.createChunks(chunkRecords);

      // 6. Mark document status as COMPLETED
      await this.repository.updateStatus(doc.id, 'COMPLETED');

      this.logger.log(`Successfully processed and stored document: ${doc.id}`);

      return {
        message: 'Document uploaded and processed successfully!',
        documentId: doc.id,
        totalChunksProcessed: ingestionResult.chunks.length,
      };
    } catch (error) {
      this.logger.error(`Failed to process document ${doc.id}:`, error);
      await this.repository.updateStatus(doc.id, 'FAILED');
      throw error;
    }
  }

  /**
   * Query document chunks using vector similarity search
   */
  async queryDocuments(queryDto: { question: string; workspaceId?: string }) {
    this.logger.log(`Processing search query: "${queryDto.question}"`);

    try {
      // 1. Convert user query into a vector embedding
      const queryEmbedding = await this.embeddingsService.generateEmbedding(
        queryDto.question,
      );

      // 2. Query repository/vector store for matching chunks
      const matches = await this.repository.matchChunks({
        embedding: queryEmbedding,
        matchThreshold: 0.3,
        matchCount: 5,
      });

      return {
        success: true,
        question: queryDto.question,
        chunksRetrieved: matches?.length || 0,
        results: matches,
      };
    } catch (error: any) {
      this.logger.error(`Failed to execute query search:`, error);
      throw new InternalServerErrorException(
        error.message || 'Failed to query documents',
      );
    }
  }

  async getAllDocuments() {
    return this.repository.findAll();
  }
}
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { SupabaseService } from '../supabase.service';

export interface CreateDocumentData {
  name: string;
  fileType: string;
  storagePath?: string;
  status?: string;
}

export interface CreateChunkData {
  documentId: string;
  content: string;
  chunkIndex: number;
  metadata: Record<string, any>;
  embedding: number[];
}

export interface MatchChunksParams {
  embedding: number[];
  matchThreshold?: number;
  matchCount?: number;
}

@Injectable()
export class DocumentsRepository {
  constructor(private readonly supabaseService: SupabaseService) {}

  /**
   * Insert a main document entry into the `documents` table.
   */
  async createDocument(data: CreateDocumentData) {
    const client = this.supabaseService.getClient();
    const { data: doc, error } = await client
      .from('documents')
      .insert({
        name: data.name,
        file_type: data.fileType,
        storage_path: data.storagePath || null,
        status: data.status || 'PROCESSING',
      })
      .select()
      .single();

    if (error) {
      throw new InternalServerErrorException(
        `Failed to create document record: ${error.message}`,
      );
    }

    return doc;
  }

  /**
   * Insert processed chunks with vector embeddings into `document_chunks`.
   */
  async createChunks(chunks: CreateChunkData[]) {
    const client = this.supabaseService.getClient();

    const records = chunks.map((c) => ({
      document_id: c.documentId,
      content: c.content,
      chunk_index: c.chunkIndex,
      metadata: c.metadata,
      embedding: c.embedding,
    }));

    const { data, error } = await client
      .from('document_chunks')
      .insert(records)
      .select('id, document_id, chunk_index');

    if (error) {
      throw new InternalServerErrorException(
        `Failed to store document chunks: ${error.message}`,
      );
    }

    return data;
  }

  /**
   * Perform vector similarity search against stored document chunks using pgvector RPC.
   */
  async matchChunks({
    embedding,
    matchThreshold = 0.3,
    matchCount = 5,
  }: MatchChunksParams) {
    const client = this.supabaseService.getClient();

    const { data, error } = await client.rpc('match_document_chunks', {
      query_embedding: embedding,
      match_threshold: matchThreshold,
      match_count: matchCount,
    });

    if (error) {
      throw new InternalServerErrorException(
        `Failed to search document chunks: ${error.message}`,
      );
    }

    return data;
  }

  /**
   * Update status of a document (e.g. 'COMPLETED' or 'FAILED').
   */
  async updateStatus(documentId: string, status: string) {
    const client = this.supabaseService.getClient();
    const { error } = await client
      .from('documents')
      .update({ status })
      .eq('id', documentId);

    if (error) {
      throw new InternalServerErrorException(
        `Failed to update status: ${error.message}`,
      );
    }
  }

  /**
   * Get all uploaded documents.
   */
  async findAll() {
    const client = this.supabaseService.getClient();
    const { data, error } = await client
      .from('documents')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      throw new InternalServerErrorException(
        `Failed to fetch documents: ${error.message}`,
      );
    }

    return data;
  }
}
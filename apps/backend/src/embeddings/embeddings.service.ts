import { Injectable, Logger, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI } from '@google/genai';

@Injectable()
export class EmbeddingsService {
  private readonly logger = new Logger(EmbeddingsService.name);
  private ai: GoogleGenAI;

  constructor(private configService: ConfigService) {
    const apiKey =
      this.configService.get<string>('GEMINI_API_KEY') || process.env.GEMINI_API_KEY;

    if (!apiKey) {
      this.logger.warn('GEMINI_API_KEY is missing in environment variables!');
    }

    // Initialize with standard API key configuration
    this.ai = new GoogleGenAI({ apiKey: apiKey || '' });
  }

  private extractEmbeddingVector(response: unknown): number[] | null {
    const embeddingResponse = response as {
      embedding?: { values?: unknown[] } | null;
      embeddings?: Array<{ values?: unknown[] } | null> | null;
    };

    const embedding =
      embeddingResponse.embedding ?? embeddingResponse.embeddings?.[0];
    const values = embedding?.values;

    if (!Array.isArray(values)) {
      return null;
    }

    const normalizedValues = values
      .map((value) => Number(value))
      .filter((value) => Number.isFinite(value));

    return normalizedValues.length > 0 ? normalizedValues : null;
  }

  private async embedTextWithFallback(
    text: string,
    context: string,
  ): Promise<{ embeddingValues: number[]; model: string }> {
    const candidateModels = [
      'gemini-embedding-001',
      'text-embedding-004',
      'embedding-001',
    ];

    for (const model of candidateModels) {
      try {
        const response = await this.ai.models.embedContent({
          model,
          contents: text,
          config: {
            outputDimensionality: 768,
          },
        } as any);

        const embeddingValues = this.extractEmbeddingVector(response);

        if (embeddingValues && embeddingValues.length > 0) {
          this.logger.log(
            `Generated embedding with model ${model} for ${context}.`,
          );
          return { embeddingValues, model };
        }

        this.logger.warn(
          `Embedding model ${model} returned no values for ${context}.`,
        );
      } catch (error: any) {
        const message = error?.message || String(error);
        const isModelIssue =
          /not found|unsupported|404|invalid model|model .* not|403|disabled|PERMISSION_DENIED/i.test(
            message,
          );

        if (isModelIssue) {
          this.logger.warn(
            `Embedding model ${model} failed for ${context}: ${message}. Trying next candidate...`,
          );
          continue;
        }

        this.logger.error(
          `Embedding request failed for ${context} with model ${model}: ${message}`,
          error?.stack,
        );
        throw error;
      }
    }

    throw new Error(
      `Unable to generate embeddings for ${context} using supported models.`,
    );
  }

  async generateEmbedding(text: string): Promise<number[]> {
    const { embeddingValues } = await this.embedTextWithFallback(
      text,
      'single embedding generation',
    );
    return embeddingValues;
  }

  async generateBatchEmbeddings(chunks: string[]): Promise<number[][]> {
    this.logger.log(`Generating embeddings for ${chunks.length} chunks...`);

    const embeddings: number[][] = [];
    for (let i = 0; i < chunks.length; i++) {
      const vector = await this.generateEmbedding(chunks[i]);
      embeddings.push(vector);
    }

    return embeddings;
  }
}
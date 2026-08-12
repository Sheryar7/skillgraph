import { Injectable, BadRequestException, Logger } from '@nestjs/common';

@Injectable()
export class TextExtractorService {
  private readonly logger = new Logger(TextExtractorService.name);

  /**
   * Extracts raw text from an uploaded Express.Multer.File buffer.
   */
  async extractText(file: Express.Multer.File): Promise<string> {
    if (!file || !file.buffer) {
      throw new BadRequestException('Invalid file upload. Buffer is empty.');
    }

    const mimeType = file.mimetype;

    // 1. Handle Plain Text or Markdown files
    if (
      mimeType === 'text/plain' ||
      mimeType === 'text/markdown' ||
      file.originalname.endsWith('.txt') ||
      file.originalname.endsWith('.md')
    ) {
      return file.buffer.toString('utf-8');
    }

    // 2. Handle PDF files
    if (mimeType === 'application/pdf' || file.originalname.endsWith('.pdf')) {
      try {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const pdfModule = require('pdf-parse');

        // Handle modern/forked PDFParse export structure
        if (pdfModule.PDFParse) {
          const parser = new pdfModule.PDFParse({ data: file.buffer });
          const textResult = await parser.getText();
          return textResult.text || textResult;
        }

        // Fallback for standard CJS default function exports
        const parseFn = typeof pdfModule === 'function' ? pdfModule : pdfModule.default;
        const parsed = await parseFn(file.buffer);
        return parsed.text;
      } catch (error: any) {
        this.logger.error('PDF parsing internal error:', error);
        throw new BadRequestException(
          `Failed to parse PDF file contents: ${error?.message || error}`,
        );
      }
    }

    throw new BadRequestException(
      `Unsupported file type: ${mimeType}. Only PDF and plain text files are supported.`,
    );
  }
}
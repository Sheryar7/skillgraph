import {
  Controller,
  Post,
  Get,
  Body,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { DocumentsService } from './documents.service';
import { QueryDocumentDto } from './dto/query-document.dto';

@Controller('documents')
export class DocumentsController {
  private readonly logger = new Logger(DocumentsController.name);

  constructor(private readonly documentsService: DocumentsService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadDocument(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('No file uploaded. Please attach a file.');
    }

    try {
      // Process PDF, generate embeddings, and store in Supabase pgvector
      return await this.documentsService.uploadAndProcessDocument(file);
    } catch (error: any) {
      // Print the EXACT crash stack trace in your backend terminal
      this.logger.error(`Document Upload Failed: ${error.message}`, error.stack);

      // Return a detailed error message to frontend/Postman instead of a blank 500
      throw new InternalServerErrorException(
        error.message || 'Error processing and indexing document context.'
      );
    }
  }

  @Post('query')
  async queryDocuments(@Body() queryDto: QueryDocumentDto) {
    if (!queryDto.question) {
      throw new BadRequestException('A question must be provided.');
    }

    try {
      return await this.documentsService.queryDocuments(queryDto);
    } catch (error: any) {
      this.logger.error(`Query Failed: ${error.message}`, error.stack);
      throw new InternalServerErrorException(error.message || 'Error executing query.');
    }
  }

  @Get()
  async getAllDocuments() {
    try {
      return await this.documentsService.getAllDocuments();
    } catch (error: any) {
      this.logger.error(`Failed to retrieve documents: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Error fetching document list.');
    }
  }
}
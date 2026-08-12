import { IsNotEmpty, IsString, IsOptional } from 'class-validator';

export class QueryDocumentDto {
  @IsString()
  @IsNotEmpty()
  question!: string;

  @IsString()
  @IsOptional()
  workspaceId?: string;
}
import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import * as WebSocket from 'ws';

@Injectable()
export class SupabaseService implements OnModuleInit {
  private readonly logger = new Logger(SupabaseService.name);
  private supabaseClient!: SupabaseClient;

  constructor(private configService: ConfigService) {}

  onModuleInit() {
    // --- DEBUG LOGS START HERE ---
    console.log('Node version:', process.version);
    console.log('Imported ws:', WebSocket);
    console.log('globalThis.WebSocket BEFORE:', globalThis.WebSocket);

    if (!globalThis.WebSocket) {
      (globalThis as any).WebSocket = WebSocket;
    }

    console.log('globalThis.WebSocket AFTER:', globalThis.WebSocket);
    // --- DEBUG LOGS END HERE ---

    const url = this.configService.get<string>('SUPABASE_URL');
    const key = this.configService.get<string>('SUPABASE_SERVICE_ROLE_KEY');

    if (!url || !key) {
      this.logger.error('❌ Supabase URL or Service Role Key missing in .env!');
      return;
    }

    this.supabaseClient = createClient(url, key, {
      auth: {
        persistSession: false,
      },
    });

    this.logger.log('✅ Supabase Client initialized successfully!');
  }

  getClient(): SupabaseClient {
    return this.supabaseClient;
  }
}
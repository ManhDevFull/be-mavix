import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { Pool, QueryResultRow } from "pg";
import { appEnv } from "./env";

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private readonly pool = new Pool({
    connectionString: appEnv.databaseUrl
  });

  async onModuleInit() {
    try {
      await this.query(`
        ALTER TABLE restaurants 
        ADD COLUMN IF NOT EXISTS payment_mode VARCHAR(20) DEFAULT 'postpaid';
      `);
      console.log("--------------------------------------------------");
      console.log("DB SCHEMA: ensured 'payment_mode' in restaurants.");
      console.log("--------------------------------------------------");
    } catch (error) {
      console.error("Failed to ensure payment_mode column:", error);
    }
  }

  async query<T extends QueryResultRow>(text: string, values?: unknown[]) {
    return this.pool.query<T>(text, values);
  }

  async onModuleDestroy() {
    await this.pool.end();
  }
}

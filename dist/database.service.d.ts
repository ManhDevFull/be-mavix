import { OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { QueryResultRow } from "pg";
export declare class DatabaseService implements OnModuleInit, OnModuleDestroy {
    private readonly pool;
    onModuleInit(): Promise<void>;
    query<T extends QueryResultRow>(text: string, values?: unknown[]): Promise<import("pg").QueryResult<T>>;
    onModuleDestroy(): Promise<void>;
}

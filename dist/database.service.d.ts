import { OnModuleDestroy } from "@nestjs/common";
import { QueryResultRow } from "pg";
export declare class DatabaseService implements OnModuleDestroy {
    private readonly pool;
    query<T extends QueryResultRow>(text: string, values?: unknown[]): Promise<import("pg").QueryResult<T>>;
    onModuleDestroy(): Promise<void>;
}

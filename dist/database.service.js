"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DatabaseService = void 0;
const common_1 = require("@nestjs/common");
const pg_1 = require("pg");
const env_1 = require("./env");
let DatabaseService = class DatabaseService {
    constructor() {
        this.pool = new pg_1.Pool({
            connectionString: env_1.appEnv.databaseUrl
        });
    }
    async onModuleInit() {
        try {
            await this.query(`
        ALTER TABLE restaurants 
        ADD COLUMN IF NOT EXISTS payment_mode VARCHAR(20) DEFAULT 'postpaid';
      `);
            console.log("--------------------------------------------------");
            console.log("DB SCHEMA: ensured 'payment_mode' in restaurants.");
            console.log("--------------------------------------------------");
        }
        catch (error) {
            console.error("Failed to ensure payment_mode column:", error);
        }
    }
    async query(text, values) {
        return this.pool.query(text, values);
    }
    async onModuleDestroy() {
        await this.pool.end();
    }
};
exports.DatabaseService = DatabaseService;
exports.DatabaseService = DatabaseService = __decorate([
    (0, common_1.Injectable)()
], DatabaseService);
//# sourceMappingURL=database.service.js.map
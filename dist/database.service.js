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
            await this.query(`
        ALTER TABLE orders
        ADD COLUMN IF NOT EXISTS bill_requested BOOLEAN DEFAULT FALSE;
      `);
            await this.query(`
        ALTER TABLE restaurants
        ADD COLUMN IF NOT EXISTS auto_close_timeout INTEGER DEFAULT 30;
      `);
            await this.query(`
        CREATE TABLE IF NOT EXISTS order_transactions (
          id SERIAL PRIMARY KEY,
          order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
          amount DECIMAL(12, 2) NOT NULL,
          transaction_ref VARCHAR(100),
          payment_method VARCHAR(50) DEFAULT 'qr_transfer',
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );
      `);
            await this.query(`
        ALTER TABLE orders
        ADD COLUMN IF NOT EXISTS payment_mode_at_order VARCHAR(20);
      `);
            await this.query(`
        CREATE TABLE IF NOT EXISTS system_plans (
          id SERIAL PRIMARY KEY,
          name VARCHAR(50) NOT NULL,
          price_monthly DECIMAL(12, 2) DEFAULT 0,
          max_tables INTEGER DEFAULT 10,
          max_devices INTEGER DEFAULT 5,
          max_staff INTEGER DEFAULT 3,
          features JSONB DEFAULT '[]',
          is_active BOOLEAN DEFAULT TRUE,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );
      `);
            await this.query(`
        CREATE TABLE IF NOT EXISTS support_tickets (
          id SERIAL PRIMARY KEY,
          restaurant_id INTEGER REFERENCES restaurants(id),
          user_id UUID REFERENCES users(id),
          subject VARCHAR(200) NOT NULL,
          description TEXT,
          priority VARCHAR(20) DEFAULT 'medium',
          status VARCHAR(20) DEFAULT 'open',
          assigned_to UUID REFERENCES users(id),
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );
      `);
            await this.query(`
        CREATE TABLE IF NOT EXISTS system_iot_inventory (
          id SERIAL PRIMARY KEY,
          device_code VARCHAR(50) UNIQUE NOT NULL,
          device_type VARCHAR(50) DEFAULT 'call_button',
          batch_number VARCHAR(50),
          status VARCHAR(20) DEFAULT 'stock',
          restaurant_id INTEGER REFERENCES restaurants(id),
          activated_at TIMESTAMP WITH TIME ZONE,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );
      `);
            await this.query(`
        ALTER TABLE users 
        ADD COLUMN IF NOT EXISTS is_system_user BOOLEAN DEFAULT FALSE;
      `);
            await this.query(`
        CREATE INDEX IF NOT EXISTS idx_orders_restaurant_status_updated 
        ON orders(restaurant_id, status, updated_at);
      `);
            await this.query(`
        CREATE INDEX IF NOT EXISTS idx_restaurant_tables_restaurant_status 
        ON restaurant_tables(restaurant_id, status);
      `);
            console.log("--------------------------------------------------");
            console.log("DB SCHEMA: ensured mode, bill_requested, timeout, transactions, S-Admin tables and indexes.");
            console.log("--------------------------------------------------");
        }
        catch (error) {
            console.error("Failed to ensure schema:", error);
        }
        setInterval(async () => {
            try {
                await this.query(`
          UPDATE orders o
          SET status = 'cancelled', updated_at = NOW()
          FROM restaurants r
          WHERE o.restaurant_id = r.id
            AND o.status NOT IN ('paid', 'cancelled')
            AND o.updated_at < NOW() - (COALESCE(r.auto_close_timeout, 30) || ' minutes')::INTERVAL;
        `);
                await this.query(`
          UPDATE restaurant_tables rt
          SET status = 'available'
          FROM restaurants r
          WHERE rt.restaurant_id = r.id
            AND rt.status = 'occupied'
            AND NOT EXISTS (
              SELECT 1 FROM orders o
              WHERE o.table_id = rt.id
                AND o.status NOT IN ('paid', 'cancelled')
            );
        `);
            }
            catch (e) {
            }
        }, 60_000);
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
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var _a;
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';
import { Currency } from '../../common/enums/currency.enum.js';
import { TransactionStatus } from '../../common/enums/currency.enum.js';
import { TransactionType } from '../../common/enums/currency.enum.js';
let Transaction = class Transaction {
    id;
    reference_code;
    type;
    status;
    amount;
    currency;
    created_at;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], Transaction.prototype, "id", void 0);
__decorate([
    Column({ type: 'decimal', unique: true }),
    __metadata("design:type", Number)
], Transaction.prototype, "reference_code", void 0);
__decorate([
    Column({ type: 'varchar', length: 100 }),
    __metadata("design:type", String)
], Transaction.prototype, "type", void 0);
__decorate([
    Column({ type: 'varchar', length: 100 }),
    __metadata("design:type", typeof (_a = typeof TransactionStatus !== "undefined" && TransactionStatus) === "function" ? _a : Object)
], Transaction.prototype, "status", void 0);
__decorate([
    Column({ type: 'decimal' }),
    __metadata("design:type", Number)
], Transaction.prototype, "amount", void 0);
__decorate([
    Column({ type: 'varchar', length: 100 }),
    __metadata("design:type", String)
], Transaction.prototype, "currency", void 0);
__decorate([
    CreateDateColumn(),
    __metadata("design:type", Date)
], Transaction.prototype, "created_at", void 0);
Transaction = __decorate([
    Entity('Transaction')
], Transaction);
export { Transaction };
//# sourceMappingURL=transaction.entity.js.map
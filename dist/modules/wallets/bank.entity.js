var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, } from 'typeorm';
import { Currency } from '../../common/enums/currency.enum.js';
let Bank = class Bank {
    id;
    bank_name;
    account_holder_name;
    balance;
    currency;
    created_at;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], Bank.prototype, "id", void 0);
__decorate([
    Column({ type: 'varchar', length: 50 }),
    __metadata("design:type", String)
], Bank.prototype, "bank_name", void 0);
__decorate([
    Column({ type: 'varchar', length: 50 }),
    __metadata("design:type", String)
], Bank.prototype, "account_holder_name", void 0);
__decorate([
    Column({ type: 'decimal', precision: 19, scale: 4, default: '0.0000' }),
    __metadata("design:type", String)
], Bank.prototype, "balance", void 0);
__decorate([
    Column({ type: 'varchar', length: 10 }),
    __metadata("design:type", String)
], Bank.prototype, "currency", void 0);
__decorate([
    CreateDateColumn(),
    __metadata("design:type", Date)
], Bank.prototype, "created_at", void 0);
Bank = __decorate([
    Entity('banks')
], Bank);
export { Bank };
//# sourceMappingURL=bank.entity.js.map
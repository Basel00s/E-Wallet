import { Currency } from '../../common/enums/currency.enum.js';
export declare class Wallet {
    id: string;
    balance: number;
    currency: Currency;
    created_at: Date;
    updated_at: Date;
}

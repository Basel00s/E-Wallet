import { Currency } from '../../common/enums/currency.enum.js';
export declare class Wallet {
    id: string;
    balance: string;
    currency: Currency;
    created_at: Date;
    updated_at: Date;
}

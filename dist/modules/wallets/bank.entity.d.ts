import { Currency } from '../../common/enums/currency.enum.js';
export declare class Bank {
    id: string;
    bank_name: string;
    account_holder_name: string;
    balance: string;
    currency: Currency;
    created_at: Date;
}

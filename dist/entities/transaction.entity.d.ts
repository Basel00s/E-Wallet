import { Currency, TransactionStatus, TransactionType } from '../common/enums/currency.enum.js';
export declare class Transaction {
    id: string;
    reference_code: string;
    type: TransactionType;
    status: TransactionStatus;
    amount: string;
    currency: Currency;
    created_at: Date;
}

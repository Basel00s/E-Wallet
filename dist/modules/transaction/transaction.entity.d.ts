import { Currency } from '../../common/enums/currency.enum.js';
import { TransactionStatus } from '../../common/enums/currency.enum.js';
import { TransactionType } from '../../common/enums/currency.enum.js';
export declare class Transaction {
    id: string;
    reference_code: number;
    type: TransactionType;
    status: TransactionStatus;
    amount: number;
    currency: Currency;
    created_at: Date;
}

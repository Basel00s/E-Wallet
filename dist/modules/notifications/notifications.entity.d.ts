import { NotificationChannel, TransactionType } from '../../common/enums/currency.enum.js';
export declare class Notification {
    id: string;
    type: TransactionType;
    channel: NotificationChannel;
    title: string;
    message: string;
    is_read: boolean;
    created_at: Date;
}

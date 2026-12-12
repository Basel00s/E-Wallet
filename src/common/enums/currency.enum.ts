export enum Currency {
    EGP = 'EGP',
    USD = 'USD',
    EUR = 'EUR',
    GBP = 'GBP',
    SAR = 'SAR',
    AED = 'AED',
}
export enum TransactionType {
    DEPOSIT = 'DEPOSIT',
    WITHDRAWAL = 'WITHDRAWAL',
    TRANSFER = 'TRANSFER',
    REVERSAL = 'REVERSAL',
}
export enum TransactionStatus {
    PENDING = 'PENDING',
    COMPLETED = 'COMPLETED',
    FAILED = 'FAILED',
    REVERSED = 'REVERSED',
}
export enum NotificationChannel {
    IN_APP = 'IN_APP',
    EMAIL = 'EMAIL',
    SMS = 'SMS',
    PUSH = 'PUSH',
}
export enum NotificationType {
    OTP = 'OTP',
    DEPOSIT_ALERT = 'DEPOSIT_ALERT',
    TRANSFER_ALERT = 'TRANSFER_ALERT',
}


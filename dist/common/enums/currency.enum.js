export var Currency;
(function (Currency) {
    Currency["EGP"] = "EGP";
    Currency["USD"] = "USD";
    Currency["EUR"] = "EUR";
    Currency["GBP"] = "GBP";
    Currency["SAR"] = "SAR";
    Currency["AED"] = "AED";
})(Currency || (Currency = {}));
export var TransactionType;
(function (TransactionType) {
    TransactionType["DEPOSIT"] = "DEPOSIT";
    TransactionType["WITHDRAWAL"] = "WITHDRAWAL";
    TransactionType["TRANSFER"] = "TRANSFER";
    TransactionType["REVERSAL"] = "REVERSAL";
})(TransactionType || (TransactionType = {}));
export var TransactionStatus;
(function (TransactionStatus) {
    TransactionStatus["PENDING"] = "PENDING";
    TransactionStatus["COMPLETED"] = "COMPLETED";
    TransactionStatus["FAILED"] = "FAILED";
    TransactionStatus["REVERSED"] = "REVERSED";
})(TransactionStatus || (TransactionStatus = {}));
export var NotificationChannel;
(function (NotificationChannel) {
    NotificationChannel["IN_APP"] = "IN_APP";
    NotificationChannel["EMAIL"] = "EMAIL";
    NotificationChannel["SMS"] = "SMS";
    NotificationChannel["PUSH"] = "PUSH";
})(NotificationChannel || (NotificationChannel = {}));
export var NotificationType;
(function (NotificationType) {
    NotificationType["OTP"] = "OTP";
    NotificationType["DEPOSIT_ALERT"] = "DEPOSIT_ALERT";
    NotificationType["TRANSFER_ALERT"] = "TRANSFER_ALERT";
})(NotificationType || (NotificationType = {}));
//# sourceMappingURL=currency.enum.js.map
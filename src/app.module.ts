import { Module } from '@nestjs/common';
import { UsersModule } from './modules/users/users.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { WalletsModule } from './modules/wallets/wallets.module.js';
import { TransactionsModule } from './modules/transactions/transactions.module.js';
import { NotificationsModule } from './modules/notifications/notifications.module.js';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { dataSourceOptions } from './config/data-source.js';

@Module({
  imports: [
    UsersModule,
    AuthModule,
    WalletsModule,
    TransactionsModule,
    NotificationsModule,
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot(dataSourceOptions),
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}

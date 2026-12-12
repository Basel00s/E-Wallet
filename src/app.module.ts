import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { NotificationsModule } from './modules/notifications/notifications.module.js';
import { UsersModule } from './modules/users/users.module.js';
import { WalletsModule } from './modules/wallets/wallets.module.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSourceOptions } from './config/data.source.js';
import { ConfigModule } from '@nestjs/config';
@Module({
  imports: [
    AuthModule,
    NotificationsModule,
    UsersModule,
    WalletsModule,
    TypeOrmModule.forRoot(DataSourceOptions),
    ConfigModule.forRoot(DataSourceOptions)
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

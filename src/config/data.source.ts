import 'dotenv/config';
import { DataSource, DataSourceOptions } from 'typeorm';

export const dataSourceOptions: DataSourceOptions = {
    type: 'mssql',
    host: process.env.DB_HOST || '127.0.0.1',
    port: parseInt(process.env.DB_PORT || '1433', 10),
    username: process.env.DB_USERNAME || 'sa',
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || 'ewallet',
    entities: [import.meta.dirname + '/../**/*.entity{.ts,.js}'],
    migrations: [import.meta.dirname + '/../database/migrations/*{.ts,.js}'],
    synchronize: false,
    options: {
        encrypt: true,
        trustServerCertificate: true,
    },
};

const dataSource = new DataSource(dataSourceOptions);
export default dataSource;

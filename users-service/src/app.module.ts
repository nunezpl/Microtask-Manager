import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './users/user.entity/user.entity';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { JwtStrategy } from './auth/jwt.strategy';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (c: ConfigService) => ({
        type: 'postgres',
        host: c.get('DB_HOST', 'postgres'),   // en contenedor usa 'postgres'
        port: +c.get('DB_PORT', 5432),
        username: c.get('DB_USER', 'inlaze'),
        password: c.get('DB_PASS', 'inlaze'),
        database: c.get('DB_NAME', 'microtask'),
        entities: [User],
        synchronize: true, // SOLO para la prueba
      }),
    }),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (c: ConfigService) => ({
        secret: c.get('JWT_SECRET', 'supersecret'),
        signOptions: { expiresIn: '1h' },
      }),
    }),
    UsersModule],
  controllers: [AppController],
  providers: [AppService, JwtStrategy],
})
export class AppModule { }

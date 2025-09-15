import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  // Configurar microservicio RMQ
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.RMQ,
    options: {
      urls: [process.env.RABBIT_URL || 'amqp://localhost:5672'],
      queue: 'tasks.events',
      queueOptions: { durable: true },
      noAck: false,
      prefetchCount: 10,
      heartbeatIntervalInSeconds: 10
    },
  });

  await app.startAllMicroservices();

  const config = new DocumentBuilder()
    .setTitle('Tasks Query Service')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('/docs', app, document);

  await app.listen(process.env.PORT || 3004);
  console.log(`Tasks QRY Service running on port ${process.env.PORT || 3004}`);
}
bootstrap();

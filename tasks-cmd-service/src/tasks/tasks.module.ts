import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';
import { Task, TaskSchema } from './schemas/task.schema';
import { TaskEventsPublisher } from './events/task-events.publisher';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule,
    MongooseModule.forFeature([{ name: Task.name, schema: TaskSchema }]),
    ClientsModule.registerAsync([
      {
        name: 'TASKS_PUB',
        inject: [ConfigService],
        useFactory: (c: ConfigService) => ({
          transport: Transport.RMQ,
          options: {
            urls: [c.get<string>('RABBIT_URL', 'amqp://rabbitmq:5672')],
            queue: 'tasks.events',
            queueOptions: { durable: true },
          },
        }),
      },
    ]),
  ],
  controllers: [TasksController],
  providers: [TasksService, TaskEventsPublisher],
})
export class TasksModule { }

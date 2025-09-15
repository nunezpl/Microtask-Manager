import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

@Injectable()
export class TaskEventsPublisher {
    private readonly logger = new Logger(TaskEventsPublisher.name);
    constructor(@Inject('TASKS_PUB') private readonly client: ClientProxy) { }

    emit(event: string, payload: any) {
        this.logger.log(`Publishing event ${event} -> ${JSON.stringify(payload)}`);
        // Routing key semántica (ej: task.created / task.updated / ...)
        return this.client.emit(event, payload);
    }

    taskCreated(task: any) { return this.emit('task.created', task); }
    taskUpdated(task: any) { return this.emit('task.updated', task); }
    taskAssigned(task: any) { return this.emit('task.assigned', task); }
    taskStatusChanged(task: any) { return this.emit('task.status.changed', task); }
    taskDeleted(taskId: string) { return this.emit('task.deleted', { id: taskId }); }
}

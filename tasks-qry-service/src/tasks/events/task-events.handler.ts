import { Controller, Logger } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import { TasksService } from '../tasks.service';

@Controller()
export class TasksEventsHandler {
    private readonly logger = new Logger(TasksEventsHandler.name);
    constructor(private readonly tasks: TasksService) { }

    @EventPattern('task.created')
    async onTaskCreated(@Payload() data: any, @Ctx() ctx: RmqContext) {
        console.log('[QRY] task.created ->', data?.id);
        const ch = ctx.getChannelRef();
        const msg = ctx.getMessage();
        try {
            await this.tasks.upsertFromEvent(data);  // trabajo idempotente
            ch.ack(msg);                             // 👈 ack UNA vez
        } catch (e) {
            // Requeue = true si quieres volver a intentar, false si prefieres DLQ
            ch.nack(msg, false, true);
        }
    }

    @EventPattern('task.updated')
    async onTaskUpdated(@Payload() data: any, @Ctx() ctx: RmqContext) {
        await this.tasks.upsertFromEvent(data);
        this.ack(ctx);
    }

    @EventPattern('task.assigned')
    async onTaskAssigned(@Payload() data: any, @Ctx() ctx: RmqContext) {
        await this.tasks.upsertFromEvent(data);
        this.ack(ctx);
    }

    @EventPattern('task.status.changed')
    async onTaskStatusChanged(@Payload() data: any, @Ctx() ctx: RmqContext) {
        await this.tasks.upsertFromEvent(data);
        this.ack(ctx);
    }

    @EventPattern('task.deleted')
    async onTaskDeleted(@Payload() data: any, @Ctx() ctx: RmqContext) {
        await this.tasks.removeFromEvent(data.id);
        this.ack(ctx);
    }

    private ack(ctx: RmqContext) {
        const channel = ctx.getChannelRef();
        const msg = ctx.getMessage();
        channel.ack(msg);
    }
}

import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

@Injectable()
export class OrderQueueService {
    constructor(
        @InjectQueue('orders') private orderQueue: Queue,
    ) { }

    async addDeliveryJob(orderId: string) {
        await this.orderQueue.add('delivery', {
            orderId,
        }, {
            attempts: 3,
            backoff: {
                type: 'exponential',
                delay: 5000, // 5s, 10s, 20s
            },
            removeOnComplete: true, // Auto clean up
        });
        console.log(`[OrderQueue] Job added: delivery for order ${orderId}`);
    }
}

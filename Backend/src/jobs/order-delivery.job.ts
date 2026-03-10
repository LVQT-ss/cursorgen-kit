import { Injectable, Logger } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";
import { OrderDeliveryService } from "../modules/orders/order-delivery.service";

@Injectable()
export class OrderDeliveryJob {
  private readonly logger = new Logger(OrderDeliveryJob.name);

  constructor(private readonly orderDeliveryService: OrderDeliveryService) {}

  /**
   * Auto-deliver pending orders every hour
   * Runs at minute 0 of every hour
   */
  // Legacy Cron - Replaced by Queue
  // @Cron(CronExpression.EVERY_HOUR)
  async handleAutoDelivery() {
    this.logger.log("Starting auto-delivery cron job");

    try {
      const result = await this.orderDeliveryService.deliverPendingOrders();

      this.logger.log(
        `Auto-delivery completed: ${result.delivered.length} delivered, ` +
          `${result.failed.length} failed, ${result.pending} still pending`,
      );

      if (result.delivered.length > 0) {
        this.logger.log(`Delivered orders: ${result.delivered.join(", ")}`);
      }

      if (result.failed.length > 0) {
        this.logger.error(`Failed orders: ${result.failed.join(", ")}`);
      }
    } catch (error) {
      this.logger.error("Auto-delivery cron job failed:", error);
    }
  }

  /**
   * Cancel expired orders (7 days timeout)
   * Runs every hour
   */
  @Cron(CronExpression.EVERY_HOUR)
  async handleExpiredOrders() {
    this.logger.log("Starting expired orders cleanup cron job");

    try {
      const cancelledCount =
        await this.orderDeliveryService.cancelExpiredOrders();

      if (cancelledCount > 0) {
        this.logger.log(`Cancelled ${cancelledCount} expired orders`);
      } else {
        this.logger.log("No expired orders to cancel");
      }
    } catch (error) {
      this.logger.error("Expired orders cleanup failed:", error);
    }
  }

  /**
   * Manual trigger for testing (can be called from admin panel)
   */
  async triggerDelivery() {
    this.logger.log("Manual delivery trigger requested");
    return this.orderDeliveryService.deliverPendingOrders();
  }
}

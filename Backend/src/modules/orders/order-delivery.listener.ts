import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { OrderDeliveryService } from './order-delivery.service';
import { AppEvents, AccountsImportedEvent } from '../../events/event-types';

/**
 * Listens for accounts.imported event and triggers auto-delivery.
 * Replaces direct forwardRef injection from ProductsService → OrderDeliveryService.
 */
@Injectable()
export class OrderDeliveryListener {
      private readonly logger = new Logger(OrderDeliveryListener.name);

      constructor(private readonly orderDeliveryService: OrderDeliveryService) { }

      @OnEvent(AppEvents.ACCOUNTS_IMPORTED)
      async handleAccountsImported(event: AccountsImportedEvent) {
            try {
                  this.logger.log(
                        `Accounts imported for product ${event.productId} (${event.count} accounts). Triggering auto-delivery...`,
                  );
                  const result = await this.orderDeliveryService.deliverPendingOrders();
                  if (result.delivered.length > 0) {
                        this.logger.log(
                              `Auto-delivered ${result.delivered.length} orders after import`,
                        );
                  }
            } catch (err) {
                  this.logger.error(`Auto-delivery failed: ${err.message}`);
            }
      }
}

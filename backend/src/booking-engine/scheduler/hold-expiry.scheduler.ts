import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import { ReservationHoldsService } from '../../reservation-holds/reservation-holds.service';

const EXPIRY_CHECK_INTERVAL_MS = 60 * 1000; // every minute

@Injectable()
export class HoldExpiryScheduler implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(HoldExpiryScheduler.name);
  private timer?: ReturnType<typeof setInterval>;

  constructor(private readonly holds: ReservationHoldsService) {}

  onModuleInit() {
    this.logger.log('Hold expiry scheduler starting');
    this.timer = setInterval(async () => {
      try {
        const result = await this.holds.expireExpiredHolds();
        if (result.expired > 0) {
          this.logger.log(`Expired ${result.expired} reservation hold(s)`);
        }
      } catch (error) {
        this.logger.error('Hold expiry job failed', error instanceof Error ? error.stack : String(error));
      }
    }, EXPIRY_CHECK_INTERVAL_MS);
  }

  onModuleDestroy() {
    if (this.timer) {
      clearInterval(this.timer);
    }
  }
}

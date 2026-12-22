import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { ReservationHoldsController } from './reservation-holds.controller';
import { ReservationHoldsService } from './reservation-holds.service';

@Module({
  imports: [PrismaModule],
  controllers: [ReservationHoldsController],
  providers: [ReservationHoldsService],
  exports: [ReservationHoldsService],
})
export class ReservationHoldsModule {}

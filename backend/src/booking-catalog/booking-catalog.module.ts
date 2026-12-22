import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { BookingCatalogController } from './booking-catalog.controller';
import { BookingCatalogService } from './booking-catalog.service';

@Module({
  imports: [PrismaModule],
  controllers: [BookingCatalogController],
  providers: [BookingCatalogService],
  exports: [BookingCatalogService],
})
export class BookingCatalogModule {}

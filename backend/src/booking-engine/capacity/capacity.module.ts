import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { CapacityService } from './capacity.service';

@Module({
  imports: [PrismaModule],
  providers: [CapacityService],
  exports: [CapacityService],
})
export class CapacityModule {}

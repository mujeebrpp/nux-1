import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { FitController } from './fit.controller';
import { FitService } from './fit.service';

@Module({
  imports: [PrismaModule],
  controllers: [FitController],
  providers: [FitService],
  exports: [FitService],
})
export class FitModule {}

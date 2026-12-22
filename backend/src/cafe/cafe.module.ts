import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { CafeController } from './cafe.controller';
import { CafeService } from './cafe.service';

@Module({
  imports: [PrismaModule],
  controllers: [CafeController],
  providers: [CafeService],
  exports: [CafeService],
})
export class CafeModule {}

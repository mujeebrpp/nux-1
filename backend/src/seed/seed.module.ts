import { Module } from '@nestjs/common';
import { DatabaseSeedService } from './database-seed.service';
import { PrismaModule } from '../prisma/prisma.module';
import { RolesModule } from '../roles/roles.module';
import { PermissionsModule } from '../permissions/permissions.module';

@Module({
  imports: [PrismaModule, RolesModule, PermissionsModule],
  providers: [DatabaseSeedService],
  exports: [DatabaseSeedService],
})
export class SeedModule {}

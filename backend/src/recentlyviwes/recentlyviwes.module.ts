import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RecentlyviwesService } from './recentlyviwes.service';
import { RecentlyviwesController } from './recentlyviwes.controller';
import { Recentlyviwe } from './entities/recentlyviwe.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Recentlyviwe])],
  controllers: [RecentlyviwesController],
  providers: [RecentlyviwesService],
  exports: [RecentlyviwesService],
})
export class RecentlyviwesModule {}
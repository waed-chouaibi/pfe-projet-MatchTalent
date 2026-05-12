import { Module } from '@nestjs/common';
import { MyapplicationsService } from './myapplications.service';
import { MyapplicationsController } from './myapplications.controller';

@Module({
  controllers: [MyapplicationsController],
  providers: [MyapplicationsService]
})
export class MyapplicationsModule {}

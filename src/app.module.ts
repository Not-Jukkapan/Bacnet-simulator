import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { BacnetModule } from './bacnet/bacnet.module';
import { ScheduleModule } from '@nestjs/schedule';
import { KnxModule } from './knx/knx.module';

@Module({
  imports: [ScheduleModule.forRoot(), BacnetModule, KnxModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

import { Module } from '@nestjs/common';
import { BacnetService } from './bacnet.service';

@Module({
  providers: [BacnetService],
  exports: [BacnetService],
})
export class BacnetModule {}

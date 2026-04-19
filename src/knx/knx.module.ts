import { Module } from '@nestjs/common';
import { KnxService } from './knx.service';

@Module({
  providers: [KnxService],
})
export class KnxModule {}

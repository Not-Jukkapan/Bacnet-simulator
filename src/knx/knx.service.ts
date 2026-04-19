import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const knx = require('knx');

@Injectable()
export class KnxService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(KnxService.name);
  private connection: any;
  private isConnected = false;

  private readonly KNX_IP = '127.0.0.1'; // IP ของ KNX Virtual
  private readonly KNX_PORT = 3671;

  onModuleInit() {
    this.logger.log('Initializing KNX client...');
    this.connection = new knx.Connection({
      ipAddr: this.KNX_IP,
      ipPort: this.KNX_PORT,
      interface: 'Loopback Pseudo-Interface 1',
      debug: true,
      handlers: {
        connected: () => {
          this.isConnected = true;
          this.logger.log('✅ Connected to KNX IP Router successfully!');
        },
        // ดักจับ Event เมื่อมีการกดปุ่มที่ KNX Virtual
        event: (evt: string, src: string, dest: string, value: any) => {
          const isLightOn = value[0] === 1;
          this.logger.log(
            `📩 [KNX Event] Target: ${dest} | State: ${isLightOn ? 'ON 💡' : 'OFF 🌑'}`,
          );
        },
        error: (connstatus: any) => {
          this.isConnected = false;
          this.logger.error(`❌ KNX connection error: ${connstatus}`);
        },
      },
    });
  }

  onModuleDestroy() {
    this.logger.log('Closing KNX connection...');
    if (this.connection) {
      this.connection.Disconnect();
    }
  }

  // ทดสอบยิงคำสั่งไปเปิด/ปิดไฟ (D7) ทุกๆ 15 วินาที
  private autoToggle = false;
  @Interval(15000)
  autoTestLight() {
    if (this.isConnected) {
      this.autoToggle = !this.autoToggle;
      const stateInt = this.autoToggle ? 1 : 0;

      this.logger.log(
        `🤖 [KNX Command] Sending to 1/1/1 -> Turn ${this.autoToggle ? 'ON' : 'OFF'}`,
      );
      this.connection.write('1/1/1', stateInt, 'DPT1');
    }
  }
}

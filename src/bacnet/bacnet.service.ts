import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import bacnet from 'node-bacnet';

@Injectable()
export class BacnetService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(BacnetService.name);
  private client: any;

  private readonly TARGET_IP = '192.168.1.108';
  private readonly PROPERTY_ID = bacnet.enum.PropertyIdentifier.PRESENT_VALUE;

  onModuleInit() {
    this.logger.log('Initializing BACnet client...');
    this.client = new bacnet({ apduTimeout: 6000, port: 47809 });
  }

  onModuleDestroy() {
    this.logger.log('Closing BACnet client...');
    if (this.client) {
      this.client.close();
    }
  }

  private readPropertyAsync(
    ip: string,
    objectId: { type: number; instance: number },
    propertyId: number,
  ): Promise<any> {
    return new Promise((resolve, reject) => {
      this.client.readProperty(ip, objectId, propertyId, (err, value) => {
        if (err) return reject(err);
        resolve(value);
      });
    });
  }

  @Interval(10000)
  async scanMultipleTypesAndAggregate() {
    // this.logger.log('--- Starting Multi-Type BACnet Scan ---');

    // 1. กำหนด Type ที่เราต้องการสแกนทั้งหมด
    const typesToScan = [
      { key: 'AnalogInput', type: bacnet.enum.ObjectType.ANALOG_INPUT }, // ค่าจากเซ็นเซอร์ (เช่น อุณหภูมิ 53.5F)
      { key: 'AnalogValue', type: bacnet.enum.ObjectType.ANALOG_VALUE }, // ค่า Setpoints (เช่น 21, 19, 17)
      { key: 'BinaryInput', type: bacnet.enum.ObjectType.BINARY_INPUT }, // สถานะสวิตช์เปิด/ปิด (อ่านอย่างเดียว)
      { key: 'BinaryValue', type: bacnet.enum.ObjectType.BINARY_VALUE }, // สถานะตัวแปรเปิด/ปิด ภายใน
    ];

    // 2. สร้างตัวแปรมารับ "ก้อนข้อมูล"
    const aggregatedData: Record<string, any> = {};

    // 3. วนลูปตามประเภท Object Types
    for (const obj of typesToScan) {
      aggregatedData[obj.key] = {}; // สร้าง Object ว่างรอไว้ เช่น { "AnalogInput": {} }

      // 4. วนลูปอ่าน Instance 0 ถึง 5 (ถ้าต้องการสแกนเยอะขึ้น ปรับเลข 5 เป็น 9 ได้ครับ)
      for (let i = 0; i <= 5; i++) {
        try {
          const response = await this.readPropertyAsync(
            this.TARGET_IP,
            { type: obj.type, instance: i },
            this.PROPERTY_ID,
          );

          // ถ้าอ่านสำเร็จ เอาค่าไปใส่ในก้อนข้อมูล
          aggregatedData[obj.key][`Instance_${i}`] = response.values[0].value;
        } catch {
          // ถ้าอ่านไม่สำเร็จ (เช่น ไม่มี Instance นี้อยู่) ให้ใส่เป็น null
          aggregatedData[obj.key][`Instance_${i}`] = null;
        }
      }
    }

    // this.logger.log('Aggregated Device Data:');
    // console.dir(aggregatedData, { depth: null, colors: true });
  }
}

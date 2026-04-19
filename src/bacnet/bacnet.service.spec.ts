import { Test, TestingModule } from '@nestjs/testing';
import { BacnetService } from './bacnet.service';

describe('BacnetService', () => {
  let service: BacnetService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BacnetService],
    }).compile();

    service = module.get<BacnetService>(BacnetService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});

import { Test, TestingModule } from '@nestjs/testing';
import { KnxService } from './knx.service';

describe('KnxService', () => {
  let service: KnxService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [KnxService],
    }).compile();

    service = module.get<KnxService>(KnxService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});

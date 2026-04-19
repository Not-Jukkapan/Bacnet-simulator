declare module 'node-bacnet' {
  interface BacnetOptions {
    apduTimeout?: number;
    port?: number;
    interface?: string;
    broadcastAddress?: string;
  }

  interface ObjectId {
    type: number;
    instance: number;
  }

  interface PropertyValue {
    value: any;
    type: number;
  }

  interface ReadPropertyResult {
    values: PropertyValue[];
  }

  interface BacnetEnum {
    ObjectType: Record<string, number>;
    PropertyIdentifier: Record<string, number>;
  }

  interface BacnetConstructor {
    new (options?: BacnetOptions): BacnetInstance;
    enum: BacnetEnum;
  }

  interface BacnetInstance {
    readProperty(
      address: string,
      objectId: ObjectId,
      propertyId: number,
      callback: (err: Error | null, value: ReadPropertyResult) => void,
    ): void;
    close(): void;
  }

  const Bacnet: BacnetConstructor;
  export = Bacnet;
}

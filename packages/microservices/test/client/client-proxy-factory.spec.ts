import { join } from 'path';
import { ClientGrpcProxy } from '../../client/client-grpc.js';
import { ClientKafka } from '../../client/client-kafka.js';
import { ClientMqtt } from '../../client/client-mqtt.js';
import { ClientNats } from '../../client/client-nats.js';
import { ClientProxyFactory } from '../../client/client-proxy-factory.js';
import { ClientRedis } from '../../client/client-redis.js';
import { ClientRMQ } from '../../client/client-rmq.js';
import { ClientTCP } from '../../client/client-tcp.js';
import { Transport } from '../../enums/transport.enum.js';

describe('ClientProxyFactory', () => {
  describe('create', () => {
    it(`should create tcp client by default`, () => {
      const proxy = ClientProxyFactory.create({});
      expect(proxy instanceof ClientTCP).toBe(true);
    });

    it(`should create redis client`, () => {
      const proxy = ClientProxyFactory.create({ transport: Transport.REDIS });
      expect(proxy instanceof ClientRedis).toBe(true);
    });

    it(`should create nats client`, () => {
      const proxy = ClientProxyFactory.create({ transport: Transport.NATS });
      expect(proxy instanceof ClientNats).toBe(true);
    });

    it(`should create mqtt client`, () => {
      const proxy = ClientProxyFactory.create({ transport: Transport.MQTT });
      expect(proxy instanceof ClientMqtt).toBe(true);
    });

    it(`should create grpc client`, () => {
      const proxy = ClientProxyFactory.create({
        transport: Transport.GRPC,
        options: {
          protoPath: join(import.meta.dirname, './test.proto'),
          package: 'test',
        },
      });
      expect(proxy instanceof ClientGrpcProxy).toBe(true);
    });

    it(`should create rmq client`, () => {
      const proxy = ClientProxyFactory.create({ transport: Transport.RMQ });
      expect(proxy instanceof ClientRMQ).toBe(true);
    });

    it(`should create kafka client`, () => {
      const proxy = ClientProxyFactory.create({ transport: Transport.KAFKA });
      expect(proxy instanceof ClientKafka).toBe(true);
    });
  });
});

describe('ClientProxyFactory (TCP fallback and custom class)', () => {
  it(`should create tcp client when transport is Transport.TCP`, () => {
    const proxy = ClientProxyFactory.create({ transport: Transport.TCP });
    expect(proxy instanceof ClientTCP).toBe(true);
  });

  it(`should create tcp client for an unknown transport`, () => {
    const proxy = ClientProxyFactory.create({ transport: 99 as any });
    expect(proxy instanceof ClientTCP).toBe(true);
  });

  it(`should create the custom client class when customClass is given`, () => {
    class CustomClient extends ClientTCP {}
    const proxy = ClientProxyFactory.create({
      customClass: CustomClient,
      options: {},
    });
    expect(proxy instanceof CustomClient).toBe(true);
  });
});

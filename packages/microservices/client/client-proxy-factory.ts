import { Transport } from '../enums/transport.enum.js';
import { ClientKafkaProxy } from '../interfaces/index.js';
import {
  ClientOptions,
  CustomClientOptions,
  TcpClientOptions,
} from '../interfaces/client-metadata.interface.js';
import {
  GrpcOptions,
  KafkaOptions,
  MqttOptions,
  NatsOptions,
  RedisOptions,
  RmqOptions,
} from '../interfaces/microservice-configuration.interface.js';
import { ClientGrpcProxy } from './client-grpc.js';
import { ClientKafka } from './client-kafka.js';
import { ClientMqtt } from './client-mqtt.js';
import { ClientNats } from './client-nats.js';
import { ClientProxy } from './client-proxy.js';
import { ClientRedis } from './client-redis.js';
import { ClientRMQ } from './client-rmq.js';
import { ClientTCP } from './client-tcp.js';

export interface IClientProxyFactory {
  create(clientOptions: ClientOptions): ClientProxy;
}

type CreatedClient = ClientProxy | ClientGrpcProxy | ClientKafkaProxy;

/**
 * Maps every transport to a function that creates its client.
 * `Record<Transport, ...>` makes the compiler check that no transport is missing.
 */
const CLIENT_CREATORS: Record<Transport, (options: unknown) => CreatedClient> =
  {
    [Transport.TCP]: options =>
      new ClientTCP(
        options as Required<TcpClientOptions>['options'],
      ) as ClientProxy,
    [Transport.REDIS]: options =>
      new ClientRedis(
        options as Required<RedisOptions>['options'],
      ) as ClientProxy,
    [Transport.NATS]: options =>
      new ClientNats(
        options as Required<NatsOptions>['options'],
      ) as ClientProxy,
    [Transport.MQTT]: options =>
      new ClientMqtt(
        options as Required<MqttOptions>['options'],
      ) as ClientProxy,
    [Transport.GRPC]: options =>
      new ClientGrpcProxy(options as GrpcOptions['options']),
    [Transport.RMQ]: options =>
      new ClientRMQ(options as Required<RmqOptions>['options']) as ClientProxy,
    [Transport.KAFKA]: options =>
      new ClientKafka(options as Required<KafkaOptions>['options']),
  };

/**
 * @publicApi
 */
export class ClientProxyFactory {
  public static create(
    clientOptions: { transport: Transport.GRPC } & ClientOptions,
  ): ClientGrpcProxy;
  public static create(
    clientOptions: { transport: Transport.KAFKA } & ClientOptions,
  ): ClientKafkaProxy;
  public static create(clientOptions: ClientOptions): ClientProxy;
  public static create(clientOptions: CustomClientOptions): ClientProxy;
  public static create(
    clientOptions: ClientOptions | CustomClientOptions,
  ): ClientProxy | ClientGrpcProxy | ClientKafkaProxy {
    if (this.isCustomClientOptions(clientOptions)) {
      const { customClass, options } = clientOptions;
      return new customClass(options);
    }
    const { transport, options = {} } = clientOptions ?? { options: {} };
    // A missing or unknown transport falls back to TCP (the old `default` branch).
    const createClient =
      CLIENT_CREATORS[transport as Transport] ?? CLIENT_CREATORS[Transport.TCP];
    return createClient(options);
  }

  private static isCustomClientOptions(
    options: ClientOptions | CustomClientOptions,
  ): options is CustomClientOptions {
    return !!(options as CustomClientOptions).customClass;
  }
}

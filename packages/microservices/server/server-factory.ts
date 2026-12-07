import { Transport } from '../enums/transport.enum.js';
import {
  CustomStrategy,
  GrpcOptions,
  KafkaOptions,
  MicroserviceOptions,
  MqttOptions,
  NatsOptions,
  RedisOptions,
  RmqOptions,
  TcpOptions,
} from '../interfaces/index.js';
import { ServerGrpc } from './server-grpc.js';
import { ServerKafka } from './server-kafka.js';
import { ServerMqtt } from './server-mqtt.js';
import { ServerNats } from './server-nats.js';
import { ServerRedis } from './server-redis.js';
import { ServerRMQ } from './server-rmq.js';
import { ServerTCP } from './server-tcp.js';

type ServerInstance =
  | ServerTCP
  | ServerRedis
  | ServerNats
  | ServerMqtt
  | ServerGrpc
  | ServerKafka
  | ServerRMQ;

/**
 * Maps every transport to a function that creates its server.
 * `Record<Transport, ...>` makes the compiler check that no transport is missing.
 */
const SERVER_CREATORS: Record<Transport, (options: unknown) => ServerInstance> =
  {
    [Transport.TCP]: options =>
      new ServerTCP(options as Required<TcpOptions>['options']),
    [Transport.REDIS]: options =>
      new ServerRedis(options as Required<RedisOptions>['options']),
    [Transport.NATS]: options =>
      new ServerNats(options as Required<NatsOptions>['options']),
    [Transport.MQTT]: options =>
      new ServerMqtt(options as Required<MqttOptions>['options']),
    [Transport.GRPC]: options =>
      new ServerGrpc(options as GrpcOptions['options']),
    [Transport.KAFKA]: options =>
      new ServerKafka(options as Required<KafkaOptions>['options']),
    [Transport.RMQ]: options =>
      new ServerRMQ(options as Required<RmqOptions>['options']),
  };

export class ServerFactory {
  public static create(microserviceOptions: MicroserviceOptions) {
    const { transport, options = {} } = microserviceOptions as Exclude<
      MicroserviceOptions,
      CustomStrategy
    >;
    // A missing or unknown transport falls back to TCP (the old `default` branch).
    const createServer =
      SERVER_CREATORS[transport as Transport] ?? SERVER_CREATORS[Transport.TCP];
    return createServer(options);
  }
}

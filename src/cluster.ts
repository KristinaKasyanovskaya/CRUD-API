import cluster, { Worker } from 'cluster';
import * as os from 'os';
import * as http from 'http';
import 'dotenv/config';
import { createClusterApp } from './clusterApp';
import { User } from './models/user';

const PORT = Number(process.env.PORT) || 4000;
const numWorkers = os.availableParallelism() - 1;
const sharedDatabase = new Map<string, User>();

if (cluster.isPrimary) {
  console.log(`Master process ${process.pid} is running`);
  console.log(`Available parallelism: ${os.availableParallelism()}`);
  console.log(`Starting ${numWorkers} workers`);

  const workers: Worker[] = [];
  let currentWorkerIndex = 0;

  for (let i = 0; i < numWorkers; i++) {
    const worker = cluster.fork({ WORKER_PORT: PORT + i + 1 });
    workers.push(worker);
    console.log(`Worker ${worker.process.pid} started on port ${PORT + i + 1}`);
  }

  cluster.on('message', (worker, message) => {
    if (message.type === 'DB_OPERATION') {
      let result: unknown;

      switch (message.operation) {
        case 'getAll':
          result = Array.from(sharedDatabase.values());
          break;

        case 'getById':
          result = sharedDatabase.get(message.data.id);
          break;

        case 'create':
          sharedDatabase.set(message.data.user.id, message.data.user);
          result = message.data.user;
          broadcastToWorkers({ type: 'DB_SYNC', operation: 'create', data: message.data.user });
          break;

        case 'update':
          if (sharedDatabase.has(message.data.id)) {
            sharedDatabase.set(message.data.id, message.data.user);
            result = message.data.user;
            broadcastToWorkers({ type: 'DB_SYNC', operation: 'update', data: message.data });
          } else {
            result = undefined;
          }
          break;

        case 'delete':
          result = sharedDatabase.delete(message.data.id);
          if (result) {
            broadcastToWorkers({ type: 'DB_SYNC', operation: 'delete', data: { id: message.data.id } });
          }
          break;

        case 'exists':
          result = sharedDatabase.has(message.data.id);
          break;
      }

      worker.send({ type: 'DB_RESULT', requestId: message.requestId, result });
    }
  });

  function broadcastToWorkers(message: Record<string, unknown>) {
    for (const id in cluster.workers) {
      cluster.workers[id]?.send(message);
    }
  }

  const loadBalancer = http.createServer((req, res) => {
    if (workers.length === 0) {
      res.statusCode = 503;
      res.end('No workers available');
      return;
    }

    const worker = workers[currentWorkerIndex];
    currentWorkerIndex = (currentWorkerIndex + 1) % workers.length;

    const workerPort = PORT + workers.indexOf(worker) + 1;

    const options = {
      hostname: 'localhost',
      port: workerPort,
      path: req.url,
      method: req.method,
      headers: req.headers,
    };

    const proxyReq = http.request(options, (proxyRes) => {
      res.writeHead(proxyRes.statusCode || 500, proxyRes.headers);
      proxyRes.pipe(res);
    });

    proxyReq.on('error', (err) => {
      console.error('Proxy error:', err);
      res.statusCode = 500;
      res.end('Internal server error');
    });

    req.pipe(proxyReq);
  });

  loadBalancer.listen(PORT, () => {
    console.log(`\n🔄 Load balancer listening on port ${PORT}`);
    console.log(`📡 Workers listening on ports ${PORT + 1} to ${PORT + numWorkers}`);
    console.log(`\nSend requests to: http://localhost:${PORT}/api/users\n`);
  });

  cluster.on('exit', (worker) => {
    console.log(`Worker ${worker.process.pid} died`);
    const index = workers.indexOf(worker);
    if (index > -1) {
      workers.splice(index, 1);
    }
    const newWorker = cluster.fork({ WORKER_PORT: PORT + index + 1 });
    workers.push(newWorker);
    console.log(`New worker ${newWorker.process.pid} started`);
  });

  process.on('SIGINT', () => {
    console.log('\nShutting down cluster...');
    for (const id in cluster.workers) {
      cluster.workers[id]?.kill();
    }
    loadBalancer.close(() => {
      console.log('Load balancer closed');
      process.exit(0);
    });
  });
} else {
  const workerPort = Number(process.env.WORKER_PORT);
  const app = createClusterApp();

  app.listen(workerPort, () => {
    console.log(`Worker ${process.pid} listening on port ${workerPort}`);
  });

  process.on('SIGINT', () => {
    console.log(`Worker ${process.pid} shutting down...`);
    app.close(() => {
      process.exit(0);
    });
  });
}


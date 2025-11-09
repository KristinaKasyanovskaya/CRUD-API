import * as http from 'http';
import { URL } from 'url';
import { clusterUserController } from './controllers/clusterUserController';

export const clusterRouter = async (
  req: http.IncomingMessage,
  res: http.ServerResponse
): Promise<void> => {
  const parsedUrl = new URL(req.url || '', `http://${req.headers.host}`);
  const path = parsedUrl.pathname;
  const method = req.method || '';

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  const userPathRegex = /^\/api\/users\/?$/;
  const userByIdRegex = /^\/api\/users\/([^/]+)\/?$/;

  if (path.match(userPathRegex)) {
    if (method === 'GET') {
      await clusterUserController.getAll(req, res);
    } else if (method === 'POST') {
      await clusterUserController.create(req, res);
    } else {
      res.statusCode = 405;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ message: 'Method not allowed' }));
    }
  } else if (path.match(userByIdRegex)) {
    const match = path.match(userByIdRegex);
    const id = match ? match[1] : '';

    if (method === 'GET') {
      await clusterUserController.getById(req, res, id);
    } else if (method === 'PUT') {
      await clusterUserController.update(req, res, id);
    } else if (method === 'DELETE') {
      await clusterUserController.delete(req, res, id);
    } else {
      res.statusCode = 405;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ message: 'Method not allowed' }));
    }
  } else {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ message: 'Route not found' }));
  }
};


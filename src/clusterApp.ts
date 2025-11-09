import * as http from 'http';
import { clusterRouter } from './clusterRouter';

export const createClusterApp = (): http.Server => {
  return http.createServer(async (req, res) => {
    try {
      await clusterRouter(req, res);
    } catch (error) {
      console.error('Server error:', error);
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ message: 'Internal server error' }));
    }
  });
};


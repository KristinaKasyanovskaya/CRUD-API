import 'dotenv/config';
import { createApp } from './app';

const PORT = process.env.PORT || 4000;

const server = createApp();

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

process.on('SIGINT', () => {
  console.log('\nShutting down server...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});


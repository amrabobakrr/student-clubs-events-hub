process.env.RUN_AS_LIBRARY = '1';
process.env.DATA_FILE ||= '/tmp/student-clubs-hub/data.json';

const { default: app } = await import('./server/index.js');

export default app;

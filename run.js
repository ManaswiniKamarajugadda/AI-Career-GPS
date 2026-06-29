const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

console.log('\x1b[36m=============================================\x1b[0m');
console.log('\x1b[35m     AI CAREER GPS - UNIFIED RUNNER          \x1b[0m');
console.log('\x1b[36m=============================================\x1b[0m');

// Determine Python path
let pythonPath = 'python';
const localVenvPath = path.join(__dirname, '.venv', 'Scripts', 'python.exe');
if (fs.existsSync(localVenvPath)) {
  pythonPath = localVenvPath;
  console.log(`\x1b[32m[Info] Using local virtual environment: ${localVenvPath}\x1b[0m`);
} else {
  console.log('\x1b[33m[Warning] Local .venv not found. Falling back to global "python".\x1b[0m');
}

// Start Backend FastAPI Server
console.log('Starting backend server...');
const backend = spawn(`"${pythonPath}"`, ['main.py'], {
  cwd: path.join(__dirname, 'backend'),
  shell: true
});

// Start Frontend Vite Server
console.log('Starting frontend server...');
const frontend = spawn('npm', ['run', 'dev'], {
  cwd: path.join(__dirname, 'frontend'),
  shell: true
});

// Stream Backend Logs
backend.stdout.on('data', (data) => {
  const content = data.toString().trim();
  if (content) {
    content.split('\n').forEach(line => {
      console.log(`\x1b[35m[Backend]\x1b[0m ${line}`);
    });
  }
});

backend.stderr.on('data', (data) => {
  const content = data.toString().trim();
  if (content) {
    content.split('\n').forEach(line => {
      console.log(`\x1b[31m[Backend System]\x1b[0m ${line}`);
    });
  }
});

// Stream Frontend Logs
frontend.stdout.on('data', (data) => {
  const content = data.toString().trim();
  if (content) {
    content.split('\n').forEach(line => {
      console.log(`\x1b[36m[Frontend]\x1b[0m ${line}`);
    });
  }
});

frontend.stderr.on('data', (data) => {
  const content = data.toString().trim();
  if (content) {
    content.split('\n').forEach(line => {
      console.log(`\x1b[33m[Frontend System]\x1b[0m ${line}`);
    });
  }
});

// Clean process termination handler
const cleanup = () => {
  console.log('\n\x1b[31mStopping backend and frontend servers...\x1b[0m');
  backend.kill('SIGINT');
  frontend.kill('SIGINT');
  
  // Force exit after a short timeout to prevent hanging
  setTimeout(() => {
    process.exit(0);
  }, 1000);
};

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);

backend.on('close', (code) => {
  console.log(`\x1b[31m[Backend] process exited with code ${code}\x1b[0m`);
});

frontend.on('close', (code) => {
  console.log(`\x1b[31m[Frontend] process exited with code ${code}\x1b[0m`);
});

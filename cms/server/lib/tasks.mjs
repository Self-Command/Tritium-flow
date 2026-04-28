import { spawn } from 'node:child_process';
import { runtime } from './runtime.mjs';

const buildState = {
  status: 'idle',
  lastStartedAt: '',
  lastFinishedAt: '',
  lastCommand: '',
  lastReason: '',
  lastExitCode: null,
  logs: [],
};

let activeProcess = null;

function appendLog(line) {
  buildState.logs.push(line);
  if (buildState.logs.length > 200) {
    buildState.logs.splice(0, buildState.logs.length - 200);
  }
}

function runCommand(command, label) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, {
      cwd: runtime.projectRoot,
      shell: true,
      env: process.env,
    });

    activeProcess = child;
    buildState.lastCommand = command;
    appendLog(`[${label}] ${command}`);

    child.stdout.on('data', (chunk) => {
      appendLog(chunk.toString());
    });

    child.stderr.on('data', (chunk) => {
      appendLog(chunk.toString());
    });

    child.on('close', (code) => {
      activeProcess = null;
      buildState.lastExitCode = code;
      if (code === 0) {
        resolve();
        return;
      }
      reject(new Error(`${label} 执行失败，退出码 ${code}`));
    });

    child.on('error', (error) => {
      activeProcess = null;
      reject(error);
    });
  });
}

export async function triggerBuild(reason = 'manual') {
  if (!runtime.buildCommand) {
    throw new Error('未配置构建命令');
  }

  if (activeProcess) {
    throw new Error('已有构建任务正在执行');
  }

  buildState.status = 'running';
  buildState.lastReason = reason;
  buildState.lastStartedAt = new Date().toISOString();
  buildState.logs = [];

  try {
    await runCommand(runtime.buildCommand, 'build');

    if (runtime.afterBuildCommand) {
      await runCommand(runtime.afterBuildCommand, 'after-build');
    }

    buildState.status = 'success';
    buildState.lastFinishedAt = new Date().toISOString();
    return buildState;
  } catch (error) {
    appendLog(String(error?.message || error));
    buildState.status = 'error';
    buildState.lastFinishedAt = new Date().toISOString();
    throw error;
  }
}

export function getBuildState() {
  return {
    ...buildState,
    logs: [...buildState.logs],
  };
}

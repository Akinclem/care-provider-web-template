import { spawnSync } from 'node:child_process';
import process from 'node:process';

const env = {
    ...process.env,
    PRISMA_CLIENT_ENGINE_TYPE: process.env.PRISMA_CLIENT_ENGINE_TYPE || 'library',
};

function run(command) {
    const [executable, ...args] = process.platform === 'win32'
        ? ['cmd.exe', '/d', '/s', '/c', command]
        : ['sh', '-c', command];

    const result = spawnSync(executable, args, {
        stdio: 'inherit',
        env,
    });

    if (result.error) {
        console.error(result.error);
        process.exit(1);
    }

    if (result.status !== 0) {
        process.exit(result.status ?? 1);
    }
}

run('npx prisma generate');
run('npx next build');

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { TaskService } from './task/task.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const taskService = app.get(TaskService);

  const [, , command, ...args] = process.argv;

  switch (command) {
    case 'add':
      taskService.add(args.join(' '));
      break;

    case 'update':
      taskService.update(Number(args[0]), args.slice(1).join(' '));
      break;

    case 'delete':
      taskService.delete(Number(args[0]));
      break;

    case 'mark-in-progress':
      taskService.markStatus(Number(args[0]), 'in-progress');
      break;

    case 'mark-done':
      taskService.markStatus(Number(args[0]), 'done');
      break;

    case 'list':
      taskService.list(args[0] as any);
      break;

    default:
      console.log(`
      Available commands:
      add <description>
      update <id> <description>
      delete <id>
      mark-in-progress <id>
      mark-done <id>
      list [done|todo|in-progress]`);
  }

  await app.close();
}
bootstrap();

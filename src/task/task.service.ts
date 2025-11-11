import { Injectable } from '@nestjs/common';
import { Task } from './task.interface';
import * as fs from 'fs';
import * as path from 'path';
import { json } from 'stream/consumers';

const color = {
    reset: '\x1b[0m',
    bold: '\x1b[1m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    cyan: '\x1b[36m',
    grey: '\x1b[90m'
}

@Injectable()
export class TaskService {
  private filePath = path.join(process.cwd(), 'tasks.json');

  private readTasks(): Task[] {
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify([]));
    }
    try {
        const data = fs.readFileSync(this.filePath, "utf-8")
        return JSON.parse(data || "[]");
    } catch {
        console.error(`${color.red}⚠️ Could not read tasks file. Resetting...${color.reset}`);
        fs.writeFileSync(this.filePath, JSON.stringify([], null, 2));
        return [];
    }
  }

  private writeTasks(tasks: Task[]): void {
    fs.writeFileSync(this.filePath, JSON.stringify(tasks, null, 2));
  }

  private printSummary(tasks: Task[]): void {
    const count = { todo:0, done:0, "in-progress": 0};
    tasks.forEach(t => count[t.status]++);
    console.log(
        `${color.grey}📊 ${tasks.length} total - ${count.todo} todo, ${count["in-progress"]} in-progress, ${count.done} done.${color.reset}`
    );
    
  }

    add(description: string): void {
    if (!description.trim()) {
      console.log(`${color.yellow}⚠ Please provide a task description.${color.reset}`);
      return;
    }

    const tasks = this.readTasks();

    // prevent duplicate description
    if (tasks.some(t => t.description.toLowerCase() === description.toLowerCase())) {
      console.log(`${color.yellow}⚠ Duplicate task detected. Try a different description.${color.reset}`);
      return;
    }

    const newTask: Task = {
      id: tasks.length ? tasks[tasks.length - 1].id + 1 : 1,
      description: description.trim(),
      status: 'todo',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    tasks.push(newTask);
    this.writeTasks(tasks);

    console.log(`${color.green}✅ Added new task [${newTask.id}]: "${newTask.description}"${color.reset}`);
    this.printSummary(tasks);
  }

update(id: number, description: string): void {
    if (isNaN(id)) {
      console.log(`${color.red}⚠ Invalid task ID.${color.reset}`);
      return;
    }
    if (!description.trim()) {
      console.log(`${color.yellow}⚠ Please provide a new description.${color.reset}`);
      return;
    }

    const tasks = this.readTasks();
    const task = tasks.find(t => t.id === id);
    if (!task) {
      console.log(`${color.red}❌ Task not found.${color.reset}`);
      return;
    }

    task.description = description.trim();
    task.updatedAt = new Date().toISOString();
    this.writeTasks(tasks);

    console.log(`${color.cyan}✏️  Updated task [${task.id}]: "${task.description}"${color.reset}`);
  }

  // ✅ Delete task
  delete(id: number): void {
    if (isNaN(id)) {
      console.log(`${color.red}⚠ Invalid task ID.${color.reset}`);
      return;
    }

    const tasks = this.readTasks();
    const index = tasks.findIndex(t => t.id === id);
    if (index === -1) {
      console.log(`${color.red}❌ Task not found.${color.reset}`);
      return;
    }

    const removed = tasks.splice(index, 1)[0];
    this.writeTasks(tasks);

    console.log(`${color.yellow}🗑️  Removed task [${removed.id}] successfully.${color.reset}`);
    this.printSummary(tasks);
  }

  // ✅ Mark a task as done or in-progress
  markStatus(id: number, status: 'in-progress' | 'done'): void {
    if (isNaN(id)) {
      console.log(`${color.red}⚠ Invalid task ID.${color.reset}`);
      return;
    }

    const tasks = this.readTasks();
    const task = tasks.find(t => t.id === id);
    if (!task) {
      console.log(`${color.red}❌ Task not found.${color.reset}`);
      return;
    }

    task.status = status;
    task.updatedAt = new Date().toISOString();
    this.writeTasks(tasks);

    const symbol = status === 'done' ? '🏁' : '🚧';
    console.log(`${color.green}${symbol} Task [${id}] marked as ${status.toUpperCase()}!${color.reset}`);
    this.printSummary(tasks);
  }

  // ✅ List tasks with formatted output
  list(filter?: 'done' | 'todo' | 'in-progress'): void {
    const tasks = this.readTasks();
    const filtered = filter ? tasks.filter(t => t.status === filter) : tasks;

    if (filtered.length === 0) {
      console.log(`${color.yellow}⚠ No tasks found.${color.reset}`);
      return;
    }

    console.log(`${color.cyan}${color.bold}\n🗂️  Task List${filter ? ` (${filter.toUpperCase()})` : ''}:${color.reset}\n`);

    for (const t of filtered) {
      const icon =
        t.status === 'done'
          ? '🟩'
          : t.status === 'in-progress'
          ? '🟨'
          : '⬜';

      console.log(
        `${icon} [${t.id}] ${t.description.padEnd(30)} | Status: ${t.status.toUpperCase()} | Updated: ${new Date(
          t.updatedAt,
        ).toLocaleString()}`
      );
    }

    console.log(); // new line
    this.printSummary(tasks);
  }
}
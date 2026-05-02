#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const chalk = require('chalk');
const { filesize } = require('filesize');
const { program } = require('commander');

program
  .option('-d, --depth <number>', 'Depth of the tree', 2)
  .parse(process.argv);

const options = program.opts();

function getDirSize(dirPath) {
    let size = 0;
    try {
        const files = fs.readdirSync(dirPath);
        for (const file of files) {
            const filePath = path.join(dirPath, file);
            const stats = fs.lstatSync(filePath);
            if (stats.isDirectory()) {
                size += getDirSize(filePath);
            } else {
                size += stats.size;
            }
        }
    } catch (e) {}
    return size;
}

function visualize(currentPath, depth, prefix = '') {
    if (depth < 0) return;

    try {
        const files = fs.readdirSync(currentPath);
        const sortedFiles = files
            .map(f => {
                const fp = path.join(currentPath, f);
                const stats = fs.lstatSync(fp);
                return { name: f, path: fp, isDir: stats.isDirectory(), size: stats.isDirectory() ? getDirSize(fp) : stats.size };
            })
            .sort((a, b) => b.size - a.size);

        sortedFiles.forEach((file, index) => {
            const isLast = index === sortedFiles.length - 1;
            const pointer = isLast ? '└── ' : '├── ';
            
            let nameColor = file.isDir ? chalk.blue.bold(file.name) : chalk.white(file.name);
            if (file.name === 'node_modules' || file.name === '.git') nameColor = chalk.dim(file.name);

            const sizeStr = chalk.yellow(`(${filesize(file.size)})`);
            console.log(`${prefix}${pointer}${nameColor} ${sizeStr}`);

            if (file.isDir && depth > 0 && file.name !== 'node_modules' && file.name !== '.git') {
                visualize(file.path, depth - 1, prefix + (isLast ? '    ' : '│   '));
            }
        });
    } catch (e) {}
}

console.log(chalk.cyan.bold(`\n🗺️  Dev-Map Visualizer: ${path.resolve('.')}\n`));
visualize('.', options.depth);
console.log('\n');

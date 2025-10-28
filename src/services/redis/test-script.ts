import 'dotenv/config';
import { client } from './client.js';

// Test script - runs once and exits
// command:
// $ npx tsx src/services/redis/test-script.ts
// What it does:

// npx downloads/runs the tsx package
// tsx compiles your TypeScript file on-the-fly
// Runs the compiled JavaScript in Node.js
// All happens in memory (no output files created)
client.on('connect', async () => {
	try {
		console.log('Testing custom script...');
		await client.addOneAndStore('books:count', 5);
		const result = await client.get('books:count');
		console.log('books count:', result); // should be 6 (5 + 1)
	} catch (error) {
		console.error('Error:', error);
	} finally {
		await client.quit(); // Close connection to exit process
	}
});
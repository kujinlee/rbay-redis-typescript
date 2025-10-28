import { createClient, defineScript } from 'redis';
import { itemsKey, itemsByViewsKey, itemsViewsKey } from '$services/keys';
import 'dotenv/config';
import { createIndexes } from './create-indexes';

const client = createClient({
	socket: {
		host: process.env.REDIS_HOST || 'localhost',
		port: parseInt(process.env.REDIS_PORT || '6379')
	},
	password: process.env.REDIS_PW,
	scripts: {
		unlock: defineScript({
			NUMBER_OF_KEYS: 1,
			transformArguments(key: string, token: string) {
				return [key, token];
			},
			transformReply(reply: any) {
				return reply;
			},
			SCRIPT:`
				if redis.call('GET', KEYS[1]) == ARGV[1] then
					return redis.call('DEL', KEYS[1])
				end
			`
		}),
		addOneAndStore: defineScript({
			NUMBER_OF_KEYS: 1,
			SCRIPT: `
				local storeAtKey = KEYS[1]
				local addOneTo = ARGV[1]
				return redis.call('SET', storeAtKey, 1 + tonumber(addOneTo))
			`.trim(),
			transformArguments(key: string, value: number) {
				return [key, value.toString()];
				// example: ['books:count', '5']
				// KEYS[1] = 'books:count', ARGV[1] = '5'
				// EVALSHA <ID> 1 'books:count' '5'

			},
			transformReply(reply: any) {
				return reply;
			}
		}),
		incrementView: defineScript({
			NUMBER_OF_KEYS: 3,
			SCRIPT: `
				local itemsViewsKey = KEYS[1]
				local itemsKey = KEYS[2]
				local itemsByViewsKey = KEYS[3]
				local itemId = ARGV[1]
				local userId = ARGV[2]

				local inserted = redis.call('PFADD', itemsViewsKey, userId)

				if inserted == 1 then
					redis.call('HINCRBY', itemsKey, 'views', 1)
					redis.call('ZINCRBY', itemsByViewsKey, 1, itemId)
				end
			`.trim(),
			transformArguments(itemId: string, userId: string) {
				return [
					itemsViewsKey(itemId), // -> items:{itemId}:views
					itemsKey(itemId), // -> items:{itemId}
					itemsByViewsKey(), // -> items:by:views
					itemId,
					userId
				];

				// EVALSHA ID 3 items:{itemId}:views items:{itemId} items:by:views itemId userId
			},
			transformReply() {} // nothing to return (void)
		})
	}
});

// Test script - deleted
// client.on('connect', async () => {
// 	try {
// 		console.log('Executing script...');
// 		await client.addOneAndStore('books:count', 5);
// 		const result = await client.get('books:count');
// 		console.log('books count:', result); // should be 6 (5 + 1)
// 	} catch (error) {
// 		console.error('Error:', error);
// 	} finally {
// 		//await client.quit(); // Close connection to exit process
// 	}
// });

client.on('error', (err) => console.error(err));
client.connect();

client.on('connect', async () => {
	try {
		await createIndexes();
	} catch (error) {
		console.error('Error creating indexes:', error);
	}
});

export { client };

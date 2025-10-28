import type { CreateBidAttrs, Bid } from '$services/types';
import { client, withLock } from '$services/redis';
import { bidHistoryKey, itemsByPriceKey, itemsKey } from '$services/keys';
import { DateTime } from 'luxon';
import { getItem } from './items/items';

export const createBid = async (attrs: CreateBidAttrs) => {
	// Acquire a lock for the duration of the operation
	return withLock(attrs.itemId, async () => {
		// 1) Fetching the item
		// 2) Doing validation
		// 3) Writing some data

		// make sure the item exists
		const item = await getItem(attrs.itemId);
		if (!item) throw new Error('Item does not exist');

		// make sure the bid amount is higher than current highest bid or starting price
		if ((item.price ?? 0) >= attrs.amount) {
			throw new Error('Bid amount must be higher than current highest bid');
		}
		
		if (item.endingAt.diff(DateTime.now()).toMillis() <= 0) {
			throw new Error('Bidding has ended');
		}

		const serialized = serializeHistory(
			attrs.amount, 
			attrs.createdAt.toMillis()
		);

		return Promise.all([
			client.rPush(bidHistoryKey(attrs.itemId), serialized),
			client.hSet(itemsKey(item.id), {
				bids: item.bids + 1,
				price: attrs.amount,
				highestBidUserId: attrs.userId
			}),
			client.zAdd(itemsByPriceKey(), { score: attrs.amount, value: item.id }) // update price index
		]);
	});

	// // use isolated connection for transaction-like operations
	// return client.executeIsolated(async (isolatedClient) => {
	// 	// watch the item key for changes
	// 	await isolatedClient.watch(itemsKey(attrs.itemId));

	// 	// make sure the item exists
	// 	const item = await getItem(attrs.itemId);
	// 	if (!item) throw new Error('Item does not exist');
		
	// 	// make sure the bid amount is higher than current highest bid or starting price
	// 	if ((item.price ?? 0) >= attrs.amount) {
	// 		throw new Error('Bid amount must be higher than current highest bid');
	// 	}
		
	// 	if (item.endingAt.diff(DateTime.now()).toMillis() <= 0) {
	// 		throw new Error('Bidding has ended');
	// 	}

	// 	// add to bid history list
	// 	// latest bid is at the end of the list
	// 	// so we can use lRange with negative indices to get latest bids
	// 	// lRange -1 to -10 gets the last 10 items
	// 	// lRange -11 to -20 gets the 10 items before that, etc.
	// 	// this way we can implement pagination for bid history

	// 	const serialized = serializeHistory(
	// 		attrs.amount, 
	// 		attrs.createdAt.toMillis()
	// 	);

	// 	return isolatedClient
	// 		.multi()
	// 		.rPush(bidHistoryKey(attrs.itemId), serialized)
	// 		.hSet(itemsKey(item.id), {
	// 			bids: item.bids + 1,
	// 			price: attrs.amount,
	// 			highestBidUserId: attrs.userId
	// 		})
	// 		.zAdd(itemsByPriceKey(), { score: attrs.amount, value: item.id }) // update price index
	// 		.exec();
	// });	
};

export const getBidHistory = async (itemId: string, offset = 0, count = 10): Promise<Bid[]> => {
	bidHistoryKey(itemId);
	const data = await client.lRange(
		bidHistoryKey(itemId), 
		-1 * (offset + count), // start index
		-1 * (offset + 1) // end index, inclusive
	);
	//return data.map(deserializeHistory); // same as below
	return data.map(bid => deserializeHistory(bid));
};

const serializeHistory = (amount: number, createdAt: number) => {
	return `${amount}:${createdAt}`;
};

const deserializeHistory = (data: string) => {
	const [amount, createdAt] = data.split(':');
	return { 
		amount: parseFloat(amount), 
		createdAt: DateTime.fromMillis(parseInt(createdAt)) 
	};
};

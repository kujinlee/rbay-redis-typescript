import { client } from '$services/redis';
import { itemsKey, itemsByPriceKey } from '$services/keys';
import { deserialize } from './deserialize';

export const itemsByPrice = async (order: 'DESC' | 'ASC' = 'DESC', offset = 0, count = 10) => {
    let results = await client.sort(
			//  type of results: number | string[]
			itemsByPriceKey(),
			{
				GET: [
					'#', // get the ID
					`${itemsKey('*')}->name`, // get the name
					`${itemsKey('*')}->views`, // get the views
					`${itemsKey('*')}->endingAt`, // get the endingAt
					`${itemsKey('*')}->imageUrl`, // get the imageUrl
					`${itemsKey('*')}->price` // get the price
				],
				BY: 'nosort',
				DIRECTION: order, // ← Controls whether to return in DESC or ASC order
				LIMIT: {
					offset,
					count
				}
			}
		);

    const items = [];
    // Ensure results is an array
    if (Array.isArray(results)) {
        for (let i = 0; i < results.length; i += 6) {
            const id = results[i];
            const name = results[i + 1];
            const views = results[i + 2];
            const endingAt = results[i + 3];
            const imageUrl = results[i + 4];
            const price = results[i + 5];
            const item = deserialize(id, { name, views, endingAt, imageUrl, price });
            items.push(item);
        }
    }

    return items;
};

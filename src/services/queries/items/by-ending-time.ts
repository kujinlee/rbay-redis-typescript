import { client } from '$services/redis';
import { itemsKey, itemsByEndingAtKey } from '$services/keys';
import { getItems } from './items';
import { deserialize } from './deserialize';

export const itemsByEndingTime = async (
	order: 'DESC' | 'ASC' = 'DESC',
	offset = 0,
	count = 10
) => {
	const ids = await client.zRangeByScore(
		itemsByEndingAtKey(),
		Date.now(), // current timestamp in milliseconds
		'+inf',
		//Date.now() + 1000 * 60 * 60 * 24 * 7, // next 7 days
		{ LIMIT: { offset, count } }
	);
	console.log({ ids });
	return getItems(ids);
};
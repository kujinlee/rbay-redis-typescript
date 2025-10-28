import type { CreateItemAttrs } from '$services/types';
import { client } from '$services/redis';
import { itemsKey, itemsByPriceKey, itemsByViewsKey, itemsByEndingAtKey } from '$services/keys';
import { genId } from '$services/utils';
import { serialize } from './serialize';
import { deserialize } from './deserialize';

export const getItem = async (id: string) => {
    const item = await client.hGetAll(itemsKey(id));
    if (Object.keys(item).length === 0) {
        return null;
    }
    return deserialize(id, item);
};

export const getItems = async (ids: string[]) => {
	const commands = ids.map((id) => client.hGetAll(itemsKey(id)));
	const items = await Promise.all(commands);
    // order is preserved
    // even if item3 finishes first, item1 second, item2 last

    // map returns a new array
    // so that we need to return the array from the function
	const result = items.map((item, index) => {
		if (Object.keys(item).length === 0) {
			return null;
		}
		return deserialize(ids[index], item);
	});
	return result; // or just return items.map(...) directly
};

export const createItem = async (attrs: CreateItemAttrs, userId: string) => {
    const id = genId();
    const serialized = serialize(attrs);
   
    await Promise.all([
        client.hSet(itemsKey(id), serialized),
        client.zAdd(itemsByViewsKey(), { score: 0, value: id }), // initialize views to 0
        client.zAdd(itemsByEndingAtKey(), { score: attrs.endingAt.toMillis(), value: id }), // index by endingAt
        client.zAdd(itemsByPriceKey(), { score: 0, value: id }) // index by price
    ]);
    
    return id;
}
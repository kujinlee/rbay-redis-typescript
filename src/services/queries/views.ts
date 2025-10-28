import { client } from '$services/redis';
//import { itemsKey, itemsByViewsKey, itemsViewsKey } from '$services/keys';


export const incrementView = async (itemId: string, userId: string) => {
    // const inserted = await client.pfAdd(itemsViewsKey(itemId), userId); // 1 if added, 0 if already exists (0.81% accuracy)

    // if (inserted) {
    //     return Promise.all([
    //         client.hIncrBy(itemsKey(itemId), 'views', 1),
    //         client.zIncrBy(itemsByViewsKey(), 1, itemId)
    //     ]);
    // }

    // using Lua script. passing 2 arguments. 
    // necessary keys are derived from itemId in the script
    
    return client.incrementView(itemId, userId); 
};

// Keys involved:
// 1) itemsKey -> items:{itemId} -> hash of item data, including views
// 2) itemsByViewsKey -> items:byViews -> sorted set of item IDs scored by views
// 3) itemsViewsKey -> items:{itemId}:views -> HyperLogLog for unique views per item

// Arguments I need to accept:
// 1) itemId: string
// 2) userId: string


// EVALSHA <id> 3 ...
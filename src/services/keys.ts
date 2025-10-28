export const pageCacheKey = (id: string) => `pagecache#${id}`; // String: cached page data
export const usersKey = (userId: string) => `users#${userId}`; // Hash: user data
export const sessionsKey = (sessionId: string) => `sessions#${sessionId}`;  // Hash: session data

export const usernamesUniqueKey = () => 'usernames:unique'; // Set: unique usernames
export const userLikesKey = (userId: string) => `users:likes#${userId}`; // Set: liked items
export const usernamesKey = () => 'usernames'; // ZSet: usernames -> score (userId)

// Items
export const itemsKey = (itemId: string) => `items#${itemId}`; // Hash: item data
export const itemsByViewsKey = () => 'items:views'; // ZSet: itemId -> score (views)
export const itemsByEndingAtKey = () => 'items:endingAt'; // ZSet: itemId -> score (endingAt)
export const itemsViewsKey = (itemId: string) => `items:views#${itemId}`; // String: item views count
export const bidHistoryKey = (itemId: string) => `history#${itemId}`; // List: bid history for item
export const itemsByPriceKey = () => 'items:price'; // ZSet: itemId -> score (price)
export const itemsIndexKey = () => 'idx:items'; // FT Index: items for full-text search

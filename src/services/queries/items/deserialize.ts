import type { Item } from '$services/types';
import { DateTime } from 'luxon';

export const deserialize = (id: string, item: Record<string, string>): Item => {
    return {
        id,
        name: item.name,
        ownerId: item.ownerId,
        imageUrl: item.imageUrl,
        description: item.description,
        createdAt: DateTime.fromMillis(Number(item.createdAt)),
        endingAt: DateTime.fromMillis(Number(item.endingAt)),
        views: parseInt(item.views),
        likes: parseInt(item.likes),
        bids: parseInt(item.bids),
        price: parseFloat(item.price),
        highestBidUserId: item.highestBidUserId,
    };
}


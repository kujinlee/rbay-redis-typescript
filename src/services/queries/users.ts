import type { CreateUserAttrs } from '$services/types';
import { genId } from '$services/utils';
import { client } from '$services/redis';
import { usernamesUniqueKey, usersKey, usernamesKey } from '$services/keys';

// just to show sorted set can be used. hash can also work
export const getUserByUsername = async (username: string) => {
    // Get the score (user ID) for the given username from the sorted set
    const decimalId = await client.zScore(usernamesKey(), username);
    if (decimalId === null) return null;
    
    // Get user data using the ID (convert decimal score back to hex string)
    const hexId = decimalId.toString(16);

    const user = await client.hGetAll(usersKey(hexId));
    if (Object.keys(user).length === 0) return null;
    
    return deserialize(hexId, user);
};

export const getUserById = async (id: string) => {
    const user = await client.hGetAll(usersKey(id));
    if (!user) return null;
    return deserialize(id, user);
};

export const createUser = async (attrs: CreateUserAttrs) => {
    const id = genId(); // returns hex string as number

    // see if the username is already taken
    const isTaken = await client.sIsMember(usernamesUniqueKey(), attrs.username);
    if (isTaken) throw new Error('Username is already taken');

    // if not taken, add to the set
    await client.hSet(usersKey(id), serialize(attrs)); // create user hash with attrs
    await client.sAdd(usernamesUniqueKey(), attrs.username);

    // add username to sorted set with user ID as score
    await client.zAdd(usernamesKey(), { score: parseInt(id, 16), value: attrs.username });
    
    return id;
};

const serialize = (user: CreateUserAttrs) => {
    return {
        username: user.username,
        password: user.password,
    };  
}

// const deserialize = (id: string, user: { [key: string]: string }) => {
//     return {
//         id,
//         username: user.username,
//         password: user.password,
//     };
// }

const deserialize = (id: string, user: Record<string, string>) => {
    return {
        id,
        username: user.username,
        password: user.password,
    };
}


import 'dotenv/config';
import { client } from '../src/services/redis';

const run = async () => {
    await client.hSet('carA', {
        color: 'red',
        year: 1950,
    });

    await client.hSet('carB', {
        color: 'blue',
        year: 1960,
    });

    await client.hSet('carC', {
        color: 'green',
        year: 1970,
    });

    // const ids = ['carA', 'carB', 'carC'];
    // const commands = ids.map(id => client.hGetAll(id));
    // const cars = await Promise.all(commands);
    // // cars.map((car, index) => {
    // //     if (Object.keys(car).length === 0) {
    // //         console.log(`${ids[index]} does not exist`);
    // //     } else {
    // //         console.log(`${ids[index]}:`, car);
    // //     }
    // // });
    // console.log(cars);

    // const cars = await Promise.all([
    //     client.hGetAll('carA'),
    //     client.hGetAll('carB'),
    //     client.hGetAll('carC')
    // ]);
    // console.log(cars);
    
    const ids = ['carA', 'carB1', 'carC'];
    const cars2 = await Promise.all( ids.map(id => client.hGetAll(id)));
    cars2.map((car, index) => {
        if (Object.keys(car).length === 0) {
            console.log(`${ids[index]} does not exist`);
        } else {
            console.log(`${ids[index]}:`, car);
        }
    });

    console.log(cars2);
};
run();

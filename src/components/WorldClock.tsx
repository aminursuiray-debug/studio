import React, { useEffect, useState } from 'react';

const WorldClock = () => {
    const [time, setTime] = useState({});

    const timeZones = ['UTC', 'America/New_York', 'Europe/London', 'Asia/Tokyo', 'Australia/Sydney'];

    const getTime = () => {
        const currentTime = {};
        timeZones.forEach(zone => {
            const date = new Date().toLocaleString('en-US', { timeZone: zone });
            currentTime[zone] = date;
        });
        setTime(currentTime);
    };

    useEffect(() => {
        getTime();
        const intervalId = setInterval(getTime, 1000);
        return () => clearInterval(intervalId);
    }, []);

    return (
        <div>
            <h1>World Clock</h1>
            <ul>
                {timeZones.map(zone => (
                    <li key={zone}>{zone}: {time[zone]}</li>
                ))}
            </ul>
        </div>
    );
};

export default WorldClock;
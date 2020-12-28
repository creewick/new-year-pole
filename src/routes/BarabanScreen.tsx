import React, {useState} from 'react';
import Baraban from '../layout/Baraban';
import Screen from '../layout/Screen';
import Triangle from '../layout/Triangle';

interface State {
    fromDeg: number;
    toDeg: number;
    time: number;
    animate: boolean;
}

const MIN_TURNS = 10;
const MAX_TURNS = 20;
const ANIMATION_TIME = 45;

export default function BarabanScreen() {
    const [state, setState] = useState<State>({fromDeg: 0, toDeg: 0, time: 0, animate: false});

    const onKeyDown = () => {
        if (state.animate) return;
        const newAngle = Math.round(Math.random() * 360)
        const turns = MIN_TURNS + (MAX_TURNS - MIN_TURNS) * Math.random()

        const newFrom = state.fromDeg % 360;
        const newTo = newFrom + turns * 360 + newAngle;

        console.log('hi')
        setState({fromDeg: newFrom, toDeg: newTo, time: ANIMATION_TIME, animate: true});
        setTimeout(() => setState({fromDeg: newFrom, toDeg: newTo, time: ANIMATION_TIME, animate: false}), ANIMATION_TIME * 1000);
    };

    return (
        <Screen onClick={onKeyDown}>
            <Baraban {...state} />
            <Triangle />
        </Screen>
    )
}
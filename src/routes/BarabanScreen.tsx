import React, {useState} from 'react';
import ReactAudioPlayer from 'react-audio-player';
import Baraban from '../layout/Baraban';
import Screen from '../layout/Screen';
import Triangle from '../layout/Triangle';

interface State {
    fromDeg: number;
    toDeg: number;
    time: number;
    animate: boolean;
}

const MIN_TURNS = 2;
const MAX_TURNS = 5;
const ANIMATION_TIME = 18;

function getDefaultAngle() {
    const value = localStorage.getItem('angle');
    return value ? parseInt(value) : 0;
}

export default function BarabanScreen() {
    const [state, setState] = useState<State>({fromDeg: getDefaultAngle(), toDeg: getDefaultAngle(), time: 0, animate: false});

    const onKeyDown = () => {
        if (state.animate) return;
        const newAngle = Math.round(Math.random() * 360)
        const turns = MIN_TURNS + (MAX_TURNS - MIN_TURNS) * Math.random()

        const newFrom = state.toDeg % 360;
        const newTo = newFrom + turns * 360 + newAngle;

        console.log('hi')
        setState({fromDeg: newFrom, toDeg: newTo, time: ANIMATION_TIME, animate: true});
        localStorage.setItem('angle', `${newTo}`);
        setTimeout(() => setState({fromDeg: newFrom, toDeg: newTo, time: ANIMATION_TIME, animate: false}), ANIMATION_TIME * 1000);
    };

    return (
        <Screen onClick={onKeyDown}>
            <Baraban {...state} />
            <Triangle />
            {state.animate && <ReactAudioPlayer autoPlay src="./spin.mp3"/>}
        </Screen>
    )
}
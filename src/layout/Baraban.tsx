import React from 'react';
import styled from 'styled-components';

const Image = styled.img<State>`
    position: relative;
    width: 100vw;
    height: 100vw;
    top: calc(100vh - 50vw);

    ${props => props.animate && (
        `animation: rotate ${props.time}s cubic-bezier(.1,0,.5,1.01);`
    )}
    ${props => !props.animate && (
        `transform: rotate(${props.toDeg}deg);`
    )}

    @keyframes rotate { 
        0% {
            transform: rotate(${props => props.fromDeg}deg);
        }
        100% { 
            transform: rotate(${props => props.toDeg}deg);
        } 
    }
`;

interface State {
    fromDeg: number;
    toDeg: number;
    time: number;
    animate: boolean;
}

export default function Baraban(state: State) {
    return (
        <Image src="./baraban.png" {...state} />
    );
}
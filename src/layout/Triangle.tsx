import React from 'react';
import styled from 'styled-components';

const TriangleWithPos = styled.div`
    width: 0; 
    height: 0; 
    border-left: 3vw solid transparent;
    border-right: 3vw solid transparent;

    border-top: 6vw solid #0054a6;

    
    position: absolute;
    top: calc(100vh - 50vw);
    left: calc(50vw - 3vw);
`;

export default function Triangle() {
    return <TriangleWithPos />
}
import React from 'react';
import ReactDOM from 'react-dom';
import {BrowserRouter, Route} from 'react-router-dom';
import BarabanScreen from './routes/BarabanScreen';
import WordScreen from './routes/WordScreen';
import './index.css';

ReactDOM.render(
  <BrowserRouter>
    <Route exact path="/baraban">
      <BarabanScreen />
    </Route>
    <Route exact path="/word">
      <WordScreen />
    </Route>
  </BrowserRouter>,
  document.getElementById('root')
);

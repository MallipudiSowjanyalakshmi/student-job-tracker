import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';

function Root() {
  return (
    <BrowserRouter>
      <App />
    </BrowserRouter>
  );
}

export default Root;

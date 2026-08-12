import { Route, Switch } from 'wouter';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { RidePage } from './pages/RidePage';

// Здесь живут только маршруты. Сами экраны складывай в src/pages/.
export default function App() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/game" component={RidePage} />
      <Route path="/ride" component={RidePage} />
      <Route component={NotFoundPage} />
    </Switch>
  );
}

import "./App.css";
import Pokemon from "./component/Pokemon.jsx";

function App() {
  return (
    <>
      <div className="App">
        <h1>Pokemon Fetcher</h1>
        <header className="App-header">
          <Pokemon />
        </header>
      </div>
    </>
  );
}

export default App;

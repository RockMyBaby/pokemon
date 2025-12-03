import React, { useEffect } from "react";
import { fetchData, fetchImageData } from "../fetch/http.js";
import "./pokemon.css";

const Pokemon = () => {
  const [pet, setPet] = React.useState([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [next, setNext] = React.useState("https://pokeapi.co/api/v2/pokemon");
  const didRun = React.useRef(false);

  async function fetchPokeData() {
    setIsLoading(true);
    try {
      const response = await fetchData(next);
      const pokeData = response?.results || [];
      const nextUrl = response?.next || "";
      if (nextUrl) {
        setNext(nextUrl);
      }
      const imageUrls = await Promise.all(
        pokeData.map(async (p) => {
          try {
            const imageDetail = await fetchImageData(p.url);
            return {
              name: p.name,
              url: p.url,
              image: imageDetail.sprites.front_default,
            };
          } catch (error) {
            console.error("detail fetch error for", p.name, error);
            return { name: p.name, url: p.url, image: "" };
          }
        })
      );
      console.log("imageUrls", imageUrls);
      setPet((prev) => [...prev, ...imageUrls]);
    } catch (error) {
      console.error("fetchPokeData error:", error);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (didRun.current) return;
    didRun.current = true;
    console.log("useEffect called");
    fetchPokeData(next);
  }, []);

  return (
    <div>
      {
        <div class="container">
          {pet.map((p) => (
            <div key={p.name}>
              <h2>{p.name}</h2>
              <img src={p.image} alt={p.name} />
            </div>
          ))}
        </div>
      }
      {!isLoading && <button class="next-btn" onClick={() => fetchPokeData()}>Next</button>}
      {isLoading && <p>Loading...</p>}
    </div>
  );
};

export default Pokemon;

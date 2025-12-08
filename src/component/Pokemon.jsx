import React, { useEffect } from "react";
import { fetchData, fetchImageData } from "../fetch/http.js";
import SearchPokemon from "./SearchPokemon.jsx";
import "./pokemon.css";
import { initialUrl } from "../constant/index.jsx";
import { useScrollLock } from "./hooks/useScrollLock.jsx";

const Pokemon = () => {
  const [pet, setPet] = React.useState([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [next, setNext] = React.useState(initialUrl);
  const [openModal, setOpenModal] = React.useState(false);
  const [selectedPokemon, setSelectedPokemon] = React.useState("");
  const didRun = React.useRef(false);
  const { lockScroll, unlockScroll } = useScrollLock();

  const handleScroll = () => {
    if (
      window.innerHeight + window.scrollY + 1 >= document.body.scrollHeight &&
      !isLoading
    ) {
      fetchPokeData(next);
    }
  };

  async function fetchPokeData(url) {
    setIsLoading(true);
    try {
      const response = await fetchData(url);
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
              base_experience: imageDetail.base_experience,
            };
          } catch (error) {
            console.error("detail fetch error for", p.name, error);
            return { name: p.name, url: p.url, image: "", base_experience: 0 };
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

  const handleModal = (event) => {
    lockScroll();
    const selectedName = event.currentTarget.querySelector("h2").innerText;
    const selected = pet.find((p) => p.name === selectedName);
    setSelectedPokemon(selected);
    setOpenModal(true);
  }

  const closeModal  = () => {
    unlockScroll();
    setOpenModal(false);
  }

  useEffect(() => {
    if (didRun.current) return;
    didRun.current = true;
    console.log("useEffect called");
    fetchPokeData(next);
  }, []);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isLoading]);

  return (
    <div>
      <SearchPokemon setPet={setPet} fetchPokeData={fetchPokeData} />
      {
        <div class="container" style={{filter:openModal ? 'blur(2px)':'none'}} >
          {pet.map((p) => (
            <div
              key={p.name}
              onClick={handleModal}
            >
              <h2>{p.name}</h2>
              <div class="mini-detail-container">{p.base_experience}</div>
              <img src={p.image} alt={p.name} />
            </div>
          ))}
        </div>
      }
      {
        openModal && (
          <div class="modal" style={{overflow:"hidden"}} onClick={()=>setOpenModal(false)}>
            <div class="modal-content" onClick={(e)=>e.stopPropagation()}>
              <span class="close" onClick={closeModal}>
                &times;
              </span> 
              <h2>{selectedPokemon.name}</h2>
              <img src={selectedPokemon.image} alt={selectedPokemon.name} />
              <p>Base Experience: {selectedPokemon.base_experience}</p>   
            </div>
          </div>
        )
      }
      {/* {!isLoading && (
        <button class="next-btn" onClick={() => fetchPokeData()}>
          Next
        </button>
      )} */}
      {isLoading && <p>Loading...</p>}
    </div>
  );
};

export default Pokemon;

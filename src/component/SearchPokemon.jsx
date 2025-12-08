import React, { useState } from 'react';
import { initialUrl } from '../constant';
import './SearchPokemon.css';

export default function SearchPokemon({setPet, fetchPokeData}) {
    const [searchTerm, setSearchTerm] = useState('');
    const [pokemon, setPokemon] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const searchPokemon = async () => {
        setLoading(true);
        setError('');
        if(!searchTerm){
            setLoading(false);
            setPet([]);
            console.log('Empty search term, fetching initial data');
            return fetchPokeData(initialUrl);
        }
        try {
            const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${searchTerm.toLowerCase()}`);
            if(!response.ok){
                throw new Error('Pokemon not found');
            }
            const data = await response.json();
            console.log('Fetched Pokemon:', data);
            setPet([{
                name: data.name,
                url: `https://pokeapi.co/api/v2/pokemon/${data.id}/`,
                image: data.sprites.front_default,
            }]);

        } catch (err) {
            setError(`No Pokemon data Found for ${searchTerm}`);
        } finally {
            setLoading(false);
        }
    }

    const handleClear = () => {
        console.log('Clearing search');
        setSearchTerm('');
        setPet([]);
        setLoading(false);
        setError('');
        fetchPokeData(initialUrl);
    }

    const handleSubmit = (e) => {
        e.preventDefault();
        searchPokemon();
    };

    return (
        <section className="search-box" aria-label="Pokemon search">
            <form className="search-controls" onSubmit={handleSubmit}>
                <input
                    className="search-input"
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Enter name or id (e.g. pikachu)"
                    aria-label="Search Pokemon"
                />
                <button className="btn btn--primary" type="submit" disabled={loading}>
                    {loading ? 'Searching…' : 'Search'}
                </button>
                <button className="btn btn--secondary" type="button" onClick={handleClear}>
                    Clear
                </button>
            </form>

            {error && <p className="search-error" role="alert">{error}</p>}
        </section>
    );
}
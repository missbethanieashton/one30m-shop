import React, { useState, useCallback } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { createPageUrl } from '@/utils';
import { Search, Loader2 } from 'lucide-react';
import _ from 'lodash';

export default function AISearchBar({ allProducts, inOverlay = false }) {
  const [inputValue, setInputValue] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const navigate = useNavigate();

  const { mutate: getSuggestions, isLoading } = useMutation({
    mutationFn: async (searchQuery) => {
      if (!searchQuery.trim()) {
        return { suggestions: [] };
      }
      const productTitles = allProducts.map((p) => p.name).join(', ');
      const prompt = `Given the user's search query "${searchQuery}" and the following available product titles: [${productTitles}], generate up to 5 highly relevant auto-completion suggestions. The suggestions should be full product titles that exist in the list. Return a JSON object with a single key "suggestions" which is an array of strings.`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            suggestions: {
              type: "array",
              items: { type: "string" }
            }
          }
        }
      });
      return result;
    },
    onSuccess: (data) => {
      setSuggestions(data.suggestions || []);
    },
    onError: () => {
      setSuggestions([]);
    }
  });

  const debouncedGetSuggestions = useCallback(_.debounce(getSuggestions, 500), [getSuggestions]);

  const handleSearch = (query) => {
    setInputValue(query);
    setSuggestions([]);
    navigate(createPageUrl('Shop', { q: query }));
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setInputValue(value);
    if (value) {
      debouncedGetSuggestions(value);
    } else {
      setSuggestions([]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleSearch(inputValue);
  };

  return (
    <div className="relative w-full">
            <form onSubmit={handleSubmit} className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 z-10" />
                <input
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          placeholder="Search for products..." className="w-full h-14 pl-10 pr-12 text-white placeholder-gray-400 border-none focus:ring-2 focus:ring-gray-500 transition-all bg-transparent text-2xl md:text-2xl"

          autoFocus={inOverlay} />

                {isLoading && <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 animate-spin" />}
            </form>
            {suggestions.length > 0 &&
      <div className={`absolute top-full left-0 right-0 shadow-lg z-50 ${inOverlay ? 'bg-transparent' : 'bg-gray-800 border border-gray-700'}`}>
                    {suggestions.map((suggestion, index) =>
        <div
          key={index}
          className={`px-4 py-3 cursor-pointer ${inOverlay ? 'text-lg md:text-xl text-gray-300 hover:text-white' : 'hover:bg-gray-700'}`}
          onClick={() => handleSearch(suggestion)}>

                            {suggestion}
                        </div>
        )}
                </div>
      }
        </div>);

}
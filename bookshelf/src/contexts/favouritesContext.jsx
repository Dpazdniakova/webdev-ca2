import { createContext, useContext } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getFavourites, addFavourite, removeFavourite } from "../api/bookshelf-api";
import { AuthContext } from "./authContext";

export const FavouritesContext = createContext(null); //eslint-disable-line

const FavouritesContextProvider = (props) => {
  //Read from the provider above this one - that is why nesting order matters
  const { isAuthenticated } = useContext(AuthContext);
  const queryClient = useQueryClient();

  //React Query owns the server data. There is nothing to fetch without a
  //token, so the query stays idle until the user logs in.
  const { data: favourites } = useQuery({
    queryKey: ['favourites'],
    queryFn: getFavourites,
    enabled: isAuthenticated // don't run books/list until there's a token because
  });

  const invalidateFavourites = () => {
    queryClient.invalidateQueries({ queryKey: ['favourites'] });
  }

  const addMutation = useMutation({
    mutationFn: addFavourite,
    onSuccess: invalidateFavourites
  });

  const removeMutation = useMutation({
    mutationFn: removeFavourite,
    onSuccess: invalidateFavourites
  });

  return (
    <FavouritesContext.Provider
      value={{
        //data is undefined until the query resolves 
        favourites: favourites || [],
        addToFavourites: (bookId) => addMutation.mutate(bookId),
        removeFromFavourites: (bookId) => removeMutation.mutate(bookId),
        //asked by both the card and the detail page, so it lives in one place
        isFavourite: (bookId) => (favourites || []).some((b) => b._id === bookId)
      }}
    >
      {props.children}
    </FavouritesContext.Provider>
  );
};

export default FavouritesContextProvider;

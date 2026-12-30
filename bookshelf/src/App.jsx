import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router";
import LoginPage from "./pages/loginPage";
import SignupPage from "./pages/signupPage";
import BooksPage from "./pages/booksPage";
import BookPage from "./pages/bookPage";
import FavouritesPage from "./pages/favouritesPage";
import StartPage from "./pages/startPage";
import ProfilePage from "./pages/profilePage";
import AuthContextProvider from "./contexts/authContext";
import FavouritesContextProvider from "./contexts/favouritesContext";
import ProtectedRoutes from "./protectedRoutes";
import './App.css';
import Header from "./components/SiteHeader";

//One client for the whole app - it owns the cache of server data.
const queryClient = new QueryClient();

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthContextProvider>
          <FavouritesContextProvider>
            <Header />
            <Routes>
              <Route path="/" element={< StartPage />} />
              <Route path="/login" element={< LoginPage />} />
              <Route path="/signup" element={< SignupPage />} />
              <Route path="/profile" element={< ProfilePage />} />
              <Route element={<ProtectedRoutes />}>
                <Route path="/books" element={< BooksPage />} />
                <Route path="/books/:id" element={< BookPage />} />
                <Route path="/favourites" element={< FavouritesPage />} />
              </Route>
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </FavouritesContextProvider>
        </AuthContextProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

export default App;
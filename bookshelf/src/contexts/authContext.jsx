import { useState, createContext } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { login, signup } from "../api/bookshelf-api";

export const AuthContext = createContext(null); //eslint-disable-line

const AuthContextProvider = (props) => {
// make authentication survive on refresh by getting context from the token
  const existingToken = localStorage.getItem("token");
  const existingUserName = localStorage.getItem("userName");
  const [isAuthenticated, setIsAuthenticated] = useState(existingToken ? true : false);
  const [userName, setUserName] = useState(existingUserName || "");

  const queryClient = useQueryClient();

  //Function to put JWT token in local storage.
  const setToken = (data) => {
    localStorage.setItem("token", data);
  }

  const authenticate = async (username, password) => {
    const result = await login(username, password);
    if (result.token) {
      setToken(result.token)
      localStorage.setItem("userName", username);
      setIsAuthenticated(true);
      setUserName(username);
    }
    return result;
  };

  const register = async (username, password) => {
    const result = await signup(username, password);
    return result;
  };

  //Clear everything on signout
  const signout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userName");
    setIsAuthenticated(false);
    setUserName("");
    queryClient.clear();
  }

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        authenticate,
        register,
        signout,
        userName
      }}
    >
      {props.children} {/* eslint-disable-line */}
    </AuthContext.Provider>
  );
};

export default AuthContextProvider;
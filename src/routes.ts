import { lazy } from "react";

// Seiten werden erst geladen, wenn sie gebraucht werden (eigene JS-Chunks).
const loadLogin = () => import("./pages/Login");
const loadHome = () => import("./pages/Home");
const loadPivot = () => import("./pages/Pivot");

export const LoginPage = lazy(loadLogin);
export const HomePage = lazy(loadHome);
export const PivotPage = lazy(loadPivot);

export const preloadHome = () => void loadHome();
export const preloadPivot = () => void loadPivot();

import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const CookieConsent = () => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        // Check if user has already accepted cookies
        const consent = localStorage.getItem("cookie-consent");
        if (!consent) {
            // Add a small delay for a better entry effect
            const timer = setTimeout(() => {
                setIsVisible(true);
            }, 1000);
            return () => clearTimeout(timer);
        }
    }, []);

    const acceptCookies = () => {
        localStorage.setItem("cookie-consent", "accepted");
        setIsVisible(false);
    };

    const declineCookies = () => {
        // Even if they decline, we hide the popup for this session or mark as declined
        localStorage.setItem("cookie-consent", "declined");
        setIsVisible(false);
    };

    if (!isVisible) return null;

    return (
        <div className="fixed bottom-0 left-0 right-0 z-[100] p-4 md:p-6 animate-in fade-in slide-in-from-bottom-10 duration-700">
            <div className="max-w-7xl mx-auto">
                <div className="bg-white/80 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex-1">
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                            Privacidad & Cookies 🍪
                        </h3>
                        <p className="text-slate-600 dark:text-slate-400 text-sm md:text-base leading-relaxed">
                            Utilizamos cookies propias y de terceros para mejorar tu experiencia, analizar el tráfico y personalizar el contenido.
                            Al hacer clic en "Aceptar", consientes el uso de todas las cookies. Puedes leer más en nuestra{" "}
                            <Link to="/cookies" className="text-blue-600 dark:text-blue-400 font-medium hover:underline">
                                Política de Cookies
                            </Link>.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 shrink-0 w-full md:w-auto">
                        <button
                            onClick={declineCookies}
                            className="px-6 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
                        >
                            Solo necesarias
                        </button>
                        <button
                            onClick={acceptCookies}
                            className="flex-1 md:flex-none px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold rounded-xl transition-all shadow-lg hover:shadow-blue-500/25 active:scale-95"
                        >
                            Aceptar todas
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CookieConsent;

import React, { useState } from 'react';
import axios from 'axios';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Lock, Save, Image, Tag, Type, Loader2, CheckCircle, AlertCircle } from 'lucide-react';

const BlogAdmin = () => {
    const [password, setPassword] = useState('');
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState(null); // 'success', 'error'
    const [message, setMessage] = useState('');

    const [postData, setPostData] = useState({
        title: '',
        description: '',
        category: '',
        image: '',
        tags: '',
        content: ''
    });

    const handleLogin = (e) => {
        e.preventDefault();
        // Since it's a simple password, we just check it locally for UI. 
        // The backend will enforce it for the submission.
        // For a more robust app, this would be a real session.
        if (password === 'evolvance2025') {
            setIsAuthenticated(true);
            setStatus(null);
        } else {
            setStatus('error');
            setMessage('Contraseña incorrecta.');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setStatus(null);

        try {
            const payload = {
                ...postData,
                tags: postData.tags.split(',').map(tag => tag.trim()).filter(tag => tag !== ''),
                password: password
            };

            await axios.post('http://localhost:8000/api/blog', payload);

            setStatus('success');
            setMessage('¡Artículo publicado con éxito!');
            // Reset form
            setPostData({
                title: '',
                description: '',
                category: '',
                image: '',
                tags: '',
                content: ''
            });
        } catch (error) {
            setStatus('error');
            setMessage(error.response?.data?.detail || 'Error al publicar el artículo.');
        } finally {
            setLoading(false);
        }
    };

    if (!isAuthenticated) {
        return (
            <div className="min-h-screen bg-[#1A1B1B] text-white flex flex-col">
                <Header />
                <div className="flex-grow flex items-center justify-center p-6">
                    <div className="max-w-md w-full bg-[#202121] border border-[#D4AF37]/20 p-8 rounded-3xl shadow-2xl">
                        <div className="text-center mb-8">
                            <div className="w-16 h-16 bg-[#D4AF37]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Lock className="text-[#D4AF37] w-8 h-8" />
                            </div>
                            <h1 className="text-2xl font-outfit font-bold">Admin Privado - Blog</h1>
                            <p className="text-[#888] text-sm mt-2">Introduce la contraseña para subir contenido.</p>
                        </div>

                        <form onSubmit={handleLogin} className="space-y-4">
                            <div>
                                <input
                                    type="password"
                                    placeholder="Contraseña"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-[#1A1B1B] border border-[#D4AF37]/30 rounded-xl px-4 py-3 focus:outline-none focus:border-[#D4AF37] transition-all"
                                    required
                                />
                            </div>
                            {status === 'error' && (
                                <p className="text-red-400 text-sm flex items-center gap-2">
                                    <AlertCircle size={14} /> {message}
                                </p>
                            )}
                            <button
                                type="submit"
                                className="w-full bg-[#D4AF37] text-black font-bold py-3 rounded-xl hover:bg-[#C49F27] transition-all"
                            >
                                Acceder
                            </button>
                        </form>
                    </div>
                </div>
                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#1A1B1B] text-white flex flex-col">
            <Header />
            <div className="flex-grow container-custom pt-32 pb-20">
                <div className="max-w-4xl mx-auto">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-12">
                        <div>
                            <h1 className="text-3xl font-outfit font-bold mb-2">Editor de Artículos</h1>
                            <p className="text-[#888]">Crea y publica nuevo contenido para el blog de Evolvance.</p>
                        </div>
                        <button
                            onClick={() => setIsAuthenticated(false)}
                            className="text-[#D4AF37] border border-[#D4AF37]/30 px-4 py-2 rounded-xl text-sm hover:bg-[#D4AF37]/10 transition-all"
                        >
                            Cerrar Sesión
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="grid md:grid-cols-2 gap-8">
                            {/* General Info */}
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-[#D4AF37] flex items-center gap-2">
                                        <Type size={16} /> Título del Artículo
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Ej: Tendencias de IA 2026"
                                        value={postData.title}
                                        onChange={(e) => setPostData({ ...postData, title: e.target.value })}
                                        className="w-full bg-[#202121] border border-[#D4AF37]/20 rounded-xl px-4 py-3 focus:outline-none focus:border-[#D4AF37] transition-all"
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-[#D4AF37] flex items-center gap-2">
                                        <Tag size={16} /> Categoría Principal
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Ej: Tecnología"
                                        value={postData.category}
                                        onChange={(e) => setPostData({ ...postData, category: e.target.value })}
                                        className="w-full bg-[#202121] border border-[#D4AF37]/20 rounded-xl px-4 py-3 focus:outline-none focus:border-[#D4AF37] transition-all"
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-[#D4AF37] flex items-center gap-2">
                                        <Tag size={16} /> Etiquetas (separadas por comas)
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="IA, Automatización, Futuro"
                                        value={postData.tags}
                                        onChange={(e) => setPostData({ ...postData, tags: e.target.value })}
                                        className="w-full bg-[#202121] border border-[#D4AF37]/20 rounded-xl px-4 py-3 focus:outline-none focus:border-[#D4AF37] transition-all"
                                    />
                                </div>
                            </div>

                            {/* Image Info */}
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-[#D4AF37] flex items-center gap-2">
                                        <Image size={16} /> URL de la Imagen
                                    </label>
                                    <input
                                        type="url"
                                        placeholder="https://images.pexels.com/..."
                                        value={postData.image}
                                        onChange={(e) => setPostData({ ...postData, image: e.target.value })}
                                        className="w-full bg-[#202121] border border-[#D4AF37]/20 rounded-xl px-4 py-3 focus:outline-none focus:border-[#D4AF37] transition-all"
                                        required
                                    />
                                </div>
                                <div className="aspect-video bg-[#202121] border border-dashed border-[#D4AF37]/30 rounded-2xl flex items-center justify-center overflow-hidden">
                                    {postData.image ? (
                                        <img src={postData.image} alt="Preview" className="w-full h-full object-cover" />
                                    ) : (
                                        <p className="text-[#888] text-sm italic">Previsualización de imagen</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-[#D4AF37] flex items-center gap-2">
                                <Type size={16} /> Descripción Corta
                            </label>
                            <textarea
                                placeholder="Escribe un resumen atractivo del artículo..."
                                value={postData.description}
                                onChange={(e) => setPostData({ ...postData, description: e.target.value })}
                                className="w-full bg-[#202121] border border-[#D4AF37]/20 rounded-xl px-4 py-3 min-h-[100px] focus:outline-none focus:border-[#D4AF37] transition-all"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-[#D4AF37] flex items-center gap-2">
                                <Type size={16} /> Contenido Completo (Markdown / HTML)
                            </label>
                            <textarea
                                placeholder="Escribe el cuerpo completo del artículo..."
                                value={postData.content}
                                onChange={(e) => setPostData({ ...postData, content: e.target.value })}
                                className="w-full bg-[#202121] border border-[#D4AF37]/20 rounded-xl px-4 py-3 min-h-[300px] focus:outline-none focus:border-[#D4AF37] transition-all"
                            />
                        </div>

                        {/* Status Messages */}
                        {status === 'success' && (
                            <div className="bg-green-500/10 border border-green-500/50 text-green-400 p-4 rounded-xl flex items-center gap-3 animate-fade-in">
                                <CheckCircle size={20} /> {message}
                            </div>
                        )}
                        {status === 'error' && (
                            <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-xl flex items-center gap-3 animate-fade-in">
                                <AlertCircle size={20} /> {message}
                            </div>
                        )}

                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={loading}
                                className="bg-[#D4AF37] text-black font-bold px-8 py-4 rounded-2xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50 disabled:pointer-events-none shadow-lg shadow-[#D4AF37]/20"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="animate-spin w-5 h-5" /> Publicando...
                                    </>
                                ) : (
                                    <>
                                        <Save w-5 h-5 /> Publicar Artículo
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default BlogAdmin;

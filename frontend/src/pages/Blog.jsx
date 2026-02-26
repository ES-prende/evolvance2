import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SEODenseKeywords from '@/components/SEODenseKeywords';
import { blogPosts as mockPosts, blogMetadata } from '@/data/mockData';
import { ChevronRight, Calendar, User, Tag } from 'lucide-react';

const Blog = () => {
    const [posts, setPosts] = useState(mockPosts);

    useEffect(() => {
        const fetchPosts = async () => {
            try {
                // Try to get live posts. Assuming backend runs on 8000 for local dev
                const response = await axios.get('http://localhost:8000/api/blog');
                if (response.data && response.data.length > 0) {
                    // Combine or replace mock with live
                    setPosts([...response.data, ...mockPosts]);
                }
            } catch (error) {
                console.warn("Backend not reached, using mock data only.");
            }
        };

        fetchPosts();

        // Dynamic SEO update for Blog
        document.title = blogMetadata.title;

        // Helper to update or create meta tags
        const updateMetaTag = (property, value, isProperty = false) => {
            const attr = isProperty ? 'property' : 'name';
            let tag = document.querySelector(`meta[${attr}="${property}"]`);
            if (!tag) {
                tag = document.createElement('meta');
                tag.setAttribute(attr, property);
                document.head.appendChild(tag);
            }
            tag.setAttribute('content', value);
        };

        updateMetaTag('description', blogMetadata.description);
        updateMetaTag('keywords', blogMetadata.keywords);
        updateMetaTag('og:title', blogMetadata.ogTitle, true);
        updateMetaTag('og:description', blogMetadata.ogDescription, true);
        updateMetaTag('og:image', blogMetadata.ogImage, true);
        updateMetaTag('twitter:title', blogMetadata.ogTitle);
        updateMetaTag('twitter:description', blogMetadata.ogDescription);
    }, []);

    return (
        <div className="min-h-screen bg-[#1A1B1B] text-white selection:bg-[#D4AF37] selection:text-black">
            <SEODenseKeywords />
            <Header />

            {/* Blog Hero Section */}
            <section className="pt-32 pb-20 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-[#D4AF37]/5 to-transparent pointer-events-none" />
                <div className="container-custom relative z-10">
                    <div className="max-w-3xl">
                        <h1 className="text-4xl md:text-6xl font-outfit font-bold mb-6 text-white leading-tight">
                            Blog de IA, <span className="text-[#D4AF37]">Tecnología</span> y Estrategia
                        </h1>
                        <p className="text-xl text-[#B1B1B1] font-outfit leading-relaxed">
                            Descubre las últimas tendencias, guías y casos de éxito sobre cómo la inteligencia artificial y la transformación digital están redefiniendo el éxito empresarial en 2025.
                        </p>
                    </div>
                </div>
            </section>

            {/* Blog Feed */}
            <section className="pb-32">
                <div className="container-custom">
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {posts.map((post, index) => (
                            <article
                                key={post.id}
                                className="group bg-[#202121] rounded-2xl overflow-hidden border border-[#D4AF37]/10 hover:border-[#D4AF37]/50 transition-all duration-500 shadow-xl"
                            >
                                {/* Post Image */}
                                <div className="relative aspect-video overflow-hidden">
                                    <img
                                        src={post.image}
                                        alt={post.title}
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                    />
                                    <div className="absolute top-4 left-4">
                                        <span className="bg-[#D4AF37] text-black text-xs font-bold uppercase px-3 py-1 rounded-full tracking-wider">
                                            {post.category}
                                        </span>
                                    </div>
                                </div>

                                {/* Post Content */}
                                <div className="p-8">
                                    <div className="flex items-center gap-4 text-[#888] text-xs mb-4">
                                        <span className="flex items-center gap-1">
                                            <Calendar className="w-3.5 h-3.5" />
                                            {post.date}
                                        </span>
                                        <span className="flex items-center gap-1 font-semibold text-[#D4AF37]">
                                            <Tag className="w-3.5 h-3.5" />
                                            {post.category}
                                        </span>
                                    </div>

                                    <h2 className="text-2xl font-outfit font-bold mb-4 leading-tight group-hover:text-[#D4AF37] transition-colors line-clamp-2">
                                        {post.title}
                                    </h2>

                                    <p className="text-[#B1B1B1] text-sm leading-relaxed mb-6 line-clamp-3">
                                        {post.description}
                                    </p>

                                    <a
                                        href={`/blog/${post.slug}`}
                                        className="inline-flex items-center gap-2 text-[#D4AF37] font-semibold text-sm hover:gap-4 transition-all"
                                    >
                                        Leer artículo <ChevronRight className="w-4 h-4" />
                                    </a>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            <Footer />

            <div className="py-4 text-center">
                <a href="/#/blog-admin" className="text-white/5 text-[10px] hover:text-[#D4AF37] transition-all">
                    Admin
                </a>
            </div>
        </div>
    );
};

export default Blog;

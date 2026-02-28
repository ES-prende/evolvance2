import React from 'react';
import { TrendingUp } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { caseStudies } from '../data/mockData';

// Casos extra exclusivos de esta página
const extraCases = [
    {
        id: 4,
        client: 'Clínica Dental Sevilla',
        title: 'Automatización total de citas y recordatorios',
        description: 'Implementamos un asistente IA que gestiona citas, envía recordatorios automáticos y cualifica pacientes nuevos. El equipo dejó de perder tiempo en llamadas repetitivas.',
        results: '-70% llamadas manuales, +35% pacientes nuevos',
        image: 'https://images.pexels.com/photos/3845810/pexels-photo-3845810.jpeg'
    },
    {
        id: 5,
        client: 'Constructora Andaluza',
        title: 'CRM a medida para gestión de obras',
        description: 'Desarrollamos un CRM personalizado que centraliza proyectos, presupuestos, proveedores y comunicación con clientes en una única plataforma accesible desde cualquier dispositivo.',
        results: '+60% eficiencia operativa, 0 pérdidas de información',
        image: 'https://images.pexels.com/photos/1216589/pexels-photo-1216589.jpeg'
    },
    {
        id: 6,
        client: 'E-commerce Moda',
        title: 'Estrategia digital 360° y captación de leads',
        description: 'Diseñamos su identidad de marca, lanzamos campañas Meta y Google y configuramos un funnel automatizado que triplicó sus ventas online en menos de 90 días.',
        results: '+3x ventas online en 90 días',
        image: 'https://images.pexels.com/photos/5632397/pexels-photo-5632397.jpeg'
    }
];

const CasosDeExito = () => {
    return (
        <div className="min-h-screen bg-[#1A1B1B] text-white selection:bg-[#D4AF37] selection:text-black">
            <Header />

            {/* Hero de la página */}
            <section className="pt-36 pb-10 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-[#D4AF37]/5 to-transparent pointer-events-none" />
                <div className="container-custom relative z-10 text-center">
                    <span className="font-outfit text-sm uppercase tracking-widest text-[#D4AF37] font-semibold mb-4 block">
                        Casos de Éxito
                    </span>
                    <h1 className="heading-1 mb-4">
                        Empresas que ya{' '}
                        <span className="text-gradient">evolucionaron</span>
                    </h1>
                    <div className="gold-divider"></div>
                    <p className="body-large max-w-2xl mx-auto mt-6">
                        Resultados reales de clientes que confiaron en Evolvance para transformar su negocio.
                    </p>
                </div>
            </section>

            {/* Grid de casos */}
            <section className="section-padding bg-[#0F0F0F]">
                <div className="container-custom">
                    <div className="text-center mb-12">
                        <h2 className="heading-3 text-white">¿Quieres resultados como estos?</h2>
                    </div>

                    <div className="grid lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
                        {caseStudies.map((study, index) => (
                            <div
                                key={study.id}
                                className="card-featured overflow-hidden hover-lift animate-fade-in-up"
                                style={{ animationDelay: `${index * 0.1}s` }}
                            >
                                {/* Image */}
                                <div className="relative h-48 overflow-hidden">
                                    <img
                                        src={study.image}
                                        alt={study.title}
                                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#252525] via-transparent to-transparent"></div>
                                </div>

                                {/* Content */}
                                <div className="p-6">
                                    <div className="inline-block bg-[#D4AF37]/10 border border-[#D4AF37]/30 px-3 py-1 rounded-full mb-4">
                                        <span className="font-outfit text-xs uppercase tracking-wider text-[#D4AF37] font-semibold">
                                            {study.client}
                                        </span>
                                    </div>

                                    <h3 className="heading-3 text-white mb-3">{study.title}</h3>
                                    <p className="body-medium text-[#DBCE97] mb-4">{study.description}</p>

                                    <div className="flex items-center gap-2 p-3 bg-[#D4AF37]/5 border border-[#D4AF37]/20 rounded-lg">
                                        <TrendingUp className="w-5 h-5 text-[#D4AF37] flex-shrink-0" />
                                        <span className="font-outfit text-sm font-semibold text-[#D4AF37]">
                                            {study.results}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>


                    {/* Casos extra exclusivos de esta página */}
                    <div className="mt-16">
                        <div className="h-px bg-gradient-to-r from-transparent via-[#D4AF37]/30 to-transparent mb-16"></div>
                        <div className="grid lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
                            {extraCases.map((study, index) => (
                                <div
                                    key={study.id}
                                    className="card-featured overflow-hidden hover-lift animate-fade-in-up"
                                    style={{ animationDelay: `${index * 0.1}s` }}
                                >
                                    <div className="relative h-48 overflow-hidden">
                                        <img
                                            src={study.image}
                                            alt={study.title}
                                            className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-[#252525] via-transparent to-transparent"></div>
                                    </div>
                                    <div className="p-6">
                                        <div className="inline-block bg-[#D4AF37]/10 border border-[#D4AF37]/30 px-3 py-1 rounded-full mb-4">
                                            <span className="font-outfit text-xs uppercase tracking-wider text-[#D4AF37] font-semibold">
                                                {study.client}
                                            </span>
                                        </div>
                                        <h3 className="heading-3 text-white mb-3">{study.title}</h3>
                                        <p className="body-medium text-[#DBCE97] mb-4">{study.description}</p>
                                        <div className="flex items-center gap-2 p-3 bg-[#D4AF37]/5 border border-[#D4AF37]/20 rounded-lg">
                                            <TrendingUp className="w-5 h-5 text-[#D4AF37] flex-shrink-0" />
                                            <span className="font-outfit text-sm font-semibold text-[#D4AF37]">
                                                {study.results}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="text-center mt-8">
                        <p className="body-medium italic mt-4">...entre otros...</p>
                    </div>
                    {/* CTA */}
                    <div className="text-center mt-16">
                        <div className="inline-block glass-card p-8 max-w-2xl">
                            <h3 className="heading-3 mb-4">¿Quieres resultados como estos?</h3>
                            <p className="body-medium mb-6">
                                Cada proyecto es único. Contáctanos para una consultoría gratuita y descubre cómo podemos ayudarte
                            </p>
                            <a
                                href="https://calendly.com/admin-evol-vance/evolweb"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-primary"
                            >
                                Consultoría Gratuita
                            </a>
                        </div>
                    </div>
                </div>
            </section>

            <Footer />
        </div>
    );
};

export default CasosDeExito;
